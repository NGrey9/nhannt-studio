/**
 * RangeForge LP — Exact Concentrated Liquidity (CLMM) Mathematical Engine
 *
 * Implements exact Uniswap v3 / Raydium CLMM / Orca Whirlpool / Meteora DLMM
 * concentrated liquidity pricing, token split, virtual liquidity L, capital
 * efficiency multiplier, impermanent loss (vs initial split, 50/50 HODL, and
 * 100% base HODL), and concentration-adjusted active-tick pool fee share.
 *
 * Zero external dependencies. Runs identically in Node.js >=20 and ES-module browsers.
 */

export const STANDARD_FEE_TIERS = [
  { bps: 1, rate: 0.0001, label: '0.01% (1 bps)' },
  { bps: 4, rate: 0.0004, label: '0.04% (4 bps)' },
  { bps: 5, rate: 0.0005, label: '0.05% (5 bps)' },
  { bps: 10, rate: 0.001, label: '0.10% (10 bps)' },
  { bps: 20, rate: 0.002, label: '0.20% (20 bps)' },
  { bps: 25, rate: 0.0025, label: '0.25% (25 bps)' },
  { bps: 30, rate: 0.003, label: '0.30% (30 bps)' },
  { bps: 100, rate: 0.01, label: '1.00% (100 bps)' },
];

function assertPositive(value, name) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite positive number (got ${value})`);
  }
}

/**
 * Exact textbook full-range constant-product AMM (x * y = k) Impermanent Loss
 * for price ratio r = P / P0:
 *   IL_full(r) = (2 * sqrt(r)) / (1 + r) - 1
 */
export function fullRangeImpermanentLoss(priceRatio) {
  assertPositive(priceRatio, 'priceRatio');
  return (2 * Math.sqrt(priceRatio)) / (1 + priceRatio) - 1;
}

/**
 * Exact concentrated liquidity capital efficiency multiplier vs a full-range
 * x * y = k position holding the same capital at entry price P0.
 *
 * When P0 is inside (Pa, Pb):
 *   M = 2*sqrt(P0) / (2*sqrt(P0) - P0/sqrt(Pb) - sqrt(Pa))
 *     = 1 / (1 - 0.5 * (sqrt(Pa / P0) + sqrt(P0 / Pb)))
 *
 * For a symmetric multiplicative range Pa = P0 / c, Pb = P0 * c:
 *   M = 1 / (1 - 1 / sqrt(c))
 */
export function capitalEfficiencyMultiplier(entryPrice, lowerPrice, upperPrice) {
  assertPositive(entryPrice, 'entryPrice');
  assertPositive(lowerPrice, 'lowerPrice');
  assertPositive(upperPrice, 'upperPrice');
  if (lowerPrice >= upperPrice) {
    throw new RangeError('lowerPrice must be strictly less than upperPrice');
  }
  const s0 = Math.sqrt(entryPrice);
  const sa = Math.sqrt(lowerPrice);
  const sb = Math.sqrt(upperPrice);

  if (entryPrice <= lowerPrice) {
    // 100% base deposit at Pa edge -> liquidity per unit capital vs full range
    const vFull = 2 * s0;
    const x1 = 1 / sa - 1 / sb;
    const vConc = x1 * entryPrice;
    return vFull / vConc;
  }
  if (entryPrice >= upperPrice) {
    // 100% quote deposit at Pb edge
    const vFull = 2 * s0;
    const vConc = sb - sa;
    return vFull / vConc;
  }

  const denom = 2 * s0 - entryPrice / sb - sa;
  return (2 * s0) / denom;
}

/**
 * Compute initial concentrated liquidity position parameters from capital and range.
 *
 * Prices (entryPrice, lowerPrice, upperPrice) are expressed in quote token per 1 base token
 * (or directly in USD when quotePriceUsd = 1, e.g. SOL/USDC).
 */
export function computeClmmPosition({
  capitalUsd,
  entryPrice,
  lowerPrice,
  upperPrice,
  quotePriceUsd = 1,
}) {
  assertPositive(capitalUsd, 'capitalUsd');
  assertPositive(entryPrice, 'entryPrice');
  assertPositive(lowerPrice, 'lowerPrice');
  assertPositive(upperPrice, 'upperPrice');
  assertPositive(quotePriceUsd, 'quotePriceUsd');
  if (lowerPrice >= upperPrice) {
    throw new RangeError('lowerPrice must be strictly less than upperPrice');
  }

  const capitalQuote = capitalUsd / quotePriceUsd;
  const s0 = Math.sqrt(entryPrice);
  const sa = Math.sqrt(lowerPrice);
  const sb = Math.sqrt(upperPrice);

  let liquidity;
  let baseAmount0;
  let quoteAmount0;
  let initialStatus;

  if (entryPrice <= lowerPrice) {
    // Entire deposit is in base token
    initialStatus = 'below-range';
    baseAmount0 = capitalQuote / entryPrice;
    quoteAmount0 = 0;
    liquidity = baseAmount0 / (1 / sa - 1 / sb);
  } else if (entryPrice >= upperPrice) {
    // Entire deposit is in quote token
    initialStatus = 'above-range';
    baseAmount0 = 0;
    quoteAmount0 = capitalQuote;
    liquidity = quoteAmount0 / (sb - sa);
  } else {
    initialStatus = 'in-range';
    const xUnit = 1 / s0 - 1 / sb;
    const yUnit = s0 - sa;
    const vUnit = xUnit * entryPrice + yUnit;
    liquidity = capitalQuote / vUnit;
    baseAmount0 = liquidity * xUnit;
    quoteAmount0 = liquidity * yUnit;
  }

  const baseValueUsd0 = baseAmount0 * entryPrice * quotePriceUsd;
  const quoteValueUsd0 = quoteAmount0 * quotePriceUsd;
  const baseWeightPct = (baseValueUsd0 / capitalUsd) * 100;
  const quoteWeightPct = (quoteValueUsd0 / capitalUsd) * 100;
  const efficiency = capitalEfficiencyMultiplier(entryPrice, lowerPrice, upperPrice);

  // Full conversion boundary amounts
  const maxBaseAtLower = liquidity * (1 / sa - 1 / sb);
  const maxQuoteAtUpper = liquidity * (sb - sa);

  return {
    capitalUsd,
    capitalQuote,
    quotePriceUsd,
    entryPrice,
    lowerPrice,
    upperPrice,
    lowerPct: ((lowerPrice - entryPrice) / entryPrice) * 100,
    upperPct: ((upperPrice - entryPrice) / entryPrice) * 100,
    rangeWidthPct: ((upperPrice - lowerPrice) / entryPrice) * 100,
    liquidity,
    baseAmount0,
    quoteAmount0,
    baseValueUsd0,
    quoteValueUsd0,
    baseWeightPct,
    quoteWeightPct,
    efficiencyMultiplier: efficiency,
    initialStatus,
    maxBaseAtLower,
    maxQuoteAtUpper,
    valueAtLowerUsd: maxBaseAtLower * lowerPrice * quotePriceUsd,
    valueAtUpperUsd: maxQuoteAtUpper * quotePriceUsd,
  };
}

/**
 * Evaluate exact CLMM position holdings, value, and impermanent loss at any price P.
 */
export function evaluatePositionAtPrice(pos, price, quotePriceUsd = pos.quotePriceUsd ?? 1) {
  assertPositive(price, 'price');
  const s = Math.sqrt(price);
  const sa = Math.sqrt(pos.lowerPrice);
  const sb = Math.sqrt(pos.upperPrice);

  let baseAmount;
  let quoteAmount;
  let status;

  if (price <= pos.lowerPrice) {
    status = 'below-range';
    baseAmount = pos.liquidity * (1 / sa - 1 / sb);
    quoteAmount = 0;
  } else if (price >= pos.upperPrice) {
    status = 'above-range';
    baseAmount = 0;
    quoteAmount = pos.liquidity * (sb - sa);
  } else {
    status = 'in-range';
    baseAmount = pos.liquidity * (1 / s - 1 / sb);
    quoteAmount = pos.liquidity * (s - sa);
  }

  const lpValueQuote = baseAmount * price + quoteAmount;
  const lpValueUsd = lpValueQuote * quotePriceUsd;

  // Benchmark 1: Holding exact initial token split (x0, y0)
  const hodlSplitQuote = pos.baseAmount0 * price + pos.quoteAmount0;
  const hodlSplitUsd = hodlSplitQuote * quotePriceUsd;

  // Benchmark 2: Standard 50/50 HODL entered at entryPrice
  const priceRatio = price / pos.entryPrice;
  const hodl5050Usd = pos.capitalUsd * (0.5 * priceRatio + 0.5);

  // Benchmark 3: 100% Base Token HODL
  const hodlBaseUsd = pos.capitalUsd * priceRatio;

  const ilVsSplitUsd = lpValueUsd - hodlSplitUsd;
  const ilVsSplitPct = hodlSplitUsd > 0 ? (ilVsSplitUsd / hodlSplitUsd) * 100 : 0;

  const ilVs5050Usd = lpValueUsd - hodl5050Usd;
  const ilVs5050Pct = hodl5050Usd > 0 ? (ilVs5050Usd / hodl5050Usd) * 100 : 0;

  const ilVsBaseUsd = lpValueUsd - hodlBaseUsd;
  const ilVsBasePct = hodlBaseUsd > 0 ? (ilVsBaseUsd / hodlBaseUsd) * 100 : 0;

  const lpReturnPct = ((lpValueUsd - pos.capitalUsd) / pos.capitalUsd) * 100;
  const hodlSplitReturnPct = ((hodlSplitUsd - pos.capitalUsd) / pos.capitalUsd) * 100;

  const baseSharePct = lpValueQuote > 0 ? ((baseAmount * price) / lpValueQuote) * 100 : 0;
  const quoteSharePct = lpValueQuote > 0 ? (quoteAmount / lpValueQuote) * 100 : 0;

  return {
    price,
    priceChangePct: (priceRatio - 1) * 100,
    status,
    baseAmount,
    quoteAmount,
    baseSharePct,
    quoteSharePct,
    lpValueUsd,
    hodlSplitUsd,
    hodl5050Usd,
    hodlBaseUsd,
    lpReturnPct,
    hodlSplitReturnPct,
    ilVsSplitUsd,
    ilVsSplitPct,
    ilVs5050Usd,
    ilVs5050Pct,
    ilVsBaseUsd,
    ilVsBasePct,
  };
}

/**
 * Generate a smooth price sweep curve for Payoff & IL charting,
 * guaranteeing exact anchor points at Pa, P0, and Pb.
 */
export function generatePayoffCurve(
  pos,
  { points = 81, minFactor = 0.45, maxFactor = 1.65 } = {}
) {
  const minPrice = Math.min(pos.entryPrice * minFactor, pos.lowerPrice * 0.8);
  const maxPrice = Math.max(pos.entryPrice * maxFactor, pos.upperPrice * 1.2);
  const step = (maxPrice - minPrice) / Math.max(2, points - 1);

  const priceSet = new Set();
  for (let i = 0; i < points; i++) {
    priceSet.add(Number((minPrice + i * step).toPrecision(8)));
  }
  priceSet.add(pos.lowerPrice);
  priceSet.add(pos.entryPrice);
  priceSet.add(pos.upperPrice);

  const sortedPrices = Array.from(priceSet)
    .filter((p) => p > 0)
    .sort((a, b) => a - b);

  return sortedPrices.map((p) => evaluatePositionAtPrice(pos, p));
}

/**
 * Concentration-adjusted active-tick liquidity share model.
 *
 * Avoids naive APR inflation: in a real Solana CLMM pool (Orca Whirlpool,
 * Raydium CLMM, Meteora DLMM), existing pool TVL is also concentrated around
 * spot price by an effective factor `activePoolConcentration` (typically 2.5x–6x
 * on blue-chip SOL/USDC pools, 1.5x–3x on mid-cap pools, 1.0x on full-range AMMs).
 *
 * Returns both naive and concentration-adjusted fee shares so users see the
 * exact modeling assumption transparently.
 */
export function computePoolActiveLiquidityShare({
  capitalUsd,
  poolTvlUsd,
  efficiencyMultiplier,
  activePoolConcentration = 3.5,
}) {
  assertPositive(capitalUsd, 'capitalUsd');
  assertPositive(poolTvlUsd, 'poolTvlUsd');
  assertPositive(efficiencyMultiplier, 'efficiencyMultiplier');
  assertPositive(activePoolConcentration, 'activePoolConcentration');

  const myVirtualLiquidity = capitalUsd * efficiencyMultiplier;
  const activePoolVirtualLiquidity = poolTvlUsd * activePoolConcentration;
  const fullRangePoolVirtualLiquidity = poolTvlUsd;

  const adjustedShare = myVirtualLiquidity / (myVirtualLiquidity + activePoolVirtualLiquidity);
  const naiveShare = Math.min(
    1,
    myVirtualLiquidity / (myVirtualLiquidity + fullRangePoolVirtualLiquidity)
  );
  const rawTvlShare = capitalUsd / (capitalUsd + poolTvlUsd);

  return {
    adjustedShare,
    naiveShare,
    rawTvlShare,
    activePoolConcentration,
    effectiveMultiplierVsPool: efficiencyMultiplier / activePoolConcentration,
  };
}

/**
 * Infer default active pool concentration factor by DEX architecture.
 */
export function defaultPoolConcentrationForDex(dexId = '') {
  const id = String(dexId).toLowerCase();
  if (id.includes('orca') || id.includes('whirlpool')) return 4.0;
  if (id.includes('raydium-clmm')) return 3.8;
  if (id.includes('meteora')) return 3.5;
  if (id.includes('raydium')) return 1.0; // Standard constant-product AMM / CPMM
  return 2.5;
}

/**
 * Estimate fee rate (decimal, e.g., 0.0004 for 0.04%) from pool metadata with
 * transparent source label ('api', 'name-parsed', or 'dex-default').
 */
export function resolvePoolFeeRate(poolMeta = {}) {
  if (poolMeta.feeRate && Number.isFinite(poolMeta.feeRate) && poolMeta.feeRate > 0) {
    return { feeRate: poolMeta.feeRate, source: poolMeta.feeSource || 'api' };
  }
  const apiPct = Number(poolMeta.poolFeePercentage);
  if (Number.isFinite(apiPct) && apiPct > 0) {
    return { feeRate: apiPct / 100, source: 'api' };
  }
  const name = String(poolMeta.name || '');
  const match = name.match(/(\d+(?:\.\d+)?)\s*%/);
  if (match) {
    return { feeRate: Number(match[1]) / 100, source: 'name-parsed' };
  }
  const dex = String(poolMeta.dex || '').toLowerCase();
  const upperName = name.toUpperCase();
  const isMajorStable =
    (upperName.includes('SOL') && (upperName.includes('USDC') || upperName.includes('USDT'))) ||
    (upperName.includes('USDC') && upperName.includes('USDT'));

  if (dex.includes('orca')) {
    return { feeRate: isMajorStable ? 0.0004 : 0.003, source: 'dex-default' };
  }
  if (dex.includes('raydium-clmm')) {
    return { feeRate: isMajorStable ? 0.0004 : 0.0025, source: 'dex-default' };
  }
  if (dex.includes('meteora')) {
    return { feeRate: isMajorStable ? 0.0005 : 0.002, source: 'dex-default' };
  }
  return { feeRate: 0.0025, source: 'dex-default' };
}
