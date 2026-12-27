// Youth Futures Foundation (YFFIE00125) — England 16–24 NEET Transitions, Policy Lever & Scenario Engine
// Zero-dependency pure ESM deterministic multistate Markov engine + AQuA Book QA + SRS SDC guard + Costing
// HONEST DISCLOSURE: Baseline transition rates & subgroup shares in this interactive prototype are
// illustrative synthetic calibrations anchored to published England 16–24 NEET headlines (~12.5%, "around 1 in 8")
// pending disclosure-controlled ONS SRS Longitudinal Education Outcomes (LEO) Stage 1 & Stage 2 exports.

export const CALIBRATION_NOTICE =
  'Illustrative Prototype Calibration (synthetic baseline anchored to ~12.5% England 16–24 NEET) — official model runs ingest disclosure-controlled ONS SRS LEO Stage 1/2 transition coefficients & Youth Futures Outcomes Framework aggregate tables.';

export const STATES = Object.freeze([
  { id: 'edu', label: 'Education / Training', isNeet: false },
  { id: 'work', label: 'Employment / Apprenticeship', isNeet: false },
  { id: 'neet_unemp', label: 'Unemployed NEET', isNeet: true },
  { id: 'neet_inact', label: 'Inactive NEET (Incl. Health)', isNeet: true },
  { id: 'no_rec', label: 'No Recorded Activity (LEO)', isNeet: false }
]);

// Transparent alignment coefficient reconciling LEO "no recorded activity" against survey-based LFS NEET rates
export const NO_RECORDED_LFS_NEET_WEIGHT = 0.38;

export const REGIONS = Object.freeze({
  england: {
    id: 'england',
    name: 'England (All Regions)',
    pop16_24: 6180000,
    baseNeetRate: 0.125,
    unempShare: 0.43,
    inactShare: 0.45,
    noRecShare: 0.12,
    vacancyElasticity: 0.18,
    reliabilityGrade: 'High (National LFS + LEO)'
  },
  north_east: {
    id: 'north_east',
    name: 'North East (Pilot MSA 1: North East CA)',
    pop16_24: 298000,
    baseNeetRate: 0.156,
    unempShare: 0.44,
    inactShare: 0.46,
    noRecShare: 0.10,
    vacancyElasticity: 0.23,
    reliabilityGrade: 'Pilot MSA — High (Raked LEO + DfE/UC)'
  },
  west_midlands: {
    id: 'west_midlands',
    name: 'West Midlands (Pilot MSA 2: WMCA)',
    pop16_24: 695000,
    baseNeetRate: 0.141,
    unempShare: 0.45,
    inactShare: 0.43,
    noRecShare: 0.12,
    vacancyElasticity: 0.21,
    reliabilityGrade: 'Pilot MSA — High (Raked LEO + DfE/UC)'
  },
  north_west: {
    id: 'north_west',
    name: 'North West (Incl. Greater Manchester)',
    pop16_24: 825000,
    baseNeetRate: 0.138,
    unempShare: 0.42,
    inactShare: 0.47,
    noRecShare: 0.11,
    vacancyElasticity: 0.20,
    reliabilityGrade: 'High (Regional LFS + LEO)'
  },
  london: {
    id: 'london',
    name: 'London (GLA)',
    pop16_24: 990000,
    baseNeetRate: 0.109,
    unempShare: 0.47,
    inactShare: 0.37,
    noRecShare: 0.16,
    vacancyElasticity: 0.16,
    reliabilityGrade: 'High (Regional LFS + LEO)'
  },
  south_west: {
    id: 'south_west',
    name: 'South West',
    pop16_24: 612000,
    baseNeetRate: 0.106,
    unempShare: 0.39,
    inactShare: 0.49,
    noRecShare: 0.12,
    vacancyElasticity: 0.17,
    reliabilityGrade: 'High (Regional LFS + LEO)'
  }
});

export const SUBGROUPS = Object.freeze({
  all_16_24: { id: 'all_16_24', label: 'All Young People (16–24)', share: 1.0, riskMult: 1.0, inactiveBias: 1.0 },
  age_16_17: { id: 'age_16_17', label: 'Age 16–17 (RPA Cohort)', share: 0.22, riskMult: 0.54, inactiveBias: 0.85 },
  age_18_20: { id: 'age_18_20', label: 'Age 18–20 (Post-18 Transition)', share: 0.34, riskMult: 1.08, inactiveBias: 0.96 },
  age_21_24: { id: 'age_21_24', label: 'Age 21–24 (Early Career)', share: 0.44, riskMult: 1.17, inactiveBias: 1.12 },
  send: { id: 'send', label: 'Young People with SEND / EHCP', share: 0.15, riskMult: 1.92, inactiveBias: 1.38 },
  care_leavers: { id: 'care_leavers', label: 'Care-Experienced Young People', share: 0.018, riskMult: 2.65, inactiveBias: 1.32 },
  low_attainment: { id: 'low_attainment', label: 'No Level 2 English & Maths at 16', share: 0.27, riskMult: 1.78, inactiveBias: 1.10 },
  uc_claimants: { id: 'uc_claimants', label: 'Universal Credit / Benefit Claimants', share: 0.13, riskMult: 2.35, inactiveBias: 1.24 }
});

export const ECONOMIC_SCENARIOS = Object.freeze({
  central: {
    id: 'central',
    name: 'Central (Baseline Path)',
    description: 'Consistent with YFF SARIMAX Central outlook: steady vacancies, modest GDP growth.',
    annualNeetDrift: 0.0005,
    exitMultiplier: 1.0,
    inflowMultiplier: 1.0,
    scenarioUncertaintyPp: 0.45,
    shockYears: {}
  },
  optimistic: {
    id: 'optimistic',
    name: 'Optimistic (Strong Labour Demand)',
    description: 'Tighter labour market with higher youth vacancies and lower entry into unemployment.',
    annualNeetDrift: -0.0022,
    exitMultiplier: 1.09,
    inflowMultiplier: 0.93,
    scenarioUncertaintyPp: 0.55,
    shockYears: {}
  },
  pessimistic: {
    id: 'pessimistic',
    name: 'Pessimistic (Sluggish Hiring)',
    description: 'Weak youth hiring and elevated inactivity persistence across 2027–2036.',
    annualNeetDrift: 0.0026,
    exitMultiplier: 0.91,
    inflowMultiplier: 1.09,
    scenarioUncertaintyPp: 0.65,
    shockYears: {}
  },
  recession: {
    id: 'recession',
    name: 'Recession Downturn & Recovery (ITT Phase 2B Path)',
    description: '2-year demand contraction (2028–2029) followed by gradual 2030–2033 recovery.',
    annualNeetDrift: 0.0012,
    exitMultiplier: 0.97,
    inflowMultiplier: 1.03,
    scenarioUncertaintyPp: 0.85,
    shockYears: { 2028: { inflow: 1.24, exit: 0.82 }, 2029: { inflow: 1.18, exit: 0.86 }, 2030: { inflow: 1.04, exit: 0.96 }, 2031: { inflow: 0.97, exit: 1.05 } }
  }
});

// Exact 10 Indicative Policy Levers from YFFIE00125 ITT Pages 13–14
export const POLICY_LEVERS = Object.freeze([
  {
    id: 'L01',
    name: '1. Prevention before 16',
    channel: 'entry_risk',
    whatItChanges: 'Risk profile of young people reaching age 16',
    examples: 'Attendance support, SEND early support, Risk of NEET Indicator (RONI)',
    evidenceSource: 'YFF NEET Risk Index & Outcomes Framework',
    evidenceStrength: 'Quasi-Experimental',
    priorityMilburn: true,
    defaultReach: 0.25,
    effectSizeCentral: 0.14,
    effectSizeCiHalf: 0.045,
    persistenceYears: 4,
    demandCompeting: false,
    defaultActive: true
  },
  {
    id: 'L02',
    name: '2. Staying in learning at 16–18',
    channel: 'edu_retention',
    whatItChanges: 'Fewer moves from education to NEET incl. completing leaving qualification',
    examples: 'Careers guidance, FE college retention, participation duty enforcement',
    evidenceSource: 'DfE Participation & College Retention Evidence',
    evidenceStrength: 'Quasi-Experimental',
    priorityMilburn: true,
    defaultReach: 0.30,
    effectSizeCentral: 0.16,
    effectSizeCiHalf: 0.05,
    persistenceYears: 3,
    demandCompeting: false,
    defaultActive: true
  },
  {
    id: 'L03',
    name: '3. Re-engagement in learning',
    channel: 'neet_to_edu',
    whatItChanges: 'More moves from NEET back into education or structured training',
    examples: 'Re-engagement programmes, learn-or-earn guarantee',
    evidenceSource: 'Youth Employment Toolkit (cNMA Sept 2026)',
    evidenceStrength: 'cNMA Toolkit',
    priorityMilburn: true,
    defaultReach: 0.22,
    effectSizeCentral: 0.18,
    effectSizeCiHalf: 0.055,
    persistenceYears: 2,
    demandCompeting: false,
    defaultActive: false
  },
  {
    id: 'L04',
    name: '4. Employment support for unemployed NEET',
    channel: 'unemp_to_work',
    whatItChanges: 'More moves from unemployed NEET into sustained work',
    examples: 'Employment coaching, work placements, Jobs Guarantee / subsidised jobs',
    evidenceSource: 'Youth Employment Toolkit (cNMA) & UK ALMP Trials',
    evidenceStrength: 'UK Experimental',
    priorityMilburn: true,
    defaultReach: 0.35,
    effectSizeCentral: 0.22,
    effectSizeCiHalf: 0.05,
    persistenceYears: 2,
    demandCompeting: true,
    defaultActive: true
  },
  {
    id: 'L05',
    name: '5. Support for inactive NEET incl. health',
    channel: 'inact_to_active',
    whatItChanges: 'More moves from inactive NEET (ill-health/caring) into work or learning',
    examples: 'IPS health & employment support, faster mental-health access, supported internships',
    evidenceSource: 'Youth Employment Toolkit & UK IPS RCTs',
    evidenceStrength: 'UK Experimental',
    priorityMilburn: true,
    defaultReach: 0.24,
    effectSizeCentral: 0.19,
    effectSizeCiHalf: 0.055,
    persistenceYears: 3,
    demandCompeting: false,
    defaultActive: true
  },
  {
    id: 'L06',
    name: '6. Staying in work',
    channel: 'work_retention',
    whatItChanges: 'Fewer moves from employment back into NEET (reducing returns)',
    examples: 'In-work retention coaching, progression mentoring, employer onboarding',
    evidenceSource: 'Evidence and Gap Map (EGM) + Additional Analysis',
    evidenceStrength: 'International Evidence',
    priorityMilburn: false,
    defaultReach: 0.18,
    effectSizeCentral: 0.12,
    effectSizeCiHalf: 0.045,
    persistenceYears: 2,
    demandCompeting: false,
    defaultActive: false
  },
  {
    id: 'L07',
    name: '7. Apprenticeship & training places',
    channel: 'apprenticeship_expand',
    whatItChanges: 'Higher entry to and completion of Level 2 & 3 apprenticeships',
    examples: 'Wage subsidies, pre-apprenticeships, Growth & Skills Levy reform, regional brokerage',
    evidenceSource: 'Youth Employment Toolkit & DfE Apprenticeship Data',
    evidenceStrength: 'Quasi-Experimental',
    priorityMilburn: true,
    defaultReach: 0.28,
    effectSizeCentral: 0.17,
    effectSizeCiHalf: 0.05,
    persistenceYears: 3,
    demandCompeting: true,
    defaultActive: true
  },
  {
    id: 'L08',
    name: '8. Labour demand & cost of hiring',
    channel: 'labour_demand',
    whatItChanges: 'Moves into and out of work across all youth groups',
    examples: 'Hiring incentives, employer NI relief, sector growth, employment rights',
    evidenceSource: 'Macro-Elasticity & Youth Vacancy Calibration',
    evidenceStrength: 'Macro-Elasticity',
    priorityMilburn: false,
    defaultReach: 0.20,
    effectSizeCentral: 0.11,
    effectSizeCiHalf: 0.05,
    persistenceYears: 2,
    demandCompeting: true,
    defaultActive: false
  },
  {
    id: 'L09',
    name: '9. Wage floor (Feasibility Target)',
    channel: 'wage_floor',
    whatItChanges: 'Moves into & out of work for affected NMW age bands (requires ASHE/LFS pay)',
    examples: 'National Minimum Wage age-band reform vs. equalisation',
    evidenceSource: 'ASHE / LFS Hourly Pay + Minimum Wage Literature',
    evidenceStrength: 'Breakeven Assumption',
    priorityMilburn: false,
    defaultReach: 0.15,
    effectSizeCentral: -0.04,
    effectSizeCiHalf: 0.045,
    persistenceYears: 2,
    demandCompeting: false,
    defaultActive: false
  },
  {
    id: 'L10',
    name: '10. Benefits & conditionality (SimPaths)',
    channel: 'benefits_simpaths',
    whatItChanges: 'Multiple transitions via University of Essex SimPaths / UKMOD tax-benefit exchange',
    examples: 'Youth Allowance rate reform, entitlement thresholds for additional support',
    evidenceSource: 'SimPaths / UKMOD Exchange Format (Univ. of Essex)',
    evidenceStrength: 'SimPaths External Hook',
    priorityMilburn: true,
    defaultReach: 0.26,
    effectSizeCentral: 0.13,
    effectSizeCiHalf: 0.05,
    persistenceYears: 3,
    demandCompeting: false,
    defaultActive: false
  }
]);

export const LEVER_MAP = Object.freeze(
  Object.fromEntries(POLICY_LEVERS.map((l) => [l.id, l]))
);

// Pilot MSA & Local Authority Nowcast Diagnostics (Illustrative Prototype Calibration)
export const MSA_NOWCAST_PILOTS = Object.freeze([
  {
    code: 'E47000014',
    authority: 'North East Mayoral Combined Authority (Pilot MSA 1)',
    type: 'Mayoral Strategic Authority',
    leoLagged2024: 14.9,
    nowcast2026: 15.6,
    ciLow: 14.8,
    ciHigh: 16.4,
    inflowShare: 44,
    durationShare: 56,
    dfeNotKnownPct: 2.1,
    reliability: 'PASS — Publishable'
  },
  {
    code: 'E47000007',
    authority: 'West Midlands Combined Authority (Pilot MSA 2)',
    type: 'Mayoral Strategic Authority',
    leoLagged2024: 13.6,
    nowcast2026: 14.1,
    ciLow: 13.4,
    ciHigh: 14.8,
    inflowShare: 52,
    durationShare: 48,
    dfeNotKnownPct: 1.9,
    reliability: 'PASS — Publishable'
  },
  {
    code: 'E47000001',
    authority: 'Greater Manchester Combined Authority (Extension Test)',
    type: 'Mayoral Strategic Authority',
    leoLagged2024: 13.3,
    nowcast2026: 13.7,
    ciLow: 13.0,
    ciHigh: 14.4,
    inflowShare: 49,
    durationShare: 51,
    dfeNotKnownPct: 2.4,
    reliability: 'PASS — Publishable'
  },
  {
    code: 'E08000025',
    authority: 'Birmingham (Large Upper-Tier LA)',
    type: 'Local Authority',
    leoLagged2024: 15.1,
    nowcast2026: 15.7,
    ciLow: 14.7,
    ciHigh: 16.7,
    inflowShare: 53,
    durationShare: 47,
    dfeNotKnownPct: 2.2,
    reliability: 'PASS — Empirical Bayes Shrinkage'
  },
  {
    code: 'E08000021',
    authority: 'Newcastle upon Tyne (Medium LA)',
    type: 'Local Authority',
    leoLagged2024: 13.8,
    nowcast2026: 14.3,
    ciLow: 13.0,
    ciHigh: 15.6,
    inflowShare: 47,
    durationShare: 53,
    dfeNotKnownPct: 2.8,
    reliability: 'PASS — Medium Band'
  },
  {
    code: 'E06000053',
    authority: 'Small Rural LA (< 1,500 Youth Cohort — SDC Gate)',
    type: 'Local Authority (Small-Area Guard)',
    leoLagged2024: 11.4,
    nowcast2026: 11.8,
    ciLow: 9.1,
    ciHigh: 14.5,
    inflowShare: 50,
    durationShare: 50,
    dfeNotKnownPct: 5.9,
    reliability: 'HOLD — Roll Up to Regional/MSA Cluster'
  }
]);

// Exact YFFIE00125 Commercial Schedule (0% UK VAT Cross-Border Export, £0 Upfront, Break-Point Linked)
export const PRINCIPAL_DAY_RATE_GBP = 600;
export const ITT_BUDGET_CAP_GBP = 241000;

export const YFF_PHASES = Object.freeze([
  {
    id: 'p1_design',
    phase: 'Phase 1 — Design & LEO Stage 2 Spec',
    window: 'Feb – Apr 2027',
    gate: 'Break Point 1 (Late Apr 2027)',
    days: 45,
    costGbp: 27000,
    separateLine: false
  },
  {
    id: 'p2a_baseline',
    phase: 'Phase 2A — Baseline Engine, Back-Test, Lever Library & Pilot Nowcast',
    window: 'May – Aug 2027',
    gate: 'Break Point 2 (Mid-Aug 2027)',
    days: 70,
    costGbp: 42000,
    separateLine: false
  },
  {
    id: 'p2b_sarimax',
    phase: 'Phase 2B — Separate Cost Line: SARIMAX (2036) & 4-Quarter Update',
    window: 'Phase 2 (Date Agreed)',
    gate: 'Forecasting Sync Sign-Off',
    days: 20,
    costGbp: 12000,
    separateLine: true
  },
  {
    id: 'p3_policy_mvp',
    phase: 'Phase 3 — Policy & Package Engines, 2 MSAs, SimPaths Hook, Docs & Training',
    window: 'Aug 2027 – Jan 2028',
    gate: 'Model V1 MVP Acceptance',
    days: 65,
    costGbp: 39000,
    separateLine: false
  },
  {
    id: 'p4_support',
    phase: 'Support — Post-Handover Fixes, 2nd Training & Final Tagged Release',
    window: 'Jan – Mar 2028',
    gate: 'Final Tagged Release (Mar 2028)',
    days: 20,
    costGbp: 12000,
    separateLine: false
  }
]);

export const OPTIONAL_SCENARIO_UI = Object.freeze({
  id: 'opt_ui',
  name: 'Optional Separately Costed Interface (ITT p.15 & p.18): Local Browser Scenario-Runner UI',
  days: 20,
  costGbp: 12000,
  infrastructure: 'Zero supplier-owned infrastructure (static local HTML/JS + Python CLI runner)'
});

// Exact WCAG 2.1 Relative Luminance & Contrast (0.04045 sRGB Linearization Threshold)
export function parseHexColor(hex) {
  if (typeof hex !== 'string') throw new TypeError('Hex color must be a string');
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new RangeError(`Invalid 6-digit hex: ${hex}`);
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
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

export const YFF_PALETTE_TOKENS = Object.freeze([
  { token: 'Deep Berry Primary', fg: '#5B1237', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Berry Brand Wordmark', fg: '#6A1742', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Light Gold on Berry Header', fg: '#FFD166', bg: '#5B1237', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Calibrated Terracotta Accent (from #D44E1A)', fg: '#B23E12', bg: '#FFFFFF', minLevel: 'AA', minRatio: 4.5 },
  { token: 'YFF Teal Data Accent', fg: '#02697A', bg: '#FFFFFF', minLevel: 'AA', minRatio: 4.5 },
  { token: 'Mustard Gold Text Accent', fg: '#8A5B00', bg: '#FFFFFF', minLevel: 'AA', minRatio: 4.5 },
  { token: 'Body Ink on Warm Sand', fg: '#1D1720', bg: '#FDF9F6', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Muted Slate on White', fg: '#4E4352', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 }
]);

// --- Multistate Markov Transition Engine ---

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function normalizeRow(row) {
  const clamped = row.map((x) => Math.max(0.0001, x));
  const s = clamped.reduce((a, b) => a + b, 0);
  return clamped.map((x) => x / s);
}

/**
 * Build a validated 5x5 annual transition matrix [edu, work, neet_unemp, neet_inact, no_rec]
 * with multiplicative zero-double-counting policy levers + displacement dampening.
 */
export function buildTransitionMatrix({
  regionId = 'england',
  subgroupId = 'all_16_24',
  scenarioId = 'central',
  year = 2027,
  vacancyShiftPct = 0,
  activeLevers = [],
  reachScale = 1.0,
  overlapDiscount = 0.22,
  displacementRate = 0.14
} = {}) {
  const reg = Object.hasOwn(REGIONS, regionId) ? REGIONS[regionId] : REGIONS.england;
  const sub = Object.hasOwn(SUBGROUPS, subgroupId) ? SUBGROUPS[subgroupId] : SUBGROUPS.all_16_24;
  const scen = Object.hasOwn(ECONOMIC_SCENARIOS, scenarioId) ? ECONOMIC_SCENARIOS[scenarioId] : ECONOMIC_SCENARIOS.central;

  const yearShock = Object.hasOwn(scen.shockYears, year) ? scen.shockYears[year] : { inflow: 1.0, exit: 1.0 };
  const vacPct = clamp(Number(vacancyShiftPct) || 0, -25, 25);
  const vacFactor = 1 + (vacPct / 100) * reg.vacancyElasticity;

  // Base transition probabilities calibrated to equilibrium around regional + subgroup NEET risk
  const risk = clamp((reg.baseNeetRate / 0.125) * sub.riskMult, 0.45, 2.9);
  const inactB = sub.inactiveBias;

  const inflowMult = scen.inflowMultiplier * yearShock.inflow * clamp(2 - vacFactor, 0.78, 1.28);
  const exitMult = scen.exitMultiplier * yearShock.exit * clamp(vacFactor, 0.75, 1.30);

  // Validate active levers safely via Object.hasOwn
  const validLevers = [];
  const seen = new Set();
  for (const id of activeLevers) {
    if (typeof id === 'string' && Object.hasOwn(LEVER_MAP, id) && !seen.has(id)) {
      seen.add(id);
      validLevers.push(LEVER_MAP[id]);
    }
  }

  const scale = clamp(Number(reachScale) || 1.0, 0, 2.5);
  const ov = clamp(Number(overlapDiscount) || 0, 0, 0.6);
  const disp = clamp(Number(displacementRate) || 0, 0, 0.5);

  // Multiplicative composition per channel to prevent double counting
  function channelBoost(channels, applyDisplacement = false) {
    const matching = validLevers.filter((l) => channels.includes(l.channel));
    if (matching.length === 0) return { net: 0, grossSum: 0, uncertaintySq: 0 };
    let surv = 1.0;
    let grossSum = 0;
    let uSq = 0;
    let demandCount = 0;
    for (let i = 0; i < matching.length; i++) {
      const l = matching[i];
      const raw = clamp(l.defaultReach * scale, 0, 0.92) * l.effectSizeCentral;
      grossSum += raw;
      // Subsequent overlapping levers in same channel take overlap discount
      const adj = i === 0 ? raw : raw * (1 - ov);
      if (adj >= 0) {
        surv *= (1 - clamp(adj, 0, 0.65));
      } else {
        // Negative effect (e.g. wage floor sensitivity) increases hazard proportionally
        surv *= (1 + clamp(Math.abs(adj), 0, 0.30));
      }
      uSq += Math.pow(clamp(l.defaultReach * scale, 0, 0.92) * l.effectSizeCiHalf, 2);
      if (l.demandCompeting) demandCount++;
    }
    let net = 1 - surv;
    if (applyDisplacement && demandCount > 1 && net > 0) {
      net *= (1 - disp * Math.min(1, (demandCount - 1) * 0.65));
    }
    return { net: clamp(net, -0.25, 0.55), grossSum, uncertaintySq: uSq };
  }

  const eduRet = channelBoost(['edu_retention', 'benefits_simpaths'], false);
  const workRet = channelBoost(['work_retention', 'labour_demand', 'wage_floor', 'apprenticeship_expand'], false);
  const neetEdu = channelBoost(['neet_to_edu', 'apprenticeship_expand', 'benefits_simpaths'], false);
  const unempWork = channelBoost(['unemp_to_work', 'apprenticeship_expand', 'labour_demand', 'wage_floor', 'benefits_simpaths'], true);
  const inactAct = channelBoost(['inact_to_active', 'benefits_simpaths'], false);
  const entryPrev = channelBoost(['entry_risk'], false);

  // Row 0: From Education [edu, work, neet_unemp, neet_inact, no_rec]
  const eduToUnemp = clamp(0.032 * risk * inflowMult * (1 - eduRet.net), 0.005, 0.28);
  const eduToInact = clamp(0.021 * risk * inactB * inflowMult * (1 - eduRet.net * 0.75), 0.004, 0.22);
  const eduToNoRec = 0.011;
  const eduToWork = clamp(0.255 * exitMult * (1 + Math.max(0, unempWork.net) * 0.22), 0.10, 0.50);
  const rowEdu = normalizeRow([Math.max(0.20, 1 - eduToWork - eduToUnemp - eduToInact - eduToNoRec), eduToWork, eduToUnemp, eduToInact, eduToNoRec]);

  // Row 1: From Work [edu, work, neet_unemp, neet_inact, no_rec]
  const workToUnemp = clamp(0.031 * risk * inflowMult * (1 - workRet.net), 0.005, 0.26);
  const workToInact = clamp(0.020 * risk * inactB * inflowMult * (1 - workRet.net * 0.65), 0.004, 0.20);
  const workToNoRec = 0.010;
  const workToEdu = 0.055;
  const rowWork = normalizeRow([workToEdu, Math.max(0.42, 1 - workToEdu - workToUnemp - workToInact - workToNoRec), workToUnemp, workToInact, workToNoRec]);

  // Row 2: From Unemployed NEET [edu, work, neet_unemp, neet_inact, no_rec]
  const unempToEdu = clamp(0.118 * (1 + neetEdu.net * 1.35), 0.04, 0.42);
  const unempToWork = clamp(0.335 * exitMult * (1 + unempWork.net * 1.45), 0.08, 0.68);
  const unempToInact = clamp(0.105 * inactB * (1 - inactAct.net * 0.3), 0.03, 0.28);
  const unempToNoRec = 0.028;
  const rowUnemp = normalizeRow([unempToEdu, unempToWork, Math.max(0.08, 1 - unempToEdu - unempToWork - unempToInact - unempToNoRec), unempToInact, unempToNoRec]);

  // Row 3: From Inactive NEET [edu, work, neet_unemp, neet_inact, no_rec]
  const inactToEdu = clamp(0.078 * (1 + (inactAct.net * 0.8 + neetEdu.net * 0.6)), 0.02, 0.32);
  const inactToWork = clamp(0.142 * exitMult * (1 + inactAct.net * 1.45 + Math.max(0, unempWork.net) * 0.25), 0.04, 0.45);
  const inactToUnemp = clamp(0.085 * (1 + inactAct.net * 0.35), 0.03, 0.24);
  const inactToNoRec = 0.032;
  const rowInact = normalizeRow([inactToEdu, inactToWork, inactToUnemp, Math.max(0.22, 1 - inactToEdu - inactToWork - inactToUnemp - inactToNoRec), inactToNoRec]);

  // Row 4: From No Recorded Activity [edu, work, neet_unemp, neet_inact, no_rec]
  const rowNoRec = normalizeRow([0.08, 0.16 * exitMult, 0.05, 0.06, 0.65]);

  const policyUncertaintyPp = Math.sqrt(
    eduRet.uncertaintySq + workRet.uncertaintySq + neetEdu.uncertaintySq +
    unempWork.uncertaintySq + inactAct.uncertaintySq + entryPrev.uncertaintySq
  ) * 100 * 0.35;

  return {
    matrix: [rowEdu, rowWork, rowUnemp, rowInact, rowNoRec],
    entryRiskReduction: entryPrev.net,
    policyUncertaintyPp,
    activeLeverCount: validLevers.length
  };
}

function initialDistribution(reg, sub) {
  const neetTarget = clamp(reg.baseNeetRate * sub.riskMult, 0.045, 0.36);
  const noRec = clamp(neetTarget * reg.noRecShare / NO_RECORDED_LFS_NEET_WEIGHT * 0.35, 0.015, 0.06);
  const explicitNeet = Math.max(0.03, neetTarget - noRec * NO_RECORDED_LFS_NEET_WEIGHT);
  const inactWeight = reg.inactShare * sub.inactiveBias;
  const unempWeight = reg.unempShare;
  const norm = inactWeight + unempWeight;
  const neetInact = explicitNeet * (inactWeight / norm);
  const neetUnemp = explicitNeet * (unempWeight / norm);
  const nonNeet = Math.max(0.50, 1 - neetInact - neetUnemp - noRec);
  const eduShare = sub.id === 'age_16_17' ? 0.78 : sub.id === 'age_18_20' ? 0.48 : sub.id === 'age_21_24' ? 0.16 : 0.42;
  return [nonNeet * eduShare, nonNeet * (1 - eduShare), neetUnemp, neetInact, noRec];
}

function alignedNeetRate(dist) {
  return dist[2] + dist[3] + dist[4] * NO_RECORDED_LFS_NEET_WEIGHT;
}

/**
 * Simulate 2027..2027+horizonYears stocks, flows, uncertainty ranges, and plain-language driver decomposition.
 */
export function simulateNeetProjection(opts = {}) {
  const regionId = Object.hasOwn(REGIONS, opts.regionId) ? opts.regionId : 'england';
  const subgroupId = Object.hasOwn(SUBGROUPS, opts.subgroupId) ? opts.subgroupId : 'all_16_24';
  const scenarioId = Object.hasOwn(ECONOMIC_SCENARIOS, opts.scenarioId) ? opts.scenarioId : 'central';
  const horizonYears = clamp(Math.round(Number(opts.horizonYears) || 9), 5, 10);
  const vacancyShiftPct = clamp(Number(opts.vacancyShiftPct) || 0, -25, 25);
  const activeLevers = Array.isArray(opts.activeLevers) ? opts.activeLevers : [];
  const reachScale = clamp(Number(opts.reachScale ?? 1.0), 0, 2.5);
  const overlapDiscount = clamp(Number(opts.overlapDiscount ?? 0.22), 0, 0.6);
  const displacementRate = clamp(Number(opts.displacementRate ?? 0.14), 0, 0.5);

  const reg = REGIONS[regionId];
  const sub = SUBGROUPS[subgroupId];
  const scen = ECONOMIC_SCENARIOS[scenarioId];
  const startYear = 2027;
  const basePop = Math.round(reg.pop16_24 * sub.share);

  function runCore(sId, vacPct, levers, rScale) {
    let dist = initialDistribution(reg, sub);
    const series = [];
    const sc = ECONOMIC_SCENARIOS[sId];
    const startNeet = alignedNeetRate(dist);
    let cumSpellYears = 0;

    for (let step = 0; step <= horizonYears; step++) {
      const yr = startYear + step;
      // ONS-consistent illustrative youth cohort projection (+0.32%/yr demographic bulge 2027-2031, flattening after)
      const popFactor = 1 + Math.min(step, 5) * 0.0032 + Math.max(0, step - 5) * 0.0008;
      const pop = Math.round(basePop * popFactor);
      const neetRate = alignedNeetRate(dist);
      const neetCount = Math.round(pop * neetRate);

      // Compute step transition to next year
      const { matrix, entryRiskReduction, policyUncertaintyPp } = buildTransitionMatrix({
        regionId,
        subgroupId,
        scenarioId: sId,
        year: yr,
        vacancyShiftPct: vacPct,
        activeLevers: levers,
        reachScale: rScale,
        overlapDiscount,
        displacementRate
      });

      const inflowRate = dist[0] * (matrix[0][2] + matrix[0][3]) + dist[1] * (matrix[1][2] + matrix[1][3]);
      const exitRate = dist[2] * (matrix[2][0] + matrix[2][1]) + dist[3] * (matrix[3][0] + matrix[3][1]);
      const sustainedExitShare = clamp(1 - (matrix[1][2] + matrix[1][3] + matrix[0][2] + matrix[0][3]) * 0.5, 0.65, 0.96);
      const returnRiskPct = Math.round((matrix[1][2] + matrix[1][3]) * 1000) / 10;
      cumSpellYears += neetRate;

      // Combine 4 uncertainty sources cleanly (ITT p.10)
      const samplingHalfPp = (reg.id === 'england' ? 0.25 : 0.42) * Math.sqrt(1 + step * 0.08);
      const scenHalfPp = sc.scenarioUncertaintyPp * Math.sqrt((step + 1) / horizonYears);
      const polHalfPp = policyUncertaintyPp * Math.min(1, (step + 0.5) / 3);
      const totalHalfPp = Math.sqrt(samplingHalfPp ** 2 + scenHalfPp ** 2 + polHalfPp ** 2);

      series.push({
        year: yr,
        pop,
        neetRatePct: Math.round(neetRate * 10000) / 100,
        neetCount,
        unempCount: Math.round(pop * dist[2]),
        inactCount: Math.round(pop * dist[3]),
        noRecCount: Math.round(pop * dist[4]),
        inflowCount: Math.round(pop * inflowRate),
        exitCount: Math.round(pop * exitRate),
        sustainedExitCount: Math.round(pop * exitRate * sustainedExitShare),
        returnRiskPct,
        ciLowPct: Math.round(Math.max(1.5, neetRate * 100 - totalHalfPp) * 100) / 100,
        ciHighPct: Math.round(Math.min(45, neetRate * 100 + totalHalfPp) * 100) / 100,
        uncertainty: {
          samplingPp: Math.round(samplingHalfPp * 100) / 100,
          policyPp: Math.round(polHalfPp * 100) / 100,
          scenarioPp: Math.round(scenHalfPp * 100) / 100,
          totalHalfPp: Math.round(totalHalfPp * 100) / 100
        },
        dist: dist.map((x) => Math.round(x * 10000) / 10000)
      });

      if (step < horizonYears) {
        // Evolve cohort (8/9 continuing + 1/9 entering age-16 cohort affected by Lever 1 Prevention!)
        const nextCont = [0, 0, 0, 0, 0];
        for (let i = 0; i < 5; i++) {
          for (let j = 0; j < 5; j++) {
            nextCont[j] += dist[i] * matrix[i][j];
          }
        }
        // Incoming 16yo cohort profile
        const baseEntryNeet = clamp(startNeet * 0.58 * (1 - entryRiskReduction), 0.02, 0.25);
        const entryDist = [0.76 - baseEntryNeet * 0.7, 0.24 - baseEntryNeet * 0.3, baseEntryNeet * 0.45, baseEntryNeet * 0.45, baseEntryNeet * 0.10];
        const nextDist = normalizeRow(nextCont.map((v, idx) => (8 / 9) * v + (1 / 9) * entryDist[idx]));
        // Apply mild structural drift per scenario while conserving probabilities
        const drift = sc.annualNeetDrift;
        if (Math.abs(drift) > 0) {
          const dShift = clamp(drift, -0.005, 0.005);
          nextDist[2] = Math.max(0.005, nextDist[2] + dShift * 0.55);
          nextDist[3] = Math.max(0.005, nextDist[3] + dShift * 0.45);
          nextDist[1] = Math.max(0.05, nextDist[1] - dShift);
        }
        dist = normalizeRow(nextDist);
      }
    }

    return { series, cumSpellYears: Math.round(cumSpellYears * 100) / 100 };
  }

  // Run 3 counterfactuals for exact plain-language Driver Decomposition (Population vs Economy vs Policy!)
  const refCentral = runCore('central', 0, [], 1.0);
  const econOnly = runCore(scenarioId, vacancyShiftPct, [], 1.0);
  const fullPolicy = runCore(scenarioId, vacancyShiftPct, activeLevers, reachScale);

  const s0 = fullPolicy.series[0];
  const refEnd = refCentral.series[horizonYears];
  const econEnd = econOnly.series[horizonYears];
  const polEnd = fullPolicy.series[horizonYears];

  // Exact headcount decomposition (Population vs Economy vs Policy === Total Change from 2027!)
  const totalHeadDelta = polEnd.neetCount - s0.neetCount;
  const popAndBaselineDriftHeads = refEnd.neetCount - s0.neetCount;
  const economyHeads = econEnd.neetCount - refEnd.neetCount;
  const policyHeads = polEnd.neetCount - econEnd.neetCount;

  // Exact rate-pp decomposition (Baseline Drift vs Economy vs Policy === Total Rate Change from 2027!)
  const totalRateDeltaPp = Math.round((polEnd.neetRatePct - s0.neetRatePct) * 100) / 100;
  const baselineDriftPp = Math.round((refEnd.neetRatePct - s0.neetRatePct) * 100) / 100;
  const economyPp = Math.round((econEnd.neetRatePct - refEnd.neetRatePct) * 100) / 100;
  const policyPp = Math.round((polEnd.neetRatePct - econEnd.neetRatePct) * 100) / 100;

  // Compute naive sum of single-lever reductions to show overlap/displacement prevented double counting
  let naiveSingleLeverSumHeads = 0;
  const validIds = [...new Set(activeLevers.filter((id) => typeof id === 'string' && Object.hasOwn(LEVER_MAP, id)))];
  for (const id of validIds) {
    const solo = runCore(scenarioId, vacancyShiftPct, [id], reachScale);
    naiveSingleLeverSumHeads += (solo.series[horizonYears].neetCount - econEnd.neetCount);
  }
  const doubleCountPreventedHeads = Math.max(0, Math.abs(naiveSingleLeverSumHeads) - Math.abs(policyHeads));

  return {
    calibrationNotice: CALIBRATION_NOTICE,
    config: { regionId, regionName: reg.name, subgroupId, subgroupLabel: sub.label, scenarioId, scenarioName: scen.name, horizonYears, vacancyShiftPct, activeLevers: validIds, reachScale, overlapDiscount, displacementRate },
    baselineSeries: econOnly.series,
    policySeries: fullPolicy.series,
    summary: {
      startYear,
      endYear: startYear + horizonYears,
      startRatePct: s0.neetRatePct,
      baselineEndRatePct: econEnd.neetRatePct,
      policyEndRatePct: polEnd.neetRatePct,
      startCount: s0.neetCount,
      baselineEndCount: econEnd.neetCount,
      policyEndCount: polEnd.neetCount,
      cumSpellYears: fullPolicy.cumSpellYears,
      ciLowPct: polEnd.ciLowPct,
      ciHighPct: polEnd.ciHighPct,
      decomposition: {
        totalHeadDelta,
        popAndBaselineDriftHeads,
        economyHeads,
        policyHeads,
        totalRateDeltaPp,
        baselineDriftPp,
        economyPp,
        policyPp,
        naiveSingleLeverSumHeads,
        doubleCountPreventedHeads
      }
    }
  };
}

/**
 * Goal-Seek Solver (ITT p.3 & p.8: "what would it take to reach a target NEET rate?")
 */
export function solveTargetNeetRate({ targetRatePct = 10.0, regionId = 'england', subgroupId = 'all_16_24', scenarioId = 'central', horizonYears = 9, vacancyShiftPct = 0, activeLevers = ['L01', 'L02', 'L04', 'L05', 'L07'] } = {}) {
  const target = clamp(Number(targetRatePct) || 10.0, 2.0, 30.0);
  const validIds = [...new Set((activeLevers || []).filter((id) => typeof id === 'string' && Object.hasOwn(LEVER_MAP, id)))];
  if (validIds.length === 0) {
    return { achievable: false, requiredScale: null, achievedRatePct: null, message: 'Select at least one active policy lever to run Goal-Seek.' };
  }

  const base = simulateNeetProjection({ regionId, subgroupId, scenarioId, horizonYears, vacancyShiftPct, activeLevers: validIds, reachScale: 0 });
  const baseEnd = base.summary.policyEndRatePct;
  if (baseEnd <= target) {
    return { achievable: true, requiredScale: 0, achievedRatePct: baseEnd, message: `Target (${target.toFixed(2)}%) is already met on the no-policy baseline (${baseEnd.toFixed(2)}%).` };
  }

  const maxRun = simulateNeetProjection({ regionId, subgroupId, scenarioId, horizonYears, vacancyShiftPct, activeLevers: validIds, reachScale: 2.5 });
  const minAchievable = maxRun.summary.policyEndRatePct;
  if (minAchievable > target) {
    return {
      achievable: false,
      requiredScale: 2.5,
      achievedRatePct: minAchievable,
      message: `Target (${target.toFixed(2)}%) exceeds defensible 2.5× reach envelope for selected levers (best achievable: ${minAchievable.toFixed(2)}%). Add levers or improve labour demand.`
    };
  }

  let lo = 0;
  let hi = 2.5;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    const res = simulateNeetProjection({ regionId, subgroupId, scenarioId, horizonYears, vacancyShiftPct, activeLevers: validIds, reachScale: mid });
    if (res.summary.policyEndRatePct > target) lo = mid;
    else hi = mid;
  }
  const solvedScale = Math.round(hi * 100) / 100;
  const verify = simulateNeetProjection({ regionId, subgroupId, scenarioId, horizonYears, vacancyShiftPct, activeLevers: validIds, reachScale: solvedScale });
  return {
    achievable: true,
    requiredScale: solvedScale,
    achievedRatePct: verify.summary.policyEndRatePct,
    headsReduced: verify.summary.baselineEndCount - verify.summary.policyEndCount,
    message: `Requires ${solvedScale.toFixed(2)}× baseline reach across ${validIds.length} active levers → ${verify.summary.policyEndRatePct.toFixed(2)}% NEET in ${verify.summary.endYear} (${(verify.summary.baselineEndCount - verify.summary.policyEndCount).toLocaleString('en-GB')} fewer NEETs vs baseline).`
  };
}

// --- Hardened ONS SRS LEO Path & Disclosure-Control Validator (Pass-1 REJECTED_DOUBLE_ENCODING) ---

export function validateLeoArtifactPath(rawInput) {
  if (typeof rawInput !== 'string' || !rawInput.trim()) {
    return { allowed: false, code: 'REJECTED_EMPTY', normalized: null, reason: 'Input path must be a non-empty string.' };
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
  // Pass-1 strict double-encoding defense (#425 standard!)
  if (/%[0-9a-f]{2}/i.test(decoded)) {
    return { allowed: false, code: 'REJECTED_DOUBLE_ENCODING', normalized: null, reason: 'Nested / double percent-encoding detected and blocked on pass 1.' };
  }
  if (decoded.includes('..') || decoded.startsWith('//') || decoded.includes('\\') || /^[a-z][a-z0-9+.-]*:/i.test(decoded)) {
    return { allowed: false, code: 'REJECTED_TRAVERSAL', normalized: null, reason: 'Directory traversal or decoded scheme blocked.' };
  }
  if (!/^\/?leo_exports\/stage[12]\/[a-z0-9_-]+\.(parquet|csv|json)$/i.test(decoded)) {
    return { allowed: false, code: 'REJECTED_ALLOWLIST', normalized: null, reason: 'Path must reside under leo_exports/stage1/ or stage2/ with .parquet/.csv/.json extension.' };
  }
  return { allowed: true, code: 'ALLOWED_SRS_EXPORT', normalized: decoded.replace(/^\/+/, ''), reason: 'Valid disclosure-controlled LEO export path.' };
}

// ONS SRS Statistical Disclosure Control + SimPaths Exchange Schema Guard
const PROHIBITED_PII_FIELDS = Object.freeze(['nino', 'national_insurance', 'pupil_id', 'upn', 'dob', 'date_of_birth', 'postcode_full', 'full_name', 'address', 'nhs_number']);

export function validateSimPathsOrLeoPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, errors: ['Payload must be a JSON object.'] };
  }
  const keys = Object.keys(payload).map((k) => k.toLowerCase());
  for (const pii of PROHIBITED_PII_FIELDS) {
    if (keys.includes(pii)) {
      errors.push(`SRS DISCLOSURE BREACH: Prohibited individual-level PII field "${pii}" detected.`);
    }
  }
  if (!Object.hasOwn(payload, 'schema_version') || typeof payload.schema_version !== 'string') {
    errors.push('Missing required string field "schema_version" (e.g. "yff-simpaths-v1").');
  }
  if (!Object.hasOwn(payload, 'min_cell_count') || typeof payload.min_cell_count !== 'number' || payload.min_cell_count < 10) {
    errors.push('ONS SRS small-cell suppression gate failed: "min_cell_count" must be >= 10 (rounded/suppressed).');
  }
  if (!Object.hasOwn(payload, 'transition_deltas') || !Array.isArray(payload.transition_deltas) || payload.transition_deltas.length === 0) {
    errors.push('Missing non-empty "transition_deltas" array.');
  } else {
    for (let i = 0; i < payload.transition_deltas.length; i++) {
      const row = payload.transition_deltas[i];
      if (!row || typeof row !== 'object') { errors.push(`Row ${i}: must be object.`); continue; }
      if (!Object.hasOwn(SUBGROUPS, row.subgroup)) errors.push(`Row ${i}: unknown subgroup "${String(row.subgroup)}".`);
      if (typeof row.delta_pp !== 'number' || !Number.isFinite(row.delta_pp) || Math.abs(row.delta_pp) > 25) {
        errors.push(`Row ${i}: delta_pp must be finite number within [-25, +25].`);
      }
      if (typeof row.se_pp !== 'number' || !Number.isFinite(row.se_pp) || row.se_pp < 0) {
        errors.push(`Row ${i}: se_pp must be non-negative standard error.`);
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

export function exportLeversToCsv(levers = POLICY_LEVERS) {
  const headers = ['Lever ID', 'Policy Lever', 'What It Changes', 'Example Policies', 'Evidence Source', 'Evidence Strength', 'Priority Milburn', 'Central Effect', 'CI Half-Width', 'Default Reach'];
  const lines = [headers.map(sanitizeCsvCell).join(',')];
  for (const l of levers) {
    lines.push([
      l.id, l.name, l.whatItChanges, l.examples, l.evidenceSource, l.evidenceStrength,
      l.priorityMilburn ? 'Yes' : 'No',
      `${(l.effectSizeCentral * 100).toFixed(1)}%`,
      `±${(l.effectSizeCiHalf * 100).toFixed(1)}%`,
      `${Math.round(l.defaultReach * 100)}%`
    ].map(sanitizeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

// --- Commercial Costing & Break-Point Calculator (Object.hasOwn Safe) ---

export function calculateYffPricing({ includeOptionalUi = false, vatStatus = 'zero_export' } = {}) {
  const vatRates = Object.freeze({ zero_export: 0, uk_standard_20: 0.20 });
  const vatRate = Object.hasOwn(vatRates, vatStatus) ? vatRates[vatStatus] : 0;

  let coreDays = 0;
  let coreTotalGbp = 0;
  let sarimaxLineGbp = 0;
  let sarimaxDays = 0;

  for (const p of YFF_PHASES) {
    coreDays += p.days;
    coreTotalGbp += p.costGbp;
    if (p.separateLine) {
      sarimaxLineGbp += p.costGbp;
      sarimaxDays += p.days;
    }
  }

  const optDays = includeOptionalUi ? OPTIONAL_SCENARIO_UI.days : 0;
  const optGbp = includeOptionalUi ? OPTIONAL_SCENARIO_UI.costGbp : 0;
  const totalExclVat = coreTotalGbp + optGbp;
  const vatAmount = Math.round(totalExclVat * vatRate * 100) / 100;
  const totalInclVat = Math.round((totalExclVat + vatAmount) * 100) / 100;
  const headroomUnderCap = ITT_BUDGET_CAP_GBP - coreTotalGbp;

  const schedule = YFF_PHASES.map((p) => ({
    id: p.id,
    gate: p.gate,
    window: p.window,
    days: p.days,
    amountGbp: p.costGbp,
    pctOfCore: Math.round((p.costGbp / coreTotalGbp) * 10000) / 100
  }));

  return {
    dayRateGbp: PRINCIPAL_DAY_RATE_GBP,
    coreDays,
    coreTotalGbp,
    sarimaxDays,
    sarimaxLineGbp,
    optionalUiIncluded: Boolean(includeOptionalUi),
    optionalUiDays: optDays,
    optionalUiGbp: optGbp,
    totalDays: coreDays + optDays,
    totalExclVat,
    vatRate,
    vatAmount,
    totalInclVat,
    ittCapGbp: ITT_BUDGET_CAP_GBP,
    headroomUnderCap,
    schedule
  };
}
