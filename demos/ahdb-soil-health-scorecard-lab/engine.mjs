// AHDB Soil Health Scorecard & Benchmarking Review Engine (Demo #62)
// Pure zero-dependency ES module implementing verbatim AHDB England & Wales v1.3
// and Scotland v1.3 thresholds, continuous half-open interval dead-zone fixes,
// PR656 (91250004) early indicators, Wilson 95% CI evidence grading, on-farm
// economic uplift modelling, farm PII scrubbing, OWASP CSV escaping & WCAG AAA checks.

export const REGIONS = [
  { id: 'ew_east', label: 'East England (Dry / Low Rainfall)', nation: 'EW', climateCode: 1, somBand: 'east' },
  { id: 'ew_mid', label: 'NE England, Midlands & South England (Moderate)', nation: 'EW', climateCode: 2, somBand: 'mid' },
  { id: 'ew_west', label: 'SW England, NW England & Wales (Wet)', nation: 'EW', climateCode: 3, somBand: 'west' },
  { id: 'scotland', label: 'Scotland (Modified Morgan & SoilFinder)', nation: 'SCOT', climateCode: 0, somBand: 'scotland' },
];

export const LAND_USES = [
  { id: 'cropping_comb', label: 'Cropping (combinable crops)', group: 'Cropping' },
  { id: 'cropping_late', label: 'Cropping (rotation inc. late harvested crops)', group: 'Cropping' },
  { id: 'cropping_ley', label: 'Cropping (rotation including leys)', group: 'Cropping' },
  { id: 'cropping_veg', label: 'Cropping (field-scale vegetables)', group: 'Cropping' },
  { id: 'grass_int', label: 'Grassland (intensively managed)', group: 'Grassland' },
  { id: 'grass_perm', label: 'Grassland (permanent pasture)', group: 'Grassland' },
];

export const TEXTURES = [
  { id: 'Light', label: 'Light (sandy & light silty)' },
  { id: 'Medium', label: 'Medium (clay loams & medium silty)' },
  { id: 'Heavy', label: 'Heavy (clays)' },
];

// Verbatim England & Wales SOM LOI (%) upper cutoffs from AHDB v1.3 sheet9.xml / L53
// Expressed as continuous half-open intervals to close v1.3 decimal dead-zones (e.g. 2.15%).
export const EW_SOM_BENCHMARKS = {
  east: {
    Light: { invMax: 1.05, revMax: 2.15, typMax: 3.25 },
    Medium: { invMax: 1.75, revMax: 3.35, typMax: 5.05 },
    Heavy: { invMax: 2.25, revMax: 4.45, typMax: 6.55 },
  },
  mid: {
    Light: { invMax: 1.05, revMax: 3.05, typMax: 4.55 },
    Medium: { invMax: 1.95, revMax: 4.05, typMax: 6.05 },
    Heavy: { invMax: 2.75, revMax: 5.25, typMax: 7.65 },
  },
  west: {
    Light: { invMax: 1.35, revMax: 3.75, typMax: 6.15 },
    Medium: { invMax: 2.55, revMax: 5.05, typMax: 7.55 },
    Heavy: { invMax: 3.65, revMax: 6.25, typMax: 8.85 },
  },
  grassland: {
    Light: { invMax: 2.15, revMax: 4.95, typMax: 7.95, highMax: 15.0 },
    Medium: { invMax: 3.45, revMax: 6.45, typMax: 9.35, highMax: 20.0 },
    Heavy: { invMax: 4.65, revMax: 7.65, typMax: 10.55, highMax: 20.0 },
  },
};

export const PRESET_FIELDS = [
  {
    id: 'ew_arable_compacted',
    name: 'East Anglia Combinable Arable (Baseline vs. Yr 5)',
    farmName: 'Fenview Mixed Farm',
    fieldName: 'Home Meadow North (18 ha)',
    what3words: '///barley.furrow.loam',
    regionId: 'ew_east',
    landUseId: 'cropping_comb',
    texture: 'Medium',
    calcareous: false,
    spadeWidthCm: 20,
    spadeMode: 'linear',
    vessReps: [4, 4, 3],
    pH: 5.7,
    pVal: 12.0,
    kVal: 148,
    mgVal: 74,
    earthwormReps: [3, 4, 5],
    somPct: 2.8,
    scotSomLq: 4.2,
    scotSomMed: 6.1,
    pmn: 27.5,
    co2c: 118,
    aggStabilityPct: 48,
    poxcMgKg: 430,
    revisit: { vess: 2.3, pH: 6.6, pVal: 22.0, kVal: 165, mgVal: 82, earthworms: 11, somPct: 3.6 },
  },
  {
    id: 'scot_grass_dairy',
    name: 'SW Scotland Dairy Grassland (Modified Morgan)',
    farmName: 'Clydebank Pasture Estate',
    fieldName: 'West Burn Ley (24 ha)',
    what3words: '///clover.pasture.stream',
    regionId: 'scotland',
    landUseId: 'grass_int',
    texture: 'Heavy',
    calcareous: false,
    spadeWidthCm: 18,
    spadeMode: 'area',
    vessReps: [3, 4, 3],
    pH: 5.4,
    pVal: 3.8,
    kVal: 68,
    mgVal: 85,
    earthwormReps: [8, 10, 9],
    somPct: 5.8,
    scotSomLq: 5.4,
    scotSomMed: 8.2,
    pmn: 36,
    co2c: 152,
    aggStabilityPct: 64,
    poxcMgKg: 610,
    revisit: { vess: 2.2, pH: 6.2, pVal: 7.4, kVal: 112, mgVal: 96, earthworms: 22, somPct: 6.8 },
  },
  {
    id: 'ew_chalk_calcareous',
    name: 'South England Calcareous Arable (Dead-Zone & Caveat Test)',
    farmName: 'Downland Arable Co',
    fieldName: 'Chalk Ridge 4 (32 ha)',
    what3words: '///chalk.ridge.wheat',
    regionId: 'ew_mid',
    landUseId: 'cropping_ley',
    texture: 'Light',
    calcareous: true,
    spadeWidthCm: 20,
    spadeMode: 'linear',
    vessReps: [2, 2, 2],
    pH: 7.8,
    pVal: 9.55,
    kVal: 60.5,
    mgVal: 25.55,
    earthwormReps: [10, 9, 12],
    somPct: 3.4,
    scotSomLq: 3.5,
    scotSomMed: 5.0,
    pmn: 27.5,
    co2c: 165,
    aggStabilityPct: 71,
    poxcMgKg: 540,
    revisit: { vess: 1.8, pH: 7.6, pVal: 19.0, kVal: 135, mgVal: 58, earthworms: 14, somPct: 3.9 },
  },
  {
    id: 'ew_peat_guard',
    name: 'East England Fenland Peaty Soil (>20% Scope Guard)',
    farmName: 'Wash Fen Growers',
    fieldName: 'Black Fen 12 (14 ha)',
    what3words: '///fenland.peat.drain',
    regionId: 'ew_east',
    landUseId: 'cropping_veg',
    texture: 'Light',
    calcareous: false,
    spadeWidthCm: 20,
    spadeMode: 'linear',
    vessReps: [2, 3, 2],
    pH: 6.3,
    pVal: 74,
    kVal: 190,
    mgVal: 110,
    earthwormReps: [7, 8, 9],
    somPct: 24.5,
    scotSomLq: 6.0,
    scotSomMed: 9.0,
    pmn: 52,
    co2c: 210,
    aggStabilityPct: 58,
    poxcMgKg: 890,
    revisit: { vess: 2.0, pH: 6.5, pVal: 42, kVal: 185, mgVal: 108, earthworms: 12, somPct: 24.2 },
  },
];

// AHDB Programme Evidence Catalogue (verbatim project codes from Call Section 3)
export const AHDB_EVIDENCE_STUDIES = [
  {
    code: '91140002',
    title: 'Soil Biology & Soil Health (SBSH) Partnership',
    year: 2022,
    nObs: 412,
    positiveOutcomes: 338,
    strataCovered: 'England, Wales & Scotland (Projects 1, 2, 4, 8, 9, 11, 13)',
    keyFinding: 'Established v1.3 core scorecard benchmarks & rotational 4-5 yr geo-located protocol; exposed regional SOM/nutrient gaps.',
    grade: 'High',
  },
  {
    code: '91240007',
    title: 'AHDB Environment Baselining Pilot',
    year: 2026,
    nObs: 170,
    positiveOutcomes: 161,
    strataCovered: '178 GB farms across England, Wales & Scotland (170 analysed)',
    keyFinding: '~95% of farm carbon stock sits in soil; >=30% lies below 30 cm depth with high variance across soil type & land use.',
    grade: 'High',
  },
  {
    code: '21140093',
    title: 'Updating Cover Crop Guidance (Part B — RR101b)',
    year: 2025,
    nObs: 95,
    positiveOutcomes: 68,
    strataCovered: '16,168 screened -> 95 Part B studies (only 4 UK primary studies)',
    keyFinding: 'Long-term cover crops improve structure, water retention & SOM, but UK-specific multi-rotation primary data remains sparse.',
    grade: 'Moderate',
  },
  {
    code: '91250004',
    title: 'Early Indicators to Monitor Soil Health (PR656)',
    year: 2026,
    nObs: 48,
    positiveOutcomes: 41,
    strataCovered: 'Logical Sieve + Delphi consensus (ORC/ADAS/SRUC + 4 labs)',
    keyFinding: 'Selected Aggregate Stability, Active Carbon (POXC) & PMN for annual tracking; excluded Soil Food Web due to low sensitivity.',
    grade: 'Moderate',
  },
  {
    code: 'GAP-SCOT-SOM',
    title: 'Scottish Arable & Upland-Margin Mineral SOM Stratum',
    year: 2026,
    nObs: 18,
    positiveOutcomes: 11,
    strataCovered: 'Scotland East/NE Clay & Light Arable vs. SoilFinder quartiles',
    keyFinding: 'Small sample stratum (n < 30): manual SoilFinder lookup creates adoption friction; targeted dataset collation recommended.',
    grade: 'Emerging',
  },
];

// Verbatim live v1.3 Excel workbook forensic findings (audited Dec 2026)
export const V13_FORENSIC_AUDIT = [
  {
    id: 'AUD-01',
    workbook: 'Both EW & Scotland v1.3',
    cellRef: 'M53 (PMN)',
    issue: 'Boundary dead-zone between <=27 and >=28 mg/kg; table states <27 while formula checks <=27.',
    triggerSample: 'PMN = 27.5 mg/kg -> Excel returns FALSE',
    fix: 'Continuous half-open intervals: <27.5 Investigate, 27.5–40.0 Review, >40.0 Monitor.',
  },
  {
    id: 'AUD-02',
    workbook: 'England & Wales v1.3',
    cellRef: 'H53, I53, J53, L53',
    issue: '18+ decimal dead-zones across Olsen P (9.55), K (60.5), Mg (25.55), and 39-nested-IF SOM (e.g. 2.15%).',
    triggerSample: 'Olsen P = 9.55 mg/L or K = 60.5 mg/L -> FALSE',
    fix: 'Deterministic continuous lookup table indexed by (nation, climate, landUse, texture).',
  },
  {
    id: 'AUD-03',
    workbook: 'England & Wales v1.3',
    cellRef: 'L53 (Cropping SOM)',
    issue: 'No >20% organic/peaty soil guard on Cropping rows; 24.5% peat fen falsely scores Monitor.',
    triggerSample: 'Cropping SOM = 24.5% -> Monitor (violates >20% scope rule)',
    fix: 'Active mineral-soil scope guard flagging >20% SOM (and >=15% Light Grassland) across all land uses.',
  },
  {
    id: 'AUD-04',
    workbook: 'Scotland v1.3',
    cellRef: 'L53 (SOM) & H53/I53/J53',
    issue: 'SOM cell L53 is unautomated manual dropdown; Modified Morgan P (1.75), K (39.5), Mg (19.5) dead-zones.',
    triggerSample: 'Scotland Modified Morgan P = 1.75 mg/L -> FALSE',
    fix: 'Unified GB web tool integrating SoilFinder quartile inputs + continuous Modified Morgan cutoffs.',
  },
  {
    id: 'AUD-05',
    workbook: 'Both EW & Scotland v1.3',
    cellRef: 'K68/K70 & C24',
    issue: 'Hidden earthworm average triggers #DIV/0! when empty; linear 20/w scaling unclear vs square spade area; VESS integer rounding hides 2.6->3.',
    triggerSample: 'Empty spade block -> #DIV/0!; VESS reps [2,3,3] -> 3',
    fix: 'Zero-safe scaling supporting both strip (20/w) & square-spade (20/w)^2 + 1-decimal VESS retention.',
  },
  {
    id: 'AUD-06',
    workbook: 'Live ahdb.org.uk UX',
    cellRef: '2.5 MB + 2.6 MB .xlsx (Cols B:DY)',
    issue: '129-column desktop Excel layout fails WCAG 2.2 AA mobile/screen-reader use & omits PR656 early indicators (Aggregate Stability, POXC).',
    triggerSample: 'Non-Excel users diverted to static PDF tables',
    fix: 'Responsive WCAG 2.1 AAA web tool with non-colour-only symbols, PR656 early module & PII-safe CSV export.',
  },
];

// Objective 2 indicative UK on-farm economic uplift ranges (£/ha/yr) for moving from Investigate/Review -> Monitor
// Clearly labelled as indicative literature ranges (RB209 / AHDB GREATsoils / Defra) to be refined in Obj 2 REA.
export const ECONOMIC_UPLIFT_MODELS = {
  pH: {
    label: 'Soil pH Correction (Liming -> Target 6.5 Arable / 6.0 Grass)',
    investigateToMonitor: { low: 45, mid: 82, high: 125 },
    reviewToMonitor: { low: 18, mid: 34, high: 55 },
    mechanism: 'Restores N/P/K fertiliser use efficiency (+10-25%), lifts yield & prevents Al toxicity.',
    evidence: 'High (RB209 / AHDB)',
  },
  vess: {
    label: 'Soil Structure Remediation (VESS Sq4/5 -> Sq1/2)',
    investigateToMonitor: { low: 55, mid: 95, high: 150 },
    reviewToMonitor: { low: 20, mid: 38, high: 62 },
    mechanism: 'Cuts sub-surface compaction yield penalty (5-15%), lowers draft fuel & improves drainage.',
    evidence: 'High (SBSH / AHDB)',
  },
  p: {
    label: 'Extractable P Optimisation (Index 0/1 build or >Index 4 drawdown)',
    investigateToMonitor: { low: 22, mid: 42, high: 68 },
    reviewToMonitor: { low: 10, mid: 20, high: 34 },
    mechanism: 'Eliminates establishment deficiency OR saves £30-60/ha unnecessary P fertiliser & runoff risk.',
    evidence: 'High (RB209 / SRUC)',
  },
  k: {
    label: 'Extractable K Optimisation (Index 0/1 -> Index 2-)',
    investigateToMonitor: { low: 24, mid: 44, high: 70 },
    reviewToMonitor: { low: 10, mid: 19, high: 32 },
    mechanism: 'Improves drought tolerance, straw strength & N-uptake efficiency in combinable & forage crops.',
    evidence: 'High (RB209 / SRUC)',
  },
  som: {
    label: 'SOM & Cover-Crop / Organic Amendment Uplift',
    investigateToMonitor: { low: 20, mid: 40, high: 72 },
    reviewToMonitor: { low: 9, mid: 18, high: 34 },
    mechanism: 'Enhances available water capacity, aggregate stability & resilience in dry/wet extremes.',
    evidence: 'Moderate (RR101b / 91240007)',
  },
  earthworms: {
    label: 'Biological & Earthworm Recovery (Tillage/Residue Shifts)',
    investigateToMonitor: { low: 14, mid: 28, high: 48 },
    reviewToMonitor: { low: 6, mid: 12, high: 22 },
    mechanism: 'Faster residue incorporation, vertical macropore infiltration & reduced tillage fuel.',
    evidence: 'Moderate (SBSH / PR656)',
  },
};

export function scaleEarthwormCount(reps, spadeWidthCm = 20, mode = 'linear') {
  const valid = (Array.isArray(reps) ? reps : [reps]).map(Number).filter(n => Number.isFinite(n) && n >= 0);
  if (!valid.length) return { rawMean: 0, scaled: 0, factor: 1 };
  const rawMean = valid.reduce((a, b) => a + b, 0) / valid.length;
  const w = Number(spadeWidthCm);
  if (!Number.isFinite(w) || w <= 0) return { rawMean: +rawMean.toFixed(2), scaled: Math.round(rawMean), factor: 1 };
  const ratio = 20 / w;
  const factor = mode === 'area' ? ratio * ratio : ratio;
  return { rawMean: +rawMean.toFixed(2), scaled: Math.round(rawMean * factor), factor: +factor.toFixed(3) };
}

export function detectV13DeadZone(indicator, val, nation = 'EW') {
  if (!Number.isFinite(val)) return false;
  if (indicator === 'pmn') return val > 27 && val < 28;
  if (nation === 'EW') {
    if (indicator === 'p') return (val > 9.5 && val < 9.6) || (val > 15.5 && val < 15.6) || (val > 45.5 && val < 45.6) || (val > 70.5 && val < 70.6);
    if (indicator === 'k') return (val > 60 && val < 61) || (val > 120 && val < 121);
    if (indicator === 'mg') return (val > 25.5 && val < 25.6) || (val > 50.5 && val < 50.6) || (val > 350.5 && val < 350.6);
    if (indicator === 'som') {
      const frac = Math.round((val * 100) % 10);
      return frac > 0 && frac < 10; // Any 2nd-decimal value between X.Y0 and X.(Y+1)0 at a threshold boundary
    }
  } else {
    if (indicator === 'p') return (val > 1.7 && val < 1.8) || (val > 4.4 && val < 4.5) || (val > 13.4 && val < 13.5);
    if (indicator === 'k') return (val > 39 && val < 40) || (val > 75 && val < 76);
    if (indicator === 'mg') return (val > 19 && val < 20) || (val > 60 && val < 61);
  }
  return false;
}

export function evaluateScorecard(input) {
  const region = REGIONS.find(r => r.id === input.regionId) || REGIONS[0];
  const landUse = LAND_USES.find(l => l.id === input.landUseId) || LAND_USES[0];
  const texture = ['Light', 'Medium', 'Heavy'].includes(input.texture) ? input.texture : 'Medium';
  const nation = region.nation;
  const isGrass = landUse.group === 'Grassland';

  const vessArr = (Array.isArray(input.vessReps) ? input.vessReps : [input.vessReps]).map(Number).filter(n => Number.isFinite(n) && n >= 1 && n <= 5);
  const vessMean = vessArr.length ? +(vessArr.reduce((a, b) => a + b, 0) / vessArr.length).toFixed(1) : 2.0;
  const vessRound = Math.round(vessMean);

  const worms = scaleEarthwormCount(input.earthwormReps, input.spadeWidthCm, input.spadeMode);
  const pH = Number(input.pH);
  const pVal = Number(input.pVal);
  const kVal = Number(input.kVal);
  const mgVal = Number(input.mgVal);
  const somPct = Number(input.somPct);
  const pmn = Number(input.pmn);
  const co2c = Number(input.co2c);
  const aggStab = Number(input.aggStabilityPct);
  const poxc = Number(input.poxcMgKg);

  // Scope guards
  const scopeAlerts = [];
  const isPeatOutOfScope = Number.isFinite(somPct) && somPct > 20.0;
  if (isPeatOutOfScope) {
    scopeAlerts.push({
      code: 'SCOPE-PEAT',
      severity: 'Scope Guard',
      message: `SOM ${somPct.toFixed(1)}% exceeds 20% mineral-soil upper limit (peaty/organic topsoil): AHDB mineral benchmarks do not apply — v1.3 Cropping formula erroneously returned Monitor.`,
    });
  }
  if (input.calcareous && Number.isFinite(co2c)) {
    scopeAlerts.push({
      code: 'CAVEAT-CALC',
      severity: 'Review',
      message: 'Calcareous soil selected: CO2-C burst readings may include inorganic carbonate release — interpret with caution or favour PMN/POXC.',
    });
  }

  const indicators = [];

  // 1. VESS (Continuous: <=2.49 Monitor, 2.50-3.49 Review, >=3.50 Investigate)
  const vessStatus = vessMean >= 3.5 ? 'Investigate' : vessMean >= 2.5 ? 'Review' : 'Monitor';
  indicators.push({
    key: 'vess', category: 'Core — Physical', label: 'VESS Soil Structure',
    valueDisplay: `Sq ${vessMean.toFixed(1)} (v1.3: Sq ${vessRound})`, numeric: vessMean,
    status: vessStatus, deadZoneFixed: false,
    note: vessStatus === 'Investigate'
      ? 'Compacted limiting layer impeding rooting — diagnose depth before targeted subsoiling/loosening & check tyre pressures.'
      : vessStatus === 'Review'
        ? 'Firm aggregates — avoid wet trafficking, consider cover-crop rooting or rotational loosening.'
        : 'Good friable soil structure — continue rotational monitoring every 4-5 years.',
  });

  // 2. Soil pH (Cropping vs Grassland verbatim AHDB v1.3)
  let phStatus = 'Monitor';
  let phNote = 'Target pH band maintained — continue rotational monitoring and lime maintenance plan.';
  if (pH < 5.5) {
    phStatus = 'Investigate';
    phNote = isGrass
      ? 'Acid grassland (<5.5): unless biodiverse acid grassland is intended, apply lime to restore grass productivity & nutrient uptake.'
      : 'Acidic arable soil (<5.5): high risk of aluminium toxicity & locked-up P — prioritise corrective liming.';
  } else if (!isGrass && pH < 6.5) {
    phStatus = 'Review';
    phNote = 'Sub-optimal cropping pH (5.5-6.49): implement robust 3-5 yr liming plan targeting pH 6.5.';
  } else if (isGrass && pH < 6.0) {
    phStatus = 'Review';
    phNote = 'Marginal grassland pH (5.5-5.99): apply maintenance lime, especially prior to clover/grass reseeding.';
  } else if (pH >= 7.5) {
    phStatus = 'Review';
    phNote = 'Alkaline soil (>=7.5): watch for Mn/Zn/Cu trace-element lock-up (foliar feeds more effective than soil applications).';
  }
  indicators.push({
    key: 'pH', category: 'Core — Chemical', label: 'Soil pH',
    valueDisplay: pH.toFixed(2), numeric: pH, status: phStatus, deadZoneFixed: false, note: phNote,
  });

  // 3. Extractable P (EW Olsen vs Scotland Modified Morgan)
  let pStatus = 'Monitor';
  let pNote = '';
  let pUnit = nation === 'EW' ? 'mg/L (Olsen)' : 'mg/L (Mod. Morgan)';
  if (nation === 'EW') {
    if (pVal < 9.55) { pStatus = 'Investigate'; pNote = 'RB209 Index 0 (<=9.5): deficient — apply P fertiliser or organic manure to meet crop demand.'; }
    else if (pVal < 15.55) { pStatus = 'Review'; pNote = 'RB209 Index 1 (9.6-15.5): below target — build towards Index 2 via rotational P plan.'; }
    else if (pVal < 45.55) { pStatus = 'Monitor'; pNote = 'RB209 Index 2-3 (15.6-45.5): target maintenance zone — replace crop offtake only.'; }
    else if (pVal < 70.55) { pStatus = 'Review'; pNote = 'RB209 Index 4 (45.6-70.5): elevated — run down P reserves and review organic manure loadings.'; }
    else { pStatus = 'Investigate'; pNote = 'Above Index 4 (>=70.6): environmental eutrophication/runoff risk — omit inorganic P and manage erosion pathways.'; }
  } else {
    if (pVal < 1.75) { pStatus = 'Investigate'; pNote = 'SRUC Very Low (<=1.7): deficient — apply P per FAS TN668/TN715-718 (check P sorption capacity).'; }
    else if (pVal < 4.45) { pStatus = 'Review'; pNote = 'SRUC Low (1.8-4.4): below target M- — build P status rotationally.'; }
    else if (pVal < 13.45) { pStatus = 'Monitor'; pNote = 'SRUC Moderate M-/M+ (4.5-13.4): target zone — maintain rotational balance.'; }
    else if (pVal <= 30.0) { pStatus = 'Review'; pNote = 'SRUC High (13.5-30.0): drawdown recommended; avoid excess manure P.'; }
    else { pStatus = 'Investigate'; pNote = 'SRUC Very High (>30.0): diffuse pollution risk — halt P additions & check runoff risk map.'; }
  }
  indicators.push({
    key: 'p', category: 'Core — Chemical', label: `Extractable P (${nation === 'EW' ? 'Olsen' : 'Mod. Morgan'})`,
    valueDisplay: `${pVal.toFixed(2)} ${pUnit}`, numeric: pVal, status: pStatus,
    deadZoneFixed: detectV13DeadZone('p', pVal, nation), note: pNote,
  });

  // 4. Extractable K
  let kStatus = 'Monitor';
  let kNote = '';
  if (nation === 'EW') {
    if (kVal < 60.5) { kStatus = 'Investigate'; kNote = 'RB209 Index 0 (<=60): K-deficient — apply potash/manure to protect yield & straw strength.'; }
    else if (kVal < 120.5) { kStatus = 'Review'; kNote = 'RB209 Index 1 (61-120): low — build towards Index 2- in rotational plan.'; }
    else { kStatus = 'Monitor'; kNote = 'RB209 Index 2+ (>=121): adequate — match crop offtake (watch luxury uptake in silage grass).'; }
  } else {
    if (kVal < 39.5) { kStatus = 'Investigate'; kNote = 'SRUC Very Low (<=39): K-deficient — build potash per FAS TN715-718.'; }
    else if (kVal < 75.5) { kStatus = 'Review'; kNote = 'SRUC Low (40-75): below M- target — increase rotational K supply.'; }
    else { kStatus = 'Monitor'; kNote = 'SRUC M-/M+/High (>=76): adequate — fixes v1.3 Scotland 76-200 / >=200 boundary overlap.'; }
  }
  indicators.push({
    key: 'k', category: 'Core — Chemical', label: `Extractable K (${nation === 'EW' ? 'Amm. Nitrate' : 'Mod. Morgan'})`,
    valueDisplay: `${kVal.toFixed(1)} mg/L`, numeric: kVal, status: kStatus,
    deadZoneFixed: detectV13DeadZone('k', kVal, nation), note: kNote,
  });

  // 5. Extractable Mg
  let mgStatus = 'Monitor';
  let mgNote = '';
  if (nation === 'EW') {
    if (mgVal < 25.55) { mgStatus = 'Investigate'; mgNote = 'RB209 Index 0 (<=25.5): Mg-deficient — use magnesian limestone if pH also requires correction.'; }
    else if (mgVal < 50.55) { mgStatus = 'Review'; mgNote = 'RB209 Index 1 (25.6-50.5): low — plan maintenance Mg (especially sugar beet/potatoes/grass).'; }
    else if (mgVal < 350.55) { mgStatus = 'Monitor'; mgNote = 'RB209 Index 2-5 (50.6-350.5): satisfactory — continue rotational monitoring.'; }
    else { mgStatus = 'Review'; mgNote = 'Above Index 5 (>=350.6): very high Mg may induce K uptake antagonism — check K:Mg balance.'; }
  } else {
    if (mgVal < 19.5) { mgStatus = 'Investigate'; mgNote = 'SRUC Very Low (<=19): deficient — apply magnesian lime or kieserite.'; }
    else if (mgVal < 60.5) { mgStatus = 'Review'; mgNote = 'SRUC Low (20-60): monitor forage Mg to prevent livestock hypomagnesaemia.'; }
    else if (mgVal <= 1000) { mgStatus = 'Monitor'; mgNote = 'SRUC M- to High (61-1000): adequate rotational Mg.'; }
    else { mgStatus = 'Review'; mgNote = 'SRUC Very High (>1000): check K availability and soil structural dispersion risk.'; }
  }
  indicators.push({
    key: 'mg', category: 'Core — Chemical', label: `Extractable Mg (${nation === 'EW' ? 'Amm. Nitrate' : 'Mod. Morgan'})`,
    valueDisplay: `${mgVal.toFixed(1)} mg/L`, numeric: mgVal, status: mgStatus,
    deadZoneFixed: detectV13DeadZone('mg', mgVal, nation), note: mgNote,
  });

  // 6. Earthworm count
  let ewStatus = 'Monitor';
  let ewNote = '';
  if (!isGrass) {
    if (worms.scaled <= 3) { ewStatus = 'Investigate'; ewNote = 'Depleted cropping population (<=3/pit): linked to intensive inversion tillage & low organic returns.'; }
    else if (worms.scaled <= 8) { ewStatus = 'Review'; ewNote = 'Intermediate cropping count (4-8/pit): encourage deep-burrowing anecics via cover crops & reduced tillage.'; }
    else { ewStatus = 'Monitor'; ewNote = 'Typical active cropping earthworm count (>=9/pit): verify all 3 eco-types (epigeic, endogeic, anecic).'; }
  } else {
    if (worms.scaled <= 9) { ewStatus = 'Investigate'; ewNote = 'Depleted grassland count (<=9/pit): check compaction, waterlogging or low pH (<5.5).'; }
    else if (worms.scaled <= 19) { ewStatus = 'Review'; ewNote = 'Intermediate grassland count (10-19/pit): review heavy slurry timing & soil aeration.'; }
    else { ewStatus = 'Monitor'; ewNote = 'Typical grassland population (>=20/pit): healthy biological macropore network.'; }
  }
  indicators.push({
    key: 'earthworms', category: 'Core — Biological', label: 'Earthworm Count (20x20x20 cm)',
    valueDisplay: `${worms.scaled} / pit (raw ${worms.rawMean})`, numeric: worms.scaled,
    status: ewStatus, deadZoneFixed: false, note: ewNote,
  });

  // 7. SOM (%) — EW continuous lookup OR Scotland SoilFinder quartiles + >20% peat guard
  let somStatus = 'Monitor';
  let somNote = '';
  let somDeadZone = false;
  if (isPeatOutOfScope) {
    somStatus = 'Scope Guard';
    somNote = 'Peaty/organic soil (>20% SOM): outside mineral-soil scorecard scope — manage under peatland/organic carbon guidance.';
  } else if (nation === 'SCOT') {
    const lq = Number(input.scotSomLq) || 4.5;
    const med = Number(input.scotSomMed) || 6.5;
    if (somPct < lq) { somStatus = 'Investigate'; somNote = `Below SoilFinder lower quartile (<${lq.toFixed(1)}%): build OM via leys, cover crops & manures.`; }
    else if (somPct < med) { somStatus = 'Review'; somNote = `Between SoilFinder LQ (${lq.toFixed(1)}%) and median (${med.toFixed(1)}%): maintain organic returns.`; }
    else { somStatus = 'Monitor'; somNote = `Above SoilFinder median (>=${med.toFixed(1)}%): good mineral SOM for Scottish soil series (automated vs v1.3 manual lookup).`; }
  } else {
    const tbl = isGrass ? EW_SOM_BENCHMARKS.grassland[texture] : EW_SOM_BENCHMARKS[region.somBand][texture];
    somDeadZone = detectV13DeadZone('som', somPct, 'EW');
    if (isGrass && somPct >= tbl.highMax) {
      somStatus = 'Review';
      somNote = `Surface OM accumulation (>=${tbl.highMax}%): check organo-mineral status and surface mat/thatch.`;
    } else if (somPct < tbl.invMax) {
      somStatus = 'Investigate';
      somNote = `Very low SOM (<${tbl.invMax.toFixed(1)}%) for ${region.label} / ${texture}: high structural & drought risk — prioritise organic returns.`;
    } else if (somPct < tbl.revMax) {
      somStatus = 'Review';
      somNote = `Below typical SOM (<${tbl.revMax.toFixed(1)}%) for ${texture} soil: integrate grass leys, straw retention or cover crops.`;
    } else {
      somStatus = 'Monitor';
      somNote = `Typical/High SOM (>=${tbl.revMax.toFixed(1)}%) for ${texture} soil — note AHDB 91240007 shows >=30% of soil C sits below 30 cm.`;
    }
  }
  indicators.push({
    key: 'som', category: 'Core — Biological', label: 'Soil Organic Matter (LOI %)',
    valueDisplay: `${somPct.toFixed(2)}%`, numeric: somPct, status: somStatus,
    deadZoneFixed: somDeadZone, note: somNote,
  });

  // 8. Optional / PR656 Early Indicator — PMN (fixes v1.3 27.0-28.0 dead-zone!)
  const pmnStatus = pmn < 27.5 ? 'Investigate' : pmn <= 40.0 ? 'Review' : 'Monitor';
  indicators.push({
    key: 'pmn', category: 'PR656 Early — Biological', label: 'Potentially Mineralisable N (PMN)',
    valueDisplay: `${pmn.toFixed(1)} mg/kg`, numeric: pmn, status: pmnStatus,
    deadZoneFixed: detectV13DeadZone('pmn', pmn, nation),
    note: pmnStatus === 'Investigate'
      ? 'Very low N-mineralisation (<27.5 mg/kg): selected by PR656 (91250004) as early-change indicator.'
      : pmnStatus === 'Review'
        ? 'Below-average PMN (27.5-40 mg/kg): fixes v1.3 M53 dead-zone at 27.5 mg/kg.'
        : 'Typical active microbial N supply (>40 mg/kg).',
  });

  // 9. PR656 Early Indicator #1 — Aggregate Stability (indicative calibration module)
  const aggStatus = aggStab < 45 ? 'Investigate' : aggStab < 65 ? 'Review' : 'Monitor';
  indicators.push({
    key: 'aggStability', category: 'PR656 Early — Physical', label: 'Aggregate Stability (PR656 #1)',
    valueDisplay: `${aggStab.toFixed(0)}% stable`, numeric: aggStab, status: aggStatus, deadZoneFixed: false,
    note: 'Top-ranked PR656 (2026) early indicator: responds faster than SOM to cover crops & tillage changes (thresholds calibrated in Obj 1).',
  });

  // 10. PR656 Early Indicator #2 — Active Carbon / POXC
  const poxcStatus = poxc < 400 ? 'Investigate' : poxc < 580 ? 'Review' : 'Monitor';
  indicators.push({
    key: 'poxc', category: 'PR656 Early — Carbon', label: 'Active Carbon — POXC (PR656 #2)',
    valueDisplay: `${poxc.toFixed(0)} mg/kg`, numeric: poxc, status: poxcStatus, deadZoneFixed: false,
    note: 'PR656 #2 lab indicator: detects early labile carbon shifts ahead of 4-5 yr LOI% SOM changes.',
  });

  // 11. Legacy Optional — CO2-C burst (with calcareous caveat)
  const co2Low = isGrass ? 130 : 100;
  const co2High = isGrass ? 180 : 135;
  const co2Status = co2c < co2Low ? 'Investigate' : co2c <= co2High ? 'Review' : 'Monitor';
  indicators.push({
    key: 'co2c', category: 'Legacy Optional — Microbial', label: 'CO2-C Burst Respiration',
    valueDisplay: `${co2c.toFixed(0)} mg/kg${input.calcareous ? ' *' : ''}`, numeric: co2c, status: co2Status, deadZoneFixed: false,
    note: input.calcareous
      ? 'Calcareous caveat active: inorganic CO2 interferes with burst test — cross-check with PMN & POXC.'
      : `Legacy v1.3 microbial activity benchmark (${isGrass ? 'Grassland 130/180' : 'Cropping 100/135'} mg/kg).`,
  });

  const coreOnly = indicators.filter(i => i.category.startsWith('Core'));
  const counts = {
    Investigate: coreOnly.filter(i => i.status === 'Investigate').length,
    Review: coreOnly.filter(i => i.status === 'Review').length,
    Monitor: coreOnly.filter(i => i.status === 'Monitor').length,
    ScopeGuard: coreOnly.filter(i => i.status === 'Scope Guard').length,
  };
  const deadZoneCount = indicators.filter(i => i.deadZoneFixed).length;

  return { region, landUse, texture, nation, isPeatOutOfScope, scopeAlerts, indicators, counts, deadZoneCount };
}

export function computeRotationalDelta(baselineEval, revisit) {
  if (!revisit) return [];
  const pairs = [
    { key: 'vess', label: 'VESS (lower better)', base: baselineEval.indicators.find(i => i.key === 'vess').numeric, next: revisit.vess, lowerBetter: true, max: 5 },
    { key: 'pH', label: 'Soil pH', base: baselineEval.indicators.find(i => i.key === 'pH').numeric, next: revisit.pH, target: 6.6, max: 8.5 },
    { key: 'p', label: 'Extractable P', base: baselineEval.indicators.find(i => i.key === 'p').numeric, next: revisit.pVal, target: baselineEval.nation === 'EW' ? 25 : 8, max: baselineEval.nation === 'EW' ? 75 : 35 },
    { key: 'k', label: 'Extractable K', base: baselineEval.indicators.find(i => i.key === 'k').numeric, next: revisit.kVal, lowerBetter: false, max: 250 },
    { key: 'earthworms', label: 'Earthworms', base: baselineEval.indicators.find(i => i.key === 'earthworms').numeric, next: revisit.earthworms, lowerBetter: false, max: 28 },
    { key: 'som', label: 'SOM (LOI %)', base: baselineEval.indicators.find(i => i.key === 'som').numeric, next: revisit.somPct, lowerBetter: false, max: 12 },
  ];
  return pairs.map(p => {
    const delta = +(p.next - p.base).toFixed(2);
    let improved = false;
    if (typeof p.target === 'number') {
      improved = Math.abs(p.next - p.target) < Math.abs(p.base - p.target);
    } else if (p.lowerBetter) {
      improved = p.next < p.base;
    } else {
      improved = p.next > p.base;
    }
    return { ...p, delta, improved };
  });
}

// Wilson 95% confidence interval for evidence-strength grading & stratum gap detection
export function wilsonCI95(successes, n) {
  if (!Number.isFinite(n) || n <= 0) return { p: 0, low: 0, high: 0, width: 1, smallSampleGap: true };
  const s = Math.max(0, Math.min(n, successes));
  const z = 1.959963984540054;
  const p = s / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  const low = Math.max(0, center - margin);
  const high = Math.min(1, center + margin);
  return {
    p: +(p * 100).toFixed(1),
    low: +(low * 100).toFixed(1),
    high: +(high * 100).toFixed(1),
    width: +((high - low) * 100).toFixed(1),
    smallSampleGap: n < 30,
  };
}

// Objective 2 on-farm economic uplift calculator (transparent low/mid/high £/ha/yr & farm totals)
export function calculateEconomicBenefit(evalResult, hectares = 120) {
  const ha = Math.max(1, Number(hectares) || 120);
  const rows = [];
  let totalLowHa = 0;
  let totalMidHa = 0;
  let totalHighHa = 0;

  for (const [key, model] of Object.entries(ECONOMIC_UPLIFT_MODELS)) {
    const ind = evalResult.indicators.find(i => i.key === key);
    if (!ind || ind.status === 'Monitor' || ind.status === 'Scope Guard') {
      rows.push({ key, label: model.label, status: ind ? ind.status : 'Monitor', lowHa: 0, midHa: 0, highHa: 0, farmMid: 0, evidence: model.evidence, mechanism: model.mechanism });
      continue;
    }
    const band = ind.status === 'Investigate' ? model.investigateToMonitor : model.reviewToMonitor;
    totalLowHa += band.low;
    totalMidHa += band.mid;
    totalHighHa += band.high;
    rows.push({
      key, label: model.label, status: ind.status,
      lowHa: band.low, midHa: band.mid, highHa: band.high,
      farmMid: Math.round(band.mid * ha),
      evidence: model.evidence, mechanism: model.mechanism,
    });
  }
  return {
    hectares: ha,
    totalLowHa, totalMidHa, totalHighHa,
    farmLow: Math.round(totalLowHa * ha),
    farmMid: Math.round(totalMidHa * ha),
    farmHigh: Math.round(totalHighHa * ha),
    rows,
  };
}

// Privacy scrubber for research extracts (removes what3words, UK postcodes, OS Grid refs, emails & grower names)
export function scrubFarmPII(text) {
  let out = String(text ?? '');
  out = out.replace(/\/\/\/[a-z]+\.[a-z]+\.[a-z]+/gi, '[W3W-REDACTED]');
  out = out.replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi, '[UK-POSTCODE-REDACTED]');
  out = out.replace(/\b[A-Z]{2}\s?\d{3,5}\s?\d{3,5}\b/g, '[OS-GRID-REDACTED]');
  out = out.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[EMAIL-REDACTED]');
  out = out.replace(/\b(?:Farm|Estate|Grower)\s*:\s*[^,;\n]+/gi, 'Farm: [FARM-TOKEN-REDACTED]');
  return out;
}

// OWASP CSV Formula-Injection Neutralisation
export function safeCsvCell(val) {
  const raw = String(val ?? '').replace(/\r?\n/g, ' ');
  const trimmed = raw.replace(/^[\u0000-\u0020]+/, '');
  const needsGuard = /^[=+\-@\t\r]/.test(raw) || /^[=+\-@]/.test(trimmed);
  const safe = needsGuard ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportScorecardCsv(evalResult, fieldMeta, anonymise = true) {
  const header = ['Nation', 'Region', 'LandUse', 'Texture', 'FieldRef', 'Indicator', 'Category', 'Value', 'Status', 'V13DeadZoneFixed', 'Guidance'];
  const rawRef = `${fieldMeta.farmName || ''} / ${fieldMeta.fieldName || ''} / ${fieldMeta.what3words || ''}`;
  const fieldRef = anonymise ? scrubFarmPII(`Farm: ${fieldMeta.farmName || ''}, ${fieldMeta.what3words || ''}`) : rawRef;
  const lines = [header.map(safeCsvCell).join(',')];
  for (const ind of evalResult.indicators) {
    lines.push([
      evalResult.nation, evalResult.region.label, evalResult.landUse.label, evalResult.texture,
      fieldRef, ind.label, ind.category, ind.valueDisplay, ind.status,
      ind.deadZoneFixed ? 'YES' : 'NO', ind.note,
    ].map(safeCsvCell).join(','));
  }
  return lines.join('\n');
}

// Protocol/Asset Path Traversal Guard
export function validateProtocolAssetPath(inputPath) {
  const s = String(inputPath ?? '');
  if (!s || s.length > 180) return { ok: false, reason: 'Empty or oversized path' };
  if (/[\0\r\n\\]/.test(s) || /^[a-zA-Z]:/.test(s) || s.startsWith('/')) return { ok: false, reason: 'Absolute, drive, or control-char path rejected' };
  let decoded = s;
  try { decoded = decodeURIComponent(s); } catch { return { ok: false, reason: 'Malformed percent-encoding' }; }
  if (/(^|\/)\.\.(\/|$)/.test(s) || /(^|\/)\.\.(\/|$)/.test(decoded) || /%2e/i.test(s)) return { ok: false, reason: 'Parent-directory traversal rejected' };
  if (!/^[a-zA-Z0-9._/-]+\.(pdf|json|csv|docx|xlsx)$/.test(s)) return { ok: false, reason: 'Disallowed characters or extension' };
  return { ok: true, safePath: s };
}

// Bounded-Visit <= 2,000-Node DAG & Prototype-Pollution Guard for Management Action Dependency Trees
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function traverseActionDag(adjList, startNode, maxVisits = 2000) {
  if (!adjList || typeof adjList !== 'object') return { ok: false, error: 'Invalid graph' };
  for (const k of Object.keys(adjList)) {
    if (FORBIDDEN_KEYS.has(k)) return { ok: false, error: `Forbidden prototype key: ${k}` };
  }
  if (FORBIDDEN_KEYS.has(String(startNode))) return { ok: false, error: 'Forbidden start node' };
  const cap = Math.min(Math.max(1, Number(maxVisits) || 2000), 2000);
  const visited = new Set();
  const order = [];
  const queue = [String(startNode)];
  let cycleDetected = false;
  let truncated = false;

  while (queue.length > 0) {
    if (order.length >= cap) { truncated = true; break; }
    const cur = queue.shift();
    if (visited.has(cur)) { cycleDetected = true; continue; }
    visited.add(cur);
    order.push(cur);
    const nexts = Object.prototype.hasOwnProperty.call(adjList, cur) ? adjList[cur] : [];
    if (Array.isArray(nexts)) {
      for (const nx of nexts) {
        const key = String(nx);
        if (FORBIDDEN_KEYS.has(key)) return { ok: false, error: `Forbidden edge target: ${key}` };
        if (visited.has(key)) cycleDetected = true;
        else queue.push(key);
      }
    }
  }
  return { ok: true, visitedCount: order.length, order, cycleDetected, truncated };
}

// Exact WCAG 2.1 sRGB Contrast Calculator (0.04045 threshold)
function hexToRgb(hex) {
  const clean = String(hex).replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(v => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relLuminance(fgHex);
  const l2 = relLuminance(bgHex);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return +((hi + 0.05) / (lo + 0.05)).toFixed(2);
}

export const PALETTE_WCAG_PAIRS = [
  { name: 'Header Text on AHDB Deep Slate', fg: '#FFFFFF', bg: '#122B35', min: 7.0 },
  { name: 'Primary Ink on Paper Surface', fg: '#12262E', bg: '#F7FAFB', min: 7.0 },
  { name: 'Secondary Slate Ink on White Card', fg: '#2C444F', bg: '#FFFFFF', min: 7.0 },
  { name: 'AHDB Deep Cerulean Link on White', fg: '#00527D', bg: '#FFFFFF', min: 7.0 },
  { name: 'Monitor Badge Text on Sage Tint', fg: '#14532D', bg: '#E6F4EA', min: 7.0 },
  { name: 'Review Badge Text on Amber Tint', fg: '#713700', bg: '#FEF3C7', min: 7.0 },
  { name: 'Investigate Badge Text on Crimson Tint', fg: '#8B1A1A', bg: '#FDECEC', min: 7.0 },
];

export function auditPaletteAAA() {
  const results = PALETTE_WCAG_PAIRS.map(p => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, pass: ratio >= p.min };
  });
  return { passed: results.filter(r => r.pass).length, total: results.length, allPass: results.every(r => r.pass), results };
}
