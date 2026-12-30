// Anishinabek Nation — Agrifood Asset Inventory & First Nations OCAP Data Sovereignty Engine
// Pre-build open-source (MIT) interactive specimen by NhanNT Studio (zero external dependencies)

export const AN_PALETTE = Object.freeze({
  bgCanvas: '#FAF7F1',      // Warm Birchbark Parchment (harmonised w/ anishinabek.ca #EEE9DF)
  bgCard: '#FFFFFF',        // Archival Card Surface
  bgTint: '#F0EAE0',        // Cedar Mist Surface Tint
  inkPrimary: '#1C1917',    // Deep Earth Charcoal
  inkMuted: '#4A433D',      // Warm Stone Secondary Ink
  accentCedar: '#6E1B14',   // Deepened Anishinabek Cedar Crimson (calibrated from #7C241B for AAA)
  accentPine: '#144734',    // Boreal Pine Green (Northern Superior / Forestry / Agrifood)
  accentWater: '#0F3D66',   // Great Lakes Deep Blue (Lake Huron / Aquaculture)
  accentHarvest: '#694106', // Burnished Harvest Ochre (calibrated from #F39A1E for AAA)
  borderSubtle: '#D4C9B8',  // Birch Border
});

export const UOI_OFFICES = Object.freeze([
  { id: 'HQ', name: 'UOI Head Office — Nipissing First Nation (North Bay)', region: 'Lake Huron', role: 'Secretariat HQ', x: 560, y: 295 },
  { id: 'SAT1', name: 'Fort William First Nation (Thunder Bay)', region: 'Northern Superior', role: 'Satellite Office', x: 165, y: 155 },
  { id: 'SAT2', name: 'Curve Lake First Nation', region: 'Southeast', role: 'Satellite Office', x: 645, y: 390 },
  { id: 'SAT3', name: 'Sudbury Satellite Office', region: 'Lake Huron', role: 'Satellite Office', x: 485, y: 292 },
  { id: 'SAT4', name: 'Munsee-Delaware Nation', region: 'Southwest', role: 'Satellite Office', x: 472, y: 474 },
]);

export const GGI_OBJECTIVES = Object.freeze([
  { id: 'GGI-1', title: 'Public Engagement & Local Food Support', detail: 'Increase public engagement and support for agriculture, local food, and rural development across 39 First Nations.' },
  { id: 'GGI-2', title: 'Youth Leadership in Agri-Food', detail: 'Build youth leadership capacity and increase youth involvement in existing and aspiring First Nation farming initiatives.' },
  { id: 'GGI-3', title: 'Agri-Food & Rural Economic Development', detail: 'Encourage local agri-food enterprise, cold-chain resilience, training access, and regional economic self-governance.' },
]);

export const ASSET_CATEGORIES = Object.freeze([
  { id: 'farm', label: 'Working Farm & Crop/Livestock', short: 'Farm & Crops' },
  { id: 'garden', label: 'Community Garden & Greenhouse', short: 'Garden / Greenhouse' },
  { id: 'harvest', label: 'Wild Rice (Manoomin) & Traditional Harvest', short: 'Traditional Harvest' },
  { id: 'aqua', label: 'Aquaculture & Fisheries', short: 'Aquaculture' },
  { id: 'processing', label: 'Food Processing, Storage & Cold-Chain', short: 'Cold-Chain / Processing' },
  { id: 'market', label: 'Farmers Market, Retail & Youth Training', short: 'Market & Youth' },
]);

export const AN_REGIONS = Object.freeze([
  { id: 'Southwest', label: 'Southwest Region', count: 4, color: '#6E1B14', cx: 455, cy: 465 },
  { id: 'Southeast', label: 'Southeast Region', count: 8, color: '#694106', cx: 655, cy: 385 },
  { id: 'Lake Huron', label: 'Lake Huron Region', count: 18, color: '#0F3D66', cx: 485, cy: 315 },
  { id: 'Northern Superior', label: 'Northern Superior Region', count: 9, color: '#144734', cx: 255, cy: 155 },
]);

// Verbatim official 39 Member First Nations extracted from https://anishinabek.ca/first-nations/
// SVG map coordinates (x,y in 0..800 x 0..520 Ontario viewport) & approximate regional lat/lon centroids
export const MEMBER_FIRST_NATIONS = Object.freeze([
  // Southwest Region (4)
  { id: 'FN01', name: 'Aamjiwnaang First Nation', region: 'Southwest', x: 418, y: 468, lat: 42.93, lon: -82.40 },
  { id: 'FN02', name: 'Chippewas of Kettle and Stony Point First Nation', region: 'Southwest', x: 438, y: 448, lat: 43.21, lon: -82.02 },
  { id: 'FN03', name: 'Chippewas of the Thames First Nation', region: 'Southwest', x: 464, y: 472, lat: 42.82, lon: -81.46 },
  { id: 'FN04', name: 'Munsee-Delaware Nation', region: 'Southwest', x: 474, y: 484, lat: 42.80, lon: -81.43 },
  // Southeast Region (8)
  { id: 'FN05', name: 'Alderville First Nation', region: 'Southeast', x: 652, y: 414, lat: 44.19, lon: -78.08 },
  { id: 'FN06', name: 'Chippewas of Georgina Island First Nation', region: 'Southeast', x: 604, y: 400, lat: 44.36, lon: -79.29 },
  { id: 'FN07', name: 'Algonquins of Pikwakanagan First Nation', region: 'Southeast', x: 706, y: 344, lat: 45.59, lon: -77.18 },
  { id: 'FN08', name: 'Curve Lake First Nation', region: 'Southeast', x: 644, y: 392, lat: 44.52, lon: -78.23 },
  { id: 'FN09', name: 'Beausoleil First Nation', region: 'Southeast', x: 562, y: 376, lat: 44.84, lon: -80.20 },
  { id: 'FN10', name: 'Mississaugas of Scugog Island First Nation', region: 'Southeast', x: 622, y: 418, lat: 44.17, lon: -78.90 },
  { id: 'FN11', name: 'Chippewas of Rama First Nation', region: 'Southeast', x: 598, y: 382, lat: 44.63, lon: -79.34 },
  { id: 'FN12', name: 'Moose Deer Point First Nation', region: 'Southeast', x: 566, y: 356, lat: 45.09, lon: -79.96 },
  // Lake Huron Region (18)
  { id: 'FN13', name: 'Atikameksheng Anishnawbek', region: 'Lake Huron', x: 472, y: 298, lat: 46.39, lon: -81.20 },
  { id: 'FN14', name: 'Aundeck Omni Kaning First Nation', region: 'Lake Huron', x: 440, y: 332, lat: 45.97, lon: -81.99 },
  { id: 'FN15', name: 'Dokis First Nation', region: 'Lake Huron', x: 536, y: 312, lat: 46.16, lon: -80.02 },
  { id: 'FN16', name: 'Henvey Inlet First Nation', region: 'Lake Huron', x: 538, y: 330, lat: 45.88, lon: -80.52 },
  { id: 'FN17', name: 'Magnetawan First Nation', region: 'Lake Huron', x: 544, y: 342, lat: 45.77, lon: -80.51 },
  { id: 'FN18', name: 'Mississauga First Nation', region: 'Lake Huron', x: 404, y: 300, lat: 46.19, lon: -82.99 },
  { id: 'FN19', name: 'Sheshegwaning First Nation', region: 'Lake Huron', x: 404, y: 334, lat: 45.92, lon: -82.82 },
  { id: 'FN20', name: "M'Chigeeng First Nation", region: 'Lake Huron', x: 432, y: 344, lat: 45.84, lon: -82.16 },
  { id: 'FN21', name: 'Nipissing First Nation', region: 'Lake Huron', x: 558, y: 296, lat: 46.36, lon: -79.77 },
  { id: 'FN22', name: 'Serpent River First Nation', region: 'Lake Huron', x: 422, y: 304, lat: 46.20, lon: -82.48 },
  { id: 'FN23', name: 'Thessalon First Nation', region: 'Lake Huron', x: 382, y: 298, lat: 46.28, lon: -83.48 },
  { id: 'FN24', name: 'Sheguiandah First Nation', region: 'Lake Huron', x: 452, y: 334, lat: 45.88, lon: -81.91 },
  { id: 'FN25', name: 'Garden River First Nation', region: 'Lake Huron', x: 356, y: 292, lat: 46.55, lon: -84.17 },
  { id: 'FN26', name: 'Whitefish River First Nation', region: 'Lake Huron', x: 456, y: 318, lat: 46.07, lon: -81.77 },
  { id: 'FN27', name: 'Wiikwemkoong Unceded Territory', region: 'Lake Huron', x: 468, y: 346, lat: 45.80, lon: -81.72 },
  { id: 'FN28', name: 'Wahnapitae First Nation', region: 'Lake Huron', x: 500, y: 280, lat: 46.78, lon: -80.78 },
  { id: 'FN29', name: 'Wasauksing First Nation', region: 'Lake Huron', x: 552, y: 352, lat: 45.32, lon: -80.09 },
  { id: 'FN30', name: 'Zhiibaahaasing First Nation', region: 'Lake Huron', x: 392, y: 340, lat: 45.86, lon: -82.97 },
  // Northern Superior Region (9)
  { id: 'FN31', name: 'Pic River First Nation', region: 'Northern Superior', x: 266, y: 174, lat: 48.62, lon: -86.29 },
  { id: 'FN32', name: 'Biinjitiwaabik Zaaging Anishinaabek', region: 'Northern Superior', x: 214, y: 112, lat: 49.45, lon: -88.14 },
  { id: 'FN33', name: 'Fort William First Nation', region: 'Northern Superior', x: 162, y: 158, lat: 48.35, lon: -89.26 },
  { id: 'FN34', name: 'Long Lake #58 First Nation', region: 'Northern Superior', x: 274, y: 98, lat: 49.77, lon: -86.54 },
  { id: 'FN35', name: 'Michipicoten First Nation', region: 'Northern Superior', x: 320, y: 222, lat: 47.96, lon: -84.88 },
  { id: 'FN36', name: 'Namaygoosisagagun First Nation', region: 'Northern Superior', x: 186, y: 88, lat: 50.25, lon: -89.23 },
  { id: 'FN37', name: 'Pays Plat First Nation', region: 'Northern Superior', x: 226, y: 152, lat: 48.88, lon: -87.55 },
  { id: 'FN38', name: 'Netmizaaggamig Nishnaabeg', region: 'Northern Superior', x: 288, y: 182, lat: 48.65, lon: -85.64 },
  { id: 'FN39', name: 'Red Rock Indian Band', region: 'Northern Superior', x: 204, y: 140, lat: 49.01, lon: -88.25 },
]);

// ILLUSTRATIVE pre-build synthetic agrifood asset records (explicitly labelled synthetic until Phase 1 validation)
export const INITIAL_ASSETS = Object.freeze([
  { id: 'AST-01', fnId: 'FN01', title: 'Aamjiwnaang Community Greenhouse & Seed Bank', category: 'garden', status: 'APPROVED', ocapTier: 'PUBLIC', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'Year-Round', jobsEst: 6, note: 'Illustrative synthetic entry: four-season greenhouse & youth horticulture workshops.' },
  { id: 'AST-02', fnId: 'FN03', title: 'Thames Valley Heritage Corn & Dry-Bean Cooperative', category: 'farm', status: 'APPROVED', ocapTier: 'PUBLIC', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'Apr-Nov', jobsEst: 11, note: 'Illustrative synthetic entry: multi-acre Indigenous heirloom crop rotation.' },
  { id: 'AST-03', fnId: 'FN04', title: 'Munsee-Delaware Regional Produce Aggregation Hub', category: 'processing', status: 'APPROVED', ocapTier: 'MEMBER_FN', coordMode: 'REGIONAL_APPROX', youthProgram: false, ggiAligned: true, seasonality: 'Year-Round', jobsEst: 5, note: 'Illustrative synthetic entry: shared wash-pack & cold-storage unit.' },
  { id: 'AST-04', fnId: 'FN02', title: 'Kettle & Stony Point Lakeside Growers Market', category: 'market', status: 'APPROVED', ocapTier: 'PUBLIC', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'May-Oct', jobsEst: 8, note: 'Illustrative synthetic entry: weekly producer-to-resident food market.' },
  { id: 'AST-05', fnId: 'FN05', title: 'Alderville Black Oak Savanna Pollinator & Apiary Site', category: 'farm', status: 'APPROVED', ocapTier: 'PUBLIC', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'May-Sep', jobsEst: 5, note: 'Illustrative synthetic entry: honey production & ecological restoration education.' },
  { id: 'AST-06', fnId: 'FN08', title: 'Curve Lake Manoomin (Wild Rice) Stewardship Waters', category: 'harvest', status: 'APPROVED', ocapTier: 'BAND_RESTRICTED', coordMode: 'REGIONAL_APPROX', youthProgram: true, ggiAligned: true, seasonality: 'Aug-Sep', jobsEst: 7, note: 'Illustrative synthetic entry: OCAP Band-Restricted traditional harvest zone (exact GPS suppressed).' },
  { id: 'AST-07', fnId: 'FN07', title: 'Pikwakanagan Community Food Hub & Teaching Kitchen', category: 'processing', status: 'APPROVED', ocapTier: 'PUBLIC', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'Year-Round', jobsEst: 6, note: 'Illustrative synthetic entry: commercial kitchen for value-added preserves.' },
  { id: 'AST-08', fnId: 'FN11', title: 'Rama Four-Season Hydroponic Container Farm', category: 'garden', status: 'APPROVED', ocapTier: 'PUBLIC', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'Year-Round', jobsEst: 4, note: 'Illustrative synthetic entry: leafy greens supply for elders & schools.' },
  { id: 'AST-09', fnId: 'FN09', title: 'Beausoleil Georgian Bay Whitefish Fishery Co-op', category: 'aqua', status: 'APPROVED', ocapTier: 'MEMBER_FN', coordMode: 'REGIONAL_APPROX', youthProgram: false, ggiAligned: true, seasonality: 'Apr-Nov', jobsEst: 9, note: 'Illustrative synthetic entry: community-managed freshwater fishery.' },
  { id: 'AST-10', fnId: 'FN21', title: 'Nipissing First Nation Commercial Fishery & Processing Plant', category: 'aqua', status: 'APPROVED', ocapTier: 'PUBLIC', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'Year-Round', jobsEst: 14, note: 'Illustrative synthetic entry: cold-chain fish processing & EDO anchor.' },
  { id: 'AST-11', fnId: 'FN27', title: 'Wiikwemkoong Manitoulin Agricultural Training Farm', category: 'farm', status: 'APPROVED', ocapTier: 'PUBLIC', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'Apr-Nov', jobsEst: 12, note: 'Illustrative synthetic entry: livestock, forage & youth agri-leadership.' },
  { id: 'AST-12', fnId: 'FN25', title: 'Garden River Sugar Bush & Maple Bottling Facility', category: 'processing', status: 'APPROVED', ocapTier: 'PUBLIC', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'Feb-May', jobsEst: 9, note: 'Illustrative synthetic entry: seasonal maple syrup processing & retail.' },
  { id: 'AST-13', fnId: 'FN20', title: "M'Chigeeng Community Root Cellar & Seed Vault", category: 'garden', status: 'APPROVED', ocapTier: 'MEMBER_FN', coordMode: 'REGIONAL_APPROX', youthProgram: false, ggiAligned: true, seasonality: 'Year-Round', jobsEst: 3, note: 'Illustrative synthetic entry: winter storage & heritage seed preservation.' },
  { id: 'AST-14', fnId: 'FN13', title: 'Atikameksheng Youth Agri-Entrepreneurship Incubator', category: 'market', status: 'APPROVED', ocapTier: 'PUBLIC', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'Year-Round', jobsEst: 5, note: 'Illustrative synthetic entry: business planning & regional market linkages.' },
  { id: 'AST-15', fnId: 'FN15', title: 'Dokis French River Traditional Berry & Medicine Corridor', category: 'harvest', status: 'APPROVED', ocapTier: 'BAND_RESTRICTED', coordMode: 'REGIONAL_APPROX', youthProgram: true, ggiAligned: false, seasonality: 'Jun-Sep', jobsEst: 4, note: 'Illustrative synthetic entry: Band-Restricted harvesting site under OCAP.' },
  { id: 'AST-16', fnId: 'FN33', title: 'Fort William First Nation Northern Greenhouse Complex', category: 'garden', status: 'APPROVED', ocapTier: 'PUBLIC', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'Year-Round', jobsEst: 8, note: 'Illustrative synthetic entry: extended-season northern produce hub.' },
  { id: 'AST-17', fnId: 'FN31', title: 'Pic River Lake Superior Cold-Water Aquaculture Pilot', category: 'aqua', status: 'APPROVED', ocapTier: 'MEMBER_FN', coordMode: 'REGIONAL_APPROX', youthProgram: false, ggiAligned: true, seasonality: 'May-Oct', jobsEst: 6, note: 'Illustrative synthetic entry: sustainable cold-water fish stock initiative.' },
  { id: 'AST-18', fnId: 'FN34', title: 'Long Lake #58 Boreal Community Garden & Youth Camp', category: 'garden', status: 'APPROVED', ocapTier: 'PUBLIC', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'May-Sep', jobsEst: 4, note: 'Illustrative synthetic entry: land-based youth food sovereignty training.' },
  { id: 'AST-19', fnId: 'FN39', title: 'Red Rock Nipigon Watershed Manoomin & Harvest Collective', category: 'harvest', status: 'APPROVED', ocapTier: 'BAND_RESTRICTED', coordMode: 'REGIONAL_APPROX', youthProgram: true, ggiAligned: true, seasonality: 'Aug-Oct', jobsEst: 5, note: 'Illustrative synthetic entry: Band-Restricted Northern Superior wild rice beds.' },
  { id: 'AST-20', fnId: 'FN35', title: 'Michipicoten Regional Farmers & Harvesters Exchange', category: 'market', status: 'PENDING_REVIEW', ocapTier: 'MEMBER_FN', coordMode: 'COMMUNITY_CENTROID', youthProgram: true, ggiAligned: true, seasonality: 'Jun-Oct', jobsEst: 3, note: 'Illustrative synthetic pending submission awaiting Agriculture Lead validation.' },
]);

export const FN_BY_ID = Object.freeze(
  Object.fromEntries(MEMBER_FIRST_NATIONS.map((fn) => [fn.id, fn]))
);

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

// First Nations OCAP (Ownership, Control, Access, Possession) Role & Consent Visibility Gate
export function canViewAsset(asset, { role = 'PUBLIC', memberFnId = null, withdrawnBands = new Set() } = {}) {
  if (!asset) return false;
  const bandWithdrawn = withdrawnBands instanceof Set ? withdrawnBands.has(asset.fnId) : false;

  // Fail-closed: if a First Nation withdraws sharing consent, external/public & funder access is immediately blocked
  if (bandWithdrawn && (role === 'PUBLIC' || role === 'FUNDER_AGGREGATE')) {
    return false;
  }
  if (bandWithdrawn && role === 'MEMBER_FN_EDO' && asset.fnId !== memberFnId) {
    return false;
  }

  // Unapproved submissions are visible ONLY to UOI Agriculture Lead / Admin or the submitting First Nation
  if (asset.status !== 'APPROVED') {
    if (role === 'AN_ADMIN') return true;
    if (role === 'MEMBER_FN_EDO' && asset.fnId === memberFnId) return true;
    return false;
  }

  if (role === 'AN_ADMIN') return true;
  if (role === 'PUBLIC') return asset.ocapTier === 'PUBLIC';
  if (role === 'FUNDER_AGGREGATE') return asset.ocapTier === 'PUBLIC' || asset.ocapTier === 'MEMBER_FN';
  if (role === 'MEMBER_FN_EDO') {
    if (asset.ocapTier === 'PUBLIC' || asset.ocapTier === 'MEMBER_FN') return true;
    return asset.ocapTier === 'BAND_RESTRICTED' && asset.fnId === memberFnId;
  }
  return false;
}

// Regional Coverage & Service-Gap Analyzer (supports Sec. 1.0 regional opportunities & service gaps)
export function analyzeRegionalGaps(assets = INITIAL_ASSETS) {
  const approved = assets.filter((a) => a.status === 'APPROVED');
  const results = AN_REGIONS.map((reg) => {
    const fns = MEMBER_FIRST_NATIONS.filter((f) => f.region === reg.id);
    const fnIds = new Set(fns.map((f) => f.id));
    const regAssets = approved.filter((a) => fnIds.has(a.fnId));
    const coveredFns = new Set(regAssets.map((a) => a.fnId));
    const catCounts = Object.fromEntries(ASSET_CATEGORIES.map((c) => [c.id, 0]));
    let youthCount = 0;
    for (const a of regAssets) {
      if (Object.prototype.hasOwnProperty.call(catCounts, a.category)) catCounts[a.category]++;
      if (a.youthProgram) youthCount++;
    }
    const missingCategories = ASSET_CATEGORIES.filter((c) => catCounts[c.id] === 0).map((c) => c.short);
    const fnCoveragePct = Math.round((coveredFns.size / Math.max(1, fns.length)) * 100);
    const categoryBreadthPct = Math.round(((ASSET_CATEGORIES.length - missingCategories.length) / ASSET_CATEGORIES.length) * 100);
    const readinessScore = Math.round(fnCoveragePct * 0.55 + categoryBreadthPct * 0.45);
    const priorityGap = missingCategories.length > 0
      ? `Missing: ${missingCategories.join(', ')}`
      : (catCounts.processing <= 1 ? 'Expand shared Cold-Chain / Processing capacity' : 'Scale cross-community distribution');
    return {
      region: reg.id,
      totalFirstNations: fns.length,
      mappedFirstNations: coveredFns.size,
      unmappedFirstNations: fns.length - coveredFns.size,
      approvedAssets: regAssets.length,
      youthAssets: youthCount,
      fnCoveragePct,
      categoryBreadthPct,
      readinessScore,
      catCounts,
      missingCategories,
      priorityGap,
    };
  });
  return results;
}

// GGI Investment & Youth Capacity Scenario Modeller (deterministic planning decision support)
export function modelGgiInvestmentScenario({
  grantEnvelopeCad = 250000,
  coldChainSharePct = 40,
  youthLeadershipSharePct = 30,
  northernFocusMultiplier = 1.25,
} = {}) {
  const budget = Math.max(25000, Math.min(2000000, Number(grantEnvelopeCad) || 250000));
  const coldPct = Math.max(10, Math.min(70, Number(coldChainSharePct) || 40));
  const youthPct = Math.max(10, Math.min(70, Number(youthLeadershipSharePct) || 30));
  const communityPct = Math.max(0, 100 - coldPct - youthPct);
  const normTotal = coldPct + youthPct + communityPct;

  const coldCad = Math.round((budget * coldPct) / normTotal);
  const youthCad = Math.round((budget * youthPct) / normTotal);
  const communityCad = budget - coldCad - youthCad;
  const northMult = Math.max(1.0, Math.min(1.6, Number(northernFocusMultiplier) || 1.25));

  // Illustrative planning unit costs (clearly flagged as scenario benchmarks to calibrate with EDOs)
  const coldChainHubs = Math.max(1, Math.floor(coldCad / 45000));
  const youthFellows = Math.max(2, Math.floor(youthCad / 3200));
  const communitiesExpanded = Math.min(39, Math.max(3, Math.round((communityCad / 12000 + coldChainHubs * 2) * (1 + (northMult - 1) * 0.4))));

  // Weighted regional allocation across the 4 Anishinabek Nation regions
  const weights = {
    'Northern Superior': 9 * northMult,
    'Lake Huron': 18 * 1.0,
    'Southeast': 8 * 0.95,
    'Southwest': 4 * 0.95,
  };
  const sumW = Object.values(weights).reduce((a, b) => a + b, 0);
  const regionalAllocations = Object.entries(weights).map(([region, w]) => ({
    region,
    amountCad: Math.round((budget * w) / sumW),
    sharePct: Number(((w / sumW) * 100).toFixed(1)),
  }));

  return {
    grantEnvelopeCad: budget,
    coldCad,
    youthCad,
    communityCad,
    coldChainHubs,
    youthFellows,
    communitiesExpanded,
    regionalAllocations,
    planningNote: 'Illustrative GGI scenario benchmarks — calibrate exact unit costs with Anishinabek Nation EDOs & Chiefs Council on the Economy.',
  };
}

// Community & Farmer Submission Intake Validator (Sec. 4.0 Sub-Activity 2)
export function createFarmerSubmission({
  fnId,
  title,
  category,
  ocapTier = 'MEMBER_FN',
  youthProgram = false,
  seasonality = 'May-Oct',
  note = '',
} = {}, existingCount = 20) {
  const cleanTitle = String(title ?? '').trim();
  const cleanNote = String(note ?? '').trim();
  if (!FN_BY_ID[fnId]) {
    return { ok: false, reason: 'Select one of the 39 official Anishinabek Member First Nations.', record: null };
  }
  if (cleanTitle.length < 4 || cleanTitle.length > 110) {
    return { ok: false, reason: 'Activity title must be 4 to 110 characters.', record: null };
  }
  const validCats = new Set(ASSET_CATEGORIES.map((c) => c.id));
  if (!validCats.has(category)) {
    return { ok: false, reason: 'Invalid agrifood asset category.', record: null };
  }
  const validTiers = new Set(['PUBLIC', 'MEMBER_FN', 'BAND_RESTRICTED']);
  const tier = validTiers.has(ocapTier) ? ocapTier : 'MEMBER_FN';

  // Run PII & Sensitive Harvest GPS Scrubber automatically before queueing
  const scrubbed = scrubSensitiveIndigenousData(cleanNote);
  const record = {
    id: `AST-${String(existingCount + 1).padStart(2, '0')}`,
    fnId,
    title: cleanTitle,
    category,
    status: 'PENDING_REVIEW', // Never auto-publishes without Agriculture Lead / Band EDO moderation
    ocapTier: tier,
    coordMode: tier === 'BAND_RESTRICTED' ? 'REGIONAL_APPROX' : 'COMMUNITY_CENTROID',
    youthProgram: Boolean(youthProgram),
    ggiAligned: true,
    seasonality: String(seasonality || 'May-Oct').slice(0, 24),
    jobsEst: 2,
    note: scrubbed.scrubbed || 'Submitted via Community & Farmer Intake Protocol.',
    piiAutoRedacted: scrubbed.totalRedactions,
  };
  return { ok: true, reason: 'Queued for Agriculture Lead & First Nation EDO validation.', record };
}

// First Nations OCAP Sensitive-Site & Canadian PII Scrubber
export function scrubSensitiveIndigenousData(text) {
  let out = String(text ?? '');
  const counts = {
    sacredHarvestGps: 0,
    canadianPostalCodes: 0,
    phones: 0,
    emails: 0,
    statusOrSinIds: 0,
  };

  // Exact GPS coordinates (e.g., 46.3612, -79.7721 or 48.62 N 86.29 W) -> protects traditional harvest locations under OCAP
  out = out.replace(/\b-?(?:[4-5]\d\.\d{3,6})\s*[,;/\s]\s*-?(?:[7-9]\d\.\d{3,6})\b/g, () => {
    counts.sacredHarvestGps++;
    return '[REDACTED_HARVEST_GPS_OCAP]';
  });
  // Canadian SIN (9 digits 123-456-789) or 10-digit Indian Status / Band Registry references (run BEFORE phone regex)
  out = out.replace(/\b(?:SIN|STATUS|REGISTRY)[\s:#-]*\d{3}[\s-]?\d{3}[\s-]?\d{3,4}\b/gi, () => {
    counts.statusOrSinIds++;
    return '[REDACTED_INDIVIDUAL_ID]';
  });
  // Canadian postal codes (e.g. P1B 8G5)
  out = out.replace(/\b[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][\s-]?\d[ABCEGHJ-NPRSTV-Z]\d\b/gi, () => {
    counts.canadianPostalCodes++;
    return '[REDACTED_POSTAL_CODE]';
  });
  // North American phone numbers
  out = out.replace(/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g, () => {
    counts.phones++;
    return '[REDACTED_PHONE]';
  });
  // Email addresses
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

export function exportAssetsToCsv(assets, accessOpts = { role: 'PUBLIC' }) {
  const visible = assets.filter((a) => canViewAsset(a, accessOpts));
  const header = ['Asset_ID', 'First_Nation', 'Region', 'Activity_Title', 'Category', 'Status', 'OCAP_Tier', 'Youth_GGI', 'Seasonality'];
  const rows = [header.map(escapeCsvCell).join(',')];
  for (const a of visible) {
    const fn = FN_BY_ID[a.fnId] || { name: 'Unknown', region: 'Unknown' };
    rows.push([
      a.id,
      fn.name,
      fn.region,
      a.title,
      a.category,
      a.status,
      a.ocapTier,
      a.youthProgram ? 'Yes' : 'No',
      a.seasonality,
    ].map(escapeCsvCell).join(','));
  }
  return { csv: rows.join('\n'), rowCount: visible.length };
}

// RFC 7946 GeoJSON FeatureCollection Export with OCAP Coordinate Generalisation (ArcGIS / QGIS Interoperable)
export function exportAssetsToGeoJson(assets, accessOpts = { role: 'PUBLIC' }) {
  const visible = assets.filter((a) => canViewAsset(a, accessOpts));
  const features = visible.map((a) => {
    const fn = FN_BY_ID[a.fnId] || { name: 'Unknown', region: 'Unknown', lat: 46.36, lon: -79.77 };
    // Generalise coordinates to 1 decimal (~11 km grid) when OCAP requires REGIONAL_APPROX
    const lon = a.coordMode === 'REGIONAL_APPROX' ? Number(fn.lon.toFixed(1)) : fn.lon;
    const lat = a.coordMode === 'REGIONAL_APPROX' ? Number(fn.lat.toFixed(1)) : fn.lat;
    return {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [lon, lat] },
      properties: {
        id: a.id,
        firstNation: fn.name,
        region: fn.region,
        title: a.title,
        category: a.category,
        ocapTier: a.ocapTier,
        coordPrecision: a.coordMode,
        youthProgram: a.youthProgram,
      },
    };
  });
  return { type: 'FeatureCollection', features };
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
  if (!/^[a-zA-Z0-9_-]{1,64}\.(?:csv|geojson|json|md)$/.test(input)) {
    return { ok: false, reason: 'Filename must match safe basename (.csv/.geojson/.json/.md)', safeName: null };
  }
  return { ok: true, reason: 'Safe export basename verified', safeName: input };
}

// Bounded <= 2,000-Node Governance & Intake Workflow DAG Validator with Prototype-Pollution Guard
export function validateGovernanceDag(edges, maxNodes = 2000) {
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
  return { ok: true, reason: 'Acyclic OCAP Intake & Governance DAG verified', nodeCount: nodes.size, order };
}
