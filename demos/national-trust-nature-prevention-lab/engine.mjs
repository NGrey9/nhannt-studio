// National Trust & The Crown Estate (Nature Towns and Cities Coalition)
// Study on the Economic Value of Nature-Based Prevention — Economic Appraisal & Wrong-Pocket Lab
// Zero-dependency pure ESM | Object.hasOwn safe | Depth-guarded recursive UK GDPR PII validator | WCAG 2.1 (0.04045)
// HONEST DISCLOSURE: Urban archetype costs, avoided damages, and fiscal splits below are illustrative
// scoping calibrations anchored to HM Treasury Green Book (3.5% DR) & ENCA/WELLBY frameworks pending WP1–WP2 synthesis.

export const CALIBRATION_NOTICE =
  'Illustrative Scoping Calibration — unit intervention costs, avoided public-service damages, and WELLBY values demonstrate our HM Treasury Green Book & distributional appraisal framework ahead of formal WP1–WP2 evidence synthesis (Feb–Mar 2027).';

export const URBAN_ARCHETYPES = Object.freeze({
  northern_town: {
    id: 'northern_town',
    name: 'Post-Industrial Northern Town (Pop. ~120k)',
    population: 120000,
    deprivationMult: 1.24,
    floodRiskMult: 1.28,
    heatRiskMult: 1.05,
    scaleFactor: 1.0
  },
  inner_city_borough: {
    id: 'inner_city_borough',
    name: 'Inner-City Deprived Urban Borough (Pop. ~240k)',
    population: 240000,
    deprivationMult: 1.38,
    floodRiskMult: 1.15,
    heatRiskMult: 1.42,
    scaleFactor: 1.85
  },
  coastal_city: {
    id: 'coastal_city',
    name: 'Coastal & Estuarine City (Pop. ~180k)',
    population: 180000,
    deprivationMult: 1.18,
    floodRiskMult: 1.45,
    heatRiskMult: 1.10,
    scaleFactor: 1.45
  },
  market_town: {
    id: 'market_town',
    name: 'Fast-Growing Market Town (Pop. ~65k)',
    population: 65000,
    deprivationMult: 0.92,
    floodRiskMult: 1.12,
    heatRiskMult: 1.08,
    scaleFactor: 0.62
  },
  england_portfolio: {
    id: 'england_portfolio',
    name: 'Nature Towns & Cities 20-Place Cohort (Illustrative)',
    population: 2400000,
    deprivationMult: 1.20,
    floodRiskMult: 1.25,
    heatRiskMult: 1.22,
    scaleFactor: 14.0
  }
});

// 4 Core Urban Nature-Based Interventions Named Verbatim in the Brief
export const INTERVENTIONS = Object.freeze([
  {
    id: 'I01',
    name: 'Urban Rain Gardens & SuDS Corridors',
    domain: 'Climate Resilience & Environmental Quality',
    capexBaseGbp: 1450000,
    annualMaintGbp: 68000,
    annualCashableGbp: 265000,
    annualNonCashableGbp: 190000,
    annualWellbeingGbp: 245000,
    inactionEscalationPct: 4.5,
    evidenceTier: 'High — Green Book / EA Flood',
    payerShares: { local_auth: 0.55, water_util: 0.35, nhs_icb: 0.00, central_gov: 0.10, schools: 0.00, community: 0.00 },
    benefitShares: { local_auth: 0.18, water_util: 0.38, nhs_icb: 0.05, central_gov: 0.08, schools: 0.04, community: 0.27 },
    defaultActive: true
  },
  {
    id: 'I02',
    name: 'Urban Tree Canopy Expansion (+15% Street & Park)',
    domain: 'Climate Resilience, Health & Environmental Quality',
    capexBaseGbp: 1850000,
    annualMaintGbp: 112000,
    annualCashableGbp: 210000,
    annualNonCashableGbp: 315000,
    annualWellbeingGbp: 495000,
    inactionEscalationPct: 4.0,
    evidenceTier: 'High — ONS ENCA / UK Air Quality',
    payerShares: { local_auth: 0.65, water_util: 0.05, nhs_icb: 0.00, central_gov: 0.25, schools: 0.05, community: 0.00 },
    benefitShares: { local_auth: 0.14, water_util: 0.12, nhs_icb: 0.26, central_gov: 0.12, schools: 0.06, community: 0.30 },
    defaultActive: true
  },
  {
    id: 'I03',
    name: 'Green Social Prescribing & Ecotherapy Hubs',
    domain: 'Health & Wellbeing, Employment & Productivity',
    capexBaseGbp: 520000,
    annualMaintGbp: 185000,
    annualCashableGbp: 320000,
    annualNonCashableGbp: 275000,
    annualWellbeingGbp: 440000,
    inactionEscalationPct: 3.5,
    evidenceTier: 'Medium-High — DEFRA / NHS GSP Eval',
    payerShares: { local_auth: 0.35, water_util: 0.00, nhs_icb: 0.45, central_gov: 0.15, schools: 0.00, community: 0.05 },
    benefitShares: { local_auth: 0.08, water_util: 0.00, nhs_icb: 0.44, central_gov: 0.18, schools: 0.04, community: 0.26 },
    defaultActive: true
  },
  {
    id: 'I04',
    name: 'Accessible Urban Green & Blue Spaces (Parks / Waterways)',
    domain: 'Health, Education, Employment & Productivity',
    capexBaseGbp: 2100000,
    annualMaintGbp: 145000,
    annualCashableGbp: 240000,
    annualNonCashableGbp: 340000,
    annualWellbeingGbp: 680000,
    inactionEscalationPct: 3.2,
    evidenceTier: 'High — HM Treasury WELLBY / Active Lives',
    payerShares: { local_auth: 0.72, water_util: 0.05, nhs_icb: 0.00, central_gov: 0.18, schools: 0.05, community: 0.00 },
    benefitShares: { local_auth: 0.12, water_util: 0.06, nhs_icb: 0.30, central_gov: 0.15, schools: 0.11, community: 0.26 },
    defaultActive: true
  }
]);

export const INTERVENTION_MAP = Object.freeze(Object.fromEntries(INTERVENTIONS.map((i) => [i.id, i])));

export const ACTORS = Object.freeze([
  { id: 'local_auth', label: 'Local Authorities & Parks Services' },
  { id: 'nhs_icb', label: 'NHS & Integrated Care Boards (ICBs)' },
  { id: 'water_util', label: 'Water Utilities & Flood Authorities' },
  { id: 'central_gov', label: 'HM Treasury / DWP (Tax & Welfare)' },
  { id: 'schools', label: 'Schools & Education Sector' },
  { id: 'community', label: 'Households, Employers & Communities' }
]);

// All 6 Mandatory Outcome Domains Named Verbatim in Brief
export const EVIDENCE_DOMAINS = Object.freeze([
  {
    id: 'D01',
    domain: 'Health & Wellbeing',
    pathway: 'Physical activity, reduced CVD/obesity, mental-health recovery via green social prescribing & ecotherapy',
    cashableMetric: 'Avoided GP appointments, prescriptions & acute admissions (NHS unit costs)',
    widerMetric: 'HM Treasury Green Book WELLBYs (£13,000/WELLBY central) & QALYs',
    strength: 'High — UK Green Book / NHS GSP',
    limitations: 'Attribution lag (2–5 yrs) for chronic-disease cashable savings; high local equity sensitivity.'
  },
  {
    id: 'D02',
    domain: 'Climate Resilience',
    pathway: 'Surface-water attenuation via rain gardens/SuDS & urban heat-island cooling via street tree canopy',
    cashableMetric: 'Avoided emergency flood response, sewer-overflow penalties & asset repair',
    widerMetric: 'Avoided residential/commercial flood damage & extreme-heat mortality reduction',
    strength: 'High — EA / DEFRA / UKCP18',
    limitations: 'Site-specific hydrology required; tail-risk climate volatility widens upper confidence band.'
  },
  {
    id: 'D03',
    domain: 'Education',
    pathway: 'Outdoor learning access, attention restoration & reduced heat/air-quality school absences',
    cashableMetric: 'Reduced special-needs behavioural escalation & school cooling energy outlay',
    widerMetric: 'Attainment & lifetime earnings uplift proxies from reduced absenteeism',
    strength: 'Medium — Quasi-Experimental',
    limitations: 'Smaller UK causal evidence base than health; treated conservatively as non-cashable / wider value.'
  },
  {
    id: 'D04',
    domain: 'Environmental Quality',
    pathway: 'PM2.5 & NO2 particulate interception, acoustic buffering & urban biodiversity uplift',
    cashableMetric: 'Avoided statutory air-quality compliance & stormwater treatment costs',
    widerMetric: 'DEFRA Air Quality Damage Costs & ONS Urban Natural Capital Accounts (ENCA)',
    strength: 'High — ONS ENCA / DEFRA',
    limitations: 'Air-filtration impact varies sharply by tree species, street canyon geometry & background pollution.'
  },
  {
    id: 'D05',
    domain: 'Employment',
    pathway: 'Green-skills apprenticeships, ecological maintenance jobs & ecotherapy return-to-work pathways',
    cashableMetric: 'Avoided Universal Credit / incapacity welfare payments & higher PAYE receipts',
    widerMetric: 'Local multiplier jobs in urban green-blue infrastructure contracting',
    strength: 'Medium — UK Programme Evaluations',
    limitations: 'Deadweight & local displacement must be netted out under Green Book additionality guidance.'
  },
  {
    id: 'D06',
    domain: 'Productivity',
    pathway: 'Lower workplace sickness absence, heat-stress mitigation & attractive high-street footfall',
    cashableMetric: 'Reduced public-sector staff sickness cover & municipal maintenance overhead',
    widerMetric: 'Avoided lost GVA working days & commercial/high-street vitality uplift',
    strength: 'Medium — ONS / Employer Evidence',
    limitations: 'Risk of double counting with health WELLBYs; net productivity isolated strictly from health utilities.'
  }
]);

// Exact 8-Week Commercial Budget (£26,400 excl. VAT vs £30,000 cap — 44 principal days @ £600/d)
export const PRINCIPAL_DAY_RATE_GBP = 600;
export const ITT_BUDGET_CAP_GBP = 30000;

export const NT_WORK_PACKAGES = Object.freeze([
  { id: 'wp1', code: 'WP1', title: 'Evidence Synthesis, Valuation Taxonomy & Case Study Selection', window: 'Weeks 1–2 (1–12 Feb 2027)', milestone: 'Inception & Evidence Matrix', days: 10, costGbp: 6000 },
  { id: 'wp2', code: 'WP2', title: 'Cost of Inaction & Preventative Benefits Quantitative Model', window: 'Weeks 3–4 (15–26 Feb 2027)', milestone: 'Interim Report (End Feb)', days: 12, costGbp: 7200 },
  { id: 'wp3', code: 'WP3', title: 'Distributional Who-Pays vs Who-Benefits Mapping (Cashable / Wider)', window: 'Weeks 5–6 (1–12 Mar 2027)', milestone: 'Distributional Model & Draft', days: 12, costGbp: 7200 },
  { id: 'wp4', code: 'WP4', title: 'Final Economic Study, Policy Brief, Limitations & Open Tool Handover', window: 'Weeks 7–8 (15–31 Mar 2027)', milestone: 'Final Report (End Mar)', days: 10, costGbp: 6000 }
]);

// Exact WCAG 2.1 (0.04045 sRGB threshold) Contrast Calculator
export function parseHexColor(hex) {
  if (typeof hex !== 'string') throw new TypeError('Hex must be string');
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new RangeError(`Invalid hex: ${hex}`);
  return [parseInt(clean.slice(0, 2), 16), parseInt(clean.slice(2, 4), 16), parseInt(clean.slice(4, 6), 16)];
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

export const NT_PALETTE_TOKENS = Object.freeze([
  { token: 'Crown Estate Deep Maritime Navy', fg: '#00293E', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'National Trust Oak Green Primary', fg: '#00612F', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'National Trust Bright Green Accent', fg: '#007A3B', bg: '#FFFFFF', minLevel: 'AA', minRatio: 4.5 },
  { token: 'NT Sun Gold on Crown Maritime Navy', fg: '#FFDF01', bg: '#00293E', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Calibrated Heritage Ochre (from #FFDF01 1.33:1)', fg: '#7A5600', bg: '#FFFFFF', minLevel: 'AA', minRatio: 4.5 },
  { token: 'Calibrated River Teal Accent', fg: '#04667B', bg: '#FFFFFF', minLevel: 'AA', minRatio: 4.5 },
  { token: 'Body Ink on NT Warm Stone', fg: '#162026', bg: '#FAF8F8', minLevel: 'AAA', minRatio: 7.0 },
  { token: 'Muted Slate on White', fg: '#4A555C', bg: '#FFFFFF', minLevel: 'AAA', minRatio: 7.0 }
]);

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// --- Core Q1 + Q2 + Q3 Economic Appraisal Engine (Object.hasOwn Safe) ---

export function evaluatePreventionEconomics({
  archetypeId = 'northern_town',
  activeIds = INTERVENTIONS.map((i) => i.id),
  horizonYears = 10,
  includeWellbeing = true,
  optimismBiasPct = 15,
  discountRatePct = 3.5
} = {}) {
  const arch = Object.hasOwn(URBAN_ARCHETYPES, archetypeId) ? URBAN_ARCHETYPES[archetypeId] : URBAN_ARCHETYPES.northern_town;
  const years = clamp(Math.round(Number(horizonYears) || 10), 5, 20);
  const optBias = clamp(Number(optimismBiasPct) || 0, 0, 40) / 100;
  const discRate = clamp(Number(discountRatePct) || 3.5, 1.0, 10.0) / 100;

  const valid = [];
  const seen = new Set();
  for (const id of (Array.isArray(activeIds) ? activeIds : [])) {
    if (typeof id === 'string' && Object.hasOwn(INTERVENTION_MAP, id) && !seen.has(id)) {
      seen.add(id);
      valid.push(INTERVENTION_MAP[id]);
    }
  }

  let totalCapexGbp = 0;
  let annualMaintGbp = 0;
  let pvCashable = 0;
  let pvNonCashable = 0;
  let pvWellbeing = 0;
  let pvCosts = 0;
  let pvInactionCost = 0;

  const actorCosts = Object.fromEntries(ACTORS.map((a) => [a.id, 0]));
  const actorBenefits = Object.fromEntries(ACTORS.map((a) => [a.id, 0]));
  const yearly = Array.from({ length: years }, (_, idx) => ({
    year: 2027 + idx + 1,
    cashable: 0,
    nonCashable: 0,
    wellbeing: 0,
    inactionDamage: 0,
    maint: 0
  }));

  for (const item of valid) {
    const capex = Math.round(item.capexBaseGbp * arch.scaleFactor * (1 + optBias));
    const maint = Math.round(item.annualMaintGbp * arch.scaleFactor);
    totalCapexGbp += capex;
    annualMaintGbp += maint;
    pvCosts += capex;

    const riskScale = item.id === 'I01' ? arch.floodRiskMult
      : item.id === 'I02' ? (arch.heatRiskMult * 0.6 + arch.deprivationMult * 0.4)
      : arch.deprivationMult;

    let itemPvCost = capex;
    let itemPvBen = 0;

    for (let yr = 1; yr <= years; yr++) {
      const df = 1 / Math.pow(1 + discRate, yr);
      const ramp = yr === 1 ? 0.45 : yr === 2 ? 0.78 : 1.0;
      const escMult = Math.pow(1 + item.inactionEscalationPct / 100, yr - 1);

      const cash = Math.round(item.annualCashableGbp * arch.scaleFactor * riskScale * ramp * (1 + (yr - 1) * 0.015));
      const nonCash = Math.round(item.annualNonCashableGbp * arch.scaleFactor * riskScale * ramp);
      const well = includeWellbeing ? Math.round(item.annualWellbeingGbp * arch.scaleFactor * riskScale * ramp) : 0;
      // Cost of under-investment (Q1) escalates as climate & chronic-illness pressures compound
      const inaction = Math.round((item.annualCashableGbp + item.annualNonCashableGbp * 0.75) * arch.scaleFactor * riskScale * escMult);

      pvCashable += cash * df;
      pvNonCashable += nonCash * df;
      pvWellbeing += well * df;
      pvCosts += maint * df;
      pvInactionCost += inaction * df;

      itemPvCost += maint * df;
      itemPvBen += (cash + nonCash + well) * df;

      const row = yearly[yr - 1];
      row.cashable += cash;
      row.nonCashable += nonCash;
      row.wellbeing += well;
      row.inactionDamage += inaction;
      row.maint += maint;
    }

    for (const a of ACTORS) {
      actorCosts[a.id] += itemPvCost * (item.payerShares[a.id] || 0);
      actorBenefits[a.id] += itemPvBen * (item.benefitShares[a.id] || 0);
    }
  }

  const pvCashR = Math.round(pvCashable);
  const pvNonCashR = Math.round(pvNonCashable);
  const pvWellR = Math.round(pvWellbeing);
  const pvTotalBenefits = pvCashR + pvNonCashR + pvWellR;
  const pvCostsR = Math.round(pvCosts);
  const pvInactionR = Math.round(pvInactionCost);

  const totalBcr = pvCostsR > 0 ? Math.round((pvTotalBenefits / pvCostsR) * 100) / 100 : 0;
  const fiscalBcr = pvCostsR > 0 ? Math.round(((pvCashR + pvNonCashR) / pvCostsR) * 100) / 100 : 0;
  const cashableRatio = pvCostsR > 0 ? Math.round((pvCashR / pvCostsR) * 100) / 100 : 0;
  const npvGbp = pvTotalBenefits - pvCostsR;

  const distribution = ACTORS.map((a) => {
    const cost = Math.round(actorCosts[a.id]);
    const benefit = Math.round(actorBenefits[a.id]);
    const costSharePct = pvCostsR > 0 ? Math.round((cost / pvCostsR) * 1000) / 10 : 0;
    const benefitSharePct = pvTotalBenefits > 0 ? Math.round((benefit / pvTotalBenefits) * 1000) / 10 : 0;
    return {
      id: a.id,
      label: a.label,
      pvCostGbp: cost,
      pvBenefitGbp: benefit,
      netFiscalPositionGbp: benefit - cost,
      costSharePct,
      benefitSharePct,
      wrongPocketGapPp: Math.round((benefitSharePct - costSharePct) * 10) / 10
    };
  });

  // Wrong-pocket index = half sum of |costShare - benefitShare| across actors (0 = aligned, 100 = total mismatch)
  const wrongPocketIndex = Math.round((distribution.reduce((acc, d) => acc + Math.abs(d.wrongPocketGapPp), 0) / 2) * 10) / 10;

  return {
    calibrationNotice: CALIBRATION_NOTICE,
    archetype: arch,
    activeCount: valid.length,
    activeIds: valid.map((v) => v.id),
    horizonYears: years,
    totalCapexGbp,
    annualMaintGbp,
    pvCashableGbp: pvCashR,
    pvNonCashableGbp: pvNonCashR,
    pvWellbeingGbp: pvWellR,
    pvTotalBenefitsGbp: pvTotalBenefits,
    pvCostsGbp: pvCostsR,
    pvInactionCostGbp: pvInactionR,
    npvGbp,
    totalBcr,
    fiscalBcr,
    cashableRatio,
    wrongPocketIndex,
    distribution,
    yearly
  };
}

// --- Hardened Dataset Path Guard (Pass-1 REJECTED_DOUBLE_ENCODING) ---

export function validatePreventionPath(rawInput) {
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
    return { allowed: false, code: 'REJECTED_DOUBLE_ENCODING', normalized: null, reason: 'Nested / double percent-encoding blocked on pass 1.' };
  }
  if (decoded.includes('..') || decoded.startsWith('//') || decoded.includes('\\') || /^[a-z][a-z0-9+.-]*:/i.test(decoded)) {
    return { allowed: false, code: 'REJECTED_TRAVERSAL', normalized: null, reason: 'Directory traversal or decoded scheme blocked.' };
  }
  if (!/^\/?ntc_evidence\/(enca|nhs|flood|case_studies)\/[a-z0-9_-]+\.(json|csv|parquet)$/i.test(decoded)) {
    return { allowed: false, code: 'REJECTED_ALLOWLIST', normalized: null, reason: 'Must reside under ntc_evidence/{enca,nhs,flood,case_studies}/ with .json/.csv/.parquet extension.' };
  }
  return { allowed: true, code: 'ALLOWED_EVIDENCE_FILE', normalized: decoded.replace(/^\/+/, ''), reason: 'Valid Nature Towns & Cities evidence path.' };
}

// --- Depth-Guarded Recursive UK GDPR PII & Evidence Schema Validator (Explicit DEPTH_LIMIT_EXCEEDED + Circular WeakSet!) ---

const PROHIBITED_PII_KEYS = Object.freeze([
  'nhs_number', 'patient_id', 'patient_name', 'resident_name', 'full_name',
  'email', 'phone', 'telephone', 'mobile', 'home_address', 'postcode_full',
  'ni_number', 'nino', 'dob', 'date_of_birth', 'bank_iban'
]);

const MAX_SCAN_DEPTH = 16;

function scanRecursivePii(node, pathPrefix, errors, depth, visited) {
  if (node === null || node === undefined || typeof node !== 'object') return;
  if (visited.has(node)) {
    errors.push(`CIRCULAR_REFERENCE_DETECTED at "${pathPrefix || 'root'}": cyclic object graphs are rejected.`);
    return;
  }
  if (depth > MAX_SCAN_DEPTH) {
    errors.push(`DEPTH_LIMIT_EXCEEDED at "${pathPrefix}": nesting exceeds maximum allowed depth (${MAX_SCAN_DEPTH}).`);
    return;
  }
  visited.add(node);
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      scanRecursivePii(node[i], `${pathPrefix}[${i}]`, errors, depth + 1, visited);
    }
    return;
  }
  for (const key of Object.keys(node)) {
    const lk = key.toLowerCase();
    const fullPath = pathPrefix ? `${pathPrefix}.${key}` : key;
    if (PROHIBITED_PII_KEYS.includes(lk)) {
      errors.push(`UK GDPR PII BREACH at "${fullPath}": individual health/resident data prohibited in aggregate evidence tables.`);
    }
    scanRecursivePii(node[key], fullPath, errors, depth + 1, visited);
  }
}

export function validatePreventionPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, errors: ['Payload must be a JSON object.'] };
  }
  scanRecursivePii(payload, '', errors, 0, new WeakSet());

  if (!Object.hasOwn(payload, 'schema_version') || typeof payload.schema_version !== 'string') {
    errors.push('Missing required string "schema_version" (e.g. "ntc-prevention-v1").');
  }
  if (!Object.hasOwn(payload, 'case_studies') || !Array.isArray(payload.case_studies) || payload.case_studies.length === 0) {
    errors.push('Missing non-empty "case_studies" array.');
  } else {
    for (let i = 0; i < payload.case_studies.length; i++) {
      const row = payload.case_studies[i];
      if (!row || typeof row !== 'object' || Array.isArray(row)) {
        errors.push(`case_studies[${i}]: must be object.`);
        continue;
      }
      if (!Object.hasOwn(INTERVENTION_MAP, row.intervention_id)) {
        errors.push(`case_studies[${i}]: unknown intervention_id "${String(row.intervention_id)}".`);
      }
      if (!Object.hasOwn(URBAN_ARCHETYPES, row.archetype_id)) {
        errors.push(`case_studies[${i}]: unknown archetype_id "${String(row.archetype_id)}".`);
      }
      if (typeof row.annual_cashable_gbp !== 'number' || !Number.isFinite(row.annual_cashable_gbp) || row.annual_cashable_gbp < 0) {
        errors.push(`case_studies[${i}]: annual_cashable_gbp must be non-negative finite number.`);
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

export function exportDomainsToCsv(domains = EVIDENCE_DOMAINS) {
  const headers = ['ID', 'Outcome Domain', 'Preventative Pathway', 'Cashable Fiscal Metric', 'Wider Economic / Wellbeing Metric', 'Evidence Strength', 'Key Limitations'];
  const lines = [headers.map(sanitizeCsvCell).join(',')];
  for (const d of domains) {
    lines.push([d.id, d.domain, d.pathway, d.cashableMetric, d.widerMetric, d.strength, d.limitations].map(sanitizeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

// --- Commercial Budget Calculator (Object.hasOwn Safe) ---

export function calculateNtPricing({ vatMode = 'outside_uk_scope' } = {}) {
  const vatRates = Object.freeze({ outside_uk_scope: 0, uk_standard_20: 0.20 });
  const vatRate = Object.hasOwn(vatRates, vatMode) ? vatRates[vatMode] : 0;

  let totalDays = 0;
  let totalExclVat = 0;
  for (const wp of NT_WORK_PACKAGES) {
    totalDays += wp.days;
    totalExclVat += wp.costGbp;
  }

  const supplierVat = Math.round(totalExclVat * vatRate * 100) / 100;
  const totalInvoiced = Math.round((totalExclVat + supplierVat) * 100) / 100;
  const headroomUnderCap = ITT_BUDGET_CAP_GBP - totalExclVat;
  const headroomPct = Math.round((headroomUnderCap / ITT_BUDGET_CAP_GBP) * 1000) / 10;

  const schedule = NT_WORK_PACKAGES.map((wp) => ({
    ...wp,
    pct: Math.round((wp.costGbp / totalExclVat) * 10000) / 100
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
    openToolFeeGbp: 0,
    schedule
  };
}
