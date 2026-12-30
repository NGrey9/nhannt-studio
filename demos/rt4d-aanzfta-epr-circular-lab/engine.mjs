// Deterministic policy-design engine for RT4D AANZFTA AISP — EPR & Circular Economy Transition
// Zero external dependencies; strict security, statistical, and WCAG 2.1 AAA invariants.

export const SHAREPOINT_ROOT = 'RT4D-AISP/AANZFTA-EPR-Design/';
export const MAX_DAG_NODES = 2000;

export const AANZFTA_PARTIES = Object.freeze([
  {
    code: 'VN',
    name: 'Viet Nam',
    subregion: 'CLMV',
    tier: 'Mandatory EPR Live',
    instrument: 'Law on Env. Protection 2020; Decrees 08/2022 & 05/2025/ND-CP',
    streams: ['packaging', 'plastics', 'ewaste', 'batteries', 'tyres'],
    msmeInterface: 'Turnover & volume thresholds; VEPF financial contribution option',
    score: 84,
  },
  {
    code: 'SG',
    name: 'Singapore',
    subregion: 'ASEAN-6',
    tier: 'Mandatory EPR Live',
    instrument: 'Resource Sustainability Act (RSA); E-Waste PRO & Beverage CRS',
    streams: ['packaging', 'plastics', 'ewaste', 'batteries'],
    msmeInterface: 'Mandatory packaging reporting >= SGD 10M turnover; SME grants',
    score: 90,
  },
  {
    code: 'PH',
    name: 'Philippines',
    subregion: 'ASEAN-6',
    tier: 'Mandatory EPR Live',
    instrument: 'RA 11898 (Extended Producer Responsibility Act of 2022)',
    streams: ['packaging', 'plastics'],
    msmeInterface: 'Obliged enterprises > PHP 100M assets; MSME voluntary guidance',
    score: 79,
  },
  {
    code: 'AU',
    name: 'Australia',
    subregion: 'ANZ',
    tier: 'Co-Regulatory / Statutory',
    instrument: 'Recycling & Waste Reduction Act 2020; APCO, NTCRS & B-cycle',
    streams: ['packaging', 'plastics', 'ewaste', 'batteries', 'tyres'],
    msmeInterface: 'Tiered APCO fees & state Container Deposit interoperability',
    score: 92,
  },
  {
    code: 'NZ',
    name: 'New Zealand',
    subregion: 'ANZ',
    tier: 'Co-Regulatory / Statutory',
    instrument: 'Waste Minimisation Act 2008; 6 Regulated Priority Products',
    streams: ['packaging', 'plastics', 'ewaste', 'batteries', 'tyres'],
    msmeInterface: 'Accredited product stewardship schemes (Tyrewise, Agrecovery)',
    score: 88,
  },
  {
    code: 'ID',
    name: 'Indonesia',
    subregion: 'ASEAN-6',
    tier: 'Mandatory Roadmap',
    instrument: 'MOEF Reg. P.75/2019 (10-Year Producer Waste Reduction Roadmap)',
    streams: ['packaging', 'plastics'],
    msmeInterface: 'Targets manufacturing, F&B & retail; PRO IPRO voluntary pool',
    score: 73,
  },
  {
    code: 'TH',
    name: 'Thailand',
    subregion: 'ASEAN-6',
    tier: 'Drafting / Voluntary Pilot',
    instrument: 'Draft Sustainable Packaging Management Act; TIPMSE Pilots',
    streams: ['packaging', 'plastics', 'ewaste'],
    msmeInterface: 'Industry-led pilot clusters preparing tiered MSME compliance',
    score: 68,
  },
  {
    code: 'MY',
    name: 'Malaysia',
    subregion: 'ASEAN-6',
    tier: 'Drafting / Voluntary Pilot',
    instrument: 'Plastics Sustainability Roadmap 2021-2030 & Circular Blueprint',
    streams: ['packaging', 'plastics', 'ewaste'],
    msmeInterface: 'MAREA voluntary PRO & phased MSME capacity programmes',
    score: 66,
  },
  {
    code: 'KH',
    name: 'Cambodia',
    subregion: 'CLMV',
    tier: 'Early Readiness / Baseline',
    instrument: 'Circular Strategy on Environment 2023-2028; Sub-Decree 113',
    streams: ['plastics', 'packaging'],
    msmeInterface: 'Needs step-by-step guideline & low-burden MSME registration',
    score: 46,
  },
  {
    code: 'LA',
    name: 'Lao PDR',
    subregion: 'CLMV',
    tier: 'Early Readiness / Baseline',
    instrument: 'National Action Plan on Plastics Management (2024-2030)',
    streams: ['plastics', 'packaging'],
    msmeInterface: 'Priority focus for Activity 4 in-person workshop & MSME onboarding',
    score: 42,
  },
  {
    code: 'BN',
    name: 'Brunei Darussalam',
    subregion: 'ASEAN-6',
    tier: 'Early Readiness / Baseline',
    instrument: 'National Climate Change Policy & Green Protocol Initiatives',
    streams: ['plastics', 'ewaste'],
    msmeInterface: 'Small domestic market suited to regional ASEAN PRO harmonisation',
    score: 50,
  },
  {
    code: 'MM',
    name: 'Myanmar',
    subregion: 'CLMV',
    tier: 'Early Readiness / Baseline',
    instrument: 'National Waste Management Strategy & Master Plan (2018-2030)',
    streams: ['plastics'],
    msmeInterface: 'Foundational EPR awareness & phased informal-sector inclusion',
    score: 36,
  },
]);

export const STREAM_METADATA = Object.freeze([
  {
    id: 'packaging',
    label: 'Packaging (PET / Paper / Metal)',
    harmonisationPotential: 'Highest Priority',
    rationale: '10 of 12 AANZFTA Parties maintain active or drafting packaging rules; common recyclability labelling & reporting schemas cut cross-border exporter friction.',
    badgeClass: 'badge-forest',
  },
  {
    id: 'plastics',
    label: 'Single-Use & Flexible Plastics',
    harmonisationPotential: 'High Regional Synergy',
    rationale: 'All 12 Parties address marine/plastic pollution; shared eco-modulation definitions prevent multi-layer leakage across ASEAN-ANZ supply chains.',
    badgeClass: 'badge-primary',
  },
  {
    id: 'ewaste',
    label: 'E-Waste / WEEE',
    harmonisationPotential: 'Strong Bilateral Bridge',
    rationale: 'Singapore, Viet Nam, Australia & New Zealand operate mature WEEE take-back models that inform Basel-aligned regional guidelines.',
    badgeClass: 'badge-indigo',
  },
  {
    id: 'batteries',
    label: 'Batteries & Accumulators',
    harmonisationPotential: 'Emerging TSD Priority',
    rationale: 'Growing EV and consumer-electronics trade across AANZFTA elevates shared safe-collection, PRO accreditation, and battery traceability norms.',
    badgeClass: 'badge-amber',
  },
]);

export const IMPLEMENTED_ACTIVITIES = Object.freeze([
  {
    num: 'Activity 1',
    timing: 'Around April 2027',
    title: 'Virtual Regional Technical Workshop on EPR',
    scope: 'Circular economy & EPR foundations, international models, policy-business/MSME interface, governance, monitoring/enforcement, and ASEAN-AU-NZ peer exchange.',
    output: 'Regional virtual workshop delivered; strengthened policymaker network.',
    accent: '',
  },
  {
    num: 'Activity 2',
    timing: 'By June/July 2027',
    title: 'Regional Scoping Study on EPR Regulatory Landscape',
    scope: 'Maps EPR legislation, institutional arrangements, gaps, trade implications, and priority products/materials with highest potential for regional harmonisation.',
    output: 'Regional Scoping Study Report + alignment recommendations.',
    accent: 'indigo',
  },
  {
    num: 'Activity 3',
    timing: 'Around Sep-Oct 2027',
    title: 'Step-by-Step Guideline on Establishing a National EPR Framework',
    scope: 'Actionable checklist, easy step-by-step establishment pathway, showcase of existing AANZFTA frameworks, and practical MSME collaboration models.',
    output: 'National EPR Framework Guideline for AANZFTA Parties.',
    accent: 'forest',
  },
  {
    num: 'Activity 4',
    timing: 'Around Nov-Dec 2027',
    title: 'In-Person Capacity Building Workshops (1-2 ASEAN Countries)',
    scope: 'Country-specific training using the Guideline, realistic implementation roadmap, business engagement clinics, reaching 100-150 policymakers & businesses.',
    output: '1-2 in-country workshops; 100-150 trained stakeholders & active network.',
    accent: 'amber',
  },
]);

export const TEMPLATE_SECTIONS = Object.freeze([
  { num: '01', title: 'Project Overview', detail: 'Aligns the 4 EPR objectives, target ministry beneficiaries, and AANZFTA Trade & Sustainable Development (TSD) linkages with the approved Project Concept.' },
  { num: '02', title: 'Project Description', detail: 'Complete narrative specification of Activities 1-4 (Apr-Dec 2027), outputs, deliverables, target reach (100-150 in-country participants), and implementation tasks.' },
  { num: '03', title: 'Project Work Plan & Timeline', detail: 'Task-level schedule mapping Activities 1-4, responsible parties (RT4D, EC-SC, ASEC, implementer), dependencies, and exact start/completion dates.' },
  { num: '04', title: 'Project Risk & Sustainability', detail: 'Mitigates stakeholder availability, multi-party consensus, and cross-cutting alignment risks; embeds post-project institutional ownership within EC-SC & national agencies.' },
  { num: '05', title: 'Project Management & Reporting', detail: 'Defines RT4D oversight (Ahmad Tirmiko Indra), EC-SC proponent approval gates, and Week 1 ASEC Division confirmation (EERD vs. CCPID per ToR notes IA1/IA2).' },
  { num: '06', title: 'GEDSI Mainstreaming', detail: 'Addresses women & informal waste-worker livelihoods, women-led MSME compliance barriers, disability-accessible workshops, and Do-No-Harm safeguards.' },
  { num: '07', title: 'Communications & Media', detail: 'Specifies core messages and before/during/after outreach channels (briefs, POSMs, media, post-workshop stories) communicating AANZFTA benefits to citizens.' },
  { num: '08', title: 'Business Engagement', detail: 'Designs structured feedback loops with Producer Responsibility Organisations (PROs), national chambers, exporters, and MSME associations.' },
  { num: '09', title: 'Monitoring, Evaluation & Learning', detail: 'Operationalises ToR Sec. V indicators ("Number of... / Percent of..."), pre/post workshop surveys, gender indicators, and RT4D MEL data-collection owners.' },
]);

export const MEL_INDICATORS = Object.freeze([
  {
    level: 'Activity 1 (Virtual Workshop)',
    indicator: 'Number of AANZFTA officials completing training; Percent of participants (disaggregated by sex/disability/Party) scoring >= 20% gain on post-workshop EPR assessment.',
    owner: 'Pre/post online quiz & attendance log (Implementer -> RT4D MEL Manager).',
  },
  {
    level: 'Activity 2 (Scoping Study)',
    indicator: 'Number of AANZFTA Parties (target: 12/12) validated in the EPR regulatory matrix; Number of priority product/material streams shortlisted for regional alignment.',
    owner: 'Country validation forms & EC-SC endorsement minute (RT4D / ASEC).',
  },
  {
    level: 'Activity 3 (National Guideline)',
    indicator: 'Percent of surveyed AANZFTA ministries & MSME associations rating the Step-by-Step Guideline >= 4/5 for practical usability and business-interface clarity.',
    owner: 'Structured digital feedback survey (RT4D MEL & Business Engagement).',
  },
  {
    level: 'Activity 4 (In-Person Workshops)',
    indicator: 'Number of policymakers, stakeholders & businesses reached (target: 100-150); Number of host ASEAN countries adopting a documented National EPR action pathway within 6 months.',
    owner: 'Workshop roster, action-plan tracker & 6-month follow-up pulse (RT4D).',
  },
  {
    level: 'GEDSI Mainstreaming (Sec. V.C)',
    indicator: 'Percent of workshop participants and speakers identifying as women (target >= 40%); Number of informal-sector & disability-inclusion safeguards embedded in the Guideline.',
    owner: 'Disaggregated registration forms & GEDSI quality review (Yooke Damopolii).',
  },
]);

export const GEDSI_COMMS_ITEMS = Object.freeze([
  {
    tag: 'GEDSI A & B — Informal Waste Workers & Women-Led MSMEs',
    body: 'Formalising EPR collection can displace informal waste pickers (predominantly women and low-income urban workers) if PRO contracts exclude cooperatives. The design embeds explicit "Do No Harm" clauses: fair-inclusion templates for waste-worker cooperatives and tiered MSME de minimis thresholds.',
  },
  {
    tag: 'GEDSI C & D — Accessibility & Safe Feedback Channels',
    body: 'Virtual workshops (Activity 1) mandate live captioning, screen-reader-accessible WCAG slides, and low-bandwidth PDF packs. In-person workshops (Activity 4) require step-free venues, gender-balanced panels, and anonymous digital/paper suggestion channels open to all participants.',
  },
  {
    tag: 'Comms Cycle (Before / During / After — ToR Sec. VII.B)',
    body: 'Before: AANZFTA press note, EC-SC invitations, bilingual plain-language EPR explainer. During: live media Q&A, speaker spotlights, accessible event POSMs. After: AANZFTA/ASEAN website publication, short policy brief, and MSME case-study news articles.',
  },
]);

export const CONSULTATION_COHORTS = Object.freeze([
  { cohort: 'ASEAN-6 Environment & Trade Ministries', n: 18, endorsing: 16 },
  { cohort: 'CLMV Policymakers & Regulators', n: 12, endorsing: 10 },
  { cohort: 'Australia & New Zealand Focal Points', n: 6, endorsing: 6 },
  { cohort: 'PROs & Packaging Industry Chambers', n: 14, endorsing: 11 },
  { cohort: 'Women-Led MSME & Informal Recyclers Reps', n: 9, endorsing: 8 },
  { cohort: 'Individual Confidential Ministry Bilateral (Small Cell)', n: 4, endorsing: 3 },
]);

export const APPROVAL_DAG_TASKS = Object.freeze([
  { id: 'T1.1', label: 'Inception Meetings (RT4D, EC-SC, ASEC EERD/CCPID)', owner: 'RT4D, Consultant, EC-SC, ASEC', week: 'Week 1', days: 1.0, deps: [] },
  { id: 'T1.2', label: 'Develop & Submit Project Design Work Plan', owner: 'Consultant', week: 'Week 1', days: 1.5, deps: ['T1.1'] },
  { id: 'T1.3', label: 'Revision & Approval of Work Plan', owner: 'RT4D, EC-SC', week: 'Week 2', days: 0.0, deps: ['T1.2'] },
  { id: 'T1.4', label: 'Revise Work Plan (if required)', owner: 'Consultant', week: 'Week 2', days: 0.5, deps: ['T1.3'] },
  { id: 'T2.1', label: 'Hold Consultations with Approved Stakeholders', owner: 'Consultant', week: 'Week 2-3', days: 3.0, deps: ['T1.4'] },
  { id: 'T2.2', label: 'Submit Consultation Summary (<= 3 pages)', owner: 'Consultant', week: 'Week 3', days: 1.0, deps: ['T2.1'] },
  { id: 'T2.3', label: 'Review & Approval of Consultation Report', owner: 'RT4D, EC-SC, ASEC', week: 'Week 3', days: 0.0, deps: ['T2.2'] },
  { id: 'T3.1', label: 'Develop 9-Section Project Design Draft', owner: 'Consultant', week: 'Week 4', days: 4.5, deps: ['T2.3'] },
  { id: 'T3.2', label: 'Optional RT4D Template Alignment Check (MEL/GEDSI)', owner: 'Consultant & RT4D', week: 'Week 4', days: 0.5, deps: ['T3.1'] },
  { id: 'T3.3', label: 'Provide Round 1 Feedback on Design Draft', owner: 'RT4D, EC-SC, ASEC', week: 'Week 4-5', days: 0.0, deps: ['T3.2'] },
  { id: 'T4.1', label: 'Revise Design in Line with Round 1 Feedback', owner: 'Consultant', week: 'Week 5', days: 1.5, deps: ['T3.3'] },
  { id: 'T4.2', label: 'Clarification Meeting with RT4D Facility', owner: 'Consultant & RT4D', week: 'Week 5', days: 0.5, deps: ['T4.1'] },
  { id: 'T4.3', label: 'Submit Revised Project Design for Round 2 Review', owner: 'Consultant', week: 'Week 6', days: 0.5, deps: ['T4.2'] },
  { id: 'T4.4', label: 'Incorporate EC-SC, ASEC & Subsidiary Body Final Edits', owner: 'Consultant & RT4D', week: 'Week 6-7', days: 0.5, deps: ['T4.3'] },
  { id: 'T4.5', label: 'Formal Approval of Final Project Design', owner: 'RT4D, EC-SC, ASEC, Sub-Body', week: 'Week 8', days: 0.0, deps: ['T4.4'] },
]);

export const CONTRAST_PAIRS = Object.freeze([
  { label: 'Body Ink on Card (#0B2022 / #FFFFFF)', fg: '#0B2022', bg: '#FFFFFF' },
  { label: 'Body Ink on Mist (#0B2022 / #F2F7F7)', fg: '#0B2022', bg: '#F2F7F7' },
  { label: 'Body Ink on Sea-Glass (#0B2022 / #E4F0EF)', fg: '#0B2022', bg: '#E4F0EF' },
  { label: 'Muted Slate on Card (#1F4447 / #FFFFFF)', fg: '#1F4447', bg: '#FFFFFF' },
  { label: 'Muted Slate on Sea-Glass (#1F4447 / #E4F0EF)', fg: '#1F4447', bg: '#E4F0EF' },
  { label: 'Hero White on Ocean Teal (#FFFFFF / #0B4B4D)', fg: '#FFFFFF', bg: '#0B4B4D' },
  { label: 'Hero Subtext on Ocean Teal (#E0F5F3 / #0B4B4D)', fg: '#E0F5F3', bg: '#0B4B4D' },
  { label: 'Indigo Accent on Card (#1A3A5C / #FFFFFF)', fg: '#1A3A5C', bg: '#FFFFFF' },
  { label: 'Forest Badge Text (#184C2C / #E3F3E8)', fg: '#184C2C', bg: '#E3F3E8' },
  { label: 'Amber MSME Text (#6E3800 / #FDF1E2)', fg: '#6E3800', bg: '#FDF1E2' },
]);

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function filterParties(material = 'all', subregion = 'all') {
  return AANZFTA_PARTIES.filter((p) => {
    const matOk = material === 'all' || p.streams.includes(material);
    const regOk = subregion === 'all' || p.subregion === subregion;
    return matOk && regOk;
  });
}

export function modelMsmeCompliance({
  archetype = 'mandatory_pro',
  tier = 'small',
  grade = 'standard',
  tonnage = 18,
  deMinimis = true,
  proPooling = true,
} = {}) {
  const safeTonnage = Math.max(1, Math.min(500, Number(tonnage) || 1));

  const baseRates = {
    mandatory_pro: 92,
    coregulatory: 76,
    emerging_phase: 48,
  };
  const gradeMults = {
    mono: 0.75,
    standard: 1.0,
    hard: 1.35,
  };
  const tierMeta = {
    micro: { revUsd: 90000, baseAdminHrs: 24 },
    small: { revUsd: 420000, baseAdminHrs: 44 },
    medium: { revUsd: 1850000, baseAdminHrs: 72 },
    large: { revUsd: 12000000, baseAdminHrs: 120 },
  };

  const baseRate = baseRates[archetype] ?? 92;
  const gradeMult = gradeMults[grade] ?? 1.0;
  const tm = tierMeta[tier] ?? tierMeta.small;

  const isDeMinimisExempt = Boolean(deMinimis && safeTonnage <= 10);
  const rawFee = safeTonnage * baseRate * gradeMult;
  const baselineStandardFee = safeTonnage * baseRate;
  const annualFeeUsd = isDeMinimisExempt ? 120 : Math.round(rawFee);
  const effectivePerTonne = Number((annualFeeUsd / safeTonnage).toFixed(2));
  const ecoDeltaUsd = isDeMinimisExempt ? 0 : Math.round(rawFee - baselineStandardFee);

  let adminHrs = tm.baseAdminHrs;
  if (isDeMinimisExempt) {
    adminHrs = 4;
  } else if (proPooling) {
    adminHrs = Math.round(adminHrs * 0.45);
  }

  const revenueSharePct = Number(((annualFeeUsd / tm.revUsd) * 100).toFixed(3));
  const proportionality =
    revenueSharePct <= 0.15
      ? 'Proportional (MSME-Safe)'
      : revenueSharePct <= 0.45
        ? 'Moderate — Pair with PRO Technical Clinic'
        : 'Elevated — Recommend De Minimis or Phased Tariff';

  const guidelineStep = isDeMinimisExempt
    ? 'Step 3 (Threshold Calibration): Simplified annual declaration & flat USD 120 registration fee protects micro/small entrants.'
    : grade === 'hard'
      ? 'Step 4 (Eco-Modulation & Design Shift): +35% malus creates a clear commercial business case to transition multi-layer packs to mono-material.'
      : proPooling
        ? 'Step 5 (PRO Collective Governance): Accredited PRO pooling cuts SME admin burden by 55% while preserving auditable recovery targets.'
        : 'Step 2 (Institutional Readiness): Self-compliance raises SME reporting overhead; recommend opening accredited PRO collective channels.';

  return {
    tonnage: safeTonnage,
    annualFeeUsd,
    effectivePerTonne,
    ecoDeltaUsd,
    adminHrs,
    revenueSharePct,
    isDeMinimisExempt,
    proportionality,
    guidelineStep,
  };
}

export function wilsonCI(successes, total, z = 1.959963984540054) {
  const n = Number(total);
  const k = Number(successes);
  if (!Number.isFinite(n) || n <= 0 || !Number.isFinite(k) || k < 0 || k > n) {
    return { suppressed: true, reason: 'Invalid sample counts', n: 0, rate: null, low: null, high: null };
  }
  if (n < 5) {
    return {
      suppressed: true,
      reason: 'Suppressed (n < 5 confidentiality guard)',
      n,
      rate: null,
      low: null,
      high: null,
    };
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

// OWASP CWE-1236 CRLF-safe CSV cell neutralisation
export function sanitizeCsvCell(value) {
  const raw = String(value ?? '');
  const dangerous = /(?:^|[\r\n])[\t\v\f ]*[=+\-@]/.test(raw) || /^[\t\r\n]/.test(raw);
  let flattened = raw.replace(/\r\n|\r|\n/g, ' ');
  if (dangerous) {
    flattened = `'${flattened}`;
  }
  const escaped = flattened.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildSafeCsv(rows) {
  return rows.map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(',')).join('\r\n');
}

export function scrubPolicyPii(text) {
  let out = String(text ?? '');
  let redactions = 0;

  const patterns = [
    { re: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, token: '[REDACTED_EMAIL]' },
    { re: /\b(?:VN|ID|SG|TH|MY|PH|AU|NZ)-[A-Z0-9]{6,14}\b/g, token: '[REDACTED_TAX_ID]' },
    { re: /\+\d{1,3}[\s.-]?(?:\(?\d{2,4}\)?[\s.-]?){2,4}\d{2,4}/g, token: '[REDACTED_PHONE]' },
    { re: /\b\d{1,3}(?:,\d{3})+\s*(?:tonnes|tons|t\/yr)\b/gi, token: '[REDACTED_PROPRIETARY_VOLUME]' },
  ];

  for (const { re, token } of patterns) {
    out = out.replace(re, () => {
      redactions += 1;
      return token;
    });
  }
  return { scrubbed: out, redactions };
}

export function validateSharePointPath(candidatePath) {
  const raw = String(candidatePath ?? '');
  if (!raw || raw.length > 260) {
    return { valid: false, reason: 'Blocked: empty or excessive path length (>260 chars).' };
  }
  if (/[\x00-\x1f\x7f]/.test(raw)) {
    return { valid: false, reason: 'Blocked: control character or null byte detected.' };
  }
  if (/\\/.test(raw) || /^[a-zA-Z]:/.test(raw) || raw.startsWith('//')) {
    return { valid: false, reason: 'Blocked: backslash, drive-letter, or UNC escape sequence.' };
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
  if (!raw.startsWith(SHAREPOINT_ROOT) || !decoded.startsWith(SHAREPOINT_ROOT)) {
    return { valid: false, reason: `Blocked: path escapes RT4D SharePoint root (${SHAREPOINT_ROOT}).` };
  }
  if (!/^[A-Za-z0-9/_ .-]+$/.test(decoded)) {
    return { valid: false, reason: 'Blocked: disallowed special characters in SharePoint filename.' };
  }
  return { valid: true, normalized: decoded, reason: 'Approved: confined inside RT4D AISP SharePoint workspace.' };
}

export function validateApprovalDag(tasks) {
  if (!Array.isArray(tasks)) {
    return { ok: false, reason: 'Task list must be an array.', order: [], totalDays: 0 };
  }
  if (tasks.length > MAX_DAG_NODES) {
    return { ok: false, reason: `Bounded DAG limit exceeded (${tasks.length} > ${MAX_DAG_NODES}).`, order: [], totalDays: 0 };
  }

  const forbiddenKeys = new Set(['__proto__', 'constructor', 'prototype']);
  const nodes = Object.create(null);
  const inDegree = Object.create(null);
  const adj = Object.create(null);

  for (const t of tasks) {
    const id = String(t?.id ?? '');
    if (!id || forbiddenKeys.has(id)) {
      return { ok: false, reason: `Blocked unsafe or prototype-pollution node ID: ${id}`, order: [], totalDays: 0 };
    }
    if (nodes[id]) {
      return { ok: false, reason: `Duplicate DAG node ID: ${id}`, order: [], totalDays: 0 };
    }
    nodes[id] = t;
    inDegree[id] = 0;
    adj[id] = [];
  }

  for (const t of tasks) {
    const id = String(t.id);
    const deps = Array.isArray(t.deps) ? t.deps : [];
    for (const d of deps) {
      const depId = String(d);
      if (forbiddenKeys.has(depId) || !nodes[depId]) {
        return { ok: false, reason: `Invalid or missing dependency "${depId}" on node "${id}".`, order: [], totalDays: 0 };
      }
      adj[depId].push(id);
      inDegree[id] += 1;
    }
  }

  const queue = [];
  for (const id of Object.keys(nodes)) {
    if (inDegree[id] === 0) queue.push(id);
  }

  const order = [];
  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    order.push(curr);
    for (const nxt of adj[curr]) {
      inDegree[nxt] -= 1;
      if (inDegree[nxt] === 0) queue.push(nxt);
    }
  }

  if (order.length !== tasks.length) {
    return { ok: false, reason: 'Cycle detected in approval workflow DAG.', order: [], totalDays: 0 };
  }

  const totalDays = Number(tasks.reduce((acc, t) => acc + (Number(t.days) || 0), 0).toFixed(1));
  return { ok: true, reason: `Valid acyclic DAG (${order.length} tasks, ${totalDays} person-days).`, order, totalDays };
}

function srgbChannelToLinear(c255) {
  const s = c255 / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex) {
  const clean = String(hex ?? '').replace('#', '').trim();
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.2126 * srgbChannelToLinear(r) + 0.7152 * srgbChannelToLinear(g) + 0.0722 * srgbChannelToLinear(b);
}

export function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function auditContrastPalette() {
  return CONTRAST_PAIRS.map((pair) => {
    const ratio = contrastRatio(pair.fg, pair.bg);
    return { ...pair, ratio, aaa: ratio >= 7.0 };
  });
}
