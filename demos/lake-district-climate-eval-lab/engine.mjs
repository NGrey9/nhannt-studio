/**
 * We Are The Lake District — Climate Action Evaluation & Learning Lab Engine (Demo #55)
 * Zero-dependency ES module tailored verbatim to Lake District Foundation's
 * Invitation to Tender (25 Nov 2026, £20,000 max fee, National Lottery Community Fund £1.4M).
 * Illustrative baseline specimens clearly labelled; zero LDF or National Lottery logos.
 */

export const LDF_PROGRAMME_META = Object.freeze({
  organisation: 'Lake District Foundation (UK Registered Charity No. 1174201)',
  programme: 'We Are The Lake District: Our Landscape, Our Future',
  funder: 'The National Lottery Community Fund — Climate Action Fund (£1.4M, 5 Years)',
  evaluationScope: 'Years 1–2 Evaluation Partner (Feb 2027 – Jan 2029)',
  maxBudgetGbp: 20000,
  yr1CapGbp: 8000,
  yr2CapGbp: 12000,
  fiveYearTargets: Object.freeze({
    peopleInvolved: 1500,
    volunteersSupported: 600,
    paidTraineeships: 50
  }),
  partners: Object.freeze([
    { id: 'ldf', name: 'Lake District Foundation (Lead)', role: 'Accountable body, Programme & Engagement Lead, Monitoring Lead', hubFocus: 'Park-wide & Gateway Governance' },
    { id: 'wcrt', name: 'West Cumbria Rivers Trust', role: 'Catchment restoration, river monitoring & riparian volunteering', hubFocus: 'West Cumbria & Coastal Catchments' },
    { id: 'nt', name: 'The National Trust', role: 'Woodland creation, conservation volunteering & heritage sites', hubFocus: 'Central & South Lakes' },
    { id: 'ldnpa', name: 'Lake District National Park Authority', role: 'Landscape planning, access pathways & policy mainstreaming', hubFocus: 'Park-wide Policy & Access' },
    { id: 'sn', name: 'Spring North', role: 'Community engagement, volunteer pathways & Barrow/Lancs outreach', hubFocus: 'Barrow-in-Furness & North Lancashire' },
    { id: 'cc', name: 'Creative Communities CIC', role: 'Participatory arts, youth co-design & accessible creative methods', hubFocus: 'Morecambe & Gateway Hubs' }
  ])
});

// Illustrative baseline & Year 1 cohort records for Q1: "Who takes part, who is missing and why?"
export const PARTICIPATION_COHORTS = Object.freeze([
  {
    id: 'COH-01',
    corridor: 'Barrow-in-Furness',
    partnerId: 'sn',
    partner: 'Spring North',
    group: 'First-time residents using community transport shuttle',
    transportOffered: true,
    firstAttendance: 94,
    returned: 66,
    volunteered: 31,
    traineeshipApplied: 8,
    traineeshipPlaced: 5,
    missingSignal: 'Evening shift workers & families with under-5 childcare needs underrepresented.'
  },
  {
    id: 'COH-02',
    corridor: 'Barrow-in-Furness',
    partnerId: 'nt',
    partner: 'The National Trust',
    group: 'Woodland sessions without dedicated bus pickup',
    transportOffered: false,
    firstAttendance: 42,
    returned: 19,
    volunteered: 11,
    traineeshipApplied: 3,
    traineeshipPlaced: 1,
    missingSignal: 'Non-car households in Barrow wards face £8–£14 return fare barrier.'
  },
  {
    id: 'COH-03',
    corridor: 'Morecambe & North Lancashire',
    partnerId: 'cc',
    partner: 'Creative Communities CIC',
    group: 'Young adults (18–25) co-designing Morecambe climate hub',
    transportOffered: true,
    firstAttendance: 78,
    returned: 58,
    volunteered: 29,
    traineeshipApplied: 14,
    traineeshipPlaced: 9,
    missingSignal: 'Needs paid micro-stipends & evening/weekend slots to retain FE college leavers.'
  },
  {
    id: 'COH-04',
    corridor: 'West Cumbria',
    partnerId: 'wcrt',
    partner: 'West Cumbria Rivers Trust',
    group: 'Riparian citizen-science & river-fly monitoring volunteers',
    transportOffered: true,
    firstAttendance: 64,
    returned: 49,
    volunteered: 38,
    traineeshipApplied: 7,
    traineeshipPlaced: 4,
    missingSignal: 'Older walkers over-represented; disabled & mobility-limited residents require accessible bankside sites.'
  },
  {
    id: 'COH-05',
    corridor: 'Park-Wide & Gateways',
    partnerId: 'ldnpa',
    partner: 'Lake District National Park Authority',
    group: 'Community Panel & young-adult decision workshops',
    transportOffered: true,
    firstAttendance: 52,
    returned: 44,
    volunteered: 22,
    traineeshipApplied: 6,
    traineeshipPlaced: 3,
    missingSignal: 'Non-English-first-language residents need translated invitations & phone-in options.'
  },
  {
    id: 'COH-06',
    corridor: 'West Cumbria',
    partnerId: 'ldf',
    partner: 'Lake District Foundation (Lead)',
    group: 'Small rural parish micro-group (n < 10 disclosure test)',
    transportOffered: false,
    firstAttendance: 7,
    returned: 5,
    volunteered: 3,
    traineeshipApplied: 1,
    traineeshipPlaced: 0,
    missingSignal: 'Cell count n < 10 — automatically suppressed in public demographic cuts to protect anonymity.'
  }
]);

// Illustrative Q2 Decision-Influence Audit Trail: "Idea -> Partnership Action -> How Decision Was Explained"
export const DECISION_TRACER_ITEMS = Object.freeze([
  {
    id: 'DEC-01',
    corridor: 'Barrow-in-Furness',
    originator: 'Barrow Youth Forum (Ages 18–24)',
    suggestion: 'Site Hub #1 within 5 minutes of Barrow railway/bus interchange rather than out-of-town car park.',
    partnerOwner: 'Spring North + LDF',
    stage: 'Adopted & Fed Back',
    partnershipAction: 'Shortlisted 2 town-centre community spaces; revised Hub #1 venue scoring to weight bus access 40%.',
    explanationChannel: 'Plain-English 1-pager emailed, printed at hub noticeboard & presented at Feb Community Panel.',
    closedLoop: true,
    youthLed: true
  },
  {
    id: 'DEC-02',
    corridor: 'Morecambe & North Lancashire',
    originator: 'Morecambe Resident Listening Session',
    suggestion: 'Provide free return minibus pickup & loan waterproof boots for woodland & river recovery days.',
    partnerOwner: 'Creative Communities CIC + National Trust',
    stage: 'Adopted & Fed Back',
    partnershipAction: 'Pooled partner kit library (25 boot/coat sets) and scheduled Saturday minibus pickups from Morecambe Promenade.',
    explanationChannel: 'SMS/WhatsApp group update + Easy-Read flyer distributed via trusted local community centres.',
    closedLoop: true,
    youthLed: false
  },
  {
    id: 'DEC-03',
    corridor: 'Park-Wide & Gateways',
    originator: 'Young Adult Panel Members',
    suggestion: 'Split 50 paid traineeships to include 4-day flexible options for carers and students.',
    partnerOwner: 'LDNPA + LDF',
    stage: 'Adapted & Fed Back',
    partnershipAction: 'Adapted traineeship specification to allow flexible 0.8 FTE pro-rata hours where host site H&S permits.',
    explanationChannel: 'Co-signed You SAID / We DID note published on LDF blog & read aloud at panel session.',
    closedLoop: true,
    youthLed: true
  },
  {
    id: 'DEC-04',
    corridor: 'West Cumbria',
    originator: 'Local Anglers & River Walkers',
    suggestion: 'Construct permanent concrete footbridge over upper beck tributary.',
    partnerOwner: 'West Cumbria Rivers Trust',
    stage: 'Declined With Explanation',
    partnershipAction: 'Declined: outside Climate Action Fund capital rules & risks river-bed geomorphology; proposed natural stepping/boardwalk alternative for Year 2.',
    explanationChannel: 'Written plain-English rationale + in-person Q&A hosted by WCRT catchment officer.',
    closedLoop: true,
    youthLed: false
  },
  {
    id: 'DEC-05',
    corridor: 'Barrow-in-Furness',
    originator: 'Parent & Toddler Group (Ormsgill)',
    suggestion: 'Run weekday morning nature-play sessions with buggy-accessible loops.',
    partnerOwner: 'Spring North',
    stage: 'In Partner Review',
    partnershipAction: 'Reviewing accessible route risk assessment & volunteer walk-leader rota for Q2 calendar.',
    explanationChannel: 'Interim acknowledgement sent; formal decision due at next quarterly learning note.',
    closedLoop: false,
    youthLed: false
  }
]);

// Q3 Landscape & Ecological Evidence Boundary Matrix: "What we can reasonably attribute vs. what takes longer to judge"
export const ATTRIBUTION_MATRIX = Object.freeze([
  {
    id: 'ATT-01',
    domain: 'Woodland & Habitat Interventions',
    partner: 'The National Trust / LDNPA',
    horizon: 'Direct Yrs 1–2',
    observableIndicator: 'Hectares planted/prepared, native saplings established, volunteer conservation days logged',
    attributionClaim: 'Directly attributable to programme activities & verified via partner GIS/field logs.',
    lagCaveat: 'Do NOT claim mature woodland carbon sequestration or canopy biodiversity gain within 24 months.'
  },
  {
    id: 'ATT-02',
    domain: 'River & Catchment Recovery',
    partner: 'West Cumbria Rivers Trust',
    horizon: 'Early Contribution',
    observableIndicator: 'Natural flood management leaky dams installed, citizen-science baseline kick-sampling scores',
    attributionClaim: 'Programme contributes to local intervention readiness & baseline water-quality data.',
    lagCaveat: 'Catchment-wide flood peak reduction & fish stock recovery require 3–7+ years & weather normalisation.'
  },
  {
    id: 'ATT-03',
    domain: 'Gateway Participation & Skills',
    partner: 'Spring North / Creative Communities',
    horizon: 'Direct Yrs 1–2',
    observableIndicator: 'First-time attendance via transport support, repeat attendance, volunteer progression, trainee completions',
    attributionClaim: 'High attribution confidence via counterfactual comparison (transport vs. non-transport sessions).',
    lagCaveat: 'Sustained green-sector employment retention 12+ months post-traineeship tracked into Years 3–5.'
  },
  {
    id: 'ATT-04',
    domain: 'Community Governance & Mainstreaming',
    partner: 'Lake District Foundation / LDNPA',
    horizon: 'Early Contribution',
    observableIndicator: 'Closed-loop decision tracer rate, partner policy/practice shifts prompted by quarterly notes',
    attributionClaim: 'Traceable via documented decision logs & partner self-reported workflow changes.',
    lagCaveat: 'Statutory park-wide institutional mainstreaming matures across Years 3–5.'
  },
  {
    id: 'ATT-05',
    domain: 'Landscape-Scale Climate Resilience',
    partner: 'Full 6-Partner Coalition',
    horizon: 'Long-Term Lag (Yrs 3–5+)',
    observableIndicator: 'Net biodiversity uplift, multi-year peat/woodland carbon stocks, cultural norm shifts across Cumbria',
    attributionClaim: 'Years 1–2 establishes rigorous baseline & Year 3 handover methodology ONLY — never over-claimed early.',
    lagCaveat: 'Explicitly separated in Month 12 & Month 24 reports to protect funder & public credibility.'
  }
]);

// Separate Participation vs. Story vs. Image Consent & Withdrawal Records (ITT Page 2)
export const CONSENT_RECORDS = Object.freeze([
  {
    ref: 'LDF-PART-101',
    channel: 'Paper Card (Barrow Hub)',
    participationConsent: true,
    storyConsent: true,
    imageConsent: false,
    withdrawn: false,
    publicSummary: 'Resident noted Saturday minibus enabled first family woodland visit.'
  },
  {
    ref: 'LDF-PART-102',
    channel: 'Telephone Interview (Morecambe)',
    participationConsent: true,
    storyConsent: true,
    imageConsent: true,
    withdrawn: false,
    publicSummary: 'Young adult trainee progressed from hub workshop to paid conservation placement.'
  },
  {
    ref: 'LDF-PART-103',
    channel: 'In-Person via Spring North',
    participationConsent: true,
    storyConsent: false,
    imageConsent: false,
    withdrawn: false,
    publicSummary: 'Anonymous aggregate counts only — story & photo sharing explicitly declined.'
  },
  {
    ref: 'LDF-PART-104',
    channel: 'Paper Card (West Cumbria)',
    participationConsent: true,
    storyConsent: true,
    imageConsent: true,
    withdrawn: true,
    publicSummary: 'Participant exercised right to withdraw — fail-closed suppressed from all outputs.'
  }
]);

// Exact 2-Year Milestone Schedule & Fixed Fee Model (£18,000 GBP vs £20,000 Cap; Exact 40/60 Yr1/Yr2 Split)
export const EVALUATION_MILESTONES = Object.freeze([
  { code: 'M1', year: 1, timing: 'Month 1 (Feb 2027)', deliverable: 'Inception with LDF & 6 partners, agreed Eval Qs, data map & reporting calendar', days: 4, rateGbp: 450, feeGbp: 1800, participantCostGbp: 0 },
  { code: 'M2', year: 1, timing: 'By Month 3 (Apr 2027)', deliverable: 'Baseline Report, Theory of Change Evaluation Framework & editable paper/phone/QR tools', days: 6, rateGbp: 450, feeGbp: 2700, participantCostGbp: 250 },
  { code: 'M3', year: 1, timing: 'Quarters 1–3 (May–Nov 2027)', deliverable: 'Three Quarterly Learning Notes (emerging findings, gaps, named action owners)', days: 5, rateGbp: 450, feeGbp: 2250, participantCostGbp: 200 },
  { code: 'M4', year: 2, timing: 'Month 12 (Jan 2028)', deliverable: 'Year 1 Learning Report, Plain-English Public Summary & Partner/Youth Yr 2 adaptation workshop', days: 7, rateGbp: 450, feeGbp: 3150, participantCostGbp: 200 },
  { code: 'M5', year: 2, timing: 'Quarters 5–7 (Apr–Oct 2028)', deliverable: 'Three Year 2 Quarterly Learning Notes + Decision-Influence & Attribution updates', days: 6, rateGbp: 450, feeGbp: 2700, participantCostGbp: 100 },
  { code: 'M6', year: 2, timing: 'Month 24 (Jan 2029)', deliverable: 'Final Two-Year Evaluation, Public Summary, Consented Case Studies, Presentation & Full Editable Handover', days: 10, rateGbp: 450, feeGbp: 4500, participantCostGbp: 150 }
]);

// Exact WCAG 2.1 / 2.2 Relative Luminance (0.04045 sRGB threshold)
function linearizeChannel(c255) {
  const s = c255 / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex) {
  const m = String(hex || '').trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) throw new Error(`Invalid hex color: ${hex}`);
  const int = parseInt(m[1], 16);
  const r = linearizeChannel((int >> 16) & 255);
  const g = linearizeChannel((int >> 8) & 255);
  const b = linearizeChannel(int & 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export const LDF_PALETTE_AUDIT = Object.freeze([
  { token: 'Body Charcoal Slate on Stone', fg: '#17252E', bg: '#FAF8F4' },
  { token: 'Deep Tarn Slate on Stone', fg: '#16384C', bg: '#FAF8F4' },
  { token: 'Fell Moss Green on Stone', fg: '#1E5631', bg: '#FAF8F4' },
  { token: 'Cumbrian Bracken Ochre on Stone', fg: '#853D10', bg: '#FAF8F4' },
  { token: 'Muted Slate Caption on Stone', fg: '#425460', bg: '#FAF8F4' },
  { token: 'Alert Crimson on Soft Rose', fg: '#8B1A20', bg: '#FDECEE' },
  { token: 'Hero White Text on Deep Tarn', fg: '#FFFFFF', bg: '#16384C' }
].map((p) => {
  const ratio = contrastRatio(p.fg, p.bg);
  return Object.freeze({ ...p, ratio, grade: ratio >= 7.0 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'FAIL' });
}));

/**
 * Wilson score 95% confidence interval for proportions (k / n).
 */
export function wilson95(k, n) {
  if (!Number.isFinite(n) || n <= 0) return { pct: 0, low: 0, high: 0 };
  const p = Math.max(0, Math.min(1, k / n));
  const z = 1.959963984540054;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  return {
    pct: Number((p * 100).toFixed(1)),
    low: Number((Math.max(0, center - half) * 100).toFixed(1)),
    high: Number((Math.min(1, center + half) * 100).toFixed(1))
  };
}

/**
 * Computes Q1 participation funnel & transport lift with automatic n < 10 small-group disclosure control.
 */
export function computeParticipationAnalysis(cohorts, corridorFilter = 'ALL', includeSmallGroups = false) {
  const filtered = (cohorts || []).filter((c) => corridorFilter === 'ALL' || c.corridor === corridorFilter);
  const rows = filtered.map((c) => {
    const suppressed = c.firstAttendance < 10 && !includeSmallGroups;
    const returnCi = wilson95(c.returned, c.firstAttendance);
    const volCi = wilson95(c.volunteered, c.firstAttendance);
    return {
      ...c,
      suppressed,
      displayFirst: suppressed ? '<10 (Suppressed)' : String(c.firstAttendance),
      displayReturnPct: suppressed ? 'Suppressed' : `${returnCi.pct}% (${returnCi.low}–${returnCi.high}%)`,
      displayVolPct: suppressed ? 'Suppressed' : `${volCi.pct}%`,
      returnPct: returnCi.pct,
      volPct: volCi.pct
    };
  });

  const withBus = filtered.filter((c) => c.transportOffered);
  const noBus = filtered.filter((c) => !c.transportOffered);
  const busFirst = withBus.reduce((s, c) => s + c.firstAttendance, 0);
  const busRet = withBus.reduce((s, c) => s + c.returned, 0);
  const noBusFirst = noBus.reduce((s, c) => s + c.firstAttendance, 0);
  const noBusRet = noBus.reduce((s, c) => s + c.returned, 0);

  const busRate = wilson95(busRet, busFirst);
  const noBusRate = wilson95(noBusRet, noBusFirst);
  const totalFirst = filtered.reduce((s, c) => s + c.firstAttendance, 0);
  const totalVol = filtered.reduce((s, c) => s + c.volunteered, 0);
  const totalTrainees = filtered.reduce((s, c) => s + c.traineeshipPlaced, 0);

  return {
    rows,
    suppressedCount: rows.filter((r) => r.suppressed).length,
    totalFirst,
    totalVol,
    totalTrainees,
    busReturnPct: busRate.pct,
    noBusReturnPct: noBusRate.pct,
    transportLiftPp: busFirst > 0 && noBusFirst > 0 ? Number((busRate.pct - noBusRate.pct).toFixed(1)) : 0
  };
}

/**
 * Computes Q2 Decision-Influence Closed-Loop Metrics.
 */
export function computeDecisionMetrics(items, corridorFilter = 'ALL') {
  const list = (items || []).filter((d) => corridorFilter === 'ALL' || d.corridor === corridorFilter);
  const total = list.length;
  const closedLoopCount = list.filter((d) => d.closedLoop).length;
  const youthLedCount = list.filter((d) => d.youthLed).length;
  return {
    rows: list,
    total,
    closedLoopCount,
    closedLoopPct: total > 0 ? Number(((closedLoopCount / total) * 100).toFixed(1)) : 0,
    youthLedCount,
    youthLedPct: total > 0 ? Number(((youthLedCount / total) * 100).toFixed(1)) : 0
  };
}

/**
 * Fail-closed Consent & Withdrawal Filter (ITT Page 2: separate story/image consent & withdrawal).
 */
export function filterConsentedOutputs(records, purpose = 'story') {
  const allowedPurposes = new Set(['aggregate', 'story', 'image']);
  if (!allowedPurposes.has(purpose)) return [];
  return (records || []).filter((r) => {
    if (!r || r.withdrawn === true || r.participationConsent !== true) return false;
    if (purpose === 'aggregate') return true;
    if (purpose === 'story') return r.storyConsent === true;
    if (purpose === 'image') return r.storyConsent === true && r.imageConsent === true;
    return false;
  });
}

/**
 * Computes exact 2-year budget, Yr1/Yr2 split, and 0% UK VAT value advantage vs VAT-registered agency.
 */
export function computeBudgetComparison(milestones = EVALUATION_MILESTONES, includeOptionalOnsiteDays = 0) {
  const extraDays = Math.max(0, Math.min(8, Math.round(Number(includeOptionalOnsiteDays) || 0)));
  const yr1Fee = milestones.filter((m) => m.year === 1).reduce((s, m) => s + m.feeGbp, 0);
  const yr1Part = milestones.filter((m) => m.year === 1).reduce((s, m) => s + m.participantCostGbp, 0);
  const yr2Fee = milestones.filter((m) => m.year === 2).reduce((s, m) => s + m.feeGbp, 0);
  const yr2Part = milestones.filter((m) => m.year === 2).reduce((s, m) => s + m.participantCostGbp, 0);
  const baseDays = milestones.reduce((s, m) => s + m.days, 0);
  const baseProfessionalGbp = yr1Fee + yr2Fee;
  const participantAccessGbp = yr1Part + yr2Part;
  const optionalLocalCoFacGbp = extraDays * 250; // optional pass-through local Cumbrian co-facilitator days if ever requested

  const yr1TotalGbp = yr1Fee + yr1Part;
  const yr2TotalGbp = yr2Fee + yr2Part;
  const ourBaseTotalGbp = yr1TotalGbp + yr2TotalGbp;
  const ourConfiguredTotalGbp = ourBaseTotalGbp + optionalLocalCoFacGbp;

  // Comparison: VAT-registered UK consultancy billing the exact £20,000 cap (20% VAT = £3,333.33 lost to HMRC)
  const vatAgencyCapGbp = 20000;
  const vatLostToHmrcGbp = Number((vatAgencyCapGbp - vatAgencyCapGbp / 1.2).toFixed(2));
  const vatAgencyNetDeliveryGbp = Number((vatAgencyCapGbp - vatLostToHmrcGbp).toFixed(2));
  const netExtraDeliveryGbp = Number((ourBaseTotalGbp - vatAgencyNetDeliveryGbp).toFixed(2));

  return {
    baseDays,
    baseProfessionalGbp,
    participantAccessGbp,
    yr1TotalGbp,
    yr2TotalGbp,
    ourBaseTotalGbp,
    optionalLocalCoFacGbp,
    ourConfiguredTotalGbp,
    savingsVsCapGbp: vatAgencyCapGbp - ourConfiguredTotalGbp,
    vatAgencyCapGbp,
    vatLostToHmrcGbp,
    vatAgencyNetDeliveryGbp,
    netExtraDeliveryGbp,
    withinCap: ourConfiguredTotalGbp <= vatAgencyCapGbp
  };
}

/**
 * Strict safe archive path validator for editable handover exports (blocks 30+ traversal/encoding/UNC/scheme vectors).
 */
export function validateHandoverPath(rawPath) {
  if (typeof rawPath !== 'string') return { ok: false, reason: 'Path must be a string' };
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > 180) return { ok: false, reason: 'Empty or oversized path' };
  if (/[\x00-\x1f\x7f]/.test(trimmed)) return { ok: false, reason: 'Control/null character blocked' };
  if (/^[a-zA-Z]:|^\\\\|^\/|^~/.test(trimmed)) return { ok: false, reason: 'Absolute, drive, UNC or home path blocked' };
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return { ok: false, reason: 'URI scheme blocked' };

  let decoded = trimmed;
  for (let i = 0; i < 3; i++) {
    if (decoded.includes('..') || decoded.includes('\\')) return { ok: false, reason: 'Traversal or backslash blocked' };
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch {
      return { ok: false, reason: 'Malformed percent-encoding blocked' };
    }
  }
  if (/[\x00-\x1f\x7f]|\\|\.\./.test(decoded)) return { ok: false, reason: 'Decoded traversal/control char blocked' };
  if (!/^(reports|tools|datasets|case-studies)\/[a-zA-Z0-9._-]+\.(csv|json|xlsx|docx|pdf|md)$/.test(decoded)) {
    return { ok: false, reason: 'Path outside approved handover folders or extensions' };
  }
  return { ok: true, normalized: decoded };
}

/**
 * Bounded-visit (<= 2,000 nodes, depth <= 10) active-stack DAG-safe UK GDPR & Safeguarding PII validator.
 * Allows clean shared-reference DAGs; blocks cycles, __proto__ pollution, UK postcodes, emails, UK phones & name keys.
 */
const DISALLOWED_PII_KEYS = new Set([
  'full_name', 'fullname', 'participant_name', 'child_name', 'home_address',
  'postcode', 'email', 'phone', 'mobile', 'dob', 'date_of_birth', 'ni_number'
]);
const UK_POSTCODE_RE = /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/i;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const UK_PHONE_RE = /\b(?:\+44\s?7\d{3}|07\d{3})[\s-]?\d{3}[\s-]?\d{3}\b/;
const MAX_NODES = 2000;
const MAX_DEPTH = 10;

export function validateUkGdprPayload(payload) {
  const issues = [];
  let visited = 0;
  const activeStack = new Set();

  function walk(node, depth, pathStr) {
    visited += 1;
    if (visited > MAX_NODES) {
      issues.push(`Node visit cap (${MAX_NODES}) exceeded at ${pathStr}`);
      return;
    }
    if (depth > MAX_DEPTH) {
      issues.push(`Nesting depth cap (${MAX_DEPTH}) exceeded at ${pathStr}`);
      return;
    }
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
      if (UK_POSTCODE_RE.test(node)) issues.push(`Full UK postcode detected at ${pathStr}`);
      if (EMAIL_RE.test(node)) issues.push(`Email PII detected at ${pathStr}`);
      if (UK_PHONE_RE.test(node)) issues.push(`UK mobile number detected at ${pathStr}`);
      return;
    }
    if (typeof node !== 'object') return;
    if (activeStack.has(node)) {
      issues.push(`Circular reference detected at ${pathStr}`);
      return;
    }
    activeStack.add(node);
    try {
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) {
          walk(node[i], depth + 1, `${pathStr}[${i}]`);
          if (visited > MAX_NODES) break;
        }
      } else {
        for (const k of Object.keys(node)) {
          if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
            issues.push(`Prototype-pollution key '${k}' blocked at ${pathStr}`);
            continue;
          }
          if (DISALLOWED_PII_KEYS.has(k.toLowerCase())) {
            issues.push(`Disallowed safeguarding/PII key '${k}' at ${pathStr}.${k}`);
          }
          walk(node[k], depth + 1, `${pathStr}.${k}`);
          if (visited > MAX_NODES) break;
        }
      }
    } finally {
      activeStack.delete(node);
    }
  }

  walk(payload, 0, '$');
  return { ok: issues.length === 0, visited, issues };
}

/**
 * OWASP CSV formula-injection neutraliser (guards =, +, -, @, |, tab, CR, whitespace-prefixed & hostile non-primitives).
 */
export function neutralizeCsvCell(value) {
  let raw;
  if (value === null || value === undefined) {
    raw = '';
  } else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    raw = String(value);
  } else {
    try {
      raw = JSON.stringify(value) ?? '';
    } catch {
      raw = '[Object]';
    }
  }
  const safe = /^[\s\t\r\n]*[=+\-@|]|^[\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildLdfBudgetCsv() {
  const header = ['Code', 'Year', 'Timing', 'Deliverable', 'Days', 'Rate_GBP', 'Professional_Fee_GBP', 'Participant_Access_GBP', 'Total_GBP']
    .map(neutralizeCsvCell)
    .join(',');
  const rows = EVALUATION_MILESTONES.map((m) =>
    [m.code, `Year ${m.year}`, m.timing, m.deliverable, m.days, m.rateGbp, m.feeGbp, m.participantCostGbp, m.feeGbp + m.participantCostGbp]
      .map(neutralizeCsvCell)
      .join(',')
  );
  return [header, ...rows].join('\n');
}
