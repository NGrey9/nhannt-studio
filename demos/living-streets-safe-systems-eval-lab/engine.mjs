// Deterministic complex-systems evaluation engine for Living Streets & Transport Scotland
// Safe Systems and Urban Infrastructure Project (to 15 October 2027). Zero dependencies.

export const VAULT_ROOT = 'LivingStreets-SafeSystems-Eval/';
export const MAX_DAG_NODES = 2000;

export const INTERNATIONAL_BENCHMARKS = Object.freeze([
  {
    id: 'oslo',
    city: 'Oslo (Norway)',
    pillars: ['roads', 'speeds', 'wheeling', 'leadership'],
    transferability: 'High',
    intervention: 'Vision Zero car-free core, physical parking removal & School Heart Zones',
    outcome: 'Achieved 0 pedestrian & cyclist fatalities in 2019; sustained urban KSI collapse',
    ukContrast: 'Replaces advisory signs with physical space reallocation and binding municipal Vision Zero targets',
    ksiImpact: 94,
    scotlandFit: 86,
  },
  {
    id: 'helsinki',
    city: 'Helsinki (Finland)',
    pillars: ['roads', 'speeds', 'wheeling'],
    transferability: 'High',
    intervention: 'Default 30 km/h urban speed limits, raised zebra crossings & narrowed carriageways',
    outcome: '0 pedestrian deaths recorded in 2019; dramatic reduction in severe collision kinetic energy',
    ukContrast: 'Pairs 20mph/30km/h speed limits with self-enforcing raised street geometry at every junction',
    ksiImpact: 91,
    scotlandFit: 90,
  },
  {
    id: 'utrecht',
    city: 'Utrecht (Netherlands)',
    pillars: ['roads', 'wheeling', 'leadership'],
    transferability: 'Moderate',
    intervention: 'Sustainable Safety (Duurzaam Veilig) hierarchy & continuous footways across side streets',
    outcome: 'Systematically separates fast motor traffic from everyday walking, wheeling & cycling',
    ukContrast: 'Treats crossing side roads as continuous pedestrian footways rather than kerb-drop vehicle giveaways',
    ksiImpact: 92,
    scotlandFit: 78,
  },
  {
    id: 'pontevedra',
    city: 'Pontevedra (Spain)',
    pillars: ['roads', 'speeds', 'wheeling', 'leadership'],
    transferability: 'Moderate',
    intervention: 'Pedestrian-priority urban core with through-traffic filtering & 10-30 km/h zones',
    outcome: '0 urban road deaths since 2011 alongside major growth in footfall and local retail vitality',
    ukContrast: 'Reverses vehicle-throughput hierarchy in favour of place quality and universal step-free liveability',
    ksiImpact: 95,
    scotlandFit: 72,
  },
  {
    id: 'paris',
    city: 'Paris (France)',
    pillars: ['roads', 'wheeling', 'leadership'],
    transferability: 'High',
    intervention: '300+ Rues aux Ecoles (School Streets), filtered permeability & rapid tactical-to-permanent builds',
    outcome: 'Rapidly cut child exposure to motor traffic and normalised low-speed neighbourhood streets',
    ukContrast: 'Compresses multi-year TRO consultation cycles via structured trial-to-permanent street redesign',
    ksiImpact: 85,
    scotlandFit: 88,
  },
  {
    id: 'hoboken',
    city: 'Hoboken (USA)',
    pillars: ['roads', 'speeds', 'wheeling'],
    transferability: 'High',
    intervention: 'Systematic junction daylighting (kerb extensions, bollards & clear sightlines) across every corner',
    outcome: '7+ consecutive years with 0 pedestrian fatalities via low-cost high-coverage physical measures',
    ukContrast: 'Enforces physical corner clearance rather than relying solely on paint-only double yellow lines',
    ksiImpact: 89,
    scotlandFit: 92,
  },
]);

export const SCOTTISH_FRICTION_POINTS = Object.freeze([
  {
    title: 'Side-Road Junction Priority',
    detail: 'Prevailing UK kerb radii encourage fast vehicle turns across pedestrian desire lines; continuous footways & daylighting directly lower KSI risk.',
    badge: 'High RSF Leverage',
    badgeClass: 'badge-pine',
  },
  {
    title: '20mph Enforcement vs. Design',
    detail: 'Sign-only 20mph zones rely on driver compliance; Safe Systems geometry makes low speed physically self-explaining.',
    badge: 'Core Engineering Shift',
    badgeClass: 'badge-navy',
  },
  {
    title: 'Wheeling & Accessibility Gaps',
    detail: 'Pavement parking, tactile clutter, and unraised crossings disproportionately exclude wheelchair users, older pedestrians, and families.',
    badge: 'Equity & Inclusion',
    badgeClass: 'badge-terracotta',
  },
  {
    title: 'Siloed Systems Leadership',
    detail: 'Road safety, active travel, and placemaking sit across separate budgets; systems leadership aligns Transport Scotland & SCOTS norms.',
    badge: 'Systems Change Target',
    badgeClass: 'badge-plum',
  },
]);

export const EVALUATION_LENSES = Object.freeze([
  {
    title: '1. Systems Leadership Influence',
    detail: 'Tests whether Transport Scotland leaders shift mental models, policy framing, and Road Safety Framework priorities toward Safe System urban street redesign.',
    meta: 'Contribution Analysis + Six Conditions',
    accent: '',
  },
  {
    title: '2. International-to-Scotland Fit',
    detail: 'Assesses how rigorously international street practices are translated for Scottish legislation, winter maintenance, local authority budgets, and wheeling needs.',
    meta: 'Policy Transferability Audit',
    accent: 'terracotta',
  },
  {
    title: '3. Process & Output Accountability',
    detail: 'Verifies whether Living Streets delivered proposed activities, events, and stakeholder engagements on schedule and demonstrates clear value for Transport Scotland.',
    meta: 'Grant Fidelity & VfM Tracking',
    accent: 'pine',
  },
  {
    title: '4. Quarterly Critical-Friend Learning',
    detail: 'Delivers pragmatic independent challenge on project design, management, and delivery at quarterly reflection sessions while adaptations still matter.',
    meta: '4 Formative Sessions (to Oct 2027)',
    accent: 'plum',
  },
]);

export const SCOPE_PILLARS = Object.freeze([
  {
    num: 'Pillar 01',
    title: 'Complex Systems & Leadership Outcomes',
    detail: 'Independently evaluates how effectively the project shifts systems leadership within Transport Scotland and wider UK road-safety networks, distinguishing project contribution from external policy tailwinds.',
  },
  {
    num: 'Pillar 02',
    title: 'Process Fidelity & Funder Accountability',
    detail: 'Audits delivery of proposed grant activities, international evidence reviews, stakeholder knowledge-exchange events, and resource stewardship for Transport Scotland.',
  },
  {
    num: 'Pillar 03',
    title: 'Critical-Friend Organisational Learning',
    detail: 'Participates actively in quarterly Living Streets review and reflection sessions, offering constructive challenge on project design, risk management, and stakeholder strategy.',
  },
]);

export const EVIDENCE_SOURCES = Object.freeze([
  { source: '1. Project Planning & Delivery Docs', method: 'Baseline Theory of Change & activity-vs-plan fidelity ledger updated quarterly.' },
  { source: '2. Review of International Approaches', method: 'Structured appraisal of evidence quality, KSI attribution & Scottish street transferability.' },
  { source: '3. Living Streets Project Team Interviews', method: 'Semi-structured formative interviews & quarterly critical-friend reflection workshops.' },
  { source: '4. Stakeholder Engagement Records', method: 'Network reach, sectoral mix (TS, local authorities, SCOTS, wheeling groups) & influence tracing.' },
  { source: '5. Selected External Stakeholder Interviews', method: 'Confidential Chatham House KIIs with Transport Scotland & UK/Scottish practitioners (n<5 guarded).' },
  { source: '6. Draft Final Project Report', method: 'Independent critical review prior to publication ensuring actionable RSF recommendations.' },
]);

export const QUARTERLY_SESSIONS = Object.freeze([
  { q: 'Q1 Review (Feb 2027) — Inception & Systems Map', note: 'Agree evaluation rubric, refine Theory of Change for Transport Scotland systems leadership, and validate stakeholder sampling.' },
  { q: 'Q2 Review (May 2027) — International Evidence Challenge', note: 'Test early findings from international street benchmarks for Scottish feasibility, wheeling accessibility, and engineering counter-arguments.' },
  { q: 'Q3 Review (Jul 2027) — Stakeholder Influence & Process Check', note: 'Synthesise mid-point Transport Scotland & local-authority interviews; recommend mid-course adjustments ahead of dissemination events.' },
  { q: 'Q4 Review (Sep-Oct 2027) — Draft Report & Final Synthesis', note: 'Challenge draft final project report, verify outcomes against Road Safety Framework goals, and deliver final evaluation report by 15 Oct 2027.' },
]);

export const STAKEHOLDER_COHORTS = Object.freeze([
  { cohort: 'Transport Scotland Policy & Road Safety Officials', n: 8, shifted: 6 },
  { cohort: 'Scottish Local Authority Road Engineers (SCOTS)', n: 14, shifted: 10 },
  { cohort: 'Walking, Wheeling & Disability Access Advocates', n: 12, shifted: 11 },
  { cohort: 'Urban Planners & Active Travel Practitioners', n: 10, shifted: 8 },
  { cohort: 'Dissemination Event Attendees (Survey Pulse)', n: 28, shifted: 23 },
  { cohort: 'Senior Executive Ministerial Briefing (Small Cell)', n: 3, shifted: 2 },
]);

export const EVALUATION_DAG = Object.freeze([
  { id: 'M1', label: 'Inception Meeting, Systems Map & Evaluation Plan', timing: 'Jan-Feb 2027', days: 2.0, deps: [] },
  { id: 'M2', label: 'Q1 Review & Reflection Session + Baseline Doc Audit', timing: 'Feb 2027', days: 1.5, deps: ['M1'] },
  { id: 'M3', label: 'International Street Approaches Evidence Appraisal', timing: 'Mar-Apr 2027', days: 2.0, deps: ['M2'] },
  { id: 'M4', label: 'Q2 Review & Reflection Session (Design Challenge)', timing: 'May 2027', days: 1.5, deps: ['M3'] },
  { id: 'M5', label: 'Wave 1 Interviews (Living Streets Team & Stakeholders)', timing: 'Jun 2027', days: 2.0, deps: ['M4'] },
  { id: 'M6', label: 'Q3 Review & Reflection + Engagement Records Synthesis', timing: 'Jul 2027', days: 1.5, deps: ['M5'] },
  { id: 'M7', label: 'Wave 2 Systems-Leadership Interviews & Event Audit', timing: 'Aug 2027', days: 2.0, deps: ['M6'] },
  { id: 'M8', label: 'Independent Review of Draft Final Project Report', timing: 'Sep 2027', days: 1.0, deps: ['M7'] },
  { id: 'M9', label: 'Q4 Reflection, Final Evaluation Report & Exec Slide Pack', timing: 'By 15 Oct 2027', days: 1.5, deps: ['M8'] },
]);

export const CONTRAST_PAIRS = Object.freeze([
  { label: 'Asphalt Ink on Card (#181A1F / #FFFFFF)', fg: '#181A1F', bg: '#FFFFFF' },
  { label: 'Asphalt Ink on Sandstone (#181A1F / #F6F5F2)', fg: '#181A1F', bg: '#F6F5F2' },
  { label: 'Asphalt Ink on Stone Tint (#181A1F / #ECEAE3)', fg: '#181A1F', bg: '#ECEAE3' },
  { label: 'Muted Slate on Card (#3A3F4A / #FFFFFF)', fg: '#3A3F4A', bg: '#FFFFFF' },
  { label: 'Muted Slate on Stone Tint (#3A3F4A / #ECEAE3)', fg: '#3A3F4A', bg: '#ECEAE3' },
  { label: 'Hero White on Civic Navy (#FFFFFF / #1C355E)', fg: '#FFFFFF', bg: '#1C355E' },
  { label: 'Hero Subtext on Civic Navy (#E7EEF8 / #1C355E)', fg: '#E7EEF8', bg: '#1C355E' },
  { label: 'Terracotta Text on Card (#8A2B11 / #FFFFFF)', fg: '#8A2B11', bg: '#FFFFFF' },
  { label: 'Pine Badge Text (#154D32 / #E3F3EA)', fg: '#154D32', bg: '#E3F3EA' },
  { label: 'Plum Badge Text (#54215E / #F3E9F6)', fg: '#54215E', bg: '#F3E9F6' },
]);

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function filterBenchmarks(pillar = 'all', transferability = 'all') {
  return INTERNATIONAL_BENCHMARKS.filter((b) => {
    const pOk = pillar === 'all' || b.pillars.includes(pillar);
    const tOk = transferability === 'all' || b.transferability === transferability;
    return pOk && tOk;
  });
}

export function simulateSystemsLeadership({
  evidence = 78,
  codesign = 74,
  policy = 82,
  convening = 70,
  criticalFriend = true,
  wheelingAudit = true,
} = {}) {
  const clamp = (v) => Math.max(10, Math.min(100, Number(v) || 10));
  const ev = clamp(evidence);
  const co = clamp(codesign);
  const po = clamp(policy);
  const cv = clamp(convening);

  const structural = Math.min(100, Math.round(0.45 * po + 0.35 * ev + 0.2 * cv + (criticalFriend ? 4 : 0)));
  const relational = Math.min(100, Math.round(0.5 * cv + 0.5 * co + (wheelingAudit ? 5 : 0)));
  const mentalModels = Math.min(
    100,
    Math.round(0.4 * ev + 0.35 * co + 0.25 * po + (criticalFriend ? 4 : 0) + (wheelingAudit ? 3 : 0))
  );
  const composite = Math.round(0.35 * structural + 0.3 * relational + 0.35 * mentalModels);

  const confidence =
    composite >= 80
      ? 'Verified High Contribution'
      : composite >= 65
        ? 'Plausible Systems Contribution'
        : 'Early Signal — Course Correction Advised';

  const prompt = !criticalFriend
    ? 'Q2 Challenge Prompt: Without quarterly critical-friend review loops, findings risk arriving too late to influence Transport Scotland RSF workstreams.'
    : !wheelingAudit
      ? 'Q2 Challenge Prompt: Add structured walking & wheeling lived-experience input so street design standards reflect disabled and older pedestrians.'
      : composite >= 80
        ? 'Q3 Challenge Prompt: Strong alignment across structural, relational & mental-model conditions; lock concrete Road Safety Framework action owners before Q4.'
        : 'Q3 Challenge Prompt: Convene joint Transport Scotland + SCOTS road-engineer clinics to bridge evidence awareness into binding design guidance.';

  return { structural, relational, mentalModels, composite, confidence, prompt };
}

export function wilsonCI(successes, total, z = 1.959963984540054) {
  const n = Number(total);
  const k = Number(successes);
  if (!Number.isFinite(n) || n <= 0 || !Number.isFinite(k) || k < 0 || k > n) {
    return { suppressed: true, reason: 'Invalid counts', n: 0, rate: null, low: null, high: null };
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

export function scrubUkStakeholderPii(text) {
  let out = String(text ?? '');
  let redactions = 0;

  const patterns = [
    { re: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, token: '[REDACTED_EMAIL]' },
    { re: /\bREF-[A-Z]{2,4}-\d{3,6}\b/g, token: '[REDACTED_PARTICIPANT_ID]' },
    { re: /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/g, token: '[REDACTED_UK_POSTCODE]' },
    { re: /(?:\+44\s?|0)(?:7\d{3}|1\d{2,3}|2\d{1,3})[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g, token: '[REDACTED_UK_PHONE]' },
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
    return { valid: false, reason: 'Blocked: empty or over-length repository path (>260 chars).' };
  }
  if (/[\x00-\x1f\x7f]/.test(raw)) {
    return { valid: false, reason: 'Blocked: control character or null byte detected.' };
  }
  if (/\\/.test(raw) || /^[a-zA-Z]:/.test(raw) || raw.startsWith('//')) {
    return { valid: false, reason: 'Blocked: backslash, drive letter, or UNC path escape.' };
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
    return { valid: false, reason: `Blocked: path escapes evaluation vault (${VAULT_ROOT}).` };
  }
  if (!/^[A-Za-z0-9/_ .-]+$/.test(decoded)) {
    return { valid: false, reason: 'Blocked: disallowed special characters in filename.' };
  }
  return { valid: true, normalized: decoded, reason: 'Approved: confined inside Living Streets Evaluation Vault.' };
}

export function validateMilestoneDag(tasks) {
  if (!Array.isArray(tasks)) {
    return { ok: false, reason: 'Tasks must be an array.', order: [], totalDays: 0 };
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
      return { ok: false, reason: `Duplicate milestone node ID: ${id}`, order: [], totalDays: 0 };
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
    return { ok: false, reason: 'Cycle detected in evaluation milestone DAG.', order: [], totalDays: 0 };
  }
  const totalDays = Number(tasks.reduce((acc, t) => acc + (Number(t.days) || 0), 0).toFixed(1));
  return { ok: true, reason: `Valid acyclic DAG (${order.length} milestones, ${totalDays} Principal Days through 15 Oct 2027).`, order, totalDays };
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
