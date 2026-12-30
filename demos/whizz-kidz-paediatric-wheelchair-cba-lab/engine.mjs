// Whizz Kidz — Paediatric Wheelchair CBA Stress-Test, 3-Nation NHS Comparator & Youth Safeguarding Engine
// Pre-build open-source (MIT) research workbench by NhanNT Studio (zero external dependencies)

export const WK_PALETTE = Object.freeze({
  bgCanvas: '#F6FAF9',     // Clinical Mint-Alabaster Ground
  bgCard: '#FFFFFF',       // Crisp Card Surface
  bgTint: '#E6F1EF',       // Soft Whizz Kidz Teal Tint
  inkPrimary: '#0E2223',   // Deep Midnight Teal Ink
  inkMuted: '#344E50',     // Slate-Teal Secondary Ink
  accentTeal: '#004E52',   // Whizz Kidz Heritage Deep Teal (AAA)
  accentNhs: '#0B3E78',    // NHS Commissioning Deep Blue (AAA)
  accentAmber: '#6E4400',  // Burnished Whizz Kidz Lightning Gold (calibrated AAA)
  accentCoral: '#85212B',  // Postcode-Lottery Alert Burgundy (AAA)
  borderSubtle: '#C5D7D5', // Cool Teal Hairline
});

export const SMALL_CELL_THRESHOLD = 10;

// Verbatim Mobility Matters (June 2026, n > 200) public findings from whizz-kidz.org.uk
export const MOBILITY_MATTERS_BASELINE = Object.freeze([
  { id: 'MM1', metric: 'Offered NO choice of NHS wheelchair', pct: 77, direction: 'barrier', source: 'Whizz Kidz Youth Board Mobility Matters (Jun 2026, n>200)' },
  { id: 'MM2', metric: 'Unable to customise wheelchair for lifestyle', pct: 62, direction: 'barrier', source: 'Whizz Kidz Youth Board Mobility Matters (Jun 2026, n>200)' },
  { id: 'MM3', metric: 'Rated NHS wheelchair poor / very poor for daily needs', pct: 53, direction: 'barrier', source: 'Whizz Kidz Youth Board Mobility Matters (Jun 2026, n>200)' },
  { id: 'MM4', metric: 'Felt clinicians lacked holistic understanding of needs', pct: 32, direction: 'barrier', source: 'Whizz Kidz Youth Board Mobility Matters (Jun 2026, n>200)' },
]);

// All 16 verbatim Whizz Kidz clinic locations from Q&A PDF p.8 across England, Scotland & Wales
export const WK_CLINICS = Object.freeze([
  { id: 'CL01', name: 'Leeds', nation: 'England', region: 'Yorkshire & Humber' },
  { id: 'CL02', name: 'Manchester', nation: 'England', region: 'North West' },
  { id: 'CL03', name: 'Oldham', nation: 'England', region: 'North West' },
  { id: 'CL04', name: 'Chester', nation: 'England', region: 'North West' },
  { id: 'CL05', name: 'South Wales', nation: 'Wales', region: 'Wales (ALAS)' },
  { id: 'CL06', name: 'Birmingham', nation: 'England', region: 'West Midlands' },
  { id: 'CL07', name: 'Bristol', nation: 'England', region: 'South West' },
  { id: 'CL08', name: 'Exeter', nation: 'England', region: 'South West' },
  { id: 'CL09', name: 'Ely', nation: 'England', region: 'East of England' },
  { id: 'CL10', name: 'Hemel', nation: 'England', region: 'East of England' },
  { id: 'CL11', name: 'Edinburgh', nation: 'Scotland', region: 'Scotland (SEAT)' },
  { id: 'CL12', name: 'Hexham', nation: 'England', region: 'North East' },
  { id: 'CL13', name: 'Lancaster', nation: 'England', region: 'North West' },
  { id: 'CL14', name: 'Norwich', nation: 'England', region: 'East of England' },
  { id: 'CL15', name: 'Chelmsford', nation: 'England', region: 'East of England' },
  { id: 'CL16', name: 'Billingshurst', nation: 'England', region: 'South East' },
]);

// 3-Nation Commissioning Comparator (Q&A p.5: England, Scotland & Wales breakdown + total)
export const THREE_NATION_MODELS = Object.freeze([
  {
    nation: 'England',
    clinicsCount: 14,
    commissioningBody: '42 Integrated Care Boards (ICBs) — mix of NHS Trusts & privately contracted providers',
    coreFriction: 'High postcode lottery in eligibility thresholds, under-5 buggy-only policies, narrow standard matrices & adult-biased clinician training.',
    wkTransferableLever: 'National paediatric ICB commissioning specification + dedicated paediatric OT/Physio competencies + wider active-chair matrix.',
  },
  {
    nation: 'Scotland',
    clinicsCount: 1,
    commissioningBody: '5 Regional NHS Scotland Wheelchair Centres (e.g., SEAT Edinburgh, WestMARC Glasgow)',
    coreFriction: 'Regional capacity bottlenecks, waiting times for specialist powered/lightweight growth-adjustable chairs & transition gaps at age 18.',
    wkTransferableLever: 'Standardised adapted WhOM outcome tracking + youth-led transition clinics & early under-5 active mobility pathways.',
  },
  {
    nation: 'Wales',
    clinicsCount: 1,
    commissioningBody: 'All Wales Posture and Mobility Service (ALAS / Cardiff & Vale UHB commissioned via NHS Wales JCC)',
    coreFriction: 'Rural travel distances, maintenance turnaround times & constrained access to sport/active customisation outside core criteria.',
    wkTransferableLever: 'Blended remote/local clinic triage + pooled procurement for growth-adaptable lightweight paediatric frames.',
  },
]);

// Verbatim ITT Sec. 3 RQ2 & RQ3 outcome domains with ILLUSTRATIVE synthetic WhOM/Clinic placeholders (clearly labelled synthetic)
export const OUTCOME_DOMAINS = Object.freeze([
  { id: 'OC1', rq: 'RQ2', domain: 'Independence & self-directed mobility', tool: 'Adapted WhOM goal score + CYP interview', illustrativeK: 138, illustrativeN: 160, nationScope: 'England, Scotland & Wales' },
  { id: 'OC2', rq: 'RQ2', domain: 'Participation in school, education, community & work', tool: 'Adapted WhOM + Mobility Matters follow-up', illustrativeK: 129, illustrativeN: 156, nationScope: 'England, Scotland & Wales' },
  { id: 'OC3', rq: 'RQ2', domain: 'Social inclusion & peer connection (incl. wheelchair skills)', tool: 'The Collective / Youth Board pulse + survey', illustrativeK: 118, illustrativeN: 145, nationScope: 'England, Scotland & Wales' },
  { id: 'OC4', rq: 'RQ2', domain: 'Confidence, emotional wellbeing & resilience', tool: 'Plain-English CYP wellbeing scale', illustrativeK: 124, illustrativeN: 148, nationScope: 'England, Scotland & Wales' },
  { id: 'OC5', rq: 'RQ2', domain: 'Family life & reduced informal-carer strain', tool: 'Online parent/carer survey & focus groups', illustrativeK: 112, illustrativeN: 134, nationScope: 'England, Scotland & Wales' },
  { id: 'OC6', rq: 'RQ3', domain: 'Paediatric clinical assessment quality & equipment fit', tool: 'Clinic feedback survey (2022–26/27 YTD)', illustrativeK: 151, illustrativeN: 164, nationScope: 'England, Scotland & Wales' },
  { id: 'OC7', rq: 'RQ2', domain: 'Under-5 early active mobility (My First Wheelchair Matters)', tool: '2023 raw baseline + 2027 parent subgroup', illustrativeK: 34, illustrativeN: 42, nationScope: 'England, Scotland & Wales' },
  { id: 'OC8', rq: 'RQ3', domain: 'Wales-only under-5 powered chair subgroup (GDPR Guard Demo)', tool: 'Anonymised beneficiary record audit', illustrativeK: 7, illustrativeN: 8, nationScope: 'Wales' },
]);

// Verbatim Q&A p.3 Pro Bono Economics (2026) 6 benefit channels (summing to £54,000 per +£1,000 chair uplift -> £54:£1 baseline)
// Note: Individual channel weights are ILLUSTRATIVE audit placeholders until exact PBE Excel workbook is shared at Phase 1 Inception!
export const PBE_CBA_CHANNELS = Object.freeze([
  { id: 'health', label: 'NHS Health Savings (fewer secondary complications / MSK / admissions)', tier: 1, tierLabel: 'Tier 1: Public Fiscal Savings', baselinePer1kGbp: 7500 },
  { id: 'socialCare', label: 'Local Authority Social Care & Adaptations Savings', tier: 1, tierLabel: 'Tier 1: Public Fiscal Savings', baselinePer1kGbp: 6200 },
  { id: 'maintenance', label: 'Wheelchair Maintenance, Repair & Premature Replacement Savings', tier: 1, tierLabel: 'Tier 1: Public Fiscal Savings', baselinePer1kGbp: 2300 },
  { id: 'informalCare', label: 'Family & Informal Carer Time / Labour-Market Relief', tier: 2, tierLabel: 'Tier 2: Household & Carer Value', baselinePer1kGbp: 11000 },
  { id: 'education', label: 'Lifetime Educational Attainment & Participation Uplift', tier: 3, tierLabel: 'Tier 3: Wider Lifetime Economic Value', baselinePer1kGbp: 12000 },
  { id: 'employment', label: 'Lifetime Adult Employment & Productivity Gains', tier: 3, tierLabel: 'Tier 3: Wider Lifetime Economic Value', baselinePer1kGbp: 15000 },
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

// Wilson Score 95% CI with UK GDPR Art. 9 small-cell disclosure guard (n < 10)
export function wilsonInterval(k, n, z = 1.959964) {
  const kNum = Number(k);
  const nNum = Number(n);
  if (!Number.isFinite(kNum) || !Number.isFinite(nNum) || nNum <= 0 || kNum < 0 || kNum > nNum) {
    return { valid: false, suppressed: true, rate: null, low: null, high: null, display: 'Invalid' };
  }
  if (nNum < SMALL_CELL_THRESHOLD) {
    return {
      valid: true,
      suppressed: true,
      n: nNum,
      k: null,
      rate: null,
      low: null,
      high: null,
      display: `Suppressed (n=${nNum} < ${SMALL_CELL_THRESHOLD}, UK GDPR Art. 9)`,
    };
  }
  const p = kNum / nNum;
  const z2 = z * z;
  const denom = 1 + z2 / nNum;
  const centre = (p + z2 / (2 * nNum)) / denom;
  const half = (z * Math.sqrt((p * (1 - p) + z2 / (4 * nNum)) / nNum)) / denom;
  const low = Math.max(0, centre - half);
  const high = Math.min(1, centre + half);
  return {
    valid: true,
    suppressed: false,
    n: nNum,
    k: kNum,
    rate: Number((p * 100).toFixed(1)),
    low: Number((low * 100).toFixed(1)),
    high: Number((high * 100).toFixed(1)),
    display: `${(p * 100).toFixed(1)}% (95% CI ${(low * 100).toFixed(1)}%–${(high * 100).toFixed(1)}%, n=${nNum})`,
  };
}

// HM Treasury Green Book Stress-Test of the Pro Bono Economics (2026) £300 -> £1,300 (£54:£1) CBA Model
export function stressTestWheelchairCba({
  baselineChairCostGbp = 300,
  enhancedChairCostGbp = 1300,
  optimismBiasPct = 25,
  attributionPct = 80,
  discountRatePct = 3.5,
  annualCohortCyp = 500, // Verbatim FY 2025/26 >500 CYP supported clinically
} = {}) {
  const baseCost = Math.max(100, Math.min(2000, Number(baselineChairCostGbp) || 300));
  const enhCost = Math.max(baseCost + 100, Math.min(6000, Number(enhancedChairCostGbp) || 1300));
  const incrementalCostGbp = enhCost - baseCost;
  const scaleFactor = incrementalCostGbp / 1000; // Anchor: PBE +£1,000 uplift (£300 -> £1,300)

  const bias = Math.max(0, Math.min(60, Number(optimismBiasPct) || 0)) / 100;
  const attr = Math.max(30, Math.min(100, Number(attributionPct) || 80)) / 100;
  const dr = Math.max(1.5, Math.min(5.0, Number(discountRatePct) || 3.5));
  const cohort = Math.max(50, Math.min(5000, Number(annualCohortCyp) || 500));

  // Green Book PV adjustment relative to 3.5% baseline over 15-yr average horizon (higher DR reduces distant employment PV)
  const drFactorShort = Number(Math.pow(1.035 / (1 + dr / 100), 4).toFixed(4));
  const drFactorLong = Number(Math.pow(1.035 / (1 + dr / 100), 12).toFixed(4));

  const channels = PBE_CBA_CHANNELS.map((ch) => {
    const rawGbp = Math.round(ch.baselinePer1kGbp * scaleFactor);
    const drMult = ch.tier === 3 ? drFactorLong : drFactorShort;
    const stressedGbp = Math.round(rawGbp * (1 - bias) * attr * drMult);
    return { ...ch, rawGbp, stressedGbp };
  });

  const rawTotalGbp = channels.reduce((s, c) => s + c.rawGbp, 0);
  const tier1FiscalGbp = channels.filter((c) => c.tier === 1).reduce((s, c) => s + c.stressedGbp, 0);
  const tier2CarerGbp = channels.filter((c) => c.tier === 2).reduce((s, c) => s + c.stressedGbp, 0);
  const tier3WiderGbp = channels.filter((c) => c.tier === 3).reduce((s, c) => s + c.stressedGbp, 0);
  const stressedTotalGbp = tier1FiscalGbp + tier2CarerGbp + tier3WiderGbp;

  const rawBcr = Number((rawTotalGbp / incrementalCostGbp).toFixed(1));
  const stressedFiscalBcr = Number((tier1FiscalGbp / incrementalCostGbp).toFixed(1));
  const stressedTotalBcr = Number((stressedTotalGbp / incrementalCostGbp).toFixed(1));
  const cohortInvestmentGbp = incrementalCostGbp * cohort;
  const cohortStressedTotalGbp = stressedTotalGbp * cohort;

  return {
    baseCost,
    enhCost,
    incrementalCostGbp,
    optimismBiasPct: Math.round(bias * 100),
    attributionPct: Math.round(attr * 100),
    discountRatePct: dr,
    annualCohortCyp: cohort,
    rawTotalGbp,
    rawBcr,
    tier1FiscalGbp,
    tier2CarerGbp,
    tier3WiderGbp,
    stressedTotalGbp,
    stressedFiscalBcr,
    stressedTotalBcr,
    cohortInvestmentGbp,
    cohortStressedTotalGbp,
    channels,
    auditNote: 'Baseline £54:£1 (+£1,000 uplift) from Whizz Kidz / Pro Bono Economics (2026) Q&A p.3; channel shares are illustrative until Phase 1 workbook audit.',
  };
}

// Participant Remuneration & Accessibility Budget Modeller (Q&A pp.9-11)
export function planParticipantBudget({
  youthBoardSessions = 12,
  cypInterviews = 30,
  parentFocusParticipants = 24,
  voucherUnitGbp = 30,
  bslCaptionHours = 24,
  easyReadPrintGbp = 420,
  ringFencedCapGbp = 4800,
} = {}) {
  const yb = Math.max(0, Math.min(40, Number(youthBoardSessions) || 0));
  const cyp = Math.max(0, Math.min(100, Number(cypInterviews) || 0));
  const par = Math.max(0, Math.min(100, Number(parentFocusParticipants) || 0));
  const vUnit = Math.max(15, Math.min(50, Number(voucherUnitGbp) || 30));
  const bslHrs = Math.max(0, Math.min(80, Number(bslCaptionHours) || 0));

  const vouchersGbp = (yb + cyp + par) * vUnit;
  const accessGbp = Math.round(bslHrs * 65) + Math.max(0, Number(easyReadPrintGbp) || 0);
  const totalGbp = vouchersGbp + accessGbp;
  const remainingGbp = ringFencedCapGbp - totalGbp;

  return {
    totalParticipants: yb + cyp + par,
    vouchersGbp,
    accessGbp,
    totalGbp,
    ringFencedCapGbp,
    remainingGbp,
    withinCap: totalGbp <= ringFencedCapGbp,
  };
}

// 3-Layer Youth Assent, Parental Consent & Fail-Closed Withdrawal Check (ITT Sec. 6)
export function evaluateSafeguardingConsent({
  ageGroup = 'UNDER_16', // 'UNDER_16' or 'AGE_16_25'
  parentGuardianConsent = false,
  youthAssent = false,
  quotePublicationConsent = false,
  withdrawn = false,
} = {}) {
  if (withdrawn) {
    return {
      allowClinicalSupport: true, // Clinical/wheelchair support NEVER conditioned on research participation
      allowResearchParticipation: false,
      allowQuotePublication: false,
      status: 'WITHDRAWN_FAIL_CLOSED',
      notice: 'Research consent/assent withdrawn: all transcripts & quotes purged while Whizz Kidz clinical & equipment support continues uninterrupted.',
    };
  }
  const researchOk = ageGroup === 'AGE_16_25'
    ? Boolean(youthAssent)
    : Boolean(parentGuardianConsent && youthAssent);

  return {
    allowClinicalSupport: true,
    allowResearchParticipation: researchOk,
    allowQuotePublication: Boolean(researchOk && quotePublicationConsent),
    status: researchOk ? 'CONSENTED_SAFEGUARDED' : 'BLOCKED_PENDING_DUAL_CONSENT',
    notice: researchOk
      ? `Safeguarding gate passed (${ageGroup}): pseudonymised research token active; Whizz Kidz Clinical Governance compliant.`
      : 'Blocked fail-closed: under-16 participation requires BOTH informed parent/guardian consent AND plain-English youth assent.',
  };
}

// UK GDPR Art. 9 Paediatric Health & Disability PII Scrubber
export function scrubPaediatricPii(text) {
  let out = String(text ?? '');
  const counts = { nhsNumbers: 0, ukPostcodes: 0, ukPhones: 0, emails: 0, ehcpOrClinicRefs: 0 };

  out = out.replace(/\b(?:EHCP|CLINIC|WKREF|SEND)[\s:#-]*[A-Z0-9]{4,14}\b/gi, () => {
    counts.ehcpOrClinicRefs++;
    return '[REDACTED_CLINIC_OR_EHCP_REF]';
  });
  out = out.replace(/\b\d{3}[\s-]?\d{3}[\s-]?\d{4}\b/g, () => {
    counts.nhsNumbers++;
    return '[REDACTED_NHS_NO]';
  });
  out = out.replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi, () => {
    counts.ukPostcodes++;
    return '[REDACTED_POSTCODE]';
  });
  out = out.replace(/(?:\+44\s?7\d{3}|\b07\d{3})[\s-]?\d{3}[\s-]?\d{3}\b/g, () => {
    counts.ukPhones++;
    return '[REDACTED_PHONE]';
  });
  out = out.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, () => {
    counts.emails++;
    return '[REDACTED_EMAIL]';
  });

  const totalRedactions = Object.values(counts).reduce((a, b) => a + b, 0);
  return { scrubbed: out, counts, totalRedactions };
}

// OWASP CWE-1236 CSV Formula-Injection Neutralisation
export function escapeCsvCell(value) {
  let s = String(value ?? '');
  if (/^[\t\r\n ]*[=+\-@]/.test(s)) {
    s = `'${s}`;
  }
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportOutcomesToCsv(domains = OUTCOME_DOMAINS) {
  const header = ['ID', 'RQ', 'Outcome_Domain', 'Illustrative_Rate_Or_GDPR_Guard', 'Method_Tool', 'Nation_Scope'];
  const rows = [header.map(escapeCsvCell).join(',')];
  for (const d of domains) {
    const w = wilsonInterval(d.illustrativeK, d.illustrativeN);
    rows.push([d.id, d.rq, d.domain, w.display, d.tool, d.nationScope].map(escapeCsvCell).join(','));
  }
  return rows.join('\n');
}

// Path-Traversal Guard for Export Filenames & Resource Slugs
export function sanitizeExportPath(rawPath) {
  const input = String(rawPath ?? '').trim();
  if (!input) return { ok: false, reason: 'Empty filename rejected', safeName: null };
  if (/^(?:[a-zA-Z]:|\/|\\|file:|http:|https:|data:|javascript:)/i.test(input)) {
    return { ok: false, reason: 'Absolute path or protocol URI rejected', safeName: null };
  }
  if (/(?:\.\.|%2e%2e|%2f|%5c|\\|\/|\0)/i.test(input)) {
    return { ok: false, reason: 'Path traversal or separator token rejected', safeName: null };
  }
  if (!/^[a-zA-Z0-9_-]{1,64}\.(?:csv|json|md)$/.test(input)) {
    return { ok: false, reason: 'Filename must match safe basename (.csv/.json/.md)', safeName: null };
  }
  return { ok: true, reason: 'Safe export basename verified', safeName: input };
}

// Bounded <= 2,000-Node Clinical Governance & Research Ethics DAG Validator with Prototype-Pollution Guard
export function validateEthicsDag(edges, maxNodes = 2000) {
  const adj = Object.create(null);
  const nodes = new Set();
  const forbidden = new Set(['__proto__', 'constructor', 'prototype']);

  if (!Array.isArray(edges)) return { ok: false, reason: 'Edges must be an array', nodeCount: 0, order: [] };
  for (const edge of edges) {
    if (!edge || typeof edge.from !== 'string' || typeof edge.to !== 'string') {
      return { ok: false, reason: 'Malformed edge', nodeCount: nodes.size, order: [] };
    }
    if (forbidden.has(edge.from) || forbidden.has(edge.to)) {
      return { ok: false, reason: 'Prototype-pollution key blocked', nodeCount: nodes.size, order: [] };
    }
    nodes.add(edge.from);
    nodes.add(edge.to);
    if (nodes.size > maxNodes) {
      return { ok: false, reason: `Node budget exceeded (>${maxNodes})`, nodeCount: nodes.size, order: [] };
    }
    if (!Object.prototype.hasOwnProperty.call(adj, edge.from)) adj[edge.from] = [];
    if (!Object.prototype.hasOwnProperty.call(adj, edge.to)) adj[edge.to] = [];
    adj[edge.from].push(edge.to);
  }

  const state = Object.create(null);
  const order = [];
  for (const start of nodes) {
    if (state[start]) continue;
    const stack = [[start, 0]];
    state[start] = 1;
    while (stack.length > 0) {
      const top = stack[stack.length - 1];
      const [u, idx] = top;
      const neighbors = adj[u] || [];
      if (idx < neighbors.length) {
        top[1] = idx + 1;
        const v = neighbors[idx];
        if (state[v] === 1) {
          return { ok: false, reason: `Cycle detected at ${u} -> ${v}`, nodeCount: nodes.size, order: [] };
        }
        if (!state[v]) {
          state[v] = 1;
          stack.push([v, 0]);
        }
      } else {
        state[u] = 2;
        order.push(u);
        stack.pop();
      }
    }
  }
  order.reverse();
  return { ok: true, reason: 'Acyclic Clinical Governance & Ethics DAG verified', nodeCount: nodes.size, order };
}
