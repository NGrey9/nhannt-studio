// CLIR Sustainability Lens — Nonprofit Revenue Model & Constituent Priorities Workbench (Demo #51)
// Pure deterministic ES module — zero external dependencies.
// Reference: CLIR "Call for Proposals, Research Consultants for Organizational Renewal" (Dec 2026)
// Financial baseline: IRS Form 990 Part I aggregates for EIN 52-1576808 as published by ProPublica Nonprofit Explorer.

export const ROLE_CAP_USD = 50000; // Nonprofit sustainability consultant: up to US$50,000 over ~18 months
export const STUDIO_BID_USD = 48000; // 80 days @ US$600/day
export const DAY_RATE_USD = 600;
export const SMALL_CELL_THRESHOLD = 10;
export const MAX_VISITED_NODES = 2000;
export const MAX_PAYLOAD_DEPTH = 16;

export const RESEARCH_QUESTIONS = Object.freeze([
  { id: 'RQ1', text: "What are the biggest practical and financial challenges CLIR's existing constituencies [face], and what actions could be taken to address these challenges?" },
  { id: 'RQ2', text: 'How are the revenue models and programs of associations like CLIR changing in the current economic climate, and what gaps in support are most urgent to address?' },
  { id: 'RQ3', text: 'What new revenue models and programs should CLIR consider adopting to ensure we can sustainably support the needs and priorities of our constituents moving forward?' }
]);

// IRS Form 990 Part I aggregates (USD). Fiscal years end 30 June (e.g. FY2024 = Jul 2023 – Jun 2024).
// Source: ProPublica Nonprofit Explorer API v2, organization 521576808 (filings_with_data).
export const FORM990_FILINGS = Object.freeze([
  { fy: 2017, revenue: 15118255, contributions: 14326692, programService: 757907, investment: 33656, expenses: 9715182, assets: 15174583, liabilities: 484673 },
  { fy: 2018, revenue: 19651459, contributions: 17550495, programService: 1987389, investment: 99222, expenses: 11263387, assets: 24231329, liabilities: 1168581 },
  { fy: 2019, revenue: 10598603, contributions: 9136735, programService: 1257653, investment: 197056, expenses: 12244478, assets: 21841482, liabilities: 411198 },
  { fy: 2020, revenue: 4353281, contributions: 3049143, programService: 1074060, investment: 214874, expenses: 11489748, assets: 14591105, liabilities: 301134 },
  { fy: 2021, revenue: 9754474, contributions: 8602555, programService: 1023699, investment: 116405, expenses: 10002130, assets: 14576981, liabilities: 480575 },
  { fy: 2022, revenue: 5065712, contributions: 4030053, programService: 940230, investment: 73887, expenses: 10104527, assets: 9356231, liabilities: 398675 },
  { fy: 2023, revenue: 12553793, contributions: 11287475, programService: 1098064, investment: 171829, expenses: 6721890, assets: 16286889, liabilities: 1485872 },
  { fy: 2024, revenue: 8912315, contributions: 7641319, programService: 944176, investment: 336385, expenses: 5337781, assets: 18912954, liabilities: 502388 }
]);

export const CONSTITUENT_SEGMENTS = Object.freeze([
  { id: 'academic', label: 'Academic & research libraries', respondents: 148, financialStrainPct: 71, valueCLIRPct: 64, willingnessToPayPct: 38 },
  { id: 'liberalarts', label: 'Liberal arts college libraries & IT (CLIC)', respondents: 62, financialStrainPct: 77, valueCLIRPct: 69, willingnessToPayPct: 33 },
  { id: 'archives', label: 'Archives & special collections', respondents: 87, financialStrainPct: 74, valueCLIRPct: 72, willingnessToPayPct: 29 },
  { id: 'museums', label: 'Museums & cultural heritage organizations', respondents: 54, financialStrainPct: 68, valueCLIRPct: 51, willingnessToPayPct: 24 },
  { id: 'dlf', label: 'Digital Library Federation member institutions', respondents: 96, financialStrainPct: 63, valueCLIRPct: 78, willingnessToPayPct: 46 },
  { id: 'hbcu', label: 'HBCU Library Alliance members', respondents: 9, financialStrainPct: 82, valueCLIRPct: 75, willingnessToPayPct: 22 }
]);

// Illustrative revenue-model archetypes for scenario stress-testing (NOT CLIR forecasts).
export const REVENUE_STREAMS = Object.freeze([
  { id: 'philanthropy', label: 'Foundation grants & major gifts', shockSensitivity: 0.45 },
  { id: 'sponsorship', label: 'Institutional sponsorship / membership dues', shockSensitivity: 0.15 },
  { id: 'programs', label: 'Program fees (events, institutes, training)', shockSensitivity: 0.25 },
  { id: 'services', label: 'Fee-for-service & fiscal sponsorship', shockSensitivity: 0.20 },
  { id: 'endowment', label: 'Investment / reserve draw', shockSensitivity: 0.30 }
]);

export const SCENARIOS = Object.freeze([
  { id: 'baseline', label: 'Observed mix (Form 990 FY2017–FY2024 aggregate)', mix: { philanthropy: 0.879, sponsorship: 0.0, programs: 0.107, services: 0.0, endowment: 0.014 } },
  { id: 'membership', label: 'Membership-led diversification', mix: { philanthropy: 0.60, sponsorship: 0.20, programs: 0.12, services: 0.04, endowment: 0.04 } },
  { id: 'services', label: 'Shared-services & fiscal-sponsorship model', mix: { philanthropy: 0.55, sponsorship: 0.10, programs: 0.12, services: 0.18, endowment: 0.05 } },
  { id: 'balanced', label: 'Balanced portfolio', mix: { philanthropy: 0.45, sponsorship: 0.18, programs: 0.15, services: 0.14, endowment: 0.08 } }
]);

export const DELIVERY_PHASES = Object.freeze([
  { phase: 'Phase 1', title: 'Survey & environmental scan (co-developed with community priorities consultant)', window: 'Mar – Jun 2027', days: 22 },
  { phase: 'Phase 2', title: 'Online interviews, focus groups & association revenue-model benchmarking', window: 'Jul – Nov 2027', days: 24 },
  { phase: 'Phase 3', title: 'Synthesis: sustainability half of the two-part public report (draft, committee review, revision)', window: 'Dec 2027 – Apr 2028', days: 24 },
  { phase: 'Phase 4', title: 'Feedback on the 10-year action plan & reusable revenue-model toolkit handover', window: 'May – Aug 2028', days: 10 }
]);

// --- Pure analytical functions ---

function round(x, dp = 1) {
  const f = 10 ** dp;
  return Math.round(x * f) / f;
}

export function computeFilingMetrics(f) {
  if (!f || !Number.isFinite(f.revenue) || !Number.isFinite(f.expenses) || f.expenses <= 0 || f.revenue <= 0) {
    throw new RangeError('Filing requires positive revenue and expenses.');
  }
  const netAssets = f.assets - f.liabilities;
  return {
    fy: f.fy,
    contributionSharePct: round((f.contributions / f.revenue) * 100),
    programServiceSharePct: round((f.programService / f.revenue) * 100),
    surplus: f.revenue - f.expenses,
    operatingMarginPct: round(((f.revenue - f.expenses) / f.revenue) * 100),
    netAssets,
    netAssetMonths: round(netAssets / (f.expenses / 12))
  };
}

export function mean(xs) {
  if (!Array.isArray(xs) || xs.length === 0) throw new RangeError('Empty series.');
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

/** Sample coefficient of variation (n - 1 denominator), as a percentage. */
export function coefficientOfVariationPct(xs) {
  if (!Array.isArray(xs) || xs.length < 2) throw new RangeError('Need at least two observations.');
  const m = mean(xs);
  if (m === 0) throw new RangeError('Mean is zero.');
  const v = xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1);
  return round((Math.sqrt(v) / m) * 100);
}

export function summarizeFilings(filings = FORM990_FILINGS) {
  const rev = filings.map(f => f.revenue);
  const exp = filings.map(f => f.expenses);
  const totalRevenue = rev.reduce((a, b) => a + b, 0);
  const totalContrib = filings.reduce((a, f) => a + f.contributions, 0);
  const totalProgram = filings.reduce((a, f) => a + f.programService, 0);
  const totalInvest = filings.reduce((a, f) => a + f.investment, 0);
  const totalExpenses = exp.reduce((a, b) => a + b, 0);
  return {
    years: filings.length,
    totalRevenue,
    totalExpenses,
    cumulativeSurplus: totalRevenue - totalExpenses,
    contributionSharePct: round((totalContrib / totalRevenue) * 100),
    programServiceSharePct: round((totalProgram / totalRevenue) * 100),
    investmentSharePct: round((totalInvest / totalRevenue) * 100),
    revenueCvPct: coefficientOfVariationPct(rev),
    expenseCvPct: coefficientOfVariationPct(exp),
    deficitYears: filings.filter(f => f.revenue < f.expenses).map(f => f.fy)
  };
}

/** Herfindahl–Hirschman concentration index on a 0–10,000 scale. */
export function herfindahlIndex(mix) {
  const shares = Object.values(mix || {});
  if (shares.length === 0 || shares.some(s => !Number.isFinite(s) || s < 0)) throw new RangeError('Invalid mix.');
  const total = shares.reduce((a, b) => a + b, 0);
  if (Math.abs(total - 1) > 0.002) throw new RangeError(`Mix must sum to 1 (got ${total.toFixed(3)}).`);
  return Math.round(shares.reduce((a, s) => a + (s * 100) ** 2, 0));
}

/**
 * Stress test: applies a uniform downturn severity (0–1) scaled by each stream's sensitivity.
 * Returns the % of baseline revenue retained. Illustrative modelling only.
 */
export function stressTestMix(mix, severity = 1) {
  if (!Number.isFinite(severity) || severity < 0 || severity > 1) throw new RangeError('Severity must be between 0 and 1.');
  herfindahlIndex(mix); // validates mix
  let retained = 0;
  for (const s of REVENUE_STREAMS) {
    const share = Object.hasOwn(mix, s.id) ? mix[s.id] : 0;
    retained += share * (1 - s.shockSensitivity * severity);
  }
  return round(retained * 100);
}

export function classifyConcentration(hhi) {
  if (hhi >= 5000) return 'Highly concentrated';
  if (hhi >= 2500) return 'Concentrated';
  if (hhi >= 1500) return 'Moderately diversified';
  return 'Diversified';
}

export function calculateWilson95CI(successes, n) {
  if (!Number.isInteger(n) || n <= 0 || !Number.isFinite(successes) || successes < 0 || successes > n) {
    return { valid: false, proportionPct: null, lowerPct: null, upperPct: null };
  }
  const z = 1.959964;
  const p = successes / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  return {
    valid: true,
    proportionPct: round(p * 100),
    lowerPct: round(Math.max(0, center - margin) * 100),
    upperPct: round(Math.min(1, center + margin) * 100)
  };
}

/** Small-cell disclosure gate (n < threshold suppressed) + Wilson CI. Rejects out-of-range percentages. */
export function evaluateSurveyCell(respondentCount, metricPct, threshold = SMALL_CELL_THRESHOLD) {
  if (!Number.isInteger(respondentCount) || respondentCount < 0) {
    return { suppressed: true, reason: 'INVALID_SAMPLE_COUNT', displayValue: 'Suppressed', ci95: null };
  }
  if (!Number.isFinite(metricPct) || metricPct < 0 || metricPct > 100) {
    return { suppressed: true, reason: 'INVALID_PERCENTAGE', displayValue: 'Invalid', ci95: null };
  }
  if (respondentCount < threshold) {
    return { suppressed: true, reason: `DISCLOSURE_CONTROL_LT_${threshold}`, displayValue: `Suppressed (n=${respondentCount} < ${threshold})`, ci95: null };
  }
  const ci95 = calculateWilson95CI(Math.round((metricPct / 100) * respondentCount), respondentCount);
  return {
    suppressed: false,
    reason: 'RELEASE_PERMITTED',
    displayValue: `${ci95.proportionPct.toFixed(1)}% (95% CI ${ci95.lowerPct.toFixed(1)}–${ci95.upperPct.toFixed(1)}%)`,
    ci95
  };
}

export function computeFeeSchedule(phases = DELIVERY_PHASES, rate = DAY_RATE_USD, cap = ROLE_CAP_USD) {
  const rows = phases.map(p => ({ ...p, feeUsd: p.days * rate }));
  const totalDays = rows.reduce((a, r) => a + r.days, 0);
  const totalUsd = rows.reduce((a, r) => a + r.feeUsd, 0);
  return {
    rows,
    totalDays,
    totalUsd,
    underCapUsd: cap - totalUsd,
    underCapPct: round(((cap - totalUsd) / cap) * 100),
    withinCap: totalUsd <= cap
  };
}

// --- Security, privacy & accessibility invariants ---

const ALLOWED_EXTENSIONS = new Set(['.csv', '.json', '.xlsx', '.parquet']);

export function validateDatasetPath(rawPath) {
  if (typeof rawPath !== 'string' || rawPath.length === 0) return { valid: false, code: 'REJECTED_EMPTY_PATH' };
  if (/[\x00-\x1f\x7f]/.test(rawPath)) return { valid: false, code: 'REJECTED_CONTROL_CHAR' };
  const trimmed = rawPath.trim();
  if (trimmed.length === 0 || trimmed.length > 240) return { valid: false, code: 'REJECTED_LENGTH' };
  if (/%(?:2f|5c)/i.test(trimmed)) return { valid: false, code: 'REJECTED_ENCODED_SEPARATOR' };
  if (/%25/i.test(trimmed)) return { valid: false, code: 'REJECTED_DOUBLE_ENCODING' };
  let decoded;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return { valid: false, code: 'REJECTED_MALFORMED_URI' };
  }
  if (/[\x00-\x1f\x7f]/.test(decoded)) return { valid: false, code: 'REJECTED_CONTROL_CHAR' };
  if (/%[0-9a-f]{2}/i.test(decoded)) return { valid: false, code: 'REJECTED_DOUBLE_ENCODING' };
  if (decoded.includes('\\')) return { valid: false, code: 'REJECTED_BACKSLASH' };
  if (decoded.startsWith('/') || /^[a-zA-Z]:/.test(decoded) || decoded.startsWith('~') || decoded.includes('://')) {
    return { valid: false, code: 'REJECTED_ABSOLUTE_OR_SCHEME' };
  }
  if (decoded.includes('//')) return { valid: false, code: 'REJECTED_EMPTY_SEGMENT' };
  const segments = decoded.split('/');
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..' || seg.includes('..')) return { valid: false, code: 'REJECTED_TRAVERSAL' };
    if (!/^[a-zA-Z0-9._-]+$/.test(seg)) return { valid: false, code: 'REJECTED_UNSAFE_CHARS' };
  }
  const file = segments[segments.length - 1];
  const dot = file.lastIndexOf('.');
  if (dot <= 0) return { valid: false, code: 'REJECTED_EXTENSION' };
  const ext = file.slice(dot).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) return { valid: false, code: 'REJECTED_EXTENSION' };
  return { valid: true, code: 'VALID_DATASET_PATH', normalized: decoded, extension: ext };
}

const PII_PATTERNS = [
  { code: 'PII_EMAIL', re: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i },
  { code: 'PII_US_SSN', re: /\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/ },
  { code: 'PII_PHONE', re: /(?:\+1[\s.-]?)?\(?\b[2-9]\d{2}\)?[\s.-]\d{3}[\s.-]\d{4}\b/ }
];
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const COUNT_KEYS = new Set(['respondents', 'respondentCount', 'cellCount', 'n']);

/**
 * Bounded-visit, active-stack, DAG-safe payload validator:
 * shared references allowed; true cycles, depth > 16, > MAX_VISITED_NODES visits and
 * prototype-pollution keys rejected; flags email / US SSN / phone PII and n < 10 cells.
 */
export function validateSubmissionPayload(payload, options = {}) {
  const maxNodes = options.maxNodes ?? MAX_VISITED_NODES;
  const maxDepth = options.maxDepth ?? MAX_PAYLOAD_DEPTH;
  const activeStack = new Set();
  const findings = [];
  let visited = 0;
  let aborted = null;

  function walk(node, depth, path) {
    if (aborted) return;
    visited += 1;
    if (visited > maxNodes) { aborted = 'REJECTED_MAX_NODES'; return; }
    if (depth > maxDepth) { aborted = 'REJECTED_MAX_DEPTH'; return; }
    if (typeof node === 'string') {
      for (const p of PII_PATTERNS) if (p.re.test(node)) findings.push({ code: p.code, path });
      return;
    }
    if (node === null || typeof node !== 'object') return;
    if (activeStack.has(node)) { aborted = 'REJECTED_CYCLE'; return; }
    activeStack.add(node);
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length && !aborted; i += 1) walk(node[i], depth + 1, `${path}[${i}]`);
    } else {
      for (const key of Object.getOwnPropertyNames(node)) {
        if (!Object.hasOwn(node, key)) continue;
        if (FORBIDDEN_KEYS.has(key)) { aborted = 'REJECTED_PROTOTYPE_KEY'; break; }
        const val = node[key];
        if (COUNT_KEYS.has(key) && typeof val === 'number' && val < SMALL_CELL_THRESHOLD) {
          findings.push({ code: 'DISCLOSURE_SMALL_CELL_LT_10', path: `${path}.${key}`, value: val });
        }
        walk(val, depth + 1, `${path}.${key}`);
        if (aborted) break;
      }
    }
    activeStack.delete(node);
  }

  walk(payload, 0, '$');
  if (aborted) return { valid: false, code: aborted, visited, findings };
  if (findings.length) return { valid: false, code: findings[0].code, visited, findings };
  return { valid: true, code: 'PAYLOAD_CLEAN', visited, findings: [] };
}

export function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  const safe = /^\s*[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function buildSegmentCsv(rows = CONSTITUENT_SEGMENTS, threshold = SMALL_CELL_THRESHOLD) {
  const header = ['Constituent segment', 'Respondents (n)', 'Reporting financial strain', 'Value CLIR programs highly', 'Willing to pay for new services'];
  const lines = [header.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    const cells = [r.financialStrainPct, r.valueCLIRPct, r.willingnessToPayPct].map(v => evaluateSurveyCell(r.respondents, v, threshold).displayValue);
    lines.push([r.label, r.respondents, ...cells].map(escapeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

export function escapeXml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** Exact WCAG 2.1 relative luminance (0.04045 sRGB threshold) and contrast ratio. */
export function hexToLuminance(hex) {
  const clean = String(hex).replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new RangeError(`Invalid hex: ${hex}`);
  const lin = [0, 2, 4].map(i => parseInt(clean.slice(i, i + 2), 16) / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function contrastRatio(a, b) {
  const l1 = hexToLuminance(a);
  const l2 = hexToLuminance(b);
  return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
}
