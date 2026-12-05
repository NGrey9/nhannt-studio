import test from "node:test";
import assert from "node:assert/strict";

import {
  SUPPORTED_CURRENCIES,
  CANONICAL_TOKENS,
  MERCHANT_PRESETS,
  TOKEN_MAP,
  formatFiat,
} from "../constants.mjs";
import {
  computeCheckoutQuote,
  computeSlippageCushion,
  deriveFxRateFromUsd,
  describeVolatility,
} from "../quote-engine.mjs";
import {
  isValidSolanaAddress,
  generateReferenceKey,
  buildSolanaPayUri,
  parseSolanaPayUri,
  encodeCheckoutHash,
  decodeCheckoutHash,
  buildBlinkActionMetadata,
} from "../solana-pay.mjs";
import { generateQrMatrix, renderQrSvg, rsEncode } from "../qr-svg.mjs";
import { evaluatePlainEnglishCheck } from "../plain-check.mjs";
import {
  fetchMultiCurrencyPrices,
  fetchSolanaTokenPoolsBatch,
  fetchSolanaTokenSafetyData,
} from "../live-api.mjs";

const MOCK_PRICES = {
  "usd-coin": {
    usd: 1.0,
    eur: 0.92,
    gbp: 0.77,
    cad: 1.42,
    aud: 1.52,
    myr: 4.19,
    ngn: 1358,
    php: 64.1,
    vnd: 26090,
    jpy: 160.7,
    usd_24h_change: 0.01,
  },
  solana: {
    usd: 56.2,
    eur: 51.7,
    gbp: 43.27,
    cad: 79.8,
    aud: 85.42,
    myr: 235.48,
    ngn: 76320,
    php: 3602.4,
    vnd: 1466258,
    jpy: 9031.34,
    usd_24h_change: -3.2,
    vnd_24h_change: -3.1,
  },
  "jupiter-exchange-solana": {
    usd: 0.19,
    eur: 0.1748,
    gbp: 0.1463,
    cad: 0.2698,
    aud: 0.2888,
    myr: 0.7961,
    ngn: 258.02,
    php: 12.179,
    vnd: 4957.1,
    jpy: 30.533,
    usd_24h_change: 2.1,
  },
  bonk: {
    usd: 0.0000017,
    eur: 0.00000156,
    gbp: 0.00000131,
    cad: 0.00000241,
    aud: 0.00000258,
    myr: 0.00000712,
    ngn: 0.00231,
    php: 0.000109,
    vnd: 0.04435,
    jpy: 0.000273,
    usd_24h_change: 14.5,
  },
  "pax-gold": {
    usd: 3758.0,
    eur: 3457.36,
    gbp: 2893.66,
    cad: 5336.36,
    aud: 5712.16,
    myr: 15746.02,
    ngn: 5103364,
    php: 240887.8,
    vnd: 98046220,
    jpy: 603910.6,
    usd_24h_change: 1.8,
  },
};

const MOCK_POOLS = {
  [TOKEN_MAP.USDC.mint]: { reserveUsd: 289_000_000, priceUsd: 1.0 },
  [TOKEN_MAP.SOL.mint]: { reserveUsd: 16_000_000_000, priceUsd: 56.2 },
  [TOKEN_MAP.JUP.mint]: { reserveUsd: 3_020_000, priceUsd: 0.19 },
  [TOKEN_MAP.BONK.mint]: { reserveUsd: 1_238_000, priceUsd: 0.0000017 },
  [TOKEN_MAP.PAXG.mint]: { reserveUsd: 102_396, priceUsd: 3758.0 },
};

test("Constants: supports all 10 required global currencies and 10 canonical Solana tokens", () => {
  const codes = SUPPORTED_CURRENCIES.map((c) => c.code);
  for (const required of ["EUR", "GBP", "CAD", "AUD", "MYR", "NGN", "PHP", "VND", "JPY", "USD"]) {
    assert.ok(codes.includes(required), `Missing currency ${required}`);
  }
  assert.equal(SUPPORTED_CURRENCIES.length, 10);
  assert.equal(CANONICAL_TOKENS.length, 10);

  for (const tok of CANONICAL_TOKENS) {
    assert.ok(isValidSolanaAddress(tok.mint), `Invalid canonical mint for ${tok.symbol}: ${tok.mint}`);
  }
  for (const preset of MERCHANT_PRESETS) {
    assert.ok(isValidSolanaAddress(preset.recipient), `Invalid preset recipient for ${preset.id}`);
  }
});

test("Quote Engine: computes exact multi-currency quotes across all 10 currencies", () => {
  for (const cur of SUPPORTED_CURRENCIES) {
    const fx = deriveFxRateFromUsd(cur.code, MOCK_PRICES);
    assert.ok(fx > 0, `FX rate for ${cur.code} must be > 0`);

    const fiatAmount = cur.code === "VND" ? 185000 : cur.code === "NGN" ? 95000 : 50;
    const q = computeCheckoutQuote({
      fiatAmount,
      currency: cur.code,
      token: TOKEN_MAP.USDC,
      pricesByCoinId: MOCK_PRICES,
      poolMetricsByMint: MOCK_POOLS,
      merchantLabel: "Test Shop",
    });

    assert.equal(q.currency.code, cur.code);
    assert.equal(q.cushion.bps, 0, "Deep USDC pool should have 0 bps cushion");
    const expectedUsdc = fiatAmount / MOCK_PRICES["usd-coin"][cur.vsKey];
    assert.ok(
      Math.abs(q.totalTokenAmount - expectedUsdc) / expectedUsdc < 0.001,
      `USDC quote mismatch for ${cur.code}`
    );
    assert.ok(q.settlementSummary.plainSentence.includes("Test Shop"));
  }
});

test("Quote Engine: applies zero cushion to deep SOL/USDC and realistic cushion to thinner pools", () => {
  const deepSol = computeSlippageCushion({
    reserveUsd: 16_000_000_000,
    orderUsd: 120,
    isNative: true,
    isStable: false,
    priceChange24h: -2,
  });
  assert.equal(deepSol.bps, 0);

  const moderatePool = computeSlippageCushion({
    reserveUsd: 100_000,
    orderUsd: 120,
    isNative: false,
    isStable: false,
    priceChange24h: 3,
  });
  assert.ok(moderatePool.bps >= 85 && moderatePool.bps < 150, `Expected moderate cushion, got ${moderatePool.bps}`);
  assert.equal(moderatePool.tier, "moderate");

  const thinPool = computeSlippageCushion({
    reserveUsd: 80_000,
    orderUsd: 500,
    isNative: false,
    isStable: false,
    priceChange24h: 11,
  });
  assert.ok(thinPool.bps >= 150, `Expected high protective cushion >=150 bps, got ${thinPool.bps}`);
  assert.equal(thinPool.tier, "high");

  // Custom SPL token not in CoinGecko simple/price — priced via GeckoTerminal USD + CoinGecko FX
  const customQuote = computeCheckoutQuote({
    fiatAmount: 8500,
    currency: "PHP",
    token: {
      symbol: "CUSTOM",
      name: "Custom Token",
      mint: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
      decimals: 6,
      priceUsd: 0.5,
      reserveUsd: 40_000,
      priceChange24h: -4.2,
    },
    pricesByCoinId: MOCK_PRICES,
    merchantLabel: "Manila Cafe",
  });
  assert.equal(customQuote.priceSource, "GeckoTerminal Solana + CoinGecko FX");
  assert.ok(customQuote.cushion.bps >= 175);
  assert.ok(customQuote.totalTokenAmount > customQuote.baseTokenAmount);
  assert.equal(formatFiat(8500, "PHP"), "₱8,500.00");

  const vol = describeVolatility(14.5, "BONK", false);
  assert.equal(vol.tone, "bouncy");
});

test("Solana Pay URI: builds and parses spec-compliant native SOL and SPL token URIs", () => {
  const recipient = "H6ARHf6YXhGYeQfUzQNGk6rDNnLBQKrenN712K4AQJEG";
  const ref = generateReferenceKey("order-saigon-001");
  assert.ok(isValidSolanaAddress(ref), "Generated reference key must be valid 32-byte Base58");

  // Native SOL must OMIT spl-token parameter
  const solUri = buildSolanaPayUri({
    recipient,
    amount: 0.1265,
    splToken: TOKEN_MAP.SOL.mint,
    isNativeSol: true,
    reference: ref,
    label: "Saigon Specialty Coffee",
    message: "2x Phin Sua Da",
  });
  assert.ok(solUri.startsWith(`solana:${recipient}?`));
  assert.ok(!solUri.includes("spl-token="), "Native SOL URI must omit spl-token");
  const parsedSol = parseSolanaPayUri(solUri);
  assert.equal(parsedSol.isNativeSol, true);
  assert.equal(parsedSol.amount, 0.1265);
  assert.equal(parsedSol.reference, ref);
  assert.equal(parsedSol.label, "Saigon Specialty Coffee");

  // SPL token (JUP) MUST include exact spl-token mint
  const jupUri = buildSolanaPayUri({
    recipient,
    amount: 37.3812,
    splToken: TOKEN_MAP.JUP.mint,
    isNativeSol: false,
    reference: ref,
    label: "Saigon Specialty Coffee",
    message: "185,000 VND via PayAny",
  });
  assert.ok(jupUri.includes(`spl-token=${TOKEN_MAP.JUP.mint}`));
  const parsedJup = parseSolanaPayUri(jupUri);
  assert.equal(parsedJup.isNativeSol, false);
  assert.equal(parsedJup.splToken, TOKEN_MAP.JUP.mint);
  assert.equal(parsedJup.amount, 37.3812);
});

test("Shareable 1-Tap Checkout Hash & Blink Action metadata round-trip cleanly", () => {
  const ref = generateReferenceKey("blink-test-42");
  const hash = encodeCheckoutHash({
    merchantLabel: "London Sourdough Bakery",
    recipient: "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
    currency: "GBP",
    fiatAmount: 18.5,
    tokenSymbol: "JUP",
    memo: "Country loaf & flat white",
    reference: ref,
  });
  assert.ok(hash.startsWith("#pay="));
  const decoded = decodeCheckoutHash(hash);
  assert.equal(decoded.merchantLabel, "London Sourdough Bakery");
  assert.equal(decoded.currency, "GBP");
  assert.equal(decoded.fiatAmount, 18.5);
  assert.equal(decoded.tokenSymbol, "JUP");
  assert.equal(decoded.reference, ref);

  const q = computeCheckoutQuote({
    fiatAmount: 18.5,
    currency: "GBP",
    token: TOKEN_MAP.JUP,
    pricesByCoinId: MOCK_PRICES,
    poolMetricsByMint: MOCK_POOLS,
    merchantLabel: "London Sourdough Bakery",
  });
  const blink = buildBlinkActionMetadata({
    quote: q,
    recipient: decoded.recipient,
    memo: decoded.memo,
  });
  assert.equal(blink.type, "action");
  assert.equal(blink.links.actions.length, 2);
  assert.ok(blink.title.includes("£18.50"));
});

test("QR Code Engine: produces ISO/IEC 18004 compliant matrices, finder/timing/format bits, and clean SVG", () => {
  // Verify Reed-Solomon known ISO/IEC 18004 Annex I vector for "HELLO WORLD" (or simple polynomial property)
  const ec = rsEncode(Uint8Array.from([32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17]), 10);
  assert.deepEqual(Array.from(ec), [196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);

  const sampleUri = buildSolanaPayUri({
    recipient: "H6ARHf6YXhGYeQfUzQNGk6rDNnLBQKrenN712K4AQJEG",
    amount: 37.3812,
    splToken: TOKEN_MAP.JUP.mint,
    reference: generateReferenceKey("qr-verify"),
    label: "Saigon Coffee",
    message: "185,000 VND",
  });

  const qr = renderQrSvg(sampleUri, { ecLevel: "M" });
  assert.ok(qr.version >= 6 && qr.version <= 14);
  assert.equal(qr.size, qr.version * 4 + 17);
  assert.ok(qr.svg.startsWith("<svg "));
  assert.ok(qr.svg.endsWith("</svg>"));

  const m = qr.modules;
  const s = qr.size;
  // Verify all 3 7x7 finder corners (outer ring dark, inner 3x3 dark, ring 1 light)
  const verifyFinder = (top, left) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const expected =
          r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4) ? 1 : 0;
        assert.equal(m[top + r][left + c], expected, `Finder mismatch at (${top + r},${left + c})`);
      }
    }
  };
  verifyFinder(0, 0);
  verifyFinder(0, s - 7);
  verifyFinder(s - 7, 0);

  // Verify dark module at (size - 8, 8)
  assert.equal(m[s - 8][8], 1);

  // Verify timing patterns along row 6 and col 6 between finders
  for (let i = 8; i < s - 8; i++) {
    assert.equal(m[6][i], i % 2 === 0 ? 1 : 0, `Horizontal timing mismatch at col ${i}`);
    assert.equal(m[i][6], i % 2 === 0 ? 1 : 0, `Vertical timing mismatch at row ${i}`);
  }

  // Verify format copies match identically across top-left and split bottom-left/top-right
  const copy1 = [
    m[8][0], m[8][1], m[8][2], m[8][3], m[8][4], m[8][5], m[8][7], m[8][8],
    m[7][8], m[5][8], m[4][8], m[3][8], m[2][8], m[1][8], m[0][8],
  ];
  const copy2 = [
    m[s - 1][8], m[s - 2][8], m[s - 3][8], m[s - 4][8], m[s - 5][8], m[s - 6][8], m[s - 7][8],
    m[8][s - 8], m[8][s - 7], m[8][s - 6], m[8][s - 5], m[8][s - 4], m[8][s - 3], m[8][s - 2], m[8][s - 1],
  ];
  assert.deepEqual(copy1, copy2, "Format info copies must match bit-for-bit");

  // Version 1 short payload check
  const v1 = generateQrMatrix("HELLO", { ecLevel: "M" });
  assert.equal(v1.version, 1);
  assert.equal(v1.size, 21);
});

test("Plain-English Coin Check: classifies GREEN, YELLOW, and RED consumer verdicts accurately", () => {
  const nowMs = Date.parse("2026-12-05T03:00:00Z");

  // GREEN: deep liquidity, >1 year old, mint/freeze revoked, healthy trading
  const green = evaluatePlainEnglishCheck({
    address: TOKEN_MAP.JUP.mint,
    symbol: "JUP",
    name: "Jupiter",
    priceUsd: 0.19,
    reserveUsd: 3_020_000,
    volume24hUsd: 8_500_000,
    priceChange24h: 2.3,
    poolCreatedAt: "2024-01-31T15:00:00Z",
    mintAuthority: "no",
    freezeAuthority: "no",
    isHoneypot: "no",
    buys24h: 4200,
    sells24h: 3900,
    gtScore: 90,
    gtVerified: true,
    nowMs,
  });
  assert.equal(green.verdict.color, "green");
  assert.equal(green.verdict.badge, "GREEN · Looks Good");
  assert.equal(green.cards.length, 4);
  assert.ok(green.bullets.length >= 3);

  // YELLOW: medium pool, young coin, but clean authority
  const yellow = evaluatePlainEnglishCheck({
    address: TOKEN_MAP.PAXG.mint,
    symbol: "PAXG",
    name: "PAX Gold",
    priceUsd: 3758,
    reserveUsd: 102_000,
    volume24hUsd: 48_000,
    priceChange24h: 1.4,
    poolCreatedAt: "2026-11-05T00:00:00Z",
    mintAuthority: "no",
    freezeAuthority: "no",
    buys24h: 85,
    sells24h: 70,
    nowMs,
  });
  assert.equal(yellow.verdict.color, "yellow");
  assert.equal(yellow.verdict.badge, "YELLOW · Heads Up");

  // RED: brand new token, thin pool, active mint/freeze authority, heavy selling
  const red = evaluatePlainEnglishCheck({
    address: "CGfUtihAoXHdG8QxbkAj91McbvdwqY9mKgt9gGtTtQ4p",
    symbol: "RUGME",
    name: "New Meme Coin",
    priceUsd: 0.000013,
    reserveUsd: 12_400,
    volume24hUsd: 45_000,
    priceChange24h: -38.5,
    poolCreatedAt: "2026-12-05T01:00:00Z",
    mintAuthority: "yes",
    freezeAuthority: "yes",
    buys24h: 120,
    sells24h: 340,
    nowMs,
  });
  assert.equal(red.verdict.color, "red");
  assert.equal(red.verdict.badge, "RED · Risky — Think Twice");
  assert.ok(red.flags.red.length >= 3);
});

const runLive = process.env.RUN_LIVE_API_TESTS === "1";

test("LIVE API: fetches 10 currencies via CoinGecko v3 & Solana pools + safety via GeckoTerminal v2", { skip: !runLive }, async () => {
  const prices = await fetchMultiCurrencyPrices();
  assert.ok(prices.solana?.vnd > 1000, "Expected live SOL price in VND");
  assert.ok(prices["usd-coin"]?.php > 30, "Expected live USDC price in PHP");
  assert.ok(prices["usd-coin"]?.ngn > 500, "Expected live USDC price in NGN");
  assert.ok(prices["usd-coin"]?.eur > 0.5, "Expected live USDC price in EUR");

  const pools = await fetchSolanaTokenPoolsBatch();
  assert.ok(pools[TOKEN_MAP.JUP.mint]?.reserveUsd > 100_000, "Expected live JUP Solana pool liquidity");
  assert.ok(pools[TOKEN_MAP.SOL.mint]?.reserveUsd > 10_000_000, "Expected live SOL pool liquidity");

  const jupSafety = await fetchSolanaTokenSafetyData(TOKEN_MAP.JUP.mint);
  const verdict = evaluatePlainEnglishCheck(jupSafety);
  assert.equal(verdict.symbol, "JUP");
  assert.ok(["green", "yellow"].includes(verdict.verdict.color));
});
