// VietHope Inc. — READY Project (Mekong–Republic of Korea Cooperation Fund, MKCF)
// Regional Labour Market Needs Assessment (LMNA) — Digital Skills & 5-Module Competency Lab
// Zero-dependency pure ESM | Object.hasOwn safe | Bounded-visit (#558) active-stack DAG-safe cycle + depth-guarded PII validator | WCAG 2.1 (0.04045)
// HONEST DISCLOSURE: Employer importance, perceived graduate preparedness scores, and country targets below are
// illustrative scoping calibrations prior to Year 1 D1 Inception approval & primary fieldwork (Jan–May 2027).
// Per ToR Sec. 4.3, employer perceptions measure perceived gaps, NOT direct psychometric tests of graduate competence.

export const CALIBRATION_NOTICE =
  'Illustrative Pre-Fieldwork Scoping Model — module importance/preparedness scores illustrate our analytical framework ahead of Year 1 D1 Inception approval & employer fieldwork across Cambodia, Lao PDR, Myanmar, Thailand & Viet Nam (Jan–May 2027). Employer perceptions are not direct measures of actual graduate competence (ToR Sec. 4.3).';

// All 5 Indicative READY Interdisciplinary Digital-Skills Modules (ToR Sec. 6)
export const READY_MODULES = Object.freeze([
  {
    id: 'M1',
    code: 'M1',
    name: 'Digital Information Literacy',
    shortName: 'Info Literacy',
    scopeDesc: 'Searching, evaluating, organising & synthesising reliable digital information for workplace tasks.',
    importanceBase: 4.35,
    preparednessBase: 3.40,
    transferability: 4.70,
    uniTeachability: 4.80,
    entryTasks: 'Source verification, structured web/doc search, executive note synthesis',
    workplaceTasks: 'Internal ERP/CRM knowledge-base curation',
    specialistOutOfScope: 'Enterprise search indexing & taxonomy engineering'
  },
  {
    id: 'M2',
    code: 'M2',
    name: 'Digital Communication & Collaboration',
    shortName: 'Comms & Collab',
    scopeDesc: 'Communicating clearly, managing shared files & collaborating across async/hybrid digital environments.',
    importanceBase: 4.65,
    preparednessBase: 3.55,
    transferability: 4.90,
    uniTeachability: 4.60,
    entryTasks: 'Structured business email, cloud co-editing, task boards & async status briefs',
    workplaceTasks: 'Client CRM escalation & cross-border account governance',
    specialistOutOfScope: 'Enterprise unified-comms administration'
  },
  {
    id: 'M3',
    code: 'M3',
    name: 'Data Literacy',
    shortName: 'Data Literacy',
    scopeDesc: 'Handling, cleaning, interpreting & presenting everyday workplace data to support decisions.',
    importanceBase: 4.55,
    preparednessBase: 2.75,
    transferability: 4.75,
    uniTeachability: 4.70,
    entryTasks: 'Spreadsheet hygiene, pivot summaries, KPI chart reading & CSV QA checks',
    workplaceTasks: 'Departmental BI dashboards & quarterly forecasting packs',
    specialistOutOfScope: 'Data engineering pipelines, SQL warehousing & ML modelling'
  },
  {
    id: 'M4',
    code: 'M4',
    name: 'AI Literacy & Critical Verification',
    shortName: 'AI Literacy',
    scopeDesc: 'Applying AI tools appropriately, verifying outputs, checking hallucinations & exercising judgement.',
    importanceBase: 4.45,
    preparednessBase: 2.55,
    transferability: 4.65,
    uniTeachability: 4.55,
    entryTasks: 'Structured prompting, factual verification, privacy-safe AI drafting & citation audit',
    workplaceTasks: 'Workflow-embedded copilot QA & internal policy adherence',
    specialistOutOfScope: 'Fine-tuning foundation models & production LLM infrastructure'
  },
  {
    id: 'M5',
    code: 'M5',
    name: 'Digital Safety & Responsibility',
    shortName: 'Safety & Ethics',
    scopeDesc: 'Practising data privacy, everyday cybersecurity, ethical tech use & professional accountability.',
    importanceBase: 4.50,
    preparednessBase: 2.90,
    transferability: 4.85,
    uniTeachability: 4.85,
    entryTasks: 'Phishing recognition, MFA/password hygiene, personal data & Decree-13/PDPA privacy care',
    workplaceTasks: 'Incident escalation & vendor data-handling compliance',
    specialistOutOfScope: 'Penetration testing, SOC engineering & ISO 27001 auditing'
  }
]);

export const MODULE_MAP = Object.freeze(Object.fromEntries(READY_MODULES.map((m) => [m.id, m])));

// All 5 Mekong Countries (ToR p.1 & Template Sec. C — Tiered Flexible Research Intensity!)
export const MEKONG_COUNTRIES = Object.freeze({
  all_mekong: {
    id: 'all_mekong',
    name: 'All 5 Mekong Countries (Regional Pooled)',
    tier: 'Regional Synthesis',
    surveyTarget: 165,
    kiiTarget: 36,
    impAdj: 0.0,
    prepAdj: 0.0,
    languages: 'VI, TH, KM, LO, MY + EN',
    accessStatus: 'Primary Direct (VN) + Prospective Partners (TH/KH/LA/MM)',
    representativenessNote: 'Purposive multi-tier employer sample; NOT claimed as nationally representative (ToR Sec. 4.2).'
  },
  viet_nam: {
    id: 'viet_nam',
    name: 'Viet Nam (Primary Deep-Dive Hub)',
    tier: 'Tier 1: Deep-Dive Primary',
    surveyTarget: 70,
    kiiTarget: 14,
    impAdj: 0.12,
    prepAdj: 0.10,
    languages: 'Vietnamese & English (Native Bilingual)',
    accessStatus: 'Confirmed Direct Local Base (Quang Ngai / Central VN, HCMC, Ha Noi, Da Nang) + Prospective Employer Outreach',
    representativenessNote: 'Focused on graduate-hiring SMEs, tech/services & industrial employers in 4 urban corridors.'
  },
  thailand: {
    id: 'thailand',
    name: 'Thailand (Comparative Hub)',
    tier: 'Tier 2: Comparative Primary',
    surveyTarget: 35,
    kiiTarget: 8,
    impAdj: 0.18,
    prepAdj: 0.22,
    languages: 'English & Thai (Translated Instrument)',
    accessStatus: 'Prospective: Regional Chambers, LinkedIn HR Outreach & READY Partner Universities',
    representativenessNote: 'Targeted metro/industrial employer sample + secondary ILO/NXPO skills evidence.'
  },
  cambodia: {
    id: 'cambodia',
    name: 'Cambodia (Comparative Hub)',
    tier: 'Tier 2: Comparative Primary',
    surveyTarget: 30,
    kiiTarget: 6,
    impAdj: -0.06,
    prepAdj: -0.18,
    languages: 'English & Khmer (Translated Instrument)',
    accessStatus: 'Prospective: Phnom Penh SME/Tech Networks, NGOs & READY Partner Universities',
    representativenessNote: 'Targeted formal-sector & digital-services employers + ADB/NEA secondary triangulation.'
  },
  lao_pdr: {
    id: 'lao_pdr',
    name: 'Lao PDR (Targeted Consultation)',
    tier: 'Tier 3: Targeted Consult. + Desk',
    surveyTarget: 18,
    kiiTarget: 4,
    impAdj: -0.14,
    prepAdj: -0.25,
    languages: 'English & Lao (Facilitated Remote)',
    accessStatus: 'Prospective: Vientiane Business Assocs, Development Employers & READY Partner Networks',
    representativenessNote: 'Exploratory directional consultation + ASEAN/ILO desk synthesis; zero national extrapolation.'
  },
  myanmar: {
    id: 'myanmar',
    name: 'Myanmar (Remote Consultation & Desk)',
    tier: 'Tier 3: Remote Consult. + Desk',
    surveyTarget: 12,
    kiiTarget: 4,
    impAdj: -0.10,
    prepAdj: -0.20,
    languages: 'English & Burmese (Remote Safe Channels)',
    accessStatus: 'Prospective: Remote Regional Employers, Civil-Society & University Alumni Networks',
    representativenessNote: 'Context-sensitive remote qualitative triangulation & secondary evidence; high fieldwork constraints noted.'
  }
});

export const EMPLOYER_SIZES = Object.freeze({
  all: { id: 'all', label: 'All Employers (SMEs + Enterprises)', impMult: 1.0, prepOffset: 0.0 },
  sme: { id: 'sme', label: 'SMEs & Local Firms (<250 staff)', impMult: 0.96, prepOffset: -0.12 },
  enterprise: { id: 'enterprise', label: 'Large Enterprises, Banks & MNCs', impMult: 1.04, prepOffset: 0.14 }
});

// Concrete Practical Workplace Tasks Mapped to READY's 5 Modules (Deliverable D3 Preview)
export const COMPETENCY_TASKS = Object.freeze([
  { id: 'T01', moduleId: 'M1', level: 'Entry-Level (READY Core)', task: 'Verify credibility of online regulations, supplier quotes & market statistics before sharing', transferability: 'All 5 Countries / All Disciplines' },
  { id: 'T02', moduleId: 'M1', level: 'Entry-Level (READY Core)', task: 'Organise multi-file project folders with clean naming conventions & version control', transferability: 'All 5 Countries / All Disciplines' },
  { id: 'T03', moduleId: 'M2', level: 'Entry-Level (READY Core)', task: 'Co-author cloud docs/slides, resolve review comments & post concise async status updates', transferability: 'All 5 Countries / All Disciplines' },
  { id: 'T04', moduleId: 'M2', level: 'Workplace-Developed', task: 'Lead external client escalation calls & manage multi-department CRM ticket queues', transferability: 'Services / Export Employers' },
  { id: 'T05', moduleId: 'M3', level: 'Entry-Level (READY Core)', task: 'Clean messy Excel/CSV exports, build pivot tables & validate totals against source records', transferability: 'All 5 Countries / High Gap' },
  { id: 'T06', moduleId: 'M3', level: 'Entry-Level (READY Core)', task: 'Translate tabular operational data into a clear 1-page chart summary for managers', transferability: 'All 5 Countries / High Gap' },
  { id: 'T07', moduleId: 'M3', level: 'Advanced / Specialist', task: 'Author production SQL ETL pipelines, Python statistical models & cloud BI warehouses', transferability: 'Beyond READY Foundational Scope' },
  { id: 'T08', moduleId: 'M4', level: 'Entry-Level (READY Core)', task: 'Draft structured prompts and systematically fact-check AI outputs for hallucinated citations/math', transferability: 'All 5 Countries / Steepest Gap' },
  { id: 'T09', moduleId: 'M4', level: 'Entry-Level (READY Core)', task: 'Strip confidential client/employer PII before pasting work text into external AI tools', transferability: 'All 5 Countries / Critical Guard' },
  { id: 'T10', moduleId: 'M5', level: 'Entry-Level (READY Core)', task: 'Detect phishing emails, enforce MFA & apply Viet Nam Decree 13 / Thailand PDPA privacy basics', transferability: 'All 5 Countries / Mandatory Baseline' }
]);

// Exact 3-Year MKCF Consultancy Budget Ceilings (ToR p.1 & p.8: $20k / $5k / $15k = $40k Max; Ref Rate $300–$500/day!)
export const MKCF_PHASES = Object.freeze([
  { id: 'y1', code: 'Year 1', title: 'Regional Baseline Assessment (D1–D5: Jan–May 2027 — Authorised Initially)', maxUsd: 20000, maxDays: 40, quotedDays: 40 },
  { id: 'y2', code: 'Year 2', title: 'Preparatory Phase — Protocol & Tool Calibration (Optional, Separate Auth.)', maxUsd: 5000, maxDays: 10, quotedDays: 10 },
  { id: 'y3', code: 'Year 3', title: 'Follow-Up Assessment & Baseline Comparison (Jun 2028–Jun 2029 — Optional)', maxUsd: 15000, maxDays: 30, quotedDays: 30 }
]);

export const DEFAULT_DAY_RATE_USD = 450; // Inside MKCF $300–$500 reference band -> $18k / $4.5k / $13.5k = $36,000 ($4k / 10% below $40k ceiling!)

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

export const READY_PALETTE_TOKENS = Object.freeze([
  { token: 'READY Deep Mekong Navy', fg: '#0F354C', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'VietHope Ocean Navy Primary', fg: '#1B4965', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Calibrated Mekong Teal (from #00A9C4 2.81:1)', fg: '#00687A', bg: '#FFFFFF', minLevel: 'AA', minRatio: 4.5 },
  { token: 'Calibrated Leaf Green (from #7EC242 2.17:1)', fg: '#2F6E1A', bg: '#FFFFFF', minLevel: 'AA', minRatio: 4.5 },
  { token: 'READY Bright Lime on Mekong Navy', fg: '#A7E859', bg: '#0F354C', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Calibrated MKCF Ochre (from #D9822B 2.93:1)', fg: '#9A4D00', bg: '#FFFFFF', minLevel: 'AA', minRatio: 4.5 },
  { token: 'Body Ink on Cool Mist Surface', fg: '#14232E', bg: '#F5F9FA', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Muted Slate on White', fg: '#465866', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 }
]);

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// Wilson 95% Margin of Error helper for country sample size transparency
export function computeSampleMarginPct(n) {
  const count = Math.max(0, Math.round(Number(n) || 0));
  if (count === 0) return { marginPp: 0, directionalOnly: true };
  // Worst-case p=0.5 Wilson 95% half-width
  const z = 1.96;
  const z2 = z * z;
  const half = (z * Math.sqrt(0.25 + z2 / (4 * count)) / Math.sqrt(count)) / (1 + z2 / count);
  return { marginPp: Math.round(half * 1000) / 10, directionalOnly: count < 50 };
}

// --- Core 5-Module Employer Importance, Preparedness Gap & Prioritisation Engine ---

export function evaluateLmnaPriorities({
  countryId = 'all_mekong',
  employerSize = 'all',
  gapWeightPct = 45
} = {}) {
  const country = Object.hasOwn(MEKONG_COUNTRIES, countryId) ? MEKONG_COUNTRIES[countryId] : MEKONG_COUNTRIES.all_mekong;
  const size = Object.hasOwn(EMPLOYER_SIZES, employerSize) ? EMPLOYER_SIZES[employerSize] : EMPLOYER_SIZES.all;
  const wGap = clamp(Number(gapWeightPct) || 45, 20, 70) / 100;
  const wImp = (1 - wGap) * 0.55;
  const wTrans = (1 - wGap) * 0.45;

  const modules = READY_MODULES.map((m) => {
    const importance = Math.round(clamp((m.importanceBase + country.impAdj) * size.impMult, 1.0, 5.0) * 100) / 100;
    const preparedness = Math.round(clamp(m.preparednessBase + country.prepAdj + size.prepOffset, 1.0, 5.0) * 100) / 100;
    const gap = Math.round(Math.max(0, importance - preparedness) * 100) / 100;
    // Composite priority index on 0–100 scale combining employer importance, perceived gap, transferability & university teachability
    const normGap = clamp(gap / 2.5, 0, 1);
    const normImp = importance / 5.0;
    const normTrans = (m.transferability * 0.5 + m.uniTeachability * 0.5) / 5.0;
    const priorityScore = Math.round((wGap * normGap + wImp * normImp + wTrans * normTrans) * 1000) / 10;
    return {
      ...m,
      importance,
      preparedness,
      gap,
      priorityScore
    };
  });

  const ranked = [...modules].sort((a, b) => b.priorityScore - a.priorityScore);
  const avgImportance = Math.round((modules.reduce((a, m) => a + m.importance, 0) / modules.length) * 100) / 100;
  const avgPreparedness = Math.round((modules.reduce((a, m) => a + m.preparedness, 0) / modules.length) * 100) / 100;
  const avgGap = Math.round((modules.reduce((a, m) => a + m.gap, 0) / modules.length) * 100) / 100;

  return {
    calibrationNotice: CALIBRATION_NOTICE,
    country,
    employerSize: size,
    avgImportance,
    avgPreparedness,
    avgGap,
    topPriority: ranked[0],
    modules,
    ranked
  };
}

// --- Hardened D5 Baseline Dataset Path Guard (Pre-Trim Control-Char + Pass-1 Double-Encoding Guard) ---

export function validateLmnaDatasetPath(rawInput) {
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
  if (!/^\/?ready_lmna_d5\/(baseline|codebook|tools|country_tables)\/[a-z0-9_-]+\.(json|csv|xlsx)$/i.test(decoded)) {
    return { allowed: false, code: 'REJECTED_ALLOWLIST', normalized: null, reason: 'Must reside under ready_lmna_d5/{baseline,codebook,tools,country_tables}/ with .json/.csv/.xlsx extension.' };
  }
  return { allowed: true, code: 'ALLOWED_D5_FILE', normalized: decoded.replace(/^\/+/, ''), reason: 'Valid de-identified READY D5 baseline deliverable path.' };
}

// --- Bounded-Visit (#558 Upgrade) Active-Stack DAG-Safe Cycle + Depth-Guarded ToR Sec. 7 PII & Ethics Validator ---

const PROHIBITED_PII_KEYS = Object.freeze([
  'respondent_name', 'full_name', 'contact_name', 'hr_name', 'manager_name',
  'email', 'work_email', 'phone', 'telephone', 'mobile', 'zalo_id', 'line_id',
  'company_tax_id', 'enterprise_name_raw', 'street_address', 'national_id', 'cccd', 'passport'
]);

const MAX_SCAN_DEPTH = 16;
const MAX_VISITED_NODES = 2000; // #558 upgrade: prevents 2^16 in-memory diamond DAG expansion while passing normal shared DAG refs!

function scanRecursivePii(node, pathPrefix, errors, depth, activeStack, budget) {
  if (node === null || node === undefined || typeof node !== 'object') return;
  if (activeStack.has(node)) {
    errors.push(`CIRCULAR_REFERENCE_DETECTED at "${pathPrefix || 'root'}": cyclic object graphs are rejected.`);
    return;
  }
  if (depth > MAX_SCAN_DEPTH) {
    errors.push(`DEPTH_LIMIT_EXCEEDED at "${pathPrefix}": nesting exceeds maximum allowed depth (${MAX_SCAN_DEPTH}).`);
    return;
  }
  budget.visits += 1;
  if (budget.visits > MAX_VISITED_NODES) {
    if (!budget.tripped) {
      budget.tripped = true;
      errors.push(`NODE_VISIT_LIMIT_EXCEEDED at "${pathPrefix}": total traversed nodes exceed limit (${MAX_VISITED_NODES}).`);
    }
    return;
  }
  activeStack.add(node);
  try {
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        scanRecursivePii(node[i], `${pathPrefix}[${i}]`, errors, depth + 1, activeStack, budget);
        if (budget.tripped) return;
      }
      return;
    }
    for (const key of Object.keys(node)) {
      const lk = key.toLowerCase();
      const fullPath = pathPrefix ? `${pathPrefix}.${key}` : key;
      if (PROHIBITED_PII_KEYS.includes(lk)) {
        errors.push(`ETHICS/PII BREACH at "${fullPath}": direct/indirect respondent or enterprise identifier prohibited in de-identified D5 dataset (ToR Sec. 7.2).`);
      }
      scanRecursivePii(node[key], fullPath, errors, depth + 1, activeStack, budget);
      if (budget.tripped) return;
    }
  } finally {
    activeStack.delete(node);
  }
}

export function validateLmnaD5Payload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, errors: ['Payload must be a JSON object.'] };
  }
  scanRecursivePii(payload, '', errors, 0, new WeakSet(), { visits: 0, tripped: false });

  if (!Object.hasOwn(payload, 'schema_version') || typeof payload.schema_version !== 'string') {
    errors.push('Missing required string "schema_version" (e.g. "ready-lmna-d5-v1").');
  }
  if (!Object.hasOwn(payload, 'separate_future_contact_consent') || payload.separate_future_contact_consent !== true) {
    errors.push('ToR Sec. 7.1/7.2 violation: "separate_future_contact_consent" must be true (consent/contact records kept separate from responses).');
  }
  if (!Object.hasOwn(payload, 'responses') || !Array.isArray(payload.responses) || payload.responses.length === 0) {
    errors.push('Missing non-empty "responses" array.');
  } else {
    for (let i = 0; i < payload.responses.length; i++) {
      const row = payload.responses[i];
      if (!row || typeof row !== 'object' || Array.isArray(row)) {
        errors.push(`responses[${i}]: must be object.`);
        continue;
      }
      if (!Object.hasOwn(MEKONG_COUNTRIES, row.country_id) || row.country_id === 'all_mekong') {
        errors.push(`responses[${i}]: country_id must be one of the 5 Mekong countries.`);
      }
      if (!Object.hasOwn(MODULE_MAP, row.module_id)) {
        errors.push(`responses[${i}]: unknown module_id "${String(row.module_id)}".`);
      }
      if (typeof row.importance_1_5 !== 'number' || !Number.isFinite(row.importance_1_5) || row.importance_1_5 < 1 || row.importance_1_5 > 5) {
        errors.push(`responses[${i}]: importance_1_5 must be finite number in [1, 5].`);
      }
      if (typeof row.preparedness_1_5 !== 'number' || !Number.isFinite(row.preparedness_1_5) || row.preparedness_1_5 < 1 || row.preparedness_1_5 > 5) {
        errors.push(`responses[${i}]: preparedness_1_5 must be finite number in [1, 5].`);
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

export function exportTasksToCsv(tasks = COMPETENCY_TASKS) {
  const headers = ['Task ID', 'READY Module', 'Classification (Q2)', 'Practical Workplace Task (Q1)', 'Transferability Across Mekong (Q4)'];
  const lines = [headers.map(sanitizeCsvCell).join(',')];
  for (const t of tasks) {
    const modName = Object.hasOwn(MODULE_MAP, t.moduleId) ? `${t.moduleId}: ${MODULE_MAP[t.moduleId].name}` : t.moduleId;
    lines.push([t.id, modName, t.level, t.task, t.transferability].map(sanitizeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

// --- 3-Year MKCF Financial Calculator (Enforces $20k / $5k / $15k Fixed Ceilings & $300–$500/day Reference Rate!) ---

export function calculateMkcfBudget({ dayRateUsd = DEFAULT_DAY_RATE_USD } = {}) {
  const rate = clamp(Math.round(Number(dayRateUsd) || DEFAULT_DAY_RATE_USD), 300, 500);
  const schedule = MKCF_PHASES.map((p) => {
    const quotedUsd = p.quotedDays * rate;
    const headroomUsd = p.maxUsd - quotedUsd;
    return {
      ...p,
      dayRateUsd: rate,
      quotedUsd,
      headroomUsd,
      withinCeiling: quotedUsd <= p.maxUsd
    };
  });
  const totalMaxUsd = schedule.reduce((a, p) => a + p.maxUsd, 0);
  const totalQuotedUsd = schedule.reduce((a, p) => a + p.quotedUsd, 0);
  const totalDays = schedule.reduce((a, p) => a + p.quotedDays, 0);
  const totalHeadroomUsd = totalMaxUsd - totalQuotedUsd;
  const headroomPct = Math.round((totalHeadroomUsd / totalMaxUsd) * 1000) / 10;

  return {
    dayRateUsd: rate,
    totalDays,
    totalMaxUsd,
    totalQuotedUsd,
    totalHeadroomUsd,
    headroomPct,
    allWithinCeilings: schedule.every((s) => s.withinCeiling),
    openToolFeeUsd: 0,
    schedule
  };
}
