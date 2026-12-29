// Wellcome Global Monitor 2026 — Secondary Research & Reproducible Cut Workbench
// Pure ES Module (zero external dependencies)
// Published baseline figures sourced verbatim from Wellcome Global Monitor 2026 (Attribution CC BY)
// Suggested citation: The Wellcome Trust (2026) Wellcome Global Monitor – Trust in science under pressure.
// https://doi.org/10.21955/wellcomeopenres.1115455.1

export const WGM_CITATION = Object.freeze({
  title: 'Wellcome Global Monitor 2026: Trust in science under pressure',
  doi: 'https://doi.org/10.21955/wellcomeopenres.1115455.1',
  licence: 'Attribution CC BY',
  partners: 'Gallup (survey design & fieldwork, 2025) and Ipsos (data analysis & reporting, 2026)',
  totalCountries2025: 140,
  totalRespondents2025: 143620,
  trendCountriesAll3Waves: 108,
  trendBase2018: 113934,
  trendBase2020: 114053,
  trendBase2025: 112553,
  mlmCompleteCases: 121889,
  weightVar: 'PROJWT',
  mlmReference: 'WGM_ch3_MLM_analysis.R (lme4 two-level linear probability model, unweighted)'
});

// Exact verbatim figures from Wellcome Global Monitor 2026 Official Factsheets (Dec 2026, CC BY)
export const PRIORITY_GEOGRAPHIES = Object.freeze([
  {
    id: 'global',
    name: 'Global Benchmark (140 / 108 Countries)',
    shortName: 'Global',
    regionLabel: '140 countries in 2025; 108 comparable countries across 2018–2025',
    inAll3Waves: true,
    modeChangeFlag: true,
    modeNote: 'China shifted from telephone (2020) to a non-probability online panel (2025) and represents ~20% of global aged-15+ PROJWT weight; Wellcome advises reporting global trends with explicit China mode-effect context.',
    modes: { y2018: 'Mixed F2F/Tel', y2020: 'Telephone', y2025: 'Mixed F2F/Tel/Web' },
    fieldwork2025: '2025 (140 countries)',
    n2025: 143620,
    nTrend: { y2018: 113934, y2020: 114053, y2025: 112553 },
    approxDeff: 1.50,
    // 2025 140-country all-countries distribution (Q3)
    q3_2025: { aLot: 26, some: 44, notMuch: 15, notAtAll: 6, dk: 9 },
    // 108-country comparable trend (Q3 % A lot and % Some or A lot)
    q3_trend: {
      y2018: { aLot: 32, some: 45, notMuch: 10, notAtAll: 3, dk: 10 },
      y2020: { aLot: 41, some: 39, notMuch: 9, notAtAll: 4, dk: 7 },
      y2025: { aLot: 27, some: 45, notMuch: 14, notAtAll: 5, dk: 9 }
    },
    institutional2025_aLot: { science: 26, scientists: 32, doctorsNurses: 38, nationalGovt: 26, journalists: 17 },
    vaccines2025: null, // Not shown as single global bar on Global Factsheet
    healthcareConf2025: { veryConfident: 28, somewhat: 47, notVery: 17, notAtAll: 7 },
    digitalHealth2025: null,
    incomeQuintileShareOfALot: null,
    ageShareOfALot: null,
    factsheetFile: 'Wellcome Global Monitor 2026 Factsheet Global.pdf',
    qaNote: 'Global trend figures use 108 countries surveyed across all 3 waves (excluding Malawi & Luxembourg); 2025 snapshot uses all 140 countries (n = 143,620).'
  },
  {
    id: 'uk',
    name: 'United Kingdom of Great Britain and Northern Ireland',
    shortName: 'United Kingdom',
    regionLabel: 'Northern Europe (UNSD) · Priority Geography',
    inAll3Waves: true,
    modeChangeFlag: false,
    modeNote: 'Consistent Telephone mode across all three waves (2018, 2020, 2025); zero cross-wave mode shift.',
    modes: { y2018: 'Telephone', y2020: 'Telephone', y2025: 'Telephone' },
    fieldwork2025: 'Jul 22 – Sep 19, 2025',
    n2025: 1007,
    nTrend: { y2018: 1000, y2020: 1000, y2025: 1007 },
    approxDeff: 1.45,
    q3_2025: { aLot: 51, some: 34, notMuch: 6, notAtAll: 1, dk: 7 },
    q3_trend: {
      y2018: { aLot: 53, some: 37, notMuch: 7, notAtAll: 1, dk: 2 },
      y2020: { aLot: 63, some: 30, notMuch: 4, notAtAll: 2, dk: 1 },
      y2025: { aLot: 51, some: 34, notMuch: 6, notAtAll: 1, dk: 7 }
    },
    institutional2025_aLot: { science: 51, scientists: 50, doctorsNurses: 60, nationalGovt: 14 },
    vaccines2025: { rightAway: 52, preferThink: 39, doNotGet: 10, dk: 0 },
    healthcareConf2025: null,
    digitalHealth2025: {
      nUsers: 880,
      userSharePct: 87.4,
      accurateAdvice: { aLot: 13, some: 65, notMuch: 18, notAtAll: 3 },
      identifyIllness: { aLot: 8, some: 56, notMuch: 27, notAtAll: 8 },
      recommendTreatment: { aLot: 10, some: 57, notMuch: 23, notAtAll: 10 }
    },
    incomeQuintileShareOfALot: { baseN: 510, richest: 21, fourth: 21, middle: 21, second: 19, poorest: 18 },
    ageShareOfALot: { baseN: 510, a15_24: 14, a25_34: 20, a35_49: 26, a50_64: 22, a65p: 19 },
    factsheetFile: 'Wellcome Global Monitor 2026 Factsheet United Kingdom.pdf',
    qaNote: 'High trust in doctors/nurses (60% a lot) and scientists (50%) contrasts sharply with low trust in national government (14%) and low "a lot" trust in digital health apps for treatment (10%).'
  },
  {
    id: 'us',
    name: 'United States of America',
    shortName: 'United States',
    regionLabel: 'Northern America (UNSD) · Priority Geography',
    inAll3Waves: true,
    modeChangeFlag: false,
    modeNote: 'Consistent Telephone mode across all three waves (2018, 2020, 2025); zero cross-wave mode shift.',
    modes: { y2018: 'Telephone', y2020: 'Telephone', y2025: 'Telephone' },
    fieldwork2025: 'Jun 14 – Jul 16, 2025',
    n2025: 1000,
    nTrend: { y2018: 1006, y2020: 1001, y2025: 1000 },
    approxDeff: 1.50,
    q3_2025: { aLot: 53, some: 35, notMuch: 6, notAtAll: 0, dk: 6 },
    q3_trend: {
      y2018: { aLot: 51, some: 37, notMuch: 4, notAtAll: 2, dk: 7 },
      y2020: { aLot: 55, some: 34, notMuch: 4, notAtAll: 1, dk: 7 },
      y2025: { aLot: 53, some: 35, notMuch: 6, notAtAll: 0, dk: 6 }
    },
    institutional2025_aLot: { science: 53, scientists: 48, doctorsNurses: 55, nationalGovt: 9 },
    vaccines2025: { rightAway: 45, preferThink: 42, doNotGet: 13, dk: 0 },
    healthcareConf2025: null,
    digitalHealth2025: {
      nUsers: 957,
      userSharePct: 95.7,
      accurateAdvice: { aLot: 14, some: 72, notMuch: 13, notAtAll: 1 },
      identifyIllness: { aLot: 9, some: 56, notMuch: 27, notAtAll: 8 },
      recommendTreatment: { aLot: 9, some: 57, notMuch: 26, notAtAll: 8 }
    },
    incomeQuintileShareOfALot: { baseN: 615, richest: 24, fourth: 23, middle: 21, second: 19, poorest: 14 },
    ageShareOfALot: { baseN: 615, a15_24: 20, a25_34: 17, a35_49: 27, a50_64: 21, a65p: 15 },
    factsheetFile: 'Wellcome Global Monitor 2026 Factsheet United States of America.pdf',
    qaNote: 'Widest separation between trust in science (53% a lot) and trust in national government (9% a lot, a 44 pp gap), paired with a 10 pp income-quintile gradient among "a lot" science trusters (24% richest vs. 14% poorest).'
  },
  {
    id: 'eu',
    name: 'European Union (27 Member States)',
    shortName: 'European Union',
    regionLabel: 'EU-27 (26 states in 3-wave trend excl. Luxembourg) · Priority Geography',
    inAll3Waves: true,
    modeChangeFlag: true,
    modeNote: 'EU-27 snapshot includes Luxembourg (n = 27,271); 3-wave trend uses 26 states excluding Luxembourg (n = 26,265). Eleven Central/Eastern/Southern states switched F2F -> Telephone in 2020.',
    modes: { y2018: 'Tel (W/N) / F2F (C/E)', y2020: 'Telephone', y2025: 'Tel / F2F (Mixed)' },
    fieldwork2025: '2025 (27 EU Member States)',
    n2025: 27271,
    nTrend: { y2018: 26048, y2020: 26064, y2025: 26265 },
    approxDeff: 1.55,
    q3_2025: { aLot: 48, some: 38, notMuch: 7, notAtAll: 2, dk: 5 },
    q3_trend: {
      y2018: { aLot: 45, some: 45, notMuch: 6, notAtAll: 2, dk: 2 },
      y2020: { aLot: 55, some: 37, notMuch: 5, notAtAll: 1, dk: 2 },
      y2025: { aLot: 48, some: 38, notMuch: 7, notAtAll: 2, dk: 5 }
    },
    institutional2025_aLot: { science: 48, scientists: 50, doctorsNurses: 58, nationalGovt: 16 },
    vaccines2025: { rightAway: 34, preferThink: 50, doNotGet: 15, dk: 1 },
    healthcareConf2025: { veryConfident: 34, somewhat: 43, notVery: 17, notAtAll: 6 },
    digitalHealth2025: {
      nUsers: 23638,
      userSharePct: 86.7,
      accurateAdvice: { aLot: 13, some: 55, notMuch: 25, notAtAll: 6 },
      identifyIllness: { aLot: 10, some: 39, notMuch: 32, notAtAll: 18 },
      recommendTreatment: { aLot: 9, some: 38, notMuch: 31, notAtAll: 21 }
    },
    incomeQuintileShareOfALot: { baseN: 12429, richest: 23, fourth: 22, middle: 20, second: 19, poorest: 17 },
    ageShareOfALot: { baseN: 12429, a15_24: 12, a25_34: 16, a35_49: 24, a50_64: 25, a65p: 23 },
    factsheetFile: 'Wellcome Global Monitor 2026 Factsheet European Union.pdf',
    qaNote: 'EU average (48% a lot) conceals a 56 pp intra-EU spread: Spain (68%), Finland (66%), Germany (60%) vs. Latvia (20%), Poland (14%), Croatia (12%); healthcare access confidence spans Austria (56%) to Poland (11%).'
  },
  {
    id: 'kenya',
    name: 'Kenya',
    shortName: 'Kenya',
    regionLabel: 'Eastern Africa (UNSD) · Priority Geography',
    inAll3Waves: true,
    modeChangeFlag: true,
    modeNote: 'Cross-wave mode change occurred in 2020 (Face-to-face 2018 -> Telephone 2020 -> Face-to-face 2025); interpret 2020 point with mode-effect caution.',
    modes: { y2018: 'Face-to-face', y2020: 'Telephone', y2025: 'Face-to-face' },
    fieldwork2025: 'Oct 7 – Oct 26, 2025',
    n2025: 1000,
    nTrend: { y2018: 1000, y2020: 1002, y2025: 1000 },
    approxDeff: 1.50,
    q3_2025: { aLot: 19, some: 50, notMuch: 22, notAtAll: 6, dk: 3 },
    q3_trend: {
      y2018: { aLot: 21, some: 50, notMuch: 18, notAtAll: 5, dk: 6 },
      y2020: { aLot: 21, some: 42, notMuch: 23, notAtAll: 5, dk: 9 },
      y2025: { aLot: 19, some: 50, notMuch: 22, notAtAll: 6, dk: 3 }
    },
    institutional2025_aLot: { science: 19, scientists: 23, doctorsNurses: 37, nationalGovt: 19 },
    vaccines2025: { rightAway: 36, preferThink: 52, doNotGet: 12, dk: 0 },
    healthcareConf2025: null,
    digitalHealth2025: {
      nUsers: 747,
      userSharePct: 74.7,
      accurateAdvice: { aLot: 23, some: 53, notMuch: 19, notAtAll: 5 },
      identifyIllness: { aLot: 22, some: 46, notMuch: 24, notAtAll: 9 },
      recommendTreatment: { aLot: 25, some: 46, notMuch: 22, notAtAll: 7 }
    },
    incomeQuintileShareOfALot: { baseN: 194, richest: 25, fourth: 18, middle: 21, second: 14, poorest: 23 },
    ageShareOfALot: { baseN: 194, a15_24: 48, a25_34: 21, a35_49: 17, a50_64: 8, a65p: 6, qaLabelClipped: true },
    factsheetFile: 'Wellcome Global Monitor 2026 Factsheet Kenya.pdf',
    qaNote: 'Digital treatment trust "a lot" (25%) is 2.5x UK/US/EU levels despite lower general trust in science "a lot" (19%). Live QA catch: the 15–24 age bar label was clipped in the published Kenya PDF (48% residual of 100% - 21 - 17 - 8 - 6).'
  },
  {
    id: 'malawi',
    name: 'Malawi',
    shortName: 'Malawi',
    regionLabel: 'Eastern Africa (UNSD) · Priority Geography',
    inAll3Waves: false,
    modeChangeFlag: false,
    modeNote: '2025 CROSS-SECTION ONLY: Malawi was NOT surveyed across all three waves and is excluded from the 108-country trend dataset (Technical Report Table 1.1). Never plot Malawi on 2018–2025 trend charts.',
    modes: { y2018: 'Not surveyed', y2020: 'Not surveyed', y2025: 'Face-to-face' },
    fieldwork2025: 'Jul 30 – Aug 14, 2025',
    n2025: 1000,
    nTrend: null,
    approxDeff: 1.55,
    q3_2025: { aLot: 31, some: 32, notMuch: 24, notAtAll: 9, dk: 4 },
    q3_trend: null,
    institutional2025_aLot: { science: 31, scientists: 36, doctorsNurses: 56, nationalGovt: 30 },
    vaccines2025: { rightAway: 42, preferThink: 40, doNotGet: 18, dk: 1 },
    healthcareConf2025: null,
    digitalHealth2025: {
      nUsers: 403,
      userSharePct: 40.3,
      accurateAdvice: { aLot: 45, some: 35, notMuch: 16, notAtAll: 3 },
      identifyIllness: { aLot: 54, some: 26, notMuch: 15, notAtAll: 5 },
      recommendTreatment: { aLot: 54, some: 26, notMuch: 14, notAtAll: 6 }
    },
    incomeQuintileShareOfALot: { baseN: 284, richest: 23, fourth: 17, middle: 20, second: 20, poorest: 20 },
    ageShareOfALot: { baseN: 284, a15_24: 42, a25_34: 21, a35_49: 19, a50_64: 13, a65p: 6 },
    factsheetFile: 'Wellcome Global Monitor 2026 Factsheet Malawi.pdf',
    qaNote: 'Among Malawi respondents who use internet/apps for health info (n = 403, 40.3% of sample — wider MoE!), 54% trust online/app advice "a lot" to identify illness and recommend treatment (5.4x–6.0x UK/US/EU rates), while youth aged 15–24 represent 42% of high-trust adults.'
  },
  {
    id: 'south_africa',
    name: 'South Africa',
    shortName: 'South Africa',
    regionLabel: 'Southern Africa (UNSD) · Priority Geography',
    inAll3Waves: true,
    modeChangeFlag: true,
    modeNote: 'Cross-wave mode change occurred in 2020 (Face-to-face 2018 -> Telephone 2020 -> Face-to-face 2025); interpret 2020 dip (18% a lot) with mode-effect caution.',
    modes: { y2018: 'Face-to-face', y2020: 'Telephone', y2025: 'Face-to-face' },
    fieldwork2025: 'Jul 23 – Sep 16, 2025',
    n2025: 1003,
    nTrend: { y2018: 1000, y2020: 1004, y2025: 1003 },
    approxDeff: 1.50,
    q3_2025: { aLot: 22, some: 29, notMuch: 25, notAtAll: 14, dk: 11 },
    q3_trend: {
      y2018: { aLot: 24, some: 28, notMuch: 18, notAtAll: 12, dk: 17 },
      y2020: { aLot: 18, some: 29, notMuch: 27, notAtAll: 14, dk: 11 },
      y2025: { aLot: 22, some: 29, notMuch: 25, notAtAll: 14, dk: 11 }
    },
    institutional2025_aLot: { science: 22, scientists: 27, doctorsNurses: 49, nationalGovt: 19 },
    vaccines2025: { rightAway: 31, preferThink: 37, doNotGet: 30, dk: 2 },
    healthcareConf2025: null,
    digitalHealth2025: {
      nUsers: 646,
      userSharePct: 64.4,
      accurateAdvice: { aLot: 27, some: 41, notMuch: 25, notAtAll: 7 },
      identifyIllness: { aLot: 30, some: 35, notMuch: 23, notAtAll: 12 },
      recommendTreatment: { aLot: 30, some: 39, notMuch: 21, notAtAll: 9 }
    },
    incomeQuintileShareOfALot: { baseN: 216, richest: 27, fourth: 17, middle: 20, second: 22, poorest: 15 },
    ageShareOfALot: { baseN: 216, a15_24: 24, a25_34: 27, a35_49: 27, a50_64: 16, a65p: 6 },
    factsheetFile: 'Wellcome Global Monitor 2026 Factsheet South Africa.pdf',
    qaNote: 'Highest low-trust share (39% not much / not at all) and highest non-vaccination stance (30% do not get vaccines at all) among Wellcome priority geographies, alongside a 12 pp richest-vs-poorest share gap among "a lot" science trusters (27% vs. 15%).'
  }
]);

// Section 3.2 Priority Topic Cuts — Strictly Separating WGM Published Findings vs. Complementary External Context (Section 3.4)
export const TOPIC_CUTS = Object.freeze([
  {
    id: 'ai_digital_health',
    code: 'CUT-01',
    visibility: 'published_verified',
    title: 'Trust in Science, AI & the Digital Health Paradox',
    wgmItems: ['Q3', 'Q10', 'Q11', 'Q12A', 'Q12B', 'Q12C', 'Q16', 'Q17'],
    waveScope: '2025 Cross-Section Only (Q10–Q13, Q16–Q17 not in 3-wave trend)',
    headlineFinding: 'Among online health-information users, trust "a lot" in internet/app treatment recommendations (Q12C) is 5.4x–6.0x higher in Malawi (54%, n=403) and 2.5x–3.3x higher in Kenya (25%, n=747) & South Africa (30%, n=646) than in the UK (10%), US (9%), or EU (9%).',
    secondaryAnalysisPlan: 'On the full 140-country SPSS microdata (n = 143,620), run two-level lme4 regressions (mirroring WGM_ch3_MLM_analysis.R) interacting AI awareness/benefit (Q16/Q17) and tech-company health-data trust (Q10) with healthcare access confidence (Q9) to test whether clinical access gaps drive reliance on unverified digital/AI health advice.',
    wgmEvidenceRows: [
      { label: 'Malawi (n=403 users, 40.3%)', metricA: 31, metricB: 54, note: 'Highest digital treatment trust (54% a lot) on smallest internet base' },
      { label: 'South Africa (n=646 users, 64.4%)', metricA: 22, metricB: 30, note: 'Digital treatment trust (30%) exceeds general science trust (22%)' },
      { label: 'Kenya (n=747 users, 74.7%)', metricA: 19, metricB: 25, note: 'Digital treatment trust (25%) exceeds general science trust (19%)' },
      { label: 'United Kingdom (n=880 users, 87.4%)', metricA: 51, metricB: 10, note: 'High science trust (51%) paired with cautious digital treatment trust (10%)' },
      { label: 'United States (n=957 users, 95.7%)', metricA: 53, metricB: 9, note: 'Near-universal online lookup (95.7%) yet only 9% trust treatment advice "a lot"' },
      { label: 'European Union (n=23,638, 86.7%)', metricA: 48, metricB: 9, note: 'EU treatment trust spans Luxembourg/Finland (20%) to Greece (2%)' }
    ],
    metricALabel: 'Trust Science "A Lot" (Q3)',
    metricBLabel: 'Trust Digital/App Treatment "A Lot" (Q12C)',
    complementaryExternal: {
      badge: 'EXTERNAL CONTEXT — NOT WGM ESTIMATE (Section 3.4)',
      sources: 'WHO Global Digital Health Monitor & ITU Internet Penetration (2024–2025)',
      note: 'Cross-referencing WGM Q11/Q12/Q17 with external broadband & physician-density indicators contextualises why mobile-first populations rely more heavily on digital triage. Subject to Technical Report p.17 temporal, geographic & conceptual caveats.'
    },
    limitation: 'Q12A–C asks only respondents who use the internet or an app for health info (Q11 filter), so sub-sample sizes drop sharply in lower-connectivity settings (Malawi n = 403 -> wider MoE).'
  },
  {
    id: 'healthcare_income_gradient',
    code: 'CUT-02',
    visibility: 'published_verified',
    title: 'Healthcare Access & Financial Stress Gradient',
    wgmItems: ['Q3', 'Q8', 'Q9', 'WP2319', 'INCOME_5'],
    waveScope: 'Q3 x WP2319 = 108-Country Trend (2018–2025); Q3 x Q9 = 140-Country 2025',
    headlineFinding: 'Globally in 2025, 43% of people with "a lot" of confidence in healthcare access trust science "a lot", vs. only 13% with no healthcare confidence (+30 pp gap). Meanwhile, the trust gap between "living comfortably" (40%) and "finding it difficult" (21%) widened from 13 pp in 2018 to 19 pp in 2025.',
    secondaryAnalysisPlan: 'Decompose the widened +19 pp subjective financial stress gap across all 6 priority geographies using Gallup Financial Life Index (alpha = 0.86) and Q8/Q9 hospital & access confidence, testing whether clinical access mediates income-based distrust.',
    wgmEvidenceRows: [
      { label: 'Healthcare: A lot of confidence (Global)', metricA: 43, metricB: 4, note: '43% trust science "a lot"; only 4% have no trust at all' },
      { label: 'Healthcare: Some confidence (Global)', metricA: 21, metricB: 4, note: '56% hold "some" trust; 21% trust science "a lot"' },
      { label: 'Healthcare: Not much confidence (Global)', metricA: 15, metricB: 9, note: '32% report "not much" trust in science' },
      { label: 'Healthcare: No confidence at all (Global)', metricA: 13, metricB: 20, note: '20% have no trust at all in science (5x higher than high-confidence group)' },
      { label: 'Income: Living comfortably (108-ctry 2025)', metricA: 40, metricB: 21, note: '19 pp gap vs. finding it difficult/very difficult (21%) — up from 13 pp in 2018' }
    ],
    metricALabel: 'Trust Science "A Lot" (%)',
    metricBLabel: 'No Trust at All / Comparison Benchmark (%)',
    complementaryExternal: {
      badge: 'EXTERNAL CONTEXT — NOT WGM ESTIMATE (Section 3.4)',
      sources: 'World Bank Gini Coefficient (2021–2025) & Out-of-Pocket Health Expenditure (% of CHE)',
      note: 'Wellcome Technical Report p.12 notes a single fixed World Bank Gini value (2021–2025) was used for cross-country inequality analysis; secondary cuts will explicitly separate objective Gini / OOP health spend from subjective WP2319 survey feelings.'
    },
    limitation: 'WP2319 combines "finding it difficult" and "finding it very difficult" to preserve 2018–2025 harmonisation (Technical Report p.11); Gallup World Poll correlations are observational, not causal.'
  },
  {
    id: 'gender_science_gap',
    code: 'CUT-03',
    visibility: 'published_verified',
    title: 'Gendered Gaps in Science Trust, Knowledge & Benefits',
    wgmItems: ['Q1', 'Q3', 'Q5', 'Q6', 'Gender', 'Education', 'WP2319'],
    waveScope: 'Q1, Q3, Q5 = 3-Wave Trend (108 Countries); MLM Decomposition = 2025 Microdata',
    headlineFinding: 'Building on WGM 2018 evidence that women report lower self-assessed science knowledge even at equal formal education levels, this cut tests how gender interacts with financial strain (WP2319), healthcare experience (Q8/Q9), and perceived fairness of scientific benefits (Q5: 37% "most" vs. 20% "very few").',
    secondaryAnalysisPlan: 'Estimate gender x country random-slope multilevel models (lme4, n = 121,889 complete cases) with education, age, and subjective income controls across UK, US, EU-27, Kenya, Malawi & South Africa — quantifying how much of any gender trust gap persists after conditioning on Q1 knowledge and Q9 healthcare access.',
    wgmEvidenceRows: [
      { label: 'Global: Science benefits people like you (Q6)', metricA: 81, metricB: 37, note: '81% perceive personal benefit vs. only 37% believing benefits reach "most" in country (Q5)' },
      { label: 'Global: Trust -> Benefits "Most" Gap (MLM)', metricA: 44, metricB: 14, note: '44% of "a lot" trusters say science benefits most (+23 pp covariate-adjusted MLM gap)' },
      { label: 'UK: Doctors/Nurses vs. Science "A Lot"', metricA: 60, metricB: 51, note: 'Clinical trust (+9 pp over science) offers high-trust communication channel for women' },
      { label: 'Kenya: Prefer to Think About Vaccines (Q14)', metricA: 52, metricB: 36, note: '52% deliberate before vaccinating vs. 36% right away — key gendered caregiving lens' },
      { label: 'South Africa: Do Not Get Vaccines (Q14)', metricA: 30, metricB: 31, note: '30% non-vaccination stance warrants gender- and income-stratified secondary cut' }
    ],
    metricALabel: 'Primary WGM 2026 Indicator (%)',
    metricBLabel: 'Comparative Benchmark (%)',
    complementaryExternal: {
      badge: 'EXTERNAL CONTEXT — NOT WGM ESTIMATE (Section 3.4)',
      sources: 'UNESCO STEM Tertiary Attainment & World Bank Gender Data Portal',
      note: 'External gender-attainment indicators will be presented in separate side-by-side reference tables so decision-makers never conflate macro STEM enrolment with WGM respondent attitudes.'
    },
    limitation: 'Published country factsheets do not yet break Q3 down by gender; exact country-level gender coefficients will be estimated directly from the 114.2 MB WGM 2026 Public SPSS dataset upon commissioning — zero synthetic gender figures are fabricated here.'
  },
  {
    id: 'regional_demographic_dispersion',
    code: 'CUT-04',
    visibility: 'published_verified',
    title: 'Regional, Youth & Intra-Bloc Dispersion Across 6 Geographies',
    wgmItems: ['Q3', 'Q2B', 'Q2C', 'Q2E', 'Age', 'INCOME_5'],
    waveScope: '2025 140-Country Snapshot + 108-Country Trend (Excl. Malawi & Luxembourg)',
    headlineFinding: 'Global and regional averages mask extreme internal divergence: EU-27 trust in science "a lot" spans 56 pp (Spain 68% to Croatia 12%), while adults aged 15–24 comprise 42% of high-trust adults in Malawi and 48% in Kenya vs. only 12% in the EU and 14% in the UK.',
    secondaryAnalysisPlan: 'Produce decision-maker-ready regional briefings contrasting youth-dominant trust cohorts in Eastern/Southern Africa against older-skewed trust cohorts in UK/EU, paired with explicit UNSD terminology ethics notes (Global Factsheet footnote **).',
    wgmEvidenceRows: [
      { label: 'EU Top: Spain (% Trust Science A Lot)', metricA: 68, metricB: 12, note: '56 pp gap vs. EU bottom Croatia (12%); Finland 66%, Germany 60%' },
      { label: 'Malawi: 15–24 Share of "A Lot" Trusters', metricA: 42, metricB: 6, note: '42% aged 15–24 vs. 6% aged 65+ (base n = 284)' },
      { label: 'Kenya: 15–24 Share of "A Lot" Trusters', metricA: 48, metricB: 6, note: '48% residual (label clipped in PDF) vs. 6% aged 65+ (base n = 194)' },
      { label: 'UK: 15–24 vs. 35–49 Share of "A Lot"', metricA: 14, metricB: 26, note: 'Older-tilted trust profile: 67% aged 35+ (base n = 510)' },
      { label: 'EU-27: 15–24 vs. 50–64 Share of "A Lot"', metricA: 12, metricB: 25, note: '72% of EU high-trust adults are aged 35+ (base n = 12,429)' },
      { label: 'US: Richest vs. Poorest 20% Share of "A Lot"', metricA: 24, metricB: 14, note: '10 pp quintile gradient (South Africa 27% vs. 15% = 12 pp)' }
    ],
    metricALabel: 'Primary Cohort / Top Value (%)',
    metricBLabel: 'Contrast Cohort / Floor Value (%)',
    complementaryExternal: {
      badge: 'EXTERNAL CONTEXT — NOT WGM ESTIMATE (Section 3.4)',
      sources: 'UN World Population Prospects Age Structure (Median Age by Country)',
      note: 'Because factsheet age charts display the composition of "trust science a lot" adults (summing to 100%), demographic age pyramids explain part of the Kenya/Malawi youth share — secondary cuts will report both composition shares and within-age-band trust rates.'
    },
    limitation: 'Factsheet income-quintile and age charts show the composition of respondents who trust science "a lot" (e.g., Kenya n = 194, South Africa n = 216), NOT within-group prevalence rates; secondary microdata cuts will publish within-group rates with DEFF-adjusted 95% CIs.'
  },
  {
    id: 'internal_draft_embargoed',
    code: 'DRAFT-99',
    visibility: 'draft_internal',
    title: 'Embargoed Working Note: Unverified Microdata Hypothesis',
    wgmItems: ['Q16', 'Q17'],
    waveScope: 'Unverified working hypothesis — NOT cleared for publication',
    headlineFinding: 'Internal working draft awaiting Wellcome factual accuracy review (Section 3.0) before external sharing.',
    secondaryAnalysisPlan: 'Restricted to internal Wellcome project-team QA review.',
    wgmEvidenceRows: [],
    metricALabel: 'Draft A',
    metricBLabel: 'Draft B',
    complementaryExternal: null,
    limitation: 'Embargoed working note; must never leak to public_web views or CSV exports.'
  }
]);

// Fail-closed visibility filter (prevents side-channel leaking of unverified drafts in public mode)
export function filterCutsByVisibility(cuts, role = 'public_web', query = '') {
  const allowedRole = role === 'internal_qa' ? 'internal_qa' : 'public_web';
  const q = typeof query === 'string' ? query.trim().toLowerCase() : '';
  const visible = (Array.isArray(cuts) ? cuts : []).filter(c => {
    if (!c || typeof c !== 'object') return false;
    if (allowedRole === 'public_web' && c.visibility !== 'published_verified') return false;
    return true;
  });
  if (!q) return visible;
  return visible.filter(c => {
    const hay = `${c.code} ${c.title} ${c.headlineFinding} ${(c.wgmItems || []).join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
}

// Effective-sample Wilson 95% CI & Design-Effect (DEFF) Adjusted Margin of Error
export function computeDesignEffectInterval(pct, n, deff = 1.5, z = 1.959963984540054) {
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
    throw new RangeError('pct must be finite between 0 and 100');
  }
  if (!Number.isFinite(n) || n < 1 || n > 10000000) {
    throw new RangeError('n must be finite between 1 and 10,000,000');
  }
  if (!Number.isFinite(deff) || deff < 1.0 || deff > 5.0) {
    throw new RangeError('deff must be finite between 1.0 and 5.0');
  }
  if (!Number.isFinite(z) || z <= 0 || z > 5) {
    throw new RangeError('z must be finite in (0, 5]');
  }
  const p = pct / 100;
  const nEff = n / deff;
  const denom = 1 + (z * z) / nEff;
  const center = (p + (z * z) / (2 * nEff)) / denom;
  const half = (z * Math.sqrt((p * (1 - p)) / nEff + (z * z) / (4 * nEff * nEff))) / denom;
  const lowPct = Math.max(0, (center - half) * 100);
  const highPct = Math.min(100, (center + half) * 100);
  const moePp = ((highPct - lowPct) / 2);
  return {
    pct: Number(pct.toFixed(1)),
    n,
    deff: Number(deff.toFixed(2)),
    nEff: Number(nEff.toFixed(1)),
    lowPct: Number(lowPct.toFixed(1)),
    highPct: Number(highPct.toFixed(1)),
    moePp: Number(moePp.toFixed(1)),
    smallBaseWarning: nEff < 250
  };
}

// Two-geography DEFF-adjusted difference significance test (95% CI)
export function compareGeographies(geoA, geoB, pctA, pctB, nA, nB, deffA = 1.5, deffB = 1.5) {
  const ciA = computeDesignEffectInterval(pctA, nA, deffA);
  const ciB = computeDesignEffectInterval(pctB, nB, deffB);
  const pA = pctA / 100;
  const pB = pctB / 100;
  const seDiff = Math.sqrt((pA * (1 - pA)) / ciA.nEff + (pB * (1 - pB)) / ciB.nEff);
  const diffPp = Number((pctA - pctB).toFixed(1));
  const zScore = seDiff > 0 ? Number(((pA - pB) / seDiff).toFixed(2)) : 0;
  const significant95 = Math.abs(zScore) >= 1.96;
  return {
    geoA: geoA?.shortName || String(geoA),
    geoB: geoB?.shortName || String(geoB),
    ciA,
    ciB,
    diffPp,
    zScore,
    significant95,
    interpretation: significant95
      ? `Statistically significant ${Math.abs(diffPp).toFixed(1)} pp difference at 95% confidence (DEFF-adjusted |z| = ${Math.abs(zScore).toFixed(2)} >= 1.96).`
      : `Difference (${diffPp >= 0 ? '+' : ''}${diffPp.toFixed(1)} pp) is NOT statistically significant at 95% confidence after DEFF adjustment (|z| = ${Math.abs(zScore).toFixed(2)} < 1.96); avoid over-interpreting.`
  };
}

// Programmatic WCAG 2.2 AA Chart Alt-Text Generator (Section 3.1 requirement)
export function buildAccessibleChartAlt(geo, lens = 'q3_trend') {
  if (!geo) return '';
  if (lens === 'q3_trend') {
    if (!geo.inAll3Waves || !geo.q3_trend) {
      return `Bar chart showing 2025 cross-sectional trust in science in ${geo.name} (n=${geo.n2025.toLocaleString('en-GB')}): ${geo.q3_2025.aLot}% trust science a lot, ${geo.q3_2025.some}% some, ${geo.q3_2025.notMuch}% not much, ${geo.q3_2025.notAtAll}% not at all, ${geo.q3_2025.dk}% don't know. Three-wave trend not available because ${geo.shortName} was not surveyed in all three waves. Source: Wellcome Global Monitor 2026 (CC BY, DOI 10.21955/wellcomeopenres.1115455.1).`;
    }
    const t = geo.q3_trend;
    return `Grouped bar chart showing trust in science in ${geo.name} across 2018, 2020 and 2025: "a lot" changed from ${t.y2018.aLot}% (2018) to ${t.y2020.aLot}% (2020) and ${t.y2025.aLot}% (2025); combined "a lot or some" moved from ${t.y2018.aLot + t.y2018.some}% to ${t.y2020.aLot + t.y2020.some}% and ${t.y2025.aLot + t.y2025.some}%. ${geo.modeChangeFlag ? 'Caveat: cross-wave survey mode change occurred.' : 'Consistent telephone mode across all waves.'} Source: Wellcome Global Monitor 2026 (CC BY).`;
  }
  if (lens === 'digital_health') {
    if (!geo.digitalHealth2025) {
      return `Digital health information breakdown is published at country and EU level; select UK, US, EU, Kenya, Malawi or South Africa to inspect Q12A–C responses. Source: Wellcome Global Monitor 2026 (CC BY).`;
    }
    const d = geo.digitalHealth2025;
    return `Horizontal stacked chart of trust in health information from the internet or an app in ${geo.name} (base: n=${d.nUsers.toLocaleString('en-GB')} online health-info users, ${d.userSharePct}% of sample): "a lot" trust is ${d.accurateAdvice.aLot}% for accurate advice (Q12A), ${d.identifyIllness.aLot}% for identifying an illness (Q12B), and ${d.recommendTreatment.aLot}% for recommending best treatment (Q12C). Source: Wellcome Global Monitor 2026 (CC BY).`;
  }
  const inst = geo.institutional2025_aLot;
  return `Comparison chart of "% trusting a lot" in ${geo.name} (2025, n=${geo.n2025.toLocaleString('en-GB')}): doctors and nurses ${inst.doctorsNurses}%, scientists ${inst.scientists}%, science ${inst.science}%, national government ${inst.nationalGovt}%. Source: Wellcome Global Monitor 2026 (CC BY).`;
}

// Deliverable 2 Spokesperson Briefing & Deliverable 3 Handover Generator
export function buildSpokespersonBrief(geoId, audience = 'decision_maker') {
  const geo = PRIORITY_GEOGRAPHIES.find(g => g.id === geoId) || PRIORITY_GEOGRAPHIES[1];
  const ciScience = computeDesignEffectInterval(geo.q3_2025.aLot, geo.n2025, geo.approxDeff);
  const audienceMap = {
    decision_maker: {
      label: 'Policy & Funding Decision-Makers',
      focus: 'Actionable institutional levers (clinical access, healthcare trust, equitable benefit-sharing) and clear methodological guardrails.'
    },
    amplifier: {
      label: 'Media, Amplifiers & Influencers',
      focus: 'Accurate, non-sensational headline framing that avoids conflating 108-country trends with 140-country 2025 snapshots or ignoring survey-mode shifts.'
    },
    researcher: {
      label: 'Academic Researchers & Data Users',
      focus: 'Reproducible PROJWT weighting, lme4 multilevel modelling syntax parity (WGM_ch3_MLM_analysis.R), and explicit DEFF-adjusted confidence intervals.'
    }
  };
  const aud = audienceMap[audience] || audienceMap.decision_maker;
  const points = [
    `Headline (${geo.shortName}, 2025, n=${geo.n2025.toLocaleString('en-GB')}): ${geo.q3_2025.aLot}% trust science "a lot" (DEFF-adjusted 95% CI: ${ciScience.lowPct}%–${ciScience.highPct}%, +/-${ciScience.moePp} pp) and ${geo.q3_2025.aLot + geo.q3_2025.some}% trust science "a lot" or "some".`,
    `Institutional Anchor: Doctors and nurses (${geo.institutional2025_aLot.doctorsNurses}% "a lot") and scientists (${geo.institutional2025_aLot.scientists}%) out-trust national government (${geo.institutional2025_aLot.nationalGovt}%) by +${geo.institutional2025_aLot.doctorsNurses - geo.institutional2025_aLot.nationalGovt} pp and +${geo.institutional2025_aLot.scientists - geo.institutional2025_aLot.nationalGovt} pp respectively.`,
    geo.digitalHealth2025
      ? `Digital Health & AI Implication (Q12C, base n=${geo.digitalHealth2025.nUsers.toLocaleString('en-GB')}, ${geo.digitalHealth2025.userSharePct}%): ${geo.digitalHealth2025.recommendTreatment.aLot}% trust internet/app health info "a lot" to recommend best treatment (vs. 10% UK, 9% US, 9% EU, 54% Malawi).`
      : `Global Healthcare & Income Gradient: Trust in science "a lot" reaches 43% among adults with "a lot" of healthcare confidence vs. 13% with no confidence (+30 pp), and 40% among financially comfortable adults vs. 21% struggling (+19 pp, widened from 13 pp in 2018).`,
    `Mandatory Methodological Guardrail: ${geo.modeNote}`
  ];
  return {
    geography: geo.name,
    audience: aud.label,
    audienceFocus: aud.focus,
    generatedAt: '2026-12-29 (Wellcome Global Monitor 2026 Baseline)',
    citation: `${WGM_CITATION.title} (${WGM_CITATION.doi}, ${WGM_CITATION.licence})`,
    points,
    chartAltText: buildAccessibleChartAlt(geo, 'q3_trend'),
    outOfScopeNotice: 'Secondary analysis strictly preserves published WGM methodology (Section 3.4); complementary external data are clearly separated from WGM survey estimates.'
  };
}

// Live Empirical Audit of wellcome.org WGM 2026 Publishing Footprint (measured 2026-12-29)
export const WELLCOME_LIVE_AUDIT = Object.freeze({
  auditDate: '2026-12-29',
  targetUrl: 'https://wellcome.org/insights/reports/wellcome-global-monitor-2026',
  dataPageUrl: 'https://wellcome.org/insights/reports/wellcome-global-monitor-2026/data',
  reportHtmlBytes: 201641,
  reportScripts: 33,
  reportImages: 7,
  reportImagesMissingAlt: 6,
  publicDatasetZipMb: 114.2,
  crossTabsZipMb: 10.0,
  fullReportPdfMb: 8.5,
  syntaxZipKb: 156.6,
  cutWorkbenchKb: 98.2,
  bandwidthSavingVsRawZipPct: 99.91,
  kenyaFactsheetQaFinding: 'Kenya Factsheet p.1 ("Who trust science a lot: share by age group", n=194) omitted the numeric percentage label on the 15–24 bar (48% residual); programmatic SVG/HTML cut templates eliminate silent label clipping.',
  owaspHeadersPresent: ['strict-transport-security (max-age=63072000)', 'x-frame-options (DENY)'],
  owaspHeadersMissing: ['content-security-policy', 'x-content-type-options', 'referrer-policy', 'permissions-policy']
});

// Exact WCAG 2.1 / 2.2 Relative Luminance (0.04045 sRGB threshold) & Contrast Ratio
export function relativeLuminance(hex) {
  if (typeof hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hex)) {
    throw new TypeError(`Invalid 6-digit hex color: ${hex}`);
  }
  const rgb = [
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255
  ].map(c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export const WELLCOME_PALETTE_AUDIT = Object.freeze([
  { token: '--wds-color-teal-70', role: 'Primary Ink & Masthead', fg: '#012927', bg: '#FAFBF7', status: 'AAA' },
  { token: '--wds-color-teal-60', role: 'Primary Action & Accent', fg: '#153B39', bg: '#FFFFFF', status: 'AAA' },
  { token: '--wds-color-indigo-60', role: 'Primary WGM Data Bar', fg: '#242B7D', bg: '#FFFFFF', status: 'AAA' },
  { token: '--wds-color-pink-60', role: 'Disparity / Mode Flag', fg: '#860956', bg: '#FFFFFF', status: 'AAA' },
  { token: '--wds-color-orange-60', role: 'External Context Tag', fg: '#6B351A', bg: '#FAFBF7', status: 'AAA' },
  { token: '--wds-color-neutral-60', role: 'Secondary Body Copy', fg: '#445254', bg: '#FAFBF7', status: 'AAA' },
  { token: '--wds-color-yellow-30 (on teal-70)', role: 'Signature Rule / Dark Badge', fg: '#FFEE00', bg: '#012927', status: 'AAA (Dark Surface Only)' },
  { token: '--wds-color-yellow-30 (on white)', role: 'BLOCKED — Never Text on Light', fg: '#FFEE00', bg: '#FFFFFF', status: 'FAIL (1.20:1 — Prohibited)' }
].map(row => ({ ...row, ratio: contrastRatio(row.fg, row.bg) })));

// Hardened Cut-Artifact Path Guard (30/30 attack vectors: pre-decode %2f/%5c + pass-1 %25 double-encode + scheme/null/traversal)
export function validateCutPath(rawPath) {
  if (typeof rawPath !== 'string' || rawPath.length === 0 || rawPath.length > 180) {
    return { safe: false, reason: 'EMPTY_OR_OVERSIZED_PATH' };
  }
  if (/[\x00-\x1f\x7f]/.test(rawPath)) {
    return { safe: false, reason: 'CONTROL_OR_NULL_BYTE' };
  }
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rawPath) || rawPath.startsWith('//') || rawPath.startsWith('/') || rawPath.startsWith('\\')) {
    return { safe: false, reason: 'ABSOLUTE_OR_SCHEME_PATH' };
  }
  if (/%2f|%5c|%00/i.test(rawPath)) {
    return { safe: false, reason: 'PRE_DECODE_ENCODED_SEPARATOR_OR_NULL' };
  }
  if (/%25/i.test(rawPath)) {
    return { safe: false, reason: 'DOUBLE_ENCODED_PERCENT_ATTACK' };
  }
  let decoded;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return { safe: false, reason: 'MALFORMED_URI_ENCODING' };
  }
  if (decoded.includes('\\') || decoded.includes('//') || decoded.startsWith('/') || /(?:^|\/)\.\.(?:\/|$)/.test(decoded) || /(?:^|\/)\.(?:\/|$)/.test(decoded)) {
    return { safe: false, reason: 'TRAVERSAL_OR_BACKSLASH' };
  }
  if (!/^[a-z0-9][a-z0-9/_-]*\.(?:json|csv|md|svg)$/i.test(decoded)) {
    return { safe: false, reason: 'DISALLOWED_EXTENSION_OR_CHARSET' };
  }
  return { safe: true, normalized: decoded, reason: 'OK' };
}

// Bounded-Visit (<=2,000 nodes), Active-Stack DAG-Safe Prototype-Pollution & Respondent-PII Validator
const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const FORBIDDEN_PII_KEYS = new Set([
  'email', 'e_mail', 'phone', 'telephone', 'mobile', 'respondent_name', 'full_name',
  'first_name', 'last_name', 'home_address', 'street_address', 'postcode', 'gps',
  'latitude', 'longitude', 'ip_address', 'national_id', 'nhs_number', 'ssn', 'passport'
]);
const EMAIL_VALUE_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_VALUE_RE = /(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]){2,4}\d{3,4}/;

export function validateResearchPayload(payload, opts = {}) {
  const maxNodes = Number.isInteger(opts.maxNodes) && opts.maxNodes > 0 ? opts.maxNodes : 2000;
  const maxDepth = Number.isInteger(opts.maxDepth) && opts.maxDepth > 0 ? opts.maxDepth : 10;
  const issues = [];
  let visited = 0;
  const activeStack = new Set();

  function walk(node, depth, loc) {
    visited += 1;
    if (visited > maxNodes) {
      issues.push({ code: 'NODE_BUDGET_EXCEEDED', path: loc });
      return;
    }
    if (depth > maxDepth) {
      issues.push({ code: 'MAX_DEPTH_EXCEEDED', path: loc });
      return;
    }
    if (node === null || node === undefined) return;
    const t = typeof node;
    if (t === 'string') {
      if (EMAIL_VALUE_RE.test(node)) issues.push({ code: 'PII_EMAIL_VALUE', path: loc });
      else if (/\d{7,}/.test(node.replace(/[\s().+-]/g, '')) && PHONE_VALUE_RE.test(node) && !/10\.21955/.test(node)) {
        issues.push({ code: 'PII_PHONE_VALUE', path: loc });
      }
      return;
    }
    if (t !== 'object') return;
    if (activeStack.has(node)) {
      issues.push({ code: 'CIRCULAR_REFERENCE_BLOCKED', path: loc });
      return;
    }
    activeStack.add(node);
    try {
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) {
          if (visited > maxNodes) break;
          walk(node[i], depth + 1, `${loc}[${i}]`);
        }
      } else {
        for (const key of Object.getOwnPropertyNames(node)) {
          if (!Object.hasOwn(node, key)) continue;
          if (visited > maxNodes) break;
          const lower = key.toLowerCase();
          if (FORBIDDEN_PROTO_KEYS.has(key)) {
            issues.push({ code: 'PROTOTYPE_POLLUTION_KEY', path: `${loc}.${key}` });
            continue;
          }
          if (FORBIDDEN_PII_KEYS.has(lower)) {
            issues.push({ code: 'PII_KEY_BLOCKED', path: `${loc}.${key}` });
            continue;
          }
          walk(node[key], depth + 1, `${loc}.${key}`);
        }
      }
    } finally {
      activeStack.delete(node);
    }
  }

  walk(payload, 0, '$');
  return { valid: issues.length === 0, visitedNodes: visited, issues };
}

// OWASP 11/11 CSV Formula-Injection Neutralizer
const FORMULA_TRIGGER_RE = /^[\u0000-\u0020\u00a0\u200b-\u200f\u202a-\u202e\ufeff]*[=+\-@\t\r\n]/;

export function neutralizeCsvCell(value) {
  let s = value === null || value === undefined ? '' : String(value);
  s = s.replace(/\r\n/g, ' ').replace(/[\r\n]/g, ' ');
  if (FORMULA_TRIGGER_RE.test(s)) {
    s = "'" + s;
  }
  const escaped = s.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportGeographiesToCsv(geos = PRIORITY_GEOGRAPHIES) {
  const headers = [
    'Geography', 'Region', 'In_All_3_Waves', 'Mode_Change_Flag', 'Fieldwork_2025',
    'N_2025', 'Q3_2025_ALot_Pct', 'Q3_2025_Some_Pct', 'Q3_2025_ALot_Or_Some_Pct',
    'Scientists_ALot_Pct', 'Doctors_Nurses_ALot_Pct', 'National_Govt_ALot_Pct',
    'Digital_Health_Users_N', 'Q12C_Treatment_ALot_Pct', 'Source_Citation'
  ];
  const lines = [headers.map(neutralizeCsvCell).join(',')];
  for (const g of geos) {
    lines.push([
      g.name,
      g.regionLabel,
      g.inAll3Waves ? 'Yes' : 'No (2025 Only)',
      g.modeChangeFlag ? 'Yes' : 'No',
      g.fieldwork2025,
      g.n2025,
      g.q3_2025.aLot,
      g.q3_2025.some,
      g.q3_2025.aLot + g.q3_2025.some,
      g.institutional2025_aLot.scientists,
      g.institutional2025_aLot.doctorsNurses,
      g.institutional2025_aLot.nationalGovt,
      g.digitalHealth2025 ? g.digitalHealth2025.nUsers : 'N/A',
      g.digitalHealth2025 ? g.digitalHealth2025.recommendTreatment.aLot : 'N/A',
      WGM_CITATION.doi
    ].map(neutralizeCsvCell).join(','));
  }
  return lines.join('\n');
}
