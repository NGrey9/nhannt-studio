// The Money Charity — Monitoring, Evaluation & Learning (MEL) Partner Workbench
// Zero-dependency pure ESM | Object.hasOwn safe | Active-stack DAG-safe cycle + depth-guarded recursive UK GDPR PII validator | WCAG 2.1 (0.04045)
// HONEST DISCLOSURE: 2025 baseline figures (39,717 attendances, 7,589 surveys, 1,892 hours, Likert before/after scores)
// are cited verbatim from The Money Charity's published 2025 Impact Report & 17 Dec 2026 ITT FAQs.
// 2025–2028 scale-up projections and HITL processing time models are transparent planning estimates pending onboarding.

export const CALIBRATION_NOTICE =
  'Empirical Baseline + Transparent Projections — 2025 reach (39,717 attendances, 7,589 surveys) and before/after scores are verbatim from The Money Charity 2025 Impact Report & 17 Dec 2026 ITT FAQs; 2027–2028 scale-up and HITL automation time models are transparent scoping estimates.';

// Verbatim 2025 Impact Report Quarterly & Programme Baseline (Pages 2, 5, 6–28)
export const VERBATIM_2025_QUARTERLY = Object.freeze([
  { strand: 'Young People', q1: 1878, q2: 1697, q3: 729, q4: 2138, surveys: 6442, attendances: 35146, samplePct: 18.3 },
  { strand: 'Workplace', q1: 196, q2: 95, q3: 24, q4: 98, surveys: 413, attendances: 2270, samplePct: 18.2 },
  { strand: 'Community & Refugee', q1: 199, q2: 158, q3: 144, q4: 233, surveys: 734, attendances: 2301, samplePct: 31.9 }
]);

export const VERBATIM_2025_STRANDS = Object.freeze([
  {
    id: 'secondary',
    name: 'Secondary Schools & Colleges',
    attendees2025: 27052,
    beforeManage: 3.10,
    afterManage: 3.84,
    beforeTalk: 2.77,
    afterTalk: 3.12,
    recommendPct: 84,
    rating5: 4.0,
    nSample: 4786,
    note: 'Verbatim 2025 Impact Report pp. 6–9, 30'
  },
  {
    id: 'primary',
    name: 'Primary Schools',
    attendees2025: 5256,
    beforeManage: 3.70,
    afterManage: 4.40,
    beforeTalk: 2.50,
    afterTalk: 3.30,
    recommendPct: 94,
    rating5: 4.4,
    nSample: 1656,
    note: 'Verbatim 2025 Impact Report p. 11 (budgeting 3.4→4.5, wants/needs 97%)'
  },
  {
    id: 'community',
    name: 'Adult Community Groups',
    attendees2025: 1560,
    beforeManage: 3.46,
    afterManage: 4.19,
    beforeTalk: 2.94,
    afterTalk: 3.92,
    recommendPct: 90,
    rating5: 4.7,
    nSample: 486,
    note: 'Verbatim 2025 Impact Report pp. 17–19 (plan future 36%→84%, 83% less worried)'
  },
  {
    id: 'workplace',
    name: 'Adults in the Workplace',
    attendees2025: 2270,
    beforeManage: 3.29,
    afterManage: 3.91,
    beforeTalk: 2.82,
    afterTalk: 3.54,
    recommendPct: 95,
    rating5: 4.6,
    nSample: 413,
    note: 'Verbatim 2025 Impact Report pp. 20–23 (Q3 dip n=24 flagged for CI guard)'
  },
  {
    id: 'refugee',
    name: 'Refugee & Asylum Seekers',
    attendees2025: 741,
    beforeManage: 3.09,
    afterManage: 4.39,
    beforeTalk: 2.70,
    afterTalk: 4.13,
    recommendPct: 90,
    rating5: 4.7,
    nSample: 248,
    note: 'Verbatim 2025 Impact Report pp. 24–26 (support awareness +56%, 95% action)'
  },
  {
    id: 'teachers',
    name: 'Teachers & Bookers (CYP Group)',
    attendees2025: 251,
    beforeManage: 2.60,
    afterManage: 3.90,
    beforeTalk: 2.90,
    afterTalk: 4.10,
    recommendPct: 93,
    rating5: 4.5,
    nSample: 251,
    note: 'Verbatim 2025 Impact Report pp. 12–14 (group ability 2.6→3.9, confidence 2.4→3.9)'
  }
]);

export const STRAND_MAP = Object.freeze(Object.fromEntries(VERBATIM_2025_STRANDS.map((s) => [s.id, s])));

// All 4 Named Flagship Partnerships (FAQ Q5) + Core Strategy 2025–2028 Streams
export const FLAGSHIP_PROGRAMMES = Object.freeze([
  {
    id: 'P01',
    name: 'Financial Wellbeing Fellowship',
    funder: 'Capital Group',
    format: 'Multi-Year Sector Capacity Building',
    level: 'Organisational + Beneficiary Ripple',
    tocOutcome: 'Charity partners embed sustainable financial wellbeing services across UK communities',
    method: 'Baseline/6m/12m organisational maturity rubric + cohort interviews + reach ripple tracker',
    tierInclusion: 'Tier 2 & Tier 3'
  },
  {
    id: 'P02',
    name: 'Financial Education Teacher Fellowship',
    funder: 'Aberdeen Group Charitable Trust',
    format: 'Sustained Teacher Cohort & Curriculum',
    level: 'Educator + Whole-School Ripple',
    tocOutcome: 'Teachers gain lasting confidence delivering Financial Education across all 4 Key Stages',
    method: 'Pre/post teacher efficacy scale + 1-term classroom adoption pulse + curriculum case studies',
    tierInclusion: 'Tier 2 & Tier 3'
  },
  {
    id: 'P03',
    name: 'Workplace Financial Wellbeing & Later Life',
    funder: 'Legal & General + Living Wage Foundation',
    format: 'Sustained Employer / Worker Partnership',
    level: 'Individual Employee + HR Ecosystem',
    tocOutcome: 'Lower-paid workers build saving, pension & later-life planning habits',
    method: 'Retrospective Then-Now scale + 90-day opt-in SMS/email behaviour pulse + funder dashboard',
    tierInclusion: 'Tier 2 & Tier 3'
  },
  {
    id: 'P04',
    name: 'Primary School Financial Education',
    funder: "St. James's Place",
    format: 'Age-Appropriate Interactive Challenges',
    level: 'Primary Pupil + Teacher/Parent',
    tocOutcome: 'Early understanding of wants vs. needs, budgeting & smart spending choices (97% post-rate)',
    method: 'Simplified visual paper/OMR cards + teacher feedback pairing + zero pupil PII collection',
    tierInclusion: 'Core + Tier 2/3'
  },
  {
    id: 'P05',
    name: 'Young People Scale-Up (→ 3,000 hrs/yr)',
    funder: 'Core & Trusts (193 Schools in 2025)',
    format: 'One-Off & Series Workshops (89% F2F)',
    level: 'Individual Pupil + School Booker',
    tocOutcome: 'Double Young People workshop hours while sustaining 92% post-session money management clarity',
    method: 'QR-anchored paper OMR + digital QR forms reconciled to CRM attendance with 95% HITL gate',
    tierInclusion: 'All Tiers (Core)'
  },
  {
    id: 'P06',
    name: 'Adult Community & Refugee Scale (→ 1,000 hrs/yr)',
    funder: 'Core, Local Councils & Charity Partners',
    format: 'Community, Refugee & SEND Activity',
    level: 'Individual Adult + Community Host',
    tocOutcome: 'Triple Adult Community hours; sustain +42% to +56% knowledge & signposting gains for vulnerable adults',
    method: 'Accessible plain-English / Easy-Read paper & QR cards + anonymised qualitative thematic coding',
    tierInclusion: 'All Tiers (Core)'
  }
]);

// Exact ITT Sec. 7 Three Budget Scenarios (ALL INCLUSIVE OF VAT & EXPENSES; 2-Year Partnership)
export const PRINCIPAL_DAY_RATE_GBP = 600;

export const TMC_BUDGET_TIERS = Object.freeze({
  tier1_core: {
    id: 'tier1_core',
    name: 'Tier 1: Core Partnership (£25k/yr Cap)',
    ittCapAnnualGbp: 25000,
    annualFeeGbp: 24000,
    twoYearFeeGbp: 48000,
    annualDays: 40,
    yr1Days: 42,
    yr2Days: 38,
    summary: 'Essential quarterly monitoring, HITL paper/digital QA pipeline, CRM reconciliation, Annual Impact Report & MEL methodology advice.',
    breakdown: [
      { area: 'Monitoring, Hybrid Paper/Digital QA & CRM Sync', days: 16, costGbp: 9600 },
      { area: 'Annual Impact Report & Quarterly Packs', days: 14, costGbp: 8400 },
      { area: 'Evaluation Methods, ToC & Survey Simplification', days: 6, costGbp: 3600 },
      { area: 'Organisational Learning & Operations Check-Ins', days: 4, costGbp: 2400 }
    ]
  },
  tier2_recommended: {
    id: 'tier2_recommended',
    name: 'Tier 2: Core + Strategic Learning (£35k/yr Cap — Recommended)',
    ittCapAnnualGbp: 35000,
    annualFeeGbp: 33600,
    twoYearFeeGbp: 67200,
    annualDays: 56,
    yr1Days: 60,
    yr2Days: 52,
    summary: 'Everything in Core PLUS qualitative thematic storytelling, 2 flagship partnership evaluation frameworks (e.g. L&G / Fellowships), quarterly cross-team learning & 2 Board/SMT briefings.',
    breakdown: [
      { area: 'Monitoring, Hybrid Paper/Digital QA & CRM Sync', days: 18, costGbp: 10800 },
      { area: 'Annual Impact Report, Qualitative Themes & Funder Cuts', days: 16, costGbp: 9600 },
      { area: 'Evaluation Strategy, Light-Touch Baselining & 90d Pulse', days: 8, costGbp: 4800 },
      { area: 'Quarterly Team Learning & Board/SMT Engagement', days: 6, costGbp: 3600 },
      { area: 'Tailored Evaluation for 2 Flagship Programmes', days: 8, costGbp: 4800 }
    ]
  },
  tier3_expanded: {
    id: 'tier3_expanded',
    name: 'Tier 3: Expanded Partnership (~£45k/yr Cap)',
    ittCapAnnualGbp: 45000,
    annualFeeGbp: 43200,
    twoYearFeeGbp: 86400,
    annualDays: 72,
    yr1Days: 76,
    yr2Days: 68,
    summary: 'Comprehensive 2-year MEL partnership covering all 4 flagship partnerships (Capital Group, Aberdeen, L&G/LWF, SJP), deep qualitative interviews/focus groups & bespoke funder evidence packs.',
    breakdown: [
      { area: 'Monitoring, Hybrid Paper/Digital QA & Live Dashboard', days: 20, costGbp: 12000 },
      { area: 'Annual Impact Report, Funder Packs & Qualitative Deep-Dive', days: 18, costGbp: 10800 },
      { area: 'Evaluation Strategy, Organisational Ripple & Longitudinal Study', days: 10, costGbp: 6000 },
      { area: 'Facilitated Learning Workshops, Consultants & Board/SMT', days: 10, costGbp: 6000 },
      { area: 'Tailored Frameworks Across All 4 Flagship Partnerships', days: 14, costGbp: 8400 }
    ]
  }
});

// Exact WCAG 2.1 (0.04045 sRGB threshold) Contrast Calculator
export function parseHexColor(hex) {
  if (typeof hex !== 'string') throw new TypeError('Hex must be string');
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new RangeError(`Invalid hex: ${hex}`);
  return [parseInt(clean.slice(0, 2), 16), parseInt(clean.slice(2, 4), 16), parseInt(clean.slice(4, 6), 16)];
}

export function relativeLuminance(hex) {
  const [r, g, b] = parseHexColor(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function computeContrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
}

export const TMC_PALETTE_TOKENS = Object.freeze([
  { token: 'TMC Deep Midnight Navy', fg: '#1B2759', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'TMC Royal Navy Brand Primary', fg: '#2E4087', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'TMC Calibrated Cobalt (from #1F54FF 5.57:1)', fg: '#1642D6', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'TMC Acid Lime on Midnight Navy', fg: '#CEF529', bg: '#1B2759', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'TMC Calibrated Crimson (from #ED174B 4.35:1)', fg: '#BA0F3A', bg: '#FFFFFF', minLevel: 'AA', minRatio: 4.5 },
  { token: 'TMC Calibrated Forest Teal (from #36C4AE 2.17:1)', fg: '#0B6B5E', bg: '#FFFFFF', minLevel: 'AA', minRatio: 4.5 },
  { token: 'TMC Calibrated Violet (from #6F52FF 4.85:1)', fg: '#5133CC', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Body Ink on TMC Warm Sand Tint', fg: '#161D2E', bg: '#F8F5F3', minLevel: 'AAA', minRatio: 7.0 }
]);

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// Wilson 95% Score Confidence Interval for Sample Proportions (prevents small-n over-interpretation like Q3 Workplace n=24!)
export function computeWilsonCi95(proportionPct, sampleN) {
  const n = Math.max(0, Math.round(Number(sampleN) || 0));
  if (n === 0) return { lowerPct: 0, upperPct: 0, marginPp: 0, lowSampleFlag: true };
  const p = clamp(Number(proportionPct) || 0, 0, 100) / 100;
  const z = 1.96;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  const lowerPct = Math.round(clamp(center - half, 0, 1) * 1000) / 10;
  const upperPct = Math.round(clamp(center + half, 0, 1) * 1000) / 10;
  const marginPp = Math.round(((upperPct - lowerPct) / 2) * 10) / 10;
  return { lowerPct, upperPct, marginPp, lowSampleFlag: n < 50 };
}

// --- Core 2025–2028 Scale-Up & Hybrid Paper/Digital HITL Pipeline Engine ---

export function evaluateMelOperations({
  ypTargetHours = 3000,
  communityTargetHours = 1000,
  digitalSharePct = 60,
  captureRatePct = 22,
  hitlThresholdPct = 95,
  enableHybridAutomation = true
} = {}) {
  const ypHrs = clamp(Number(ypTargetHours) || 3000, 1400, 4000);
  const commHrs = clamp(Number(communityTargetHours) || 1000, 300, 1600);
  const workplaceHrs = 320; // Consolidate Adults in the Workplace baseline
  const totalHrs = ypHrs + commHrs + workplaceHrs;

  const digPct = clamp(Number(digitalSharePct) || 60, 20, 95);
  const paperPct = 100 - digPct;
  const capPct = clamp(Number(captureRatePct) || 22, 10, 45);
  const hitlPct = clamp(Number(hitlThresholdPct) || 95, 85, 99);

  // Calibrated to verbatim 2025 ratio (39,717 attendances / 1,892 hrs ≈ 21.0 attendances/hr; YP higher density, Adult lower)
  const projectedAttendances = Math.round(ypHrs * 22.8 + commHrs * 8.2 + workplaceHrs * 11.5);
  const totalSurveys = Math.round(projectedAttendances * (capPct / 100));
  const digitalSurveys = Math.round(totalSurveys * (digPct / 100));
  const paperSurveys = totalSurveys - digitalSurveys;

  // Baseline manual Excel workflow (FAQ Q2: 60% time on manual entry/cleaning, 40% reporting)
  // Manual minutes per survey: paper ~2.4 min, digital clean ~0.45 min
  const legacyHoursPerYear = Math.round((paperSurveys * 2.4 + digitalSurveys * 0.45) / 60);

  // Confidence-Gated Hybrid HITL Workflow:
  // Higher threshold routes more edge-case paper forms to human review -> higher QA accuracy & slightly more HITL mins
  const hitlReviewShare = clamp(0.08 + ((hitlPct - 85) / 14) * 0.14, 0.08, 0.25);
  const paperRoutedToHitl = Math.round(paperSurveys * hitlReviewShare);
  const paperAutoVerified = paperSurveys - paperRoutedToHitl;

  const hybridHoursPerYear = enableHybridAutomation
    ? Math.max(18, Math.round((paperAutoVerified * 0.25 + paperRoutedToHitl * 1.6 + digitalSurveys * 0.12) / 60))
    : legacyHoursPerYear;

  const hoursSavedPerYear = Math.max(0, legacyHoursPerYear - hybridHoursPerYear);
  const manualProcessingTimeSharePct = enableHybridAutomation
    ? Math.round(clamp(60 * (hybridHoursPerYear / Math.max(1, legacyHoursPerYear)), 14, 60) * 10) / 10
    : 60.0;
  const strategicLearningTimeSharePct = Math.round((100 - manualProcessingTimeSharePct) * 10) / 10;

  // Accuracy estimate rises monotonically with HITL confidence threshold when hybrid gate active
  const verifiedDataAccuracyPct = enableHybridAutomation
    ? Math.round((97.2 + ((hitlPct - 85) / 14) * 2.5) * 10) / 10
    : 94.5;

  return {
    calibrationNotice: CALIBRATION_NOTICE,
    baseline2025: { attendances: 39717, surveys: 7589, hours: 1892, samplePct: 19.1, manualSharePct: 60 },
    projectedHours: totalHrs,
    projectedAttendances,
    totalSurveys,
    digitalSurveys,
    paperSurveys,
    paperAutoVerified,
    paperRoutedToHitl,
    hitlReviewSharePct: Math.round(hitlReviewShare * 1000) / 10,
    legacyHoursPerYear,
    hybridHoursPerYear,
    hoursSavedPerYear,
    manualProcessingTimeSharePct,
    strategicLearningTimeSharePct,
    verifiedDataAccuracyPct
  };
}

// --- Hardened MEL Dataset Path Guard (Pass-1 REJECTED_DOUBLE_ENCODING) ---

export function validateMelDatasetPath(rawInput) {
  if (typeof rawInput !== 'string') {
    return { allowed: false, code: 'REJECTED_EMPTY', normalized: null, reason: 'Path must be a non-empty string.' };
  }
  if (/[\x00-\x1f\x7f]/.test(rawInput)) {
    return { allowed: false, code: 'REJECTED_CONTROL_CHARS', normalized: null, reason: 'Control characters / CRLF / null bytes prohibited.' };
  }
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { allowed: false, code: 'REJECTED_EMPTY', normalized: null, reason: 'Path must be a non-empty string.' };
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return { allowed: false, code: 'REJECTED_SCHEME_OR_UNC', normalized: null, reason: 'External URI schemes, protocol-relative URLs, and backslashes blocked.' };
  }
  let decoded;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return { allowed: false, code: 'REJECTED_MALFORMED_ENCODING', normalized: null, reason: 'Malformed percent-encoding rejected.' };
  }
  if (/%[0-9a-f]{2}/i.test(decoded)) {
    return { allowed: false, code: 'REJECTED_DOUBLE_ENCODING', normalized: null, reason: 'Nested / double percent-encoding blocked on pass 1.' };
  }
  if (decoded.includes('..') || decoded.startsWith('//') || decoded.includes('\\') || /^[a-z][a-z0-9+.-]*:/i.test(decoded)) {
    return { allowed: false, code: 'REJECTED_TRAVERSAL', normalized: null, reason: 'Directory traversal or decoded scheme blocked.' };
  }
  if (!/^\/?tmc_uk_vault\/(surveys|crm|impact_reports|qualitative)\/[a-z0-9_-]+\.(json|csv|xlsx)$/i.test(decoded)) {
    return { allowed: false, code: 'REJECTED_ALLOWLIST', normalized: null, reason: 'Must reside under tmc_uk_vault/{surveys,crm,impact_reports,qualitative}/ with .json/.csv/.xlsx extension.' };
  }
  return { allowed: true, code: 'ALLOWED_UK_VAULT_FILE', normalized: decoded.replace(/^\/+/, ''), reason: 'Valid UK-resident Money Charity MEL dataset path.' };
}

// --- Upgraded Active-Stack DAG-Safe Cycle + Depth-Guarded Recursive UK GDPR PII Validator (#546 Upgrade!) ---

const PROHIBITED_PII_KEYS = Object.freeze([
  'participant_name', 'pupil_name', 'student_name', 'full_name', 'first_name', 'last_name',
  'email', 'phone', 'telephone', 'mobile', 'home_address', 'postcode_full',
  'dob', 'date_of_birth', 'ni_number', 'nino', 'nhs_number', 'bank_account', 'sort_code',
  'trainer_full_name', 'free_text_unredacted_pii'
]);

const MAX_SCAN_DEPTH = 16;

function scanRecursivePii(node, pathPrefix, errors, depth, activeStack) {
  if (node === null || node === undefined || typeof node !== 'object') return;
  if (activeStack.has(node)) {
    errors.push(`CIRCULAR_REFERENCE_DETECTED at "${pathPrefix || 'root'}": cyclic object graphs are rejected.`);
    return;
  }
  if (depth > MAX_SCAN_DEPTH) {
    errors.push(`DEPTH_LIMIT_EXCEEDED at "${pathPrefix}": nesting exceeds maximum allowed depth (${MAX_SCAN_DEPTH}).`);
    return;
  }
  activeStack.add(node);
  try {
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        scanRecursivePii(node[i], `${pathPrefix}[${i}]`, errors, depth + 1, activeStack);
      }
      return;
    }
    for (const key of Object.keys(node)) {
      const lk = key.toLowerCase();
      const fullPath = pathPrefix ? `${pathPrefix}.${key}` : key;
      if (PROHIBITED_PII_KEYS.includes(lk)) {
        errors.push(`UK GDPR PII BREACH at "${fullPath}": individual participant/pupil/trainer PII prohibited in aggregate MEL exports.`);
      }
      scanRecursivePii(node[key], fullPath, errors, depth + 1, activeStack);
    }
  } finally {
    // Delete on recursion exit (#546 refinement): permits harmless shared non-circular DAG refs while rejecting true cycles!
    activeStack.delete(node);
  }
}

export function validateMelBatchPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, errors: ['Payload must be a JSON object.'] };
  }
  scanRecursivePii(payload, '', errors, 0, new WeakSet());

  if (!Object.hasOwn(payload, 'schema_version') || typeof payload.schema_version !== 'string') {
    errors.push('Missing required string "schema_version" (e.g. "tmc-mel-v1").');
  }
  if (!Object.hasOwn(payload, 'data_residency') || payload.data_residency !== 'UK_LONDON') {
    errors.push('Required "data_residency" must be "UK_LONDON" for UK-first participant storage.');
  }
  if (!Object.hasOwn(payload, 'sessions') || !Array.isArray(payload.sessions) || payload.sessions.length === 0) {
    errors.push('Missing non-empty "sessions" array.');
  } else {
    for (let i = 0; i < payload.sessions.length; i++) {
      const row = payload.sessions[i];
      if (!row || typeof row !== 'object' || Array.isArray(row)) {
        errors.push(`sessions[${i}]: must be object.`);
        continue;
      }
      if (!Object.hasOwn(STRAND_MAP, row.strand_id)) {
        errors.push(`sessions[${i}]: unknown strand_id "${String(row.strand_id)}".`);
      }
      if (typeof row.attendees !== 'number' || !Number.isFinite(row.attendees) || row.attendees < 1) {
        errors.push(`sessions[${i}]: attendees must be positive finite number.`);
      }
      if (typeof row.surveys_returned !== 'number' || !Number.isFinite(row.surveys_returned) || row.surveys_returned < 0 || row.surveys_returned > row.attendees) {
        errors.push(`sessions[${i}]: surveys_returned must be finite and <= attendees (CRM reconciliation guard).`);
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

// --- OWASP-Safe RFC 4180 CSV Sanitizer ---

export function sanitizeCsvCell(value) {
  const raw = value === null || value === undefined ? '' : String(value);
  const guarded = /^\s*[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${guarded.replace(/"/g, '""')}"`;
}

export function exportProgrammesToCsv(programmes = FLAGSHIP_PROGRAMMES) {
  const headers = ['ID', 'Programme / Partnership', 'Funder / Partner', 'Delivery Format', 'Measurement Level', 'Theory of Change Outcome', 'MEL Approach', 'Budget Tier'];
  const lines = [headers.map(sanitizeCsvCell).join(',')];
  for (const p of programmes) {
    lines.push([p.id, p.name, p.funder, p.format, p.level, p.tocOutcome, p.method, p.tierInclusion].map(sanitizeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

// --- Commercial 3-Scenario Budget Calculator (Object.hasOwn Safe; VAT-Inclusive Cap Comparison!) ---

export function calculateTmcBudget({ tierId = 'tier2_recommended', supplierMode = 'outside_uk_scope' } = {}) {
  const tier = Object.hasOwn(TMC_BUDGET_TIERS, tierId) ? TMC_BUDGET_TIERS[tierId] : TMC_BUDGET_TIERS.tier2_recommended;
  const modes = Object.freeze({ outside_uk_scope: 0, uk_vat_20_domestic: 0.20 });
  const vatRate = Object.hasOwn(modes, supplierMode) ? modes[supplierMode] : 0;

  const annualFee = tier.annualFeeGbp;
  const twoYearFee = tier.twoYearFeeGbp;
  const capAnnual = tier.ittCapAnnualGbp;
  const headroomAnnual = capAnnual - annualFee;
  const headroomTwoYear = capAnnual * 2 - twoYearFee;

  // Under TMC's VAT-inclusive budget cap, a UK 20%-VAT supplier loses 1/6th of total budget to VAT!
  const netDeliverableValueAnnual = Math.round((annualFee / (1 + vatRate)) * 100) / 100;
  const vatPortionAnnual = Math.round((annualFee - netDeliverableValueAnnual) * 100) / 100;
  const effectiveSeniorDaysAnnual = Math.round((netDeliverableValueAnnual / PRINCIPAL_DAY_RATE_GBP) * 10) / 10;
  const extraDaysVsUkVatAgency = Math.round((tier.annualDays - (annualFee / 1.20) / PRINCIPAL_DAY_RATE_GBP) * 10) / 10;

  const schedule = tier.breakdown.map((b) => ({
    ...b,
    pct: Math.round((b.costGbp / annualFee) * 10000) / 100
  }));

  return {
    tierId: tier.id,
    tierName: tier.name,
    summary: tier.summary,
    dayRateGbp: PRINCIPAL_DAY_RATE_GBP,
    ittCapAnnualGbp: capAnnual,
    annualFeeGbp: annualFee,
    twoYearFeeGbp: twoYearFee,
    annualDays: tier.annualDays,
    yr1Days: tier.yr1Days,
    yr2Days: tier.yr2Days,
    headroomAnnualGbp: headroomAnnual,
    headroomTwoYearGbp: headroomTwoYear,
    vatRate,
    netDeliverableValueAnnual,
    vatPortionAnnual,
    effectiveSeniorDaysAnnual,
    extraDaysVsUkVatAgency,
    openWorkbenchFeeGbp: 0,
    schedule
  };
}
