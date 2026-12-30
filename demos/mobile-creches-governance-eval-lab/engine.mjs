// Mobile Creches — 3-Tier Nonprofit Governance Evaluation & Board Self-Assessment Engine
// Zero external dependencies • Exact 0.04045 sRGB WCAG 2.1 AAA • India DPDP Act 2023 • OWASP CWE-1236

export const MC_PALETTE = Object.freeze({
  bgCanvas: '#FBF9F6',
  bgCard: '#FFFFFF',
  bgTint: '#F4EEE6',
  borderSubtle: '#D6C9B8',
  inkPrimary: '#1D1716',
  inkMuted: '#4A3E3B',
  accentCrimson: '#7D181E',
  accentForest: '#184742',
  accentOchre: '#6E4300',
  accentIndigo: '#1A3B6E',
  white: '#FFFFFF',
});

// Verbatim Mobile Creches 3-Tier Governance Architecture (RFP Sec. 1 & mobilecreches.org/board 30 Dec 2026)
export const MC_GOVERNANCE_TIERS = Object.freeze([
  {
    id: 'GB',
    tier: 'Tier 1 — General Body (GB)',
    size: '~50 Life & Core Members',
    term: 'Permanent / Life & Core',
    statutoryBasis: 'Societies Registration Act XXI of 1860 (Reg #4392)',
    coreMandate: 'Sovereign society body; elects Governing Council (GC), approves annual accounts/statutory filings & safeguards institutional mission.',
    primaryTension: 'Balancing broad legacy wisdom (~50 members) with active strategic relevance across 17 states.',
  },
  {
    id: 'GC',
    tier: 'Tier 2 — Governing Council (GC)',
    size: '13 Elected & Co-opted Seats (12 listed live on /board)',
    term: '3-Year Elected / Co-opted Term',
    statutoryBasis: 'Vested with General Body powers; Chairperson, Secretary, Joint Secretary, Treasurer + Members',
    coreMandate: 'Fiduciary stewardship, CEO supervision via Chairperson, 3-yearly Governance Handbook review, strategy & risk oversight.',
    primaryTension: 'Preventing operational micromanagement while ensuring rigorous oversight across 6 state-government partnerships.',
  },
  {
    id: 'AC',
    tier: 'Tier 3 — Advisory Committees (incl. GDC)',
    size: 'GB + GC Members + Invited External Experts',
    term: 'Co-terminus with 3-Year GC Period',
    statutoryBasis: 'Mandated by Governing Council for statutory & organisational domains (e.g. Governance Development Committee)',
    coreMandate: 'Deep specialist scrutiny on governance, finance/FCRA, safeguarding, programmes & policy without overloading full GC meetings.',
    primaryTension: 'Avoiding committee proliferation/duplication & transition gaps when terms expire co-terminously every 3 years.',
  },
  {
    id: 'EXEC',
    tier: 'Executive Management (CEO & SLT)',
    size: 'CEO (Sumitra Mishra) + Executive Directors & Team',
    term: 'Full-Time Executive',
    statutoryBasis: 'CEO reports to Governing Council through Chairperson (RFP Sec. 1)',
    coreMandate: 'Day-to-day crèche operations (100,000+ children across 17 states), policy advocacy, donor compliance & adherence to Governance Handbook.',
    primaryTension: 'Preserving rapid operational agility & delegated authority while maintaining clean upward reporting to GC/Committees.',
  },
]);

// Verbatim RFP Sec. 4 & 5 Confidential Board/GB Self-Evaluation Domains (ILLUSTRATIVE demo figures clearly labelled)
export const SELF_EVAL_DOMAINS = Object.freeze([
  { id: 'GD1', rfpRef: 'Sec. 3.1 / 6', domain: 'General Body (~50) mission stewardship & renewal clarity', group: 'General Body', illustrativeK: 26, illustrativeN: 34, threshold: 10 },
  { id: 'GD2', rfpRef: 'Sec. 3.2 / 6', domain: 'Governing Council (13) strategic oversight vs. operational delegation', group: 'Governing Council', illustrativeK: 9, illustrativeN: 12, threshold: 5 },
  { id: 'GD3', rfpRef: 'Sec. 1 / 3.2', domain: 'Advisory Committee charter clarity & co-terminus transition readiness', group: 'GC + Advisory', illustrativeK: 11, illustrativeN: 16, threshold: 5 },
  { id: 'GD4', rfpRef: 'Sec. 1 / 6', domain: 'Governance Handbook (3-yr cycle) practical utility & compliance fit', group: 'GC + Team', illustrativeK: 14, illustrativeN: 18, threshold: 5 },
  { id: 'GD5', rfpRef: 'Sec. 2 / 6', domain: 'Fiduciary, FCRA/CSR & multi-state (17-state) risk-governance readiness', group: 'Governing Council', illustrativeK: 10, illustrativeN: 12, threshold: 5 },
  { id: 'GD6', rfpRef: 'Sec. 5', domain: 'Sub-committee minority cohort (Anonymity Guard Demo: n=4 < 5)', group: 'Single Advisory Sub-Panel', illustrativeK: 3, illustrativeN: 4, threshold: 5 },
]);

// Verbatim RFP Sec. 4 Indian & International Social-Sector Governance Benchmarks
export const GOVERNANCE_BENCHMARKS = Object.freeze([
  {
    id: 'BM_IN_SOC',
    jurisdiction: 'India (Statutory)',
    framework: 'Societies Registration Act XXI of 1860 + FCRA 2010/2020 + CSR Rules',
    keyStandard: 'Annual AGM/GB filings, fiduciary separation of office-bearers, FCRA quarterly receipts & CSR-1 transparency.',
    mcRelevance: 'Directly governs Mobile Creches (Reg #4392) across 17 states & 6 state-government MoUs.',
  },
  {
    id: 'BM_IN_CA',
    jurisdiction: 'India (Sector)',
    framework: 'Credibility Alliance Desirable Norms & GuideStar India Transparency',
    keyStandard: 'Board rotation limits, conflict-of-interest registers, documented CEO appraisal & board-staff boundary charter.',
    mcRelevance: 'Benchmarks GB (~50) vs. GC (13) term renewals & formalises Delegation of Authority (DoA).',
  },
  {
    id: 'BM_UK_CGC',
    jurisdiction: 'International (UK)',
    framework: 'UK Charity Governance Code (7 Principles — Large Charities)',
    keyStandard: 'Mandatory 3-year external governance review, board effectiveness matrix, EDI & clear committee terms of reference.',
    mcRelevance: 'Directly aligns with Mobile Creches 3-year GC term & Governance Handbook review cycle.',
  },
  {
    id: 'BM_US_BS',
    jurisdiction: 'International (US)',
    framework: 'BoardSource 12 Principles of Governance That Power Exceptional Boards',
    keyStandard: 'Constructive CEO-Chair partnership, strategic vs. generative board agendas & intentional board-size discipline.',
    mcRelevance: 'Answers RFP Sec. 6 core question: diagnosing over-governance vs. under-governance friction.',
  },
  {
    id: 'BM_GL_AN',
    jurisdiction: 'International (Global)',
    framework: 'Accountable Now Global Standard & AICD Not-for-Profit Principles',
    keyStandard: 'Multi-stakeholder voice (communities & frontline workers), staggered committee transitions & decision-right RACI.',
    mcRelevance: 'Prevents institutional memory loss during co-terminus 3-year Advisory Committee handovers.',
  },
]);

// Exact WCAG 2.1 sRGB linearisation with 0.04045 threshold
export function relativeLuminance(hex) {
  const clean = String(hex || '').replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new Error(`Invalid hex colour: ${hex}`);
  const rgb = [0, 2, 4].map((i) => {
    const c = parseInt(clean.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Wilson 95% Confidence Interval with small-cohort anonymity suppression guard
export function wilsonInterval(k, n, minN = 5) {
  const total = Math.max(0, Math.floor(Number(n) || 0));
  const succ = Math.max(0, Math.min(total, Math.floor(Number(k) || 0)));
  if (total < minN) {
    return {
      suppressed: true,
      n: total,
      minN,
      pct: null,
      lo: null,
      hi: null,
      display: `Suppressed (n=${total} < ${minN}, Anonymity Guard)`,
    };
  }
  const z = 1.96;
  const p = succ / total;
  const denom = 1 + (z * z) / total;
  const center = (p + (z * z) / (2 * total)) / denom;
  const half = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * total)) / total)) / denom;
  const pct = Number((p * 100).toFixed(1));
  const lo = Number((Math.max(0, center - half) * 100).toFixed(1));
  const hi = Number((Math.min(1, center + half) * 100).toFixed(1));
  return {
    suppressed: false,
    n: total,
    minN,
    pct,
    lo,
    hi,
    display: `${pct}% (95% CI ${lo}%–${hi}%, n=${total})`,
  };
}

// Over- vs. Under-Governance Diagnostic Engine (RFP Sec. 6 & Sec. 7.2 Drop/Simplify/Reduce/Add/Improve)
export function diagnoseGovernanceBalance({
  committeeCount = 5,         // 1..10 Advisory Committees
  approvalLayers = 3,         // 1..5 layers before operational sign-off
  delegationClarity = 68,     // 0..100 clarity of GB/GC/CEO RACI
  statutoryCompliance = 84,   // 0..100 Societies Act/FCRA/CSR/Handbook adherence
  staggeredTransition = 45,   // 0..100 continuity across 3-yr co-terminus terms
} = {}) {
  const comms = Math.max(1, Math.min(10, Number(committeeCount) || 5));
  const layers = Math.max(1, Math.min(5, Number(approvalLayers) || 3));
  const clarity = Math.max(0, Math.min(100, Number(delegationClarity) || 0));
  const comp = Math.max(0, Math.min(100, Number(statutoryCompliance) || 0));
  const stag = Math.max(0, Math.min(100, Number(staggeredTransition) || 0));

  // Balance Index: -100 (Under-Governed) .. 0 (Optimal) .. +100 (Over-Governed)
  const overPressure = Math.max(0, (comms - 4) * 11) + Math.max(0, (layers - 2) * 16);
  const underPressure = Math.max(0, (75 - comp) * 0.9) + Math.max(0, (70 - clarity) * 0.6) + Math.max(0, (60 - stag) * 0.45);
  const balanceIndex = Math.max(-100, Math.min(100, Math.round(overPressure - underPressure)));

  const optimizationScore = Math.max(
    0,
    Math.min(100, Math.round(clarity * 0.35 + comp * 0.35 + stag * 0.2 + (100 - Math.abs(balanceIndex)) * 0.1))
  );

  let diagnosis = 'BALANCED_OPTIMAL';
  let diagnosisLabel = 'Optimal Governance Balance Zone (-15 to +15)';
  if (balanceIndex > 15) {
    diagnosis = 'OVER_GOVERNED_FRICTION';
    diagnosisLabel = 'Over-Governed Risk (Committee Sprawl / Slow Delegation)';
  } else if (balanceIndex < -15) {
    diagnosis = 'UNDER_GOVERNED_EXPOSURE';
    diagnosisLabel = 'Under-Governed Risk (Oversight or Transition Gap)';
  }

  // Verbatim RFP Sec. 7.2 5-Action Strengthening Framework
  const actions = [
    {
      verb: 'DROP',
      recommendation: comms > 5
        ? `Drop overlapping ad-hoc sub-panels (${comms} active committees -> consolidate to 3–4 core statutory & strategic committees).`
        : 'Drop routine operational sign-offs from Governing Council agendas that belong inside CEO delegated authority.',
    },
    {
      verb: 'SIMPLIFY',
      recommendation: layers > 2
        ? `Simplify ${layers}-tier approval workflows into a single 1-page Delegation of Authority (DoA) matrix across GB, GC & CEO.`
        : 'Simplify the 3-yearly Governance Handbook into a quick-reference role card for new GB & GC members.',
    },
    {
      verb: 'REDUCE',
      recommendation: 'Reduce duplicated status-reporting packs across Advisory Committees & GC via one unified quarterly Board Dashboard.',
    },
    {
      verb: 'ADD',
      recommendation: stag < 70
        ? 'Add staggered 1/3rd committee onboarding & 6-month overlap protocol to eliminate 3-year co-terminus institutional memory loss.'
        : 'Add structured annual 15-minute confidential Board & GC self-evaluation pulse benchmarked to Indian & UK/Global norms.',
    },
    {
      verb: 'IMPROVE',
      recommendation: clarity < 75
        ? 'Improve GB (~50) vs. GC (13) role clarity with explicit mission-stewardship vs. fiduciary-oversight accountability charters.'
        : 'Improve multi-state (17-state / 6-state-government) risk & safeguarding reporting directly to the Governing Council.',
    },
  ];

  return {
    balanceIndex,
    optimizationScore,
    diagnosis,
    diagnosisLabel,
    overPressure: Number(overPressure.toFixed(1)),
    underPressure: Number(underPressure.toFixed(1)),
    actions,
  };
}

// Confidential Interview & Self-Evaluation Consent Gate (RFP Sec. 5)
export function evaluateConfidentialConsent({
  stakeholderRole = 'GOVERNING_COUNCIL',
  informedConsent = false,
  anonymisedSynthesisConsent = false,
  namedQuoteConsent = false,
  withdrawn = false,
} = {}) {
  if (withdrawn) {
    return {
      status: 'WITHDRAWN_FAIL_CLOSED',
      allowSurveyOrInterview: false,
      allowAnonymisedSynthesis: false,
      allowNamedAttribution: false,
      notice: 'Consent withdrawn: all responses & interview notes purged prior to GDC/GC reporting; board standing unaffected.',
    };
  }
  const canParticipate = Boolean(informedConsent && anonymisedSynthesisConsent);
  return {
    status: canParticipate ? 'CONFIDENTIAL_ACTIVE' : 'BLOCKED_PENDING_CONSENT',
    allowSurveyOrInterview: canParticipate,
    allowAnonymisedSynthesis: canParticipate,
    allowNamedAttribution: Boolean(canParticipate && namedQuoteConsent),
    notice: canParticipate
      ? `Confidential evaluation token active (${stakeholderRole}): aggregated under Chatham House / n >= 5 anonymity guard.`
      : 'Blocked fail-closed: participation requires explicit informed consent & anonymised synthesis agreement.',
  };
}

// India DPDP Act 2023 Governance & Trustee PII Scrubber
export function scrubGovernancePii(text) {
  let out = String(text ?? '');
  const counts = { memberIds: 0, panIds: 0, aadhaarIds: 0, phones: 0, emails: 0 };

  out = out.replace(/\b(?:MC-GB|MC-GC|MEM|TRUSTEE)[\s:#-]+\d[A-Z0-9-]{1,10}\b/gi, () => {
    counts.memberIds++;
    return '[REDACTED_MEMBER_ID]';
  });
  out = out.replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, () => {
    counts.panIds++;
    return '[REDACTED_PAN]';
  });
  out = out.replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, () => {
    counts.aadhaarIds++;
    return '[REDACTED_AADHAAR]';
  });
  out = out.replace(/(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g, () => {
    counts.phones++;
    return '[REDACTED_IN_PHONE]';
  });
  out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, () => {
    counts.emails++;
    return '[REDACTED_EMAIL]';
  });

  const totalRedactions = Object.values(counts).reduce((a, b) => a + b, 0);
  return { scrubbed: out, counts, totalRedactions };
}

// OWASP CWE-1236 CSV Neutralisation
export function csvSafeCell(val) {
  let s = String(val ?? '').replace(/\r?\n/g, ' ');
  if (/^[\s]*[=+\-@]/.test(s)) {
    s = "'" + s;
  }
  if (/[",]/.test(s)) {
    s = '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

export function exportGovernanceDomainsToCsv(domains = SELF_EVAL_DOMAINS) {
  const header = ['ID', 'RFP_Ref', 'Governance_Domain', 'Stakeholder_Group', 'Illustrative_Rate_Or_Guard'];
  const lines = [header.join(',')];
  for (const d of domains) {
    const w = wilsonInterval(d.illustrativeK, d.illustrativeN, d.threshold);
    lines.push([d.id, d.rfpRef, d.domain, d.group, w.display].map(csvSafeCell).join(','));
  }
  return lines.join('\n');
}

// Path-traversal guard for safe governance export filenames
export function sanitizeExportPath(rawName) {
  const s = String(rawName ?? '').trim();
  if (!s || s.length > 64) return { ok: false, safeName: '', reason: 'Filename must be 1–64 characters.' };
  if (/[\0/\\:]|%2e|%2f|%5c|\.\.|^(?:https?|file|javascript):/i.test(s)) {
    return { ok: false, safeName: '', reason: 'Blocked path traversal, separator, encoded slash, or URI protocol.' };
  }
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*\.(?:csv|json|pdf|md)$/.test(s)) {
    return { ok: false, safeName: '', reason: 'Allowed extensions: .csv, .json, .pdf, .md with safe ASCII basename only.' };
  }
  return { ok: true, safeName: s, reason: 'Verified safe export basename.' };
}

// Bounded <= 2,000-node Governance Evaluation DAG Validator (blocks cycles, overflow & prototype pollution)
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function validateGovernanceDag(edges, maxNodes = 2000) {
  if (!Array.isArray(edges)) return { ok: false, reason: 'Edges must be an array.', nodeCount: 0, order: [] };
  const adj = Object.create(null);
  const indeg = Object.create(null);
  const nodes = new Set();

  for (const e of edges) {
    const u = String(e?.from ?? '').trim();
    const v = String(e?.to ?? '').trim();
    if (!u || !v) return { ok: false, reason: 'Empty DAG node identifier.', nodeCount: 0, order: [] };
    if (FORBIDDEN_KEYS.has(u) || FORBIDDEN_KEYS.has(v)) {
      return { ok: false, reason: `Blocked prototype-pollution key: ${FORBIDDEN_KEYS.has(u) ? u : v}`, nodeCount: 0, order: [] };
    }
    if (u === v) return { ok: false, reason: `Self-loop detected on node: ${u}`, nodeCount: 0, order: [] };
    nodes.add(u);
    nodes.add(v);
    if (nodes.size > maxNodes) {
      return { ok: false, reason: `Node limit exceeded (max ${maxNodes}).`, nodeCount: nodes.size, order: [] };
    }
    if (!adj[u]) adj[u] = [];
    if (!adj[v]) adj[v] = [];
    if (indeg[u] === undefined) indeg[u] = 0;
    if (indeg[v] === undefined) indeg[v] = 0;
    adj[u].push(v);
    indeg[v]++;
  }

  const queue = [];
  for (const n of nodes) if (indeg[n] === 0) queue.push(n);
  const order = [];
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    order.push(cur);
    for (const nxt of adj[cur]) {
      indeg[nxt]--;
      if (indeg[nxt] === 0) queue.push(nxt);
    }
  }
  if (order.length !== nodes.size) {
    return { ok: false, reason: 'Cycle detected in Governance Evaluation DAG.', nodeCount: nodes.size, order: [] };
  }
  return { ok: true, reason: 'Acyclic Governance Development Committee workflow verified.', nodeCount: nodes.size, order };
}
