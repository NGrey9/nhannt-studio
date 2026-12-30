// IJM Malaysia Public Justice System Performance — Qualitative Evidence & Integration Workbench
// Zero external dependencies. Synthetic illustrative sample clearly labelled.

export const PALETTE_PAIRS = [
  { name: 'Primary ink on canvas', fg: '#0A1733', bg: '#F6F8FB' },
  { name: 'Primary ink on card', fg: '#0A1733', bg: '#FFFFFF' },
  { name: 'Muted ink on tint', fg: '#2F4058', bg: '#EDF2F8' },
  { name: 'IJM Navy on card', fg: '#132D68', bg: '#FFFFFF' },
  { name: 'IJM Navy on tint', fg: '#132D68', bg: '#EDF2F8' },
  { name: 'Aftercare Teal on tint', fg: '#0E4D45', bg: '#EDF2F8' },
  { name: 'Qualifies Amber on tint', fg: '#6D3B00', bg: '#EDF2F8' },
  { name: 'Challenges Crimson on tint', fg: '#8A1829', bg: '#EDF2F8' },
  { name: 'White on IJM Navy', fg: '#FFFFFF', bg: '#132D68' },
  { name: 'White on Aftercare Teal', fg: '#FFFFFF', bg: '#0E4D45' },
  { name: 'White on Qualifies Amber', fg: '#FFFFFF', bg: '#6D3B00' },
  { name: 'White on Challenges Crimson', fg: '#FFFFFF', bg: '#8A1829' },
];

function hexToRgb(hex) {
  const clean = String(hex || '').replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new Error(`Invalid hex color: ${hex}`);
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

export function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) =>
    c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * r + 0.7152 * g + 0.7222 * b;
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Verbatim ToR Sec. 4 exact 6-category qualitative-vs-quantitative contribution taxonomy
export const CONTRIBUTION_CLASSES = [
  'Supports',
  'Contextualizes',
  'Qualifies',
  'Challenges',
  'Provides a bounded qualitative alternative',
  'Insufficient',
];

// Synthetic illustrative 14-transcript Step 1 purposive sample (7 ILED, 3 Legal, 4 Aftercare — matching ToR Sec. 4)
export const STEP1_SYNTHETIC_SAMPLE = [
  { id: 'MY-ILED-01', pillar: 'ILED', theme: 'Case Classification & Screening', respondent: 'Enforcement Officer (Federal)', knowledge: 'Direct operational', coverage: 'Direct', depth: 'Substantive example', disconfirming: false },
  { id: 'MY-ILED-02', pillar: 'ILED', theme: 'Case Classification & Screening', respondent: 'Labour Inspector (State)', knowledge: 'Direct operational', coverage: 'Direct', depth: 'Substantive example', disconfirming: true },
  { id: 'MY-ILED-03', pillar: 'ILED', theme: 'Evidence-Building & Interagency Coordination', respondent: 'Investigating Officer (Police)', knowledge: 'Direct operational', coverage: 'Direct', depth: 'Substantive example', disconfirming: false },
  { id: 'MY-ILED-04', pillar: 'ILED', theme: 'Evidence-Building & Interagency Coordination', respondent: 'Enforcement Supervisor', knowledge: 'Supervisory/institutional', coverage: 'Direct', depth: 'Substantive example', disconfirming: false },
  { id: 'MY-ILED-05', pillar: 'ILED', theme: 'Evidence-Building & Interagency Coordination', respondent: 'Maritime / Border Officer', knowledge: 'Direct operational', coverage: 'Partial', depth: 'Brief/general', disconfirming: true },
  { id: 'MY-ILED-06', pillar: 'ILED', theme: 'Timeliness & Case Progression', respondent: 'Enforcement Supervisor', knowledge: 'Supervisory/institutional', coverage: 'Direct', depth: 'Substantive example', disconfirming: false },
  { id: 'MY-ILED-07', pillar: 'ILED', theme: 'Timeliness & Case Progression', respondent: 'Field Inspector (District)', knowledge: 'Indirect', coverage: 'Indirect', depth: 'Brief/general', disconfirming: false },
  { id: 'MY-LEG-01', pillar: 'Legal', theme: 'Prosecution Evidentiary Thresholds', respondent: 'Deputy Public Prosecutor', knowledge: 'Direct operational', coverage: 'Direct', depth: 'Substantive example', disconfirming: false },
  { id: 'MY-LEG-02', pillar: 'Legal', theme: 'Prosecution Evidentiary Thresholds', respondent: 'Senior Prosecutor', knowledge: 'Supervisory/institutional', coverage: 'Direct', depth: 'Substantive example', disconfirming: true },
  { id: 'MY-LEG-03', pillar: 'Legal', theme: 'Survivor Witness Participation & Delays', respondent: 'Legal Aid Counsel', knowledge: 'Direct operational', coverage: 'Partial', depth: 'Brief/general', disconfirming: false },
  { id: 'MY-AFT-01', pillar: 'Aftercare', theme: 'Protection Order & Shelter Quality', respondent: 'Government Protection Officer', knowledge: 'Direct operational', coverage: 'Direct', depth: 'Substantive example', disconfirming: false },
  { id: 'MY-AFT-02', pillar: 'Aftercare', theme: 'Protection Order & Shelter Quality', respondent: 'NGO Caseworker', knowledge: 'Direct operational', coverage: 'Direct', depth: 'Substantive example', disconfirming: true },
  { id: 'MY-AFT-03', pillar: 'Aftercare', theme: 'Survivor Restoration & Reintegration', respondent: 'Survivor Fieldnote (Anonymised)', knowledge: 'Indirect', coverage: 'Indirect', depth: 'Brief/general', disconfirming: false },
  { id: 'MY-AFT-04', pillar: 'Aftercare', theme: 'Survivor Restoration & Reintegration', respondent: 'NGO Shelter Coordinator', knowledge: 'Indirect', coverage: 'Not covered', depth: 'No usable response', disconfirming: false },
];

export const STEP2_SYNTHETIC_INDICATORS = [
  {
    code: 'SI-ILED-01',
    pillar: 'ILED',
    theme: 'Case Classification & Screening',
    quantFinding: 'Baseline administrative records show high variation in forced-labour vs. labour-dispute classification across agencies (illustrative).',
    qualSummary: 'Frontline officers describe inconsistent screening checklists and translation barriers during initial worker interviews; one district supervisor reports improved triage after joint SOP briefings.',
    contribution: 'Contextualizes',
    confidence: 'High',
    transcripts: ['MY-ILED-01', 'MY-ILED-02', 'MY-ILED-04'],
    canConclude: 'Institutional screening inconsistencies and interpreter bottlenecks plausibly drive agency-level classification differences observed in baseline figures.',
    cannotConclude: 'Cannot estimate national prevalence of misclassified forced-labour cases from purposive KII counts.',
    futureGap: 'Standardise multi-agency intake triage metadata in routine case-tracking logs.',
  },
  {
    code: 'SI-ILED-02',
    pillar: 'ILED',
    theme: 'Evidence-Building & Interagency Coordination',
    quantFinding: 'Quantitative baseline flags prolonged investigation-to-referral turnaround times across multi-agency cases (illustrative).',
    qualSummary: 'Investigators cite sequential file handoffs and delayed forensic/document verification; however, joint task-force units report faster escalation when focal points coordinate early.',
    contribution: 'Qualifies',
    confidence: 'High',
    transcripts: ['MY-ILED-03', 'MY-ILED-04', 'MY-ILED-05'],
    canConclude: 'Turnaround delays are concentrated in non-co-located handoffs rather than uniformly affecting all enforcement units.',
    cannotConclude: 'Cannot attribute exact day-count reductions solely to focal-point coordination without longitudinal case-file audit.',
    futureGap: 'Capture timestamped interagency handoff dates across routine enforcement registers.',
  },
  {
    code: 'SI-LEG-01',
    pillar: 'Legal',
    theme: 'Prosecution Evidentiary Thresholds',
    quantFinding: 'Low conviction-to-charge ratio recorded in baseline legal indicator dataset (illustrative).',
    qualSummary: 'Prosecutors note that witness repatriation prior to trial and corroboration gaps force downgrading of trafficking charges to administrative immigration or labour offences.',
    contribution: 'Supports',
    confidence: 'Moderate',
    transcripts: ['MY-LEG-01', 'MY-LEG-02'],
    canConclude: 'Evidentiary attrition and pre-trial witness availability materially explain charge downgrading patterns.',
    cannotConclude: 'Cannot generalise prosecutorial discretion across every state court given the 3-interview legal subsample in Step 1.',
    futureGap: 'Expand Step 2 coding across remaining prosecutor transcripts and pair with anonymised docket disposition logs.',
  },
  {
    code: 'SI-AFT-01',
    pillar: 'Aftercare',
    theme: 'Protection Order & Shelter Quality',
    quantFinding: 'Administrative shelter records lack disaggregated trauma-informed quality metrics (illustrative).',
    qualSummary: 'Protection officers and NGO caseworkers provide rich process descriptions of interim protection-order workflows, medical screening, and mobility restrictions, with explicit tension between security rules and livelihood access.',
    contribution: 'Provides a bounded qualitative alternative',
    confidence: 'Moderate',
    transcripts: ['MY-AFT-01', 'MY-AFT-02'],
    canConclude: 'Bounded operational view of shelter intake standards and recurring friction around movement/work permissions.',
    cannotConclude: 'Cannot substitute qualitative narratives for a standardised quantitative shelter-quality baseline score.',
    futureGap: 'Co-design brief anonymised survivor exit-feedback indicators for routine monitoring.',
  },
  {
    code: 'SI-AFT-02',
    pillar: 'Aftercare',
    theme: 'Survivor Restoration & Reintegration',
    quantFinding: 'Post-exit 12-month survivor restoration indicator is unmeasured in baseline records (illustrative).',
    qualSummary: 'Only 1 brief survivor fieldnote touches post-shelter employment; 1 shelter coordinator had no post-exit visibility.',
    contribution: 'Insufficient',
    confidence: 'Insufficient',
    transcripts: ['MY-AFT-03', 'MY-AFT-04'],
    canConclude: 'Current qualitative dataset confirms a structural post-exit follow-up blind spot.',
    cannotConclude: 'Cannot assess survivor restoration or long-term safety outcomes; theme excluded from full Step 2 findings narrative.',
    futureGap: 'Commission opt-in ethical post-reintegration follow-up under Malaysia complementary measurement plan.',
  },
];

// Exact ToR Sec. 6 & 7 USD Budget Structure (25 working days @ $560/d = $14,000 USD; exact 30/50/20% milestones)
export const IJM_BUDGET_PLAN = {
  currency: 'USD',
  dailyRate: 560,
  totalDays: 25.0,
  associatedCosts: 0,
  milestones: [
    { id: 'D1', title: 'Step 1: Rapid Transcript Coverage & Gap Assessment (by 5 Feb 2027)', days: 7.5, rate: 560, pct: 30, amount: 4200 },
    { id: 'D2', title: 'Step 2: Independent Analysis (~60 Transcripts) & Draft Report (by 19 Mar 2027)', days: 12.5, rate: 560, pct: 50, amount: 7000 },
    { id: 'D3-D4', title: 'Consolidated Final Assessment (23 Apr) & Final Presentation (30 Apr 2027)', days: 5.0, rate: 560, pct: 20, amount: 2800 },
  ],
};

export function validateIjmBudget(plan = IJM_BUDGET_PLAN) {
  let daysSum = 0;
  let pctSum = 0;
  let amountSum = 0;
  for (const m of plan.milestones) {
    if (Math.round(m.days * m.rate * 100) !== Math.round(m.amount * 100)) {
      throw new Error(`Arithmetic mismatch on ${m.id}`);
    }
    daysSum += m.days;
    pctSum += m.pct;
    amountSum += m.amount;
  }
  const grandTotal = amountSum + plan.associatedCosts;
  const compliant =
    Math.abs(daysSum - 25.0) < 1e-6 &&
    pctSum === 100 &&
    plan.milestones[0].pct <= 30 &&
    plan.milestones[1].pct <= 50 &&
    plan.milestones[2].pct === 20 &&
    grandTotal === 14000;
  return { daysSum, pctSum, amountSum, grandTotal, compliant };
}

/**
 * Evaluates Step 1 Rapid Transcript Coverage & Gap Assessment (ToR Sec. 4).
 * Strictly enforces: counts represent sampled coverage ONLY, never prevalence estimates!
 */
export function evaluateStep1Coverage(records = STEP1_SYNTHETIC_SAMPLE, pillarFilter = 'ALL') {
  const filtered = pillarFilter === 'ALL' ? records : records.filter((r) => r.pillar === pillarFilter);
  const byPillar = { ILED: 0, Legal: 0, Aftercare: 0 };
  const byTheme = Object.create(null);

  for (const r of filtered) {
    if (byPillar[r.pillar] !== undefined) byPillar[r.pillar] += 1;
    const key = `${r.pillar} :: ${r.theme}`;
    if (!byTheme[key]) {
      byTheme[key] = {
        pillar: r.pillar,
        theme: r.theme,
        sampled: 0,
        directOrPartial: 0,
        substantive: 0,
        directOperational: 0,
        disconfirming: 0,
      };
    }
    const t = byTheme[key];
    t.sampled += 1;
    if (r.coverage === 'Direct' || r.coverage === 'Partial') t.directOrPartial += 1;
    if (r.depth === 'Substantive example') t.substantive += 1;
    if (r.knowledge === 'Direct operational' || r.knowledge === 'Supervisory/institutional') t.directOperational += 1;
    if (r.disconfirming) t.disconfirming += 1;
  }

  const themeSummary = Object.values(byTheme).map((t) => {
    let recommendation = 'INSUFFICIENT (Exclude / Gap)';
    let tier = 'INSUFFICIENT';
    if (t.substantive >= 2 && t.directOrPartial >= 2) {
      recommendation = 'SUFFICIENT (Full Step 2 Analysis)';
      tier = 'SUFFICIENT';
    } else if (t.directOrPartial >= 1 && (t.substantive >= 1 || t.directOperational >= 1)) {
      recommendation = 'LIMITED (Illustrative / Bounded Only)';
      tier = 'LIMITED';
    }
    return { ...t, tier, recommendation };
  });

  const sufficientCount = themeSummary.filter((t) => t.tier === 'SUFFICIENT').length;
  const limitedCount = themeSummary.filter((t) => t.tier === 'LIMITED').length;
  const insufficientCount = themeSummary.filter((t) => t.tier === 'INSUFFICIENT').length;

  return {
    totalSampled: filtered.length,
    byPillar,
    themeSummary,
    sufficientCount,
    limitedCount,
    insufficientCount,
    prevalenceWarning: 'Sampled coverage counts ONLY (non-prevalence per IJM ToR Sec. 4).',
  };
}

// Deterministic Evidence-Confidence Calculator (ToR Sec. 4 Step 2)
export function evaluateEvidenceConfidence({ substantiveTranscripts, directKnowledgeShare, hasDisconfirmingChecked, translationVerified, contribution }) {
  if (contribution === 'Insufficient' || substantiveTranscripts < 1) {
    return { level: 'Insufficient', rationale: 'No substantive traceable evidence; excluded from causal or performance claims.' };
  }
  if (substantiveTranscripts >= 3 && directKnowledgeShare >= 0.6 && hasDisconfirmingChecked && translationVerified) {
    return { level: 'High', rationale: 'Multiple substantive direct-experience transcripts with disconfirming-evidence and original-language QA verified.' };
  }
  if (substantiveTranscripts >= 2 && directKnowledgeShare >= 0.4) {
    return { level: 'Moderate', rationale: 'Credible corroboration across >=2 sources; explicit scope/sample boundaries required.' };
  }
  return { level: 'Low', rationale: 'Narrow or indirect evidence base; report strictly as illustrative context.' };
}

// Fail-Closed AI Governance Gate (ToR Sec. 4 Lines 120-124: Public AI Tools Strictly Prohibited!)
export function evaluateAiToolApproval(toolName) {
  const lower = String(toolName || '').trim().toLowerCase();
  if (!lower) return { approved: false, reason: 'Tool name empty — fail-closed.' };
  const forbidden = ['chatgpt', 'public', 'consumer', 'free llm', 'openai.com', 'claude.ai', 'gemini.google', 'deepseek', 'grok'];
  if (forbidden.some((k) => lower.includes(k))) {
    return {
      approved: false,
      reason: 'BLOCKED per IJM ToR Sec. 4: Public/consumer AI tools are strictly NOT approved for sensitive survivor or justice-system transcripts.',
    };
  }
  const approved = [
    'enterprise-licensed microsoft copilot',
    'microsoft copilot enterprise',
    'nvivo',
    'ijm-approved',
    'pure human coding',
    'human reading only',
  ];
  if (approved.some((k) => lower.includes(k))) {
    return {
      approved: true,
      reason: 'APPROVED per IJM ToR Sec. 4 (subject to mandatory human reading, quote/translation QA & transcript-ID traceability).',
    };
  }
  return {
    approved: false,
    reason: 'UNAPPROVED (Fail-Closed): Requires explicit written IJM Malaysia approval before touching any transcript.',
  };
}

// Wilson 95% CI & n < 5 Survivor Subgroup Anonymity Suppression
export function wilsonScoreInterval(successes, total, z = 1.96) {
  const n = Number(total);
  const k = Number(successes);
  if (!Number.isFinite(n) || n <= 0 || !Number.isFinite(k) || k < 0 || k > n) {
    return { n: 0, rate: null, low: null, high: null, suppressed: true, reason: 'Invalid sample' };
  }
  if (n < 5) {
    return { n, rate: null, low: null, high: null, suppressed: true, reason: 'Suppressed (n < 5): protects survivor/informant anonymity' };
  }
  const p = k / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  return {
    n,
    rate: Number((p * 100).toFixed(1)),
    low: Number((Math.max(0, center - margin) * 100).toFixed(1)),
    high: Number((Math.min(1, center + margin) * 100).toFixed(1)),
    suppressed: false,
    reason: 'OK',
  };
}

// OWASP CWE-1236 CSV Formula Neutralization (incl. multi-line CRLF bypass guard)
export function sanitizeCsvCell(value) {
  const raw = String(value ?? '');
  const hasLineFormula = /(?:^|[\r\n])[\t\v\f ]*[=+\-@]/.test(raw) || /^[\t\r\n]/.test(raw);
  let str = raw.replace(/\r\n/g, ' ').replace(/[\r\n]/g, ' ');
  if (hasLineFormula || /^[=+\-@]/.test(str.replace(/^[\t\v\f ]+/, ''))) {
    str = "'" + str;
  }
  if (/[",\t]/.test(str) || str.startsWith("'")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildIntegrationCsv(indicators = STEP2_SYNTHETIC_INDICATORS) {
  const headers = ['IndicatorCode', 'Pillar', 'Theme', 'ContributionClass', 'EvidenceConfidence', 'TraceableTranscripts', 'CanConclude', 'CannotConclude'];
  const rows = indicators.map((ind) =>
    [
      ind.code,
      ind.pillar,
      ind.theme,
      ind.contribution,
      ind.confidence,
      ind.transcripts.join('; '),
      ind.canConclude,
      ind.cannotConclude,
    ]
      .map(sanitizeCsvCell)
      .join(',')
  );
  return [headers.map(sanitizeCsvCell).join(','), ...rows].join('\n');
}

// Strict Export Filename Path-Traversal Guard
export function validateSafeFilename(filename) {
  const raw = String(filename ?? '');
  if (!raw || raw.length > 64) return { ok: false, reason: 'Filename empty or exceeds 64 chars' };
  if (/[\x00-\x1f\x7f]/.test(raw)) return { ok: false, reason: 'Control character or null byte rejected' };
  const lower = raw.toLowerCase();
  if (
    raw.includes('..') ||
    raw.includes('/') ||
    raw.includes('\\') ||
    lower.includes('%2e') ||
    lower.includes('%2f') ||
    lower.includes('%5c') ||
    /^[a-z]:/i.test(raw) ||
    /^(?:file|http|https|javascript|data):/i.test(lower)
  ) {
    return { ok: false, reason: 'Path traversal or URI scheme rejected' };
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*\.(?:csv|json|txt)$/.test(raw)) {
    return { ok: false, reason: 'Only safe .csv, .json, or .txt filenames allowed' };
  }
  return { ok: true, safeName: raw };
}

// Malaysia Safeguarding & Survivor PII Scrubber (Zero-tolerance Survivor Anonymity Guard)
export function scrubSurvivorPii(input) {
  let text = String(input ?? '');
  let redactedCount = 0;
  const patterns = [
    { re: /\b(?:SURV|CASE|VIC|WIT)[\s:#-]+\d[A-Z0-9-]{2,12}\b/gi, tag: '[REDACTED_CASE_ID]' },
    { re: /\b\d{6}-\d{2}-\d{4}\b/g, tag: '[REDACTED_MYKAD]' },
    { re: /\b[A-Z]\d{7,8}\b/g, tag: '[REDACTED_PASSPORT]' },
    { re: /(?:\+60[\s.-]?(?:1?\d{1,2}[\s.-]?)?|01\d[\s.-]?)\d{3,4}[\s.-]?\d{4}\b/g, tag: '[REDACTED_MY_PHONE]' },
    { re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, tag: '[REDACTED_EMAIL]' },
  ];
  for (const { re, tag } of patterns) {
    text = text.replace(re, () => {
      redactedCount += 1;
      return tag;
    });
  }
  return { scrubbed: text, redactedCount };
}

// Bounded <= 2,000-node Two-Step Decision-Gate & Deliverable DAG Validator (Prototype-Pollution Safe)
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
export const MAX_DAG_NODES = 2000;

export function validateWorkflowDag(nodes, edges) {
  if (!Array.isArray(nodes) || !Array.isArray(edges)) {
    return { valid: false, reason: 'Nodes and edges must be arrays' };
  }
  if (nodes.length === 0 || nodes.length > MAX_DAG_NODES) {
    return { valid: false, reason: `Node count ${nodes.length} outside allowed 1..${MAX_DAG_NODES} bound` };
  }
  const adj = Object.create(null);
  const indeg = Object.create(null);

  for (const rawId of nodes) {
    const id = String(rawId ?? '');
    if (!id || FORBIDDEN_KEYS.has(id)) {
      return { valid: false, reason: `Forbidden or empty node identifier: ${id}` };
    }
    if (adj[id] !== undefined) return { valid: false, reason: `Duplicate node: ${id}` };
    adj[id] = [];
    indeg[id] = 0;
  }

  for (const edge of edges) {
    const from = String(edge?.from ?? '');
    const to = String(edge?.to ?? '');
    if (FORBIDDEN_KEYS.has(from) || FORBIDDEN_KEYS.has(to)) {
      return { valid: false, reason: `Forbidden edge key: ${from} -> ${to}` };
    }
    if (adj[from] === undefined || adj[to] === undefined) {
      return { valid: false, reason: `Unknown node in edge: ${from} -> ${to}` };
    }
    if (from === to) return { valid: false, reason: `Self-loop rejected: ${from}` };
    adj[from].push(to);
    indeg[to] += 1;
  }

  const queue = [];
  for (const id of Object.keys(indeg)) {
    if (indeg[id] === 0) queue.push(id);
  }
  const order = [];
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    order.push(u);
    for (const v of adj[u]) {
      indeg[v] -= 1;
      if (indeg[v] === 0) queue.push(v);
    }
  }
  if (order.length !== nodes.length) {
    return { valid: false, reason: 'Cycle detected in two-step consultancy workflow DAG' };
  }
  return { valid: true, nodeCount: nodes.length, edgeCount: edges.length, order };
}

export const DEFAULT_IJM_WORKFLOW_DAG = {
  nodes: [
    'Contract_29Jan2027',
    'Materials_Review_Guides_Map',
    'D1_Step1_Rapid_Gap_05Feb',
    'IJM_Step1_Decision_Gate_19Feb',
    'Codebook_Malaysia_Subthemes',
    'Step2_60Transcripts_Weekly_QA',
    'D2_Draft_Qual_Report_19Mar',
    'IJM_Draft_Review_09Apr',
    'D3_Consolidated_Baseline_23Apr',
    'D4_Final_Presentation_30Apr',
  ],
  edges: [
    { from: 'Contract_29Jan2027', to: 'Materials_Review_Guides_Map' },
    { from: 'Materials_Review_Guides_Map', to: 'D1_Step1_Rapid_Gap_05Feb' },
    { from: 'D1_Step1_Rapid_Gap_05Feb', to: 'IJM_Step1_Decision_Gate_19Feb' },
    { from: 'IJM_Step1_Decision_Gate_19Feb', to: 'Codebook_Malaysia_Subthemes' },
    { from: 'Codebook_Malaysia_Subthemes', to: 'Step2_60Transcripts_Weekly_QA' },
    { from: 'Step2_60Transcripts_Weekly_QA', to: 'D2_Draft_Qual_Report_19Mar' },
    { from: 'D2_Draft_Qual_Report_19Mar', to: 'IJM_Draft_Review_09Apr' },
    { from: 'IJM_Draft_Review_09Apr', to: 'D3_Consolidated_Baseline_23Apr' },
    { from: 'D3_Consolidated_Baseline_23Apr', to: 'D4_Final_Presentation_30Apr' },
  ],
};
