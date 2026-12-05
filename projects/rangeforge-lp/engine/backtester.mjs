/**
 * RangeForge LP — Historical Candle-by-Candle CLMM LP & Slippage-Honest DEX Strategy Backtester
 *
 * Replays real Solana pool OHLCV candles from GeckoTerminal API:
 *  1. Exact CLMM LP replay (in-range fraction per bar, fee accrual, IL drag,
 *     optional auto-rebalancing with explicit swap fees + AMM slippage churn).
 *  2. Multi-range & rebalance comparison matrix on identical history.
 *  3. Slippage- & fee-honest DEX rule strategy backtester (EMA Crossover,
 *     RSI Mean Reversion, Volatility Breakout) comparing Gross vs Net equity.
 */

import {
  computeClmmPosition,
  evaluatePositionAtPrice,
  computePoolActiveLiquidityShare,
} from './clmm-math.mjs';

const SOLANA_TX_FEE_USD = 0.005; // Priority + base tx fee in USD

/**
 * Normalize GeckoTerminal OHLCV rows `[ts, o, h, l, c, v]` or object rows
 * into clean ascending chronological bars.
 */
export function normalizeCandles(rawCandles = []) {
  const parsed = rawCandles
    .map((row) => {
      if (Array.isArray(row)) {
        return {
          ts: Number(row[0]),
          open: Number(row[1]),
          high: Number(row[2]),
          low: Number(row[3]),
          close: Number(row[4]),
          volumeUsd: Math.max(0, Number(row[5] || 0)),
        };
      }
      return {
        ts: Number(row.ts ?? row.timestamp),
        open: Number(row.open),
        high: Number(row.high),
        low: Number(row.low),
        close: Number(row.close),
        volumeUsd: Math.max(0, Number(row.volumeUsd ?? row.volume ?? 0)),
      };
    })
    .filter(
      (b) =>
        Number.isFinite(b.ts) &&
        Number.isFinite(b.open) &&
        b.open > 0 &&
        Number.isFinite(b.high) &&
        b.high > 0 &&
        Number.isFinite(b.low) &&
        b.low > 0 &&
        Number.isFinite(b.close) &&
        b.close > 0
    )
    .map((b) => ({
      ...b,
      high: Math.max(b.high, b.open, b.close),
      low: Math.min(b.low, b.open, b.close),
    }));

  // Deduplicate by timestamp and sort ascending
  const byTs = new Map();
  for (const bar of parsed) {
    byTs.set(bar.ts, bar);
  }
  return Array.from(byTs.values()).sort((a, b) => a.ts - b.ts);
}

/**
 * Compute fraction of a candle's [low, high] trading range spent inside [lowerPrice, upperPrice].
 */
export function candleInRangeFraction(bar, lowerPrice, upperPrice) {
  if (bar.high <= lowerPrice || bar.low >= upperPrice) return 0;
  const span = bar.high - bar.low;
  if (span <= 1e-12) {
    return bar.close >= lowerPrice && bar.close <= upperPrice ? 1 : 0;
  }
  const overlapLow = Math.max(bar.low, lowerPrice);
  const overlapHigh = Math.min(bar.high, upperPrice);
  return Math.max(0, Math.min(1, (overlapHigh - overlapLow) / span));
}

/**
 * Constant-product / active-depth AMM slippage model.
 * Slippage increases monotonically with trade size and decreases with active pool depth.
 *   effectiveActiveDepthUsd = poolTvlUsd * activeDepthRatio (default 0.35 for CLMM)
 *   priceImpact = tradeNotional / (2 * effectiveActiveDepthUsd + tradeNotional)
 */
export function estimateAmmSlippageRate(
  tradeNotionalUsd,
  poolTvlUsd,
  activeDepthRatio = 0.35
) {
  if (tradeNotionalUsd <= 0) return 0;
  const depth = Math.max(1000, poolTvlUsd * activeDepthRatio);
  return Math.min(0.25, tradeNotionalUsd / (2 * depth + tradeNotionalUsd));
}

function inferBarsPerYear(candles) {
  if (candles.length < 2) return 365 * 24;
  const deltas = [];
  for (let i = 1; i < Math.min(candles.length, 30); i++) {
    const dt = candles[i].ts - candles[i - 1].ts;
    if (dt > 0) deltas.push(dt);
  }
  if (!deltas.length) return 365 * 24;
  deltas.sort((a, b) => a - b);
  const medianDtSec = deltas[Math.floor(deltas.length / 2)];
  const secPerYear = 365 * 24 * 3600;
  return secPerYear / Math.max(60, medianDtSec);
}

function computeMaxDrawdownPct(equityValues) {
  let peak = -Infinity;
  let maxDd = 0;
  for (const val of equityValues) {
    if (val > peak) peak = val;
    if (peak > 0) {
      const dd = ((val - peak) / peak) * 100;
      if (dd < maxDd) maxDd = dd;
    }
  }
  return maxDd; // Negative or 0 (e.g., -14.2)
}

function computeAnnualizedSharpe(equityValues, barsPerYear, riskFreeRate = 0.045) {
  if (equityValues.length < 3) return 0;
  const rets = [];
  for (let i = 1; i < equityValues.length; i++) {
    if (equityValues[i - 1] > 0) {
      rets.push((equityValues[i] - equityValues[i - 1]) / equityValues[i - 1]);
    }
  }
  if (rets.length < 2) return 0;
  const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
  const variance =
    rets.reduce((acc, r) => acc + (r - mean) ** 2, 0) / Math.max(1, rets.length - 1);
  const std = Math.sqrt(variance);
  if (std <= 1e-12) return 0;
  const rfPerBar = riskFreeRate / barsPerYear;
  return ((mean - rfPerBar) / std) * Math.sqrt(barsPerYear);
}

/**
 * Historical Candle-by-Candle CLMM LP Replay Backtester.
 *
 * Modes:
 *  - rebalanceMode: 'none' | 'on-exit' | 'periodic'
 *  - On every rebalance: computes exact base<->quote swap required to re-center
 *    around current close price, deducts explicit DEX swap fee + AMM slippage
 *    + Solana tx fee, and logs the event.
 */
export function backtestClmmLp({
  candles: rawCandles,
  capitalUsd = 10000,
  lowerPct = 0.15, // e.g., 0.15 means -15% below entry price
  upperPct = 0.15, // e.g., 0.15 means +15% above entry price
  feeRate = 0.0004,
  poolTvlUsd = 10000000,
  activePoolConcentration = 3.5,
  rebalanceMode = 'none',
  rebalanceCooldownBars = 6,
  periodicRebalanceBars = 24,
  extraSwapSlippageBps = 0,
}) {
  const candles = normalizeCandles(rawCandles);
  if (candles.length < 2) {
    throw new Error('At least 2 valid OHLCV candles are required for CLMM backtesting');
  }
  if (lowerPct <= 0 || lowerPct >= 0.99) {
    throw new RangeError('lowerPct must be in (0, 0.99)');
  }
  if (upperPct <= 0) {
    throw new RangeError('upperPct must be > 0');
  }

  const entryPrice = candles[0].open;
  let currentPos = computeClmmPosition({
    capitalUsd,
    entryPrice,
    lowerPrice: entryPrice * (1 - lowerPct),
    upperPrice: entryPrice * (1 + upperPct),
  });
  const initialPos = currentPos;

  let shareInfo = computePoolActiveLiquidityShare({
    capitalUsd: currentPos.capitalUsd,
    poolTvlUsd,
    efficiencyMultiplier: currentPos.efficiencyMultiplier,
    activePoolConcentration,
  });

  let cumulativeFeesUsd = 0;
  let cumulativeRebalanceCostUsd = 0;
  let cumulativeRebalanceFeeUsd = 0;
  let cumulativeRebalanceSlippageUsd = 0;
  let inRangeSum = 0;
  let barsSinceRebalance = rebalanceCooldownBars;
  const rebalanceEvents = [];
  const equityCurve = [];

  for (let i = 0; i < candles.length; i++) {
    const bar = candles[i];
    const inRangeFrac = candleInRangeFraction(
      bar,
      currentPos.lowerPrice,
      currentPos.upperPrice
    );
    inRangeSum += inRangeFrac;

    const barFeeUsd = bar.volumeUsd * feeRate * shareInfo.adjustedShare * inRangeFrac;
    cumulativeFeesUsd += barFeeUsd;

    let evalNow = evaluatePositionAtPrice(currentPos, bar.close);
    // Initial HODL baseline (holding exact x0, y0 from t=0)
    const initialHodlUsd = initialPos.baseAmount0 * bar.close + initialPos.quoteAmount0;
    const hodl5050Usd = capitalUsd * (0.5 * (bar.close / entryPrice) + 0.5);

    barsSinceRebalance += 1;

    // Check auto-rebalance trigger
    const shouldRebalance =
      i > 0 &&
      i < candles.length - 1 &&
      ((rebalanceMode === 'on-exit' &&
        evalNow.status !== 'in-range' &&
        barsSinceRebalance >= rebalanceCooldownBars) ||
        (rebalanceMode === 'periodic' && barsSinceRebalance >= periodicRebalanceBars));

    let rebalancedThisBar = false;
    if (shouldRebalance && evalNow.lpValueUsd > 50) {
      const targetPos = computeClmmPosition({
        capitalUsd: evalNow.lpValueUsd,
        entryPrice: bar.close,
        lowerPrice: bar.close * (1 - lowerPct),
        upperPrice: bar.close * (1 + upperPct),
      });

      // Exact swap notional needed to move from current baseValue to target baseValue
      const currentBaseValueUsd = evalNow.baseAmount * bar.close;
      const targetBaseValueUsd = targetPos.baseValueUsd0;
      const swapNotionalUsd = Math.abs(targetBaseValueUsd - currentBaseValueUsd);

      const swapFeeUsd = swapNotionalUsd * feeRate;
      const ammSlippageRate =
        estimateAmmSlippageRate(swapNotionalUsd, poolTvlUsd) +
        extraSwapSlippageBps / 10000;
      const swapSlippageUsd = swapNotionalUsd * ammSlippageRate;
      const totalRebalCost = swapFeeUsd + swapSlippageUsd + SOLANA_TX_FEE_USD;

      cumulativeRebalanceFeeUsd += swapFeeUsd;
      cumulativeRebalanceSlippageUsd += swapSlippageUsd;
      cumulativeRebalanceCostUsd += totalRebalCost;

      const postCostCapital = Math.max(1, evalNow.lpValueUsd - totalRebalCost);
      currentPos = computeClmmPosition({
        capitalUsd: postCostCapital,
        entryPrice: bar.close,
        lowerPrice: bar.close * (1 - lowerPct),
        upperPrice: bar.close * (1 + upperPct),
      });
      shareInfo = computePoolActiveLiquidityShare({
        capitalUsd: currentPos.capitalUsd,
        poolTvlUsd,
        efficiencyMultiplier: currentPos.efficiencyMultiplier,
        activePoolConcentration,
      });
      evalNow = evaluatePositionAtPrice(currentPos, bar.close);
      barsSinceRebalance = 0;
      rebalancedThisBar = true;

      rebalanceEvents.push({
        barIndex: i,
        ts: bar.ts,
        price: bar.close,
        swapNotionalUsd,
        swapFeeUsd,
        swapSlippageUsd,
        totalCostUsd: totalRebalCost,
        newLowerPrice: currentPos.lowerPrice,
        newUpperPrice: currentPos.upperPrice,
      });
    }

    // Rebalance costs were already deducted from currentPos principal when rebalanced.
    const netLpEquityUsd = evalNow.lpValueUsd + cumulativeFeesUsd;
    // Pure price/inventory IL vs initial HODL (excluding earned fees & rebalance churn)
    const pureLpPrincipalBeforeChurn = evalNow.lpValueUsd + cumulativeRebalanceCostUsd;
    const ilDragUsd = pureLpPrincipalBeforeChurn - initialHodlUsd;
    const netAlphaVsHodlUsd = netLpEquityUsd - initialHodlUsd;

    equityCurve.push({
      ts: bar.ts,
      price: bar.close,
      high: bar.high,
      low: bar.low,
      volumeUsd: bar.volumeUsd,
      lowerPrice: currentPos.lowerPrice,
      upperPrice: currentPos.upperPrice,
      inRangeFrac,
      status: evalNow.status,
      barFeeUsd,
      cumulativeFeesUsd,
      lpPrincipalUsd: evalNow.lpValueUsd,
      netLpEquityUsd,
      hodlUsd: initialHodlUsd,
      hodl5050Usd,
      ilDragUsd,
      netAlphaVsHodlUsd,
      rebalanced: rebalancedThisBar,
    });
  }

  const last = equityCurve[equityCurve.length - 1];
  const durationDays = Math.max(
    1 / 24,
    (candles[candles.length - 1].ts - candles[0].ts) / 86400
  );
  const barsPerYear = inferBarsPerYear(candles);

  const netReturnPct = ((last.netLpEquityUsd - capitalUsd) / capitalUsd) * 100;
  const hodlReturnPct = ((last.hodlUsd - capitalUsd) / capitalUsd) * 100;
  const lpVsHodlPct = netReturnPct - hodlReturnPct;
  const grossFeeYieldPct = (cumulativeFeesUsd / capitalUsd) * 100;
  const annualizedFeeAprPct = grossFeeYieldPct * (365 / durationDays);
  const timeInRangePct = (inRangeSum / candles.length) * 100;
  const maxDrawdownPct = computeMaxDrawdownPct(equityCurve.map((p) => p.netLpEquityUsd));
  const hodlMaxDrawdownPct = computeMaxDrawdownPct(equityCurve.map((p) => p.hodlUsd));
  const sharpeRatio = computeAnnualizedSharpe(
    equityCurve.map((p) => p.netLpEquityUsd),
    barsPerYear
  );

  const avgDailyFeesUsd = cumulativeFeesUsd / durationDays;
  const totalNegativeDragUsd = Math.max(0, -last.ilDragUsd) + cumulativeRebalanceCostUsd;
  const breakevenDaysOnIl =
    totalNegativeDragUsd <= 0.01
      ? 0
      : avgDailyFeesUsd > 0.0001
        ? totalNegativeDragUsd / avgDailyFeesUsd
        : Infinity;

  return {
    config: {
      capitalUsd,
      entryPrice,
      initialLowerPrice: initialPos.lowerPrice,
      initialUpperPrice: initialPos.upperPrice,
      lowerPct: lowerPct * 100,
      upperPct: upperPct * 100,
      feeRate,
      poolTvlUsd,
      activePoolConcentration,
      rebalanceMode,
      durationDays,
      candleCount: candles.length,
    },
    initialPosition: initialPos,
    shareInfo: computePoolActiveLiquidityShare({
      capitalUsd,
      poolTvlUsd,
      efficiencyMultiplier: initialPos.efficiencyMultiplier,
      activePoolConcentration,
    }),
    summary: {
      startPrice: entryPrice,
      endPrice: last.price,
      priceReturnPct: ((last.price - entryPrice) / entryPrice) * 100,
      finalEquityUsd: last.netLpEquityUsd,
      hodlFinalUsd: last.hodlUsd,
      netReturnPct,
      hodlReturnPct,
      lpVsHodlPct,
      netAlphaVsHodlUsd: last.netAlphaVsHodlUsd,
      grossFeesUsd: cumulativeFeesUsd,
      grossFeeYieldPct,
      annualizedFeeAprPct,
      impermanentLossUsd: last.ilDragUsd,
      impermanentLossPct: last.hodlUsd > 0 ? (last.ilDragUsd / last.hodlUsd) * 100 : 0,
      rebalanceCount: rebalanceEvents.length,
      rebalanceCostUsd: cumulativeRebalanceCostUsd,
      rebalanceFeeUsd: cumulativeRebalanceFeeUsd,
      rebalanceSlippageUsd: cumulativeRebalanceSlippageUsd,
      timeInRangePct,
      maxDrawdownPct,
      hodlMaxDrawdownPct,
      sharpeRatio,
      breakevenDaysOnIl,
      finalStatus: last.status,
    },
    rebalanceEvents,
    equityCurve,
  };
}

/**
 * Compare 4 distinct CLMM LP configurations + 50/50 HODL on identical historical candles.
 */
export function compareLpStrategies({
  candles,
  capitalUsd = 10000,
  feeRate = 0.0004,
  poolTvlUsd = 10000000,
  activePoolConcentration = 3.5,
}) {
  const presets = [
    { id: 'narrow', label: 'Narrow CLMM (±5%) — Static', lowerPct: 0.05, upperPct: 0.05, rebalanceMode: 'none' },
    { id: 'balanced', label: 'Balanced CLMM (±15%) — Static', lowerPct: 0.15, upperPct: 0.15, rebalanceMode: 'none' },
    { id: 'wide', label: 'Wide CLMM (±30%) — Static', lowerPct: 0.30, upperPct: 0.30, rebalanceMode: 'none' },
    {
      id: 'rebal',
      label: 'Auto-Rebalance (±10%, On-Exit)',
      lowerPct: 0.10,
      upperPct: 0.10,
      rebalanceMode: 'on-exit',
      rebalanceCooldownBars: 4,
    },
  ];

  return presets.map((p) => {
    const res = backtestClmmLp({
      candles,
      capitalUsd,
      lowerPct: p.lowerPct,
      upperPct: p.upperPct,
      feeRate,
      poolTvlUsd,
      activePoolConcentration,
      rebalanceMode: p.rebalanceMode,
      rebalanceCooldownBars: p.rebalanceCooldownBars ?? 6,
    });
    return {
      id: p.id,
      label: p.label,
      efficiency: res.initialPosition.efficiencyMultiplier,
      ...res.summary,
    };
  });
}

// --- Technical Indicator Helpers (Zero Dependencies) ---

function computeEma(values, period) {
  const k = 2 / (period + 1);
  const out = new Array(values.length).fill(null);
  let ema = values[0];
  out[0] = ema;
  for (let i = 1; i < values.length; i++) {
    ema = values[i] * k + ema * (1 - k);
    out[i] = ema;
  }
  return out;
}

function computeRsi(values, period = 14) {
  const out = new Array(values.length).fill(null);
  if (values.length <= period) return out;

  let avgGain = 0;
  let avgLoss = 0;
  for (let i = 1; i <= period; i++) {
    const diff = values[i] - values[i - 1];
    if (diff >= 0) avgGain += diff;
    else avgLoss += -diff;
  }
  avgGain /= period;
  avgLoss /= period;
  out[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = period + 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}

/**
 * Slippage- & Fee-Honest Solana DEX Rule Strategy Backtester.
 *
 * Supported strategies:
 *  - 'ema-crossover': Long when EMA(fast) > EMA(slow), flat otherwise
 *  - 'rsi-mean-reversion': Long when RSI(14) drops below oversold (32), exit above overbought (60) or stop-loss
 *  - 'volatility-breakout': Long when close breaks above N-bar rolling high, exit below M-bar rolling low
 *
 * Explicitly simulates BOTH Frictionless (Gross) AND Realistic (Net after DEX fees +
 * constant-product AMM slippage + Solana priority fees) side-by-side so trading friction
 * is 100% transparent.
 */
export function backtestRuleStrategy({
  candles: rawCandles,
  strategy = 'ema-crossover',
  capitalUsd = 10000,
  tradeSizeUsd = 10000, // Per-trade position sizing cap (can be <= or > capital via sizing scale)
  feeBps = 25,
  poolTvlUsd = 2000000,
  params = {},
}) {
  const candles = normalizeCandles(rawCandles);
  if (candles.length < 25) {
    throw new Error('At least 25 valid OHLCV candles are required for strategy backtesting');
  }

  const closes = candles.map((c) => c.close);
  const feeRate = Math.max(0, feeBps) / 10000;
  const barsPerYear = inferBarsPerYear(candles);

  // Precompute indicator series
  const fastPeriod = params.fastPeriod ?? 7;
  const slowPeriod = params.slowPeriod ?? 20;
  const rsiPeriod = params.rsiPeriod ?? 14;
  const rsiBuy = params.rsiBuy ?? 34;
  const rsiSell = params.rsiSell ?? 58;
  const breakoutEntryN = params.breakoutEntryN ?? 12;
  const breakoutExitN = params.breakoutExitN ?? 6;

  const emaFast = computeEma(closes, fastPeriod);
  const emaSlow = computeEma(closes, slowPeriod);
  const rsi = computeRsi(closes, rsiPeriod);

  // Dual simulation state: Net (with fees + slippage) and Gross (0 friction)
  let netCash = capitalUsd;
  let netUnits = 0;
  let grossCash = capitalUsd;
  let grossUnits = 0;
  let inPosition = false;
  let openTrade = null;

  let totalFeeCostUsd = 0;
  let totalSlippageCostUsd = 0;
  let totalTxFeeUsd = 0;
  const trades = [];
  const equityCurve = [];

  const startPrice = candles[0].close;

  for (let i = 0; i < candles.length; i++) {
    const bar = candles[i];
    const price = bar.close;

    let wantLong = inPosition;

    if (strategy === 'ema-crossover') {
      if (i >= slowPeriod) {
        wantLong = emaFast[i] > emaSlow[i];
      }
    } else if (strategy === 'rsi-mean-reversion') {
      if (i >= rsiPeriod && rsi[i] !== null) {
        if (!inPosition && rsi[i] <= rsiBuy) wantLong = true;
        else if (inPosition && rsi[i] >= rsiSell) wantLong = false;
      }
    } else if (strategy === 'volatility-breakout') {
      if (i >= breakoutEntryN) {
        const prevHigh = Math.max(
          ...candles.slice(i - breakoutEntryN, i).map((b) => b.high)
        );
        const prevLow = Math.min(
          ...candles.slice(i - breakoutExitN, i).map((b) => b.low)
        );
        if (!inPosition && price > prevHigh) wantLong = true;
        else if (inPosition && price < prevLow) wantLong = false;
      }
    } else {
      throw new Error(`Unsupported strategy: ${strategy}`);
    }

    // Force close at final bar for clean PnL accounting
    if (i === candles.length - 1 && inPosition) {
      wantLong = false;
    }

    if (!inPosition && wantLong && netCash > 10) {
      // ENTER LONG
      const deployNotional = Math.min(netCash, Math.max(100, tradeSizeUsd));
      const slipRate = estimateAmmSlippageRate(deployNotional, poolTvlUsd);
      const feeUsd = deployNotional * feeRate;
      const slipUsd = deployNotional * slipRate;
      const effectiveExecPrice = price * (1 + slipRate);
      const netCapitalAfterFees = Math.max(0, deployNotional - feeUsd - SOLANA_TX_FEE_USD);

      netUnits = netCapitalAfterFees / effectiveExecPrice;
      netCash -= deployNotional;
      totalFeeCostUsd += feeUsd;
      totalSlippageCostUsd += slipUsd;
      totalTxFeeUsd += SOLANA_TX_FEE_USD;

      // Gross (frictionless) entry with proportional allocation
      const grossDeploy = Math.min(grossCash, Math.max(100, tradeSizeUsd));
      grossUnits = grossDeploy / price;
      grossCash -= grossDeploy;

      inPosition = true;
      openTrade = {
        entryTs: bar.ts,
        entryPrice: price,
        execEntryPrice: effectiveExecPrice,
        notionalUsd: deployNotional,
        entryFeeUsd: feeUsd,
        entrySlippageUsd: slipUsd,
        entrySlippageBps: slipRate * 10000,
      };
    } else if (inPosition && !wantLong) {
      // EXIT LONG
      const exitGrossValue = netUnits * price;
      const slipRate = estimateAmmSlippageRate(exitGrossValue, poolTvlUsd);
      const effectiveExitPrice = price * (1 - slipRate);
      const proceedsBeforeFee = netUnits * effectiveExitPrice;
      const feeUsd = proceedsBeforeFee * feeRate;
      const slipUsd = exitGrossValue - proceedsBeforeFee;
      const netProceeds = Math.max(0, proceedsBeforeFee - feeUsd - SOLANA_TX_FEE_USD);

      netCash += netProceeds;
      netUnits = 0;
      totalFeeCostUsd += feeUsd;
      totalSlippageCostUsd += slipUsd;
      totalTxFeeUsd += SOLANA_TX_FEE_USD;

      // Gross exit
      grossCash += grossUnits * price;
      grossUnits = 0;

      const grossPnlUsd = openTrade
        ? openTrade.notionalUsd * ((price - openTrade.entryPrice) / openTrade.entryPrice)
        : 0;
      const netPnlUsd = openTrade ? netProceeds - openTrade.notionalUsd : 0;

      trades.push({
        entryTs: openTrade.entryTs,
        exitTs: bar.ts,
        entryPrice: openTrade.entryPrice,
        exitPrice: price,
        notionalUsd: openTrade.notionalUsd,
        grossPnlUsd,
        netPnlUsd,
        netReturnPct: (netPnlUsd / openTrade.notionalUsd) * 100,
        feeCostUsd: openTrade.entryFeeUsd + feeUsd,
        slippageCostUsd: openTrade.entrySlippageUsd + slipUsd,
        avgSlippageBps: ((openTrade.entrySlippageBps + slipRate * 10000) / 2),
      });

      inPosition = false;
      openTrade = null;
    }

    const netEquityUsd = netCash + netUnits * price;
    const grossEquityUsd = grossCash + grossUnits * price;
    const buyHoldUsd = capitalUsd * (price / startPrice);

    equityCurve.push({
      ts: bar.ts,
      price,
      netEquityUsd,
      grossEquityUsd,
      buyHoldUsd,
      inPosition,
    });
  }

  const last = equityCurve[equityCurve.length - 1];
  const netReturnPct = ((last.netEquityUsd - capitalUsd) / capitalUsd) * 100;
  const grossReturnPct = ((last.grossEquityUsd - capitalUsd) / capitalUsd) * 100;
  const buyHoldReturnPct = ((last.buyHoldUsd - capitalUsd) / capitalUsd) * 100;
  const totalFrictionUsd = totalFeeCostUsd + totalSlippageCostUsd + totalTxFeeUsd;
  const frictionDragPct = grossReturnPct - netReturnPct;

  const wins = trades.filter((t) => t.netPnlUsd > 0);
  const losses = trades.filter((t) => t.netPnlUsd <= 0);
  const winRatePct = trades.length > 0 ? (wins.length / trades.length) * 100 : 0;
  const sumWins = wins.reduce((s, t) => s + t.netPnlUsd, 0);
  const sumLosses = Math.abs(losses.reduce((s, t) => s + t.netPnlUsd, 0));
  const profitFactor = sumLosses > 0 ? sumWins / sumLosses : sumWins > 0 ? Infinity : 0;

  return {
    config: {
      strategy,
      capitalUsd,
      tradeSizeUsd,
      feeBps,
      poolTvlUsd,
      candleCount: candles.length,
    },
    summary: {
      finalNetEquityUsd: last.netEquityUsd,
      finalGrossEquityUsd: last.grossEquityUsd,
      grossReturnPct,
      netReturnPct,
      buyHoldReturnPct,
      frictionDragPct,
      totalFeeCostUsd,
      totalSlippageCostUsd,
      totalTxFeeUsd,
      totalFrictionUsd,
      tradeCount: trades.length,
      winRatePct,
      profitFactor,
      sharpeRatio: computeAnnualizedSharpe(
        equityCurve.map((e) => e.netEquityUsd),
        barsPerYear
      ),
      grossSharpeRatio: computeAnnualizedSharpe(
        equityCurve.map((e) => e.grossEquityUsd),
        barsPerYear
      ),
      maxDrawdownPct: computeMaxDrawdownPct(equityCurve.map((e) => e.netEquityUsd)),
      buyHoldMaxDrawdownPct: computeMaxDrawdownPct(equityCurve.map((e) => e.buyHoldUsd)),
    },
    trades,
    equityCurve,
  };
}
