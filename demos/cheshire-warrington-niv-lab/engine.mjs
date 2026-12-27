// Enterprise Cheshire and Warrington (ECW REF: C&W_NIV) — Nature Investment Vehicle (NIV)
// HM Treasury Five-Case Appraisal, 8-Scheme Revenue Stackability & Market Validation Engine
// Zero-dependency pure ESM | Object.hasOwn safe | Recursive UK GDPR PII guard | Exact WCAG 2.1 (0.04045)
// HONEST DISCLOSURE: Scheme hectare/capex/credit values below are illustrative scoping calibrations
// constructed to demonstrate HM Treasury Five-Case appraisal & stackability rules ahead of WS1–WS3 validation.

export const CALIBRATION_NOTICE =
  'Illustrative Scoping Calibration — scheme costs, credit yields, and buyer conversion probabilities demonstrate the HM Treasury Five-Case & stackability framework pending Workstream 1–3 stakeholder validation with CWCA, LNRS & partners.';

// All 4 Mandatory Delivery Options (ITT Section 3 Workstream 1)
export const DELIVERY_OPTIONS = Object.freeze({
  opt_a: {
    id: 'opt_a',
    code: 'Option A',
    name: 'Enhanced Use of Existing Partnerships',
    legalDefault: 'hosted',
    setupCostGbp: 95000,
    annualOpexGbp: 185000,
    launchMonths: 4,
    scores: { riskBenefit: 3.1, scalability: 2.6, governance: 3.2, capability: 3.0, costRisk: 4.4 },
    summary: 'Lowest upfront cost and rapid start via existing LNRS/LNP partnerships, but limited aggregation authority and investor-grade contracting capacity.'
  },
  opt_b: {
    id: 'opt_b',
    code: 'Option B',
    name: 'Hosted Delivery Model (Year 1 Bridge)',
    legalDefault: 'hosted',
    setupCostGbp: 165000,
    annualOpexGbp: 295000,
    launchMonths: 6,
    scores: { riskBenefit: 4.1, scalability: 3.8, governance: 4.0, capability: 4.1, costRisk: 4.2 },
    summary: 'Hosted within CWCA / ECW / anchor delivery partner for rapid Year 1 mobilisation with shared back-office controls and clean pathway to standalone spin-out.'
  },
  opt_c: {
    id: 'opt_c',
    code: 'Option C',
    name: 'Dedicated Nature Investment Vehicle (Recommended Phased)',
    legalDefault: 'cic',
    setupCostGbp: 280000,
    annualOpexGbp: 390000,
    launchMonths: 9,
    scores: { riskBenefit: 4.8, scalability: 4.9, governance: 4.7, capability: 4.6, costRisk: 3.7 },
    summary: 'Ring-fenced CIC / Company Limited by Guarantee capable of aggregating multi-scheme credits, holding stewardship reserves, and recycling operating surplus into local nature.'
  },
  opt_d: {
    id: 'opt_d',
    code: 'Option D',
    name: 'Third-Party Market Platform Approach',
    legalDefault: 'cls',
    setupCostGbp: 140000,
    annualOpexGbp: 340000,
    launchMonths: 5,
    scores: { riskBenefit: 3.4, scalability: 4.2, governance: 2.8, capability: 3.7, costRisk: 3.1 },
    summary: 'Fast transactional marketplace access, but introduces external commission leakage, weaker local democratic oversight, and long-term platform lock-in risk.'
  }
});

// All 4 Mandatory Outline Governance Structures (ITT Section 3 Workstream 4)
export const LEGAL_STRUCTURES = Object.freeze({
  hosted: {
    id: 'hosted',
    name: 'Hosted Model (CWCA / ECW / Anchor Partner)',
    assetLock: 'Public / Charity Host Controls',
    surplusRule: 'Earmarked Nature Reserve Fund',
    reservePct: 12,
    communitySharePct: 88,
    governanceNote: 'Fastest Year 1 mobilisation; avoids standalone entity formation delay prior to Mayoral inauguration.'
  },
  cic: {
    id: 'cic',
    name: 'Community Interest Company (CIC — Limited by Guarantee)',
    assetLock: 'Statutory CIC Asset Lock',
    surplusRule: '100% Reinvested in C&W Nature & Community Benefit',
    reservePct: 15,
    communitySharePct: 85,
    governanceNote: 'Strongest blend of commercial contracting agility, statutory community asset lock, and blended finance eligibility.'
  },
  clg: {
    id: 'clg',
    name: 'Company Limited by Guarantee (CLG)',
    assetLock: 'Constitutional Non-Distribution Clause',
    surplusRule: 'Recycled into Stewardship & Pipeline Development',
    reservePct: 15,
    communitySharePct: 85,
    governanceNote: 'Well-understood local authority / multi-stakeholder membership governance; flexible board representation.'
  },
  cls: {
    id: 'cls',
    name: 'Company Limited by Shares (CLS / SPV)',
    assetLock: 'Shareholder Agreement Controlled',
    surplusRule: 'Capped Dividend + Reserve Covenant',
    reservePct: 10,
    communitySharePct: 65,
    governanceNote: 'Suited for private equity co-investment SPVs; requires tight public-interest golden share safeguards.'
  }
});

// All 8 Mandatory Named Cheshire & Warrington Pipeline Schemes (ITT Section 3 Workstream 3)
export const PIPELINE_SCHEMES = Object.freeze([
  {
    id: 'P01',
    name: 'Re-Wetting the Gowy Programme',
    leadPartner: 'Cheshire Wildlife Trust & Catchment Partners',
    stage: 'Developed — Launch Candidate',
    landownerReadiness: 4,
    buyerAlignment: 4,
    capexGbp: 2400000,
    annualBngGbp: 420000,
    annualWaterNfmGbp: 310000,
    annualCarbonGbp: 185000,
    annualSocialValGbp: 145000,
    enablesGrowth: 'Water resilience & flood storage unlocking strategic sites',
    defaultSelected: true
  },
  {
    id: 'P02',
    name: 'Deescapes Landscape Recovery Scheme (LRS)',
    leadPartner: 'Deescapes Landholder Cluster & Defra LRS',
    stage: 'Developed — Launch Candidate',
    landownerReadiness: 4,
    buyerAlignment: 4,
    capexGbp: 3100000,
    annualBngGbp: 510000,
    annualWaterNfmGbp: 380000,
    annualCarbonGbp: 220000,
    annualSocialValGbp: 165000,
    enablesGrowth: 'Catchment water quality & rural productivity',
    defaultSelected: true
  },
  {
    id: 'P03',
    name: 'Mersey Rivers Trust Pipeline',
    leadPartner: 'Mersey Rivers Trust & United Utilities',
    stage: 'Developed — Launch Candidate',
    landownerReadiness: 4,
    buyerAlignment: 5,
    capexGbp: 1750000,
    annualBngGbp: 260000,
    annualWaterNfmGbp: 410000,
    annualCarbonGbp: 95000,
    annualSocialValGbp: 130000,
    enablesGrowth: 'Reduces water infrastructure constraints & CSO pressure',
    defaultSelected: true
  },
  {
    id: 'P04',
    name: 'Trees for Climate Delivery Pipeline',
    leadPartner: 'The Mersey Forest & Local Authorities',
    stage: 'Mature — Delivery Active',
    landownerReadiness: 5,
    buyerAlignment: 4,
    capexGbp: 1950000,
    annualBngGbp: 310000,
    annualWaterNfmGbp: 180000,
    annualCarbonGbp: 295000,
    annualSocialValGbp: 210000,
    enablesGrowth: 'Passive urban cooling & strategic employment site screening',
    defaultSelected: true
  },
  {
    id: 'P05',
    name: 'Cheshire & Warrington LNRS Priorities',
    leadPartner: 'CWAC Council & C&W LNRS Team',
    stage: 'Prioritised — Aggregation Ready',
    landownerReadiness: 3,
    buyerAlignment: 4,
    capexGbp: 2200000,
    annualBngGbp: 490000,
    annualWaterNfmGbp: 210000,
    annualCarbonGbp: 140000,
    annualSocialValGbp: 175000,
    enablesGrowth: 'Statutory BNG corridor supporting housing delivery',
    defaultSelected: true
  },
  {
    id: 'P06',
    name: 'Weaver-Gowy Programme (Feasibility Build-On)',
    leadPartner: 'Weaver-Gowy Partnership & Environment Agency',
    stage: 'Feasibility Complete — Scale-Up',
    landownerReadiness: 4,
    buyerAlignment: 5,
    capexGbp: 3600000,
    annualBngGbp: 580000,
    annualWaterNfmGbp: 520000,
    annualCarbonGbp: 260000,
    annualSocialValGbp: 230000,
    enablesGrowth: 'Strategic flood defence & wider private investment unlock',
    defaultSelected: true
  },
  {
    id: 'P07',
    name: 'Future Farming Group Opportunities',
    leadPartner: 'C&W Future Farming Group (Mayoral Investment Fund)',
    stage: 'Emerging — Year 2 Cohort',
    landownerReadiness: 3,
    buyerAlignment: 3,
    capexGbp: 1450000,
    annualBngGbp: 270000,
    annualWaterNfmGbp: 220000,
    annualCarbonGbp: 150000,
    annualSocialValGbp: 95000,
    enablesGrowth: 'Nutrient neutrality & resilient agri-food supply chains',
    defaultSelected: false
  },
  {
    id: 'P08',
    name: 'Local Nature Partnership Investment Opportunities',
    leadPartner: 'C&W Local Nature Partnership & Employers',
    stage: 'Emerging — Year 2–3 Cohort',
    landownerReadiness: 3,
    buyerAlignment: 4,
    capexGbp: 1300000,
    annualBngGbp: 235000,
    annualWaterNfmGbp: 145000,
    annualCarbonGbp: 110000,
    annualSocialValGbp: 240000,
    enablesGrowth: 'Urban green-blue infrastructure & community wellbeing',
    defaultSelected: false
  }
]);

export const SCHEME_MAP = Object.freeze(Object.fromEntries(PIPELINE_SCHEMES.map((s) => [s.id, s])));

// Mandatory 4-Tier Demand Categorisation (ITT Section 3 Workstream 2)
export const DEMAND_TIERS = Object.freeze({
  general_interest: { id: 'general_interest', label: 'General Interest', conversionProb: 0.15, color: '#6E5423' },
  qualified_opportunity: { id: 'qualified_opportunity', label: 'Qualified Opportunity', conversionProb: 0.40, color: '#0C6E77' },
  indicative_commitment: { id: 'indicative_commitment', label: 'Indicative Commitment', conversionProb: 0.70, color: '#245B26' },
  potential_contracted: { id: 'potential_contracted', label: 'Potential Contracted Demand', conversionProb: 0.90, color: '#1B1B26' }
});

// All 5 Mandatory Buyer Segments (ITT WS2) with illustrative scoping demand
export const BUYER_SEGMENTS = Object.freeze([
  { id: 'utilities', name: 'Water Utilities (e.g. United Utilities — NFM & Catchment)', tier: 'potential_contracted', grossDemandGbp: 4200000, drivers: 'PR24/AMP8 nature-based catchment & storm-overflow resilience' },
  { id: 'developers', name: 'Housing & Strategic Site Developers (Statutory BNG)', tier: 'indicative_commitment', grossDemandGbp: 3600000, drivers: '10% mandatory Biodiversity Net Gain units & local planning speed' },
  { id: 'infrastructure', name: 'Infrastructure Operators (Rail, Highways, Energy)', tier: 'qualified_opportunity', grossDemandGbp: 2500000, drivers: 'Corridor flood resilience, passive cooling & habitat mitigation' },
  { id: 'employers', name: 'Major Employers & Net-Zero Corporate Offtakers', tier: 'qualified_opportunity', grossDemandGbp: 1900000, drivers: 'Verified UK Woodland/Peatland Carbon + local Social Value ESG' },
  { id: 'delivery_partners', name: 'Public & Blended Finance Co-Funders (CWCA, Defra, EA)', tier: 'indicative_commitment', grossDemandGbp: 2800000, drivers: 'Devolved Mayoral Investment Fund & LNRS co-investment leverage' }
]);

// All 10 Mandatory Core Steering Group Stakeholders (ITT WS1 lines 35–44)
export const STEERING_GROUP = Object.freeze([
  { num: 1, group: 'Cheshire & Warrington Combined Authority (CWCA)', role: 'Strategic sponsor, Mayoral Investment Fund & devolved governance anchor', cadence: 'Core Steering Group (Monthly)' },
  { num: 2, group: 'Cheshire & Warrington Local Authorities (3 Councils)', role: 'Statutory planning, BNG local register, Outline Water Plan alignment', cadence: 'Core Steering Group + Legal T&F' },
  { num: 3, group: 'Water Utilities (e.g. United Utilities)', role: 'Anchor catchment buyer (NFM, nutrient & water-quality co-funding)', cadence: 'Core Steering Group + Market T&F' },
  { num: 4, group: 'Local Nature Partnership (LNP)', role: 'Ecological prioritisation & multi-sector regional coalition', cadence: 'Core Steering Group' },
  { num: 5, group: 'Local Nature Recovery Strategy (LNRS) Team', role: 'Match funder, statutory LNRS habitat mapping & pipeline alignment', cadence: 'Core Steering Group + Pipeline T&F' },
  { num: 6, group: 'The Mersey Forest', role: 'Woodland/Trees for Climate delivery & established community forest capacity', cadence: 'Core Steering Group + Pipeline T&F' },
  { num: 7, group: 'Cheshire & Warrington Future Farming Group', role: 'Landholder engagement, regenerative farming & rural participation model', cadence: 'Core Steering Group + Landholder T&F' },
  { num: 8, group: 'Defra Arms-Length Bodies (Natural England, EA, FC)', role: 'Regulatory alignment, BNG/LRS additionality rules & national policy sync', cadence: 'Core Steering Group + Assurance' },
  { num: 9, group: 'Local Catchment Partnerships (Weaver-Gowy, Dee, Mersey)', role: 'Landscape pipeline curation, MRV & catchment delivery partners', cadence: 'Pipeline Task & Finish Group' },
  { num: 10, group: 'Potential Offtakers Representative', role: 'Developer, infrastructure & employer buyer-side commercial reality check', cadence: 'Market Validation T&F Group' }
]);

// Exact Commercial Schedule (ITT Appendix 2 — Firm Fixed Price within £80,000 cap, 120d validity, £0 upfront)
export const PRINCIPAL_DAY_RATE_GBP = 600;
export const ITT_BUDGET_CAP_GBP = 80000;

export const ECW_WORKSTREAMS = Object.freeze([
  { id: 'ws1', code: 'WS1', deliverables: 'D1 Inception + D2 Strategic Need & Market Gaps', window: 'Feb 2027', days: 20, costGbp: 12000 },
  { id: 'ws2', code: 'WS2', deliverables: 'D3 Market Validation Report (4-Tier Demand)', window: 'Mar 2027', days: 22, costGbp: 13200 },
  { id: 'ws3', code: 'WS3', deliverables: 'D4 Environmental Investment Pipeline & Stackability', window: 'Apr 2027', days: 22, costGbp: 13200 },
  { id: 'ws4', code: 'WS4', deliverables: 'D5 Governance & Delivery Options Appraisal (A–D)', window: 'May 2027', days: 20, costGbp: 12000 },
  { id: 'ws5', code: 'WS5', deliverables: 'D6–D9 HM Treasury Five-Case OBC, 3-Yr Roadmap & 10p Summary', window: 'Jun – Jul 2027', days: 26, costGbp: 15600 }
]);

// Exact WCAG 2.1 (0.04045 sRGB threshold) Contrast Calculator
export function parseHexColor(hex) {
  if (typeof hex !== 'string') throw new TypeError('Hex must be string');
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new RangeError(`Invalid hex: ${hex}`);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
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

export const ECW_PALETTE_TOKENS = Object.freeze([
  { token: 'ECW Deep Slate Navy Primary', fg: '#1B1B26', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'ECW Signature Cyan on Navy Header', fg: '#4DC4CF', bg: '#1B1B26', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Calibrated Deep Teal (from #4DC4CF 2.08:1)', fg: '#0C6E77', bg: '#FFFFFF', minLevel: 'AA', minRatio: 4.5 },
  { token: 'Calibrated Woodland Green (from #3C763D)', fg: '#245B26', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Calibrated Deep Ochre (from #8A6D3B)', fg: '#6E5423', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Body Ink on ECW Warm Stone', fg: '#1B1B26', bg: '#F4F4F0', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Muted Slate on White', fg: '#4A4B5C', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 }
]);

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// --- WS1 & WS4: Multi-Criteria Options Appraisal (Object.hasOwn Safe) ---

export function appraiseDeliveryOptions(weights = {}) {
  const w = {
    riskBenefit: clamp(Number(weights.riskBenefit ?? 25), 5, 50),
    scalability: clamp(Number(weights.scalability ?? 20), 5, 50),
    governance: clamp(Number(weights.governance ?? 20), 5, 50),
    capability: clamp(Number(weights.capability ?? 20), 5, 50),
    costRisk: clamp(Number(weights.costRisk ?? 15), 5, 50)
  };
  const totalW = w.riskBenefit + w.scalability + w.governance + w.capability + w.costRisk;

  const ranked = Object.values(DELIVERY_OPTIONS).map((opt) => {
    const weighted = (
      opt.scores.riskBenefit * w.riskBenefit +
      opt.scores.scalability * w.scalability +
      opt.scores.governance * w.governance +
      opt.scores.capability * w.capability +
      opt.scores.costRisk * w.costRisk
    ) / totalW;
    const score100 = Math.round((weighted / 5) * 1000) / 10;
    return {
      ...opt,
      weightedScore5: Math.round(weighted * 100) / 100,
      score100
    };
  }).sort((a, b) => b.score100 - a.score100);

  return { normalizedWeights: w, totalWeight: totalW, ranked, recommended: ranked[0] };
}

// --- WS3 & WS5: 8-Scheme Pipeline Aggregation, Revenue Stackability & HM Treasury Five-Case NPV/BCR ---

export function evaluatePipelinePortfolio({
  selectedIds = PIPELINE_SCHEMES.filter((s) => s.defaultSelected).map((s) => s.id),
  optionId = 'opt_c',
  legalId = 'cic',
  allowCarbonStack = true,
  allowSocialValueStack = true,
  additionalityHaircutPct = 15,
  discountRatePct = 3.5,
  horizonYears = 10
} = {}) {
  const opt = Object.hasOwn(DELIVERY_OPTIONS, optionId) ? DELIVERY_OPTIONS[optionId] : DELIVERY_OPTIONS.opt_c;
  const legal = Object.hasOwn(LEGAL_STRUCTURES, legalId) ? LEGAL_STRUCTURES[legalId] : LEGAL_STRUCTURES.cic;
  const haircut = clamp(Number(additionalityHaircutPct) || 0, 0, 50) / 100;
  const discRate = clamp(Number(discountRatePct) || 3.5, 1.0, 10.0) / 100;
  const years = clamp(Math.round(Number(horizonYears) || 10), 5, 15);

  const validSchemes = [];
  const seen = new Set();
  for (const id of (Array.isArray(selectedIds) ? selectedIds : [])) {
    if (typeof id === 'string' && Object.hasOwn(SCHEME_MAP, id) && !seen.has(id)) {
      seen.add(id);
      validSchemes.push(SCHEME_MAP[id]);
    }
  }

  let totalCapexGbp = 0;
  let grossAnnualRevenueGbp = 0;
  let stackableAnnualRevenueGbp = 0;
  let doubleCountPreventedAnnualGbp = 0;
  let annualBngTotal = 0;
  let annualWaterTotal = 0;
  let annualCarbonTotal = 0;
  let annualSocialTotal = 0;

  for (const s of validSchemes) {
    totalCapexGbp += s.capexGbp;
    const rawTotal = s.annualBngGbp + s.annualWaterNfmGbp + s.annualCarbonGbp + s.annualSocialValGbp;
    grossAnnualRevenueGbp += rawTotal;

    // Defra/HM Treasury additionality & anti-double-counting stacking rules:
    // BNG + Water/NFM are distinct ecosystem services (compatible stack);
    // Carbon stacked onto statutory BNG parcels takes an additionality haircut (default 15% overlap);
    // Social value is tracked distinctly (non-cashable / ESG co-benefit) if toggled on.
    const bng = s.annualBngGbp;
    const water = s.annualWaterNfmGbp;
    const carbon = allowCarbonStack ? Math.round(s.annualCarbonGbp * (1 - haircut)) : 0;
    const social = allowSocialValueStack ? Math.round(s.annualSocialValGbp * (1 - haircut * 0.5)) : 0;
    const netScheme = bng + water + carbon + social;

    annualBngTotal += bng;
    annualWaterTotal += water;
    annualCarbonTotal += carbon;
    annualSocialTotal += social;
    stackableAnnualRevenueGbp += netScheme;
    doubleCountPreventedAnnualGbp += Math.max(0, rawTotal - netScheme);
  }

  // HM Treasury Green Book 3.5% Discounted Present Value (PV Benefits vs PV Costs)
  let pvCosts = totalCapexGbp + opt.setupCostGbp;
  let pvBenefits = 0;
  const yearly = [];

  for (let yr = 1; yr <= years; yr++) {
    const df = 1 / Math.pow(1 + discRate, yr);
    const ramp = yr === 1 ? 0.55 : yr === 2 ? 0.82 : 1.0;
    const annualBenefit = Math.round(stackableAnnualRevenueGbp * ramp);
    const annualCost = opt.annualOpexGbp;
    const operatingSurplus = Math.max(0, annualBenefit - annualCost);
    const reserveAlloc = Math.round(operatingSurplus * (legal.reservePct / 100));
    const communityRecycle = Math.round(operatingSurplus * (legal.communitySharePct / 100));

    pvBenefits += annualBenefit * df;
    pvCosts += annualCost * df;

    yearly.push({
      year: 2027 + yr,
      annualBenefit,
      annualCost,
      operatingSurplus,
      reserveAlloc,
      communityRecycle
    });
  }

  const pvBenefitsRounded = Math.round(pvBenefits);
  const pvCostsRounded = Math.round(pvCosts);
  const npvGbp = pvBenefitsRounded - pvCostsRounded;
  const bcr = pvCostsRounded > 0 ? Math.round((pvBenefits / pvCosts) * 100) / 100 : 0;
  const minViableDemandGbp = Math.round(opt.annualOpexGbp * 1.25);
  const launchViable = stackableAnnualRevenueGbp >= minViableDemandGbp && validSchemes.length >= 3;

  return {
    calibrationNotice: CALIBRATION_NOTICE,
    option: opt,
    legal,
    schemeCount: validSchemes.length,
    selectedIds: validSchemes.map((s) => s.id),
    totalCapexGbp,
    grossAnnualRevenueGbp,
    stackableAnnualRevenueGbp,
    doubleCountPreventedAnnualGbp,
    revenueSplit: {
      bng: annualBngTotal,
      waterNfm: annualWaterTotal,
      carbon: annualCarbonTotal,
      socialValue: annualSocialTotal
    },
    pvBenefitsGbp: pvBenefitsRounded,
    pvCostsGbp: pvCostsRounded,
    npvGbp,
    bcr,
    minViableDemandGbp,
    launchViable,
    yearly
  };
}

// --- WS2: 4-Tier Market Validation Aggregator ---

export function evaluateMarketDemand(segments = BUYER_SEGMENTS) {
  let totalGrossGbp = 0;
  let totalWeightedGbp = 0;
  const byTier = {
    general_interest: 0,
    qualified_opportunity: 0,
    indicative_commitment: 0,
    potential_contracted: 0
  };

  for (const seg of segments) {
    const tierObj = Object.hasOwn(DEMAND_TIERS, seg.tier) ? DEMAND_TIERS[seg.tier] : DEMAND_TIERS.general_interest;
    const gross = Math.max(0, Number(seg.grossDemandGbp) || 0);
    totalGrossGbp += gross;
    totalWeightedGbp += Math.round(gross * tierObj.conversionProb);
    byTier[tierObj.id] += gross;
  }

  return { totalGrossGbp, totalWeightedGbp, byTier };
}

// --- Hardened Data-Pipeline Path Guard (Pass-1 REJECTED_DOUBLE_ENCODING) ---

export function validateNivArtifactPath(rawInput) {
  if (typeof rawInput !== 'string' || !rawInput.trim()) {
    return { allowed: false, code: 'REJECTED_EMPTY', normalized: null, reason: 'Path must be a non-empty string.' };
  }
  const trimmed = rawInput.trim();
  if (/[\x00-\x1f\x7f]/.test(trimmed)) {
    return { allowed: false, code: 'REJECTED_CONTROL_CHARS', normalized: null, reason: 'Control characters / CRLF / null bytes prohibited.' };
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
    return { allowed: false, code: 'REJECTED_DOUBLE_ENCODING', normalized: null, reason: 'Double/nested percent-encoding blocked on pass 1.' };
  }
  if (decoded.includes('..') || decoded.startsWith('//') || decoded.includes('\\') || /^[a-z][a-z0-9+.-]*:/i.test(decoded)) {
    return { allowed: false, code: 'REJECTED_TRAVERSAL', normalized: null, reason: 'Directory traversal or decoded scheme blocked.' };
  }
  if (!/^\/?niv_data\/(lnrs|catchment|market|obc)\/[a-z0-9_-]+\.(json|csv|geojson|parquet)$/i.test(decoded)) {
    return { allowed: false, code: 'REJECTED_ALLOWLIST', normalized: null, reason: 'Must reside under niv_data/{lnrs,catchment,market,obc}/ with .json/.csv/.geojson/.parquet extension.' };
  }
  return { allowed: true, code: 'ALLOWED_NIV_DATA', normalized: decoded.replace(/^\/+/, ''), reason: 'Valid Cheshire & Warrington NIV dataset path.' };
}

// --- Recursive UK GDPR PII & NIV Pipeline Schema Validator (Traverses Nested Objects & Arrays!) ---

const PROHIBITED_PII_KEYS = Object.freeze([
  'email', 'phone', 'telephone', 'mobile', 'landowner_name', 'full_name',
  'home_address', 'personal_address', 'bank_iban', 'sort_code', 'ni_number',
  'nino', 'dob', 'date_of_birth', 'postcode_home'
]);

function scanRecursivePii(node, pathPrefix, errors, depth = 0) {
  if (depth > 16 || node === null || node === undefined || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      scanRecursivePii(node[i], `${pathPrefix}[${i}]`, errors, depth + 1);
    }
    return;
  }
  for (const key of Object.keys(node)) {
    const lk = key.toLowerCase();
    const fullPath = pathPrefix ? `${pathPrefix}.${key}` : key;
    if (PROHIBITED_PII_KEYS.includes(lk)) {
      errors.push(`UK GDPR PII BREACH at "${fullPath}": personal landowner/contact data prohibited in aggregate NIV datasets.`);
    }
    scanRecursivePii(node[key], fullPath, errors, depth + 1);
  }
}

export function validateNivSubmissionPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, errors: ['Payload must be a JSON object.'] };
  }
  scanRecursivePii(payload, '', errors, 0);

  if (!Object.hasOwn(payload, 'schema_version') || typeof payload.schema_version !== 'string') {
    errors.push('Missing required string "schema_version" (e.g. "cw-niv-v1").');
  }
  if (!Object.hasOwn(payload, 'schemes') || !Array.isArray(payload.schemes) || payload.schemes.length === 0) {
    errors.push('Missing non-empty "schemes" array.');
  } else {
    for (let i = 0; i < payload.schemes.length; i++) {
      const row = payload.schemes[i];
      if (!row || typeof row !== 'object' || Array.isArray(row)) {
        errors.push(`schemes[${i}]: must be object.`);
        continue;
      }
      if (!Object.hasOwn(SCHEME_MAP, row.scheme_id)) {
        errors.push(`schemes[${i}]: unknown scheme_id "${String(row.scheme_id)}".`);
      }
      if (!Object.hasOwn(DEMAND_TIERS, row.demand_tier)) {
        errors.push(`schemes[${i}]: invalid demand_tier "${String(row.demand_tier)}".`);
      }
      if (typeof row.est_capex_gbp !== 'number' || !Number.isFinite(row.est_capex_gbp) || row.est_capex_gbp <= 0) {
        errors.push(`schemes[${i}]: est_capex_gbp must be positive finite number.`);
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

export function exportPipelineToCsv(schemes = PIPELINE_SCHEMES) {
  const headers = ['ID', 'Pipeline Scheme', 'Lead Partner', 'Maturity Stage', 'Capex (GBP)', 'Annual BNG (GBP)', 'Annual Water/NFM (GBP)', 'Annual Carbon (GBP)', 'Annual Social Value (GBP)', 'Growth Enabler'];
  const lines = [headers.map(sanitizeCsvCell).join(',')];
  for (const s of schemes) {
    lines.push([
      s.id, s.name, s.leadPartner, s.stage, s.capexGbp,
      s.annualBngGbp, s.annualWaterNfmGbp, s.annualCarbonGbp, s.annualSocialValGbp, s.enablesGrowth
    ].map(sanitizeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

// --- Appendix 2 Commercial Price Schedule Calculator (Object.hasOwn Safe) ---

export function calculateEcwPricing({ vatMode = 'outside_uk_scope' } = {}) {
  const vatRates = Object.freeze({ outside_uk_scope: 0, uk_standard_20: 0.20 });
  const vatRate = Object.hasOwn(vatRates, vatMode) ? vatRates[vatMode] : 0;

  let totalDays = 0;
  let totalExclVat = 0;
  for (const ws of ECW_WORKSTREAMS) {
    totalDays += ws.days;
    totalExclVat += ws.costGbp;
  }

  const supplierVat = Math.round(totalExclVat * vatRate * 100) / 100;
  const totalInvoiced = Math.round((totalExclVat + supplierVat) * 100) / 100;
  const headroomUnderCap = ITT_BUDGET_CAP_GBP - totalExclVat;
  const headroomPct = Math.round((headroomUnderCap / ITT_BUDGET_CAP_GBP) * 1000) / 10;

  const schedule = ECW_WORKSTREAMS.map((ws) => ({
    ...ws,
    pct: Math.round((ws.costGbp / totalExclVat) * 10000) / 100
  }));

  return {
    dayRateGbp: PRINCIPAL_DAY_RATE_GBP,
    totalDays,
    totalExclVat,
    vatRate,
    supplierVat,
    totalInvoiced,
    ittCapGbp: ITT_BUDGET_CAP_GBP,
    headroomUnderCap,
    headroomPct,
    validityDays: 120,
    socialValueToolFeeGbp: 0,
    schedule
  };
}
