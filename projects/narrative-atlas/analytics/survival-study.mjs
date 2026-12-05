/**
 * NarrativeAtlas — Solana Launchpad Liquidity Survival Study Engine
 * Pure zero-dependency ESM module shared identically between Node tests and browser.
 *
 * Categorizes real Solana pools across PumpSwap/Pump.fun, Raydium, Meteora, and Orca
 * into lifecycle age cohorts (<24h Fresh, 1-7d Early, 7-30d Mid, 30d+ Survivors)
 * and computes empirical liquidity retention, depth medians, turnover, and trader density.
 */

export const AGE_COHORTS = Object.freeze([
  { id: '<24h', label: '<24h Fresh', minHours: 0, maxHours: 24 },
  { id: '1-7d', label: '1–7d Early', minHours: 24, maxHours: 24 * 7 },
  { id: '7-30d', label: '7–30d Mid', minHours: 24 * 7, maxHours: 24 * 30 },
  { id: '30d+', label: '30d+ Survivors', minHours: 24 * 30, maxHours: Infinity },
]);

export const CORE_VENUES = Object.freeze(['PumpSwap', 'Raydium', 'Meteora', 'Orca']);

export const DEFAULT_THRESHOLDS = Object.freeze([10_000, 25_000, 50_000, 100_000, 500_000]);

export function mapDexToVenue(dexId) {
  const d = String(dexId || '').toLowerCase().trim();
  if (d.includes('pump')) return 'PumpSwap';
  if (d.includes('raydium')) return 'Raydium';
  if (d.includes('meteora')) return 'Meteora';
  if (d.includes('orca')) return 'Orca';
  return 'Other';
}

export function classifyAgeCohort(ageHours) {
  if (!Number.isFinite(ageHours) || ageHours < 0) return '<24h';
  if (ageHours < 24) return '<24h';
  if (ageHours < 24 * 7) return '1-7d';
  if (ageHours < 24 * 30) return '7-30d';
  return '30d+';
}

export function median(values) {
  const clean = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (clean.length === 0) return 0;
  const mid = Math.floor(clean.length / 2);
  return clean.length % 2 === 1 ? clean[mid] : (clean[mid - 1] + clean[mid]) / 2;
}

export function round(value, decimals = 2) {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function toNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Normalizes either a raw GeckoTerminal JSON:API pool item or an already-normalized pool record.
 */
export function normalizePool(raw, nowMs = Date.now()) {
  if (!raw || typeof raw !== 'object') return null;

  // Already normalized form
  if (raw.address && raw.venue && Number.isFinite(raw.reserveUsd) && raw.ageCohort) {
    const createdMs = raw.createdAt ? Date.parse(raw.createdAt) : NaN;
    const ageHours = Number.isFinite(createdMs)
      ? Math.max(0, (nowMs - createdMs) / 3_600_000)
      : toNumber(raw.ageHours);
    return {
      ...raw,
      ageHours: round(ageHours, 2),
      ageCohort: classifyAgeCohort(ageHours),
      turnoverRatio: raw.reserveUsd > 0 ? round(raw.volume24h / raw.reserveUsd, 3) : 0,
    };
  }

  const attrs = raw.attributes || {};
  const address = attrs.address || String(raw.id || '').replace(/^solana_/, '');
  if (!address) return null;

  const dexId = raw.relationships?.dex?.data?.id || attrs.dex_id || 'unknown';
  const venue = mapDexToVenue(dexId);
  const createdAt = attrs.pool_created_at || null;
  const createdMs = createdAt ? Date.parse(createdAt) : NaN;
  const ageHours = Number.isFinite(createdMs) ? Math.max(0, (nowMs - createdMs) / 3_600_000) : 0;

  const reserveUsd = Math.max(0, toNumber(attrs.reserve_in_usd));
  const fdvUsd = Math.max(0, toNumber(attrs.fdv_usd));
  const volume24h = Math.max(0, toNumber(attrs.volume_usd?.h24));
  const tx24 = attrs.transactions?.h24 || {};
  const buys24h = Math.max(0, toNumber(tx24.buys));
  const sells24h = Math.max(0, toNumber(tx24.sells));
  const txCount24h = buys24h + sells24h;
  const uniqueTraders24h = Math.max(
    0,
    toNumber(tx24.unique_traders || (toNumber(tx24.buyers) + toNumber(tx24.sellers))),
  );
  const priceChange24h = toNumber(attrs.price_change_percentage?.h24);
  const priceUsd = Math.max(0, toNumber(attrs.base_token_price_usd));
  const turnoverRatio = reserveUsd > 0 ? volume24h / reserveUsd : 0;

  return {
    address,
    name: attrs.name || `${address.slice(0, 6)} / SOL`,
    dexId,
    venue,
    createdAt,
    ageHours: round(ageHours, 2),
    ageCohort: classifyAgeCohort(ageHours),
    reserveUsd: round(reserveUsd, 2),
    fdvUsd: round(fdvUsd, 2),
    volume24h: round(volume24h, 2),
    turnoverRatio: round(turnoverRatio, 3),
    uniqueTraders24h: Math.round(uniqueTraders24h),
    txCount24h: Math.round(txCount24h),
    priceChange24h: round(priceChange24h, 2),
    priceUsd,
  };
}

function summarizeBucket(pools, thresholdUsd, deepThresholdUsd) {
  const count = pools.length;
  if (count === 0) {
    return {
      poolCount: 0,
      survivingCount: 0,
      deepSurvivingCount: 0,
      survivalRatePct: 0,
      deepSurvivalRatePct: 0,
      medianReserveUsd: 0,
      medianTurnover: 0,
      medianUniqueTraders: 0,
      totalReserveUsd: 0,
      totalVolume24h: 0,
    };
  }

  const surviving = pools.filter((p) => p.reserveUsd >= thresholdUsd);
  const deepSurviving = pools.filter((p) => p.reserveUsd >= deepThresholdUsd);
  const totalReserveUsd = pools.reduce((acc, p) => acc + p.reserveUsd, 0);
  const totalVolume24h = pools.reduce((acc, p) => acc + p.volume24h, 0);

  return {
    poolCount: count,
    survivingCount: surviving.length,
    deepSurvivingCount: deepSurviving.length,
    survivalRatePct: round((surviving.length / count) * 100, 1),
    deepSurvivalRatePct: round((deepSurviving.length / count) * 100, 1),
    medianReserveUsd: round(median(pools.map((p) => p.reserveUsd)), 2),
    medianTurnover: round(median(pools.map((p) => p.turnoverRatio)), 2),
    medianUniqueTraders: Math.round(median(pools.map((p) => p.uniqueTraders24h))),
    totalReserveUsd: round(totalReserveUsd, 2),
    totalVolume24h: round(totalVolume24h, 2),
  };
}

/**
 * Computes the complete Solana Launchpad Liquidity Survival Study from real pool data.
 */
export function analyzeSurvivalStudy(
  rawPools,
  { nowMs = Date.now(), thresholdUsd = 25_000, deepThresholdUsd = 100_000 } = {},
) {
  // Deduplicate by address while normalizing
  const seen = new Map();
  for (const raw of rawPools || []) {
    const p = normalizePool(raw, nowMs);
    if (p && !seen.has(p.address)) {
      seen.set(p.address, p);
    }
  }
  const pools = Array.from(seen.values());
  const overall = summarizeBucket(pools, thresholdUsd, deepThresholdUsd);

  const byCohort = AGE_COHORTS.map((cohort) => {
    const bucket = pools.filter((p) => p.ageCohort === cohort.id);
    return {
      cohortId: cohort.id,
      label: cohort.label,
      ...summarizeBucket(bucket, thresholdUsd, deepThresholdUsd),
    };
  });

  const venueNames = [...CORE_VENUES];
  if (pools.some((p) => p.venue === 'Other')) {
    venueNames.push('Other');
  }

  const byVenue = venueNames.map((venue) => {
    const bucket = pools.filter((p) => p.venue === venue);
    return {
      venue,
      ...summarizeBucket(bucket, thresholdUsd, deepThresholdUsd),
    };
  });

  // Venue x Age Cohort empirical survival curve matrix (for core venues)
  const venueCohortMatrix = CORE_VENUES.map((venue) => {
    const venuePools = pools.filter((p) => p.venue === venue);
    const cohorts = AGE_COHORTS.map((cohort) => {
      const bucket = venuePools.filter((p) => p.ageCohort === cohort.id);
      const stats = summarizeBucket(bucket, thresholdUsd, deepThresholdUsd);
      return {
        cohortId: cohort.id,
        label: cohort.label,
        ...stats,
      };
    });
    return {
      venue,
      totalPools: venuePools.length,
      cohorts,
    };
  });

  // Liquidity retention sensitivity across dollar thresholds
  const thresholdCurve = DEFAULT_THRESHOLDS.map((thresh) => {
    const passing = pools.filter((p) => p.reserveUsd >= thresh).length;
    const freshPools = pools.filter((p) => p.ageCohort === '<24h');
    const freshPassing = freshPools.filter((p) => p.reserveUsd >= thresh).length;
    const maturePools = pools.filter((p) => p.ageCohort === '30d+' || p.ageCohort === '7-30d');
    const maturePassing = maturePools.filter((p) => p.reserveUsd >= thresh).length;
    return {
      thresholdUsd: thresh,
      overallPct: pools.length ? round((passing / pools.length) * 100, 1) : 0,
      freshPct: freshPools.length ? round((freshPassing / freshPools.length) * 100, 1) : 0,
      maturePct: maturePools.length ? round((maturePassing / maturePools.length) * 100, 1) : 0,
    };
  });

  // Derive strictly empirical journalistic insights (zero fabricated numbers)
  const freshCohort = byCohort.find((c) => c.cohortId === '<24h');
  const earlyCohort = byCohort.find((c) => c.cohortId === '1-7d');
  const midCohort = byCohort.find((c) => c.cohortId === '7-30d');
  const matureCohort = byCohort.find((c) => c.cohortId === '30d+');

  const populatedCoreVenues = byVenue.filter((v) => CORE_VENUES.includes(v.venue) && v.poolCount > 0);
  const topRetentionVenue = [...populatedCoreVenues].sort(
    (a, b) => b.survivalRatePct - a.survivalRatePct || b.medianReserveUsd - a.medianReserveUsd,
  )[0] || null;
  const topVelocityVenue = [...populatedCoreVenues].sort(
    (a, b) => b.medianTurnover - a.medianTurnover || b.totalVolume24h - a.totalVolume24h,
  )[0] || null;
  const lowestRetentionVenue = [...populatedCoreVenues].sort(
    (a, b) => a.survivalRatePct - b.survivalRatePct || a.medianReserveUsd - b.medianReserveUsd,
  )[0] || null;

  const survivalGapPts = round(
    (matureCohort?.survivalRatePct || 0) - (freshCohort?.survivalRatePct || 0),
    1,
  );
  const venueGapPts =
    topRetentionVenue && lowestRetentionVenue
      ? round(topRetentionVenue.survivalRatePct - lowestRetentionVenue.survivalRatePct, 1)
      : 0;

  const threshLabel =
    thresholdUsd >= 1_000_000
      ? `$${(thresholdUsd / 1_000_000).toFixed(1)}M`
      : `$${Math.round(thresholdUsd / 1000)}K`;

  const insights = [];
  if (freshCohort && matureCohort) {
    insights.push({
      id: 'cohort-gap',
      tag: 'SURVIVORSHIP GAP',
      headline: `Only ${freshCohort.survivalRatePct}% of fresh (<24h) Solana launches hold ${threshLabel}+ in real liquidity vs ${matureCohort.survivalRatePct}% of 30d+ survivors`,
      detail: `Across ${overall.poolCount} sampled on-chain Solana pools, the ${Math.abs(survivalGapPts).toFixed(1)} percentage-point chasm between brand-new launches (${freshCohort.poolCount} pools, median depth $${Math.round(freshCohort.medianReserveUsd).toLocaleString('en-US')}) and 30d+ venues (${matureCohort.poolCount} pools, median depth $${Math.round(matureCohort.medianReserveUsd).toLocaleString('en-US')}) exposes severe Day-1 liquidity attrition.`,
    });
  }

  if (topRetentionVenue && lowestRetentionVenue && topRetentionVenue.venue !== lowestRetentionVenue.venue) {
    insights.push({
      id: 'venue-divergence',
      tag: 'VENUE QUALITY',
      headline: `${topRetentionVenue.venue} leads depth retention at ${topRetentionVenue.survivalRatePct}%, outpacing ${lowestRetentionVenue.venue} (${lowestRetentionVenue.survivalRatePct}%) by ${venueGapPts.toFixed(1)} pts`,
      detail: `${topRetentionVenue.venue} pools retain a median reserve of $${Math.round(topRetentionVenue.medianReserveUsd).toLocaleString('en-US')} (${topRetentionVenue.deepSurvivalRatePct}% above $100K), whereas ${lowestRetentionVenue.venue} reflects high-velocity launchpad churn with a median reserve of $${Math.round(lowestRetentionVenue.medianReserveUsd).toLocaleString('en-US')}.`,
    });
  }

  if (topVelocityVenue) {
    insights.push({
      id: 'capital-velocity',
      tag: 'CAPITAL TURNOVER',
      headline: `${topVelocityVenue.venue} generates the sharpest capital velocity at ${topVelocityVenue.medianTurnover.toFixed(2)}× daily Volume/Reserve`,
      detail: `Active LP efficiency clusters in ${topVelocityVenue.venue} ($${Math.round(topVelocityVenue.totalVolume24h).toLocaleString('en-US')} 24h volume across ${topVelocityVenue.poolCount} pools, median ${topVelocityVenue.medianUniqueTraders.toLocaleString('en-US')} unique traders/pool).`,
    });
  }

  return {
    asOfIso: new Date(nowMs).toISOString(),
    thresholdUsd,
    deepThresholdUsd,
    overall,
    byCohort,
    byVenue,
    venueCohortMatrix,
    thresholdCurve,
    highlights: {
      freshSurvivalPct: freshCohort?.survivalRatePct ?? 0,
      earlySurvivalPct: earlyCohort?.survivalRatePct ?? 0,
      midSurvivalPct: midCohort?.survivalRatePct ?? 0,
      matureSurvivalPct: matureCohort?.survivalRatePct ?? 0,
      survivalGapPts,
      topRetentionVenue: topRetentionVenue?.venue || 'N/A',
      topRetentionPct: topRetentionVenue?.survivalRatePct ?? 0,
      topVelocityVenue: topVelocityVenue?.venue || 'N/A',
      topVelocityTurnover: topVelocityVenue?.medianTurnover ?? 0,
      lowestRetentionVenue: lowestRetentionVenue?.venue || 'N/A',
      lowestRetentionPct: lowestRetentionVenue?.survivalRatePct ?? 0,
    },
    insights,
    pools: pools.sort((a, b) => b.volume24h - a.volume24h),
  };
}
