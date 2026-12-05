/**
 * TailPulse AI — Automated Unit + Live CoinGecko MCP & On-Chain Integration Tests
 * Run with: npm test (uses native Node.js test runner — zero external test dependencies)
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CoinGeckoMcpClient,
  parseMcpResponseBody,
  extractMcpToolPayload,
  ATTRIBUTION_TEXT,
} from '../mcp-client.mjs';
import {
  normalizePool,
  computeMarketRegime,
  scoreLiquidityDepth,
  scoreWashTradeIntegrity,
  scoreOrderFlowMomentum,
  scoreMaturityAndDex,
  scoreTokenSafety,
  scoreRegimeContext,
  computeOhlcvMetrics,
  evaluatePoolMicrostructure,
  evaluateWalletPortfolio,
} from '../scoring.mjs';
import { TailPulseAgent, formatDossierMarkdown } from '../pipeline.mjs';

// ---------------------------------------------------------------------------
// UNIT TESTS — MCP PROTOCOL PARSING
// ---------------------------------------------------------------------------

test('MCP parser handles both SSE event streams and raw JSON envelopes', () => {
  const sse = 'event: message\ndata: {"jsonrpc":"2.0","id":1,"result":{"content":[{"type":"text","text":"{\\"ok\\":true}"}]}}\n\n';
  const parsed = parseMcpResponseBody(sse);
  assert.equal(parsed.jsonrpc, '2.0');
  const extracted = extractMcpToolPayload(parsed);
  assert.deepEqual(extracted, { ok: true });

  const plain = parseMcpResponseBody('{"jsonrpc":"2.0","id":2,"result":{"tools":[]}}');
  assert.deepEqual(plain.result.tools, []);
});

// ---------------------------------------------------------------------------
// UNIT TESTS — 6-FACTOR MICROSTRUCTURE QUANT SCORER
// ---------------------------------------------------------------------------

test('Factor 1: Detects thin-book liquidity trap and paper-FDV mismatch', () => {
  const thinPool = { reserveUsd: 8_200, fdvUsd: 2_500_000 };
  const f1 = scoreLiquidityDepth(thinPool);
  assert.ok(f1.score < 25, `Expected low liquidity score, got ${f1.score}`);
  assert.ok(f1.flags.some((fl) => fl.code === 'THIN_BOOK_TRAP'));
  assert.ok(f1.flags.some((fl) => fl.code === 'FDV_LIQUIDITY_MISMATCH'));
  assert.ok(f1.metrics.slippage10kPct > 60);

  const deepPool = { reserveUsd: 1_450_000, fdvUsd: 8_000_000 };
  const f1Healthy = scoreLiquidityDepth(deepPool);
  assert.ok(f1Healthy.score >= 90, `Expected high liquidity score, got ${f1Healthy.score}`);
  assert.equal(f1Healthy.flags.length, 0);
});

test('Factor 2: Flags wash-trading bot churn and abnormal volume velocity', () => {
  const washPool = {
    reserveUsd: 20_000,
    volumeUsd: { h24: 1_200_000 }, // 60x Vol/Liq
    transactions: { h24: { buys: 420, sells: 410, total: 830, uniqueTraders: 14 } }, // 59 tx/trader
  };
  const f2 = scoreWashTradeIntegrity(washPool);
  assert.ok(f2.score <= 20, `Expected harsh wash penalty, got ${f2.score}`);
  assert.ok(f2.flags.some((fl) => fl.code === 'WASH_BOT_CHURN'));
  assert.ok(f2.flags.some((fl) => fl.code === 'VELOCITY_ANOMALY'));

  const organicPool = {
    reserveUsd: 350_000,
    volumeUsd: { h24: 640_000 },
    transactions: { h24: { buys: 480, sells: 410, total: 890, uniqueTraders: 390 } },
  };
  const f2Healthy = scoreWashTradeIntegrity(organicPool);
  assert.ok(f2Healthy.score >= 85, `Expected healthy organic score, got ${f2Healthy.score}`);
  assert.equal(f2Healthy.flags.length, 0);
});

test('Factor 3: Detects Stealth Distribution Divergence (retail buys vs price crash)', () => {
  const trapPool = {
    transactions: {
      h24: { buys: 680, sells: 320, buyers: 510, sellers: 140 },
      h1: { buys: 95, sells: 45 },
    },
    priceChange: { h1: -16.4, h6: -28.0, h24: -37.5 },
  };
  const f3 = scoreOrderFlowMomentum(trapPool);
  assert.ok(f3.flags.some((fl) => fl.code === 'STEALTH_DISTRIBUTION_DIVERGENCE'));
  assert.ok(f3.score < 45);
});

test('Factor 4: Penalizes ultra-new sniper pools and rewards mature multi-DEX liquidity', () => {
  const nowMs = Date.parse('2026-12-05T12:00:00Z');
  const sniperPool = {
    dexId: 'pump-fun',
    poolCreatedAt: '2026-12-05T09:30:00Z', // 2.5h old
    priceUsd: 0.0004,
  };
  const f4New = scoreMaturityAndDex(sniperPool, [], nowMs);
  assert.ok(f4New.flags.some((fl) => fl.code === 'ULTRA_NEW_SNIPER_POOL'));
  assert.ok(f4New.score < 35);

  const maturePool = {
    dexId: 'raydium',
    poolCreatedAt: '2026-06-01T00:00:00Z',
    priceUsd: 1.02,
  };
  const siblings = [
    { dexId: 'raydium', priceUsd: 1.02 },
    { dexId: 'orca', priceUsd: 1.021 },
    { dexId: 'meteora', priceUsd: 1.019 },
  ];
  const f4Mature = scoreMaturityAndDex(maturePool, siblings, nowMs);
  assert.ok(f4Mature.score >= 95, `Expected mature multi-DEX score >= 95, got ${f4Mature.score}`);
});

test('Factor 5 & Circuit Breakers: Caps composite score when Mint/Freeze authority is active', () => {
  const pool = {
    dexId: 'raydium',
    poolCreatedAt: '2026-08-01T00:00:00Z',
    baseToken: { address: 'Mint111', symbol: 'SCAM', coingeckoCoinId: null },
    reserveUsd: 600_000,
    fdvUsd: 3_000_000,
    volumeUsd: { h24: 400_000 },
    priceChange: { h1: 2.1, h6: 5.0, h24: 11.4 },
    transactions: {
      h1: { buys: 40, sells: 30, total: 70, buyers: 35, sellers: 25, uniqueTraders: 55 },
      h24: { buys: 310, sells: 260, total: 570, buyers: 240, sellers: 200, uniqueTraders: 380 },
    },
  };
  const dangerousTokenInfo = {
    mint_authority: 'DeployerWallet111111111111111111111111111',
    freeze_authority: 'DeployerWallet111111111111111111111111111',
    gt_score: 28,
    holders: { count: 140, distribution_percentage: { top_10: '84.2' } },
    websites: [],
  };
  const evalRes = evaluatePoolMicrostructure(pool, { tokenInfo: dangerousTokenInfo });
  assert.ok(evalRes.safetyScore <= 38, `Circuit breaker failed: got ${evalRes.safetyScore}`);
  assert.ok(evalRes.redFlags.some((fl) => fl.code === 'ACTIVE_MINT_AUTHORITY'));
  assert.ok(evalRes.redFlags.some((fl) => fl.code === 'ACTIVE_FREEZE_AUTHORITY'));
  assert.ok(evalRes.redFlags.some((fl) => fl.code === 'EXTREME_WHALE_CONCENTRATION'));
});

test('Factor 6: Cross-Asset Market Regime identifies Risk-Off Defensive vs Risk-On Expansion', () => {
  const riskOffBench = {
    solana: { usd: 56.5, usd_24h_change: -17.8 },
    raydium: { usd: 1.05, usd_24h_change: -18.8 },
    'jupiter-exchange-solana': { usd: 0.19, usd_24h_change: -19.2 },
    'pax-gold': { usd: 3750, usd_24h_change: 0.85 },
    'ondo-us-dollar-yield': { usd: 1.16, usd_24h_change: 0.12 },
  };
  const regime = computeMarketRegime(riskOffBench);
  assert.equal(regime.regime, 'RISK_OFF_DEFENSIVE');
  assert.ok(regime.rwaAvg24h > 0);

  const resilientToken = scoreRegimeContext({ priceChange: { h24: -1.5 } }, regime);
  const weakToken = scoreRegimeContext({ priceChange: { h24: -42.0 } }, regime);
  assert.ok(resilientToken.score > weakToken.score + 40);
});

test('OHLCV realized volatility & max drawdown computation works accurately', () => {
  const candles = [
    [1700007200, 1.0, 1.05, 0.70, 0.75, 5000],
    [1700003600, 1.2, 1.25, 0.95, 1.0, 6200],
    [1700000000, 1.0, 1.22, 0.98, 1.2, 4100],
  ];
  const res = computeOhlcvMetrics(candles);
  assert.equal(res.candles.length, 3);
  assert.ok(res.maxDrawdown24hPct > 40); // peak 1.25 -> trough 0.70 = 44%
  assert.ok(res.hourlyVolPct > 0);
});

test('Wallet Portfolio Risk Evaluator computes liquidity-weighted risk & thin-book exposure', () => {
  const holdings = [
    { mint: 'USDC', symbol: 'USDC', balance: 500, priceUsd: 1, valueUsd: 500, reserveUsd: 50_000_000, safetyScore: 96, riskTier: 'LOW_RISK', flags: [], isStableOrBluechip: true },
    { mint: 'MICRO', symbol: 'MICRO', balance: 1000, priceUsd: 0.5, valueUsd: 500, reserveUsd: 12_000, safetyScore: 24, riskTier: 'CRITICAL', flags: [], isStableOrBluechip: false },
  ];
  const summary = evaluateWalletPortfolio(holdings);
  assert.equal(summary.totalValueUsd, 1000);
  assert.equal(summary.portfolioSafetyScore, 60); // 50% * 96 + 50% * 24 = 60
  assert.equal(summary.thinBookExposurePct, 50);
  assert.equal(summary.criticalRiskExposurePct, 50);
});

test('Markdown Dossier formatter includes mandatory Data by CoinGecko API attribution', () => {
  const rawPool = {
    id: 'solana_PoolAddr123',
    attributes: {
      address: 'PoolAddr123',
      name: 'ALPHA / SOL',
      base_token_price_usd: '0.025',
      reserve_in_usd: '180000',
      fdv_usd: '1200000',
      pool_created_at: '2026-10-01T00:00:00Z',
      price_change_percentage: { h1: '2.5', h6: '4.1', h24: '9.3' },
      volume_usd: { h24: '240000' },
      transactions: {
        h1: { buys: 22, sells: 18, buyers: 20, sellers: 16, unique_traders: 32 },
        h24: { buys: 240, sells: 190, buyers: 180, sellers: 150, unique_traders: 290 },
      },
    },
    relationships: {
      base_token: { data: { id: 'solana_MintXYZ' } },
      quote_token: { data: { id: 'solana_So11111111111111111111111111111111111111112' } },
      dex: { data: { id: 'raydium' } },
    },
  };
  const pool = normalizePool(rawPool, [], 'trending');
  const regime = computeMarketRegime({ solana: { usd: 60, usd_24h_change: -2.0 }, 'pax-gold': { usd: 3750, usd_24h_change: 0.4 } });
  const evaluation = evaluatePoolMicrostructure(pool, { regime });
  const md = formatDossierMarkdown({
    generatedAt: '2026-12-05T00:00:00Z',
    pool,
    regime,
    evaluation,
    trace: [{ step: 1, tool: 'coingecko_mcp.execute', title: 'Regime', source: 'CoinGecko MCP', latencyMs: 120, status: 'OK', summary: 'Loaded' }],
  });
  assert.ok(md.includes(ATTRIBUTION_TEXT));
  assert.ok(md.includes('ALPHA / SOL'));
  assert.ok(md.includes('6-Factor Quantitative Breakdown'));
});

// ---------------------------------------------------------------------------
// LIVE INTEGRATION TESTS — REAL COINGECKO MCP + GECKOTERMINAL SOLANA ON-CHAIN
// ---------------------------------------------------------------------------

test('LIVE: CoinGecko Hosted MCP Server handshake, tools/list, and Code-Mode execute', async () => {
  const mcp = new CoinGeckoMcpClient();
  const init = await mcp.initialize();
  assert.ok(init.sessionId, 'Expected live Mcp-Session-Id header');
  assert.ok(init.serverInfo?.name, 'Expected MCP serverInfo.name');

  const tools = await mcp.listTools();
  const names = tools.tools.map((t) => t.name);
  assert.ok(names.includes('execute'), `Expected 'execute' tool, got ${names}`);
  assert.ok(names.includes('search_docs'), `Expected 'search_docs' tool, got ${names}`);

  const macro = await mcp.fetchCrossAssetRegimeBenchmarks();
  assert.ok(macro.result?.solana?.usd > 0, 'Expected positive live SOL USD price from CoinGecko MCP');
  assert.equal(macro.attribution, ATTRIBUTION_TEXT);
});

test('LIVE: TailPulseAgent end-to-end radar scan + 6-step autonomous pool audit', async () => {
  const agent = new TailPulseAgent({ useMcp: true });
  const radar = await agent.scanLongTailRadar();
  assert.ok(radar.poolCount >= 10, `Expected >=10 live Solana pools, got ${radar.poolCount}`);
  assert.equal(radar.attribution, ATTRIBUTION_TEXT);
  assert.ok(radar.regime.solPriceUsd > 0);

  const topPool = radar.pools[0];
  const dossier = await agent.inspectPool(topPool.poolAddress, { preloadedPool: topPool });
  assert.equal(dossier.trace.length, 6, 'Expected 6 grounded autonomous agent steps');
  assert.ok(dossier.evaluation.safetyScore >= 0 && dossier.evaluation.safetyScore <= 100);
  assert.ok(dossier.markdownReport.includes(ATTRIBUTION_TEXT));
  assert.equal(dossier.pool.poolAddress, topPool.poolAddress);
});
