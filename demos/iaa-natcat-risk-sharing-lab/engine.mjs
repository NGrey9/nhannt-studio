// IAA Natural Catastrophe Risk-Sharing Decision Framework Lab — Deterministic Actuarial & Governance Engine
// Zero external dependencies. Standard-Excel formula parity (zero VBA/add-ins).

export const PALETTE_PAIRS = [
  { name: 'Primary ink on canvas', fg: '#0F1A2A', bg: '#F7F9FC' },
  { name: 'Primary ink on card', fg: '#0F1A2A', bg: '#FFFFFF' },
  { name: 'Muted ink on tint', fg: '#334457', bg: '#EFF4F9' },
  { name: 'IAA Navy on card', fg: '#01447D', bg: '#FFFFFF' },
  { name: 'IAA Navy on tint', fg: '#01447D', bg: '#EFF4F9' },
  { name: 'Marine Teal on tint', fg: '#004A59', bg: '#EFF4F9' },
  { name: 'Actuarial Amber on tint', fg: '#6B3B00', bg: '#EFF4F9' },
  { name: 'Alert Crimson on tint', fg: '#8A1525', bg: '#EFF4F9' },
  { name: 'White on IAA Navy', fg: '#FFFFFF', bg: '#01447D' },
  { name: 'White on Marine Teal', fg: '#FFFFFF', bg: '#004A59' },
  { name: 'White on Actuarial Amber', fg: '#FFFFFF', bg: '#6B3B00' },
  { name: 'White on Alert Crimson', fg: '#FFFFFF', bg: '#8A1525' },
];

function hexToRgb(hex) {
  const clean = String(hex || '').replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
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
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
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

// Verbatim RFP Sec. 4: Three mandatory case-study archetypes (stylised illustrative numbers for transparent testing)
export const CASE_STUDIES = {
  mature_flood: {
    id: 'mature_flood',
    archetype: 'Mature Market Flood Pool (Public-Private)',
    title: 'UK-Style Residential Flood Pool (Flood Re Archetype)',
    peril: 'River & Coastal Flood',
    currency: 'USD M (Stylised)',
    takeUpPct: 86,
    baseGrossLoss: 4200, // 1-in-100 yr stylised event ($M)
    baseAAL: 260,
    annualPublicBudget: 180000,
    primaryInsurerShare: 0.22,
    poolReinsuranceCap: 2400,
    capitalMarketsCap: 350,
    sovereignBackstopCap: 700,
    poolCapitalReserve: 950,
    subsidyShareBase: 26,
    repeatLossShareBase: 10.5,
    lossRatio3YrBase: 94,
    basisRiskLevel: 'Low (Indemnity)',
    phaseOutRule: 'Excludes post-cutoff new builds in high-risk floodplains; scheduled sunset transition (e.g., 2039).',
    notes: 'Stylised calibration reflecting Council Tax-banded premium caps, annual industry levy cross-subsidy, Build Back Better incentives, and sunset transition planning.',
  },
  emerging_flood: {
    id: 'emerging_flood',
    archetype: 'Data-Constrained Emerging Market Flood',
    title: 'Mekong / Central Viet Nam Flood Financing Archetype',
    peril: 'Monsoon River & Typhoon Flood',
    currency: 'USD M (Stylised)',
    takeUpPct: 4,
    baseGrossLoss: 1650,
    baseAAL: 190,
    annualPublicBudget: 42000,
    primaryInsurerShare: 0.06,
    poolReinsuranceCap: 320,
    capitalMarketsCap: 180,
    sovereignBackstopCap: 380,
    poolCapitalReserve: 160,
    subsidyShareBase: 38,
    repeatLossShareBase: 16.0,
    lossRatio3YrBase: 112,
    basisRiskLevel: 'Elevated (Parametric Trigger)',
    phaseOutRule: 'Graduated premium co-payment as exposure maps & municipal drainage data mature; mandatory zoning conditionality.',
    notes: 'Stylised data-constrained sovereign + micro-indemnity hybrid illustrating severe protection gap (~75%+ uninsured), high post-event fiscal strain, and parametric basis-risk trade-offs.',
  },
  multiperil_nonflood: {
    id: 'multiperil_nonflood',
    archetype: 'Multi-Peril / Non-Flood Statutory Scheme',
    title: 'New Zealand Multi-Peril Pool (NHC Toka Tu Ake Archetype)',
    peril: 'Earthquake, Landslip, Tsunami & Residential Land Flood',
    currency: 'USD M (Stylised)',
    takeUpPct: 92,
    baseGrossLoss: 6800,
    baseAAL: 310,
    annualPublicBudget: 85000,
    primaryInsurerShare: 0.18,
    poolReinsuranceCap: 3800,
    capitalMarketsCap: 500,
    sovereignBackstopCap: 1500,
    poolCapitalReserve: 1400,
    subsidyShareBase: 18,
    repeatLossShareBase: 6.2,
    lossRatio3YrBase: 88,
    basisRiskLevel: 'Low (Statutory Indemnity Cap)',
    phaseOutRule: 'Periodic statutory cap & levy recalibration triggered by fund depletion, seismic hazard updates, or reinsurance repricing.',
    notes: 'Stylised multi-peril calibration proving the IAA decision framework transfers cleanly beyond flood to earthquake, landslip, volcanic, and tsunami towers with Crown backstops.',
  },
};

export const OUT_OF_SCOPE_ITEMS = [
  'Building hydrological, hydraulic or catastrophe models',
  'Comparing, validating, certifying or ranking catastrophe model vendors',
  'General surveys of remote sensing, artificial intelligence or new flood modelling technology',
  'Original climate science or attribution analysis',
  'Engineering assessment of dams, levees, drainage, buildings or other infrastructure',
  'Detailed analysis of land use planning, reservoir operations, emergency management or water management',
  'Mapping flood data or model availability by jurisdiction',
  'A full catalogue or survey of public-private insurance schemes',
  'Complex stochastic modelling or custom-built simulation software',
];

export const NON_DUPLICATION_MAP = [
  {
    body: 'IAIS (Global Protection Gap & PPP Work)',
    existingFocus: 'Supervisory guidance on identifying NatCat protection gaps and macro-level design features of public-private insurance programmes.',
    iaaDistinctValue: 'Translates IAIS principles into concrete actuarial sustainability stress tests, loss-layer waterfalls, and measurable recalibration triggers.',
  },
  {
    body: 'OECD (Catastrophic Risk Financial Protection Framework)',
    existingFocus: 'Policy taxonomy of risk-sharing instruments, affordability levers, and government fiscal roles across OECD economies.',
    iaaDistinctValue: 'Separates hazard/model uncertainty from policy allocation choices via a zero-VBA Excel decision template usable by non-actuaries.',
  },
  {
    body: 'World Bank (DRFI Programme)',
    existingFocus: 'Sovereign disaster risk layering, parametric liquidity instruments, and emerging-market fiscal protection toolkits.',
    iaaDistinctValue: 'Connects sovereign layers with household affordability, cross-subsidy sustainability, and private insurer solvency in one unified framework.',
  },
  {
    body: 'IAA Water Risk Task Force',
    existingFocus: 'Identifying, classifying, and quantifying underlying water-related physical hazards and exposures.',
    iaaDistinctValue: 'Treats hazard/loss estimates as external inputs (strict scope boundary) to govern financial allocation and review triggers.',
  },
  {
    body: 'IAA CAT Modelling Task Force',
    existingFocus: 'Technical catastrophe-model methodology, vendor validation, and probabilistic loss-generation mechanics.',
    iaaDistinctValue: 'Shows actuaries and supervisors how to stress-test uncertain model outputs without false precision or custom stochastic software.',
  },
  {
    body: 'Full Member Associations (FMAs)',
    existingFocus: 'Jurisdiction-specific actuarial standards, local pool reviews (e.g., Flood Re, CCR, NHC, NFIP), and national regulatory submissions.',
    iaaDistinctValue: 'Distills cross-jurisdiction lessons into a globally portable 25-35p Guide, Standard Excel Template, and Supervisor Checklist.',
  },
];

export const SUPERVISOR_CHECKLIST = [
  { id: 'CHK-1', domain: 'Protection Gap Diagnosis', question: 'Have affordability barriers, take-up friction, and uninsured public assets been separated from pure hazard growth?' },
  { id: 'CHK-2', domain: 'Risk Allocation Clarity', question: 'Are retentions, attachment points, reinstatement terms, and basis-risk exclusions documented in plain language?' },
  { id: 'CHK-3', domain: 'Uncertainty Separation', question: 'Are hazard/non-stationarity sensitivities (+20% to +50%) separated from policy choices on cross-subsidies and caps?' },
  { id: 'CHK-4', domain: 'Sovereign Contingent Liability', question: 'Is the tail fiscal exposure (1-in-100 / 1-in-250 yr) quantified as a % of annual public budget before crisis onset?' },
  { id: 'CHK-5', domain: 'Reinsurance Dependency', question: 'Does the scheme survive a 25%–40% global reinsurance capacity contraction without sudden insolvency or aid shock?' },
  { id: 'CHK-6', domain: 'Measurable Review Triggers', question: 'Are objective quantitative thresholds established for repricing, eligibility changes (e.g. new builds), and sunsetting?' },
];

export const IAA_BUDGET_PLAN = {
  currency: 'CAD',
  hourlyRate: 120,
  fyCap: 50000,
  totalCap: 100000,
  milestones: [
    { id: 'M1', fy: 2027, title: 'Inception Report (Formal Scope Gate)', timing: 'Start + 2m (May 2027)', hours: 80, rate: 120, amount: 9600 },
    { id: 'M2', fy: 2027, title: 'Detailed Outline & Case Selection Sign-Off', timing: 'Start + 3m (Jun 2027)', hours: 60, rate: 120, amount: 7200 },
    { id: 'M3', fy: 2027, title: 'Interim Draft: Framework & Prototype Excel Template', timing: 'Start + 6m (Sep 2027)', hours: 150, rate: 120, amount: 18000 },
    { id: 'M4', fy: 2027, title: 'Complete Draft of All 3 Linked Products', timing: 'Start + 10m (Dec 2027)', hours: 110, rate: 120, amount: 13200 },
    { id: 'M5', fy: 2028, title: 'Panel Review Revision, Final 3 Products & IAIS/OECD Briefing', timing: 'Start + 12m (Mar 2028)', hours: 160, rate: 120, amount: 19200 },
  ],
  optionalPeerReview: {
    id: 'OPT-PR',
    fy: 2028,
    title: 'Optional Ring-Fenced Independent GI Actuary Peer Review (at cost, 0% markup)',
    hours: 24,
    rate: 200,
    amount: 4800,
  },
};

export function validateIaaBudget(plan = IAA_BUDGET_PLAN) {
  let fy2027 = 0;
  let fy2028 = 0;
  let coreHours = 0;
  for (const m of plan.milestones) {
    if (m.hours * m.rate !== m.amount) {
      throw new Error(`Budget arithmetic mismatch on ${m.id}`);
    }
    coreHours += m.hours;
    if (m.fy === 2027) fy2027 += m.amount;
    if (m.fy === 2028) fy2028 += m.amount;
  }
  const coreTotal = fy2027 + fy2028;
  const opt = plan.optionalPeerReview;
  if (opt.hours * opt.rate !== opt.amount) {
    throw new Error('Optional peer review arithmetic mismatch');
  }
  const fy2028Max = fy2028 + (opt.fy === 2028 ? opt.amount : 0);
  const grandCeiling = coreTotal + opt.amount;
  const compliant =
    fy2027 <= plan.fyCap &&
    fy2028 <= plan.fyCap &&
    fy2028Max <= plan.fyCap &&
    coreTotal <= plan.totalCap &&
    grandCeiling <= plan.totalCap;
  return {
    coreHours,
    fy2027,
    fy2028,
    fy2028Max,
    coreTotal,
    optionalAmount: opt.amount,
    grandCeiling,
    compliant,
  };
}

/**
 * Deterministic Risk-Allocation Waterfall & Financial Sustainability Stress Engine.
 * Mirrors standard Excel MIN/MAX cell formulas (zero VBA/macros) with exact reconciliation invariant.
 */
export function evaluateRiskSharing(params) {
  const cs = CASE_STUDIES[params.caseId] || CASE_STUDIES.mature_flood;
  const severityMult = Math.max(0.4, Math.min(2.2, Number(params.severityMult ?? 1.0)));
  const uncertaintyUpliftPct = Math.max(-20, Math.min(60, Number(params.uncertaintyUpliftPct ?? 15)));
  const deductiblePct = Math.max(0, Math.min(25, Number(params.deductiblePct ?? 8)));
  const poolCapScalePct = Math.max(30, Math.min(100, Number(params.poolCapScalePct ?? 100)));
  const reHaircutPct = Math.max(0, Math.min(45, Number(params.reHaircutPct ?? 10)));

  const grossLoss = Number((cs.baseGrossLoss * severityMult * (1 + uncertaintyUpliftPct / 100)).toFixed(2));
  const insuredFraction = cs.takeUpPct / 100;
  const coveredGross = Number((grossLoss * insuredFraction).toFixed(2));

  // Layer 1: Household & Business Deductible/Retention on insured losses
  const householdRetention = Number((coveredGross * (deductiblePct / 100)).toFixed(2));
  let remInsured = Math.max(0, Number((coveredGross - householdRetention).toFixed(2)));

  // Layer 2: Primary Insurers Retention
  const primaryInsurers = Number(Math.min(remInsured, coveredGross * cs.primaryInsurerShare).toFixed(2));
  remInsured = Math.max(0, Number((remInsured - primaryInsurers).toFixed(2)));

  // Layer 3: Pool & Reinsurance Tower (scaled by capacity & reinsurance market hardening)
  const effectivePoolReCap = cs.poolReinsuranceCap * (poolCapScalePct / 100) * (1 - reHaircutPct / 100);
  const poolAndReinsurers = Number(Math.min(remInsured, effectivePoolReCap).toFixed(2));
  remInsured = Math.max(0, Number((remInsured - poolAndReinsurers).toFixed(2)));

  // Layer 4: Capital Markets / Parametric Cat-Bond Layer
  const effectiveCatCap = cs.capitalMarketsCap * (1 - reHaircutPct * 0.4 / 100);
  const capitalMarkets = Number(Math.min(remInsured, effectiveCatCap).toFixed(2));
  remInsured = Math.max(0, Number((remInsured - capitalMarkets).toFixed(2)));

  // Layer 5: Explicit Sovereign Backstop / Contingent Liquidity Facility
  const sovereignBackstop = Number(Math.min(remInsured, cs.sovereignBackstopCap).toFixed(2));
  remInsured = Math.max(0, Number((remInsured - sovereignBackstop).toFixed(2)));

  // Layer 6: Uninsured Protection Gap + Exhausted Residual (Post-Event Public Aid / Unfunded Burden)
  // Computed by residual to guarantee exact accounting reconciliation Sum(layers) === grossLoss
  const allocated = householdRetention + primaryInsurers + poolAndReinsurers + capitalMarkets + sovereignBackstop;
  const uninsuredAndResidualGap = Number(Math.max(0, grossLoss - allocated).toFixed(2));

  const layerSum = Number((allocated + uninsuredAndResidualGap).toFixed(2));
  const reconciliationDiff = Number(Math.abs(grossLoss - layerSum).toFixed(4));

  // Core Sec. 3.1(3) Financial Sustainability Metrics
  const protectionGapPct = Number(((uninsuredAndResidualGap / Math.max(0.01, grossLoss)) * 100).toFixed(1));
  const totalFormalRiskTransfer = primaryInsurers + poolAndReinsurers + capitalMarkets;
  const reinsuranceDependencyPct = Number(
    ((poolAndReinsurers / Math.max(0.01, totalFormalRiskTransfer + sovereignBackstop)) * 100).toFixed(1)
  );
  // Sovereign total fiscal exposure = explicit backstop + assumed 45% post-event disaster aid on uninsured gap
  const implicitPostEventAid = Number((uninsuredAndResidualGap * 0.45).toFixed(2));
  const totalSovereignExposure = Number((sovereignBackstop + implicitPostEventAid).toFixed(2));
  const sovereignBudgetPct = Number(((totalSovereignExposure / cs.annualPublicBudget) * 100).toFixed(2));

  // Pool Capital Adequacy Ratio (Reserve / Pool-borne stress share)
  const poolRetainedStress = Math.max(1, poolAndReinsurers * 0.35 + sovereignBackstop * 0.25);
  const capitalAdequacyRatio = Number((cs.poolCapitalReserve / poolRetainedStress).toFixed(2));

  // Effective subsidy & loss-ratio stress
  const effectiveLossRatioPct = Number((cs.lossRatio3YrBase * (1 + uncertaintyUpliftPct / 100) * (1 + reHaircutPct / 250)).toFixed(1));
  const effectiveSubsidyPct = Number((cs.subsidyShareBase + Math.max(0, uncertaintyUpliftPct) * 0.22 + reHaircutPct * 0.18).toFixed(1));
  const effectiveTakeUpPct = Number(Math.max(1, Math.min(98, cs.takeUpPct - Math.max(0, deductiblePct - 10) * 0.9 - Math.max(0, reHaircutPct - 15) * 0.25)).toFixed(1));
  const effectiveRepeatLossPct = Number((cs.repeatLossShareBase * (1 + Math.max(0, uncertaintyUpliftPct) / 150)).toFixed(1));

  // All 7 verbatim RFP Sec. 3.1(4) measurable governance & review triggers
  const triggers = [
    {
      id: 'TRG-1',
      name: 'Worsening Loss Experience',
      metric: '3-Yr Rolling Loss Ratio',
      value: `${effectiveLossRatioPct}%`,
      threshold: '> 115%',
      status: effectiveLossRatioPct > 115 ? 'BREACH' : effectiveLossRatioPct > 102 ? 'WATCH' : 'OK',
      action: 'Recalibrate technical rate adequacy and deductibles.',
    },
    {
      id: 'TRG-2',
      name: 'Modelled Hazard Drift',
      metric: 'AAL / Non-Stationarity Uplift',
      value: `${uncertaintyUpliftPct >= 0 ? '+' : ''}${uncertaintyUpliftPct}%`,
      threshold: '> +20%',
      status: uncertaintyUpliftPct > 20 ? 'BREACH' : uncertaintyUpliftPct > 10 ? 'WATCH' : 'OK',
      action: 'Commission independent hazard update and adjust attachment points.',
    },
    {
      id: 'TRG-3',
      name: 'Reinsurance Capacity Contraction',
      metric: 'Tower Placement Haircut',
      value: `${reHaircutPct}%`,
      threshold: '> 20%',
      status: reHaircutPct > 20 ? 'BREACH' : reHaircutPct > 12 ? 'WATCH' : 'OK',
      action: 'Activate multi-year ILS/cat-bond buffer or adjust sovereign co-insurance.',
    },
    {
      id: 'TRG-4',
      name: 'Rising Subsidies & Cross-Subsidies',
      metric: 'Subsidised Premium Share',
      value: `${effectiveSubsidyPct}%`,
      threshold: '> 30%',
      status: effectiveSubsidyPct > 30 ? 'BREACH' : effectiveSubsidyPct > 24 ? 'WATCH' : 'OK',
      action: 'Review means-tested voucher targeting vs. flat levy cross-subsidy.',
    },
    {
      id: 'TRG-5',
      name: 'Falling Policyholder Take-Up',
      metric: 'Active Coverage Take-Up',
      value: `${effectiveTakeUpPct}%`,
      threshold: cs.id === 'emerging_flood' ? '< 10% target' : '< 75% floor',
      status:
        (cs.id === 'emerging_flood' ? effectiveTakeUpPct < 10 : effectiveTakeUpPct < 75)
          ? 'BREACH'
          : (cs.id === 'emerging_flood' ? effectiveTakeUpPct < 15 : effectiveTakeUpPct < 82)
            ? 'WATCH'
            : 'OK',
      action: 'Bundle peril cover, simplify claims, or deploy municipal group cover.',
    },
    {
      id: 'TRG-6',
      name: 'Repeated-Loss Concentration',
      metric: 'Properties >=3 Claims / 5 Yrs',
      value: `${effectiveRepeatLossPct}%`,
      threshold: '> 12%',
      status: effectiveRepeatLossPct > 12 ? 'BREACH' : effectiveRepeatLossPct > 9 ? 'WATCH' : 'OK',
      action: 'Enforce Build Back Better resilience grants & exclude new high-risk builds.',
    },
    {
      id: 'TRG-7',
      name: 'Growing Sovereign Contingent Liability',
      metric: 'Tail Fiscal Hit / Annual Budget',
      value: `${sovereignBudgetPct}%`,
      threshold: '> 1.50%',
      status: sovereignBudgetPct > 1.5 ? 'BREACH' : sovereignBudgetPct > 0.9 ? 'WATCH' : 'OK',
      action: 'Cap explicit Crown/Treasury exposure and pre-arrange contingent liquidity.',
    },
  ];

  const breachCount = triggers.filter((t) => t.status === 'BREACH').length;
  const watchCount = triggers.filter((t) => t.status === 'WATCH').length;
  const overallStatus =
    breachCount >= 3 ? 'RECALIBRATION REQUIRED' : breachCount >= 1 ? 'SUPERVISORY REVIEW' : 'SUSTAINABLE BAND';

  return {
    caseStudy: cs,
    inputs: { severityMult, uncertaintyUpliftPct, deductiblePct, poolCapScalePct, reHaircutPct },
    grossLoss,
    layers: {
      householdRetention,
      primaryInsurers,
      poolAndReinsurers,
      capitalMarkets,
      sovereignBackstop,
      uninsuredAndResidualGap,
    },
    reconciliation: {
      layerSum,
      diff: reconciliationDiff,
      balanced: reconciliationDiff < 0.01,
    },
    metrics: {
      protectionGapPct,
      reinsuranceDependencyPct,
      implicitPostEventAid,
      totalSovereignExposure,
      sovereignBudgetPct,
      capitalAdequacyRatio,
      effectiveLossRatioPct,
      effectiveSubsidyPct,
      effectiveTakeUpPct,
      effectiveRepeatLossPct,
    },
    triggers,
    breachCount,
    watchCount,
    overallStatus,
  };
}

// Wilson 95% CI & thin-sample n < 10 suppression for emerging-market incomplete-data discipline (Sec. 3.2)
export function wilsonScoreInterval(successes, total, z = 1.96) {
  const n = Number(total);
  const k = Number(successes);
  if (!Number.isFinite(n) || n <= 0 || !Number.isFinite(k) || k < 0 || k > n) {
    return { n: 0, rate: 0, low: 0, high: 0, suppressed: true, reason: 'Invalid sample' };
  }
  if (n < 10) {
    return { n, rate: null, low: null, high: null, suppressed: true, reason: 'Thin sample (n < 10): suppressed to prevent false precision' };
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

// Scope Control Gate (RFP Sec. 3.2 Out-of-Scope Enforcement)
export function checkScopeControl(requestText) {
  const lower = String(requestText || '').toLowerCase();
  const rules = [
    { kw: ['hydrological model', 'hydraulic model', 'build a cat model', 'build catastrophe model'], excl: OUT_OF_SCOPE_ITEMS[0] },
    { kw: ['rank vendor', 'certify vendor', 'compare cat model vendor', 'rms vs air'], excl: OUT_OF_SCOPE_ITEMS[1] },
    { kw: ['remote sensing survey', 'ai flood modelling survey'], excl: OUT_OF_SCOPE_ITEMS[2] },
    { kw: ['original climate science', 'climate attribution'], excl: OUT_OF_SCOPE_ITEMS[3] },
    { kw: ['dam engineering', 'levee engineering', 'drainage engineering'], excl: OUT_OF_SCOPE_ITEMS[4] },
    { kw: ['reservoir operation', 'land use planning detail', 'emergency management plan'], excl: OUT_OF_SCOPE_ITEMS[5] },
    { kw: ['map flood data availability', 'jurisdiction model map'], excl: OUT_OF_SCOPE_ITEMS[6] },
    { kw: ['full catalogue of schemes', 'catalogue all public-private'], excl: OUT_OF_SCOPE_ITEMS[7] },
    { kw: ['custom simulation software', 'complex stochastic software', 'vba macro'], excl: OUT_OF_SCOPE_ITEMS[8] },
  ];
  const matched = rules.filter((r) => r.kw.some((k) => lower.includes(k))).map((r) => r.excl);
  return {
    inScope: matched.length === 0,
    blockedExclusions: matched,
    disposition: matched.length === 0 ? 'IN SCOPE (External Input / Decision Framework)' : 'OUT OF SCOPE (Flagged as External Specialist Input per RFP Sec. 3.2)',
  };
}

// OWASP CWE-1236 CSV Formula Injection Neutralization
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

export function buildTriggerCsv(result) {
  const headers = ['CaseStudy', 'TriggerID', 'TriggerName', 'Metric', 'CurrentValue', 'Threshold', 'Status', 'SupervisoryAction'];
  const rows = result.triggers.map((t) =>
    [
      result.caseStudy.title,
      t.id,
      t.name,
      t.metric,
      t.value,
      t.threshold,
      t.status,
      t.action,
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

// Policyholder / Supervisory Confidential Data PII Scrubber (Zero raw insured PII in public workbooks)
export function scrubConfidentialPii(input) {
  let text = String(input ?? '');
  let redactedCount = 0;
  const patterns = [
    { re: /\b(?:POL|CLM|CAS|INS)[\s:#-]+\d[A-Z0-9-]{3,14}\b/gi, tag: '[REDACTED_POLICY_ID]' },
    { re: /\b\d{3}[-\s]?\d{3}[-\s]?\d{3}\b/g, tag: '[REDACTED_NAT_ID]' },
    { re: /\b[A-Z]{2}\d{2}[A-Z0-9]{11,26}\b/g, tag: '[REDACTED_IBAN]' },
    { re: /(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}\b/g, tag: '[REDACTED_PHONE]' },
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

// Bounded <= 2,000-node Actuarial Governance & IAA Peer-Review DAG Validator (Prototype-Pollution Safe)
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
export const MAX_DAG_NODES = 2000;

export function validateGovernanceDag(nodes, edges) {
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
    if (adj[id] !== undefined) {
      return { valid: false, reason: `Duplicate node identifier: ${id}` };
    }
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
      return { valid: false, reason: `Edge references unknown node: ${from} -> ${to}` };
    }
    if (from === to) {
      return { valid: false, reason: `Self-loop rejected on node: ${from}` };
    }
    adj[from].push(to);
    indeg[to] += 1;
  }

  // Kahn's topological sort (iterative, bounded O(V+E), zero recursion stack overflow)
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
    return { valid: false, reason: 'Cycle detected in IAA governance review DAG' };
  }
  return { valid: true, nodeCount: nodes.length, edgeCount: edges.length, order };
}

export const DEFAULT_IAA_GOVERNANCE_DAG = {
  nodes: [
    'M1_Inception_Scope_Gate',
    'IAA_Water_Risk_TF_Input',
    'IAA_CAT_Model_TF_Boundary',
    'M2_Detailed_Outline',
    'FMA_Case_Consultations',
    'M3_Interim_Framework_Excel',
    'GI_Forum_IRC_Review',
    'M4_Complete_Draft_3_Products',
    'IAA_Panel_Peer_Review',
    'M5_Final_Publication_IAIS_OECD',
  ],
  edges: [
    { from: 'M1_Inception_Scope_Gate', to: 'M2_Detailed_Outline' },
    { from: 'IAA_Water_Risk_TF_Input', to: 'M2_Detailed_Outline' },
    { from: 'IAA_CAT_Model_TF_Boundary', to: 'M2_Detailed_Outline' },
    { from: 'M2_Detailed_Outline', to: 'M3_Interim_Framework_Excel' },
    { from: 'FMA_Case_Consultations', to: 'M3_Interim_Framework_Excel' },
    { from: 'M3_Interim_Framework_Excel', to: 'GI_Forum_IRC_Review' },
    { from: 'GI_Forum_IRC_Review', to: 'M4_Complete_Draft_3_Products' },
    { from: 'M4_Complete_Draft_3_Products', to: 'IAA_Panel_Peer_Review' },
    { from: 'IAA_Panel_Peer_Review', to: 'M5_Final_Publication_IAIS_OECD' },
  ],
};
