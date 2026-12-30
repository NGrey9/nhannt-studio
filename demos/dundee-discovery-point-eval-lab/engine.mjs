// Pure deterministic domain engine for Discovery Point Transformed (2027-2030 NLHF Evaluation Lab)
// Zero external dependencies; WCAG 2.1 AAA math, Wilson 95% CI, PII scrubber, Dignity Gate, CWE-1236 CSV, Vault Guard & DAG Verifier.

export const BASELINE_VISITORS = 70000;
export const TARGET_2045_CUMULATIVE = 1000000;
export const BRIEF_BUDGET_CAP_GBP = 27000;
export const CONTRACT_MONTHS = 46.5;

export const PHASE_MULTIPLIERS = Object.freeze({
  baseline: { label: 'Baseline & Setup (2027)', visitorFactor: 0.0, schoolBase: 145, volunteerBase: 62, evidencePct: 25 },
  interim1: { label: 'Interim 1 — Pre-Reopening (2028)', visitorFactor: 0.2, schoolBase: 170, volunteerBase: 78, evidencePct: 55 },
  interim2: { label: 'Interim 2 — 3-6 Mo Post-Reopening (2029)', visitorFactor: 0.72, schoolBase: 225, volunteerBase: 104, evidencePct: 82 },
  final: { label: 'Final Report — 18 Mo Post-Reopening (Nov 2030)', visitorFactor: 1.0, schoolBase: 270, volunteerBase: 122, evidencePct: 100 },
});

export const BRIEF_MEASURES = Object.freeze([
  { id: 'M1', measure: 'Visitor numbers & SPV', data: 'Admissions (#s/types/geog), average SPV, web & social analytics', collector: 'Staff', trigger: 'POS + GA4 monthly sync', n: 1840, pos: 1490, stream: 'all' },
  { id: 'M2', measure: 'Visitor experience', data: 'Museum visitor surveys & online review sentiment', collector: 'Staff & Evaluator', trigger: 'Post-exit QR + 24h email', n: 412, pos: 358, stream: 'pole' },
  { id: 'M3', measure: 'Volunteer satisfaction', data: 'Volunteer statistics & wellbeing/satisfaction surveys', collector: 'Staff / Evaluator', trigger: 'Bi-annual anonymous pulse', n: 64, pos: 57, stream: 'community' },
  { id: 'M4', measure: 'Schools involvement', data: 'School visit counts & teacher follow-up feedback surveys', collector: 'Staff / Evaluator', trigger: '48h post-visit auto-form', n: 48, pos: 43, stream: 'climate' },
  { id: 'M5', measure: 'Community co-curation', data: 'Community group interactions & follow-up feedback surveys', collector: 'Staff / Evaluator', trigger: 'Session reflection QR', n: 36, pos: 32, stream: 'community' },
  { id: 'M6', measure: 'Non-user awareness', data: 'Leaflet distribution & non-user questionnaires outwith museum', collector: 'Staff / Evaluator', trigger: 'Dundee intercept waves', n: 120, pos: 74, stream: 'pole' },
  { id: 'M7', measure: 'Heritage & collection enquiries', data: 'Recognised Collection enquiry counts & response rate', collector: 'Staff', trigger: 'CRM ticketing log', n: 92, pos: 85, stream: 'events' },
  { id: 'M8', measure: 'Small specialist access panel', data: 'Changing Places & access co-design micro-cohort (privacy demo)', collector: 'Evaluator', trigger: 'Facilitated small group', n: 4, pos: 4, stream: 'events' },
]);

export const CASE_STUDIES = Object.freeze([
  {
    id: 'CS1',
    title: 'Heritage Skills & Organisational Resilience',
    phase: 'Interim 1 (2028)',
    audience: 'nlhf',
    summary: 'Documents staff, volunteer & sector skill gains across the capital transition (distinct from separate RRS Discovery ship conservation contract).',
    plans: 'Activity Plan + Business Plan',
  },
  {
    id: 'CS2',
    title: 'Community Co-Curation with Disengaged Audiences',
    phase: 'Interim 1 (2028)',
    audience: 'community',
    summary: 'Tracks dignity-first co-curation routes that disrupt negative expectations among Dundee residents who did not previously visit Discovery Point.',
    plans: 'Activity Plan + Access Plan',
  },
  {
    id: 'CS3',
    title: 'Public Engagement in Climate Science & Oceans',
    phase: 'Interim 2 (2029)',
    audience: 'sector',
    summary: 'Evaluates how the new Climate Science gallery bridges historic Antarctic expeditions with contemporary ocean and climate literacy for schools and adults.',
    plans: 'Interpretation Plan + Activity Plan',
  },
  {
    id: 'CS4',
    title: 'Drawn to the Pole: Global & Colonial Context',
    phase: 'Pre-Final (2030)',
    audience: 'sector',
    summary: 'Captures visitor dialogue, curatorial learning, and partner feedback on acknowledging Discovery\'s colonial connections for the first time.',
    plans: 'Interpretation Plan + Access Plan',
  },
  {
    id: 'CS5',
    title: 'River Tay Events Space, Changing Places & Net-Zero Efficiency',
    phase: 'Final (Nov 2030)',
    audience: 'board',
    summary: 'Synthesises commercial venue yield, average SPV growth, inclusive accessibility outcomes, and environmental building efficiency for Trust sustainability.',
    plans: 'Business Plan + Access Plan',
  },
]);

export const COMMS_PLAN = Object.freeze([
  {
    audienceKey: 'board',
    group: 'Staff Steering Group, EMT & Board of Trustees',
    format: '2 Interim Reports, Final Report (Nov 2030), live quarterly KPI briefs & decision-ready recommendations',
    cadence: 'Quarterly reviews + 3 milestone presentations',
    utility: 'Steers reopening operations, commercial SPV yield, and post-2030 Trust strategy',
  },
  {
    audienceKey: 'nlhf',
    group: 'National Lottery Heritage Fund & Co-Funders',
    format: 'Collated NLHF supporting evidence pack, Activity Plan KPI reconciliation & 5 case studies',
    cadence: 'Aligned to NLHF progress claims & Final Nov 2030 sign-off',
    utility: 'Evidences grant compliance, audience diversification, and sustainable impact',
  },
  {
    audienceKey: 'sector',
    group: 'Museums, Heritage & Tourism Sector Networks',
    format: '5 open-access best-practice case studies + concise sector briefing deck (MGS / AIM / UK networks)',
    cadence: 'Staged release 2028-2030 + Dec 2030 closeout showcase',
    utility: 'Transfers replicable learning on climate science engagement, decolonising heritage & co-curation',
  },
  {
    audienceKey: 'community',
    group: 'Dundee Communities, Schools & Volunteers',
    format: 'Plain-language "You Said, We Did" partner summaries (dignity-first framing; zero deficit labels)',
    cadence: 'Annual feedback loops + post-reopening celebration',
    utility: 'Honours participants as active partners and strengthens repeat local engagement',
  },
]);

export const EVALUATION_DAG = Object.freeze([
  { id: 'N1', milestone: 'M1', title: 'Inception, Document Review & Dundee Visit 1', window: 'Feb-Mar 2027', deps: [] },
  { id: 'N2', milestone: 'M1', title: 'Evaluation Plan, Refined KPIs & Embedded Survey Spec', window: 'Apr-May 2027', deps: ['N1'] },
  { id: 'N3', milestone: 'M2', title: 'Baseline Data Wave & Non-User Outwith-Museum Survey', window: 'Jun-Oct 2027', deps: ['N2'] },
  { id: 'N4', milestone: 'M2', title: 'Staff-Evaluator Automated Telemetry Pipeline Activation', window: 'Nov 2027-Mar 2028', deps: ['N2', 'N3'] },
  { id: 'N5', milestone: 'M3', title: 'Interim Report 1 (Pre-Reopening) + Case Studies 1 & 2', window: 'Apr-Dec 2028', deps: ['N4'] },
  { id: 'N6', milestone: 'M4', title: 'Dundee Post-Reopening Visit 2 & Co-Curation Audits', window: 'Jan-May 2029', deps: ['N5'] },
  { id: 'N7', milestone: 'M4', title: 'Interim Report 2 (3-6 Mo Post-Reopening) + Case Study 3', window: 'Jun-Sep 2029', deps: ['N6'] },
  { id: 'N8', milestone: 'M5', title: '12-15 Mo Longitudinal Waves, Case Studies 4-5 & Comms Plan', window: 'Oct 2029-Jun 2030', deps: ['N7'] },
  { id: 'N9', milestone: 'M6', title: 'Dundee Final Visit 3, Final Report (Nov 2030) & NLHF Pack', window: 'Jul-Nov 2030', deps: ['N8'] },
  { id: 'N10', milestone: 'M6', title: 'Board Presentation, Forward KPIs & Contract Closeout', window: 'Dec 2030', deps: ['N9'] },
]);

export const PAYMENT_SCHEDULE = Object.freeze([
  { stage: 'M1 (Feb-May 2027)', deliverable: 'Inception, Visit 1, Evaluation Plan & KPI Framework', days: 6, rate: 500, visitAllowance: 1250 },
  { stage: 'M2 (Jun 2027-Mar 2028)', deliverable: 'Baseline Wave, Non-User Survey & Automated Telemetry', days: 7, rate: 500, visitAllowance: 0 },
  { stage: 'M3 (Apr-Dec 2028)', deliverable: 'Interim Report 1 (Pre-Reopening) + Case Studies 1-2', days: 8, rate: 500, visitAllowance: 0 },
  { stage: 'M4 (Jan-Sep 2029)', deliverable: 'Visit 2, Interim Report 2 (3-6 Mo Post-Reopening) + CS3', days: 8, rate: 500, visitAllowance: 1250 },
  { stage: 'M5 (Oct 2029-Jun 2030)', deliverable: 'Longitudinal Waves, Case Studies 4-5 & Comms Plan', days: 7, rate: 500, visitAllowance: 0 },
  { stage: 'M6 (Jul-Dec 2030)', deliverable: 'Visit 3, Final Report (Nov 2030), NLHF Pack & Closeout', days: 9, rate: 500, visitAllowance: 1500 },
]);

export const WCAG_AAA_TOKENS = Object.freeze([
  { name: 'Primary Ink on Card', fg: '#0C1E2E', bg: '#FFFFFF' },
  { name: 'Primary Ink on Polar Ground', fg: '#0C1E2E', bg: '#F4F7F9' },
  { name: 'Muted Slate Ink on Card', fg: '#2E4457', bg: '#FFFFFF' },
  { name: 'Muted Slate Ink on Polar Ground', fg: '#2E4457', bg: '#F4F7F9' },
  { name: 'Antarctic Cobalt Accent on Card', fg: '#0B426B', bg: '#FFFFFF' },
  { name: 'Glacier Teal Accent on Card', fg: '#0B4F4A', bg: '#FFFFFF' },
  { name: 'Heritage Brass-Umber on Card', fg: '#6B3E00', bg: '#FFFFFF' },
  { name: 'Alert Crimson on Card', fg: '#8C1824', bg: '#FFFFFF' },
  { name: 'Pass Pine on Card', fg: '#11522D', bg: '#FFFFFF' },
  { name: 'White Ink on Deep Navy Header', fg: '#FFFFFF', bg: '#072D4A' },
]);

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function hexToLuminance(hex) {
  const clean = String(hex).replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const channels = [0, 2, 4].map((i) => {
    const s = parseInt(clean.slice(i, i + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = hexToLuminance(fgHex);
  const l2 = hexToLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function auditWcagTokens(tokens = WCAG_AAA_TOKENS) {
  const results = tokens.map((t) => {
    const ratio = contrastRatio(t.fg, t.bg);
    return { ...t, ratio, passAAA: ratio >= 7.0 };
  });
  return {
    results,
    passed: results.filter((r) => r.passAAA).length,
    total: results.length,
    allPass: results.every((r) => r.passAAA),
  };
}

export function wilsonCI(successes, total, z = 1.959963984540054) {
  const n = Number(total);
  const k = Number(successes);
  if (!Number.isFinite(n) || n <= 0) {
    return { suppressed: true, reason: 'Invalid sample size', pct: null, low: null, high: null, label: 'Suppressed (n=0)' };
  }
  if (n < 5) {
    return { suppressed: true, reason: 'Small-cell UK GDPR privacy mask (n < 5)', pct: null, low: null, high: null, label: 'Masked (n < 5)' };
  }
  const clampedK = Math.max(0, Math.min(n, k));
  const p = clampedK / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  const pct = Number((p * 100).toFixed(1));
  const low = Number((Math.max(0, center - margin) * 100).toFixed(1));
  const high = Number((Math.min(1, center + margin) * 100).toFixed(1));
  return { suppressed: false, pct, low, high, label: `${pct}% [${low}–${high}%]` };
}

export function computeLongitudinalModel({ phase = 'interim2', upliftPct = 30, spv = 9.5 } = {}) {
  const p = PHASE_MULTIPLIERS[phase] || PHASE_MULTIPLIERS.interim2;
  const clampedUplift = Math.max(0, Math.min(100, Number(upliftPct) || 0));
  const clampedSpv = Math.max(4, Math.min(25, Number(spv) || 9.5));

  const annualVisitors = Math.round(BASELINE_VISITORS * (1 + (clampedUplift / 100) * p.visitorFactor));
  const baselineEarned = Math.round(BASELINE_VISITORS * 7.2);
  const projectedEarned = Math.round(annualVisitors * clampedSpv);
  const earnedDelta = projectedEarned - baselineEarned;

  // 18-year horizon 2027-2045 cumulative trajectory pace
  const steadyStateVisitors = Math.round(BASELINE_VISITORS * (1 + clampedUplift / 100));
  const projected2045Cumulative = Math.round(
    BASELINE_VISITORS * 1.0 + // 2027
    BASELINE_VISITORS * (1 + (clampedUplift / 100) * 0.2) + // 2028
    BASELINE_VISITORS * (1 + (clampedUplift / 100) * 0.72) + // 2029
    steadyStateVisitors * 16 // 2030-2045
  );
  const onTrack1M = projected2045Cumulative >= TARGET_2045_CUMULATIVE;

  const series = [
    { year: '2027', visitors: BASELINE_VISITORS, community: 1450 },
    { year: '2028', visitors: Math.round(BASELINE_VISITORS * (1 + (clampedUplift / 100) * 0.2)), community: 2100 },
    { year: '2029', visitors: Math.round(BASELINE_VISITORS * (1 + (clampedUplift / 100) * 0.72)), community: 3400 },
    { year: '2030', visitors: steadyStateVisitors, community: 4650 },
  ];

  return {
    phaseLabel: p.label,
    annualVisitors,
    projectedEarned,
    earnedDelta,
    spv: clampedSpv,
    schools: p.schoolBase,
    volunteers: p.volunteerBase,
    evidencePct: p.evidencePct,
    projected2045Cumulative,
    onTrack1M,
    series,
  };
}

export function scrubParticipantPii(text) {
  let out = String(text ?? '');
  const counts = { cards: 0, emails: 0, phones: 0, postcodes: 0, ids: 0 };

  // 1. 16-digit payment card regex MUST run BEFORE UK phone regex!
  out = out.replace(/\b(?:\d{4}[\s-]?){3}\d{4}\b/g, () => {
    counts.cards += 1;
    return '[REDACTED-CARD]';
  });

  // 2. Email addresses
  out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, () => {
    counts.emails += 1;
    return '[REDACTED-EMAIL]';
  });

  // 3. UK National Insurance numbers (including HMRC dummy QQ prefix)
  out = out.replace(/\b(?:QQ|[A-CEGHJ-PR-TW-Z]{2})\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D]\b/gi, () => {
    counts.ids += 1;
    return '[REDACTED-NI]';
  });

  // 4. UK postcodes (including Dundee DD1-DD5)
  out = out.replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}\b/gi, () => {
    counts.postcodes += 1;
    return '[REDACTED-POSTCODE]';
  });

  // 5. UK & international phone numbers (non-greedy trailing separator so following space is preserved)
  out = out.replace(/(?:\+44\s?|\b0)\d(?:[\s-]?\d){8,9}\b/g, () => {
    counts.phones += 1;
    return '[REDACTED-PHONE]';
  });

  const totalRedactions = counts.cards + counts.emails + counts.phones + counts.postcodes + counts.ids;
  return { scrubbed: out, counts, totalRedactions };
}

export function auditDignityFraming(text) {
  const input = String(text ?? '');
  const checks = [
    { re: /\bbeneficiar(?:y|ies)\b/gi, term: 'beneficiary/beneficiaries', suggestion: 'participant / community partner' },
    { re: /\bbenefactor(?:s)?\b/gi, term: 'benefactor(s)', suggestion: 'supporter / stakeholder / partner' },
    { re: /\bcharity\s+recipient(?:s)?\b/gi, term: 'charity recipient', suggestion: 'co-curator / participant' },
    { re: /\bhard[- ]to[- ]reach\b/gi, term: 'hard-to-reach', suggestion: 'previously disengaged / underserved audience' },
  ];
  const flags = [];
  for (const c of checks) {
    if (c.re.test(input)) {
      flags.push({ term: c.term, suggestion: c.suggestion });
    }
  }
  return {
    compliant: flags.length === 0,
    flags,
    summary: flags.length === 0
      ? 'Dignity-first Brief §4 framing PASS (uses partner / stakeholder / participant terminology).'
      : `Flagged ${flags.length} deficit-framing term(s) per Brief §4 ethical standard.`,
  };
}

export function neutralizeCsvCell(value) {
  const raw = String(value ?? '').replace(/\r\n/g, ' ').replace(/[\r\n]/g, ' ');
  const trimmedStart = raw.replace(/^[\t ]+/, '');
  const dangerous = /^[=+\-@\t\r]/.test(raw) || /^[=+\-@]/.test(trimmedStart);
  const safe = dangerous ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildSafeCsv(headers, rows) {
  const lines = [headers.map(neutralizeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(neutralizeCsvCell).join(','));
  }
  return lines.join('\n');
}

export function validateVaultPath(relPath) {
  const raw = String(relPath ?? '');
  if (!raw.trim()) {
    return { ok: false, reason: 'Empty document path rejected.' };
  }
  if (raw.includes('\0') || /%00/i.test(raw)) {
    return { ok: false, reason: 'Null-byte injection rejected.' };
  }
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return { ok: false, reason: 'Malformed percent-encoding rejected.' };
  }
  if (/^[A-Za-z]:|^\/|^\\/.test(decoded)) {
    return { ok: false, reason: 'Absolute or drive-letter path rejected.' };
  }
  const normalized = decoded.replace(/\\/g, '/');
  const segments = normalized.split('/');
  if (segments.some((s) => s === '..' || s === '.' || s === '')) {
    return { ok: false, reason: 'Path traversal or empty segment rejected.' };
  }
  const allowedRoots = new Set(['plans', 'surveys', 'reports', 'case_studies']);
  if (!allowedRoots.has(segments[0])) {
    return { ok: false, reason: `Root "${segments[0]}" outside approved DHT evidence vault (plans, surveys, reports, case_studies).` };
  }
  return { ok: true, normalized, reason: `Verified safe relative vault path: ${normalized}` };
}

export function verifyEvaluationDag(nodes = EVALUATION_DAG) {
  if (!Array.isArray(nodes) || nodes.length === 0) {
    return { valid: false, reason: 'DAG must contain at least one node.', order: [] };
  }
  if (nodes.length > 2000) {
    return { valid: false, reason: 'DAG exceeds bounded 2,000-node safety limit.', order: [] };
  }
  const forbidden = new Set(['__proto__', 'constructor', 'prototype']);
  const byId = Object.create(null);
  for (const n of nodes) {
    const id = String(n?.id ?? '');
    if (!id || forbidden.has(id)) {
      return { valid: false, reason: `Forbidden or empty node identifier: ${id}`, order: [] };
    }
    if (byId[id]) {
      return { valid: false, reason: `Duplicate node identifier: ${id}`, order: [] };
    }
    byId[id] = n;
  }

  const inDegree = Object.create(null);
  const adj = Object.create(null);
  for (const n of nodes) {
    inDegree[n.id] = 0;
    adj[n.id] = [];
  }
  for (const n of nodes) {
    for (const dep of n.deps || []) {
      const d = String(dep);
      if (forbidden.has(d) || !byId[d]) {
        return { valid: false, reason: `Unknown or forbidden dependency "${d}" on node "${n.id}".`, order: [] };
      }
      adj[d].push(n.id);
      inDegree[n.id] += 1;
    }
  }

  const queue = [];
  for (const n of nodes) {
    if (inDegree[n.id] === 0) queue.push(n.id);
  }
  const order = [];
  while (queue.length > 0) {
    const curr = queue.shift();
    order.push(curr);
    for (const nxt of adj[curr]) {
      inDegree[nxt] -= 1;
      if (inDegree[nxt] === 0) queue.push(nxt);
    }
  }

  if (order.length !== nodes.length) {
    return { valid: false, reason: 'Cycle detected in evaluation DAG.', order: [] };
  }
  return { valid: true, reason: `Acyclic DAG verified (${order.length} nodes).`, order };
}

export function summarizePaymentLedger(schedule = PAYMENT_SCHEDULE) {
  let totalDays = 0;
  let totalFee = 0;
  let totalAllowance = 0;
  const rows = schedule.map((m) => {
    const fee = m.days * m.rate;
    const total = fee + m.visitAllowance;
    totalDays += m.days;
    totalFee += fee;
    totalAllowance += m.visitAllowance;
    return { ...m, fee, total };
  });
  const grandTotal = totalFee + totalAllowance;
  return {
    rows,
    totalDays,
    totalFee,
    totalAllowance,
    grandTotal,
    headroomBelowCap: BRIEF_BUDGET_CAP_GBP - grandTotal,
    withinCap: grandTotal <= BRIEF_BUDGET_CAP_GBP,
  };
}
