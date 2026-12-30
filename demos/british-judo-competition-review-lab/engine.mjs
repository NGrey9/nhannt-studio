// Deterministic domestic competition review engine for British Judo Association (ITT Dec 2026)
// Built verbatim from Appendix 5 Competition Survey (n=689) & Appendix 6 Pathway Review (2025/26).

export const VAULT_ROOT = 'BritishJudo-CompReview/';
export const MAX_DAG_NODES = 2000;

export const MOTIVATION_LABELS = Object.freeze([
  { key: 'enjoyment', label: 'Enjoyment / love of sport', implication: 'Protect positive festival atmosphere & shorter event days.' },
  { key: 'gradings', label: 'Gradings / progression', implication: 'Link competition outcomes clearly to Kyu/Dan progression & calendars.' },
  { key: 'community', label: 'Friends / community', implication: 'Expand local inter-club team & friendly randori events.' },
  { key: 'coaching', label: 'Coaching / mentoring', implication: 'Involve club coaches in format design & mat-side CPD.' },
  { key: 'competitions', label: 'Competitions', implication: 'Core target: re-engage 8.8% Unsure group with non-elimination entry tiers.' },
  { key: 'courses', label: 'Courses & learning', implication: 'Pair competition days with referee/table-official upskilling.' },
  { key: 'family', label: 'Family involvement', implication: 'Control family multi-entry fees, travel distance & predictable weight-wave times.' },
]);

// Verbatim Appendix 5 counts (pp. 2-3)
export const SURVEY_COHORTS = Object.freeze({
  all: {
    label: 'All Survey Respondents (n = 689)',
    n: 689,
    counts: { enjoyment: 463, gradings: 347, community: 322, coaching: 270, competitions: 233, courses: 166, family: 127 },
    note: 'Baseline Appendix 5 sample (689 of 25,537 surveyed = 2.7%). Caution: 85.8% stated 2-year intention exceeds actual 56% BJA Nov 2025 retention.',
  },
  lt1: {
    label: 'Tenure: Less than 1 year (n = 158)',
    n: 158,
    counts: { enjoyment: 105, gradings: 96, community: 66, coaching: 46, competitions: 51, courses: 39, family: 18 },
    note: 'Newcomers value gradings (60.8%) & enjoyment (66.5%); early welcoming festival events are vital to convert first-year members.',
  },
  y1_3: {
    label: 'Tenure: 1-3 years (n = 157)',
    n: 157,
    counts: { enjoyment: 101, gradings: 91, community: 83, coaching: 44, competitions: 61, courses: 35, family: 37 },
    note: 'Competition motivation climbs to 38.9% alongside community (52.9%) and family involvement (23.6%).',
  },
  y3_5: {
    label: 'Tenure: 3-5 years (n = 64)',
    n: 64,
    counts: { enjoyment: 45, gradings: 39, community: 33, coaching: 20, competitions: 28, courses: 11, family: 11 },
    note: 'Peak competition retention window (43.8%!) paired with 60.9% gradings — prime stage for Level 2-3 transition clarity.',
  },
  y5p: {
    label: 'Tenure: 5+ years (n = 310)',
    n: 310,
    counts: { enjoyment: 212, gradings: 121, community: 140, coaching: 160, competitions: 93, courses: 81, family: 61 },
    note: 'Long-term veterans pivot toward coaching/mentoring (51.6%) and veterans/masters events; vital pool for officiating workforce.',
  },
  unsure: {
    label: 'Retention Intention: Unsure (n = 57)',
    n: 57,
    counts: { enjoyment: 26, gradings: 23, community: 22, coaching: 19, competitions: 5, courses: 8, family: 11 },
    note: 'CRITICAL GAP: Unsure members still enjoy judo (45.6%) yet competition engagement collapses to just 8.8% (5/57) — highest ROI turnaround segment!',
  },
  unlikely: {
    label: 'Retention Intention: Unlikely / Very Unlikely (n = 41)',
    n: 41,
    counts: { enjoyment: 24, gradings: 22, community: 15, coaching: 12, competitions: 14, courses: 11, family: 6 },
    note: 'Unlikely group flags governance/national direction (40-45%) and blocked/unclear progression pathways (25-30%) in Appendix 5 Sec. 5.2.',
  },
});

export const FRICTION_CARDS = Object.freeze([
  {
    title: 'Unsure Cohort Competition Cliff',
    detail: 'Only 8.8% (5/57) of Unsure members cite competitions as a staying driver vs. 36.2% of Likely members — proving better entry formats can lift retention.',
    badge: 'Appendix 5 Sec. 4.1',
    badgeClass: 'badge-crimson',
  },
  {
    title: 'Family Spend & Travel Pressure',
    detail: '46.4% of Pathway respondents spend >= £3,000/yr (7.1% over £10,000/yr). Regional spread & lower local fees are urgent equity priorities.',
    badge: 'Appendix 6 p. 4',
    badgeClass: 'badge-ochre',
  },
  {
    title: 'Long Waits & Early Elimination',
    detail: 'Parents, athletes, coaches & staff unanimously urge festival-based early formats, predictable weight-wave timings & more mat time per event.',
    badge: 'Appendix 6 p. 15',
    badgeClass: 'badge-navy',
  },
  {
    title: 'Inclusion & Adaptive Access',
    detail: 'Respondents request dedicated local & regional pathways for lower-kyu adults, veterans/masters, women/girls, adaptive, VI & deaf judoka.',
    badge: 'ITT Pillar 3 EDI',
    badgeClass: 'badge-pine',
  },
]);

export const COMPETITION_LEVELS = Object.freeze([
  {
    title: 'Level 1: Club & Festival Events',
    detail: '80-150 judoka; welcoming local entry point for children, lower-kyu adults, adaptive & non-point-scoring friendly formats.',
    meta: 'Priority: Festival Pools & Max Mat Time',
    accent: 'pine',
  },
  {
    title: 'Level 2: Area & Development',
    detail: '150-300 judoka across 9 English Areas & Home Nations; bridges club judo into structured age/weight/grade competition.',
    meta: 'Priority: Calendar De-Clash & Regional Spread',
    accent: '',
  },
  {
    title: 'Level 3: National Ranking & Open',
    detail: '300-600 judoka; prepares cadet, junior & senior pathway athletes for Home Nation & GB selection standards.',
    meta: 'Priority: Transparent Points & Grading Links',
    accent: 'ochre',
  },
  {
    title: 'Level 4: National Championships',
    detail: '600-1,000+ competitors across multiple mats; flagship BJA showcase preparing judoka & officials for EJU/IJF/IBSA events.',
    meta: 'Priority: Digital Broadcast & Event Experience',
    accent: 'crimson',
  },
]);

export const EIGHT_PILLARS = Object.freeze([
  { title: '1. Structure & Calendar', detail: 'Assess Levels 1-4, grading & points rules to eliminate fixture clashes and overcrowding.' },
  { title: '2. Organisers & Models', detail: 'Consult progressive UK event providers & benchmark top overseas judo federations.' },
  { title: '3. Inclusion & EDI', detail: 'Remove barriers for adaptive, visually impaired, deaf, veteran, female & lower-income judoka.' },
  { title: '4. Staffing & Workforce', detail: 'Define BJA competition leadership roles plus volunteer referee & table-official pipelines.' },
  { title: '5. Financial Sustainability', detail: 'Balance venue/licensing viability for clubs & Areas with affordable family entry fees.' },
  { title: '6. Event Experience & Digital', detail: 'Modernise online entry, calendar filtering by age/level, live mat queues & spectator coverage.' },
  { title: '7. Tournament Handbook', detail: 'Audit Oct 2025 Handbook regulations: clear Retain / Revise / Replace recommendations.' },
  { title: '8. Delivering Change', detail: 'Map change champions, behavioural shifts, governance tweaks & low-risk regional pilots.' },
]);

export const SIX_DELIVERABLES = Object.freeze([
  { name: '1. Independent Review & Findings', detail: 'Evidence-based assessment of what works well, gaps & root causes across GB.' },
  { name: '2. Retain / Change / Remove / Introduce', detail: 'Specific structural, format & Tournament Handbook decisions tied to BJA Strategy.' },
  { name: '3. Proposed Strategic Direction', detail: 'Clear design principles & priorities ready for BJA to author its Competition Strategy.' },
  { name: '4. Implementation & Change Advice', detail: 'Stakeholder influence map, governance/workforce enablers & pilot candidates.' },
  { name: '5. Prioritised Roadmap & Metrics', detail: 'Sequenced short/medium/long-term actions, indicative resource needs & retention KPIs.' },
  { name: '6. Final Report (.docx) & Presentation', detail: 'Plain-English Word document ready for BJA design (zero graphic design cost) + Board deck.' },
]);

export const OVERSEAS_BENCHMARKS = Object.freeze([
  { title: 'France (FFJDA) & Netherlands (JBN) — Youth Mat-Time Pools', note: 'Guaranteed 3-4 contest festival pools at junior/kyu levels build technique-first confidence and sustain massive domestic club bases.' },
  { title: 'Japan (AJJF) — Team & Inter-Club Randori Culture', note: 'Prioritises team spirit, frequent low-cost local shiai, and age-appropriate non-elimination progression that keeps lifelong members active.' },
  { title: 'UK Multi-Sport Best Practice (British Swimming / Cycling / Athletics)', note: 'Staggered digital wave scheduling, transparent tiered licensing fees, and unified online entry/filtering portals reduce parent wait times.' },
]);

export const CONSULTATION_COHORTS = Object.freeze([
  { cohort: '9 English Areas & Regional Chairs', n: 12, support: 10 },
  { cohort: 'Home Nations (Scotland, Wales, NI Judo)', n: 9, support: 8 },
  { cohort: 'Club & Independent Competition Organisers', n: 22, support: 18 },
  { cohort: 'Licensed Referees, Table Officials & Coaches', n: 18, support: 15 },
  { cohort: 'Judoka, Parents & Adaptive/VI Representatives', n: 26, support: 23 },
  { cohort: 'Confidential BJA Commission Sub-Group (Small Cell)', n: 4, support: 3 },
]);

export const REVIEW_DAG_TASKS = Object.freeze([
  { id: 'T1', label: 'Kick-Off (15 Feb), Handbook & Appendices 1-6 Audit', window: 'Wks 1-2 (Feb)', days: 2.0, deps: [] },
  { id: 'T2', label: 'Stakeholder Consultation Guide & Sampling Approval', window: 'Wk 2 (Feb)', days: 1.0, deps: ['T1'] },
  { id: 'T3', label: 'Consult 9 English Areas, 3 Home Nations & Organisers', window: 'Wks 3-6 (Mar)', days: 3.5, deps: ['T2'] },
  { id: 'T4', label: 'EDI Focus Groups (Adaptive/VI/Deaf/Veterans) & Coaches', window: 'Wks 5-7 (Mar-Apr)', days: 2.0, deps: ['T2'] },
  { id: 'T5', label: 'UK Multi-Sport & Overseas Judo Benchmarking (FFJDA/JBN)', window: 'Wks 6-8 (Apr)', days: 1.5, deps: ['T1'] },
  { id: 'T6', label: 'Financial Sustainability, Workforce & Handbook Audit', window: 'Wks 8-10 (Apr)', days: 2.0, deps: ['T3', 'T4', 'T5'] },
  { id: 'T7', label: 'Draft Findings, Retain/Change Matrix & Pilot Roadmap', window: 'Wks 11-13 (May)', days: 2.0, deps: ['T6'] },
  { id: 'T8', label: 'Final Word (.docx) Report & Board Presentation (1 Jun)', window: 'Wks 14-15 (Jun 1)', days: 1.0, deps: ['T7'] },
]);

export const CONTRAST_PAIRS = Object.freeze([
  { label: 'Ink on Card (#121722 / #FFFFFF)', fg: '#121722', bg: '#FFFFFF' },
  { label: 'Ink on Tatami Stone (#121722 / #F6F5F0)', fg: '#121722', bg: '#F6F5F0' },
  { label: 'Ink on Stone Tint (#121722 / #EBE9DF)', fg: '#121722', bg: '#EBE9DF' },
  { label: 'Muted Slate on Card (#343C4D / #FFFFFF)', fg: '#343C4D', bg: '#FFFFFF' },
  { label: 'Muted Slate on Tint (#343C4D / #EBE9DF)', fg: '#343C4D', bg: '#EBE9DF' },
  { label: 'Hero White on Judo Navy (#FFFFFF / #0B2453)', fg: '#FFFFFF', bg: '#0B2453' },
  { label: 'Hero Subtext on Judo Navy (#E3EBFA / #0B2453)', fg: '#E3EBFA', bg: '#0B2453' },
  { label: 'Crimson Accent on Card (#8F1126 / #FFFFFF)', fg: '#8F1126', bg: '#FFFFFF' },
  { label: 'Pine Badge Text (#145032 / #E3F3EA)', fg: '#145032', bg: '#E3F3EA' },
  { label: 'Ochre Badge Text (#6E4300 / #FDF2E2)', fg: '#6E4300', bg: '#FDF2E2' },
]);

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getCohortBreakdown(cohortKey = 'all') {
  const c = SURVEY_COHORTS[cohortKey] ?? SURVEY_COHORTS.all;
  const all = SURVEY_COHORTS.all;
  const items = MOTIVATION_LABELS.map((m) => {
    const count = c.counts[m.key];
    const pct = Number(((count / c.n) * 100).toFixed(1));
    const allPct = Number(((all.counts[m.key] / all.n) * 100).toFixed(1));
    const delta = Number((pct - allPct).toFixed(1));
    return { ...m, count, pct, allPct, delta };
  });
  return { cohort: c, items };
}

export function modelEventSustainability({
  level = 'L2',
  format = 'festival',
  feeGbp = 24,
  entries = 210,
  staggered = true,
  inclusive = true,
} = {}) {
  const safeFee = Math.max(12, Math.min(55, Number(feeGbp) || 24));
  const safeEntries = Math.max(60, Math.min(850, Number(entries) || 210));

  const tierCosts = {
    L1: { fixedCost: 1100, perEntry: 4.5, baseWait: 75 },
    L2: { fixedCost: 2650, perEntry: 6.0, baseWait: 115 },
    L3: { fixedCost: 5800, perEntry: 7.5, baseWait: 145 },
    L4: { fixedCost: 12500, perEntry: 9.0, baseWait: 170 },
  };
  const cfg = tierCosts[level] ?? tierCosts.L2;

  const grossRev = safeEntries * safeFee;
  const inclusiveAdj = inclusive ? 220 : 0;
  const totalCost = Math.round(cfg.fixedCost + safeEntries * cfg.perEntry + inclusiveAdj);
  const netSurplus = Math.round(grossRev - totalCost);

  const minContests = format === 'festival' ? 3.5 : format === 'repechage' ? 2.0 : 1.0;
  const estWaitMins = staggered ? Math.round(cfg.baseWait * 0.52) : cfg.baseWait;

  const affordability =
    safeFee <= 22 ? 'Highly Accessible' : safeFee <= 32 ? 'Balanced Value' : 'High Cost Barrier (Risk to Families)';

  const handbookAction =
    format === 'knockout' && (level === 'L1' || level === 'L2')
      ? 'REPLACE: Straight elimination at Levels 1-2 causes harsh early exits; mandate festival/pool-to-pool minimums (3+ contests).'
      : netSurplus < 0
        ? 'REVISE LICENSING/VENUE MODEL: Event runs a deficit; consider shared Area mat-hubs or tiered licensing relief.'
        : !staggered
          ? 'REVISE SCHEDULING: Adopt staggered online weight-group weigh-in waves to halve competitor/family wait times.'
          : 'RETAIN & SCALE: Financially sustainable, high mat-time, low-wait format aligned to BJA Strategy & Pathway Review.';

  return {
    grossRev,
    totalCost,
    netSurplus,
    minContests,
    estWaitMins,
    affordability,
    handbookAction,
  };
}

export function wilsonCI(successes, total, z = 1.959963984540054) {
  const n = Number(total);
  const k = Number(successes);
  if (!Number.isFinite(n) || n <= 0 || !Number.isFinite(k) || k < 0 || k > n) {
    return { suppressed: true, reason: 'Invalid sample', n: 0, rate: null, low: null, high: null };
  }
  if (n < 5) {
    return { suppressed: true, reason: 'Suppressed (n < 5 UK GDPR guard)', n, rate: null, low: null, high: null };
  }
  const p = k / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const centre = (p + z2 / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  return {
    suppressed: false,
    reason: 'Published (n >= 5)',
    n,
    rate: Number((p * 100).toFixed(1)),
    low: Number((Math.max(0, centre - margin) * 100).toFixed(1)),
    high: Number((Math.min(1, centre + margin) * 100).toFixed(1)),
  };
}

export function sanitizeCsvCell(value) {
  const raw = String(value ?? '');
  const dangerous = /(?:^|[\r\n])[\t\v\f ]*[=+\-@]/.test(raw) || /^[\t\r\n]/.test(raw);
  let flattened = raw.replace(/\r\n|\r|\n/g, ' ');
  if (dangerous) {
    flattened = `'${flattened}`;
  }
  return `"${flattened.replace(/"/g, '""')}"`;
}

export function buildSafeCsv(rows) {
  return rows.map((r) => r.map((c) => sanitizeCsvCell(c)).join(',')).join('\r\n');
}

export function scrubBjaPii(text) {
  let out = String(text ?? '');
  let redactions = 0;
  const patterns = [
    { re: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, token: '[REDACTED_EMAIL]' },
    { re: /\bBJA-\d{5,8}\b/g, token: '[REDACTED_BJA_LICENCE]' },
    { re: /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/g, token: '[REDACTED_UK_POSTCODE]' },
    { re: /(?:\+44\s?|0)(?:7\d{3}|1\d{2,4}|2\d{1,3})[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g, token: '[REDACTED_UK_PHONE]' },
  ];
  for (const { re, token } of patterns) {
    out = out.replace(re, () => {
      redactions += 1;
      return token;
    });
  }
  return { scrubbed: out, redactions };
}

export function validateVaultPath(candidatePath) {
  const raw = String(candidatePath ?? '');
  if (!raw || raw.length > 260) {
    return { valid: false, reason: 'Blocked: empty or excessive path length (>260 chars).' };
  }
  if (/[\x00-\x1f\x7f]/.test(raw)) {
    return { valid: false, reason: 'Blocked: control character or null byte detected.' };
  }
  if (/\\/.test(raw) || /^[a-zA-Z]:/.test(raw) || raw.startsWith('//')) {
    return { valid: false, reason: 'Blocked: backslash, drive letter, or UNC escape.' };
  }
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return { valid: false, reason: 'Blocked: malformed percent-encoding.' };
  }
  if (/(?:^|\/)\.\.(?:\/|$)/.test(raw) || /(?:^|\/)\.\.(?:\/|$)/.test(decoded) || /\\/.test(decoded)) {
    return { valid: false, reason: 'Blocked: parent-directory path traversal (..).' };
  }
  if (!raw.startsWith(VAULT_ROOT) || !decoded.startsWith(VAULT_ROOT)) {
    return { valid: false, reason: `Blocked: path escapes review vault (${VAULT_ROOT}).` };
  }
  if (!/^[A-Za-z0-9/_ .-]+$/.test(decoded)) {
    return { valid: false, reason: 'Blocked: disallowed special characters in filename.' };
  }
  return { valid: true, normalized: decoded, reason: 'Approved: confined inside British Judo Consultation Vault.' };
}

export function validateReviewDag(tasks) {
  if (!Array.isArray(tasks)) {
    return { ok: false, reason: 'Task list must be an array.', order: [], totalDays: 0 };
  }
  if (tasks.length > MAX_DAG_NODES) {
    return { ok: false, reason: `Bounded DAG limit exceeded (${tasks.length} > ${MAX_DAG_NODES}).`, order: [], totalDays: 0 };
  }
  const forbidden = new Set(['__proto__', 'constructor', 'prototype']);
  const nodes = Object.create(null);
  const inDeg = Object.create(null);
  const adj = Object.create(null);

  for (const t of tasks) {
    const id = String(t?.id ?? '');
    if (!id || forbidden.has(id)) {
      return { ok: false, reason: `Blocked unsafe or prototype-pollution node ID: ${id}`, order: [], totalDays: 0 };
    }
    if (nodes[id]) {
      return { ok: false, reason: `Duplicate task ID: ${id}`, order: [], totalDays: 0 };
    }
    nodes[id] = t;
    inDeg[id] = 0;
    adj[id] = [];
  }

  for (const t of tasks) {
    const id = String(t.id);
    const deps = Array.isArray(t.deps) ? t.deps : [];
    for (const d of deps) {
      const depId = String(d);
      if (forbidden.has(depId) || !nodes[depId]) {
        return { ok: false, reason: `Invalid or missing dependency "${depId}" on "${id}".`, order: [], totalDays: 0 };
      }
      adj[depId].push(id);
      inDeg[id] += 1;
    }
  }

  const q = [];
  for (const id of Object.keys(nodes)) {
    if (inDeg[id] === 0) q.push(id);
  }
  const order = [];
  let head = 0;
  while (head < q.length) {
    const curr = q[head++];
    order.push(curr);
    for (const nxt of adj[curr]) {
      inDeg[nxt] -= 1;
      if (inDeg[nxt] === 0) q.push(nxt);
    }
  }
  if (order.length !== tasks.length) {
    return { ok: false, reason: 'Cycle detected in 15-week review DAG.', order: [], totalDays: 0 };
  }
  const totalDays = Number(tasks.reduce((acc, t) => acc + (Number(t.days) || 0), 0).toFixed(1));
  return { ok: true, reason: `Valid acyclic DAG (${order.length} work packages, ${totalDays} Principal Days through 1 Jun 2027).`, order, totalDays };
}

function srgbLinear(c255) {
  const s = c255 / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex) {
  const clean = String(hex ?? '').replace('#', '').trim();
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.2126 * srgbLinear(r) + 0.7152 * srgbLinear(g) + 0.0722 * srgbLinear(b);
}

export function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export function auditContrastPalette() {
  return CONTRAST_PAIRS.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, aaa: ratio >= 7.0 };
  });
}
