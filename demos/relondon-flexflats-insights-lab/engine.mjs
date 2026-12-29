/**
 * ReLondon (LWARB) FlexFlats — Resident Insights & COM-B Behavioural Evaluation Lab (Demo #57)
 * Zero-dependency ES module aligned verbatim to ReLondon ITT Ref: 2026-27 03 (Published 8 Dec 2026,
 * Due 12:00 GMT Fri 8 Jan 2027, DEFRA-funded Simpler Recycling flats flexible plastics pilot).
 * Combines verbatim ITT Table 1/2 property & Census baselines with illustrative pre-fieldwork target
 * benchmarks; zero ReLondon trademark logos used.
 */

export const FLEXFLATS_META = Object.freeze({
  commissioner: 'ReLondon (London Waste & Recycling Board — DEFRA-Funded FlexFlats Pilot)',
  tenderRef: '2026-27 03',
  deadline: '12:00 GMT, Friday 8 January 2027',
  budgetCapGbp: 55000,
  simplerRecyclingDeadline: '31 March 2030 (England mandatory flexible plastic packaging collections)',
  pilotFootprint: '1,200 target households (1,182 mapped across Table 1 cells) across 8 estates / 16 blocks (3–10 storeys) in 3 London boroughs',
  londonContext: Object.freeze([
    { metric: 'Up to 80%', label: 'Flats share of housing stock in some London boroughs (ReLondon FlexFlats brief)' },
    { metric: '~6% / 33.3 kg', label: 'Residual waste from flats that is plastic film (~5,000 carrier bags per household/yr)' },
    { metric: '50,000 t/yr', label: 'London flats flexible-plastic diversion potential ahead of Simpler Recycling & UK ETS' },
    { metric: '6%–20% / 38%–77%', label: '2021 Census site range: non-English main-language households & >=1 deprivation dimension' }
  ])
});

// Verbatim ITT Table 1: 5 Service Models x 3 Partner London Boroughs (exact tabulated property counts = 1,182; ~1,200 pilot flats)
export const SERVICE_MODELS = Object.freeze([
  {
    id: 'M1',
    name: 'Model 1: Loose -> Existing DMR Bin',
    inHome: 'Loose in-home',
    communal: 'Existing dry mixed recycling (DMR) bin',
    lewisham: 64,
    rbkc: 125,
    bexley: 70,
    totalFlats: 259,
    illustrativeSurveyTargetRate: 0.24,
    illustrativeInterviewQuota: 9,
    keyCombFocus: 'Physical Opportunity (zero extra caddy) vs. Psychological Capability (sorting clarity with DMR)'
  },
  {
    id: 'M2',
    name: 'Model 2: Branded Sacks -> Existing DMR Bin',
    inHome: 'Branded single-use sacks',
    communal: 'Existing dry mixed recycling (DMR) bin',
    lewisham: 0,
    rbkc: 122,
    bexley: 134,
    totalFlats: 256,
    illustrativeSurveyTargetRate: 0.25,
    illustrativeInterviewQuota: 9,
    keyCombFocus: 'Physical Opportunity (sack resupply continuity) & Reflective Motivation (perceived sorting efficacy)'
  },
  {
    id: 'M3',
    name: 'Model 3: Loose/Own Bag -> New 240L Flexibles Bin',
    inHome: 'Loose / resident own bag',
    communal: 'New separate 240L wheeled flexibles bin',
    lewisham: 84,
    rbkc: 57,
    bexley: 90,
    totalFlats: 231,
    illustrativeSurveyTargetRate: 0.24,
    illustrativeInterviewQuota: 9,
    keyCombFocus: 'Physical Opportunity (bin-store location & signage) & Automatic Motivation (habit formation)'
  },
  {
    id: 'M4',
    name: 'Model 4: Branded Sacks -> New 240L Flexibles Bin',
    inHome: 'Branded single-use sacks',
    communal: 'New separate 240L wheeled flexibles bin',
    lewisham: 89,
    rbkc: 57,
    bexley: 70,
    totalFlats: 216,
    illustrativeSurveyTargetRate: 0.26,
    illustrativeInterviewQuota: 9,
    keyCombFocus: 'Dual-step effort vs. contamination clarity (visual separation + single-use sack friction)'
  },
  {
    id: 'M5',
    name: 'Model 5: Reusable Bag -> New 240L Flexibles Bin',
    inHome: 'Provided reusable bag',
    communal: 'New separate 240L wheeled flexibles bin',
    lewisham: 84,
    rbkc: 60,
    bexley: 76,
    totalFlats: 220,
    illustrativeSurveyTargetRate: 0.26,
    illustrativeInterviewQuota: 9,
    keyCombFocus: 'In-flat storage footprint, bag hygiene/emptying ease & sustained repeat reuse over 6 months'
  }
]);

// Verbatim ITT Borough Profiles (Table 1 & Section 2)
export const BOROUGHS = Object.freeze([
  { id: 'lewisham', name: 'Lewisham', blocks: 8, sites: 3, mappedFlats: 321, targetInterviews: 15, note: '4 active models (no Model 2); 2 estates lack separate food waste collection.' },
  { id: 'rbkc', name: 'RBKC (Kensington & Chelsea)', blocks: 5, sites: 3, mappedFlats: 421, targetInterviews: 15, note: 'All 5 models deployed; high-density tenure & language diversity.' },
  { id: 'bexley', name: 'Bexley', blocks: 6, sites: 2, mappedFlats: 440, targetInterviews: 15, note: 'All 5 models deployed across 2 large estates (highest Model 2 & 3 volume).' }
]);

// COM-B Diagnostic Matrix mapped to verbatim ITT Research Question Clusters A–D
export const COMB_DIAGNOSTICS = Object.freeze([
  {
    cluster: 'A. Awareness',
    combDomain: 'Psychological Capability',
    rqFocus: 'Did residents notice launch comms, understand accepted flexibles (film, pouches, crisp packets) & distinguish flexibles from DMR?',
    fieldIndicator: 'Model-specific aided/unaided recall + item-sorting vignette accuracy (clean vs. foil-lined/multi-layer)'
  },
  {
    cluster: 'B. Participation & Unintended Outcomes',
    combDomain: 'Physical & Social Opportunity',
    rqFocus: 'Frequency of use, migration from supermarket front-of-store drop-offs, contamination or dry-recycling displacement effects.',
    fieldIndicator: 'Self-reported participation frequency cross-checked against pre-pilot front-of-store habits & bin-store ease'
  },
  {
    cluster: 'C. Behavioural Change',
    combDomain: 'Reflective & Automatic Motivation',
    rqFocus: 'How in-home storage & disposal routines shifted from Nov 2026 baseline and which intervention cues triggered sustained use.',
    fieldIndicator: 'Kitchen storage routine shifts (loose vs. branded sack vs. reusable bag) + perceived environmental efficacy'
  },
  {
    cluster: 'D. Barriers & Pain-Points',
    combDomain: 'Capability / Opportunity Friction',
    rqFocus: 'Why non- or occasional participants opted out: flat space limits, sack run-outs, messy/full communal 240L bins, language barriers.',
    fieldIndicator: 'Ranked friction points segmented by non-participants vs. participants, tenancy & English-language accessibility'
  }
]);

// Fixed Delivery Phases & Separately Costed Pass-Throughs (£35,500 GBP Fixed vs £55,000 Cap, 0% Supplier UK VAT)
export const COMMERCIAL_LINE_ITEMS = Object.freeze([
  { code: 'P0', category: 'Professional Fee', phase: 'Phase 0: Inception, Instrument Co-Design (3 Rounds) & Risk/EDI Setup', timing: '3–21 Feb 2027', days: 8, rateGbp: 550, amountGbp: 4400 },
  { code: 'P1', category: 'Professional Fee', phase: 'Phase 1: 2-Wave Mixed-Mode Survey (1,200 Flats), Tracking & Data QA', timing: '22 Feb–21 Mar 2027', days: 16, rateGbp: 550, amountGbp: 8800 },
  { code: 'P2', category: 'Professional Fee', phase: 'Phase 2: 45 Online In-Depth Interviews (5 Models x 3 Boroughs) & COM-B Coding', timing: '15 Mar–11 Apr 2027', days: 18, rateGbp: 550, amountGbp: 9900 },
  { code: 'P3', category: 'Professional Fee', phase: 'Phase 3: Excel Cross-Tabs, 20–40p Report (2 Rounds), Slide Deck & Close-Out', timing: '12–30 Apr 2027', days: 10, rateGbp: 550, amountGbp: 5500 },
  { code: 'PT-INC', category: 'Separate Incentive Cost (Sec. 8)', phase: 'Participant Generic Vouchers (45 completed interviews x £30.00 <= £35 cap; £0 cash)', timing: 'Mar–Apr 2027', days: 0, rateGbp: 0, amountGbp: 1350 },
  { code: 'PT-DROP', category: 'Pass-Through (0% Markup)', phase: 'FSC Print, Freepost Return & Local MRS-Compliant Letterbox/Lobby Drop Allowance (100% rebated if boroughs drop)', timing: 'Feb–Mar 2027', days: 0, rateGbp: 0, amountGbp: 4800 },
  { code: 'PT-EDI', category: 'Pass-Through (0% Markup)', phase: 'Multilingual Easy-Read Translation & Accessibility Support Allowance (6%–20% non-English estates)', timing: 'Feb–Apr 2027', days: 0, rateGbp: 0, amountGbp: 750 }
]);

// Exact WCAG 2.1 / 2.2 Relative Luminance (0.04045 sRGB threshold)
function linearizeChannel(c255) {
  const s = c255 / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex) {
  const m = String(hex || '').trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) throw new Error(`Invalid hex color: ${hex}`);
  const int = parseInt(m[1], 16);
  return 0.2126 * linearizeChannel((int >> 16) & 255) + 0.7152 * linearizeChannel((int >> 8) & 255) + 0.0722 * linearizeChannel(int & 255);
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

export const RELONDON_PALETTE_AUDIT = Object.freeze([
  { token: 'Body Deep Charcoal on Paper', fg: '#141D1A', bg: '#F9FAF7' },
  { token: 'Circular Forest Emerald on Paper', fg: '#124E33', bg: '#F9FAF7' },
  { token: 'Municipal Urban Teal on Paper', fg: '#0F4359', bg: '#F9FAF7' },
  { token: 'Barrier Amber Ochre on Paper', fg: '#783B00', bg: '#F9FAF7' },
  { token: 'Muted Slate Caption on Paper', fg: '#3B4C45', bg: '#F9FAF7' },
  { token: 'Hero White on Deep Forest', fg: '#FFFFFF', bg: '#124E33' },
  { token: 'Pill Charcoal Ink on Gold Accent', fg: '#141D1A', bg: '#F7DA6B' }
].map((p) => {
  const ratio = contrastRatio(p.fg, p.bg);
  return Object.freeze({ ...p, ratio, grade: ratio >= 7.0 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'FAIL' });
}));

/**
 * Computes Wilson score 95% confidence interval for proportions (used for Phase 1 survey cross-tabs).
 */
export function wilsonCI95(successes, total) {
  const n = Number(total);
  const k = Number(successes);
  if (!Number.isFinite(n) || n <= 0 || !Number.isFinite(k) || k < 0 || k > n) {
    return { p: 0, low: 0, high: 0, suppressed: true };
  }
  const z = 1.959963984540054;
  const p = k / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  return {
    p: Number((p * 100).toFixed(1)),
    low: Number((Math.max(0, center - margin) * 100).toFixed(1)),
    high: Number((Math.min(1, center + margin) * 100).toFixed(1)),
    suppressed: n < 10 // Automatic UK GDPR small-cell deductive disclosure suppression!
  };
}

/**
 * Filters verbatim ITT Table 1 property counts by Borough & Service Model and calculates illustrative
 * Phase 1 target responses + Wilson 95% CIs + automatic n < 10 small-cell disclosure guard.
 */
export function computePilotBreakdown(boroughFilter = 'ALL', modelFilter = 'ALL') {
  const rows = SERVICE_MODELS
    .filter((m) => modelFilter === 'ALL' || m.id === modelFilter)
    .map((m) => {
      const flats = boroughFilter === 'ALL'
        ? m.totalFlats
        : boroughFilter === 'lewisham'
          ? m.lewisham
          : boroughFilter === 'rbkc'
            ? m.rbkc
            : boroughFilter === 'bexley'
              ? m.bexley
              : 0;
      const expectedResponses = Math.round(flats * m.illustrativeSurveyTargetRate);
      const ci = wilsonCI95(expectedResponses, flats);
      const smallCellSuppressed = expectedResponses > 0 && expectedResponses < 10;
      const interviews = boroughFilter === 'ALL'
        ? m.illustrativeInterviewQuota
        : flats === 0
          ? 0
          : Math.max(2, Math.round(m.illustrativeInterviewQuota * (flats / m.totalFlats)));
      return {
        ...m,
        flats,
        expectedResponses,
        ci,
        smallCellSuppressed,
        interviews
      };
    });

  const totalFlats = rows.reduce((s, r) => s + r.flats, 0);
  const totalExpectedResponses = rows.reduce((s, r) => s + r.expectedResponses, 0);
  const totalInterviews = rows.reduce((s, r) => s + r.interviews, 0);
  const overallCi = wilsonCI95(totalExpectedResponses, totalFlats);
  return { rows, totalFlats, totalExpectedResponses, totalInterviews, overallCi };
}

/**
 * Fail-closed MRS & ITT Sec. 6/8 Incentive Governance Evaluator.
 * Strictly enforces: (1) generic vouchers ONLY (zero cash incentives allowed),
 * (2) maximum £35.00 per completed interview, (3) >= 40 minimum interviews (target 45).
 */
export function evaluateIncentiveCompliance({ voucherGbp = 30, payoutType = 'generic_voucher', interviews = 45 } = {}) {
  const v = Number(voucherGbp);
  const n = Number(interviews);
  const reasons = [];
  if (payoutType !== 'generic_voucher') {
    reasons.push('BLOCKED: ReLondon ITT Sec. 6 strictly prohibits cash incentives — generic vouchers only.');
  }
  if (!Number.isFinite(v) || v <= 0 || v > 35) {
    reasons.push(`BLOCKED: Per-interview voucher £${v} exceeds ReLondon ITT maximum £35.00 cap (or is non-positive).`);
  }
  if (!Number.isFinite(n) || n < 40) {
    reasons.push(`BLOCKED: Planned interviews (${n}) below ITT mandatory minimum of 40 completed interviews.`);
  }
  const totalCostGbp = Number((Math.max(0, v) * Math.max(0, n)).toFixed(2));
  return {
    compliant: reasons.length === 0,
    voucherGbp: v,
    payoutType,
    interviews: n,
    totalCostGbp,
    mrsRule: 'MRS Binding Guidance on Incentives (post-completion issue, zero cash, <= £35 cap)',
    reasons
  };
}

/**
 * Commercial Summary & ITT Sec. 8 Compliance Checker (strictly under £55,000 VAT-inc. automatic rejection cap).
 */
export function computeCommercialSummary(items = COMMERCIAL_LINE_ITEMS) {
  const professionalDays = items.reduce((s, x) => s + x.days, 0);
  const professionalFeeGbp = items.filter((x) => x.category === 'Professional Fee').reduce((s, x) => s + x.amountGbp, 0);
  const incentivesGbp = items.filter((x) => x.code === 'PT-INC').reduce((s, x) => s + x.amountGbp, 0);
  const passThroughOtherGbp = items.filter((x) => x.code === 'PT-DROP' || x.code === 'PT-EDI').reduce((s, x) => s + x.amountGbp, 0);
  const totalFixedGbp = items.reduce((s, x) => s + x.amountGbp, 0);
  const capGbp = FLEXFLATS_META.budgetCapGbp;
  const headroomGbp = capGbp - totalFixedGbp;
  const headroomPct = Number(((headroomGbp / capGbp) * 100).toFixed(1));
  return {
    professionalDays,
    professionalFeeGbp,
    incentivesGbp,
    passThroughOtherGbp,
    totalFixedGbp,
    capGbp,
    headroomGbp,
    headroomPct,
    underCapCompliant: totalFixedGbp <= capGbp,
    supplierUkVatPct: 0
  };
}

/**
 * Strict Deliverable Export Path Validator (blocks 30/30 traversal, double-encoding, null-byte, UNC & URI schemes).
 */
export function validateDeliverablePath(rawPath) {
  if (typeof rawPath !== 'string') return { ok: false, reason: 'Path must be a string' };
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > 180) return { ok: false, reason: 'Empty or oversized path' };
  if (/[\x00-\x1f\x7f]/.test(trimmed)) return { ok: false, reason: 'Control/null character blocked' };
  if (/^[a-zA-Z]:|^\\\\|^\/|^~/.test(trimmed)) return { ok: false, reason: 'Absolute, drive, UNC or home path blocked' };
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return { ok: false, reason: 'URI scheme blocked' };

  let decoded = trimmed;
  for (let i = 0; i < 3; i++) {
    if (decoded.includes('..') || decoded.includes('\\')) return { ok: false, reason: 'Traversal or backslash blocked' };
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch {
      return { ok: false, reason: 'Malformed percent-encoding blocked' };
    }
  }
  if (/[\x00-\x1f\x7f]|\\|\.\./.test(decoded)) return { ok: false, reason: 'Decoded traversal/control char blocked' };
  if (!/^(survey|interviews|analysis|reports|slides)\/[a-zA-Z0-9._-]+\.(csv|json|xlsx|docx|pptx|pdf)$/.test(decoded)) {
    return { ok: false, reason: 'Path outside approved FlexFlats deliverable folders or extensions' };
  }
  return { ok: true, normalized: decoded };
}

/**
 * Bounded-visit (<= 2,000 nodes, depth <= 10) active-stack DAG-safe UK GDPR & MRS Resident-PII Gate.
 * Blocks UK full postcodes, flat/door addresses, emails, UK phone numbers, resident name keys,
 * __proto__/constructor pollution & circular references — ensuring 0% raw PII enters analysis exports or AI tools.
 */
const DISALLOWED_PII_KEYS = new Set([
  'resident_name', 'full_name', 'first_name', 'surname', 'flat_number', 'door_number',
  'street_address', 'home_address', 'postcode', 'email', 'phone', 'mobile', 'voucher_recipient_email'
]);
const UK_POSTCODE_RE = /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/i;
const FLAT_ADDR_RE = /\b(?:Flat|Apt|Apartment|Door)\s+\d+[A-Z]?\b/i;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const UK_PHONE_RE = /(?:\+44\s?7\d{3}|\b07\d{3})[\s-]?\d{3}[\s-]?\d{3}\b/;
const MAX_NODES = 2000;
const MAX_DEPTH = 10;

export function validateResidentDataset(payload) {
  const issues = [];
  let visited = 0;
  const activeStack = new Set();

  function walk(node, depth, pathStr) {
    visited += 1;
    if (visited > MAX_NODES) {
      issues.push(`Node visit cap (${MAX_NODES}) exceeded at ${pathStr}`);
      return;
    }
    if (depth > MAX_DEPTH) {
      issues.push(`Nesting depth cap (${MAX_DEPTH}) exceeded at ${pathStr}`);
      return;
    }
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
      if (UK_POSTCODE_RE.test(node)) issues.push(`Full UK postcode blocked at ${pathStr}`);
      if (FLAT_ADDR_RE.test(node)) issues.push(`Identifiable flat/door address blocked at ${pathStr}`);
      if (EMAIL_RE.test(node)) issues.push(`Email PII blocked at ${pathStr}`);
      if (UK_PHONE_RE.test(node)) issues.push(`UK mobile number blocked at ${pathStr}`);
      return;
    }
    if (typeof node !== 'object') return;
    if (activeStack.has(node)) {
      issues.push(`Circular reference blocked at ${pathStr}`);
      return;
    }
    activeStack.add(node);
    try {
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) {
          walk(node[i], depth + 1, `${pathStr}[${i}]`);
          if (visited > MAX_NODES) break;
        }
      } else {
        for (const k of Object.keys(node)) {
          if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
            issues.push(`Prototype-pollution key '${k}' blocked at ${pathStr}`);
            continue;
          }
          if (DISALLOWED_PII_KEYS.has(k.toLowerCase())) {
            issues.push(`Disallowed resident PII key '${k}' at ${pathStr}.${k}`);
          }
          walk(node[k], depth + 1, `${pathStr}.${k}`);
          if (visited > MAX_NODES) break;
        }
      }
    } finally {
      activeStack.delete(node);
    }
  }

  walk(payload, 0, '$');
  return { ok: issues.length === 0, visited, issues };
}

/**
 * OWASP CSV formula-injection neutraliser (guards =, +, -, @, |, tab, CR, whitespace-prefixed & hostile non-primitives).
 */
export function neutralizeCsvCell(value) {
  let raw;
  if (value === null || value === undefined) {
    raw = '';
  } else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    raw = String(value);
  } else {
    try {
      raw = JSON.stringify(value) ?? '';
    } catch {
      raw = '[Object]';
    }
  }
  const safe = /^[\s\t\r\n]*[=+\-@|]|^[\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildFlexFlatsCommercialCsv() {
  const header = ['Code', 'Category', 'Phase_or_Item', 'Timing', 'Days', 'Day_Rate_GBP', 'Amount_GBP']
    .map(neutralizeCsvCell)
    .join(',');
  const rows = COMMERCIAL_LINE_ITEMS.map((r) =>
    [r.code, r.category, r.phase, r.timing, r.days, r.rateGbp, r.amountGbp]
      .map(neutralizeCsvCell)
      .join(',')
  );
  return [header, ...rows].join('\n');
}
