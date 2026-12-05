/**
 * PayAny Consumer Quote Engine
 * Translates any local fiat merchant bill across 10 currencies into exact Solana token amounts,
 * protective DEX slippage cushions, plain-English volatility notices, and settlement summaries.
 */

import {
  CANONICAL_TOKENS,
  CURRENCY_MAP,
  TOKEN_MAP,
  formatFiat,
  formatTokenAmount,
} from "./constants.mjs";

/**
 * Compute protective slippage buffer (in bps and %) based on live Solana DEX pool depth
 * and whether the payment token is a stablecoin.
 * Goal: merchant ALWAYS receives 100% of their local bill value after instant swap settlement.
 */
export function computeSlippageCushion({
  reserveUsd = 0,
  orderUsd = 0,
  isStable = false,
  isNative = false,
  priceChange24h = 0,
}) {
  if (isStable && reserveUsd >= 500_000) {
    return {
      bps: 0,
      percent: 0,
      tier: "zero",
      plainLabel: "No extra cushion needed",
      explanation: "Stable digital dollar with deep liquidity — exact 1:1 checkout.",
    };
  }

  if (isNative && reserveUsd >= 5_000_000 && orderUsd <= 10_000) {
    return {
      bps: 0,
      percent: 0,
      tier: "zero",
      plainLabel: "0% cushion (deep SOL market)",
      explanation: "Solana's deepest market — instant settlement with negligible price impact.",
    };
  }

  let bps = 15; // 0.15% default for liquid ecosystem tokens
  if (reserveUsd >= 5_000_000) bps = 10;
  else if (reserveUsd >= 1_000_000) bps = 20;
  else if (reserveUsd >= 250_000) bps = 40;
  else if (reserveUsd >= 50_000) bps = 85;
  else if (reserveUsd >= 10_000) bps = 175;
  else bps = 300;

  // Add realistic price-impact cushion if bill is noticeable relative to pool liquidity
  if (reserveUsd > 0 && orderUsd > 0) {
    const impactRatio = orderUsd / reserveUsd;
    if (impactRatio > 0.02) bps += 150;
    else if (impactRatio > 0.005) bps += 60;
    else if (impactRatio > 0.001) bps += 20;
  }

  // Slight volatility protection if coin moved sharply in last 24h
  const absMove = Math.abs(Number(priceChange24h) || 0);
  if (absMove >= 15) bps += 25;
  else if (absMove >= 8) bps += 10;

  bps = Math.min(bps, 500);
  const percent = Number((bps / 100).toFixed(2));

  let tier = "low";
  let plainLabel = `+${percent}% swap cushion`;
  let explanation = `Tiny ${percent}% buffer ensures the shop receives the full local amount even if the price ticks during checkout.`;
  if (bps >= 150) {
    tier = "high";
    plainLabel = `+${percent}% thin-pool cushion`;
    explanation = `This coin has a smaller trading pool, so we add a ${percent}% safety buffer to protect the merchant's payout.`;
  } else if (bps >= 50) {
    tier = "moderate";
    plainLabel = `+${percent}% price-protection cushion`;
    explanation = `Moderate trading pool — a ${percent}% cushion guarantees the merchant gets paid in full.`;
  }

  return { bps, percent, tier, plainLabel, explanation };
}

/**
 * Translates 24h percentage price change into friendly plain-English consumer copy.
 */
export function describeVolatility(change24h, tokenSymbol, isStable = false) {
  const num = Number(change24h);
  if (isStable || !Number.isFinite(num) || Math.abs(num) < 0.4) {
    return {
      tone: "calm",
      badge: "Steady today",
      sentence: `${tokenSymbol} has barely moved today — predictable for everyday spending.`,
    };
  }
  const abs = Math.abs(num).toFixed(1);
  const dir = num > 0 ? "up" : "down";
  if (Math.abs(num) < 4) {
    return {
      tone: "calm",
      badge: `${num > 0 ? "+" : ""}${num.toFixed(1)}% today`,
      sentence: `${tokenSymbol} is ${dir} ${abs}% over the last 24 hours — normal everyday movement.`,
    };
  }
  if (Math.abs(num) < 10) {
    return {
      tone: "active",
      badge: `${num > 0 ? "+" : ""}${num.toFixed(1)}% today`,
      sentence: `${tokenSymbol} moved ${dir} ${abs}% today. Your quote locks cleanly when you scan.`,
    };
  }
  return {
    tone: "bouncy",
    badge: `${num > 0 ? "+" : ""}${num.toFixed(1)}% today`,
    sentence: `Heads up: ${tokenSymbol} has been bouncy (${dir} ${abs}% in 24h). Pay right away or pick USDC for zero wobble.`,
  };
}

/**
 * Derive fiat-per-USD FX rate for any of the 10 supported currencies from CoinGecko prices.
 * Uses USDC (or SOL fallback) so custom SPL tokens priced in USD via GeckoTerminal
 * automatically convert accurately into EUR, GBP, CAD, AUD, MYR, NGN, PHP, VND, JPY, or USD.
 */
export function deriveFxRateFromUsd(currencyCode, pricesByCoinId) {
  const cur = CURRENCY_MAP[String(currencyCode || "USD").toUpperCase()] || CURRENCY_MAP.USD;
  if (cur.vsKey === "usd") return 1;

  const usdc = pricesByCoinId?.["usd-coin"];
  if (usdc && Number(usdc.usd) > 0 && Number(usdc[cur.vsKey]) > 0) {
    return Number(usdc[cur.vsKey]) / Number(usdc.usd);
  }

  const sol = pricesByCoinId?.solana;
  if (sol && Number(sol.usd) > 0 && Number(sol[cur.vsKey]) > 0) {
    return Number(sol[cur.vsKey]) / Number(sol.usd);
  }

  throw new Error(`Unable to derive FX rate for ${cur.code} from CoinGecko price data`);
}

/**
 * Rounds a token payment amount cleanly to Solana SPL decimal precision.
 */
export function roundTokenPayAmount(amount, decimals = 6) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return 0;
  const maxPrec = Math.min(decimals, num >= 100 ? 4 : num >= 1 ? 6 : 8);
  const factor = 10 ** maxPrec;
  return Math.ceil(num * factor) / factor;
}

/**
 * Main quote calculation for paying a local-currency bill with any canonical OR custom Solana token.
 *
 * @param {{
 *   fiatAmount: number,
 *   currency: string,
 *   token: { symbol: string, name: string, mint: string, decimals?: number, coingeckoId?: string|null, isNative?: boolean, isStable?: boolean, priceUsd?: number, reserveUsd?: number, priceChange24h?: number },
 *   pricesByCoinId: Record<string, Record<string, number>>,
 *   poolMetricsByMint?: Record<string, { priceUsd?: number, reserveUsd?: number, volume24hUsd?: number, priceChange24h?: number }>,
 *   merchantLabel?: string,
 * }} params
 */
export function computeCheckoutQuote({
  fiatAmount,
  currency,
  token,
  pricesByCoinId,
  poolMetricsByMint = {},
  merchantLabel = "Merchant",
}) {
  const amount = Number(fiatAmount);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Bill amount must be a positive number.");
  }

  const cur = CURRENCY_MAP[String(currency || "USD").toUpperCase()];
  if (!cur) {
    throw new Error(`Unsupported currency: ${currency}`);
  }

  const resolvedToken =
    typeof token === "string"
      ? TOKEN_MAP[token.toUpperCase()]
      : token;
  if (!resolvedToken || !resolvedToken.mint) {
    throw new Error("A valid Solana token with a mint address is required.");
  }

  const fxPerUsd = deriveFxRateFromUsd(cur.code, pricesByCoinId);
  const poolMetrics = poolMetricsByMint[resolvedToken.mint] || {};
  const cgRow = resolvedToken.coingeckoId ? pricesByCoinId?.[resolvedToken.coingeckoId] : null;

  // Determine exact token unit price in the merchant's local currency AND USD
  let tokenUsdPrice = Number(cgRow?.usd || resolvedToken.priceUsd || poolMetrics.priceUsd || 0);
  let tokenFiatPrice = Number(cgRow?.[cur.vsKey] || 0);
  let priceSource = "CoinGecko API v3";

  if (!(tokenFiatPrice > 0) && tokenUsdPrice > 0) {
    tokenFiatPrice = tokenUsdPrice * fxPerUsd;
    priceSource = "GeckoTerminal Solana + CoinGecko FX";
  } else if (!(tokenUsdPrice > 0) && tokenFiatPrice > 0) {
    tokenUsdPrice = tokenFiatPrice / fxPerUsd;
  }

  if (!(tokenFiatPrice > 0) || !(tokenUsdPrice > 0)) {
    throw new Error(`Live price unavailable for ${resolvedToken.symbol || resolvedToken.mint}`);
  }

  const change24h = Number(
    cgRow?.[`${cur.vsKey}_24h_change`] ??
      cgRow?.usd_24h_change ??
      resolvedToken.priceChange24h ??
      poolMetrics.priceChange24h ??
      0
  );

  const reserveUsd = Number(
    resolvedToken.reserveUsd ?? poolMetrics.reserveUsd ?? (resolvedToken.isNative ? 1_000_000_000 : 1_000_000)
  );

  const orderUsd = amount / fxPerUsd;
  const baseTokenAmount = amount / tokenFiatPrice;

  const cushion = computeSlippageCushion({
    reserveUsd,
    orderUsd,
    isStable: Boolean(resolvedToken.isStable),
    isNative: Boolean(resolvedToken.isNative),
    priceChange24h: change24h,
  });

  const multiplier = 1 + cushion.bps / 10_000;
  const rawTotalToken = baseTokenAmount * multiplier;
  const totalTokenAmount = roundTokenPayAmount(rawTotalToken, resolvedToken.decimals ?? 6);
  const cushionTokenAmount = Math.max(0, totalTokenAmount - baseTokenAmount);
  const customerFiatEquivalent = totalTokenAmount * tokenFiatPrice;
  const merchantSettlementUsdc = Number(orderUsd.toFixed(2));
  const volatility = describeVolatility(change24h, resolvedToken.symbol, Boolean(resolvedToken.isStable));

  const paymentHealth =
    cushion.tier === "high" || volatility.tone === "bouncy"
      ? {
          level: "yellow",
          label: cushion.tier === "high" ? "Thinner liquidity" : "Price moving fast",
          summary:
            cushion.tier === "high"
              ? `Small pool ($${Math.round(reserveUsd).toLocaleString()} liquidity) — extra cushion applied.`
              : volatility.sentence,
        }
      : {
          level: "green",
          label: "Smooth checkout",
          summary: `Deep liquidity ($${formatCompactUsd(reserveUsd)}) · Instant Solana Pay confirmation.`,
        };

  return {
    merchantLabel,
    currency: cur,
    fiatAmount: amount,
    fiatFormatted: formatFiat(amount, cur.code),
    orderUsd: Number(orderUsd.toFixed(2)),
    fxPerUsd,
    token: {
      symbol: resolvedToken.symbol,
      name: resolvedToken.name,
      mint: resolvedToken.mint,
      decimals: resolvedToken.decimals ?? 6,
      isNative: Boolean(resolvedToken.isNative),
      isStable: Boolean(resolvedToken.isStable),
      coingeckoId: resolvedToken.coingeckoId || null,
    },
    tokenFiatPrice,
    tokenUsdPrice,
    tokenRateLabel: `1 ${resolvedToken.symbol} = ${formatFiat(tokenFiatPrice, cur.code)}`,
    priceSource,
    change24h: Number(change24h.toFixed(2)),
    reserveUsd,
    baseTokenAmount,
    cushion,
    cushionTokenAmount,
    totalTokenAmount,
    totalTokenFormatted: formatTokenAmount(totalTokenAmount, resolvedToken.symbol),
    customerFiatEquivalent,
    customerFiatFormatted: formatFiat(customerFiatEquivalent, cur.code),
    volatility,
    paymentHealth,
    settlementSummary: {
      merchantReceivesLocal: formatFiat(amount, cur.code),
      merchantReceivesUsdc: `${merchantSettlementUsdc.toFixed(2)} USDC`,
      estimatedNetworkFeeSol: 0.000005,
      estimatedNetworkFeeLabel: "< $0.001 Solana fee",
      plainSentence: `${merchantLabel} receives full ${formatFiat(amount, cur.code)} (~${merchantSettlementUsdc.toFixed(2)} USDC). You send ${formatTokenAmount(totalTokenAmount, resolvedToken.symbol)}.`,
    },
  };
}

export function formatCompactUsd(val) {
  const num = Number(val) || 0;
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(0)}K`;
  return `${Math.round(num)}`;
}

export function listCanonicalTokens() {
  return CANONICAL_TOKENS;
}
