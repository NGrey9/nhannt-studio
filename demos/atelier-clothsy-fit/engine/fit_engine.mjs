// AtelierV — Deterministic Biomimetic Fit-Confidence, Fabric Tension & Return-Risk Engine.
// Evaluates XS–XXL grading against user anthropometrics, fabric stretch elasticity, and
// preferred drape ease; computes e-commerce return-rate ROI & SHA-256 Idempotency Keys.

import { SIZES, getGarment } from './catalog.mjs';

export const FIT_PREFERENCES = Object.freeze({
  tailored: { label: 'Tailored', easeOffsetCm: -2.0 },
  regular: { label: 'Regular Atelier', easeOffsetCm: 0.0 },
  relaxed: { label: 'Relaxed Runway', easeOffsetCm: 3.2 },
});

function clamp(n, min, max) {
  const v = Number(n);
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

/** Portable Web Crypto SHA-256 hex digest (works in Node 20+ & modern browsers). */
export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text ?? ''));
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Compute deterministic Clothsy AI Idempotency-Key over (shopperRef : garmentId : swatchId : size)
 * preventing double credit charges on retries or repeated clicks.
 */
export async function computeIdempotencyKey({ shopperRef = 'atelier-model-01', garmentId, swatchId = 'default', size = 'M' }) {
  const raw = `atelierv:v1:${String(shopperRef).slice(0, 128)}:${garmentId}:${swatchId}:${size}`;
  const digest = await sha256Hex(raw);
  return `idem_${digest.slice(0, 24)}`;
}

/** Sanitize and bound anthropometric shopper measurements (cm). */
export function normalizeProfile(raw = {}) {
  const pref = typeof raw.fitPreference === 'string' && Object.hasOwn(FIT_PREFERENCES, raw.fitPreference)
    ? raw.fitPreference
    : 'regular';
  return {
    heightCm: Math.round(clamp(raw.heightCm ?? 172, 148, 202)),
    chestCm: Number(clamp(raw.chestCm ?? 94, 74, 130).toFixed(1)),
    waistCm: Number(clamp(raw.waistCm ?? 78, 56, 120).toFixed(1)),
    hipCm: Number(clamp(raw.hipCm ?? 96, 80, 134).toFixed(1)),
    shoulderCm: Number(clamp(raw.shoulderCm ?? 42.5, 35, 56).toFixed(1)),
    fitPreference: pref,
  };
}

function classifyZoneTension(easeCm, targetEaseCm, stretchAllowanceCm) {
  const delta = Number((easeCm - targetEaseCm).toFixed(1));
  // Effective strain considers stretch recovery
  const tightThreshold = -(2.4 + stretchAllowanceCm * 0.45);
  const snugThreshold = -1.2;
  const looseThreshold = 5.5;

  if (easeCm < -stretchAllowanceCm * 0.65 || delta < tightThreshold) {
    return { status: 'TIGHT', color: '#E11D48', penalty: Math.min(42, Math.abs(delta) * 4.6), delta };
  }
  if (delta < snugThreshold) {
    return { status: 'SNUG', color: '#D4AF37', penalty: Math.abs(delta) * 1.9, delta };
  }
  if (delta > looseThreshold) {
    return { status: 'RELAXED', color: '#38BDF8', penalty: (delta - looseThreshold) * 2.1, delta };
  }
  return { status: 'OPTIMAL', color: '#10B981', penalty: Math.abs(delta) * 0.55, delta };
}

/**
 * Evaluate a single size against a shopper's body measurements & garment material physics.
 */
function scoreGarmentSize(garment, size, profile) {
  const spec = garment.gradeChart[size];
  const prefOffset = FIT_PREFERENCES[profile.fitPreference].easeOffsetCm;
  const stretchFactor = garment.stretchPct / 100;

  const zones = [
    {
      id: 'shoulder',
      label: 'Shoulder Seam',
      bodyCm: profile.shoulderCm,
      garmentCm: spec.shoulder,
      targetEaseCm: Number((garment.idealEase.shoulder + prefOffset * 0.25).toFixed(1)),
      stretchAllowanceCm: Number((spec.shoulder * stretchFactor * 0.35).toFixed(1)),
      weight: 0.28,
    },
    {
      id: 'chest',
      label: 'Chest / Bust',
      bodyCm: profile.chestCm,
      garmentCm: spec.chest,
      targetEaseCm: Number((garment.idealEase.chest + prefOffset).toFixed(1)),
      stretchAllowanceCm: Number((spec.chest * stretchFactor * 0.55).toFixed(1)),
      weight: 0.34,
    },
    {
      id: 'waist',
      label: 'Waist Contour',
      bodyCm: profile.waistCm,
      garmentCm: spec.waist,
      targetEaseCm: Number((garment.idealEase.waist + prefOffset).toFixed(1)),
      stretchAllowanceCm: Number((spec.waist * stretchFactor * 0.55).toFixed(1)),
      weight: 0.20,
    },
    {
      id: 'hip',
      label: 'Hip / Hem Drape',
      bodyCm: profile.hipCm,
      garmentCm: spec.hip,
      targetEaseCm: Number((garment.idealEase.hip + prefOffset * 0.8).toFixed(1)),
      stretchAllowanceCm: Number((spec.hip * stretchFactor * 0.50).toFixed(1)),
      weight: 0.18,
    },
  ].map((z) => {
    const easeCm = Number((z.garmentCm - z.bodyCm).toFixed(1));
    const evalRes = classifyZoneTension(easeCm, z.targetEaseCm, z.stretchAllowanceCm);
    return {
      ...z,
      easeCm,
      deltaCm: evalRes.delta,
      status: evalRes.status,
      color: evalRes.color,
      penalty: evalRes.penalty,
    };
  });

  // Weighted penalty + height proportion bonus/penalty
  const weightedPenalty = zones.reduce((acc, z) => acc + z.penalty * z.weight * 3.1, 0);
  const tightZones = zones.filter((z) => z.status === 'TIGHT').length;
  const heightIdeal = 160 + SIZES.indexOf(size) * 4.5;
  const heightPenalty = Math.max(0, Math.abs(profile.heightCm - heightIdeal) - 10) * 0.55;

  const confidencePct = Math.round(clamp(99 - weightedPenalty - tightZones * 9 - heightPenalty, 22, 99));
  const predictedReturnPct = Number(clamp(
    garment.baselineReturnPct * (1 - (confidencePct - 45) / 68),
    4.8,
    Math.min(72, garment.baselineReturnPct * 1.7),
  ).toFixed(1));

  return {
    size,
    confidencePct,
    predictedReturnPct,
    garmentLengthCm: spec.length,
    tightZones,
    zones,
  };
}

/**
 * Evaluate ALL 6 sizes (XS–XXL) and return full fit telemetry, recommended size,
 * return-risk reduction delta, and selected-size heatmap details.
 */
export async function evaluateGarmentFit({
  garmentId = 'trench-atelier-01',
  swatchId = null,
  selectedSize = null,
  profile = {},
  shopperRef = 'atelier-model-01',
} = {}) {
  const garment = getGarment(garmentId);
  const normProfile = normalizeProfile(profile);
  const swatch = garment.swatches.find((s) => s.id === swatchId) ?? garment.swatches[0];

  const sizeMatrix = SIZES.map((sz) => scoreGarmentSize(garment, sz, normProfile));
  const best = [...sizeMatrix].sort((a, b) => b.confidencePct - a.confidencePct)[0];
  const activeSize = selectedSize && SIZES.includes(selectedSize) ? selectedSize : best.size;
  const activeEval = sizeMatrix.find((s) => s.size === activeSize) ?? best;

  const returnReductionPts = Number(Math.max(0, garment.baselineReturnPct - activeEval.predictedReturnPct).toFixed(1));
  const idempotencyKey = await computeIdempotencyKey({
    shopperRef,
    garmentId: garment.id,
    swatchId: swatch.id,
    size: activeSize,
  });

  const verdict = activeEval.confidencePct >= 86
    ? 'ATELIER PERFECT FIT'
    : activeEval.confidencePct >= 72
      ? 'TAILORED MATCH'
      : activeEval.tightZones > 0
        ? 'SIZE UP ADVISED'
        : 'RELAXED DRAPE';

  return {
    garment,
    swatch,
    profile: normProfile,
    recommendedSize: best.size,
    recommendedConfidencePct: best.confidencePct,
    activeSize,
    activeEval,
    verdict,
    baselineReturnPct: garment.baselineReturnPct,
    predictedReturnPct: activeEval.predictedReturnPct,
    returnReductionPts,
    sizeMatrix,
    idempotencyKey,
    evaluatedAt: new Date().toISOString(),
  };
}

/** Compute merchant e-commerce return-rate reduction & CO2 sustainability ROI. */
export function computeReturnRoi({
  monthlyOrders = 4500,
  avgOrderUsd = 285,
  returnHandlingUsd = 24,
  baselineReturnPct = 34.5,
  predictedReturnPct = 8.4,
} = {}) {
  const orders = Math.round(clamp(monthlyOrders, 100, 500000));
  const aov = clamp(avgOrderUsd, 25, 5000);
  const handle = clamp(returnHandlingUsd, 5, 120);
  const deltaRate = Math.max(0, (baselineReturnPct - predictedReturnPct) / 100);

  const avoidedReturnsYr = Math.round(orders * 12 * deltaRate);
  // Saved logistics + restocking + retained margin (~18% of avoided return AOV lost to markdown/damage)
  const annualSavingsUsd = Math.round(avoidedReturnsYr * (handle + aov * 0.18));
  // Industry benchmark: ~4.2 kg CO2e per reverse-logistics parcel + repackaging
  const co2SavedKgYr = Math.round(avoidedReturnsYr * 4.2);

  return {
    monthlyOrders: orders,
    avgOrderUsd: aov,
    returnHandlingUsd: handle,
    avoidedReturnsYr,
    annualSavingsUsd,
    co2SavedKgYr,
  };
}

/** Build a clean 1-click Markdown Styling & Fit-Confidence Spec Sheet. */
export function buildStylingSpecMarkdown(fitEval) {
  const lines = [
    `# AtelierV Styling & Fit-Confidence Spec — ${fitEval.garment.name}`,
    '',
    `- **SKU / Category:** \`${fitEval.garment.sku}\` · ${fitEval.garment.category}`,
    `- **Colorway:** ${fitEval.swatch.name} (\`${fitEval.swatch.hex}\`)`,
    `- **Fabric Physics:** ${fitEval.garment.fabric} (${fitEval.garment.gsm} GSM · ${fitEval.garment.stretchPct}% stretch)`,
    `- **Selected Size / Recommended:** **${fitEval.activeSize}** (Recommended: **${fitEval.recommendedSize}**) — **${fitEval.activeEval.confidencePct}% Fit Confidence** (${fitEval.verdict})`,
    `- **Return-Risk Telemetry:** ${fitEval.baselineReturnPct}% baseline → **${fitEval.predictedReturnPct}%** predicted (**-${fitEval.returnReductionPts} pts**)`,
    `- **Clothsy AI Idempotency Key:** \`${fitEval.idempotencyKey}\``,
    '',
    '## Shopper Anthropometric Profile',
    `- Height: ${fitEval.profile.heightCm} cm · Chest: ${fitEval.profile.chestCm} cm · Waist: ${fitEval.profile.waistCm} cm · Hip: ${fitEval.profile.hipCm} cm · Shoulders: ${fitEval.profile.shoulderCm} cm · Preference: ${fitEval.profile.fitPreference}`,
    '',
    '## Biomimetic Fabric Tension & Ease Breakdown',
    '| Anatomical Zone | Body (cm) | Garment (cm) | Ease (cm) | Target Ease | Status |',
    '| :--- | ---: | ---: | ---: | ---: | :--- |',
  ];
  for (const z of fitEval.activeEval.zones) {
    lines.push(`| ${z.label} | ${z.bodyCm} | ${z.garmentCm} | ${z.easeCm >= 0 ? '+' : ''}${z.easeCm} | +${z.targetEaseCm} | **${z.status}** |`);
  }
  lines.push('', '## Atelier Styling Note', `> ${fitEval.garment.stylingNote}`);
  return `${lines.join('\n')}\n`;
}
