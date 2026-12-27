// InsightLink 5-Nation VCSE Data Hub & Harmonisation Engine (Demo #50)
// Pure deterministic ES module — zero external dependencies.
// Reference: NICVA InsightLink VCSE Data Research Project Tender (PEACEPLUS / SEUPB).

export const PEACEPLUS_EUR_RATE = 1.15; // ITT Sec. 4 p.6: £1 = €1.15
export const TENDER_MAX_BUDGET_GBP = 75000; // VAT & expenses inclusive
export const TENDER_MAX_BUDGET_EUR = 86250; // 75000 * 1.15
export const STUDIO_FIXED_BID_GBP = 60000; // 100d @ £600/d (Phase 1: 50d £30k, Phase 2: 50d £30k)
export const UK_STD_VAT_RATE = 0.20;
export const SMALL_CELL_THRESHOLD = 10; // NISRA / CSO disclosure control floor
export const MAX_VISITED_NODES = 2000;
export const MAX_PAYLOAD_DEPTH = 16;

export const EVALUATION_WEIGHTS = Object.freeze({
  understanding: 10,
  methodology: 40,
  experience: 25,
  partnership: 5,
  cost: 20
});

export const SISTER_COUNCILS = Object.freeze([
  {
    id: 'ni',
    nation: 'Northern Ireland',
    council: 'NICVA',
    fullName: 'Northern Ireland Council for Voluntary Action',
    role: 'Lead Partner (PEACEPLUS)',
    currency: 'GBP',
    regulator: 'Charity Commission for Northern Ireland (CCNI)',
    statsAgency: 'NISRA & Department for Communities (DfC)',
    flagshipOutput: 'State of the Sector NI',
    legalForms: ['Registered Charity (CCNI)', 'CLG', 'CIO (pending)', 'Unincorporated Assoc.', 'CIC / Co-op'],
    regThreshold: 'All charitable purposes (compulsory CCNI register roll-out)',
    comparableReadiness: 78,
    researchCapacity: 'Lean core Policy & Insight team; periodic multi-year State of the Sector cycles',
    openDataAccess: 'CCNI CSV export + NICVA survey microdata'
  },
  {
    id: 'roi',
    nation: 'Ireland',
    council: 'The Wheel',
    fullName: 'The Wheel (Ireland)',
    role: 'Full Partner (All-Island)',
    currency: 'EUR',
    regulator: 'Charities Regulator (CRA — RCN)',
    statsAgency: 'Central Statistics Office (CSO Ireland)',
    flagshipOutput: 'Irish Nonprofits / Sector Profile',
    legalForms: ['Registered Charity (RCN)', 'CLG', 'Designated Activity Co.', 'Industrial & Provident Soc.', 'Trust'],
    regThreshold: 'Public benefit charities registered under Charities Act 2009 (RCN)',
    comparableReadiness: 74,
    researchCapacity: 'Research & advocacy unit partnering with Benefacts legacy/CSO & academic leads',
    openDataAccess: 'CRA Public Register + CSO Satellite Account scoping'
  },
  {
    id: 'eng',
    nation: 'England',
    council: 'NCVO',
    fullName: 'National Council for Voluntary Organisations',
    role: 'Full Partner (Sister Council)',
    currency: 'GBP',
    regulator: 'Charity Commission for England & Wales (CCEW)',
    statsAgency: 'ONS & 360Giving',
    flagshipOutput: 'UK Civil Society Almanac',
    legalForms: ['Registered Charity (CCEW)', 'CIO', 'CLG', 'CIC', 'Community Benefit Soc.'],
    regThreshold: '£5,000+ annual income compulsory (CIOs from £0); General Charities ICNPO filter',
    comparableReadiness: 92,
    researchCapacity: 'Established longitudinal Almanac pipeline, automated CCEW ETL & academic network',
    openDataAccess: 'CCEW Bulk Open Data + Almanac time-series CSVs'
  },
  {
    id: 'sco',
    nation: 'Scotland',
    council: 'SCVO',
    fullName: 'Scottish Council for Voluntary Organisations',
    role: 'Full Partner (Sister Council)',
    currency: 'GBP',
    regulator: 'Office of the Scottish Charity Regulator (OSCR)',
    statsAgency: 'National Records of Scotland / Scottish Gov.',
    flagshipOutput: 'Scottish Voluntary Sector Statistics',
    legalForms: ['Registered Charity (SC0xxxxx)', 'SCIO', 'CLG', 'CIC', 'Unincorporated Assoc.'],
    regThreshold: 'Universal registration from £0 income (OSCR statutory test)',
    comparableReadiness: 88,
    researchCapacity: 'Dedicated Data & Evidence hub integrating OSCR returns + sector barometer panels',
    openDataAccess: 'OSCR Charity Register CSV + SCVO interactive open stats'
  },
  {
    id: 'wal',
    nation: 'Wales',
    council: 'WCVA',
    fullName: 'Wales Council for Voluntary Action',
    role: 'Full Partner (Sister Council)',
    currency: 'GBP',
    regulator: 'CCEW (Wales jurisdiction filter)',
    statsAgency: 'StatsWales / Welsh Government',
    flagshipOutput: 'Third Sector Data Hub Wales',
    legalForms: ['Registered Charity (CCEW Wales)', 'CIO', 'CLG', 'CIC', 'Co-operative'],
    regThreshold: 'Shared CCEW register requiring geographic/operational Wales boundary disaggregation',
    comparableReadiness: 84,
    researchCapacity: 'Data Hub Wales combining CCEW cross-cuts, CVC local registers & bilingual surveys',
    openDataAccess: 'Third Sector Data Hub Wales + StatsWales API'
  }
]);

export const ASSOCIATE_PARTNERS = Object.freeze([
  { id: 'dfc', name: 'Department for Communities (Northern Ireland)', role: 'Policy & Statutory Sponsor' },
  { id: 'nisra', name: 'Northern Ireland Statistics and Research Agency (NISRA)', role: 'Official Statistics & Disclosure Standards' },
  { id: 'cso', name: 'Central Statistics Office (Ireland)', role: 'Official Statistics & Cross-Border Alignment' },
  { id: 'ces', name: 'Centre for Effective Services (CES)', role: 'Evidence-to-Policy & Implementation Partner' },
  { id: 'ci', name: 'Co-operation Ireland', role: 'Cross-Border & Peacebuilding Civic Partner' }
]);

export const COMMON_METRICS = Object.freeze([
  {
    id: 'M01',
    domain: 'Size & Scale',
    name: 'Active Registered VCSE Organisations (by ICNPO Sub-Sector)',
    tier: 'BRIDGEABLE_WITH_CROSSWALK',
    unit: 'Count (n)',
    nationsCovered: 5,
    harmonisationRule: 'Map CCEW/OSCR/CCNI/CRA registers via unified ICNPO-12 taxonomy; explicitly flag England/Wales £5k registration threshold vs. OSCR £0 universal rule.',
    divergentNote: 'Unincorporated micro-groups below £5k under-counted in CCEW unless supplemented by local CVC/NICVA registers.'
  },
  {
    id: 'M02',
    domain: 'Size & Scale',
    name: 'Total Sector Gross Income & Expenditure (Real GBP/EUR)',
    tier: 'BRIDGEABLE_WITH_CROSSWALK',
    unit: '£m / €m',
    nationsCovered: 5,
    harmonisationRule: 'Deflate to constant 2026 prices (CPIH/HICP) and apply PEACEPLUS £1 = €1.15 / annual ECB average toggle; exclude non-general charities (universities/independent schools) in NCVO-aligned core series.',
    divergentNote: 'ROI CRA reporting bands differ from UK SORP accruals tiers above £250k.'
  },
  {
    id: 'M03',
    domain: 'Size & Scale',
    name: 'Income Source Composition (Public, Earned, Voluntary, Grants)',
    tier: 'BRIDGEABLE_WITH_CROSSWALK',
    unit: '% Share',
    nationsCovered: 5,
    harmonisationRule: 'Harmonise 4-bucket income taxonomy distinguishing statutory contracts vs. statutory grants vs. philanthropic trusts vs. individual giving.',
    divergentNote: 'Requires survey calibration in NI & ROI where statutory grant vs. contract lines are merged in annual returns.'
  },
  {
    id: 'M04',
    domain: 'Health of Sector',
    name: 'Paid Workforce Headcount, FTE & Contract Security',
    tier: 'HARMONISED',
    unit: 'FTE / % Perm',
    nationsCovered: 5,
    harmonisationRule: 'Align LFS/NISRA/CSO SIC-88/94 voluntary sector flags with standardised Phase 2 survey FTE & fixed-term/precarity items.',
    divergentNote: 'Direct 5-nation comparability achievable when paired with consistent FTE definition (35h/wk benchmark).'
  },
  {
    id: 'M05',
    domain: 'Health of Sector',
    name: 'Formal & Informal Volunteering Participation & Hours',
    tier: 'BRIDGEABLE_WITH_CROSSWALK',
    unit: 'Volunteers / Hrs',
    nationsCovered: 5,
    harmonisationRule: 'Separate governance trustees from operational volunteers; measure 12-month formal volunteering prevalence and median monthly hours.',
    divergentNote: 'Survey recall windows differ across Community Life Survey (Eng), Continuous Household Survey (NI) & CSO QNHS.'
  },
  {
    id: 'M06',
    domain: 'Health of Sector',
    name: 'Unrestricted Financial Reserves (Months of Operating Expenditure)',
    tier: 'HARMONISED',
    unit: 'Months',
    nationsCovered: 5,
    harmonisationRule: 'Compute median unrestricted free reserves divided by monthly operating expenditure; flag vulnerability bands (<3m critical, 3-6m watch, >6m resilient).',
    divergentNote: 'High comparability across SORP/CRA filings once fixed-asset funds are excluded.'
  },
  {
    id: 'M07',
    domain: 'Health of Sector',
    name: 'Operational Cost Pressure & Demand Vulnerability Index',
    tier: 'HARMONISED',
    unit: '0-100 Index',
    nationsCovered: 5,
    harmonisationRule: 'Standardised 5-point Likert battery on energy/wage inflation, multi-year funding certainty, recruitment gaps, and service demand surge.',
    divergentNote: 'Built directly into Phase 2 NI & ROI State of the Sector instrument for longitudinal tracking.'
  },
  {
    id: 'M08',
    domain: 'Contribution & Impact',
    name: 'Public Service Delivery Reliance & Statutory Co-Production Share',
    tier: 'BRIDGEABLE_WITH_CROSSWALK',
    unit: '% Orgs / £m',
    nationsCovered: 5,
    harmonisationRule: 'Track proportion of organisations delivering statutory-commissioned health, social care, housing, or advice services and full-cost recovery shortfall (%).',
    divergentNote: 'Captures critical policy evidence on public service reliance across NI Executive, Irish Government & GB devolved bodies.'
  },
  {
    id: 'M09',
    domain: 'Contribution & Impact',
    name: 'Gross Value Added (GVA) & Conservative Social Value Proxy',
    tier: 'BRIDGEABLE_WITH_CROSSWALK',
    unit: '£m / Ratio',
    nationsCovered: 4,
    harmonisationRule: 'Combine direct wages + operating surplus (ONS/CSO Satellite Account method) with strictly separated non-cashable volunteer replacement value (no double counting).',
    divergentNote: 'CSO Ireland satellite account tables require crosswalk alignment with ONS Blue Book conventions.'
  },
  {
    id: 'M10',
    domain: 'Contribution & Impact',
    name: 'Cross-Border / All-Island & Rural Community Reach',
    tier: 'DIVERGENT_NATIONAL',
    unit: '% Cross-Border',
    nationsCovered: 2,
    harmonisationRule: 'Dedicated PEACEPLUS NI/ROI module measuring dual-jurisdiction service delivery, cross-border funding friction, and rural isolation reach.',
    divergentNote: 'Unique priority indicator for NICVA & The Wheel alongside GB national-unique flags (Welsh language in WCVA; Community Asset Transfer in SCVO).'
  }
]);

export const DIVERGENT_NATIONAL_INDICATORS = Object.freeze([
  { nation: 'NI & Ireland (PEACEPLUS)', indicator: 'Dual-Jurisdiction Cross-Border Legal & Banking Friction Score', reason: 'Captures administrative barriers between UK/NI and EU/ROI tax, VAT, charity registration, and employment rules.' },
  { nation: 'Wales (WCVA)', indicator: 'Welsh Language Service & Governance Provision (%)', reason: 'Statutory Welsh Language Standards context unique to WCVA & Welsh Government reporting.' },
  { nation: 'Scotland (SCVO)', indicator: 'Community Asset Ownership & Rural Island Delivery', reason: 'Reflects Scotland Land Reform & Community Empowerment Act asset transfer ecosystem.' },
  { nation: 'England (NCVO)', indicator: 'General Charities vs. Broad Civil Society Exclusion Filter', reason: 'Maintains multi-decade Almanac continuity by separating universities, housing associations & independent schools.' }
]);

// Illustrative pre-fieldwork calibration dataset for Phase 2 NI & Ireland Survey Modeller
// Explicitly labelled as illustrative baseline calibration prior to Phase 2 live fieldwork (Apr-Jul 2027).
export const ILLUSTRATIVE_ALL_ISLAND_SUBSECTORS = Object.freeze([
  { id: 'health', label: 'Health, Wellbeing & Social Care', niRespondents: 142, roiRespondents: 168, niReserveMonths: 3.1, roiReserveMonths: 3.4, niPublicReliancePct: 68, roiPublicReliancePct: 71, niCostPressurePct: 84, roiCostPressurePct: 81, niMedianIncomeGbp: 185000, roiMedianIncomeEur: 242000 },
  { id: 'community', label: 'Community Development & Rural Hubs', niRespondents: 196, roiRespondents: 214, niReserveMonths: 2.6, roiReserveMonths: 2.9, niPublicReliancePct: 54, roiPublicReliancePct: 58, niCostPressurePct: 88, roiCostPressurePct: 85, niMedianIncomeGbp: 74000, roiMedianIncomeEur: 96000 },
  { id: 'youth', label: 'Children, Youth & Family Support', niRespondents: 118, roiRespondents: 135, niReserveMonths: 2.8, roiReserveMonths: 3.0, niPublicReliancePct: 62, roiPublicReliancePct: 65, niCostPressurePct: 82, roiCostPressurePct: 79, niMedianIncomeGbp: 132000, roiMedianIncomeEur: 168000 },
  { id: 'arts', label: 'Arts, Heritage, Sport & Culture', niRespondents: 84, roiRespondents: 97, niReserveMonths: 3.8, roiReserveMonths: 4.1, niPublicReliancePct: 39, roiPublicReliancePct: 43, niCostPressurePct: 76, roiCostPressurePct: 74, niMedianIncomeGbp: 61000, roiMedianIncomeEur: 82000 },
  { id: 'env', label: 'Environment, Climate & Conservation', niRespondents: 34, roiRespondents: 46, niReserveMonths: 4.2, roiReserveMonths: 4.0, niPublicReliancePct: 31, roiPublicReliancePct: 36, niCostPressurePct: 71, roiCostPressurePct: 73, niMedianIncomeGbp: 95000, roiMedianIncomeEur: 121000 },
  { id: 'crossborder', label: 'Dedicated Cross-Border Peace & Civic Networks', niRespondents: 8, roiRespondents: 14, niReserveMonths: 3.5, roiReserveMonths: 3.7, niPublicReliancePct: 77, roiPublicReliancePct: 74, niCostPressurePct: 86, roiCostPressurePct: 83, niMedianIncomeGbp: 148000, roiMedianIncomeEur: 192000 }
]);

export const DELIVERY_PHASES = Object.freeze([
  {
    phase: 'Phase 1',
    title: '5-Nation VCSE Data Infrastructure Baseline & Common Metrics Framework',
    window: '25 Jan – 14 Apr 2027',
    days: 50,
    rateGbp: 600,
    feeGbp: 30000,
    paymentSharePct: 50,
    paymentMilestone: 'Payment 1 (50%) on completion of Phase 1 by 14 April 2027',
    deliverables: [
      'Initial planning meeting (NICVA CEO, Head of Policy & Insight, InsightLink PM) + Month-1 Detailed Project Plan',
      '5-Nation Discovery Report (NCVO, SCVO, WCVA, NICVA, The Wheel datasets, legal forms, staffing & academic links)',
      'Harmonised 5-Nation Common Metrics Set + Divergent/National-Unique Indicator Register',
      'Online InsightLink Research Forum Workshop facilitation (14 April 2027) to agree common metrics',
      '5-Nation Implementation Framework, Guidance, Templates, Definitions & Capacity-Transfer Playbook'
    ]
  },
  {
    phase: 'Phase 2',
    title: 'NI & Ireland Research Tool, All-Island State of the Sector Survey & Dissemination',
    window: '15 Apr – 31 Jul 2027',
    days: 50,
    rateGbp: 600,
    feeGbp: 30000,
    paymentSharePct: 50,
    paymentMilestone: 'Payment 2 (50%) on completion of Phase 2 by 31 July 2027',
    deliverables: [
      'Ready-to-use reusable NI & Ireland VCSE Research Tool (building on NICVA & The Wheel prior surveys + Phase 1 metrics)',
      'Comparable All-Island State of the Sector survey fielding, weighting, NISRA/CSO disclosure QA & statistical analysis',
      'Online InsightLink Research Forum presentation of tool, methodology & results (1 July 2027)',
      'Multi-format evidence suite: Full Report, concise policy briefings, sub-sector summaries, infographics & slide decks',
      'Sustainable ongoing framework for NICVA & The Wheel + Research & Collaboration Priority Roadmap (by 31 July 2027)'
    ]
  }
]);

export const RISK_REGISTER = Object.freeze([
  { id: 'R1', risk: 'Jurisdictional definition mismatch (CCEW £5k floor vs. OSCR £0 vs. CRA RCN vs. CCNI)', likelihood: 'High', impact: 'High', mitigation: 'Publish explicit denominator crosswalk & 3-tier comparability flags (Harmonised / Bridgeable / Divergent) rather than forcing false equivalence.' },
  { id: 'R2', risk: 'Compressed Phase 1 window (25 Jan -> 14 Apr 2027 = 11.5 weeks across 10 partners)', likelihood: 'Medium', impact: 'High', mitigation: 'Pre-structured desk-audit extraction templates in Week 1, asynchronous Sister Council sign-off sprints, and weekly PM cadence.' },
  { id: 'R3', risk: 'Survey fatigue & unequal response rates across NI vs. Ireland sub-sectors', likelihood: 'Medium', impact: 'High', mitigation: 'Modular 12-minute adaptive survey instrument, co-branded NICVA/The Wheel distribution, post-stratification weighting & Wilson 95% CI reporting.' },
  { id: 'R4', risk: 'Small-cell re-identification risk in rural/cross-border sub-sectors', likelihood: 'Low', impact: 'High', mitigation: 'Automated n < 10 NISRA/CSO statistical disclosure suppression, secondary differencing checks, and zero-PII ingestion validation.' },
  { id: 'R5', risk: 'PEACEPLUS / SEUPB audit trail & GBP/EUR reporting compliance', likelihood: 'Low', impact: 'Medium', mitigation: 'Immutable phase timesheets, fixed £1 = €1.15 Commission FX ledger, EU/PEACEPLUS visual branding compliance, and open MIT code handover.' }
]);

// --- Pure Analytical & Mathematical Functions ---

export function convertGbpToEur(gbpAmount, rate = PEACEPLUS_EUR_RATE) {
  if (!Number.isFinite(gbpAmount) || gbpAmount < 0 || !Number.isFinite(rate) || rate <= 0) {
    throw new RangeError('Amount must be non-negative and exchange rate must be positive.');
  }
  return Math.round(gbpAmount * rate * 100) / 100;
}

export function convertEurToGbp(eurAmount, rate = PEACEPLUS_EUR_RATE) {
  if (!Number.isFinite(eurAmount) || eurAmount < 0 || !Number.isFinite(rate) || rate <= 0) {
    throw new RangeError('Amount must be non-negative and exchange rate must be positive.');
  }
  return Math.round((eurAmount / rate) * 100) / 100;
}

/**
 * Exact ITT Sec. 8 Cost of Delivery Formula:
 * LOWEST (£/€) QUOTATION * 20 / QUOTATION (£/€) ASSESSED
 */
export function evaluateCostScore(lowestBidGbp, assessedBidGbp, maxPoints = EVALUATION_WEIGHTS.cost) {
  if (!Number.isFinite(lowestBidGbp) || !Number.isFinite(assessedBidGbp) || lowestBidGbp <= 0 || assessedBidGbp <= 0) {
    throw new RangeError('Bids must be finite positive numbers.');
  }
  if (assessedBidGbp < lowestBidGbp) {
    throw new RangeError('Assessed bid cannot be lower than the lowest bid.');
  }
  return Math.round(((lowestBidGbp * maxPoints) / assessedBidGbp) * 100) / 100;
}

/**
 * Exact Cross-Border VAT Equivalence Comparison (Outside UK VAT Scope vs. 20% UK VAT agency)
 * Avoids misstating percentage deltas: compares both against VAT-inc cap (£75k) and net-of-VAT agency ceiling (£62.5k).
 */
export function computeCrossBorderVatAdvantage(bidGbp = STUDIO_FIXED_BID_GBP, capIncVatGbp = TENDER_MAX_BUDGET_GBP, vatRate = UK_STD_VAT_RATE) {
  if (!Number.isFinite(bidGbp) || bidGbp <= 0 || !Number.isFinite(capIncVatGbp) || capIncVatGbp <= 0) {
    throw new RangeError('Bid and cap must be positive finite numbers.');
  }
  const ukAgencyNetCeilingGbp = Math.round((capIncVatGbp / (1 + vatRate)) * 100) / 100; // £62,500.00
  const ukAgencyVatAtCapGbp = Math.round((capIncVatGbp - ukAgencyNetCeilingGbp) * 100) / 100; // £12,500.00
  const savingsVsCapGbp = Math.round((capIncVatGbp - bidGbp) * 100) / 100; // £15,000.00
  const savingsVsCapPct = Math.round((savingsVsCapGbp / capIncVatGbp) * 1000) / 10; // 20.0%
  const deltaVsUkNetCeilingGbp = Math.round((bidGbp - ukAgencyNetCeilingGbp) * 100) / 100; // -£2,500.00
  const deltaVsUkNetCeilingPct = Math.round((deltaVsUkNetCeilingGbp / ukAgencyNetCeilingGbp) * 1000) / 10; // -4.0%
  return {
    bidGbp,
    bidEurPeaceplus: convertGbpToEur(bidGbp),
    supplierUkVatGbp: 0,
    vatStatusLabel: 'Outside UK VAT Scope (£0 Supplier-Charged UK VAT)',
    capIncVatGbp,
    ukAgencyNetCeilingGbp,
    ukAgencyVatAtCapGbp,
    savingsVsCapGbp,
    savingsVsCapPct,
    deltaVsUkNetCeilingGbp,
    deltaVsUkNetCeilingPct
  };
}

/**
 * Exact Wilson Score 95% Confidence Interval for survey proportions (z = 1.959964)
 */
export function calculateWilson95CI(successes, n) {
  if (!Number.isInteger(n) || n <= 0 || !Number.isFinite(successes) || successes < 0 || successes > n) {
    return { valid: false, proportionPct: null, lowerPct: null, upperPct: null, halfWidthPct: null };
  }
  const z = 1.959964;
  const p = successes / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  return {
    valid: true,
    proportionPct: Math.round(p * 1000) / 10,
    lowerPct: Math.round(Math.max(0, center - margin) * 1000) / 10,
    upperPct: Math.round(Math.min(1, center + margin) * 1000) / 10,
    halfWidthPct: Math.round(margin * 1000) / 10
  };
}

/**
 * NISRA / CSO Statistical Disclosure Control gate: suppresses any cell with n < 10
 */
export function evaluateSurveyCell(respondentCount, metricPct, threshold = SMALL_CELL_THRESHOLD) {
  if (!Number.isInteger(respondentCount) || respondentCount < 0) {
    return { suppressed: true, reason: 'INVALID_SAMPLE_COUNT', displayValue: 'Suppressed', ci95: null };
  }
  if (respondentCount < threshold) {
    return {
      suppressed: true,
      reason: `DISCLOSURE_CONTROL_LT_${threshold}`,
      displayValue: `Suppressed (n=${respondentCount} < ${threshold})`,
      ci95: null
    };
  }
  const successes = Math.round((metricPct / 100) * respondentCount);
  const ci95 = calculateWilson95CI(successes, respondentCount);
  return {
    suppressed: false,
    reason: 'RELEASE_PERMITTED',
    displayValue: `${ci95.proportionPct.toFixed(1)}% (95% CI ${ci95.lowerPct.toFixed(1)}–${ci95.upperPct.toFixed(1)}%)`,
    ci95
  };
}

export function computeHarmonisationSummary(metrics = COMMON_METRICS) {
  const counts = { HARMONISED: 0, BRIDGEABLE_WITH_CROSSWALK: 0, DIVERGENT_NATIONAL: 0 };
  for (const m of metrics) {
    if (Object.hasOwn(counts, m.tier)) counts[m.tier] += 1;
  }
  const total = metrics.length || 1;
  const fiveNationAligned = counts.HARMONISED + counts.BRIDGEABLE_WITH_CROSSWALK;
  return {
    total: metrics.length,
    ...counts,
    fiveNationAligned,
    alignmentPct: Math.round((fiveNationAligned / total) * 1000) / 10
  };
}

// --- Security, Privacy & Accessibility Invariants ---

const ALLOWED_EXTENSIONS = new Set(['.csv', '.json', '.xlsx', '.parquet']);

/**
 * Hardened dataset ingest path validator (zero traversal, zero control chars,
 * pre-decode %2f/%5c rejection, pass-1 double-encoding rejection, allowlisted extensions).
 */
export function validateDatasetPath(rawPath) {
  if (typeof rawPath !== 'string' || rawPath.length === 0) {
    return { valid: false, code: 'REJECTED_EMPTY_PATH' };
  }
  // Pre-trim control character check (catches \t, \r, \n, \x00, \x7f before trimming)
  if (/[\x00-\x1f\x7f]/.test(rawPath)) {
    return { valid: false, code: 'REJECTED_CONTROL_CHAR' };
  }
  const trimmed = rawPath.trim();
  if (trimmed.length === 0 || trimmed.length > 240) {
    return { valid: false, code: 'REJECTED_LENGTH' };
  }
  // Pre-decode encoded path separator check (#582 hardening)
  if (/%(?:2f|5c)/i.test(trimmed)) {
    return { valid: false, code: 'REJECTED_ENCODED_SEPARATOR' };
  }
  // Reject double encoding (e.g., %252e%252e)
  if (/%25/i.test(trimmed)) {
    return { valid: false, code: 'REJECTED_DOUBLE_ENCODING' };
  }
  let decoded;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return { valid: false, code: 'REJECTED_MALFORMED_URI' };
  }
  if (/[\x00-\x1f\x7f]/.test(decoded)) {
    return { valid: false, code: 'REJECTED_CONTROL_CHAR' };
  }
  if (/%[0-9a-f]{2}/i.test(decoded)) {
    return { valid: false, code: 'REJECTED_DOUBLE_ENCODING' };
  }
  if (decoded.includes('\\')) {
    return { valid: false, code: 'REJECTED_BACKSLASH' };
  }
  if (decoded.startsWith('/') || /^[a-zA-Z]:/.test(decoded) || decoded.startsWith('~') || decoded.includes('://')) {
    return { valid: false, code: 'REJECTED_ABSOLUTE_OR_SCHEME' };
  }
  if (decoded.includes('//')) {
    return { valid: false, code: 'REJECTED_EMPTY_SEGMENT' };
  }
  const segments = decoded.split('/');
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..' || seg.includes('..')) {
      return { valid: false, code: 'REJECTED_TRAVERSAL' };
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(seg)) {
      return { valid: false, code: 'REJECTED_UNSAFE_CHARS' };
    }
  }
  const file = segments[segments.length - 1];
  const dotIdx = file.lastIndexOf('.');
  if (dotIdx <= 0) {
    return { valid: false, code: 'REJECTED_EXTENSION' };
  }
  const ext = file.slice(dotIdx).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return { valid: false, code: 'REJECTED_EXTENSION' };
  }
  return { valid: true, code: 'VALID_DATASET_PATH', normalized: decoded, extension: ext };
}

const PII_PATTERNS = [
  { code: 'PII_EMAIL', re: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i },
  { code: 'PII_UK_NI_NUMBER', re: /\b(?:QQ|[A-CEGHJ-PR-TW-Z][A-CEGHJ-NPR-TW-Z])\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D]\b/i },
  { code: 'PII_ROI_PPS_NUMBER', re: /\b\d{7}[A-W]{1,2}\b/ },
  { code: 'PII_PHONE', re: /(?:\+44|\+353|07\d{3}|08[35679])\s?[\d\s-]{6,11}/ }
];

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Bounded-visit active-stack DAG-safe payload validator (#558 hardened):
 * - Allows shared DAG references without false cycle alarms
 * - Rejects true cycles, depth > 16, node count > MAX_VISITED_NODES, prototype pollution keys
 * - Flags GDPR/PII tokens (emails, UK NI numbers, ROI PPS numbers, mobile phones)
 * - Flags NISRA/CSO small-cell respondent counts (n < 10)
 */
export function validateSubmissionPayload(payload, options = {}) {
  const maxNodes = options.maxNodes ?? MAX_VISITED_NODES;
  const maxDepth = options.maxDepth ?? MAX_PAYLOAD_DEPTH;
  const activeStack = new Set();
  const findings = [];
  let visited = 0;
  let abortedCode = null;

  function walk(node, depth, keyPath) {
    if (abortedCode) return;
    visited += 1;
    if (visited > maxNodes) {
      abortedCode = 'REJECTED_MAX_NODES';
      return;
    }
    if (depth > maxDepth) {
      abortedCode = 'REJECTED_MAX_DEPTH';
      return;
    }
    if (typeof node === 'string') {
      for (const pat of PII_PATTERNS) {
        if (pat.re.test(node)) {
          findings.push({ code: pat.code, path: keyPath });
        }
      }
      return;
    }
    if (node === null || typeof node !== 'object') return;
    if (activeStack.has(node)) {
      abortedCode = 'REJECTED_CYCLE';
      return;
    }
    activeStack.add(node);
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        walk(node[i], depth + 1, `${keyPath}[${i}]`);
        if (abortedCode) break;
      }
    } else {
      for (const key of Object.keys(node)) {
        if (!Object.hasOwn(node, key)) continue;
        if (FORBIDDEN_KEYS.has(key)) {
          abortedCode = 'REJECTED_PROTOTYPE_KEY';
          break;
        }
        const val = node[key];
        if ((key === 'respondentCount' || key === 'cellCount' || key === 'n') && typeof val === 'number' && val < SMALL_CELL_THRESHOLD) {
          findings.push({ code: 'DISCLOSURE_SMALL_CELL_LT_10', path: `${keyPath}.${key}`, value: val });
        }
        walk(val, depth + 1, `${keyPath}.${key}`);
        if (abortedCode) break;
      }
    }
    activeStack.delete(node);
  }

  // Also check explicit own __proto__ key via Object.getOwnPropertyNames
  if (payload && typeof payload === 'object' && Object.getOwnPropertyNames(payload).includes('__proto__')) {
    return { valid: false, code: 'REJECTED_PROTOTYPE_KEY', visited: 1, findings: [] };
  }

  walk(payload, 0, '$');
  if (abortedCode) {
    return { valid: false, code: abortedCode, visited, findings };
  }
  if (findings.length > 0) {
    return { valid: false, code: findings[0].code, visited, findings };
  }
  return { valid: true, code: 'PAYLOAD_CLEAN', visited, findings: [] };
}

/**
 * OWASP CSV Formula Injection Neutralizer
 */
export function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  const safe = /^\s*[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildAllIslandCsv(rows = ILLUSTRATIVE_ALL_ISLAND_SUBSECTORS) {
  const header = [
    'Sub-Sector',
    'NI Respondents (n)',
    'ROI Respondents (n)',
    'NI Public Reliance (Disclosure-Gated)',
    'ROI Public Reliance (Disclosure-Gated)',
    'NI Median Reserves (Months)',
    'ROI Median Reserves (Months)',
    'NI Median Income (GBP)',
    'ROI Median Income (EUR)',
    'ROI Median Income (GBP @ PEACEPLUS 1.15)'
  ];
  const lines = [header.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    const niRel = evaluateSurveyCell(r.niRespondents, r.niPublicReliancePct);
    const roiRel = evaluateSurveyCell(r.roiRespondents, r.roiPublicReliancePct);
    const cols = [
      r.label,
      r.niRespondents,
      r.roiRespondents,
      niRel.displayValue,
      roiRel.displayValue,
      niRel.suppressed ? 'Suppressed' : r.niReserveMonths,
      roiRel.suppressed ? 'Suppressed' : r.roiReserveMonths,
      niRel.suppressed ? 'Suppressed' : r.niMedianIncomeGbp,
      roiRel.suppressed ? 'Suppressed' : r.roiMedianIncomeEur,
      roiRel.suppressed ? 'Suppressed' : Math.round(convertEurToGbp(r.roiMedianIncomeEur))
    ];
    lines.push(cols.map(escapeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

export function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Exact WCAG 2.1 Relative Luminance & Contrast Ratio (0.04045 sRGB threshold)
 */
export function hexToLuminance(hex) {
  const clean = String(hex).replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new RangeError(`Invalid hex: ${hex}`);
  const rgb = [0, 2, 4].map(i => parseInt(clean.slice(i, i + 2), 16) / 255);
  const lin = rgb.map(c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function contrastRatio(hex1, hex2) {
  const l1 = hexToLuminance(hex1);
  const l2 = hexToLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}
