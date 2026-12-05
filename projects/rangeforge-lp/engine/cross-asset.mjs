/**
 * RangeForge LP — Cross-DEX Pool Comparator & Cross-Asset Crypto × Tokenized RWA Hedge Engine
 *
 * 1. Filters spoof-TVL / zero-liquidity traps on Solana DEXs and ranks authentic
 *    Raydium CLMM, Orca Whirlpool, Meteora DLMM, and Raydium AMM pools side-by-side
 *    using concentration-adjusted Fee APR and optional 7-day backtested net returns.
 * 2. Computes real 30-day Pearson return correlation matrices, annualized volatility,
 *    Sharpe ratios, max drawdowns, and 95% historical VaR across Solana crypto assets
 *    and Tokenized RWA/Commodities (PAXG, XAUT, USDY) from CoinGecko API v3.
 */

import {
  capitalEfficiencyMultiplier,
  computePoolActiveLiquidityShare,
  defaultPoolConcentrationForDex,
  resolvePoolFeeRate,
} from './clmm-math.mjs';
import { backtestClmmLp } from './backtester.mjs';

export const DEX_DISPLAY_META = {
  orca: { name: 'Orca Whirlpool', type: 'CLMM', color: '#F59E0B' },
  'raydium-clmm': { name: 'Raydium CLMM', type: 'CLMM', color: '#0EA5E9' },
  meteora: { name: 'Meteora DLMM', type: 'DLMM', color: '#10B981' },
  raydium: { name: 'Raydium AMM', type: 'CPMM', color: '#6366F1' },
  'raydium-cpmm': { name: 'Raydium CPMM', type: 'CPMM', color: '#818CF8' },
  'pancakeswap-v3-solana': { name: 'PancakeSwap v3', type: 'CLMM', color: '#38BDF8' },
  zerofi: { name: 'ZeroFi', type: 'PMM', color: '#94A3B8' },
  pumpswap: { name: 'PumpSwap', type: 'Bonding/AMM', color: '#EC4899' },
};

export function formatDexLabel(dexId = '') {
  const key = String(dexId).toLowerCase();
  if (DEX_DISPLAY_META[key]) return DEX_DISPLAY_META[key];
  return { name: dexId || 'Solana DEX', type: 'DEX', color: '#94A3B8' };
}

/**
 * Detect spoof-TVL, unbacked bonding curves, or dust/illiquid traps on Solana pools.
 * Returns { suspicious: boolean, flags: string[] }.
 */
export function assessPoolHygiene(pool) {
  const flags = [];
  const tvl = Number(pool.tvlUsd || 0);
  const vol24 = Number(pool.volume24hUsd || 0);
  const volToTvl = tvl > 0 ? vol24 / tvl : 0;

  if (tvl < 25000) flags.push('LOW_TVL (<$25K)');
  if (vol24 < 5000) flags.push('LOW_VOLUME (<$5K)');
  // Classic Solana spoof-reserve honeypot: huge fake TVL (> $100M) with tiny turnover (< 1.5%/day)
  if (tvl > 100_000_000 && volToTvl < 0.015) {
    flags.push('SPOOF_TVL_ANOMALY');
  }
  // Extreme wash-volume warning: turnover > 80x TVL in 24h
  if (tvl > 0 && volToTvl > 80) {
    flags.push('EXTREME_TURNOVER_CHECK');
  }

  return {
    suspicious:
      flags.includes('SPOOF_TVL_ANOMALY') ||
      flags.includes('LOW_TVL (<$25K)') ||
      flags.includes('LOW_VOLUME (<$5K)'),
    flags,
  };
}

/**
 * Compare Solana pools across Raydium CLMM, Orca Whirlpool, Meteora DLMM, etc.
 * for a given deposit size and symmetric LP range (±rangePct).
 */
export function compareDexPools(
  pools = [],
  {
    capitalUsd = 10000,
    rangePct = 0.15,
    includeSuspicious = false,
    ohlcvByPool = {},
  } = {}
) {
  const analyzed = [];
  const filteredOut = [];

  for (const pool of pools) {
    const tvlUsd = Number(pool.tvlUsd || 0);
    const volume24hUsd = Number(pool.volume24hUsd || 0);
    const hygiene = assessPoolHygiene({ tvlUsd, volume24hUsd });

    if (hygiene.suspicious && !includeSuspicious) {
      filteredOut.push({ ...pool, hygiene });
      continue;
    }

    const { feeRate, source: feeSource } = resolvePoolFeeRate(pool);
    const dexMeta = formatDexLabel(pool.dex);
    const activePoolConcentration =
      pool.activePoolConcentration ?? defaultPoolConcentrationForDex(pool.dex);

    const isClmm = dexMeta.type === 'CLMM' || dexMeta.type === 'DLMM';
    const efficiency = isClmm
      ? capitalEfficiencyMultiplier(100, 100 * (1 - rangePct), 100 * (1 + rangePct))
      : 1.0;

    const shareInfo = computePoolActiveLiquidityShare({
      capitalUsd,
      poolTvlUsd: Math.max(1, tvlUsd),
      efficiencyMultiplier: efficiency,
      activePoolConcentration: isClmm ? activePoolConcentration : 1.0,
    });

    const estDailyFeesUsd = volume24hUsd * feeRate * shareInfo.adjustedShare;
    const estFeeAprPct = ((estDailyFeesUsd * 365) / capitalUsd) * 100;
    const volToTvl = tvlUsd > 0 ? volume24hUsd / tvlUsd : 0;

    // Optional historical OHLCV replay if candles were supplied for this pool
    let backtest7d = null;
    const candles = ohlcvByPool[pool.address];
    if (Array.isArray(candles) && candles.length >= 12) {
      try {
        const bt = backtestClmmLp({
          candles,
          capitalUsd,
          lowerPct: isClmm ? rangePct : 0.95,
          upperPct: isClmm ? rangePct : 10.0,
          feeRate,
          poolTvlUsd: Math.max(1, tvlUsd),
          activePoolConcentration: isClmm ? activePoolConcentration : 1.0,
          rebalanceMode: 'none',
        });
        backtest7d = {
          netReturnPct: bt.summary.netReturnPct,
          hodlReturnPct: bt.summary.hodlReturnPct,
          lpVsHodlPct: bt.summary.lpVsHodlPct,
          grossFeeYieldPct: bt.summary.grossFeeYieldPct,
          impermanentLossPct: bt.summary.impermanentLossPct,
          timeInRangePct: bt.summary.timeInRangePct,
          breakevenDaysOnIl: bt.summary.breakevenDaysOnIl,
          durationDays: bt.config.durationDays,
        };
      } catch {
        backtest7d = null;
      }
    }

    // Risk-adjusted composite score favoring verified 7D backtests, sustainable fee capture & deep TVL
    const depthFactor = Math.min(1, Math.log10(Math.max(1000, tvlUsd)) / 7);
    const yieldScore = backtest7d
      ? 100 + backtest7d.lpVsHodlPct * 8 + backtest7d.grossFeeYieldPct * 6
      : Math.min(250, estFeeAprPct) * 0.25;
    const compositeScore = yieldScore * (0.55 + 0.45 * depthFactor);

    analyzed.push({
      ...pool,
      dexName: dexMeta.name,
      dexType: dexMeta.type,
      dexColor: dexMeta.color,
      tvlUsd,
      volume24hUsd,
      volToTvl,
      feeRate,
      feeBps: feeRate * 10000,
      feeSource,
      activePoolConcentration: isClmm ? activePoolConcentration : 1.0,
      efficiencyMultiplier: efficiency,
      estDailyFeesUsd,
      estFeeAprPct,
      hygiene,
      backtest7d,
      compositeScore,
    });
  }

  analyzed.sort((a, b) => {
    if (a.backtest7d && b.backtest7d) {
      return b.backtest7d.lpVsHodlPct - a.backtest7d.lpVsHodlPct;
    }
    return b.compositeScore - a.compositeScore;
  });

  return {
    ranked: analyzed,
    winner: analyzed[0] || null,
    filteredOut,
  };
}

// --- Cross-Asset Correlation & Tokenized RWA Hedge Math ---

/**
 * Align CoinGecko `market_chart` `[timestampMs, price]` arrays to common daily UTC dates
 * and compute clean simple daily return arrays.
 */
export function alignDailySeries(seriesBySymbol) {
  const symbols = Object.keys(seriesBySymbol);
  const dailyBySymbol = {};

  for (const sym of symbols) {
    const raw = seriesBySymbol[sym] || [];
    const byDay = new Map();
    for (const point of raw) {
      const tsMs = Array.isArray(point) ? Number(point[0]) : Number(point.tsMs ?? point.ts * 1000);
      const price = Array.isArray(point) ? Number(point[1]) : Number(point.price);
      if (!Number.isFinite(tsMs) || !Number.isFinite(price) || price <= 0) continue;
      const dayKey = new Date(tsMs).toISOString().slice(0, 10);
      byDay.set(dayKey, price); // Keep latest close price in each UTC day
    }
    dailyBySymbol[sym] = byDay;
  }

  // Intersection of all dates across all assets
  const dateSets = symbols.map((s) => new Set(dailyBySymbol[s].keys()));
  if (!dateSets.length) return { dates: [], prices: {}, returns: {} };

  const commonDates = Array.from(dateSets[0])
    .filter((d) => dateSets.every((set) => set.has(d)))
    .sort();

  const prices = {};
  const returns = {};
  for (const sym of symbols) {
    const pArr = commonDates.map((d) => dailyBySymbol[sym].get(d));
    prices[sym] = pArr;
    const rArr = [];
    for (let i = 1; i < pArr.length; i++) {
      rArr.push((pArr[i] - pArr[i - 1]) / pArr[i - 1]);
    }
    returns[sym] = rArr;
  }

  return { dates: commonDates, prices, returns };
}

export function pearsonCorrelation(xs, ys) {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return 0;
  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i++) {
    sumX += xs[i];
    sumY += ys[i];
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let cov = 0;
  let varX = 0;
  let varY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    cov += dx * dy;
    varX += dx * dx;
    varY += dy * dy;
  }
  const denom = Math.sqrt(varX * varY);
  if (denom <= 1e-12) return 0;
  return Math.max(-1, Math.min(1, cov / denom));
}

function statsForReturnSeries(prices, returns, riskFreeRate = 0.045) {
  const n = returns.length;
  const mean = n > 0 ? returns.reduce((a, b) => a + b, 0) / n : 0;
  const variance =
    n > 1
      ? returns.reduce((acc, r) => acc + (r - mean) ** 2, 0) / (n - 1)
      : 0;
  const dailyVol = Math.sqrt(variance);
  const annVolPct = dailyVol * Math.sqrt(365) * 100;
  const totalReturnPct =
    prices.length >= 2 && prices[0] > 0
      ? ((prices[prices.length - 1] - prices[0]) / prices[0]) * 100
      : 0;

  let peak = -Infinity;
  let maxDdPct = 0;
  for (const p of prices) {
    if (p > peak) peak = p;
    if (peak > 0) {
      const dd = ((p - peak) / peak) * 100;
      if (dd < maxDdPct) maxDdPct = dd;
    }
  }

  const annReturn = mean * 365;
  const sharpe = dailyVol > 1e-12 ? (annReturn - riskFreeRate) / (dailyVol * Math.sqrt(365)) : 0;

  // 95% Historical daily VaR (5th percentile loss)
  const sortedRets = [...returns].sort((a, b) => a - b);
  const idx5 = Math.max(0, Math.floor(0.05 * sortedRets.length));
  const var95DailyPct = sortedRets.length ? sortedRets[idx5] * 100 : 0;

  return {
    startPrice: prices[0] ?? 0,
    endPrice: prices[prices.length - 1] ?? 0,
    totalReturnPct,
    annVolPct,
    maxDrawdownPct: maxDdPct,
    sharpeRatio: sharpe,
    var95DailyPct,
  };
}

/**
 * Compute full 30-day Cross-Asset Correlation Matrix & per-asset risk metrics
 * spanning Solana crypto assets and Tokenized RWA/Commodities (PAXG, XAUT, USDY).
 */
export function computeCrossAssetMatrix(seriesBySymbol, { riskFreeRate = 0.045 } = {}) {
  const { dates, prices, returns } = alignDailySeries(seriesBySymbol);
  const symbols = Object.keys(prices);

  const matrix = {};
  const assetStats = {};

  for (const s1 of symbols) {
    assetStats[s1] = statsForReturnSeries(prices[s1], returns[s1], riskFreeRate);
    matrix[s1] = {};
    for (const s2 of symbols) {
      matrix[s1][s2] = s1 === s2 ? 1 : pearsonCorrelation(returns[s1], returns[s2]);
    }
  }

  return {
    symbols,
    dates,
    dayCount: dates.length,
    matrix,
    assetStats,
    prices,
    returns,
  };
}

/**
 * Simulate an interactive Crypto × Tokenized RWA Hedged Portfolio vs Unhedged Crypto Baseline.
 *
 * weights: e.g. { SOL: 0.55, JUP: 0.10, PAXG: 0.20, USDY: 0.15 }
 * baselineWeights: e.g. { SOL: 1.0 }
 */
export function simulateHedgedPortfolio(
  seriesBySymbol,
  weights,
  {
    baselineWeights = { SOL: 1.0 },
    capitalUsd = 10000,
    riskFreeRate = 0.045,
  } = {}
) {
  const { dates, prices, returns } = alignDailySeries(seriesBySymbol);
  if (dates.length < 2) {
    throw new Error('At least 2 aligned daily dates required for portfolio hedge simulation');
  }

  function normalizeWeights(wMap) {
    const entries = Object.entries(wMap).filter(
      ([sym, w]) => prices[sym] && Number.isFinite(w) && w > 0
    );
    const total = entries.reduce((s, [, w]) => s + w, 0);
    if (total <= 0) throw new Error('Portfolio weights must sum to > 0');
    return Object.fromEntries(entries.map(([sym, w]) => [sym, w / total]));
  }

  const normW = normalizeWeights(weights);
  const normBase = normalizeWeights(baselineWeights);

  const hedgedCurve = [capitalUsd];
  const baselineCurve = [capitalUsd];
  const hedgedRets = [];
  const baseRets = [];

  for (let i = 0; i < dates.length - 1; i++) {
    let rH = 0;
    for (const [sym, w] of Object.entries(normW)) {
      rH += w * returns[sym][i];
    }
    let rB = 0;
    for (const [sym, w] of Object.entries(normBase)) {
      rB += w * returns[sym][i];
    }
    hedgedRets.push(rH);
    baseRets.push(rB);
    hedgedCurve.push(hedgedCurve[hedgedCurve.length - 1] * (1 + rH));
    baselineCurve.push(baselineCurve[baselineCurve.length - 1] * (1 + rB));
  }

  const hedgedStats = statsForReturnSeries(hedgedCurve, hedgedRets, riskFreeRate);
  const baselineStats = statsForReturnSeries(baselineCurve, baseRets, riskFreeRate);

  const volReductionPct =
    baselineStats.annVolPct > 0
      ? ((baselineStats.annVolPct - hedgedStats.annVolPct) / baselineStats.annVolPct) * 100
      : 0;
  const drawdownReductionPct =
    Math.abs(baselineStats.maxDrawdownPct) > 0
      ? ((Math.abs(baselineStats.maxDrawdownPct) - Math.abs(hedgedStats.maxDrawdownPct)) /
          Math.abs(baselineStats.maxDrawdownPct)) *
        100
      : 0;

  return {
    dates,
    weights: normW,
    baselineWeights: normBase,
    hedged: hedgedStats,
    baseline: baselineStats,
    volReductionPct,
    drawdownReductionPct,
    sharpeDelta: hedgedStats.sharpeRatio - baselineStats.sharpeRatio,
    var95SavingsUsd:
      (Math.abs(baselineStats.var95DailyPct) - Math.abs(hedgedStats.var95DailyPct)) *
      0.01 *
      capitalUsd,
    equityCurve: dates.map((date, idx) => ({
      date,
      hedgedUsd: hedgedCurve[idx],
      baselineUsd: baselineCurve[idx],
    })),
  };
}
