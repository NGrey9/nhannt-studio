// Active Kent & Medway — Place Universal Offer (PUO) MEL Framework Workbench Engine
// Zero-dependency pure ES module. Verbatim aligned to Invitation-to-Tender_PUO-Partner.pdf (Dec 2026 / Due 5 Feb 2027).
// All district/pathway figures are explicitly illustrative pre-consultation scoping calibrations pending D1/D2 co-design.

export const FOCUS_PLACES = Object.freeze({
  all_places: Object.freeze({
    id: 'all_places',
    name: 'All 4 Kent Focus Places (Portfolio View)',
    shortName: 'All 4 Places',
    contextNote: 'Cross-district portfolio alignment across Ashford, Dartford, Folkestone & Hythe, and Maidstone without removing local distinctiveness (ITT Sec. 1.1).',
    localEmphasis: 'Whole-family movement, SEND accessibility, teen retention & Health Alliance alignment',
    illustrativeScoping: Object.freeze({ awareness: 64, firstStep: 47, repeatReturn: 33, partnerCapability: 58 }),
    activeTestLearns: 12,
    smallCellRisk: 'Moderate (sub-ward intersections require n < 10 suppression)'
  }),
  ashford: Object.freeze({
    id: 'ashford',
    name: 'Ashford',
    shortName: 'Ashford',
    contextNote: 'Mixed urban-rural growth borough blending town-centre neighbourhoods and rural villages with transport & affordability access barriers.',
    localEmphasis: 'Rural transport friction, girls confidence & family-friendly low-cost sessions',
    illustrativeScoping: Object.freeze({ awareness: 62, firstStep: 45, repeatReturn: 31, partnerCapability: 56 }),
    activeTestLearns: 3,
    smallCellRisk: 'High in rural parish sub-groups (strict n < 10 cell suppression)'
  }),
  dartford: Object.freeze({
    id: 'dartford',
    name: 'Dartford',
    shortName: 'Dartford',
    contextNote: 'Fast-growing diverse North Kent urban corridor with high young-family density, commuter time poverty & varied community trust.',
    localEmphasis: 'Early-years/primary families, teen transition pathways & culturally trusted venues',
    illustrativeScoping: Object.freeze({ awareness: 68, firstStep: 51, repeatReturn: 36, partnerCapability: 61 }),
    activeTestLearns: 3,
    smallCellRisk: 'Moderate (protect intersectional SEND x ward cells under n < 10)'
  }),
  folkestone_hythe: Object.freeze({
    id: 'folkestone_hythe',
    name: 'Folkestone & Hythe',
    shortName: 'Folkestone & Hythe',
    contextNote: 'Coastal & Romney Marsh district combining pockets of deep coastal deprivation, seasonal work patterns & strong grassroots VCS energy.',
    localEmphasis: 'Socioeconomic disadvantage, SEND/neurodivergent families & safe coastal spaces',
    illustrativeScoping: Object.freeze({ awareness: 59, firstStep: 42, repeatReturn: 29, partnerCapability: 54 }),
    activeTestLearns: 3,
    smallCellRisk: 'High in coastal/Romney Marsh micro-communities (strict n < 10 suppression)'
  }),
  maidstone: Object.freeze({
    id: 'maidstone',
    name: 'Maidstone',
    shortName: 'Maidstone',
    contextNote: 'County town hub balancing central urban wards, surrounding villages, and strong Health Alliance & Children\'s Partnership anchor links.',
    localEmphasis: 'School-to-community transitions, parent/carer barriers & VCS shared stewardship',
    illustrativeScoping: Object.freeze({ awareness: 67, firstStep: 50, repeatReturn: 36, partnerCapability: 61 }),
    activeTestLearns: 3,
    smallCellRisk: 'Moderate (suppress small school-cohort & disability breakdowns under n < 10)'
  })
});

export const PRIORITY_POPULATIONS = Object.freeze([
  Object.freeze({
    id: 'all_pops',
    label: 'All 6 Priority Populations (Portfolio)',
    shortLabel: 'All 6 Groups',
    ittClause: 'ITT Sec. 6.1',
    barrierSummary: 'Overlapping structural, confidence, safety, cost & navigation barriers varying by district.',
    inclusiveMethod: 'Multi-modal voice: short audio/visual check-ins, trusted community connectors, Easy-Read cards & 3-item QR pulse.'
  }),
  Object.freeze({
    id: 'girls',
    label: 'Girls Facing Confidence, Safety & Representation Barriers',
    shortLabel: 'Girls (Confidence/Safety)',
    ittClause: 'ITT Sec. 6.1',
    barrierSummary: 'Judgement fear, lack of relatable female leaders, unsafe lighting/venues & kit barriers.',
    inclusiveMethod: 'Peer-led teen voice circles, anonymous visual confidence cards & non-formal social check-ins.'
  }),
  Object.freeze({
    id: 'send',
    label: 'SEND & Neurodivergent Children, Young People & Families',
    shortLabel: 'SEND & Neurodivergent',
    ittClause: 'ITT Sec. 6.1',
    barrierSummary: 'Sensory overload, rigid session rules, untrained workforce & carer exhaustion.',
    inclusiveMethod: 'Easy-Read visual prompts, parent-carer co-reflection logs & low-burden sensory check-in scales.'
  }),
  Object.freeze({
    id: 'socioeconomic',
    label: 'Children & Families Experiencing Socioeconomic Disadvantage',
    shortLabel: 'Socioeconomic Disadvantage',
    ittClause: 'ITT Sec. 6.1',
    barrierSummary: 'Session fees, transport costs, kit affordability & irregular shift-work schedules.',
    inclusiveMethod: 'Zero-literacy-barrier community connector conversations & repeat-return tracking without intrusive income forms.'
  }),
  Object.freeze({
    id: 'early_years',
    label: 'Early-Years & Primary-Age Children',
    shortLabel: 'Early-Years & Primary',
    ittClause: 'ITT Sec. 6.1',
    barrierSummary: 'Limited safe play spaces, cost of after-school clubs & fragmented school-community signposting.',
    inclusiveMethod: 'Playful sticker/emoji boards, parent-assented enjoyment stories & teacher/practitioner observation notes.'
  }),
  Object.freeze({
    id: 'teens_ya',
    label: 'Teenagers & Young Adults Facing Disengagement or Transition',
    shortLabel: 'Teens & Young Adults',
    ittClause: 'ITT Sec. 6.1',
    barrierSummary: 'Drop-off at secondary/college transition, competitive-sport alienation & mental health pressures.',
    inclusiveMethod: 'Youth-co-designed micro-polls (30-sec mobile), peer-researcher audio notes & retention tracking.'
  }),
  Object.freeze({
    id: 'parents_carers',
    label: 'Parents & Carers Facing Barriers to Family Participation',
    shortLabel: 'Parents & Carers',
    ittClause: 'ITT Sec. 6.1',
    barrierSummary: 'Childcare juggling, lack of whole-family affordable offers & low trust in formal leisure venues.',
    inclusiveMethod: 'Short family-hub check-ins, community-host reflections & practical transport/timing barrier logs.'
  })
]);

export const CMO_CONFIGURATIONS = Object.freeze([
  Object.freeze({
    id: 'CMO-1',
    priority: 'Design with communities, not for them',
    populationId: 'socioeconomic',
    tier: 'core',
    context: 'Neighbourhoods with low trust in statutory leisure services & high cost-of-living pressure.',
    mechanism: 'Co-designing session timing, venues & zero-fee access with trusted local VCS connectors shifts perceived ownership.',
    outcome: 'Higher first-time attendance from previously unreached families & stronger word-of-mouth referrals.',
    challengeCheck: 'Test contradictory case: where co-design creates volunteer fatigue without practical micro-grants or transport support.',
    decisionTrigger: 'Adapt if >35% of co-designed sessions drop after week 4 due to volunteer burnout.',
    confidence: 'Medium-High',
    nelpLink: 'NELP System Condition: Community Leadership & Power Sharing'
  }),
  Object.freeze({
    id: 'CMO-2',
    priority: 'Make participation practically possible',
    populationId: 'parents_carers',
    tier: 'core',
    context: 'Households balancing shift work, multiple siblings & limited rural/coastal bus routes.',
    mechanism: 'Removing hidden friction (free equipment, multi-age sibling care, local estate venues) lowers activation energy.',
    outcome: 'Sustained repeat attendance (3+ visits within 8 weeks) beyond one-off taster events.',
    challengeCheck: 'Test contradictory case: free offers that still fail repeat return when session timing clashes with school pick-up.',
    decisionTrigger: 'Stop/redesign venue slot if repeat-return rate sits below 30% across two consecutive cycles.',
    confidence: 'High',
    nelpLink: 'NELP Pathway Metric: Barrier Removal & Repeat Participation'
  }),
  Object.freeze({
    id: 'CMO-3',
    priority: 'Create safe, trusted & representative experiences',
    populationId: 'girls',
    tier: 'core',
    context: 'Adolescent girls and minoritised youth experiencing judgement or safety anxiety in mixed gyms.',
    mechanism: 'Relatable local female/peer activators & non-competitive social formats build psychological safety and belonging.',
    outcome: 'Improved self-reported enjoyment, comfort and willingness to bring a friend back.',
    challengeCheck: 'Test contradictory case: safe-space sessions that feel stigmatising or overly formal when framed as "targeted health".',
    decisionTrigger: 'Refine framing & peer recruitment if first-to-second session retention falls under 45%.',
    confidence: 'High',
    nelpLink: 'NELP Experience Indicator: Trust, Safety & Representation'
  }),
  Object.freeze({
    id: 'CMO-4',
    priority: 'Build whole-family & early-life movement',
    populationId: 'early_years',
    tier: 'optional',
    context: 'Early-years settings, Family Hubs & primary schools serving families with low daily active play.',
    mechanism: 'Embedding playful parent-and-child movement routines inside trusted Family Hubs normalises everyday activity.',
    outcome: 'Increased parent confidence to stay active together at home & stronger Everyday Active signposting.',
    challengeCheck: 'Test contradictory case: high parent enjoyment during hub drop-in that does not transfer to home routines.',
    decisionTrigger: 'Pair hub sessions with low-cost take-home play prompts if home-transfer scores plateau.',
    confidence: 'Medium',
    nelpLink: 'Uniting the Movement: Positive Experiences for Children & Young People'
  }),
  Object.freeze({
    id: 'CMO-5',
    priority: 'Strengthen pathways & local system capacity',
    populationId: 'send',
    tier: 'core',
    context: 'SEND & neurodivergent families navigating fragmented school, health and community sport offers.',
    mechanism: 'Upskilling local coaches in sensory-aware inclusion + warm handovers via Family Hubs/SENCOs builds practitioner confidence.',
    outcome: 'More inclusive local sessions retained beyond grant funding & clearer family navigation routes.',
    challengeCheck: 'Test contradictory case: one-off coach workshops failing to change delivery without peer-shadowing follow-up.',
    decisionTrigger: 'Shift training budget to on-the-floor peer mentoring if inclusive session retention lags.',
    confidence: 'Medium-High',
    nelpLink: 'NELP System Change: Workforce Capability & Warm Navigation'
  }),
  Object.freeze({
    id: 'CMO-6',
    priority: 'Test for sustained behaviour & system change',
    populationId: 'teens_ya',
    tier: 'optional',
    context: 'Multi-agency Health Alliances & Children\'s Partnership Groups seeking joint commissioning evidence.',
    mechanism: 'Quarterly sense-making huddles comparing cross-place CMO evidence turn insight into shared funding decisions.',
    outcome: 'Documented changes in local commissioning, asset sharing & joint stewardship across Kent partners.',
    challengeCheck: 'Test contradictory case: insight packs read politely at boards without shifting partner budgets or referral pathways.',
    decisionTrigger: 'Co-design 1-page decision briefs tied directly to Health Alliance commissioning calendars.',
    confidence: 'Medium',
    nelpLink: 'Sport England Place Universal Offer: Shared Stewardship & Policy Influence'
  })
]);

export const EVIDENCE_RESPONSIBILITY_MAP = Object.freeze([
  Object.freeze({
    id: 'E1',
    tier: 'Core Common',
    evidenceType: 'Lightweight Participation & Return Log',
    frequency: 'Monthly / per cohort',
    deliveryPartner: 'Log anonymised first vs. repeat visits (3+ return) using 4-field template.',
    evalPartner: 'Design low-burden common template & small-cell suppression rules.',
    activeKent: 'Collate across 4 places & align to Sport England / NELP reporting.',
    gdprGuard: 'Aggregated/pseudonymised IDs; n < 10 cells suppressed in public briefs.'
  }),
  Object.freeze({
    id: 'E2',
    tier: 'Core Common',
    evidenceType: 'Inclusive Experience & Voice Pulse',
    frequency: 'Termly / cohort end',
    deliveryPartner: 'Offer Easy-Read / visual / 30-sec QR or connector voice check-in.',
    evalPartner: 'Co-produce accessible non-written tools for CYP, SEND & families.',
    activeKent: 'Ensure accessibility standards & community feedback loop.',
    gdprGuard: 'Age-appropriate child assent + parental consent (<16); zero unnecessary PII.'
  }),
  Object.freeze({
    id: 'E3',
    tier: 'Core Common',
    evidenceType: 'Adaptation & Context Reflection Log',
    frequency: 'Bi-monthly (10 min)',
    deliveryPartner: 'Capture what changed, why, who did NOT attend & local barriers.',
    evalPartner: 'Facilitate CMO hypothesis testing & contradictory-evidence checks.',
    activeKent: 'Synthesise cross-place patterns across Ashford, Dartford, F&H, Maidstone.',
    gdprGuard: 'Role-level notes only; no identifiable resident stories without explicit consent.'
  }),
  Object.freeze({
    id: 'E4',
    tier: 'Place / T&L Optional',
    evidenceType: 'Test & Learn Deep-Dive / Most Significant Change',
    frequency: 'Selected high-learning T&Ls',
    deliveryPartner: 'Co-host brief community sense-making or photo/audio reflection.',
    evalPartner: 'Run proportionate qualitative synthesis & confidence grading.',
    activeKent: 'Select high-learning T&Ls proportionate to risk & maturity.',
    gdprGuard: 'Strict deductive-disclosure review before publishing small-ward vignettes.'
  }),
  Object.freeze({
    id: 'E5',
    tier: 'Core Common',
    evidenceType: 'System Partnership & Decision-Trace Log',
    frequency: 'Quarterly',
    deliveryPartner: 'Note joint referrals, shared venues & workforce confidence shifts.',
    evalPartner: 'Map Theory of Change reflections & Continue/Adapt/Stop triggers.',
    activeKent: 'Connect learning directly to Health Alliances, governance & commissioning.',
    gdprGuard: 'Organisational governance record; zero resident personal data.'
  })
]);

export const TEST_AND_LEARN_CANDIDATES = Object.freeze([
  Object.freeze({ id: 'TL1', title: 'Girls-Led After-School Social Movement Hub', place: 'Ashford', learningValue: 92, equityReach: 90, burdenScore: 28, maturity: 'Pilot Ready', tierRec: 'Core + Light Deep-Dive' }),
  Object.freeze({ id: 'TL2', title: 'Sensory-Friendly SEND Family Swim & Play Pathway', place: 'Folkestone & Hythe', learningValue: 95, equityReach: 96, burdenScore: 34, maturity: 'Co-Design', tierRec: 'Core + Accessible Story' }),
  Object.freeze({ id: 'TL3', title: 'Family Hub Early-Years Play Connectors', place: 'Dartford', learningValue: 86, equityReach: 88, burdenScore: 24, maturity: 'Active', tierRec: 'Core Common Only' }),
  Object.freeze({ id: 'TL4', title: 'Secondary-to-College Youth Activator Micro-Grants', place: 'Maidstone', learningValue: 88, equityReach: 84, burdenScore: 31, maturity: 'Pilot Ready', tierRec: 'Core + Retention Pulse' })
]);

export const WORKPLAN_DELIVERABLES = Object.freeze([
  Object.freeze({ id: 'D1', title: 'Mobilisation & Proportionate Consultation', weeks: 'Wks 1–3', days: 6, outputs: 'Inception sign-off, 4-place stakeholder map, proportionate workshops/interviews with Active Kent, place leads, delivery partners & community voices.' }),
  Object.freeze({ id: 'D2', title: 'Current-State MEL & Evidence Review', weeks: 'Wks 2–4', days: 4, outputs: 'Diagnostic of existing MEL materials, assets, duplication, readiness & workshop assumptions tested against local district insight.' }),
  Object.freeze({ id: 'D3', title: 'Co-Produced Portfolio MEL Framework & CMO Guide', weeks: 'Wks 4–7', days: 7, outputs: 'Refined MEL framework, Theory of Change line-of-sight, CMO interpretation guide, Sport England/NELP map & Test & Learn prioritisation matrix.' }),
  Object.freeze({ id: 'D4', title: 'Evidence & Responsibility Map + Practical Toolkit', weeks: 'Wks 6–8', days: 5, outputs: 'Common vs. optional evidence register, accessible Easy-Read/visual tools, UK GDPR & small-place disclosure protocol & MIT digital workbench.' }),
  Object.freeze({ id: 'D5', title: 'Implementation Recommendations & Capability Handover', weeks: 'Wks 8–9', days: 3, outputs: 'Actionable governance, learning-huddle & future evaluation roadmap (explicitly independent of any further commission) + partner coaching session.' })
]);

export const ACTIVE_KENT_PALETTE = Object.freeze([
  Object.freeze({ name: 'Active Kent Deep Navy', fg: '#0B3A5E', bg: '#FFFFFF', minRatio: 7.0, note: 'AAA Masthead & table headers' }),
  Object.freeze({ name: 'Active Kent ITT Blue', fg: '#12537E', bg: '#FFFFFF', minRatio: 7.0, note: 'AAA Section headings' }),
  Object.freeze({ name: 'Active Cerulean (Calibrated from #1C9AD6)', fg: '#006196', bg: '#FFFFFF', minRatio: 4.5, note: 'AA+ Interactive links & chart primary' }),
  Object.freeze({ name: 'Active Sky on Deep Navy', fg: '#7FD8FF', bg: '#0B3A5E', minRatio: 7.0, note: 'AAA Masthead highlights' }),
  Object.freeze({ name: 'Everyday Active Leaf (Calibrated from #6CC24A)', fg: '#2A6B1E', bg: '#FFFFFF', minRatio: 4.5, note: 'AA+ Positive capability & repeat return' }),
  Object.freeze({ name: 'Everyday Active Teal', fg: '#006B60', bg: '#FFFFFF', minRatio: 4.5, note: 'AA+ Community voice & NELP alignment' }),
  Object.freeze({ name: 'Kent Ochre (Calibrated from #E08A1E)', fg: '#964B00', bg: '#FFFFFF', minRatio: 4.5, note: 'AA+ Small-cell & proportionality cautions' }),
  Object.freeze({ name: 'Primary Ink on Ice Mist', fg: '#132330', bg: '#F2F7FB', minRatio: 7.0, note: 'AAA Body prose' }),
  Object.freeze({ name: 'Muted Slate on White', fg: '#435666', bg: '#FFFFFF', minRatio: 7.0, note: 'AAA Captions & labels' })
]);

export const PUO_BUDGET_CAP_GBP = 15000;
export const DEFAULT_DAY_RATE_GBP = 540;
export const DEFAULT_DAYS = 25;
export const SMALL_CELL_THRESHOLD = 10;
export const MAX_DEPTH = 16;
export const MAX_VISITED_NODES = 2000;

function srgbToLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function computeContrastRatio(fgHex, bgHex) {
  const parse = (hex) => {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new Error(`Invalid hex color: ${hex}`);
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16)
    ];
  };
  const lum = ([r, g, b]) => 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
  const l1 = lum(parse(fgHex));
  const l2 = lum(parse(bgHex));
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

export function evaluatePlacePortfolio(placeId = 'all_places', populationId = 'all_pops', tierFilter = 'all') {
  const safePlaceId = Object.hasOwn(FOCUS_PLACES, placeId) ? placeId : 'all_places';
  const place = FOCUS_PLACES[safePlaceId];
  const validPop = PRIORITY_POPULATIONS.some((p) => p.id === populationId) ? populationId : 'all_pops';
  const safeTier = tierFilter === 'core' || tierFilter === 'optional' ? tierFilter : 'all';

  const filteredCmos = CMO_CONFIGURATIONS.filter((c) => {
    const popMatch = validPop === 'all_pops' || c.populationId === validPop;
    const tierMatch = safeTier === 'all' || c.tier === safeTier;
    return popMatch && tierMatch;
  });

  const districtKeys = ['ashford', 'dartford', 'folkestone_hythe', 'maidstone'];
  const districts = districtKeys.map((k) => {
    const d = FOCUS_PLACES[k];
    const s = d.illustrativeScoping;
    const dropOffPct = Number((s.firstStep - s.repeatReturn).toFixed(1));
    const returnConversionPct = s.firstStep > 0 ? Number(((s.repeatReturn / s.firstStep) * 100).toFixed(1)) : 0;
    return {
      id: d.id,
      name: d.name,
      awareness: s.awareness,
      firstStep: s.firstStep,
      repeatReturn: s.repeatReturn,
      partnerCapability: s.partnerCapability,
      dropOffPct,
      returnConversionPct,
      selected: safePlaceId === 'all_places' || safePlaceId === d.id
    };
  });

  const meanReturnConversion = Number(
    (districts.reduce((acc, d) => acc + d.returnConversionPct, 0) / districts.length).toFixed(1)
  );

  return {
    place,
    population: PRIORITY_POPULATIONS.find((p) => p.id === validPop),
    tierFilter: safeTier,
    cmos: filteredCmos,
    districts,
    meanReturnConversion,
    attributionGuardNote: 'Illustrative pre-consultation pathway scoping only; avoids unsupported population-level attribution (ITT Sec. 3.1 & 6.1).'
  };
}

export function scoreTestAndLearn(item, learningWeightPct = 60) {
  const wL = Number.isFinite(Number(learningWeightPct)) ? Math.min(85, Math.max(25, Number(learningWeightPct))) : 60;
  const wE = 100 - wL;
  const lv = Number(item?.learningValue) || 0;
  const eq = Number(item?.equityReach) || 0;
  const burden = Number(item?.burdenScore) || 0;
  const composite = Number((((lv * wL + eq * wE) / 100) - burden * 0.25).toFixed(1));
  const proportionalityBand = composite >= 78 ? 'Priority Deep-Dive + Core' : composite >= 70 ? 'Core + Light Reflection' : 'Core Common Only';
  return { composite, proportionalityBand, learningWeightPct: wL };
}

export function calculatePuoBudget(dayRateGbp = DEFAULT_DAY_RATE_GBP, days = DEFAULT_DAYS) {
  const safeRate = Number.isFinite(Number(dayRateGbp)) ? Math.min(600, Math.max(400, Math.round(Number(dayRateGbp)))) : DEFAULT_DAY_RATE_GBP;
  const safeDays = Number.isFinite(Number(days)) ? Math.min(30, Math.max(18, Math.round(Number(days)))) : DEFAULT_DAYS;
  let fee = safeRate * safeDays;
  const capped = fee > PUO_BUDGET_CAP_GBP;
  if (capped) fee = PUO_BUDGET_CAP_GBP;
  const headroomGbp = PUO_BUDGET_CAP_GBP - fee;
  const headroomPct = Number(((headroomGbp / PUO_BUDGET_CAP_GBP) * 100).toFixed(1));
  // Compare against UK VAT-registered agency at same £15,000 VAT-inc. ceiling (£12,500 ex-VAT + £2,500 VAT)
  const ukVatAgencyNetCeiling = Number((PUO_BUDGET_CAP_GBP / 1.2).toFixed(2));
  const vatCapacityBonusGbp = Number((fee - Math.min(fee, ukVatAgencyNetCeiling)).toFixed(2));
  return {
    dayRateGbp: safeRate,
    days: safeDays,
    totalQuotedGbp: fee,
    vatGbp: 0,
    expensesGbp: 0,
    capGbp: PUO_BUDGET_CAP_GBP,
    withinCap: fee <= PUO_BUDGET_CAP_GBP,
    capped,
    headroomGbp,
    headroomPct,
    ukVatAgencyNetCeiling,
    vatCapacityBonusGbp,
    phase2Priced: false
  };
}

export function sanitizeCsvCell(value) {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^\s*[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function validatePuoEvidencePath(inputPath) {
  if (typeof inputPath !== 'string') return { valid: false, code: 'REJECTED_NON_STRING' };
  // Pre-trim control-character check (catches trailing \n / \r / \x00 / \t)
  if (/[\x00-\x1f\x7f]/.test(inputPath)) return { valid: false, code: 'REJECTED_CONTROL_CHARS' };
  const trimmed = inputPath.trim();
  if (!trimmed || trimmed.length > 180) return { valid: false, code: 'REJECTED_LENGTH' };
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) || trimmed.startsWith('//') || trimmed.startsWith('\\')) {
    return { valid: false, code: 'REJECTED_SCHEME_OR_ABSOLUTE' };
  }
  if (/%(?:2f|5c)/i.test(trimmed)) return { valid: false, code: 'REJECTED_ENCODED_SEPARATOR' };
  // Pass-1 decode + double-encoding guard
  let decoded;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return { valid: false, code: 'REJECTED_MALFORMED_ENCODING' };
  }
  if (/%[0-9a-fA-F]{2}/.test(decoded)) return { valid: false, code: 'REJECTED_DOUBLE_ENCODING' };
  if (/[\x00-\x1f\x7f\\]/.test(decoded)) return { valid: false, code: 'REJECTED_CONTROL_OR_BACKSLASH' };
  const normalized = decoded.replace(/\/+/g, '/');
  const segments = normalized.split('/');
  if (segments.some((s) => s === '' || s === '.' || s === '..')) return { valid: false, code: 'REJECTED_TRAVERSAL' };
  if (segments[0] !== 'kent_puo_mel') return { valid: false, code: 'REJECTED_OUTSIDE_SANDBOX' };
  if (!/^[a-z0-9_.-]+\.(csv|json)$/i.test(segments[segments.length - 1])) return { valid: false, code: 'REJECTED_EXTENSION' };
  return { valid: true, code: 'OK', normalized };
}

const DIRECT_PII_KEY_RE = /^(?:full_?name|child_?name|parent_?name|email|phone|mobile|postcode|home_?address|nhs_?number|dob|date_?of_?birth|school_?id|upn)$/i;
const EMAIL_VAL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const UK_POSTCODE_RE = /\b(?:[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2})\b/i;
const UK_NHS_RE = /\b\d{3}[\s-]?\d{3}[\s-]?\d{4}\b/;
const VALID_DISTRICT_IDS = new Set(['ashford', 'dartford', 'folkestone_hythe', 'maidstone']);

export function validatePuoPortfolioPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, errors: ['INVALID_ROOT_OBJECT'], suppressedCells: 0, visitedNodes: 0 };
  }
  if (payload.schema_version !== 'kent-puo-mel-v1') errors.push('INVALID_SCHEMA_VERSION');
  if (payload.under16_parental_consent_and_child_assent !== true) errors.push('MISSING_CHILD_ASSENT_AND_CONSENT_ATTESTATION');
  if (payload.safeguarding_escalation_verified !== true) errors.push('MISSING_SAFEGUARDING_ESCALATION_FLAG');
  if (!Array.isArray(payload.records) || payload.records.length === 0) errors.push('MISSING_RECORDS_ARRAY');

  let suppressedCells = 0;
  if (Array.isArray(payload.records)) {
    for (let i = 0; i < payload.records.length; i++) {
      const rec = payload.records[i];
      if (!rec || typeof rec !== 'object' || Array.isArray(rec)) {
        errors.push(`RECORD_${i}_INVALID`);
        continue;
      }
      if (!VALID_DISTRICT_IDS.has(rec.district_id)) errors.push(`RECORD_${i}_INVALID_DISTRICT`);
      const n = Number(rec.cell_count);
      if (!Number.isInteger(n) || n < 0) {
        errors.push(`RECORD_${i}_INVALID_CELL_COUNT`);
      } else if (n > 0 && n < SMALL_CELL_THRESHOLD) {
        suppressedCells += 1;
        if (rec.small_cell_suppressed !== true) {
          errors.push(`RECORD_${i}_DEDUCTIVE_DISCLOSURE_RISK_N_LT_${SMALL_CELL_THRESHOLD}`);
        }
      }
    }
  }

  // Bounded-visit active-stack DAG-safe cycle + depth (>16) + recursive child/family PII scan (#558 standard)
  const activeStack = new WeakSet();
  let visitedNodes = 0;
  let limitHit = false;

  function scan(node, depth, keyPath) {
    if (limitHit) return;
    if (depth > MAX_DEPTH) {
      errors.push(`DEPTH_LIMIT_EXCEEDED:${keyPath}`);
      return;
    }
    if (typeof node === 'string') {
      if (EMAIL_VAL_RE.test(node)) errors.push(`PII_EMAIL_DETECTED:${keyPath}`);
      if (UK_POSTCODE_RE.test(node)) errors.push(`PII_UK_POSTCODE_DETECTED:${keyPath}`);
      if (UK_NHS_RE.test(node)) errors.push(`PII_NHS_OR_PHONE_DETECTED:${keyPath}`);
      return;
    }
    if (!node || typeof node !== 'object') return;
    if (activeStack.has(node)) {
      errors.push(`CIRCULAR_REFERENCE_DETECTED:${keyPath}`);
      return;
    }
    visitedNodes += 1;
    if (visitedNodes > MAX_VISITED_NODES) {
      limitHit = true;
      errors.push(`NODE_VISIT_LIMIT_EXCEEDED:${MAX_VISITED_NODES}`);
      return;
    }
    activeStack.add(node);
    try {
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) {
          if (limitHit) break;
          scan(node[i], depth + 1, `${keyPath}[${i}]`);
        }
      } else {
        for (const k of Object.keys(node)) {
          if (limitHit) break;
          if (DIRECT_PII_KEY_RE.test(k)) {
            errors.push(`PII_KEY_DETECTED:${keyPath}.${k}`);
          }
          scan(node[k], depth + 1, `${keyPath}.${k}`);
        }
      }
    } finally {
      activeStack.delete(node);
    }
  }

  scan(payload, 0, 'root');
  return { valid: errors.length === 0, errors, suppressedCells, visitedNodes };
}
