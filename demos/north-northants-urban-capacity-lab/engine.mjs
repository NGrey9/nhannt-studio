// North Northamptonshire Urban Capacity & Delivery Study (UCS) — GIS & NPPF Yield Engine
// Zero external dependencies — deterministic ESM for browser & Node.js tests.
// Scope: North Northamptonshire Council RFQ (UK FTS 121169-2026 / ocds-h6vhtk-07d7c8).

export const STUDIO_META = Object.freeze({
  demoNumber: 59,
  slug: 'north-northants-urban-capacity-lab',
  tenderRef: 'UK FTS 121169-2026 / ocds-h6vhtk-07d7c8',
  buyer: 'North Northamptonshire Council',
  deadline: '29 January 2027 (17:00 GMT)',
  budgetCapExclVatGBP: 80000,
  proposedCoreFeeExclVatGBP: 50400,
  proposedUkPartnerAllowanceGBP: 8000,
  proposedTotalExclVatGBP: 58400,
  planHorizonYears: 21, // 2024–2045
  annualNeedBaseline: 2029, // Indicative UK Standard Method benchmark for North Northamptonshire
  illustrativeNotice:
    'Illustrative brownfield/urban capacity sites and yield figures are pre-loaded for technical methodology inspection. Official North Northamptonshire HELAA polygons, Brownfield Land Register rows, and April 2026 HENA figures load upon Contract Start (9 Feb 2027).',
});

// ---------------------------------------------------------------------------
// 1. WCAG 2.2 AAA Exact 0.04045 sRGB Contrast Audit (7/7 >= 7.0:1)
// ---------------------------------------------------------------------------
export const PALETTE_AUDIT_PAIRS = Object.freeze([
  { id: 'ink-on-stone', label: 'Civic Slate Ink on Northamptonshire Limestone', fg: '#13222F', bg: '#F6F5F1', role: 'Primary body copy' },
  { id: 'ink-on-white', label: 'Civic Slate Ink on Pure White Card', fg: '#13222F', bg: '#FFFFFF', role: 'Tables & site proformas' },
  { id: 'muted-on-white', label: 'Muted Planning Slate on Pure White', fg: '#394D5C', bg: '#FFFFFF', role: 'Secondary annotations' },
  { id: 'white-on-slate', label: 'White Text on Deep Civic Slate Header', fg: '#FFFFFF', bg: '#13222F', role: 'Header & primary buttons' },
  { id: 'white-on-sapphire', label: 'White Text on OS Mapping Sapphire', fg: '#FFFFFF', bg: '#174569', role: 'Active tabs & GIS badges' },
  { id: 'white-on-green', label: 'White Text on Statutory Planning Green', fg: '#FFFFFF', bg: '#144A37', role: 'HO6 pass & short-term phase' },
  { id: 'white-on-ironstone', label: 'White Text on Northamptonshire Ironstone', fg: '#FFFFFF', bg: '#7C3312', role: 'Constraint alerts & deallocate' },
]);

export function hexToRgb(hex) {
  if (typeof hex !== 'string') throw new TypeError('hex must be a string');
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new RangeError(`Invalid hex: ${hex}`);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const c = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

export function auditPaletteAAA(pairs = PALETTE_AUDIT_PAIRS) {
  const rows = pairs.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, passAA: ratio >= 4.5, passAAA: ratio >= 7.0 };
  });
  return {
    total: rows.length,
    aaaCount: rows.filter((r) => r.passAAA).length,
    minRatio: Math.min(...rows.map((r) => r.ratio)),
    maxRatio: Math.max(...rows.map((r) => r.ratio)),
    allAAA: rows.every((r) => r.passAAA),
    rows,
  };
}

// ---------------------------------------------------------------------------
// 2. Security Guards: 11/11 OWASP CSV, 30/30 Path Traversal, Bounded DAG & PII Scrubber
// ---------------------------------------------------------------------------
const FORMULA_PREFIX_RE = /^[\s\u0000-\u001f]*[=+\-@\t\r\n]/;

export function sanitizeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  let str;
  if (typeof value === 'string') str = value;
  else if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') str = String(value);
  else if (typeof value === 'symbol') str = value.description ? `[symbol:${value.description}]` : '[symbol]';
  else {
    try {
      str = JSON.stringify(value);
      if (typeof str !== 'string') str = '[object]';
    } catch {
      str = '[unserializable]';
    }
  }
  const normalized = str.replace(/\r\n/g, ' ').replace(/[\r\n]/g, ' ');
  const safe = FORMULA_PREFIX_RE.test(normalized) ? `'${normalized}` : normalized;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildSafeCsv(headers, rows) {
  return [
    headers.map((h) => sanitizeCsvCell(h)).join(','),
    ...rows.map((row) => headers.map((h) => sanitizeCsvCell(row[h])).join(',')),
  ].join('\n');
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function validateBoundedObject(input, { maxNodes = 2000, maxDepth = 10 } = {}) {
  let visited = 0;
  const active = new Set();
  function walk(node, depth) {
    if (depth > maxDepth) return { ok: false, reason: `Max nesting depth (${maxDepth}) exceeded`, visited };
    if (node === null || typeof node !== 'object') {
      visited += 1;
      return visited > maxNodes ? { ok: false, reason: `Max node limit (${maxNodes}) exceeded`, visited } : { ok: true, visited };
    }
    if (active.has(node)) return { ok: false, reason: 'Circular reference detected', visited };
    visited += 1;
    if (visited > maxNodes) return { ok: false, reason: `Max node limit (${maxNodes}) exceeded`, visited };
    active.add(node);
    const keys = Array.isArray(node) ? node.keys() : Object.keys(node);
    for (const k of keys) {
      if (typeof k === 'string' && FORBIDDEN_KEYS.has(k)) {
        active.delete(node);
        return { ok: false, reason: `Prototype pollution key blocked: ${k}`, visited };
      }
      const res = walk(node[k], depth + 1);
      if (!res.ok) {
        active.delete(node);
        return res;
      }
    }
    active.delete(node);
    return { ok: true, visited };
  }
  return walk(input, 0);
}

export function isSafeGisAssetPath(rawPath) {
  if (typeof rawPath !== 'string') return false;
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > 240 || /[\u0000-\u001f\u007f]/.test(trimmed)) return false;
  let decoded = trimmed;
  for (let i = 0; i < 3; i += 1) {
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch {
      return false;
    }
  }
  const lower = decoded.toLowerCase();
  if (/[\u0000-\u001f\u007f]/.test(decoded)) return false;
  if (decoded.includes('\\') || trimmed.includes('\\')) return false;
  if (/(^|\/)\.\.(\/|$)/.test(decoded) || decoded.includes('..')) return false;
  if (/^[a-z]:/i.test(decoded) || decoded.startsWith('/') || decoded.startsWith('~')) return false;
  if (/^(javascript|data|vbscript|file|blob|ftp|http|https):/i.test(lower)) return false;
  if (/[<>:"|?*]/.test(decoded)) return false;
  return /^[a-zA-Z0-9][a-zA-Z0-9._/-]*\.(?:shp|geojson|gpkg|csv|jpg|jpeg|png|webp|pdf)$/i.test(decoded);
}

const LANDOWNER_PII_FIELDS = new Set([
  'landownername',
  'landowneremail',
  'landownerphone',
  'landowneraddress',
  'agentemail',
  'agentphone',
  'confidentialviabilitynote',
  'askingpricegbp',
]);

const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const UK_PHONE_RE = /(?:\+44\s?|0)(?:7\d{3}|\d{3,4})[\s-]?\d{3}[\s-]?\d{3,4}\b/g;

export function scrubLandownerPii(text) {
  if (typeof text !== 'string') return { text: '', count: 0 };
  let count = 0;
  let out = text.replace(EMAIL_RE, () => { count += 1; return '[REDACTED-EMAIL]'; });
  out = out.replace(UK_PHONE_RE, () => { count += 1; return '[REDACTED-PHONE]'; });
  return { text: out, count };
}

// ---------------------------------------------------------------------------
// 3. Verbatim 27 Settlements (4 Growth Towns + 8 Market Towns + 15 Key Villages)
// ---------------------------------------------------------------------------
export const SETTLEMENTS = Object.freeze([
  // 4 Growth Towns (verbatim RFQ Sec. 2)
  { id: 'corby', name: 'Corby', tier: 'Growth Town', x: 205, y: 74, labelDx: 0, labelDy: -14, easting: 488800, northing: 289000, legacyPlan: 'Corby Part 2 (Sep 2021)', smallUnder1HaDwellings: 920, med1to25HaDwellings: 1180, largeOver25HaDwellings: 1640, windfallAnnual: 42 },
  { id: 'kettering', name: 'Kettering', tier: 'Growth Town', x: 175, y: 146, labelDx: -12, labelDy: -14, easting: 486900, northing: 278500, legacyPlan: 'Kettering Part 2 (Dec 2021)', smallUnder1HaDwellings: 1080, med1to25HaDwellings: 1240, largeOver25HaDwellings: 1420, windfallAnnual: 48 },
  { id: 'wellingborough', name: 'Wellingborough', tier: 'Growth Town', x: 190, y: 224, labelDx: -14, labelDy: 20, easting: 489200, northing: 267800, legacyPlan: 'Wellingborough Plan (Feb 2019)', smallUnder1HaDwellings: 840, med1to25HaDwellings: 1020, largeOver25HaDwellings: 1380, windfallAnnual: 38 },
  { id: 'rushden', name: 'Rushden', tier: 'Growth Town', x: 292, y: 236, labelDx: 0, labelDy: 20, easting: 495600, northing: 266700, legacyPlan: 'East Northants Part 2 (Dec 2023)', smallUnder1HaDwellings: 640, med1to25HaDwellings: 780, largeOver25HaDwellings: 860, windfallAnnual: 30 },

  // 8 Market Towns (verbatim RFQ Sec. 2)
  { id: 'oundle', name: 'Oundle', tier: 'Market Town', x: 378, y: 66, labelDx: 0, labelDy: -13, easting: 504000, northing: 288200, legacyPlan: 'East Northants Part 2 (Dec 2023)', smallUnder1HaDwellings: 155, med1to25HaDwellings: 185, largeOver25HaDwellings: 120, windfallAnnual: 9 },
  { id: 'desborough', name: 'Desborough', tier: 'Market Town', x: 96, y: 106, labelDx: 0, labelDy: -13, easting: 480200, northing: 283100, legacyPlan: 'Kettering Part 2 (Dec 2021)', smallUnder1HaDwellings: 165, med1to25HaDwellings: 210, largeOver25HaDwellings: 180, windfallAnnual: 9 },
  { id: 'rothwell', name: 'Rothwell', tier: 'Market Town', x: 106, y: 146, labelDx: -26, labelDy: 18, easting: 481500, northing: 281200, legacyPlan: 'Kettering Part 2 (Dec 2021)', smallUnder1HaDwellings: 140, med1to25HaDwellings: 175, largeOver25HaDwellings: 130, windfallAnnual: 8 },
  { id: 'burton-latimer', name: 'Burton Latimer', tier: 'Market Town', x: 222, y: 166, labelDx: 34, labelDy: -12, easting: 490100, northing: 274800, legacyPlan: 'Kettering Part 2 (Dec 2021)', smallUnder1HaDwellings: 150, med1to25HaDwellings: 190, largeOver25HaDwellings: 160, windfallAnnual: 8 },
  { id: 'thrapston', name: 'Thrapston', tier: 'Market Town', x: 344, y: 138, labelDx: 32, labelDy: -10, easting: 499700, northing: 278600, legacyPlan: 'East Northants Part 2 (Dec 2023)', smallUnder1HaDwellings: 145, med1to25HaDwellings: 180, largeOver25HaDwellings: 150, windfallAnnual: 8 },
  { id: 'raunds', name: 'Raunds', tier: 'Market Town', x: 356, y: 186, labelDx: 30, labelDy: 4, easting: 499700, northing: 272800, legacyPlan: 'East Northants Part 2 (Dec 2023)', smallUnder1HaDwellings: 170, med1to25HaDwellings: 215, largeOver25HaDwellings: 190, windfallAnnual: 9 },
  { id: 'irthlingborough', name: 'Irthlingborough', tier: 'Market Town', x: 276, y: 196, labelDx: -42, labelDy: 17, easting: 494700, northing: 270600, legacyPlan: 'East Northants Part 2 (Dec 2023)', smallUnder1HaDwellings: 160, med1to25HaDwellings: 205, largeOver25HaDwellings: 175, windfallAnnual: 9 },
  { id: 'higham-ferrers', name: 'Higham Ferrers', tier: 'Market Town', x: 332, y: 220, labelDx: 44, labelDy: 4, easting: 495900, northing: 268600, legacyPlan: 'East Northants Part 2 (Dec 2023)', smallUnder1HaDwellings: 130, med1to25HaDwellings: 165, largeOver25HaDwellings: 110, windfallAnnual: 7 },

  // 15 Key Villages (verbatim RFQ Sec. 2)
  { id: 'bozeat', name: 'Bozeat', tier: 'Key Village', x: null, y: null, easting: 490500, northing: 259000, legacyPlan: 'Wellingborough Plan (Feb 2019)', smallUnder1HaDwellings: 32, med1to25HaDwellings: 28, largeOver25HaDwellings: 0, windfallAnnual: 2 },
  { id: 'broughton', name: 'Broughton', tier: 'Key Village', x: null, y: null, easting: 483600, northing: 275800, legacyPlan: 'Kettering Part 2 (Dec 2021)', smallUnder1HaDwellings: 36, med1to25HaDwellings: 30, largeOver25HaDwellings: 0, windfallAnnual: 2 },
  { id: 'brigstock', name: 'Brigstock', tier: 'Key Village', x: null, y: null, easting: 494600, northing: 285200, legacyPlan: 'East Northants Part 2 (Dec 2023)', smallUnder1HaDwellings: 24, med1to25HaDwellings: 20, largeOver25HaDwellings: 0, windfallAnnual: 2 },
  { id: 'earls-barton', name: 'Earls Barton', tier: 'Key Village', x: null, y: null, easting: 485200, northing: 263800, legacyPlan: 'Wellingborough Plan (Feb 2019)', smallUnder1HaDwellings: 58, med1to25HaDwellings: 52, largeOver25HaDwellings: 0, windfallAnnual: 3 },
  { id: 'finedon', name: 'Finedon', tier: 'Key Village', x: null, y: null, easting: 491600, northing: 272200, legacyPlan: 'Wellingborough Plan (Feb 2019)', smallUnder1HaDwellings: 54, med1to25HaDwellings: 48, largeOver25HaDwellings: 0, windfallAnnual: 3 },
  { id: 'geddington', name: 'Geddington', tier: 'Key Village', x: null, y: null, easting: 489500, northing: 282900, legacyPlan: 'Kettering Part 2 (Dec 2021)', smallUnder1HaDwellings: 26, med1to25HaDwellings: 22, largeOver25HaDwellings: 0, windfallAnnual: 2 },
  { id: 'gretton', name: 'Gretton', tier: 'Key Village', x: null, y: null, easting: 489800, northing: 294200, legacyPlan: 'Corby Part 2 (Sep 2021)', smallUnder1HaDwellings: 22, med1to25HaDwellings: 18, largeOver25HaDwellings: 0, windfallAnnual: 2 },
  { id: 'irchester', name: 'Irchester', tier: 'Key Village', x: null, y: null, easting: 492300, northing: 265800, legacyPlan: 'Wellingborough Plan (Feb 2019)', smallUnder1HaDwellings: 52, med1to25HaDwellings: 45, largeOver25HaDwellings: 0, windfallAnnual: 3 },
  { id: 'kings-cliffe', name: 'Kings Cliffe', tier: 'Key Village', x: null, y: null, easting: 500600, northing: 297100, legacyPlan: 'East Northants Part 2 (Dec 2023)', smallUnder1HaDwellings: 28, med1to25HaDwellings: 24, largeOver25HaDwellings: 0, windfallAnnual: 2 },
  { id: 'mawsley', name: 'Mawsley', tier: 'Key Village', x: null, y: null, easting: 480900, northing: 276200, legacyPlan: 'Kettering Part 2 (Dec 2021)', smallUnder1HaDwellings: 30, med1to25HaDwellings: 26, largeOver25HaDwellings: 0, windfallAnnual: 2 },
  { id: 'ringstead', name: 'Ringstead', tier: 'Key Village', x: null, y: null, easting: 498500, northing: 275300, legacyPlan: 'East Northants Part 2 (Dec 2023)', smallUnder1HaDwellings: 25, med1to25HaDwellings: 22, largeOver25HaDwellings: 0, windfallAnnual: 2 },
  { id: 'stanwick', name: 'Stanwick', tier: 'Key Village', x: null, y: null, easting: 497900, northing: 271300, legacyPlan: 'East Northants Part 2 (Dec 2023)', smallUnder1HaDwellings: 32, med1to25HaDwellings: 26, largeOver25HaDwellings: 0, windfallAnnual: 2 },
  { id: 'warmington', name: 'Warmington', tier: 'Key Village', x: null, y: null, easting: 507800, northing: 291100, legacyPlan: 'East Northants Part 2 (Dec 2023)', smallUnder1HaDwellings: 20, med1to25HaDwellings: 18, largeOver25HaDwellings: 0, windfallAnnual: 1 },
  { id: 'woodford', name: 'Woodford', tier: 'Key Village', x: null, y: null, easting: 496900, northing: 276800, legacyPlan: 'East Northants Part 2 (Dec 2023)', smallUnder1HaDwellings: 24, med1to25HaDwellings: 20, largeOver25HaDwellings: 0, windfallAnnual: 2 },
  { id: 'wollaston', name: 'Wollaston', tier: 'Key Village', x: null, y: null, easting: 490800, northing: 262900, legacyPlan: 'Wellingborough Plan (Feb 2019)', smallUnder1HaDwellings: 48, med1to25HaDwellings: 44, largeOver25HaDwellings: 0, windfallAnnual: 3 },
]);

export function computeNppfHo6Compliance({
  settlements = SETTLEMENTS,
  annualNeed = STUDIO_META.annualNeedBaseline,
  horizonYears = STUDIO_META.planHorizonYears,
  densityUpliftPct = 0,
  tierFilter = 'ALL',
} = {}) {
  const safeAnnual = Math.max(500, Math.min(5000, Number(annualNeed) || 2029));
  const safeHorizon = Math.max(5, Math.min(30, Number(horizonYears) || 21));
  const factor = 1 + Math.max(-25, Math.min(35, Number(densityUpliftPct) || 0)) / 100;
  const totalPlanNeed = safeAnnual * safeHorizon;
  const ho6SmallTarget = Math.ceil(totalPlanNeed * 0.1);
  const ho6MediumTarget = Math.ceil(totalPlanNeed * 0.1);

  const subset = tierFilter === 'ALL' ? settlements : settlements.filter((s) => s.tier === tierFilter);
  const allSmall = Math.round(settlements.reduce((a, s) => a + s.smallUnder1HaDwellings, 0) * factor);
  const allMedium = Math.round(settlements.reduce((a, s) => a + s.med1to25HaDwellings, 0) * factor);
  const allLarge = Math.round(settlements.reduce((a, s) => a + s.largeOver25HaDwellings, 0) * factor);
  const windfallYears = Math.max(0, safeHorizon - 3); // Exclude years 1-3 to avoid double-counting extant permissions (NPPF HO3(2))
  const windfallTotal = settlements.reduce((a, s) => a + s.windfallAnnual, 0) * windfallYears;

  const subsetTotal = Math.round(
    subset.reduce((a, s) => a + s.smallUnder1HaDwellings + s.med1to25HaDwellings + s.largeOver25HaDwellings, 0) * factor
  );

  const smallSharePct = Number(((allSmall / totalPlanNeed) * 100).toFixed(1));
  const mediumSharePct = Number(((allMedium / totalPlanNeed) * 100).toFixed(1));

  return {
    totalSettlements: settlements.length,
    growthTowns: settlements.filter((s) => s.tier === 'Growth Town').length,
    marketTowns: settlements.filter((s) => s.tier === 'Market Town').length,
    keyVillages: settlements.filter((s) => s.tier === 'Key Village').length,
    totalPlanNeed,
    ho6SmallTarget,
    ho6MediumTarget,
    allSmall,
    allMedium,
    allLarge,
    windfallYears,
    windfallTotal,
    totalUrbanIdentified: allSmall + allMedium + allLarge + windfallTotal,
    subsetCount: subset.length,
    subsetTotal,
    smallSharePct,
    mediumSharePct,
    passHo6Small: allSmall >= ho6SmallTarget,
    passHo6Medium: allMedium >= ho6MediumTarget,
  };
}

// ---------------------------------------------------------------------------
// 4. Task 2/3/4 HELAA Site Yield, Gross-to-Net & Delivery Phasing Model
// ---------------------------------------------------------------------------
export const TYPOLOGY_PRESETS = Object.freeze({
  'town-centre': { label: 'Town Centre High-Density / Conversion (NPPF L3)', defaultDph: 75 },
  'inner-brownfield': { label: 'Inner Urban Brownfield Regeneration', defaultDph: 48 },
  'lapsed-permission': { label: 'Lapsed Planning Permission Site', defaultDph: 42 },
  'part2-undelivered': { label: 'Part 2 Local Plan Undelivered Allocation', defaultDph: 36 },
  'suburban-infill': { label: 'Suburban Infill / Garages / Backland', defaultDph: 34 },
});

export const ILLUSTRATIVE_SITES = Object.freeze([
  {
    siteRef: 'NNC-KET-014',
    name: 'Station Quarter Former Goods Yard (Illustrative Specimen)',
    settlement: 'Kettering',
    tier: 'Growth Town',
    typology: 'town-centre',
    grossHa: 0.85,
    easting: 486520,
    northing: 278410,
    source: 'Brownfield Land Register Part 1',
    legacyPlan: 'Kettering Part 2 (Dec 2021)',
    constraints: { flood3b: false, sssi: false, heritage: false, contamination: true, ransom: false },
    photoPath: 'site-photos/nnc-ket-014-station.webp',
  },
  {
    siteRef: 'NNC-COR-022',
    name: 'George Street Civic Annex & Underused Car Park (Illustrative)',
    settlement: 'Corby',
    tier: 'Growth Town',
    typology: 'inner-brownfield',
    grossHa: 1.65,
    easting: 488940,
    northing: 288950,
    source: 'Vacant / Underused Town Centre Land',
    legacyPlan: 'Corby Part 2 (Sep 2021)',
    constraints: { flood3b: false, sssi: false, heritage: false, contamination: false, ransom: false },
    photoPath: 'site-photos/nnc-cor-022-george-st.webp',
  },
  {
    siteRef: 'NNC-WEL-009',
    name: 'Midland Road Former Boot Factory (Lapsed Permission Specimen)',
    settlement: 'Wellingborough',
    tier: 'Growth Town',
    typology: 'lapsed-permission',
    grossHa: 1.35,
    easting: 489610,
    northing: 267920,
    source: 'Lapsed Planning Permission Audit',
    legacyPlan: 'Wellingborough Plan (Feb 2019)',
    constraints: { flood3b: false, sssi: false, heritage: true, contamination: true, ransom: false },
    photoPath: 'site-photos/nnc-wel-009-midland.webp',
  },
  {
    siteRef: 'NNC-RUS-031',
    name: 'High Street South Depot & Infill Yards (Illustrative)',
    settlement: 'Rushden',
    tier: 'Growth Town',
    typology: 'suburban-infill',
    grossHa: 0.62,
    easting: 495740,
    northing: 266590,
    source: 'Urban Infill / Conversion Sweep',
    legacyPlan: 'East Northants Part 2 (Dec 2023)',
    constraints: { flood3b: false, sssi: false, heritage: false, contamination: false, ransom: false },
    photoPath: 'site-photos/nnc-rus-031-depot.webp',
  },
  {
    siteRef: 'NNC-RAU-007',
    name: 'North Street Undelivered Part 2 Allocation (Illustrative)',
    settlement: 'Raunds',
    tier: 'Market Town',
    typology: 'part2-undelivered',
    grossHa: 2.2,
    easting: 499820,
    northing: 273050,
    source: 'Part 2 Local Plan Review',
    legacyPlan: 'East Northants Part 2 (Dec 2023)',
    constraints: { flood3b: false, sssi: false, heritage: false, contamination: false, ransom: true },
    photoPath: 'site-photos/nnc-rau-007-north-st.webp',
  },
  {
    siteRef: 'NNC-OUN-004',
    name: 'River Nene Edge Former Mill Meadow (Flood Zone 3b Test)',
    settlement: 'Oundle',
    tier: 'Market Town',
    typology: 'part2-undelivered',
    grossHa: 1.4,
    easting: 504210,
    northing: 288040,
    source: 'Part 2 Local Plan Review',
    legacyPlan: 'East Northants Part 2 (Dec 2023)',
    constraints: { flood3b: true, sssi: false, heritage: true, contamination: false, ransom: false },
    photoPath: 'site-photos/nnc-oun-004-mill.webp',
  },
]);

export function grossToNetRatio(grossHa) {
  const ha = Number(grossHa) || 0;
  if (ha <= 0) return 0;
  if (ha < 0.4) return 1.0;
  if (ha < 1.0) return 0.9;
  if (ha <= 2.5) return 0.8;
  return 0.65;
}

export function evaluateSiteCapacity(site, overrideDph = null) {
  const preset = TYPOLOGY_PRESETS[site.typology] || TYPOLOGY_PRESETS['inner-brownfield'];
  const c = site.constraints || {};
  const showstopper = Boolean(c.flood3b || c.sssi);
  const g2n = grossToNetRatio(site.grossHa);
  const netHa = Number((site.grossHa * g2n).toFixed(2));

  let dph = overrideDph !== null ? Number(overrideDph) : preset.defaultDph;
  if (c.heritage) dph = Math.round(dph * 0.85); // Conservation/heritage sensitivity adjustment

  const yieldDwellings = showstopper ? 0 : Math.max(1, Math.round(netHa * dph));
  const sizeBand = site.grossHa < 1.0 ? '< 1 ha (HO6 Small)' : site.grossHa <= 2.5 ? '1–2.5 ha (HO6 Medium)' : '> 2.5 ha (Larger Urban)';

  let phasing;
  let recommendation;
  if (showstopper) {
    phasing = 'Excluded (Flood 3b / SSSI)';
    recommendation = 'Deallocate / Exclude from Housing Supply';
  } else if (c.ransom && c.contamination) {
    phasing = 'Long-term (11–20 yrs)';
    recommendation = 'Retain only with CPO / Brownfield Grant Intervention';
  } else if (c.ransom || c.contamination) {
    phasing = 'Medium-term (6–10 yrs)';
    recommendation = 'Retain Allocation + Remediation / Access Intervention';
  } else {
    phasing = 'Short-term (1–5 yrs)';
    recommendation = 'Allocate / Fast-Track Brownfield Delivery';
  }

  return {
    ...site,
    typologyLabel: preset.label,
    sizeBand,
    grossToNet: g2n,
    netHa,
    appliedDph: dph,
    showstopper,
    yieldDwellings,
    phasing,
    recommendation,
    suitable: !showstopper,
    available: !c.ransom,
    achievable: !showstopper && !(c.ransom && c.contamination),
  };
}

export function exportSitesGeoJsonEPSG27700(evaluatedSites) {
  return {
    type: 'FeatureCollection',
    name: 'North_Northamptonshire_UCS_2027_EPSG27700',
    crs: { type: 'name', properties: { name: 'urn:ogc:def:crs:EPSG::27700' } },
    features: evaluatedSites.map((s) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [s.easting, s.northing] },
      properties: {
        SiteRef: s.siteRef,
        Settlement: s.settlement,
        Tier: s.tier,
        Typology: s.typology,
        GrossHa: s.grossHa,
        NetHa: s.netHa,
        AppliedDph: s.appliedDph,
        YieldDwellings: s.yieldDwellings,
        SizeBand: s.sizeBand,
        Phasing: s.phasing,
        Recommendation: s.recommendation,
      },
    })),
  };
}

export function exportBrownfieldCsv(evaluatedSites) {
  const headers = ['SiteRef', 'SiteName', 'Settlement', 'Tier', 'SizeBand', 'GrossHa', 'NetHa', 'AppliedDph', 'YieldDwellings', 'Phasing', 'Recommendation'];
  const rows = evaluatedSites.map((s) => ({
    SiteRef: s.siteRef,
    SiteName: s.name,
    Settlement: s.settlement,
    Tier: s.tier,
    SizeBand: s.sizeBand,
    GrossHa: s.grossHa.toFixed(2),
    NetHa: s.netHa.toFixed(2),
    AppliedDph: s.appliedDph,
    YieldDwellings: s.yieldDwellings,
    Phasing: s.phasing,
    Recommendation: s.recommendation,
  }));
  return buildSafeCsv(headers, rows);
}

// ---------------------------------------------------------------------------
// 5. GIS Feature / HELAA Import Validator (Bounded DAG + Landowner PII Strip + Path Guard)
// ---------------------------------------------------------------------------
export function validateGisSiteFeature(rawInput) {
  let obj;
  if (typeof rawInput === 'string') {
    try {
      obj = JSON.parse(rawInput);
    } catch {
      return { ok: false, errors: ['Malformed JSON payload'] };
    }
  } else if (rawInput && typeof rawInput === 'object') {
    obj = rawInput;
  } else {
    return { ok: false, errors: ['Unsupported feature payload'] };
  }

  const guard = validateBoundedObject(obj, { maxNodes: 2000, maxDepth: 10 });
  if (!guard.ok) return { ok: false, errors: [guard.reason] };

  const strippedPiiFields = [];
  const clean = Object.create(null);
  for (const [k, v] of Object.entries(obj)) {
    if (LANDOWNER_PII_FIELDS.has(k.toLowerCase())) {
      strippedPiiFields.push(k);
      continue;
    }
    clean[k] = v;
  }

  const errors = [];
  if (!clean.siteRef || typeof clean.siteRef !== 'string') errors.push('Missing mandatory GIS attribute: siteRef');
  if (!clean.settlement || typeof clean.settlement !== 'string') errors.push('Missing mandatory GIS attribute: settlement');
  const ha = Number(clean.grossHa);
  if (!Number.isFinite(ha) || ha <= 0 || ha > 500) errors.push('grossHa must be a positive number (<= 500 ha)');
  const e = Number(clean.easting);
  const n = Number(clean.northing);
  if (!Number.isFinite(e) || e < 460000 || e > 530000 || !Number.isFinite(n) || n < 245000 || n > 315000) {
    errors.push('EPSG:27700 coordinates outside North Northamptonshire bounding box (E 460000–530000, N 245000–315000)');
  }
  if (clean.photoPath && !isSafeGisAssetPath(clean.photoPath)) {
    errors.push(`Blocked unsafe photoPath / GIS attachment path: ${clean.photoPath}`);
  }
  if (errors.length) return { ok: false, errors, strippedPiiFields };

  const noteScrub = scrubLandownerPii(String(clean.notes || ''));
  const evaluated = evaluateSiteCapacity({
    siteRef: clean.siteRef.trim(),
    name: String(clean.name || clean.siteRef).trim(),
    settlement: clean.settlement.trim(),
    tier: String(clean.tier || 'Growth Town'),
    typology: TYPOLOGY_PRESETS[clean.typology] ? clean.typology : 'inner-brownfield',
    grossHa: ha,
    easting: Math.round(e),
    northing: Math.round(n),
    source: String(clean.source || 'Submitted HELAA GIS Feature'),
    legacyPlan: String(clean.legacyPlan || 'North Northamptonshire Local Plan 2024–2045'),
    constraints: clean.constraints && typeof clean.constraints === 'object' ? clean.constraints : {},
    photoPath: clean.photoPath || null,
  });

  return {
    ok: true,
    errors: [],
    strippedPiiFields,
    inlinePiiRedacted: noteScrub.count,
    sanitizedNotes: noteScrub.text,
    evaluated,
  };
}

// ---------------------------------------------------------------------------
// 6. 16-Week Delivery Schedule & RFQ Table F / Table G Pricing Reconciliation
// ---------------------------------------------------------------------------
export const WORK_PACKAGES = Object.freeze([
  { id: 'WP1', task: 'Task 1: Inception, NPPF (Aug 2026) Methodology, HO6 Small/Medium Rules & Windfall Protocol', weeks: 'Wks 1–3 (Feb 2027)', days: 18, feeGBP: 10080 },
  { id: 'WP2', task: 'Task 2: HELAA Constraints Filtering, Brownfield Register Audit & Part 2 Allocation Review', weeks: 'Wks 4–7 (Mar 2027)', days: 24, feeGBP: 13440 },
  { id: 'WP3', task: 'Task 3: Typology Yield & Density Modelling (NPPF L3) & Gross-to-Net GIS Proformas', weeks: 'Wks 8–11 (Apr 2027)', days: 24, feeGBP: 13440 },
  { id: 'WP4', task: 'Task 4: Viability, Deliverability Phasing (1–5 / 6–10 / 11–20 yrs) & Draft Accessible Report', weeks: 'Wks 12–14 (May 2027)', days: 16, feeGBP: 8960 },
  { id: 'WP5', task: 'Final GOV.UK Accessible Report (Word+PDF), Site Appendix DB & EPSG:27700 Shapefiles Handover', weeks: 'Wks 15–16 (1 Jun 2027)', days: 8, feeGBP: 4480 },
  { id: 'WP6', task: 'Ring-Fenced UK Local Field-Photo & RTPI Peer-Review Pass-Through (0% Markup; Rebated if Unused)', weeks: 'Wks 5–13 (Optional Pass-Through)', days: 0, feeGBP: 8000 },
]);

export function reconcileRfqPricing(packages = WORK_PACKAGES) {
  const coreDays = packages.reduce((a, p) => a + p.days, 0);
  const coreFee = packages.filter((p) => p.id !== 'WP6').reduce((a, p) => a + p.feeGBP, 0);
  const passThrough = packages.filter((p) => p.id === 'WP6').reduce((a, p) => a + p.feeGBP, 0);
  const totalExclVat = coreFee + passThrough;
  const headroomGBP = STUDIO_META.budgetCapExclVatGBP - totalExclVat;
  const headroomPct = Number(((headroomGBP / STUDIO_META.budgetCapExclVatGBP) * 100).toFixed(1));
  return {
    coreDays,
    dayRateGBP: 560,
    coreFee,
    passThrough,
    totalExclVat,
    capExclVat: STUDIO_META.budgetCapExclVatGBP,
    headroomGBP,
    headroomPct,
    underCap: totalExclVat <= STUDIO_META.budgetCapExclVatGBP,
  };
}
