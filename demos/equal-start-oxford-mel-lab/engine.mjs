// Equal Start Oxford (ESO) — Deterministic MEL, Midwife Workload, Commissioning & UK GDPR Art. 9 Engine
// Pre-build open-source (MIT) evaluation & MEL workbench by NhanNT Studio (zero external dependencies)

export const ESO_PALETTE = Object.freeze({
  bgCanvas: '#FAF8F3',
  bgCard: '#FFFFFF',
  bgTint: '#F1ECE1',
  inkPrimary: '#1A211E',
  inkMuted: '#46514C',
  accentForest: '#174534',
  accentNhs: '#0E4178',
  accentClay: '#8C2D19',
  borderSubtle: '#D6CEBE',
});

export const ESO_STRANDS = Object.freeze([
  { id: 'S1', code: '2.1', name: 'Accessible Antenatal Education', lead: 'OUH EDI Midwives + Interpreters', domain: 'Maternity', description: 'Culturally responsive antenatal classes with language support building rights literacy and informed choice.' },
  { id: 'S2', code: '2.2', name: 'Community Maternity Advocates', lead: 'Bilingual Advocates (OX4)', domain: 'Social Advocacy', description: 'Midwife-to-advocate 1:1 referral pathway for housing, food/financial hardship, immigration status & domestic abuse.' },
  { id: 'S3', code: '2.3', name: 'Postnatal Drop-Ins', lead: 'Flo\'s & Cowley Centre Groups', domain: 'Postnatal', description: 'Welcoming peer spaces (incl. weekly East Timorese mothers group) reducing isolation beyond clinical discharge.' },
  { id: 'S4', code: '2.4', name: 'Practising English for Health', lead: 'Community Health Facilitators', domain: 'Health Literacy', description: 'Supportive health-context English sessions building confidence to ask questions and express needs to clinicians.' },
  { id: 'S5', code: '2.5', name: 'Peer Support & Community Capacity', lead: 'Maternity Champions & Home-Start', domain: 'Capacity', description: 'Paediatric first aid, informative health drop-ins, and ESO Maternity Champions volunteering pathways.' },
  { id: 'S6', code: '2.6', name: 'Healthcare System Change', lead: 'Community Interpreters & Skills for Change', domain: 'System Change', description: 'Community interpreting pool for OUH/NHS and participatory Skills for Change co-production training.' },
  { id: 'S7', code: '2.7', name: 'Early Years (Stay & Play / Nature Explorers)', lead: 'Flo\'s Families Coordinator', domain: 'First 1,001 Days', description: 'Safe indoor play for overcrowded housing and weekly outdoor Nature Explorers building parent-child bonds & nursery readiness.' },
]);

// All 24 verbatim ITT Sec. 5.2 A-D indicators with ILLUSTRATIVE pre-build cohort placeholders (strictly labelled synthetic until Phase 1 audit)
export const ESO_INDICATORS = Object.freeze([
  // Level A: Individual & family impact (6 indicators)
  { id: 'A1', level: 'A', levelLabel: 'Individual & Family', strand: 'S1', indicator: 'Improved knowledge and understanding of maternity health and rights', tool: 'Then-Now 3-item pictorial card (EN/Tetum/Urdu/Arabic)', illustrativeK: 76, illustrativeN: 92, cadence: 'Pre/Post Course' },
  { id: 'A2', level: 'A', levelLabel: 'Individual & Family', strand: 'S4', indicator: 'Increased confidence to communicate with and engage with healthcare professionals', tool: 'Brief confidence check + midwife observation', illustrativeK: 68, illustrativeN: 84, cadence: 'Termly' },
  { id: 'A3', level: 'A', levelLabel: 'Individual & Family', strand: 'S2', indicator: 'Improved access to practical and social support (housing, food, immigration, safety)', tool: '1-min Advocate referral & resolution log', illustrativeK: 104, illustrativeN: 118, cadence: 'Monthly' },
  { id: 'A4', level: 'A', levelLabel: 'Individual & Family', strand: 'S3', indicator: 'Reduced isolation and increased social connection', tool: 'Postnatal drop-in repeat attendance + peer pulse', illustrativeK: 71, illustrativeN: 86, cadence: 'Quarterly' },
  { id: 'A5', level: 'A', levelLabel: 'Individual & Family', strand: 'S1', indicator: 'Increased confidence and capacity to make informed decisions', tool: 'Antenatal birth-plan & informed-choice check', illustrativeK: 73, illustrativeN: 92, cadence: 'Post-Course' },
  { id: 'A6', level: 'A', levelLabel: 'Individual & Family', strand: 'S2', indicator: 'Improved experiences of maternity care and postnatal support', tool: 'Multilingual voice-note / OMNVP feedback loop', illustrativeK: 62, illustrativeN: 76, cadence: 'Postnatal 6-8w' },
  // Level B: Early years & child development impact (7 indicators)
  { id: 'B1', level: 'B', levelLabel: 'Early Years (1,001 Days)', strand: 'S7', indicator: 'Increased opportunities for children to access safe, stimulating and developmentally appropriate play', tool: 'Stay & Play attendance register (housing flag)', illustrativeK: 82, illustrativeN: 94, cadence: 'Weekly' },
  { id: 'B2', level: 'B', levelLabel: 'Early Years (1,001 Days)', strand: 'S7', indicator: 'Improved parental understanding of the importance of play and early childhood development', tool: '2-question parent reflection card', illustrativeK: 57, illustrativeN: 70, cadence: 'Termly' },
  { id: 'B3', level: 'B', levelLabel: 'Early Years (1,001 Days)', strand: 'S7', indicator: 'Increased parental confidence in supporting children\'s developmental milestones', tool: 'ASQ-aligned milestone confidence check', illustrativeK: 54, illustrativeN: 70, cadence: 'Termly' },
  { id: 'B4', level: 'B', levelLabel: 'Early Years (1,001 Days)', strand: 'S7', indicator: 'Stronger parent-child relationships through positive shared experiences', tool: 'Facilitator structured observation + parent voice', illustrativeK: 61, illustrativeN: 72, cadence: 'Termly' },
  { id: 'B5', level: 'B', levelLabel: 'Early Years (1,001 Days)', strand: 'S7', indicator: 'Improved opportunities for social interaction, exploration and connection with the natural environment', tool: 'Nature Explorers weekly log', illustrativeK: 49, illustrativeN: 60, cadence: 'Weekly' },
  { id: 'B6', level: 'B', levelLabel: 'Early Years (1,001 Days)', strand: 'S7', indicator: 'Reduced isolation and increased social connections between families', tool: 'Family peer-connection check (First Friday / Stay & Play)', illustrativeK: 63, illustrativeN: 74, cadence: 'Quarterly' },
  { id: 'B7', level: 'B', levelLabel: 'Early Years (1,001 Days)', strand: 'S7', indicator: 'Improved parental understanding of children\'s development and preparation for nursery transition', tool: 'Nursery-transition readiness & uptake tracker', illustrativeK: 34, illustrativeN: 44, cadence: 'Semi-Annual' },
  // Level C: Community impact (5 indicators)
  { id: 'C1', level: 'C', levelLabel: 'Community Impact', strand: 'S5', indicator: 'Stronger peer support networks across OX4 communities', tool: 'Peer-to-peer referrals & informal network map', illustrativeK: 46, illustrativeN: 56, cadence: 'Quarterly' },
  { id: 'C2', level: 'C', levelLabel: 'Community Impact', strand: 'S5', indicator: 'Increased community knowledge, skills and resilience (Paediatric First Aid, Home-Start)', tool: 'Training completion & certificate log', illustrativeK: 38, illustrativeN: 44, cadence: 'Per Cohort' },
  { id: 'C3', level: 'C', levelLabel: 'Community Impact', strand: 'S5', indicator: 'Greater community participation in health improvement', tool: 'Maternity Champions active volunteer log', illustrativeK: 21, illustrativeN: 26, cadence: 'Quarterly' },
  { id: 'C4', level: 'C', levelLabel: 'Community Impact', strand: 'S6', indicator: 'Increased capacity for community members to influence services (Skills for Change)', tool: 'Co-production attendance & decision-influence log', illustrativeK: 16, illustrativeN: 20, cadence: 'Semi-Annual' },
  { id: 'C5', level: 'C', levelLabel: 'Community Impact', strand: 'S6', indicator: 'Improved connections between communities and statutory services (OUH, Council, Family Hubs)', tool: 'Two-way statutory referral & joint-clinic tracker', illustrativeK: 7, illustrativeN: 8, cadence: 'Quarterly' },
  // Level D: Health system impact (6 indicators)
  { id: 'D1', level: 'D', levelLabel: 'Health System (OUH / ICB)', strand: 'S6', indicator: 'Improved communication between women and maternity professionals (Community Interpreting pool)', tool: 'Interpreted session log & clinician pulse', illustrativeK: 29, illustrativeN: 34, cadence: 'Quarterly' },
  { id: 'D2', level: 'D', levelLabel: 'Health System (OUH / ICB)', strand: 'S1', indicator: 'Improved accessibility and engagement with maternity services (timely booking & attendance)', tool: 'OUH aggregate cohort booking/DNA benchmark', illustrativeK: 88, illustrativeN: 104, cadence: 'Quarterly' },
  { id: 'D3', level: 'D', levelLabel: 'Health System (OUH / ICB)', strand: 'S2', indicator: 'Stronger links between clinical and community-based support (co-located Flo\'s clinic)', tool: 'Warm-handover referral completion rate', illustrativeK: 96, illustrativeN: 112, cadence: 'Monthly' },
  { id: 'D4', level: 'D', levelLabel: 'Health System (OUH / ICB)', strand: 'S6', indicator: 'Increased awareness of social factors affecting maternal and child health among NHS staff', tool: 'Midwife & obstetrician short survey (n>=10)', illustrativeK: 24, illustrativeN: 28, cadence: 'Semi-Annual' },
  { id: 'D5', level: 'D', levelLabel: 'Health System (OUH / ICB)', strand: 'S6', indicator: 'Improved responsiveness to the needs and experiences of minoritised communities', tool: 'OMNVP / OUH EDI service-change audit log', illustrativeK: 14, illustrativeN: 16, cadence: 'Semi-Annual' },
  { id: 'D6', level: 'D', levelLabel: 'Health System (OUH / ICB)', strand: 'S2', indicator: 'Evidence of community midwife workload relief and wider system value', tool: 'Midwife time-diary & social-casework diversion log', illustrativeK: 22, illustrativeN: 26, cadence: 'Quarterly' },
]);

export const COMMISSIONING_PRIORITIES = Object.freeze([
  { id: 'P1', priority: 'Maternity & perinatal health inequalities', policyAnchor: 'NHS Core20PLUS5 & Three-Year Delivery Plan for Maternity & Neonatal Services', buyers: 'NHS BOB ICB, LMNS, OUH Trust', esoEvidence: 'Accessible EDI antenatal classes, Tetum/multilingual community interpreting & OMNVP co-production.' },
  { id: 'P2', priority: 'Prevention & early intervention', policyAnchor: 'NHS 10-Year Health Plan (Hospital to Community / Sickness to Prevention)', buyers: 'NHS BOB ICB, Oxfordshire Public Health', esoEvidence: 'Early social advocacy preventing crisis escalation, unplanned attendance and missed antenatal care.' },
  { id: 'P3', priority: 'The first 1,001 days & early childhood development', policyAnchor: 'DHSC Best Start for Life & Best Start in Life Guidance', buyers: 'Oxfordshire County Council, BBC Children in Need', esoEvidence: 'Continuous pregnancy-to-age-2 bridge: antenatal -> postnatal drop-ins -> Stay & Play -> Nature Explorers.' },
  { id: 'P4', priority: 'Family hubs & integrated family support', policyAnchor: 'DfE / DHSC Family Hubs & Start for Life Programme', buyers: 'Oxfordshire County Council Children\'s Services', esoEvidence: 'Co-located community hub model (Flo\'s) integrating midwives, caseworkers, English classes & early years.' },
  { id: 'P5', priority: 'School readiness & child development', policyAnchor: 'EYFS Prime Areas & Oxfordshire Early Years Strategy', buyers: 'Local Authority Early Years, Charitable Trusts', esoEvidence: 'Safe play access for families in overcrowded housing, milestone confidence & nursery-transition preparation.' },
  { id: 'P6', priority: 'Health inequalities & wider determinants of health', policyAnchor: 'Marmot Review Principles & Oxfordshire Health & Wellbeing Strategy', buyers: 'Oxfordshire HWB, Oxford City Council, BOB ICB', esoEvidence: 'Direct 1:1 advocacy on housing, homelessness, food poverty, immigration insecurity & domestic abuse.' },
  { id: 'P7', priority: 'Community-based approaches to population health', policyAnchor: 'NHS Integrated Neighbourhood Teams & VCSE Health Alliance', buyers: 'BOB ICB VCSE Alliance, Integrated Care Partnership', esoEvidence: 'Peer-led Maternity Champions, Home-Start links & Skills for Change shifting power to OX4 residents.' },
]);

export const OXFORDSHIRE_SITES = Object.freeze([
  { id: 'ox4', name: 'OX4 Oxford (Flo\'s — Cowley / Blackbird Leys / Rose Hill)', status: 'Live Flagship Hub (Year 3)', scores: { hub: 5, midwifeLink: 5, advocates: 5, coproduction: 5, funding: 3 }, familiesYr: 140, annualEnvelopeGbp: 185000, note: 'Co-located Flo\'s hub, OUH EDI midwives & Tetum/multilingual team established; priority is multi-year BOB ICB / Council commissioning.' },
  { id: 'banbury', name: 'Banbury (Cherwell — Ruscote, Grimsbury & Neithrop)', status: 'Tier-1 Replication Candidate', scores: { hub: 4, midwifeLink: 4, advocates: 3, coproduction: 3, funding: 2 }, familiesYr: 110, annualEnvelopeGbp: 162000, note: 'High Core20PLUS5 deprivation & Horton General Hospital maternity link; requires local VCSE anchor & bilingual advocate recruitment.' },
  { id: 'abingdon', name: 'Abingdon & Didcot (South Oxfordshire & Vale)', status: 'Tier-2 Spoke Candidate', scores: { hub: 3, midwifeLink: 4, advocates: 2, coproduction: 3, funding: 2 }, familiesYr: 85, annualEnvelopeGbp: 128000, note: 'Hub-and-spoke outreach from OX4 using shared EDI antenatal curriculum, mobile interpreter pool & Family Hub rooms.' },
  { id: 'witney', name: 'Witney & Carterton (West Oxfordshire)', status: 'Tier-3 Targeted Outreach', scores: { hub: 2, midwifeLink: 3, advocates: 2, coproduction: 2, funding: 2 }, familiesYr: 65, annualEnvelopeGbp: 108000, note: 'Rural/dispersed families & RAF/migrant households; best served via flexible community-advocate clinics & digital-assisted interpreting.' },
]);

export const SMALL_CELL_THRESHOLD = 10;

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

// Wilson Score 95% CI with UK GDPR Art. 9 small-cell suppression (n < 10)
export function wilsonInterval(k, n, z = 1.959964) {
  const kNum = Number(k);
  const nNum = Number(n);
  if (!Number.isFinite(kNum) || !Number.isFinite(nNum) || nNum <= 0 || kNum < 0 || kNum > nNum) {
    return { valid: false, suppressed: true, rate: null, low: null, high: null, display: 'Invalid' };
  }
  if (nNum < SMALL_CELL_THRESHOLD) {
    return {
      valid: true,
      suppressed: true,
      n: nNum,
      k: null,
      rate: null,
      low: null,
      high: null,
      display: `Suppressed (n=${nNum} < ${SMALL_CELL_THRESHOLD}, UK GDPR Art. 9)`,
    };
  }
  const p = kNum / nNum;
  const z2 = z * z;
  const denom = 1 + z2 / nNum;
  const centre = (p + z2 / (2 * nNum)) / denom;
  const half = (z * Math.sqrt((p * (1 - p) + z2 / (4 * nNum)) / nNum)) / denom;
  const low = Math.max(0, centre - half);
  const high = Math.min(1, centre + half);
  return {
    valid: true,
    suppressed: false,
    n: nNum,
    k: kNum,
    rate: Number((p * 100).toFixed(1)),
    low: Number((low * 100).toFixed(1)),
    high: Number((high * 100).toFixed(1)),
    display: `${(p * 100).toFixed(1)}% (95% CI ${(low * 100).toFixed(1)}%–${(high * 100).toFixed(1)}%, n=${nNum})`,
  };
}

// Conservative NHS BOB ICB / OUH Midwife Workload & Commissioning Value Model
// Strictly separates Tier 1 (Non-Cashable Redeployable Midwife Capacity) vs Tier 2 (Avoided DNA/Interpreter Re-Booking) vs Tier 3 (Unmonetised Equity)
export function modelMidwifeWorkloadAndValue({
  familiesPerYear = 120,
  socialMinsDivertedPerFamily = 150, // e.g., ~38 min across 4 antenatal/postnatal contacts
  avoidedDnaPerFamily = 1.4,
  optimismBiasPct = 25,
  midwifeHourlyCostGbp = 58, // Indicative NHS Band 6/7 PSSRU on-costed hourly reference (verify w/ OUH Finance in Phase 1)
  dnaRebookingUnitGbp = 115, // Indicative community antenatal appointment + interpreter re-booking reference
  annualEsoCostGbp = 185000,
} = {}) {
  const f = Math.max(10, Math.min(2000, Number(familiesPerYear) || 120));
  const mins = Math.max(0, Math.min(600, Number(socialMinsDivertedPerFamily) || 0));
  const dna = Math.max(0, Math.min(10, Number(avoidedDnaPerFamily) || 0));
  const bias = Math.max(0, Math.min(75, Number(optimismBiasPct) || 0)) / 100;
  const retention = 1 - bias;

  const grossMidwifeHours = (f * mins) / 60;
  const conservativeMidwifeHours = Number((grossMidwifeHours * retention).toFixed(1));
  const midwifeFteEquivalent = Number((conservativeMidwifeHours / 1575).toFixed(2)); // 1 WTE NHS clinical year ~1,575 direct hrs
  const tier1NonCashableGbp = Math.round(conservativeMidwifeHours * midwifeHourlyCostGbp);

  const conservativeDnaAvoided = Number((f * dna * retention).toFixed(1));
  const tier2AvoidedRebookingGbp = Math.round(conservativeDnaAvoided * dnaRebookingUnitGbp);

  const totalConservativeSystemValueGbp = tier1NonCashableGbp + tier2AvoidedRebookingGbp;
  const conservativeValueRatio = annualEsoCostGbp > 0
    ? Number((totalConservativeSystemValueGbp / annualEsoCostGbp).toFixed(2))
    : 0;

  return {
    familiesPerYear: f,
    optimismBiasPct: Math.round(bias * 100),
    grossMidwifeHours: Number(grossMidwifeHours.toFixed(1)),
    conservativeMidwifeHours,
    midwifeFteEquivalent,
    tier1NonCashableGbp,
    tier1Label: 'Non-cashable clinical capacity released (redeployable midwife hours, not cashable NHS budget reduction)',
    conservativeDnaAvoided,
    tier2AvoidedRebookingGbp,
    tier2Label: 'Avoided DNA & interpreter re-booking operational friction (verify local tariff with OUH Finance)',
    totalConservativeSystemValueGbp,
    annualEsoCostGbp,
    conservativeValueRatio,
    tier3Unmonetised: [
      'Improved maternal trust, safety & earlier clinical escalation for Black, Brown & migrant women',
      'Reduced domestic-abuse, housing-crisis & food-insecurity escalation outside NHS budgets',
      'First 1,001 Days attachment, safe play & nursery readiness for OX4 children (unmonetised per HM Treasury prudence)',
    ],
  };
}

// Replication Readiness Score for Oxfordshire Expansion
export function scoreReplicationSite(site) {
  const s = site.scores;
  const raw = s.hub + s.midwifeLink + s.advocates + s.coproduction + s.funding;
  const pct = Math.round((raw / 25) * 100);
  const costPerFamily = Math.round(site.annualEnvelopeGbp / Math.max(1, site.familiesYr));
  let band = 'Foundation Stage';
  if (pct >= 84) band = 'Commissioning-Ready Flagship';
  else if (pct >= 64) band = 'Tier-1 Replication Ready';
  else if (pct >= 52) band = 'Hub-and-Spoke Viable';
  return { ...site, rawScore: raw, readinessPct: pct, costPerFamily, band };
}

// 3-Layer Separate Consent & Fail-Closed Withdrawal Check (ITT Sec. 6 Ethical Practice)
export function evaluateConsentRecord({
  serviceSupport = true,
  pseudonymisedMel = false,
  livedExperienceStory = false,
  withdrawn = false,
  preferredLanguage = 'English',
} = {}) {
  if (withdrawn) {
    return {
      allowServiceDelivery: true, // Service access NEVER conditioned on research consent!
      allowMelAggregation: false,
      allowStoryPublication: false,
      status: 'WITHDRAWN_FAIL_CLOSED',
      notice: 'Research/MEL consent withdrawn: record excluded from all analytics & quotes while full ESO support continues uninterrupted.',
      preferredLanguage: String(preferredLanguage || 'English'),
    };
  }
  return {
    allowServiceDelivery: Boolean(serviceSupport),
    allowMelAggregation: Boolean(pseudonymisedMel),
    allowStoryPublication: Boolean(pseudonymisedMel && livedExperienceStory),
    status: pseudonymisedMel ? 'CONSENTED_PSEUDONYMISED' : 'SERVICE_ONLY_EXCLUDED_FROM_MEL',
    notice: pseudonymisedMel
      ? 'Pseudonymised MEL token active; no direct identifiers stored in analytics table.'
      : 'Service-only mode: mother receives full ESO support with zero evaluation tracking.',
    preferredLanguage: String(preferredLanguage || 'English'),
  };
}

// UK GDPR Art. 9 Special-Category PII Scrubber (NHS numbers, UK postcodes, phones, emails, HO/BRP refs, refuge flags)
export function scrubSpecialCategoryPii(text) {
  let out = String(text ?? '');
  const counts = { nhsNumbers: 0, ukPostcodes: 0, ukPhones: 0, emails: 0, immigrationRefs: 0, safeHouseTerms: 0 };

  out = out.replace(/\b\d{3}[\s-]?\d{3}[\s-]?\d{4}\b/g, () => { counts.nhsNumbers++; return '[REDACTED_NHS_NO]'; });
  out = out.replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi, () => { counts.ukPostcodes++; return '[REDACTED_POSTCODE]'; });
  out = out.replace(/(?:\+44\s?7\d{3}|\b07\d{3})[\s-]?\d{3}[\s-]?\d{3}\b/g, () => { counts.ukPhones++; return '[REDACTED_PHONE]'; });
  out = out.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, () => { counts.emails++; return '[REDACTED_EMAIL]'; });
  out = out.replace(/\b(?:BRP|UAN|HO|GWF)[\s:-]?[A-Z0-9]{6,16}\b/gi, () => { counts.immigrationRefs++; return '[REDACTED_IMMIGRATION_REF]'; });
  out = out.replace(/\b(?:refuge|safe[\s-]?house|marac\s+id\s*\d+)\b/gi, () => { counts.safeHouseTerms++; return '[REDACTED_SAFEGUARDING_LOC]'; });

  const totalRedactions = Object.values(counts).reduce((a, b) => a + b, 0);
  return { scrubbed: out, counts, totalRedactions };
}

// OWASP CSV Formula-Injection Neutralisation (CWE-1236)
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

export function exportIndicatorsToCsv(indicators = ESO_INDICATORS) {
  const header = ['ID', 'Level', 'Strand', 'Indicator', 'Illustrative_Rate_Or_GDPR_Guard', 'Collection_Tool', 'Cadence'];
  const rows = [header.map(escapeCsvCell).join(',')];
  for (const ind of indicators) {
    const w = wilsonInterval(ind.illustrativeK, ind.illustrativeN);
    rows.push([
      ind.id,
      `${ind.level}: ${ind.levelLabel}`,
      ind.strand,
      ind.indicator,
      w.display,
      ind.tool,
      ind.cadence,
    ].map(escapeCsvCell).join(','));
  }
  return rows.join('\n');
}

// Path-Traversal Guard for Export Filenames & Resource Slugs
export function sanitizeExportPath(rawPath) {
  const input = String(rawPath ?? '').trim();
  if (!input) return { ok: false, reason: 'Empty path', safeName: null };
  if (/^(?:[a-zA-Z]:|\/|\\|file:|http:|https:|data:|javascript:)/i.test(input)) {
    return { ok: false, reason: 'Absolute path or protocol URI rejected', safeName: null };
  }
  if (/(?:\.\.|%2e%2e|%2f|%5c|\\|\/|\0)/i.test(input)) {
    return { ok: false, reason: 'Path traversal or directory separator rejected', safeName: null };
  }
  if (!/^[a-zA-Z0-9_-]{1,64}\.(?:csv|json|md)$/.test(input)) {
    return { ok: false, reason: 'Filename must match safe basename (.csv/.json/.md)', safeName: null };
  }
  return { ok: true, reason: 'Safe export basename verified', safeName: input };
}

// Bounded <= 2,000-Node Theory-of-Change DAG Validator with Prototype-Pollution Guard
export function validateTheoryOfChangeDag(edges, maxNodes = 2000) {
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

  // Iterative 3-color DFS cycle detection (0=unvisited, 1=visiting, 2=done)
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
  return { ok: true, reason: 'Acyclic ToC DAG verified', nodeCount: nodes.size, order };
}
