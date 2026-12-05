/**
 * TailPulse AI — Deterministic 6-Factor Long-Tail Microstructure Risk & Alpha Engine
 *
 * Pure, zero-dependency ESM module shared identically between the Node.js Autonomous Agent
 * and the Browser Web Terminal. Every metric, sub-score, flag, and verdict is deterministically
 * derived from grounded CoinGecko / GeckoTerminal / Solana RPC fields — ZERO hallucinated numbers.
 *
 * Attribution: Data by CoinGecko API (https://www.coingecko.com/en/api)
 */

export const FACTOR_WEIGHTS = Object.freeze({
  liquidityDepth: 0.22,
  washTradeIntegrity: 0.20,
  orderFlowMomentum: 0.18,
  maturityDexDepth: 0.14,
  tokenSafety: 0.16,
  regimeContext: 0.10,
});

export function num(val, fallback = 0) {
  if (val === null || val === undefined || val === '') return fallback;
  const parsed = Number(val);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function clamp(val, min = 0, max = 100) {
  return Math.max(min, Math.min(max, val));
}

export function round(val, digits = 2) {
  const factor = 10 ** digits;
  return Math.round(num(val) * factor) / factor;
}

/**
 * Normalize a raw GeckoTerminal JSON:API pool item + `included` sidecar array
 * into a clean, canonical Solana Long-Tail Pool record.
 * @param {any} rawPool
 * @param {Array<any>} [included]
 * @param {'trending'|'new'|'search'|'wallet'} [feed]
 */
export function normalizePool(rawPool, included = [], feed = 'trending') {
  const attrs = rawPool?.attributes || {};
  const rels = rawPool?.relationships || {};

  const includedById = new Map();
  for (const item of included || []) {
    if (item?.id) includedById.set(item.id, item);
  }

  const baseTokenId = rels?.base_token?.data?.id || '';
  const quoteTokenId = rels?.quote_token?.data?.id || '';
  const dexId = rels?.dex?.data?.id || 'unknown';

  const baseToken = includedById.get(baseTokenId)?.attributes || {};
  const quoteToken = includedById.get(quoteTokenId)?.attributes || {};
  const dexAttr = includedById.get(dexId)?.attributes || {};

  const baseMint = baseToken.address || baseTokenId.replace(/^solana_/, '');
  const quoteMint = quoteToken.address || quoteTokenId.replace(/^solana_/, '');

  const rawName = attrs.name || `${baseToken.symbol || 'TOKEN'} / ${quoteToken.symbol || 'SOL'}`;
  const symbolFromName = rawName.split('/')[0]?.trim() || 'UNK';

  const tx = attrs.transactions || {};
  const parseTxWindow = (w) => {
    const buys = num(w?.buys, 0);
    const sells = num(w?.sells, 0);
    const buyers = num(w?.buyers, 0);
    const sellers = num(w?.sellers, 0);
    const uniqueTraders = num(w?.unique_traders, Math.max(buyers, sellers));
    return { buys, sells, total: buys + sells, buyers, sellers, uniqueTraders };
  };

  const priceChanges = attrs.price_change_percentage || {};
  const volumes = attrs.volume_usd || {};

  return {
    poolAddress: attrs.address || (rawPool?.id || '').replace(/^solana_/, ''),
    name: rawName,
    feed,
    dexId,
    dexName: dexAttr.name || dexId,
    poolCreatedAt: attrs.pool_created_at || null,
    baseToken: {
      address: baseMint,
      name: baseToken.name || symbolFromName,
      symbol: baseToken.symbol || symbolFromName,
      decimals: num(baseToken.decimals, 6),
      imageUrl: baseToken.image_url || null,
      coingeckoCoinId: baseToken.coingecko_coin_id || null,
    },
    quoteToken: {
      address: quoteMint,
      symbol: quoteToken.symbol || rawName.split('/')[1]?.trim() || 'SOL',
    },
    priceUsd: num(attrs.base_token_price_usd, 0),
    priceNative: num(attrs.base_token_price_native_currency, 0),
    reserveUsd: num(attrs.reserve_in_usd, 0),
    fdvUsd: num(attrs.fdv_usd, 0),
    marketCapUsd: num(attrs.market_cap_usd, 0),
    priceChange: {
      m5: num(priceChanges.m5, 0),
      m15: num(priceChanges.m15, 0),
      m30: num(priceChanges.m30, 0),
      h1: num(priceChanges.h1, 0),
      h6: num(priceChanges.h6, 0),
      h24: num(priceChanges.h24, 0),
    },
    volumeUsd: {
      m5: num(volumes.m5, 0),
      m15: num(volumes.m15, 0),
      m30: num(volumes.m30, 0),
      h1: num(volumes.h1, 0),
      h6: num(volumes.h6, 0),
      h24: num(volumes.h24, 0),
    },
    transactions: {
      m5: parseTxWindow(tx.m5),
      m15: parseTxWindow(tx.m15),
      m30: parseTxWindow(tx.m30),
      h1: parseTxWindow(tx.h1),
      h6: parseTxWindow(tx.h6),
      h24: parseTxWindow(tx.h24),
    },
  };
}

/**
 * Compute Cross-Asset Long-Tail Regime from CoinGecko MCP benchmark prices.
 * Compares SOL + Solana DeFi Leaders vs Tokenized RWA/Gold safe havens.
 * @param {Record<string, any>} benchmarks
 */
export function computeMarketRegime(benchmarks = {}) {
  const get24h = (id) => {
    const item = benchmarks?.[id];
    if (!item) return null;
    return num(item.usd_24h_change ?? item.price_change_percentage_24h, null);
  };
  const getPrice = (id) => {
    const item = benchmarks?.[id];
    if (!item) return null;
    return num(item.usd ?? item.current_price, null);
  };

  const solChange24h = get24h('solana') ?? 0;
  const solPriceUsd = getPrice('solana') ?? 0;

  const defiIds = ['raydium', 'jupiter-exchange-solana', 'orca', 'jito-governance-token'];
  const defiChanges = defiIds.map(get24h).filter((v) => v !== null);
  const defiAvg24h = defiChanges.length
    ? defiChanges.reduce((a, b) => a + b, 0) / defiChanges.length
    : solChange24h;

  const rwaIds = ['pax-gold', 'tether-gold', 'ondo-us-dollar-yield'];
  const rwaChanges = rwaIds.map(get24h).filter((v) => v !== null);
  const rwaAvg24h = rwaChanges.length
    ? rwaChanges.reduce((a, b) => a + b, 0) / rwaChanges.length
    : 0;

  const riskSpread = round(defiAvg24h - rwaAvg24h, 2);

  let regime = 'NEUTRAL_ROTATION';
  let label = 'Balanced Long-Tail Regime';
  let description = 'SOL beta and tokenized RWA safe havens are trading in balanced dispersion.';

  if (solChange24h <= -6 && rwaAvg24h >= -1) {
    regime = 'RISK_OFF_DEFENSIVE';
    label = 'Risk-Off Defensive Regime';
    description = `SOL (${round(solChange24h, 1)}%) and Solana DeFi (${round(defiAvg24h, 1)}%) are in drawdown while tokenized RWA/gold (${round(rwaAvg24h, 2)}%) holds bid — thin long-tail books face acute exit-liquidity risk.`;
  } else if (solChange24h >= 5 && defiAvg24h >= 4) {
    regime = 'RISK_ON_EXPANSION';
    label = 'Risk-On Long-Tail Expansion';
    description = `SOL (+${round(solChange24h, 1)}%) and Solana DeFi (+${round(defiAvg24h, 1)}%) lead tokenized safe havens by +${riskSpread}% — favorable liquidity tailwind for organic breakout tokens.`;
  } else if (defiAvg24h - solChange24h >= 3) {
    regime = 'DEFI_ALT_ROTATION';
    label = 'Solana DeFi Beta Rotation';
    description = `Solana ecosystem DeFi tokens are outperforming SOL by +${round(defiAvg24h - solChange24h, 1)}%, signaling active risk-curve rotation.`;
  }

  return {
    regime,
    label,
    description,
    solPriceUsd: round(solPriceUsd, 2),
    solChange24h: round(solChange24h, 2),
    defiAvg24h: round(defiAvg24h, 2),
    rwaAvg24h: round(rwaAvg24h, 2),
    riskSpread,
    benchmarks,
  };
}

/**
 * Factor 1: Liquidity-to-FDV Depth Ratio & Slippage Trap Detector
 */
export function scoreLiquidityDepth(pool) {
  const reserve = num(pool.reserveUsd, 0);
  const fdv = num(pool.fdvUsd, 0) || num(pool.marketCapUsd, 0);
  const liqToFdvPct = fdv > 0 ? (reserve / fdv) * 100 : 0;

  // Constant-product AMM price impact estimate for a $10,000 market sell (half reserve on quote side)
  const effectiveDepth = Math.max(reserve / 2, 1);
  const slippage10kPct = (10000 / (effectiveDepth + 10000)) * 100;

  // Absolute depth score (0..60)
  let absScore = 0;
  if (reserve >= 1_000_000) absScore = 60;
  else if (reserve >= 250_000) absScore = 50;
  else if (reserve >= 100_000) absScore = 40;
  else if (reserve >= 40_000) absScore = 30;
  else if (reserve >= 15_000) absScore = 18;
  else if (reserve >= 5_000) absScore = 9;
  else absScore = 3;

  // Ratio depth score (0..40) — ideal healthy AMM ratio is 5%..35%
  let ratioScore = 0;
  if (fdv <= 0) ratioScore = 15;
  else if (liqToFdvPct >= 10 && liqToFdvPct <= 60) ratioScore = 40;
  else if (liqToFdvPct >= 5) ratioScore = 32;
  else if (liqToFdvPct >= 2.5) ratioScore = 22;
  else if (liqToFdvPct >= 1.0) ratioScore = 12;
  else ratioScore = 4;

  const score = clamp(Math.round(absScore + ratioScore));
  const flags = [];
  if (reserve < 15_000) {
    flags.push({
      severity: 'HIGH',
      code: 'THIN_BOOK_TRAP',
      message: `Critically thin pool reserve ($${Math.round(reserve).toLocaleString()}): a $10k exit induces ~${round(slippage10kPct, 1)}% AMM slippage.`,
    });
  } else if (reserve < 50_000) {
    flags.push({
      severity: 'MEDIUM',
      code: 'SHALLOW_LIQUIDITY',
      message: `Shallow liquidity pool ($${Math.round(reserve).toLocaleString()}): estimated $10k sell impact is ${round(slippage10kPct, 1)}%.`,
    });
  }
  if (fdv > 0 && liqToFdvPct < 2.0) {
    flags.push({
      severity: 'HIGH',
      code: 'FDV_LIQUIDITY_MISMATCH',
      message: `Paper FDV ($${Math.round(fdv).toLocaleString()}) dwarfs real liquidity (${round(liqToFdvPct, 2)}% Liq/FDV ratio).`,
    });
  }

  return {
    id: 'liquidityDepth',
    label: 'Liquidity-to-FDV Depth',
    weight: FACTOR_WEIGHTS.liquidityDepth,
    score,
    metrics: {
      reserveUsd: round(reserve, 2),
      fdvUsd: round(fdv, 2),
      liqToFdvPct: round(liqToFdvPct, 2),
      slippage10kPct: round(slippage10kPct, 2),
    },
    flags,
    summary: `Reserve $${Math.round(reserve).toLocaleString()} (${round(liqToFdvPct, 1)}% of FDV) · Est. $10k slippage ${round(slippage10kPct, 1)}%`,
  };
}

/**
 * Factor 2: Wash-Trading & Volume-to-Liquidity Velocity Anomaly Detector
 */
export function scoreWashTradeIntegrity(pool) {
  const reserve = Math.max(num(pool.reserveUsd, 0), 1);
  const vol24h = num(pool.volumeUsd?.h24, 0);
  const tx24 = pool.transactions?.h24 || { buys: 0, sells: 0, total: 0, uniqueTraders: 0 };
  const totalTx = tx24.total || tx24.buys + tx24.sells;
  const uniqueTraders = Math.max(tx24.uniqueTraders || 0, 0);

  const volToLiq = vol24h / reserve;
  const txPerTrader = uniqueTraders > 0 ? totalTx / uniqueTraders : totalTx;
  const avgTradeUsd = totalTx > 0 ? vol24h / totalTx : 0;

  let score = 88;
  const flags = [];

  // Dead pool check
  if (totalTx < 5 && vol24h < 500) {
    score = 35;
    flags.push({
      severity: 'MEDIUM',
      code: 'DORMANT_FLOW',
      message: `Near-zero trading activity (${totalTx} swaps / $${Math.round(vol24h).toLocaleString()} 24h volume).`,
    });
  } else {
    // High transactions per unique wallet strongly indicates wash bots / MEV ping-pong
    if (txPerTrader >= 25) {
      score -= 48;
      flags.push({
        severity: 'HIGH',
        code: 'WASH_BOT_CHURN',
        message: `Severe wash-trading signature: ${round(txPerTrader, 1)} swaps per unique trader (${totalTx} tx across only ${uniqueTraders} wallets).`,
      });
    } else if (txPerTrader >= 12) {
      score -= 28;
      flags.push({
        severity: 'MEDIUM',
        code: 'ELEVATED_BOT_CHURN',
        message: `Elevated repeat-wallet churn (${round(txPerTrader, 1)} swaps/trader across ${uniqueTraders} wallets).`,
      });
    } else if (txPerTrader >= 6) {
      score -= 10;
    }

    // Extreme volume-to-liquidity turnover relative to trader breadth
    if (volToLiq >= 40 && uniqueTraders < 120) {
      score -= 32;
      flags.push({
        severity: 'HIGH',
        code: 'VELOCITY_ANOMALY',
        message: `Abnormal ${round(volToLiq, 1)}x 24h Vol/Liq turnover driven by narrow trader set (${uniqueTraders} wallets).`,
      });
    } else if (volToLiq >= 20 && uniqueTraders < 50) {
      score -= 22;
      flags.push({
        severity: 'MEDIUM',
        code: 'HIGH_VELOCITY_NARROW_BREADTH',
        message: `High ${round(volToLiq, 1)}x Vol/Liq turnover with only ${uniqueTraders} unique traders.`,
      });
    }

    // Reward broad organic participation
    if (uniqueTraders >= 250 && txPerTrader < 4.5) {
      score += 10;
    } else if (uniqueTraders >= 80 && txPerTrader < 5.5) {
      score += 5;
    }
  }

  score = clamp(Math.round(score));

  return {
    id: 'washTradeIntegrity',
    label: 'Wash-Trade & Velocity Integrity',
    weight: FACTOR_WEIGHTS.washTradeIntegrity,
    score,
    metrics: {
      vol24hUsd: round(vol24h, 2),
      volToLiqRatio: round(volToLiq, 2),
      totalTx24h: totalTx,
      uniqueTraders24h: uniqueTraders,
      txPerTrader24h: round(txPerTrader, 2),
      avgTradeUsd: round(avgTradeUsd, 2),
    },
    flags,
    summary: `${round(volToLiq, 1)}x Vol/Liq · ${round(txPerTrader, 1)} tx/trader (${uniqueTraders.toLocaleString()} wallets)`,
  };
}

/**
 * Factor 3: Order-Flow Imbalance & Momentum Persistence
 */
export function scoreOrderFlowMomentum(pool) {
  const tx24 = pool.transactions?.h24 || { buys: 0, sells: 0, buyers: 0, sellers: 0 };
  const tx1h = pool.transactions?.h1 || { buys: 0, sells: 0 };
  const total24 = tx24.buys + tx24.sells;
  const total1h = tx1h.buys + tx1h.sells;

  const buyRatio24h = total24 > 0 ? tx24.buys / total24 : 0.5;
  const buyRatio1h = total1h > 0 ? tx1h.buys / total1h : buyRatio24h;
  const imbalance24h = (buyRatio24h - 0.5) * 2; // -1..+1
  const buyerBreadth =
    tx24.buyers + tx24.sellers > 0 ? tx24.buyers / (tx24.buyers + tx24.sellers) : buyRatio24h;

  const ch1h = num(pool.priceChange?.h1, 0);
  const ch6h = num(pool.priceChange?.h6, 0);
  const ch24h = num(pool.priceChange?.h24, 0);

  let score = 55;
  const flags = [];

  // Organic two-sided balance / mild accumulation is healthier than extreme one-sided collapse
  if (buyRatio24h >= 0.48 && buyRatio24h <= 0.68 && ch24h > -15) {
    score += 22;
  } else if (buyRatio24h >= 0.42 && buyRatio24h <= 0.74) {
    score += 10;
  } else if (buyRatio24h < 0.35) {
    score -= 22;
    flags.push({
      severity: 'MEDIUM',
      code: 'HEAVY_SELL_IMBALANCE',
      message: `Sell-dominated flow (${round((1 - buyRatio24h) * 100, 1)}% sells over 24h).`,
    });
  }

  // Stealth Distribution Divergence: retail buys outnumber sells while price crashes
  if (buyRatio24h >= 0.56 && ch24h <= -20) {
    score -= 26;
    flags.push({
      severity: 'HIGH',
      code: 'STEALTH_DISTRIBUTION_DIVERGENCE',
      message: `Stealth distribution pattern: ${round(buyRatio24h * 100, 1)}% buy tx count yet price fell ${round(ch24h, 1)}% (large sells absorbing small retail buys).`,
    });
  } else if (buyRatio1h >= 0.58 && ch1h <= -12) {
    score -= 16;
    flags.push({
      severity: 'MEDIUM',
      code: 'INTRADAY_ABSORPTION',
      message: `1h order-flow divergence: ${round(buyRatio1h * 100, 1)}% buys while 1h price dropped ${round(ch1h, 1)}%.`,
    });
  }

  // Severe crash / parabolic blowoff penalty
  if (ch24h <= -50) {
    score -= 20;
    flags.push({
      severity: 'HIGH',
      code: 'DRAWDOWN_COLLAPSE',
      message: `Severe 24h drawdown (${round(ch24h, 1)}%) signals liquidity exit or broken bid support.`,
    });
  } else if (ch24h >= 300) {
    score -= 12;
    flags.push({
      severity: 'MEDIUM',
      code: 'PARABOLIC_BLOWOFF_RISK',
      message: `Extreme 24h extension (+${round(ch24h, 0)}%) elevates mean-reversion and sniper take-profit risk.`,
    });
  }

  // Short-term persistence bonus
  if (buyRatio1h > 0.52 && ch1h > 0 && ch6h >= -5) {
    score += 12;
  }

  score = clamp(Math.round(score));

  return {
    id: 'orderFlowMomentum',
    label: 'Order-Flow & Momentum',
    weight: FACTOR_WEIGHTS.orderFlowMomentum,
    score,
    metrics: {
      buyRatio24hPct: round(buyRatio24h * 100, 1),
      buyRatio1hPct: round(buyRatio1h * 100, 1),
      imbalance24h: round(imbalance24h, 3),
      buyerBreadthPct: round(buyerBreadth * 100, 1),
      priceChange1h: round(ch1h, 2),
      priceChange6h: round(ch6h, 2),
      priceChange24h: round(ch24h, 2),
    },
    flags,
    summary: `${round(buyRatio24h * 100, 0)}% buys (24h) · 1h ${ch1h >= 0 ? '+' : ''}${round(ch1h, 1)}% · 24h ${ch24h >= 0 ? '+' : ''}${round(ch24h, 1)}%`,
  };
}

/**
 * Factor 4: Pool Maturity & Multi-DEX Fragmentation
 * @param {any} pool
 * @param {Array<any>} [tokenPools] Optional sibling pools for the same base token
 * @param {number} [nowMs]
 */
export function scoreMaturityAndDex(pool, tokenPools = [], nowMs = Date.now()) {
  const createdMs = pool.poolCreatedAt ? Date.parse(pool.poolCreatedAt) : NaN;
  const ageHours = Number.isFinite(createdMs) ? Math.max(0, (nowMs - createdMs) / 3_600_000) : null;
  const ageDays = ageHours !== null ? ageHours / 24 : null;

  let ageScore = 35;
  const flags = [];

  if (ageHours === null) {
    ageScore = 30;
  } else if (ageDays >= 90) {
    ageScore = 62;
  } else if (ageDays >= 30) {
    ageScore = 54;
  } else if (ageDays >= 7) {
    ageScore = 44;
  } else if (ageHours >= 48) {
    ageScore = 34;
  } else if (ageHours >= 12) {
    ageScore = 22;
    flags.push({
      severity: 'MEDIUM',
      code: 'FRESH_LAUNCH_WINDOW',
      message: `Pool is only ${round(ageHours, 1)}h old — early launch volatility and LP pull risk remain elevated.`,
    });
  } else {
    ageScore = 10;
    flags.push({
      severity: 'HIGH',
      code: 'ULTRA_NEW_SNIPER_POOL',
      message: `Ultra-new pool (${round(ageHours, 1)}h old): highest statistical window for rug-pulls and sniper dumps.`,
    });
  }

  // Multi-DEX routing depth & cross-venue price dispersion
  const allPools = Array.isArray(tokenPools) && tokenPools.length > 0 ? tokenPools : [pool];
  const uniqueDexes = new Set(allPools.map((p) => p.dexId || p.relationships?.dex?.data?.id || 'unknown'));
  const poolCount = allPools.length;

  const prices = allPools
    .map((p) => num(p.priceUsd ?? p.attributes?.base_token_price_usd, 0))
    .filter((v) => v > 0);
  let spreadBps = 0;
  if (prices.length >= 2) {
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    spreadBps = minP > 0 ? ((maxP - minP) / minP) * 10_000 : 0;
  }

  let dexScore = 18;
  if (uniqueDexes.size >= 3) dexScore = 38;
  else if (uniqueDexes.size === 2) dexScore = 30;
  else if (poolCount >= 2) dexScore = 24;

  if (spreadBps >= 500) {
    dexScore -= 12;
    flags.push({
      severity: 'MEDIUM',
      code: 'CROSS_DEX_FRAGMENTATION',
      message: `Cross-DEX price spread of ${Math.round(spreadBps)} bps across ${poolCount} pools indicates fragmented arbitrage liquidity.`,
    });
  }

  const score = clamp(Math.round(ageScore + dexScore));
  const ageLabel =
    ageHours === null
      ? 'Unknown age'
      : ageDays >= 2
      ? `${round(ageDays, 1)}d`
      : `${round(ageHours, 1)}h`;

  return {
    id: 'maturityDexDepth',
    label: 'Pool Maturity & Multi-DEX',
    weight: FACTOR_WEIGHTS.maturityDexDepth,
    score,
    metrics: {
      ageHours: ageHours !== null ? round(ageHours, 1) : null,
      ageLabel,
      primaryDex: pool.dexId || 'unknown',
      poolCount,
      dexVenueCount: uniqueDexes.size,
      crossDexSpreadBps: Math.round(spreadBps),
    },
    flags,
    summary: `Age ${ageLabel} on ${pool.dexId} · ${uniqueDexes.size} DEX venue(s) (${poolCount} pool${poolCount === 1 ? '' : 's'})`,
  };
}

/**
 * Factor 5: Token Safety, Authority Controls & Holder Concentration
 * Uses deep GeckoTerminal `/tokens/{mint}/info` when available; otherwise transparent baseline heuristic.
 * @param {any} pool
 * @param {any} [tokenInfo] Raw or attributes object from `/tokens/{mint}/info`
 */
export function scoreTokenSafety(pool, tokenInfo = null) {
  const attrs = tokenInfo?.data?.attributes || tokenInfo?.attributes || tokenInfo || null;
  const flags = [];

  if (!attrs) {
    // Baseline radar mode (before deep token/info fetch)
    const hasCgId = Boolean(pool.baseToken?.coingeckoCoinId);
    const score = hasCgId ? 68 : 48;
    return {
      id: 'tokenSafety',
      label: 'Token Safety & Holders',
      weight: FACTOR_WEIGHTS.tokenSafety,
      score,
      deepInspected: false,
      metrics: {
        coingeckoListed: hasCgId,
        gtScore: null,
        mintAuthorityActive: null,
        freezeAuthorityActive: null,
        top10HolderPct: null,
        holderCount: null,
      },
      flags,
      summary: hasCgId
        ? 'CoinGecko catalog listed · Run Deep Audit for authority & holder breakdown'
        : 'Unverified long-tail SPL · Run Deep Audit for mint/freeze & top-10 whale check',
    };
  }

  let score = 78;
  const gtScore = attrs.gt_score !== null && attrs.gt_score !== undefined ? num(attrs.gt_score, null) : null;
  const mintAuthActive = Boolean(attrs.mint_authority);
  const freezeAuthActive = Boolean(attrs.freeze_authority);
  const coingeckoListed = Boolean(attrs.coingecko_coin_id || pool.baseToken?.coingeckoCoinId);
  const top10Pct = num(attrs.holders?.distribution_percentage?.top_10, null);
  const holderCount = num(attrs.holders?.count, null);
  const hasSocials =
    (Array.isArray(attrs.websites) && attrs.websites.length > 0) ||
    Boolean(attrs.twitter_handle) ||
    Boolean(attrs.telegram_handle);

  if (mintAuthActive) {
    score -= 34;
    flags.push({
      severity: 'HIGH',
      code: 'ACTIVE_MINT_AUTHORITY',
      message: `Mint authority is STILL ACTIVE (${String(attrs.mint_authority).slice(0, 8)}…): deployer can mint unlimited supply.`,
    });
  }
  if (freezeAuthActive) {
    score -= 34;
    flags.push({
      severity: 'HIGH',
      code: 'ACTIVE_FREEZE_AUTHORITY',
      message: `Freeze authority is STILL ACTIVE (${String(attrs.freeze_authority).slice(0, 8)}…): holder accounts can be frozen (honeypot risk).`,
    });
  }

  if (top10Pct !== null) {
    if (top10Pct >= 70) {
      score -= 26;
      flags.push({
        severity: 'HIGH',
        code: 'EXTREME_WHALE_CONCENTRATION',
        message: `Top 10 wallets control ${round(top10Pct, 1)}% of supply — extreme dump/rug concentration.`,
      });
    } else if (top10Pct >= 45) {
      score -= 14;
      flags.push({
        severity: 'MEDIUM',
        code: 'ELEVATED_WHALE_CONCENTRATION',
        message: `Top 10 wallets hold ${round(top10Pct, 1)}% of token supply.`,
      });
    } else if (top10Pct <= 25) {
      score += 8;
    }
  }

  if (gtScore !== null) {
    if (gtScore >= 75) score += 10;
    else if (gtScore < 35) {
      score -= 12;
      flags.push({
        severity: 'MEDIUM',
        code: 'LOW_GT_TRUST_SCORE',
        message: `GeckoTerminal composite GT Score is low (${round(gtScore, 1)}/100).`,
      });
    }
  }

  if (coingeckoListed) score += 6;
  if (!hasSocials) {
    score -= 8;
    flags.push({
      severity: 'LOW',
      code: 'MISSING_METADATA',
      message: 'No verified website or social channels attached to token metadata.',
    });
  }

  score = clamp(Math.round(score));

  return {
    id: 'tokenSafety',
    label: 'Token Safety & Holders',
    weight: FACTOR_WEIGHTS.tokenSafety,
    score,
    deepInspected: true,
    metrics: {
      coingeckoListed,
      coingeckoCoinId: attrs.coingecko_coin_id || null,
      gtScore: gtScore !== null ? round(gtScore, 1) : null,
      gtScoreDetails: attrs.gt_score_details || null,
      mintAuthorityActive: mintAuthActive,
      freezeAuthorityActive: freezeAuthActive,
      top10HolderPct: top10Pct !== null ? round(top10Pct, 1) : null,
      holderDistribution: attrs.holders?.distribution_percentage || null,
      holderCount,
      websites: attrs.websites || [],
      twitterHandle: attrs.twitter_handle || null,
      gtVerified: Boolean(attrs.gt_verified),
    },
    flags,
    summary: `${mintAuthActive ? 'Mint ACTIVE' : 'Mint Revoked'} · ${freezeAuthActive ? 'Freeze ACTIVE' : 'Freeze Revoked'}${top10Pct !== null ? ` · Top-10 ${round(top10Pct, 1)}%` : ''}${gtScore !== null ? ` · GT ${round(gtScore, 0)}` : ''}`,
  };
}

/**
 * Factor 6: Cross-Asset Long-Tail Regime Context
 * Benchmarks the Solana token against SOL, Solana DeFi, and Tokenized RWA/Gold via CoinGecko MCP.
 */
export function scoreRegimeContext(pool, regime = null) {
  const sol24h = num(regime?.solChange24h, 0);
  const rwa24h = num(regime?.rwaAvg24h, 0);
  const token24h = num(pool.priceChange?.h24, 0);
  const relativeAlphaVsSol = token24h - sol24h;
  const relativeAlphaVsRwa = token24h - rwa24h;

  let score = 60;
  const flags = [];

  if (regime?.regime === 'RISK_OFF_DEFENSIVE') {
    if (relativeAlphaVsSol >= 8 && token24h >= -5) {
      score = 84; // Strong defensive outperformance
    } else if (token24h <= sol24h - 15) {
      score = 26;
      flags.push({
        severity: 'MEDIUM',
        code: 'HIGH_BETA_DRAWDOWN_AMPLIFIER',
        message: `Underperforming SOL by ${round(relativeAlphaVsSol, 1)}% during a Risk-Off defensive regime (RWA/Gold ${rwa24h >= 0 ? '+' : ''}${round(rwa24h, 2)}%).`,
      });
    } else {
      score = 46;
    }
  } else if (regime?.regime === 'RISK_ON_EXPANSION') {
    if (relativeAlphaVsSol >= 5) score = 82;
    else if (token24h < -10) {
      score = 32;
      flags.push({
        severity: 'MEDIUM',
        code: 'NEGATIVE_ALPHA_IN_BULL_TAPE',
        message: `Failing to catch bid (${round(token24h, 1)}%) while SOL rallies (+${round(sol24h, 1)}%).`,
      });
    } else {
      score = 68;
    }
  } else {
    if (relativeAlphaVsSol >= 10) score = 78;
    else if (relativeAlphaVsSol <= -20) score = 34;
    else score = 62;
  }

  score = clamp(Math.round(score));

  return {
    id: 'regimeContext',
    label: 'Cross-Asset Regime Alpha',
    weight: FACTOR_WEIGHTS.regimeContext,
    score,
    metrics: {
      regime: regime?.regime || 'NEUTRAL_ROTATION',
      solChange24h: round(sol24h, 2),
      rwaAvg24h: round(rwa24h, 2),
      relativeAlphaVsSol: round(relativeAlphaVsSol, 2),
      relativeAlphaVsRwa: round(relativeAlphaVsRwa, 2),
    },
    flags,
    summary: `vs SOL ${relativeAlphaVsSol >= 0 ? '+' : ''}${round(relativeAlphaVsSol, 1)}% · Regime: ${regime?.label || 'Neutral'}`,
  };
}

/**
 * Compute realized hourly volatility & max drawdown from GeckoTerminal OHLCV list
 * Format: [[timestamp, open, high, low, close, volume], ...]
 */
export function computeOhlcvMetrics(ohlcvList = []) {
  if (!Array.isArray(ohlcvList) || ohlcvList.length < 2) {
    return { candles: [], hourlyVolPct: null, maxDrawdown24hPct: null, range24hPct: null };
  }
  // GeckoTerminal returns newest-first; sort oldest-first
  const sorted = [...ohlcvList]
    .map((c) => ({
      ts: num(c[0], 0),
      open: num(c[1], 0),
      high: num(c[2], 0),
      low: num(c[3], 0),
      close: num(c[4], 0),
      volume: num(c[5], 0),
    }))
    .filter((c) => c.close > 0)
    .sort((a, b) => a.ts - b.ts);

  if (sorted.length < 2) {
    return { candles: sorted, hourlyVolPct: null, maxDrawdown24hPct: null, range24hPct: null };
  }

  const returns = [];
  let peak = sorted[0].high || sorted[0].close;
  let maxDd = 0;
  let globalHigh = -Infinity;
  let globalLow = Infinity;

  for (let i = 0; i < sorted.length; i++) {
    const c = sorted[i];
    if (c.high > globalHigh) globalHigh = c.high;
    if (c.low < globalLow) globalLow = c.low;
    if (c.high > peak) peak = c.high;
    if (peak > 0) {
      const dd = ((peak - c.low) / peak) * 100;
      if (dd > maxDd) maxDd = dd;
    }
    if (i > 0 && sorted[i - 1].close > 0) {
      returns.push((c.close - sorted[i - 1].close) / sorted[i - 1].close);
    }
  }

  const mean = returns.reduce((a, b) => a + b, 0) / Math.max(returns.length, 1);
  const variance =
    returns.reduce((acc, r) => acc + (r - mean) ** 2, 0) / Math.max(returns.length, 1);
  const hourlyVolPct = Math.sqrt(variance) * 100;
  const range24hPct = globalLow > 0 ? ((globalHigh - globalLow) / globalLow) * 100 : 0;

  return {
    candles: sorted,
    hourlyVolPct: round(hourlyVolPct, 2),
    maxDrawdown24hPct: round(maxDd, 2),
    range24hPct: round(range24hPct, 2),
  };
}

/**
 * Full 6-Factor Microstructure Risk & Alpha Composite Evaluation
 */
export function evaluatePoolMicrostructure(pool, { tokenInfo = null, tokenPools = [], regime = null, ohlcvList = [], nowMs = Date.now() } = {}) {
  const f1 = scoreLiquidityDepth(pool);
  const f2 = scoreWashTradeIntegrity(pool);
  const f3 = scoreOrderFlowMomentum(pool);
  const f4 = scoreMaturityAndDex(pool, tokenPools, nowMs);
  const f5 = scoreTokenSafety(pool, tokenInfo);
  const f6 = scoreRegimeContext(pool, regime);

  const factors = [f1, f2, f3, f4, f5, f6];
  let composite = factors.reduce((acc, f) => acc + f.score * f.weight, 0);

  // Hard circuit-breaker caps for critical structural risks
  const allFlags = factors.flatMap((f) => f.flags);
  const hasActiveAuthority = allFlags.some(
    (fl) => fl.code === 'ACTIVE_MINT_AUTHORITY' || fl.code === 'ACTIVE_FREEZE_AUTHORITY'
  );
  const hasWashChurn = allFlags.some((fl) => fl.code === 'WASH_BOT_CHURN');
  const hasThinBook = allFlags.some((fl) => fl.code === 'THIN_BOOK_TRAP');

  if (hasActiveAuthority) composite = Math.min(composite, 38);
  if (hasWashChurn && hasThinBook) composite = Math.min(composite, 34);

  const safetyScore = clamp(Math.round(composite));

  let riskTier = 'MODERATE';
  let verdict = 'WATCHLIST';
  if (safetyScore >= 72) {
    riskTier = 'LOW_RISK';
    verdict = 'PASS_INSTITUTIONAL';
  } else if (safetyScore >= 54) {
    riskTier = 'MODERATE';
    verdict = 'WATCHLIST';
  } else if (safetyScore >= 36) {
    riskTier = 'ELEVATED';
    verdict = 'CAUTION';
  } else {
    riskTier = 'CRITICAL';
    verdict = 'HIGH_RISK_AVOID';
  }

  // Alpha signal classification
  let alphaSignal = 'NEUTRAL';
  if (riskTier === 'CRITICAL') {
    alphaSignal = 'AVOID';
  } else if (f3.metrics.buyRatio24hPct >= 54 && f6.metrics.relativeAlphaVsSol >= 5 && f2.score >= 60) {
    alphaSignal = 'ORGANIC_ACCUMULATION';
  } else if (f3.metrics.priceChange1h >= 4 && f3.metrics.buyRatio1hPct >= 55 && f1.score >= 45) {
    alphaSignal = 'MOMENTUM_BREAKOUT';
  } else if (allFlags.some((fl) => fl.code === 'STEALTH_DISTRIBUTION_DIVERGENCE')) {
    alphaSignal = 'DISTRIBUTION_TRAP';
  }

  // Bullish/constructive signals
  const constructiveSignals = [];
  if (f1.metrics.reserveUsd >= 100_000 && f1.metrics.liqToFdvPct >= 5) {
    constructiveSignals.push(`Deep AMM reserve ($${Math.round(f1.metrics.reserveUsd).toLocaleString()}) with ${f1.metrics.liqToFdvPct}% Liq/FDV coverage.`);
  }
  if (f2.metrics.uniqueTraders24h >= 100 && f2.metrics.txPerTrader24h < 5) {
    constructiveSignals.push(`Organic retail breadth: ${f2.metrics.uniqueTraders24h.toLocaleString()} unique traders at healthy ${f2.metrics.txPerTrader24h} swaps/wallet.`);
  }
  if (f5.deepInspected && !f5.metrics.mintAuthorityActive && !f5.metrics.freezeAuthorityActive) {
    constructiveSignals.push('SPL Mint & Freeze authorities are both revoked on-chain.');
  }
  if (f5.metrics.coingeckoListed) {
    constructiveSignals.push('Indexed & verified in the CoinGecko master token catalog.');
  }
  if (f6.metrics.relativeAlphaVsSol >= 8) {
    constructiveSignals.push(`Outperforming SOL by +${f6.metrics.relativeAlphaVsSol}% over 24h.`);
  }

  const ohlcv = computeOhlcvMetrics(ohlcvList);

  return {
    safetyScore,
    riskTier,
    verdict,
    alphaSignal,
    deepInspected: f5.deepInspected,
    factors,
    factorMap: {
      liquidityDepth: f1,
      washTradeIntegrity: f2,
      orderFlowMomentum: f3,
      maturityDexDepth: f4,
      tokenSafety: f5,
      regimeContext: f6,
    },
    redFlags: allFlags,
    constructiveSignals,
    ohlcv,
  };
}

/**
 * Aggregate Solana Wallet Long-Tail Portfolio Exposure Risk from enriched holdings.
 * @param {Array<{ mint: string, symbol: string, balance: number, priceUsd: number, valueUsd: number, reserveUsd: number, safetyScore: number, riskTier: string, flags: Array<any>, isStableOrBluechip?: boolean }>} holdings
 */
export function evaluateWalletPortfolio(holdings = []) {
  const totalValueUsd = holdings.reduce((acc, h) => acc + num(h.valueUsd, 0), 0);
  const pricedHoldings = holdings.filter((h) => num(h.valueUsd, 0) > 0);

  let weightedSafety = 50;
  if (totalValueUsd > 0) {
    weightedSafety = pricedHoldings.reduce(
      (acc, h) => acc + num(h.safetyScore, 50) * (num(h.valueUsd, 0) / totalValueUsd),
      0
    );
  }

  const thinBookUsd = pricedHoldings
    .filter((h) => !h.isStableOrBluechip && num(h.reserveUsd, 0) < 50_000)
    .reduce((acc, h) => acc + num(h.valueUsd, 0), 0);
  const criticalRiskUsd = pricedHoldings
    .filter((h) => h.riskTier === 'CRITICAL' || h.riskTier === 'ELEVATED')
    .reduce((acc, h) => acc + num(h.valueUsd, 0), 0);
  const longTailUsd = pricedHoldings
    .filter((h) => !h.isStableOrBluechip)
    .reduce((acc, h) => acc + num(h.valueUsd, 0), 0);

  const thinBookPct = totalValueUsd > 0 ? (thinBookUsd / totalValueUsd) * 100 : 0;
  const criticalRiskPct = totalValueUsd > 0 ? (criticalRiskUsd / totalValueUsd) * 100 : 0;
  const longTailPct = totalValueUsd > 0 ? (longTailUsd / totalValueUsd) * 100 : 0;

  const portfolioSafetyScore = clamp(Math.round(weightedSafety));
  let portfolioTier = 'BALANCED';
  if (portfolioSafetyScore >= 72) portfolioTier = 'INSTITUTIONAL_GRADE';
  else if (portfolioSafetyScore >= 54) portfolioTier = 'MODERATE_LONG_TAIL';
  else if (portfolioSafetyScore >= 38) portfolioTier = 'HIGH_TAIL_RISK';
  else portfolioTier = 'CRITICAL_EXPOSURE';

  return {
    totalValueUsd: round(totalValueUsd, 2),
    tokenCount: holdings.length,
    pricedCount: pricedHoldings.length,
    portfolioSafetyScore,
    portfolioTier,
    longTailExposureUsd: round(longTailUsd, 2),
    longTailExposurePct: round(longTailPct, 1),
    thinBookExposureUsd: round(thinBookUsd, 2),
    thinBookExposurePct: round(thinBookPct, 1),
    criticalRiskExposureUsd: round(criticalRiskUsd, 2),
    criticalRiskExposurePct: round(criticalRiskPct, 1),
  };
}
