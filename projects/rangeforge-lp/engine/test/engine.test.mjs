import test from 'node:test';
import assert from 'node:assert/strict';

import {
  computeClmmPosition,
  evaluatePositionAtPrice,
  capitalEfficiencyMultiplier,
  fullRangeImpermanentLoss,
  generatePayoffCurve,
  computePoolActiveLiquidityShare,
} from '../clmm-math.mjs';

import {
  backtestClmmLp,
  compareLpStrategies,
  backtestRuleStrategy,
  estimateAmmSlippageRate,
  candleInRangeFraction,
} from '../backtester.mjs';

import {
  assessPoolHygiene,
  compareDexPools,
  pearsonCorrelation,
  computeCrossAssetMatrix,
  simulateHedgedPortfolio,
} from '../cross-asset.mjs';

import { RangeForgeDataClient } from '../data-client.mjs';

const approxEqual = (a, b, tol = 1e-6, msg = '') => {
  assert.ok(
    Math.abs(a - b) <= tol,
    `${msg} Expected ${a} to be within ${tol} of ${b} (diff=${Math.abs(a - b)})`
  );
};

// ============================================================================
// 1. EXACT CLMM MATHEMATICAL IDENTITIES
// ============================================================================

test('CLMM identity: V(P0) === C and IL(P0) === 0 across asymmetric & symmetric ranges', () => {
  const cases = [
    { capitalUsd: 10000, entryPrice: 55.0, lowerPrice: 46.75, upperPrice: 63.25 },
    { capitalUsd: 25000, entryPrice: 0.184, lowerPrice: 0.12, upperPrice: 0.30 },
    { capitalUsd: 5000, entryPrice: 150.0, lowerPrice: 142.5, upperPrice: 157.5 },
  ];

  for (const cfg of cases) {
    const pos = computeClmmPosition(cfg);
    const eval0 = evaluatePositionAtPrice(pos, cfg.entryPrice);
    approxEqual(eval0.lpValueUsd, cfg.capitalUsd, 1e-9, 'V(P0) == C');
    approxEqual(eval0.hodlSplitUsd, cfg.capitalUsd, 1e-9, 'HODL(P0) == C');
    approxEqual(eval0.ilVsSplitUsd, 0, 1e-9, 'IL$(P0) == 0');
    approxEqual(eval0.ilVsSplitPct, 0, 1e-9, 'IL%(P0) == 0');
    assert.equal(eval0.status, 'in-range');
  }
});

test('CLMM boundary conversion: 100% base below Pa and 100% quote above Pb', () => {
  const pos = computeClmmPosition({
    capitalUsd: 10000,
    entryPrice: 100,
    lowerPrice: 80,
    upperPrice: 125,
  });

  const atLower = evaluatePositionAtPrice(pos, 80);
  const belowLower = evaluatePositionAtPrice(pos, 50);
  assert.equal(atLower.status, 'below-range');
  assert.equal(belowLower.status, 'below-range');
  approxEqual(atLower.quoteAmount, 0, 1e-12, 'Quote = 0 at Pa');
  approxEqual(belowLower.quoteAmount, 0, 1e-12, 'Quote = 0 below Pa');
  approxEqual(atLower.baseAmount, belowLower.baseAmount, 1e-12, 'Base frozen below Pa');
  approxEqual(belowLower.lpValueUsd, belowLower.baseAmount * 50, 1e-9);

  const atUpper = evaluatePositionAtPrice(pos, 125);
  const aboveUpper = evaluatePositionAtPrice(pos, 200);
  assert.equal(atUpper.status, 'above-range');
  assert.equal(aboveUpper.status, 'above-range');
  approxEqual(atUpper.baseAmount, 0, 1e-12, 'Base = 0 at Pb');
  approxEqual(aboveUpper.baseAmount, 0, 1e-12, 'Base = 0 above Pb');
  approxEqual(atUpper.quoteAmount, aboveUpper.quoteAmount, 1e-12, 'Quote frozen above Pb');
  approxEqual(atUpper.lpValueUsd, aboveUpper.lpValueUsd, 1e-9, 'Capped upside above Pb');
});

test('CLMM full-range limit matches textbook x*y=k IL formula 2*sqrt(r)/(1+r) - 1', () => {
  const pos = computeClmmPosition({
    capitalUsd: 10000,
    entryPrice: 100,
    lowerPrice: 1e-8,
    upperPrice: 1e12,
  });

  approxEqual(pos.baseWeightPct, 50, 1e-3, 'Full-range initial split is 50/50');
  approxEqual(pos.efficiencyMultiplier, 1.0, 1e-3, 'Full-range efficiency is 1x');

  for (const r of [0.25, 0.5, 0.8, 1.25, 2.0, 4.0]) {
    const ev = evaluatePositionAtPrice(pos, 100 * r);
    const textbookIlPct = fullRangeImpermanentLoss(r) * 100;
    approxEqual(ev.ilVsSplitPct, textbookIlPct, 1e-2, `Full-range IL at r=${r}`);
  }
});

test('CLMM capital efficiency multiplier matches exact Uniswap v3 closed form 1 / (1 - 1/sqrt(c))', () => {
  for (const c of [1.05, 1.1, 1.25, 1.5, 2.0]) {
    const P0 = 60;
    const m = capitalEfficiencyMultiplier(P0, P0 / c, P0 * c);
    const closedForm = 1 / (1 - 1 / Math.sqrt(c));
    approxEqual(m, closedForm, 1e-11, `Efficiency at c=${c}`);
  }
});

test('CLMM payoff concavity: IL vs initial split is <= 0 for all prices P > 0', () => {
  const pos = computeClmmPosition({
    capitalUsd: 10000,
    entryPrice: 55,
    lowerPrice: 44,
    upperPrice: 68,
  });
  const curve = generatePayoffCurve(pos, { points: 95 });
  assert.ok(curve.length >= 95);
  for (const pt of curve) {
    assert.ok(
      pt.ilVsSplitUsd <= 1e-8,
      `IL must be <= 0 at P=${pt.price}, got ${pt.ilVsSplitUsd}`
    );
  }
});

test('Concentration-adjusted pool share is strictly less than naive share when pool concentration > 1', () => {
  const s = computePoolActiveLiquidityShare({
    capitalUsd: 10000,
    poolTvlUsd: 10_000_000,
    efficiencyMultiplier: 12,
    activePoolConcentration: 4.0,
  });
  assert.ok(s.adjustedShare < s.naiveShare);
  assert.ok(s.adjustedShare > s.rawTvlShare);
});

// ============================================================================
// 2. CLMM HISTORICAL BACKTESTER CONSERVATION & REBALANCE CHURN
// ============================================================================

test('CLMM replay conservation on flat-price candles: IL === 0, 100% in-range, exact fees', () => {
  const baseTs = 1796000000;
  const candles = Array.from({ length: 48 }, (_, i) => [
    baseTs + i * 3600,
    100,
    100.5,
    99.5,
    100,
    1_000_000, // $1M/hr volume
  ]);

  const bt = backtestClmmLp({
    candles,
    capitalUsd: 10000,
    lowerPct: 0.10,
    upperPct: 0.10,
    feeRate: 0.0004,
    poolTvlUsd: 10_000_000,
    activePoolConcentration: 4.0,
    rebalanceMode: 'none',
  });

  approxEqual(bt.summary.impermanentLossUsd, 0, 1e-8, 'Flat close => 0 IL');
  approxEqual(bt.summary.timeInRangePct, 100, 1e-8, 'Always in-range');
  const expectedFees = 48 * 1_000_000 * 0.0004 * bt.shareInfo.adjustedShare;
  approxEqual(bt.summary.grossFeesUsd, expectedFees, 1e-8, 'Exact fee conservation');
  approxEqual(bt.summary.finalEquityUsd, 10000 + expectedFees, 1e-8, 'Equity == C + Fees');
});

test('CLMM replay out-of-range earns zero fees once price breaks below Pa', () => {
  const baseTs = 1796000000;
  const candles = [
    [baseTs, 100, 100, 100, 100, 0], // Entry bar at 100, range [95, 105]
    [baseTs + 3600, 80, 85, 78, 80, 5_000_000],
    [baseTs + 7200, 80, 84, 75, 76, 5_000_000],
  ];

  const bt = backtestClmmLp({
    candles,
    capitalUsd: 10000,
    lowerPct: 0.05,
    upperPct: 0.05,
    feeRate: 0.0025,
    poolTvlUsd: 2_000_000,
    rebalanceMode: 'none',
  });

  approxEqual(bt.summary.grossFeesUsd, 0, 1e-9, 'Zero fees when strictly out of range');
  assert.equal(bt.summary.finalStatus, 'below-range');
  assert.ok(bt.summary.impermanentLossUsd < 0, 'Negative IL after crash below range');
});

test('Candle in-range overlap fraction handles partial, full, and disjoint spans', () => {
  approxEqual(candleInRangeFraction({ high: 110, low: 90, close: 100 }, 95, 105), 0.5, 1e-9);
  approxEqual(candleInRangeFraction({ high: 104, low: 96, close: 100 }, 95, 105), 1.0, 1e-9);
  approxEqual(candleInRangeFraction({ high: 90, low: 80, close: 85 }, 95, 105), 0.0, 1e-9);
});

test('Auto-rebalance incurs explicit swap fees & slippage costs on trending volatility', () => {
  const baseTs = 1796000000;
  // Oscillating downtrend that triggers multiple range exits
  const prices = [
    100, 98, 95, 91, 88, 86, 89, 93, 87, 82, 79, 76, 74, 78, 83, 81, 75, 71, 68, 70,
    73, 69, 66, 65, 68, 72, 74, 71, 69, 67,
  ];
  const candles = prices.map((p, i) => [
    baseTs + i * 3600,
    i === 0 ? p : prices[i - 1],
    Math.max(p, i === 0 ? p : prices[i - 1]) * 1.01,
    Math.min(p, i === 0 ? p : prices[i - 1]) * 0.99,
    p,
    800_000,
  ]);

  const rebal = backtestClmmLp({
    candles,
    capitalUsd: 25000,
    lowerPct: 0.06,
    upperPct: 0.06,
    feeRate: 0.0025,
    poolTvlUsd: 500_000,
    rebalanceMode: 'on-exit',
    rebalanceCooldownBars: 2,
  });

  assert.ok(rebal.summary.rebalanceCount >= 2, 'Expected multiple rebalances');
  assert.ok(rebal.summary.rebalanceCostUsd > 0, 'Rebalance must incur explicit costs');
  assert.ok(rebal.summary.rebalanceSlippageUsd > 0, 'Rebalance must incur AMM slippage');
  assert.ok(rebal.summary.rebalanceFeeUsd > 0, 'Rebalance must incur DEX swap fees');

  const cmp = compareLpStrategies({ candles, capitalUsd: 10000, feeRate: 0.0025, poolTvlUsd: 500_000 });
  assert.equal(cmp.length, 4);
});

// ============================================================================
// 3. SLIPPAGE-HONEST DEX STRATEGY BACKTESTER INVARIANTS
// ============================================================================

test('AMM slippage is strictly monotonic in trade size and inverse in pool TVL', () => {
  const s1 = estimateAmmSlippageRate(1000, 1_000_000);
  const s2 = estimateAmmSlippageRate(10000, 1_000_000);
  const s3 = estimateAmmSlippageRate(50000, 1_000_000);
  assert.ok(s1 < s2 && s2 < s3, 'Slippage increases monotonically with trade size');

  const deepPool = estimateAmmSlippageRate(10000, 10_000_000);
  assert.ok(deepPool < s2, 'Deeper TVL strictly reduces slippage');
});

test('Rule strategy backtester reports Gross > Net whenever trades execute and supports all 3 strategies', () => {
  const baseTs = 1796000000;
  // Synthetic wave series guaranteeing entries and exits across all 3 rule systems
  const candles = Array.from({ length: 120 }, (_, i) => {
    const wave = 100 + 18 * Math.sin(i / 6) + 6 * Math.cos(i / 13) + i * 0.08;
    return [baseTs + i * 3600, wave * 0.995, wave * 1.015, wave * 0.985, wave, 500_000];
  });

  for (const strategy of ['ema-crossover', 'rsi-mean-reversion', 'volatility-breakout']) {
    const small = backtestRuleStrategy({
      candles,
      strategy,
      capitalUsd: 10000,
      tradeSizeUsd: 5000,
      feeBps: 25,
      poolTvlUsd: 400_000,
    });
    const large = backtestRuleStrategy({
      candles,
      strategy,
      capitalUsd: 50000,
      tradeSizeUsd: 50000,
      feeBps: 25,
      poolTvlUsd: 400_000,
    });

    assert.ok(small.summary.tradeCount >= 1, `${strategy} should execute trades`);
    assert.ok(
      small.summary.netReturnPct < small.summary.grossReturnPct,
      `${strategy} net return must be strictly below gross due to fees + slippage`
    );
    assert.ok(small.summary.totalSlippageCostUsd > 0);
    assert.ok(small.summary.totalFeeCostUsd > 0);
    assert.ok(
      large.summary.frictionDragPct > small.summary.frictionDragPct,
      `${strategy} larger order size in same pool must suffer higher % slippage drag`
    );
  }
});

// ============================================================================
// 4. CROSS-DEX HYGIENE & CROSS-ASSET RWA HEDGE MATRIX
// ============================================================================

test('Pool hygiene filter flags spoof-TVL traps and ranks authentic CLMM venues', () => {
  const spoof = assessPoolHygiene({ tvlUsd: 1_750_000_000, volume24hUsd: 2_500_000 });
  assert.equal(spoof.suspicious, true);
  assert.ok(spoof.flags.includes('SPOOF_TVL_ANOMALY'));

  const legit = assessPoolHygiene({ tvlUsd: 13_200_000, volume24hUsd: 238_000_000 });
  assert.equal(legit.suspicious, false);

  const cmp = compareDexPools(
    [
      { address: 'spoof1', name: 'MONERO / SOL', dex: 'raydium-clmm', tvlUsd: 1_700_000_000, volume24hUsd: 2_000_000 },
      { address: 'orca1', name: 'SOL / USDC', dex: 'orca', tvlUsd: 13_200_000, volume24hUsd: 238_000_000 },
      { address: 'ray1', name: 'SOL / USDC', dex: 'raydium-clmm', tvlUsd: 4_400_000, volume24hUsd: 46_700_000 },
    ],
    { capitalUsd: 10000, rangePct: 0.15 }
  );

  assert.equal(cmp.filteredOut.length, 1);
  assert.equal(cmp.ranked.length, 2);
  assert.equal(cmp.winner.address, 'orca1');
});

test('Cross-asset correlation matrix & RWA hedge simulation reduce volatility and drawdown', () => {
  approxEqual(pearsonCorrelation([1, 2, 3, 4], [2, 4, 6, 8]), 1.0, 1e-12);
  approxEqual(pearsonCorrelation([1, 2, 3, 4], [8, 6, 4, 2]), -1.0, 1e-12);

  const dayMs = 86400 * 1000;
  const startMs = Date.UTC(2026, 10, 1);
  const solPrices = [];
  const paxgPrices = [];
  const usdyPrices = [];

  let sol = 100;
  let paxg = 3500;
  let usdy = 1.15;
  for (let d = 0; d < 30; d++) {
    const shock = d % 3 === 0 ? -0.06 : d % 2 === 0 ? 0.04 : -0.02;
    sol *= 1 + shock;
    paxg *= 1 - shock * 0.12 + 0.0015; // Mild negative correlation to crypto stress
    usdy *= 1 + 0.045 / 365;
    solPrices.push([startMs + d * dayMs, sol]);
    paxgPrices.push([startMs + d * dayMs, paxg]);
    usdyPrices.push([startMs + d * dayMs, usdy]);
  }

  const series = { SOL: solPrices, PAXG: paxgPrices, USDY: usdyPrices };
  const mat = computeCrossAssetMatrix(series);
  approxEqual(mat.matrix.SOL.SOL, 1.0, 1e-12);
  approxEqual(mat.matrix.SOL.PAXG, mat.matrix.PAXG.SOL, 1e-12);
  assert.ok(mat.matrix.SOL.PAXG < 0, 'Counter-cyclical RWA gold shows negative correlation');

  const hedge = simulateHedgedPortfolio(
    series,
    { SOL: 0.5, PAXG: 0.3, USDY: 0.2 },
    { baselineWeights: { SOL: 1.0 }, capitalUsd: 10000 }
  );
  assert.ok(hedge.volReductionPct > 35, 'RWA hedge meaningfully cuts volatility');
  assert.ok(hedge.drawdownReductionPct > 35, 'RWA hedge meaningfully cuts max drawdown');
});

// ============================================================================
// 5. LIVE COINGECKO / GECKOTERMINAL END-TO-END VERIFICATION
// ============================================================================

test(
  'LIVE API: Fetch real Solana Orca SOL/USDC OHLCV & CoinGecko PAXG chart and run engine',
  { skip: process.env.RUN_LIVE_API_TESTS !== '1' },
  async () => {
    const client = new RangeForgeDataClient({ minIntervalMs: 1500 });
    const pool = await client.fetchPoolByAddress(
      'Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE'
    );
    assert.ok(pool.tvlUsd > 100_000, 'Orca SOL/USDC pool should have deep TVL');

    const ohlcv = await client.fetchPoolOhlcv(pool.address, {
      timeframe: 'hour',
      limit: 72,
    });
    assert.ok(ohlcv.ohlcvList.length >= 24, 'Should receive hourly Solana OHLCV candles');

    const bt = backtestClmmLp({
      candles: ohlcv.ohlcvList,
      capitalUsd: 10000,
      lowerPct: 0.15,
      upperPct: 0.15,
      feeRate: 0.0004,
      poolTvlUsd: pool.tvlUsd,
    });
    assert.ok(Number.isFinite(bt.summary.finalEquityUsd));
    assert.ok(bt.summary.grossFeesUsd >= 0);

    const paxgChart = await client.fetchCoinMarketChart('pax-gold', { days: 14 });
    assert.ok(paxgChart.length >= 14, 'CoinGecko pax-gold market chart should return >= 14 points');
  }
);
