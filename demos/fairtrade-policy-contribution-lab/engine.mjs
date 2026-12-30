// Fairtrade International — Public Policy Contribution QCA, Process-Tracing & Policy-Feedback Engine
// Demo #69 | Zero external dependencies | Deterministic pure ES module

export const MAX_DAG_NODES = 2000;

export const FAIRTRADE_PALETTE_AUDIT = Object.freeze([
  { id: 'hero-title', label: 'Hero Title on Fairtrade Petrol', fg: '#FFFFFF', bg: '#024D66' },
  { id: 'hero-sub', label: 'Hero Subtitle on Fairtrade Petrol', fg: '#E4F3F8', bg: '#024D66' },
  { id: 'body-ink', label: 'Primary Body Ink on White Card', fg: '#0E1B24', bg: '#FFFFFF' },
  { id: 'muted-card', label: 'Muted Caption Ink on White Card', fg: '#2B4250', bg: '#FFFFFF' },
  { id: 'body-tint', label: 'Primary Ink on Soft Ocean Tint', fg: '#0E1B24', bg: '#EAF2F5' },
  { id: 'petrol-card', label: 'Fairtrade Petrol Accent on White', fg: '#024D66', bg: '#FFFFFF' },
  { id: 'forest-card', label: 'Botanical Forest Badge on White', fg: '#354709', bg: '#FFFFFF' },
  { id: 'navy-card', label: 'Fairtrade Navy Heading on White', fg: '#001B6E', bg: '#FFFFFF' },
  { id: 'ochre-card', label: 'Earth Ochre Warning on White', fg: '#6E3600', bg: '#FFFFFF' },
  { id: 'crimson-card', label: 'Civic-Space Alert Crimson on White', fg: '#881427', bg: '#FFFFFF' }
]);

// Verbatim ToR pp. 1-3 anchor cases + 3 illustrative national NFO/PN expansion cases (10-case QCA design)
export const POLICY_CASES = Object.freeze([
  {
    id: 'FT-EU-01',
    shortLabel: 'EU CSDDD',
    title: 'EU Corporate Sustainability Due Diligence Directive (CSDDD)',
    level: 'EU',
    actor: 'FTAO + FI HREDD CoE + CSOs',
    date: '13 Jun 2024',
    sourceTag: 'ToR Verbatim (p.2)',
    outcomeType: 'Adoption / Policy Text',
    policyStatus: 'Adopted (Living Income & Living Wage recognized as human rights)',
    contributionClass: 'Strong Direct Contribution',
    ptTest: 'Smoking Gun',
    conditions: { producerVoice: 1, coalition: 1, timingWindow: 1, technicalBrief: 1, civicSpace: 1 },
    outcomeScore: 1,
    fairtradeRole: 'MEP briefings, smallholder producer testimonies in European Parliament, targeted coalition lobbying.',
    altExplanation: 'Broader EU Green Deal momentum & allied NGOs; disproved as sole driver by traceable Living Income text insertions.'
  },
  {
    id: 'FT-EU-02',
    shortLabel: 'EU Guidelines',
    title: 'EC President von der Leyen Political Guidelines (Fair Farmer Incomes)',
    level: 'EU',
    actor: 'FTAO + NFOs + Producer Networks',
    date: '2024–2025',
    sourceTag: 'ToR Verbatim (p.2)',
    outcomeType: 'Agenda-Setting',
    policyStatus: 'Reaffirmed EU commitment to fair & sufficient incomes for farmers',
    contributionClass: 'Substantive Supporting Contribution',
    ptTest: 'Hoop',
    conditions: { producerVoice: 1, coalition: 1, timingWindow: 1, technicalBrief: 1, civicSpace: 1 },
    outcomeScore: 1,
    fairtradeRole: 'Sustained alignment on fair farmer incomes across EU advocacy coalition prior to institutional transition.',
    altExplanation: 'Domestic European farmer protests also elevated income framing; Fairtrade bridged Global South smallholder link.'
  },
  {
    id: 'FT-EU-03',
    shortLabel: 'EU EUDR Delay',
    title: 'EU Deforestation Regulation (EUDR) Implementation Postponement',
    level: 'EU',
    actor: 'FI + FTAO + Producer Networks',
    date: '2024–2025',
    sourceTag: 'ToR Verbatim (p.2)',
    outcomeType: 'Implementation Adjustment',
    policyStatus: 'Postponed; NOT an active Fairtrade demand — reactive mitigation',
    contributionClass: 'Reactive / Contextual (Non-Demand)',
    ptTest: 'Straw-in-the-Wind',
    conditions: { producerVoice: 1, coalition: 0, timingWindow: 1, technicalBrief: 1, civicSpace: 0 },
    outcomeScore: 0,
    fairtradeRole: 'Responded to Producer Network livelihood concerns; Brussels debate constraints limited proactive demands.',
    altExplanation: 'Primary driver was Member State & industry readiness pushback; candid ToR p.2 case prevents causal overclaiming.'
  },
  {
    id: 'FT-EU-04',
    shortLabel: 'EU Organic',
    title: 'EU Organic Regulation (2018/848) Deadline & Basic Act Amendments',
    level: 'EU',
    actor: 'FTAO + FI Standards + PNs',
    date: 'Sep 2024 / Sep 2025',
    sourceTag: 'ToR Verbatim (p.2)',
    outcomeType: 'Implementation / Technical Rule',
    policyStatus: 'Deadline adjusted Sep 2024; Basic Act 2018/848 changes Sep 2025',
    contributionClass: 'Strong Technical Contribution',
    ptTest: 'Smoking Gun',
    conditions: { producerVoice: 1, coalition: 1, timingWindow: 1, technicalBrief: 1, civicSpace: 1 },
    outcomeScore: 1,
    fairtradeRole: 'EC FFPA EU Monitoring briefs, tri-annual PN meetings, and continuous FI Standards unit technical engagement.',
    altExplanation: 'Third-country control-body transition bottlenecks reinforced urgency; Fairtrade briefs specified smallholder equivalence risks.'
  },
  {
    id: 'FT-PN-01',
    shortLabel: 'Guatemala CLAC',
    title: 'Guatemala Inter-institutional Commission on Fair & Solidarity Trade',
    level: 'PN',
    actor: 'Guatemala PN + CLAC (EC FFPA)',
    date: 'Mar 2025',
    sourceTag: 'ToR Verbatim (p.1)',
    outcomeType: 'Institutional Reactivation',
    policyStatus: 'Reactivated by Ministry of Economy responding to PN agenda',
    contributionClass: 'Decisive Causal Contribution',
    ptTest: 'Doubly Decisive',
    conditions: { producerVoice: 1, coalition: 1, timingWindow: 1, technicalBrief: 1, civicSpace: 1 },
    outcomeScore: 1,
    fairtradeRole: 'Formal Guatemala Producer Network advocacy agenda with CLAC technical guidance under EC FFPA.',
    altExplanation: 'Ministry executive transition created an open policy window, but reactivation explicitly responded to PN agenda.'
  },
  {
    id: 'FT-PN-02',
    shortLabel: 'Malawi Sugar',
    title: 'Malawi Parliament Fast-Tracked Sugar Bill',
    level: 'PN',
    actor: '3 Sugar SPOs + Fairtrade Africa',
    date: '09 Apr 2025',
    sourceTag: 'ToR Verbatim (p.2)',
    outcomeType: 'Legislative Adoption',
    policyStatus: 'Fast-tracked passage citing SPO policy brief & position paper',
    contributionClass: 'Decisive Causal Contribution',
    ptTest: 'Doubly Decisive',
    conditions: { producerVoice: 1, coalition: 1, timingWindow: 1, technicalBrief: 1, civicSpace: 1 },
    outcomeScore: 1,
    fairtradeRole: 'Three Fairtrade Africa–supported sugar producer organisations presented structured policy brief & position paper.',
    altExplanation: 'Domestic agricultural committee interest aligned, while parliamentary record directly links brief to fast-tracking.'
  },
  {
    id: 'FT-PN-03',
    shortLabel: 'NAPP Forums',
    title: 'Asia-Pacific NAPP Regional Producer Policy Engagements (67 Producers)',
    level: 'PN',
    actor: 'Fairtrade NAPP + 67 Producers',
    date: '2024–2025',
    sourceTag: 'ToR Verbatim (p.2)',
    outcomeType: 'Agenda-Setting / Representation',
    policyStatus: '67 producers (incl. women & youth) engaged ICC, ICA, WOC & Marathon',
    contributionClass: 'Intermediate Agenda-Setting',
    ptTest: 'Hoop',
    conditions: { producerVoice: 1, coalition: 1, timingWindow: 1, technicalBrief: 0, civicSpace: 1 },
    outcomeScore: 1,
    fairtradeRole: 'EC FFPA-supported farmer delegations presenting ground-level evidence at regional & global sustainability forums.',
    altExplanation: 'Forum convening by ICC/ICA/WOC was external; Fairtrade enabled direct women & youth producer representation.'
  },
  {
    id: 'FT-NFO-01',
    shortLabel: 'DE Public Proc.',
    title: 'National Consumer Country Public Procurement Sustainability Criteria',
    level: 'NFO',
    actor: 'National Fairtrade Org (Illustrative)',
    date: '2023–2025',
    sourceTag: 'Illustrative Case Slot',
    outcomeType: 'National Implementation',
    policyStatus: 'Illustrative NFO transposition slot for Inception selection',
    contributionClass: 'Substantive Supporting Contribution',
    ptTest: 'Hoop',
    conditions: { producerVoice: 0, coalition: 1, timingWindow: 1, technicalBrief: 1, civicSpace: 1 },
    outcomeScore: 1,
    fairtradeRole: 'Iterative EU-to-national follow-up with procurement authorities (ToR footnote 1 interplay).',
    altExplanation: 'Municipal sustainability coalitions co-drove tender clauses; requires national document triangulation in Inception.'
  },
  {
    id: 'FT-NFO-02',
    shortLabel: 'FR Due Diligence',
    title: 'Consumer Country CSDDD National Transposition Follow-Up',
    level: 'NFO',
    actor: 'National Fairtrade Org + FTAO',
    date: '2024–2026',
    sourceTag: 'Illustrative Case Slot',
    outcomeType: 'Transposition / Enforcement',
    policyStatus: 'Illustrative EU-NFO two-level advocacy interplay slot',
    contributionClass: 'Substantive Supporting Contribution',
    ptTest: 'Smoking Gun',
    conditions: { producerVoice: 1, coalition: 1, timingWindow: 0, technicalBrief: 1, civicSpace: 1 },
    outcomeScore: 1,
    fairtradeRole: 'Translating EU CSDDD living-income clauses into enforceable national supervisory guidance.',
    altExplanation: 'Pre-existing national duty-of-vigilance jurisprudence created baseline; NFO targeted smallholder support duties.'
  },
  {
    id: 'FT-PN-04',
    shortLabel: 'Civic-Space Case',
    title: 'Restricted-Civic-Space Producer Commodity Price Dialogue',
    level: 'PN',
    actor: 'Producer Network (Illustrative)',
    date: '2023–2025',
    sourceTag: 'Illustrative Negative Case',
    outcomeType: 'Stalled / Constrained',
    policyStatus: 'Illustrative negative case testing shrinking civic space (ToR p.5)',
    contributionClass: 'Constrained / Low Contribution',
    ptTest: 'Straw-in-the-Wind',
    conditions: { producerVoice: 0, coalition: 0, timingWindow: 0, technicalBrief: 1, civicSpace: 0 },
    outcomeScore: 0,
    fairtradeRole: 'Technical policy brief submitted without coalition allies under tightened NGO registration rules.',
    altExplanation: 'Macro-political contraction blocked formal consultations; demonstrates value of multi-actor & quiet diplomacy.'
  }
]);

export const PT_TEST_CATALOG = Object.freeze({
  'Straw-in-the-Wind': {
    necessary: false,
    sufficient: false,
    passShift: '+8 pp plausibility (weakly confirms; does not eliminate rivals)',
    failShift: '-8 pp plausibility (weakly weakens; does not refute)',
    fairtradeUse: 'Background desk logs, event attendance lists (e.g., EUDR consultation notes)'
  },
  'Hoop': {
    necessary: true,
    sufficient: false,
    passShift: '+18 pp plausibility (keeps Fairtrade hypothesis alive)',
    failShift: '-45 pp plausibility (eliminates primary causal claim)',
    fairtradeUse: 'Timeline precedence: Fairtrade brief dated BEFORE draft bill or EC guideline text'
  },
  'Smoking Gun': {
    necessary: false,
    sufficient: true,
    passShift: '+42 pp plausibility (strongly confirms contribution; weakens rivals)',
    failShift: '-10 pp plausibility (absence does not alone falsify contribution)',
    fairtradeUse: 'Verbatim clause tracing (CSDDD Living Income/Wage phrasing; Organic 2018/848 wording)'
  },
  'Doubly Decisive': {
    necessary: true,
    sufficient: true,
    passShift: '+55 pp plausibility (confirms Fairtrade & rules out sole rival)',
    failShift: '-55 pp plausibility (refutes claimed mechanism)',
    fairtradeUse: 'Official parliamentary/ministry record explicitly citing Fairtrade brief (Malawi Sugar Bill; Guatemala Commission)'
  }
});

export const POLICY_FEEDBACK_SCENARIOS = Object.freeze([
  {
    id: 'eudr',
    name: 'EU Deforestation Regulation (EUDR)',
    stance: 'Reactive -> Shifting Proactive',
    baseCostPerCoopEur: 14800,
    spoMultiplier: 1.35,
    hloMultiplier: 0.90,
    fairtradeBufferPct: 38,
    standardAdaptation: 'Geolocation polygon toolkit, Fairtrade Risk Map integration & SME support window',
    residualRisk: 'High administrative exclusion risk for smallholders without cooperative GPS financing'
  },
  {
    id: 'csddd',
    name: 'EU Corporate Sustainability Due Diligence (CSDDD)',
    stance: 'Proactive Flagship',
    baseCostPerCoopEur: 9600,
    spoMultiplier: 1.10,
    hloMultiplier: 1.15,
    fairtradeBufferPct: 54,
    standardAdaptation: 'FI HREDD Center of Excellence + Living Income/Living Wage clauses embedded in EU law',
    residualRisk: 'Risk of corporate buyers shifting HREDD audit costs downstream onto producer co-ops'
  },
  {
    id: 'organic',
    name: 'EU Organic Regulation (2018/848)',
    stance: 'Proactive Technical',
    baseCostPerCoopEur: 7400,
    spoMultiplier: 1.25,
    hloMultiplier: 0.85,
    fairtradeBufferPct: 48,
    standardAdaptation: 'FTAO EU Monitoring briefs + FI Standards unit alignment securing Sep 2024/2025 adjustments',
    residualRisk: 'Smallholder group-certification ICS compliance costs remain elevated post-equivalence'
  },
  {
    id: 'national-ag',
    name: 'National Agricultural / Sugar & Solidarity Trade Laws',
    stance: 'Proactive Regional (PNs)',
    baseCostPerCoopEur: 3200,
    spoMultiplier: 0.85,
    hloMultiplier: 0.95,
    fairtradeBufferPct: 62,
    standardAdaptation: 'Direct PN/SPO domestic advocacy (Malawi Sugar Bill, Guatemala Solidarity Trade Commission)',
    residualRisk: 'Enforcement lag after legislative adoption without sustained producer-network follow-up'
  }
]);

export const EC_FFPA_MILESTONES = Object.freeze([
  { id: 'M0_CONTRACT', label: 'Contract Start (15 Feb 2027)', deps: [] },
  { id: 'M1_INCEPTION', label: 'Inception Report <=15p + Steering Presentation (01 Apr 2027)', deps: ['M0_CONTRACT'] },
  { id: 'M2_CASES', label: 'Case Sampling (8-12 National + EU) & Ethics Sign-off (15 Apr 2027)', deps: ['M1_INCEPTION'] },
  { id: 'M3_DESK_KII', label: 'Desk Review, Online KIIs/FGDs & QCA Coding (Apr-Jul 2027)', deps: ['M2_CASES'] },
  { id: 'M4_PT_CALIB', label: 'Process Tracing, Counterfactuals & Policy Feedback Synthesis (Aug 2027)', deps: ['M3_DESK_KII'] },
  { id: 'M5_DRAFT', label: 'Draft Final Report 40-60p + Actionable Decision Tree (01 Sep 2027)', deps: ['M4_PT_CALIB'] },
  { id: 'M6_VALID', label: 'Validation Workshop — Online or Bonn/Nairobi (Sep 2027)', deps: ['M5_DRAFT'] },
  { id: 'M7_FINAL', label: 'NON-NEGOTIABLE Finalized Report for EC FFPA Closure (Mid-Oct 2027)', deps: ['M6_VALID'] },
  { id: 'M8_SYSTEM', label: 'Wider Fairtrade System Online Presentation 1-1.5h (End Oct 2027)', deps: ['M7_FINAL'] },
  { id: 'M9_CLOSE', label: 'Contract Closure Ahead of 31 Dec 2027 EC FFPA Gate (01 Nov 2027)', deps: ['M8_SYSTEM'] }
]);

// --- WCAG 2.1 Exact Relative Luminance (0.04045 threshold) ---
export function parseHex(hex) {
  const clean = String(hex || '').trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255
  ];
}

export function relativeLuminance(hex) {
  const [r, g, b] = parseHex(hex).map((c) =>
    c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export function auditPaletteAAA(pairs = FAIRTRADE_PALETTE_AUDIT) {
  const rows = pairs.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, passAAA: ratio >= 7.0 };
  });
  return {
    rows,
    minRatio: Math.min(...rows.map((r) => r.ratio)),
    allPassAAA: rows.every((r) => r.passAAA)
  };
}

// --- QCA Crisp-Set Consistency & Coverage Calculator ---
export function computeQcaMetrics(cases, selectedConditions) {
  const list = Array.isArray(cases) ? cases : [];
  const conds = Array.isArray(selectedConditions) && selectedConditions.length > 0
    ? selectedConditions
    : ['producerVoice', 'coalition'];

  const totalPositive = list.filter((c) => c.outcomeScore === 1).length;
  let matchCount = 0;
  let matchAndPositive = 0;
  const matchedIds = [];

  for (const item of list) {
    const satisfies = conds.every((k) => Boolean(item.conditions && item.conditions[k] === 1));
    if (satisfies) {
      matchCount += 1;
      matchedIds.push(item.id);
      if (item.outcomeScore === 1) {
        matchAndPositive += 1;
      }
    }
  }

  const consistency = matchCount === 0 ? 0 : Number((matchAndPositive / matchCount).toFixed(3));
  const rawCoverage = totalPositive === 0 ? 0 : Number((matchAndPositive / totalPositive).toFixed(3));
  const sufficient = matchCount > 0 && consistency >= 0.8;

  return {
    conditions: conds,
    caseCount: list.length,
    totalPositive,
    matchCount,
    matchAndPositive,
    matchedIds,
    consistency,
    rawCoverage,
    sufficient
  };
}

// --- Bayesian Process Tracing Updater ---
export function evaluateProcessTracing(priorProb, testType, testPassed) {
  const prior = Math.min(0.95, Math.max(0.05, Number(priorProb) || 0.5));
  const likelihoods = {
    'Straw-in-the-Wind': { pE_H: 0.65, pE_notH: 0.50 },
    'Hoop': { pE_H: 0.92, pE_notH: 0.45 },
    'Smoking Gun': { pE_H: 0.65, pE_notH: 0.12 },
    'Doubly Decisive': { pE_H: 0.92, pE_notH: 0.08 }
  };
  const cfg = likelihoods[testType] || likelihoods['Hoop'];
  const likH = testPassed ? cfg.pE_H : 1 - cfg.pE_H;
  const likNotH = testPassed ? cfg.pE_notH : 1 - cfg.pE_notH;
  const num = prior * likH;
  const den = num + (1 - prior) * likNotH;
  const posterior = Number((num / den).toFixed(3));
  const deltaPp = Number(((posterior - prior) * 100).toFixed(1));
  return {
    prior: Number(prior.toFixed(3)),
    testType,
    testPassed: Boolean(testPassed),
    posterior,
    deltaPp,
    verdict:
      posterior >= 0.8
        ? 'High Causal Confidence (Triangulated)'
        : posterior >= 0.55
          ? 'Moderate Contribution (Requires Rival Check)'
          : 'Insufficient / Rival Explanation Dominant'
  };
}

// --- Policy Feedback & Producer Regulatory Compliance-Cost Model ---
export function computePolicyFeedbackCost(scenarioId, orgType = 'SPO', coopsCount = 25, proactiveShiftPct = 0) {
  const scenario = POLICY_FEEDBACK_SCENARIOS.find((s) => s.id === scenarioId) || POLICY_FEEDBACK_SCENARIOS[0];
  const n = Math.max(1, Math.min(500, Math.round(Number(coopsCount) || 25)));
  const mult = orgType === 'HLO' ? scenario.hloMultiplier : scenario.spoMultiplier;
  const grossPerCoop = Math.round(scenario.baseCostPerCoopEur * mult);
  const effectiveBuffer = Math.min(85, Math.max(0, scenario.fairtradeBufferPct + Number(proactiveShiftPct || 0)));
  const bufferedPerCoop = Math.round(grossPerCoop * (effectiveBuffer / 100));
  const netResidualPerCoop = grossPerCoop - bufferedPerCoop;
  return {
    scenarioId: scenario.id,
    scenarioName: scenario.name,
    stance: scenario.stance,
    orgType,
    coopsCount: n,
    grossPerCoop,
    effectiveBufferPct: effectiveBuffer,
    bufferedPerCoop,
    netResidualPerCoop,
    totalGrossEur: grossPerCoop * n,
    totalBufferedEur: bufferedPerCoop * n,
    totalNetResidualEur: netResidualPerCoop * n,
    standardAdaptation: scenario.standardAdaptation,
    residualRisk: scenario.residualRisk
  };
}

// --- Wilson 95% Confidence Interval + Small-Group KII Anonymity Suppression (n < 5) ---
export function wilsonScoreInterval(successes, total, minCell = 5) {
  const n = Math.max(0, Math.floor(Number(total) || 0));
  const k = Math.max(0, Math.min(n, Math.floor(Number(successes) || 0)));
  if (n === 0) {
    return { n: 0, k: 0, suppressed: true, reason: 'No observations', p: null, low: null, high: null };
  }
  if (n < minCell) {
    return {
      n,
      k,
      suppressed: true,
      reason: `Suppressed (n=${n} < ${minCell} Fairtrade producer/KII anonymity threshold)`,
      p: null,
      low: null,
      high: null
    };
  }
  const z = 1.959963984540054;
  const p = k / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  return {
    n,
    k,
    suppressed: false,
    reason: 'Disclosable aggregate',
    p: Number((p * 100).toFixed(1)),
    low: Number((Math.max(0, center - margin) * 100).toFixed(1)),
    high: Number((Math.min(1, center + margin) * 100).toFixed(1))
  };
}

// --- Fairtrade ToR p.9 Mandatory Consent-Gated AI Policy Evaluator ---
export function evaluateFairtradeAiGate(config) {
  const proposalDisclosed = Boolean(config && config.proposalDisclosed);
  const priorFairtradeConsent = Boolean(config && config.priorFairtradeConsent);
  const usesPublicTrainingLlm = Boolean(config && config.usesPublicTrainingLlm);
  const rawKiiPiiUploaded = Boolean(config && config.rawKiiPiiUploaded);
  const humanAuditCompleted = Boolean(config && config.humanAuditCompleted);

  const violations = [];
  if (!proposalDisclosed) {
    violations.push('BLOCK (ToR p.9): Proposal AI usage disclosure missing — grounds for automatic rejection.');
  }
  if (!priorFairtradeConsent) {
    violations.push('BLOCK (ToR p.9): Prior written Fairtrade consent not obtained before AI workflow use.');
  }
  if (usesPublicTrainingLlm) {
    violations.push('BLOCK (Research Ethics): Public/model-training LLM prohibited for Fairtrade assignment materials.');
  }
  if (rawKiiPiiUploaded) {
    violations.push('BLOCK (GDPR/Safeguarding): Unredacted KII transcripts or producer PII cannot leave zero-retention boundary.');
  }
  if (!humanAuditCompleted) {
    violations.push('BLOCK (Validity): Lead evaluator human verification of every causal claim & citation is mandatory.');
  }

  return {
    allowed: violations.length === 0,
    status: violations.length === 0 ? 'COMPLIANT (CONSENT-GATED)' : 'BLOCKED (FAIL-CLOSED)',
    violations
  };
}

// --- Fairtrade Producer, Farmer & KII PII Scrubber (GDPR + Shrinking Civic Space) ---
export function scrubFairtradePii(text) {
  const raw = String(text || '');
  const counts = { floId: 0, email: 0, phone: 0, gps: 0, ibanOrId: 0 };
  let out = raw;

  out = out.replace(/\b(?:FLO[-\s]?ID[:\s#]*\d{4,7}|FT-(?:COOP|SPO|HLO)-\d{3,6})\b/gi, () => {
    counts.floId += 1;
    return '[REDACTED_FLO_COOP_ID]';
  });
  out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, () => {
    counts.email += 1;
    return '[REDACTED_EMAIL]';
  });
  out = out.replace(/(?<!\d)(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?)?\d{3,4}[\s.-]\d{3,4}(?:[\s.-]\d{2,4})?(?!\d)/g, () => {
    counts.phone += 1;
    return '[REDACTED_PHONE]';
  });
  out = out.replace(/-?\d{1,2}\.\d{4,7}\s*,\s*-?\d{1,3}\.\d{4,7}/g, () => {
    counts.gps += 1;
    return '[REDACTED_FARM_GPS_POLYGON]';
  });
  out = out.replace(/\b(?:DE\d{20}|NAT-ID-\d{6,10})\b/gi, () => {
    counts.ibanOrId += 1;
    return '[REDACTED_SENSITIVE_ID]';
  });

  const totalRedactions = Object.values(counts).reduce((a, b) => a + b, 0);
  return { scrubbed: out, counts, totalRedactions };
}

// --- OWASP CWE-1236 CSV Cell Neutralizer (Including Multi-Line CRLF Guard) ---
export function sanitizeCsvCell(val) {
  const raw = String(val ?? '');
  const hasFormulaRisk = /(?:^|[\r\n])[\t\v\f ]*[=+\-@]/.test(raw) || /^[\t\r\n]/.test(raw);
  const flattened = raw.replace(/\r\n|\r|\n/g, ' ');
  const neutralized = hasFormulaRisk ? `'${flattened}` : flattened;
  if (/[",]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function buildSafeCsv(headers, rows) {
  const headLine = headers.map(sanitizeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(sanitizeCsvCell).join(','));
  return [headLine, ...bodyLines].join('\r\n');
}

// --- Strict Path-Traversal Guard ---
export function isSafeArchivePath(inputPath) {
  if (typeof inputPath !== 'string' || inputPath.length === 0 || inputPath.length > 200) {
    return false;
  }
  if (/[\x00-\x1f\\]/.test(inputPath)) return false;
  if (/^[a-zA-Z]:/.test(inputPath) || inputPath.startsWith('/')) return false;
  let decoded = inputPath;
  try {
    decoded = decodeURIComponent(inputPath);
  } catch {
    return false;
  }
  if (decoded.includes('\\') || decoded.includes('..') || decoded.startsWith('/')) return false;
  const segments = decoded.split('/');
  if (segments.some((s) => s === '' || s === '.' || s === '..')) return false;
  return /^[a-zA-Z0-9._/-]+$/.test(decoded);
}

// --- Bounded <= 2,000-Node Prototype-Pollution-Safe DAG Validator ---
export function validateWorkflowDag(nodes) {
  if (!Array.isArray(nodes) || nodes.length === 0) {
    return { valid: false, error: 'DAG requires at least one milestone node.', order: [] };
  }
  if (nodes.length > MAX_DAG_NODES) {
    return {
      valid: false,
      error: `DAG node limit exceeded (${nodes.length} > ${MAX_DAG_NODES}).`,
      order: []
    };
  }
  const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
  const map = Object.create(null);
  for (const n of nodes) {
    if (!n || typeof n.id !== 'string' || n.id.length === 0 || FORBIDDEN_KEYS.has(n.id)) {
      return { valid: false, error: `Invalid or forbidden node id: ${String(n && n.id)}`, order: [] };
    }
    if (Object.prototype.hasOwnProperty.call(map, n.id)) {
      return { valid: false, error: `Duplicate node id: ${n.id}`, order: [] };
    }
    const deps = Array.isArray(n.deps) ? n.deps : [];
    for (const d of deps) {
      if (typeof d !== 'string' || FORBIDDEN_KEYS.has(d)) {
        return { valid: false, error: `Invalid or forbidden dependency key: ${String(d)}`, order: [] };
      }
    }
    map[n.id] = deps;
  }

  for (const id of Object.keys(map)) {
    for (const d of map[id]) {
      if (!Object.prototype.hasOwnProperty.call(map, d)) {
        return { valid: false, error: `Missing dependency "${d}" referenced by "${id}".`, order: [] };
      }
    }
  }

  // Iterative 3-color DFS topological sort (0=unvisited, 1=visiting, 2=visited)
  const state = Object.create(null);
  const order = [];
  for (const root of Object.keys(map)) {
    if (state[root] === 2) continue;
    const stack = [{ id: root, idx: 0 }];
    state[root] = 1;
    while (stack.length > 0) {
      const top = stack[stack.length - 1];
      const deps = map[top.id];
      if (top.idx < deps.length) {
        const depId = deps[top.idx];
        top.idx += 1;
        if (state[depId] === 1) {
          return { valid: false, error: `Cycle detected involving "${top.id}" -> "${depId}".`, order: [] };
        }
        if (!state[depId]) {
          state[depId] = 1;
          stack.push({ id: depId, idx: 0 });
        }
      } else {
        state[top.id] = 2;
        order.push(top.id);
        stack.pop();
      }
    }
  }

  return { valid: true, error: null, nodeCount: nodes.length, order };
}
