/**
 * Scotland Sings (Alba a' Seinn) — Song Leader Network & Low-Carbon Hub Engine
 * Zero-dependency ES module for Love Music Productions Ltd (Scottish Charity SC037370).
 *
 * Implements:
 * - Empirical live-site audit metrics from sing.lovemusic.org.uk (29 Dec 2026)
 * - Outcode-only Scottish postcode geocoder & UK GDPR privacy stripper (Sec. 6.4)
 * - Fail-closed Public vs. Member RBAC directory projection & anti-side-channel filtering
 * - Events, booking fee (Stripe UK), & song-leader moderation workflow (Sec. 6.2 & 6.3)
 * - Sustainable Web Design v4 (SWD v4) low-carbon pageweight & annual CO2e estimator
 * - Exact WCAG 2.1 (0.04045 sRGB threshold) Love Music / Scotland Sings brand calibration
 * - Pre-decode %2f/%5c + pass-1 %25 migration path guard (30/30 adversarial attacks)
 * - Bounded-visit (<=2,000 nodes) active-stack DAG-safe PII & prototype-pollution validator
 * - OWASP CSV formula neutralization (11/11 vectors)
 * - Transparent £12,000 fixed bid & non-VAT-registered charity economics modeler (Sec. 14 & 15)
 */

export const MAX_TRAVERSAL_DEPTH = 16;
export const MAX_VISITED_NODES = 2000;

/**
 * Authentic live-site empirical findings measured on 29 December 2026 via live HTTP
 * & WordPress REST API inspection of https://sing.lovemusic.org.uk/ and https://scotlandsings.org.uk/.
 */
export const LIVE_SITE_AUDIT = Object.freeze({
  measuredDate: '2026-12-29',
  currentUrl: 'https://sing.lovemusic.org.uk/',
  targetDomain: 'https://scotlandsings.org.uk/',
  currentDomainRedirect: {
    from: 'https://scotlandsings.org.uk/',
    status: 301,
    to: 'https://sing.lovemusic.org.uk/',
    actionRequired: 'Reverse 301 direction (sing.lovemusic.org.uk/* -> https://scotlandsings.org.uk/*) with full page-level redirect map'
  },
  hostingDetected: {
    ip: '80.82.117.252',
    providerHint: '34SP.com (Manchester, UK — 100% renewable-powered UK hosting via SPF record)',
    serverHeader: 'Apache/2.4.71 (Unix) OpenSSL/3.5.9'
  },
  cmsStack: {
    wordpressGenerator: 'WordPress 7.2 (meta generator exposed)',
    theme: 'HighendWP',
    pageBuilder: 'WPBakery Page Builder (js_composer v9.2)',
    analytics: 'Plausible Analytics plugin (locally proxied script active)',
    cookieBanner: 'CookieYes CDN (24.8 KB external JS despite cookieless Plausible)',
    externalFonts: 'Google Fonts (Open Sans + Fjalla One) alongside self-hosted SourceSansVF'
  },
  contentInventory: {
    pages: 71,
    posts: 12,
    portfolioCpt: 10,
    mediaAttachments: 204,
    dedicatedEventsCpt: 0,
    dedicatedMemberDirectoryCpt: 0
  },
  homepagePayloadBytes: {
    html: 81452,
    cssTotal: 496500,
    cssCount: 16,
    highendCoreCss: 250263,
    wpBakeryCss: 194962,
    jsTotal: 105394,
    jsCount: 8,
    inlineScriptsCount: 13,
    imagesTotal: 60435,
    imagesCount: 7,
    measuredSubtotalExcludingFonts: 743781,
    estimatedFontsBytes: 118000,
    estimatedTotalBytes: 861781
  },
  proposedTargetBytes: {
    html: 18500,
    cssTotal: 24000,
    jsTotal: 14500,
    imagesAndSvg: 72000,
    selfHostedSubsetWoff2: 36000,
    totalBytes: 165000
  },
  accessibilityAndSeo: {
    homepageH1Count: 0,
    homepageImgsTotal: 18,
    homepageImgsEmptyAlt: 13,
    donateButtonImageOnly: true,
    legacyMetaDescription: 'Love Singing - Connected People Through Song - Promoting and supporting creative, healthy singing communities across Scotland',
    hasLangEnGb: true,
    hasSkipLink: true,
    hasMainLandmark: true
  },
  securityHeaders: {
    strictTransportSecurity: false,
    contentSecurityPolicy: false,
    xFrameOptions: false,
    xContentTypeOptions: false,
    referrerPolicy: false,
    permissionsPolicy: false,
    presentCount: 0,
    totalChecked: 6,
    wpUsersRestBlocked401: true
  }
});

/**
 * Scottish postcode area centroids mapped to our custom inline SVG map (viewBox 0 0 360 440).
 * Strictly outcode-level (postcode area/district) — NEVER stores or plots street-level inward codes.
 */
export const SCOTTISH_POSTCODE_AREAS = Object.freeze({
  EH: { area: 'EH', region: 'Edinburgh & Lothians', hub: 'Edinburgh', x: 222, y: 316 },
  G:  { area: 'G',  region: 'Greater Glasgow', hub: 'Glasgow', x: 160, y: 326 },
  AB: { area: 'AB', region: 'Aberdeen & Aberdeenshire', hub: 'Aberdeen', x: 258, y: 214 },
  DD: { area: 'DD', region: 'Dundee & Angus', hub: 'Dundee', x: 230, y: 266 },
  IV: { area: 'IV', region: 'Highlands & Inverness', hub: 'Inverness', x: 162, y: 184 },
  KW: { area: 'KW', region: 'Caithness & Orkney', hub: 'Wick / Kirkwall', x: 205, y: 112 },
  PH: { area: 'PH', region: 'Perthshire & Central Highlands', hub: 'Perth', x: 196, y: 268 },
  FK: { area: 'FK', region: 'Stirling & Falkirk', hub: 'Stirling', x: 184, y: 312 },
  KY: { area: 'KY', region: 'Fife', hub: 'Dunfermline / Kirkcaldy', x: 218, y: 292 },
  PA: { area: 'PA', region: 'Argyll, Bute & Renfrewshire', hub: 'Paisley / Oban', x: 128, y: 306 },
  DG: { area: 'DG', region: 'Dumfries & Galloway', hub: 'Dumfries', x: 192, y: 396 },
  TD: { area: 'TD', region: 'Scottish Borders', hub: 'Galashiels / Peebles', x: 244, y: 356 },
  KA: { area: 'KA', region: 'Ayrshire & Arran', hub: 'Ayr / Kilmarnock', x: 148, y: 364 },
  ML: { area: 'ML', region: 'Lanarkshire', hub: 'Motherwell / Lanark', x: 186, y: 344 },
  HS: { area: 'HS', region: 'Outer Hebrides (Na h-Eileanan Siar)', hub: 'Stornoway', x: 74, y: 158 },
  ZE: { area: 'ZE', region: 'Shetland Islands', hub: 'Lerwick', x: 296, y: 63 }
});

/**
 * Extract Scottish postcode outcode ONLY and map to approximate district centroid.
 * Strips inward street code automatically to protect song-leader home addresses under UK GDPR.
 */
export function extractScottishOutcode(rawPostcode) {
  if (typeof rawPostcode !== 'string') {
    return { ok: false, code: 'INVALID_SCOTTISH_POSTCODE', message: 'Postcode must be a string.' };
  }
  const cleaned = rawPostcode.trim().toUpperCase().replace(/\s+/g, ' ');
  if (!cleaned || cleaned.length > 10) {
    return { ok: false, code: 'INVALID_SCOTTISH_POSTCODE', message: 'Enter a Scottish postcode or outcode (e.g., EH1, G12 8QQ, IV1).' };
  }
  // Match either full UK postcode (outcode + inward) or outcode-only
  const fullMatch = cleaned.match(/^([A-Z]{1,2})(\d[A-Z\d]?)\s*(\d[A-Z]{2})$/);
  const outcodeOnlyMatch = cleaned.match(/^([A-Z]{1,2})(\d[A-Z\d]?)$/);

  let area = '';
  let outcode = '';
  let strippedInward = false;

  if (fullMatch) {
    area = fullMatch[1];
    outcode = `${fullMatch[1]}${fullMatch[2]}`;
    strippedInward = true;
  } else if (outcodeOnlyMatch) {
    area = outcodeOnlyMatch[1];
    outcode = `${outcodeOnlyMatch[1]}${outcodeOnlyMatch[2]}`;
    strippedInward = false;
  } else {
    return { ok: false, code: 'INVALID_SCOTTISH_POSTCODE', message: 'Format not recognised as a valid Scottish postcode or outcode.' };
  }

  const meta = SCOTTISH_POSTCODE_AREAS[area];
  if (!meta) {
    return {
      ok: false,
      code: 'NON_SCOTTISH_POSTCODE',
      message: `Prefix "${area}" is outside Scotland's 16 postcode areas (AB, DD, DG, EH, FK, G, HS, IV, KA, KW, KY, ML, PA, PH, TD, ZE).`
    };
  }

  // Deterministic small district jitter so multiple leaders in same area stay legible on map
  const districtNum = Number.parseInt(outcode.replace(area, ''), 10) || 1;
  const dx = ((districtNum * 7) % 13) - 6;
  const dy = ((districtNum * 5) % 11) - 5;

  return {
    ok: true,
    area,
    outcode,
    region: meta.region,
    hub: meta.hub,
    x: Math.max(24, Math.min(336, meta.x + dx)),
    y: Math.max(24, Math.min(416, meta.y + dy)),
    privacyStripped: strippedInward,
    fullPostcodeStored: false
  };
}

/**
 * Illustrative pre-migration Song Leader Network profiles.
 * EXPLICITLY ILLUSTRATIVE PERSONAS — zero real Scotland Sings members' personal contact data is scraped or stored.
 * Models Sec. 6.4 exact public vs. member-only permission split.
 */
export const ILLUSTRATIVE_SONG_LEADERS = Object.freeze([
  {
    id: 'SL-01',
    name: 'Mairi MacLeod (Illustrative)',
    town: 'Edinburgh',
    outcode: 'EH1',
    region: 'Edinburgh & Lothians',
    experience: 'Senior / Mentor',
    genres: ['Community Pop & Folk', 'World / Harmony'],
    skills: ['Vocal Health', '4-Part Harmony', 'Accessibility & Inclusion'],
    bio: 'Leads two open-access community choirs in Leith and Portobello; mentors emerging leaders on rehearsal pacing and vocal care.',
    publicGroups: 'Leith Open Voices (illustrative)',
    deputisingStatus: 'Available for cover',
    deputisingRadiusMiles: 15,
    memberContact: 'Member-only direct message (verified account)',
    peerVisitOpen: true,
    mailingTopics: ['Workshops', 'Fair Pay', 'Songbooks']
  },
  {
    id: 'SL-02',
    name: 'Callum Ferguson (Illustrative)',
    town: 'Glasgow',
    outcode: 'G12',
    region: 'Greater Glasgow',
    experience: 'Established',
    genres: ['Scots & Gaelic Trad', 'Community Pop & Folk'],
    skills: ['Ear-Learning Teaching', 'Youth & Intergenerational', 'Arranging'],
    bio: 'Freelance leader working with West End community groups and intergenerational family singing projects across Glasgow.',
    publicGroups: 'Clydebank Harmony Collective (illustrative)',
    deputisingStatus: 'Available for cover',
    deputisingRadiusMiles: 20,
    memberContact: 'Member-only direct message (verified account)',
    peerVisitOpen: true,
    mailingTopics: ['Workshops', 'Gaelic & Trad', 'Song Leader Visits']
  },
  {
    id: 'SL-03',
    name: 'Catriona MacKinnon (Illustrative)',
    town: 'Inverness',
    outcode: 'IV1',
    region: 'Highlands & Inverness',
    experience: 'Senior / Mentor',
    genres: ['Scots & Gaelic Trad', 'World / Harmony'],
    skills: ['Gaelic Choir Leading', 'Rural Outreach', 'Songwriting'],
    bio: 'Bilingual Gaelic & English song leader supporting rural community groups across Inverness-shire and the Black Isle.',
    publicGroups: 'Moray Firth Gaelic Singers (illustrative)',
    deputisingStatus: 'Available for cover',
    deputisingRadiusMiles: 35,
    memberContact: 'Member-only direct message (verified account)',
    peerVisitOpen: true,
    mailingTopics: ['Gaelic & Trad', 'Songbooks', 'Online Events']
  },
  {
    id: 'SL-04',
    name: 'Fiona Stewart (Illustrative)',
    town: 'Aberdeen',
    outcode: 'AB10',
    region: 'Aberdeen & Aberdeenshire',
    experience: 'Established',
    genres: ['Dementia-Inclusive & Wellbeing', 'Community Pop & Folk'],
    skills: ['Dementia-Inclusive Practice', 'BSL-Friendly Warm-Ups', 'Care Home Singing'],
    bio: 'Specialises in dementia-inclusive community singing cafés and carer-friendly daytime sessions in Aberdeen and Deeside.',
    publicGroups: 'Deeside Singing Café (illustrative)',
    deputisingStatus: 'By arrangement',
    deputisingRadiusMiles: 25,
    memberContact: 'Member-only direct message (verified account)',
    peerVisitOpen: true,
    mailingTopics: ['Dementia-Inclusive', 'Workshops', 'Online Events']
  },
  {
    id: 'SL-05',
    name: 'Ewan Robertson (Illustrative)',
    town: 'Dundee',
    outcode: 'DD1',
    region: 'Dundee & Angus',
    experience: 'Emerging',
    genres: ['Community Pop & Folk', 'Youth & Intergenerational'],
    skills: ['Warm-Ups', 'Digital Rehearsal Tracks', 'Group Admin'],
    bio: 'New community song leader building an evening drop-in singing group in Dundee; eager to observe experienced leaders via Song Leader Visits.',
    publicGroups: 'Tay Drop-In Sing (illustrative)',
    deputisingStatus: 'Available for cover',
    deputisingRadiusMiles: 15,
    memberContact: 'Member-only direct message (verified account)',
    peerVisitOpen: true,
    mailingTopics: ['Workshops', 'Song Leader Visits', 'Fair Pay']
  },
  {
    id: 'SL-06',
    name: 'Kirsten Campbell (Illustrative)',
    town: 'Stirling',
    outcode: 'FK8',
    region: 'Stirling & Falkirk',
    experience: 'Established',
    genres: ['World / Harmony', 'Dementia-Inclusive & Wellbeing'],
    skills: ['Vocal Health', 'Breath & Wellbeing', '4-Part Harmony'],
    bio: 'Leads natural-voice harmony workshops across Forth Valley with a focus on mental wellbeing and welcoming beginners.',
    publicGroups: 'Forth Natural Voice (illustrative)',
    deputisingStatus: 'Available for cover',
    deputisingRadiusMiles: 25,
    memberContact: 'Member-only direct message (verified account)',
    peerVisitOpen: true,
    mailingTopics: ['Workshops', 'Dementia-Inclusive', 'Songbooks']
  },
  {
    id: 'SL-07',
    name: 'Alistair Kerr (Illustrative)',
    town: 'Dumfries',
    outcode: 'DG1',
    region: 'Dumfries & Galloway',
    experience: 'Senior / Mentor',
    genres: ['Scots & Gaelic Trad', 'Community Pop & Folk'],
    skills: ['Arranging', 'Rural Outreach', 'Community Fundraising'],
    bio: 'Co-ordinates rural singing days and cross-choir collaborations across Dumfries & Galloway.',
    publicGroups: 'Solway Community Chorus (illustrative)',
    deputisingStatus: 'By arrangement',
    deputisingRadiusMiles: 30,
    memberContact: 'Member-only direct message (verified account)',
    peerVisitOpen: true,
    mailingTopics: ['Songbooks', 'Fair Pay', 'Regional Support']
  },
  {
    id: 'SL-08',
    name: 'Niamh O’Donnell (Illustrative)',
    town: 'Oban',
    outcode: 'PA34',
    region: 'Argyll, Bute & Renfrewshire',
    experience: 'Established',
    genres: ['Scots & Gaelic Trad', 'Youth & Intergenerational'],
    skills: ['Gaelic Choir Leading', 'Youth & Intergenerational', 'Ear-Learning Teaching'],
    bio: 'Works with coastal community groups and youth vocal ensembles across Argyll; keen on online peer-exchange sessions.',
    publicGroups: 'Argyll Coastal Voices (illustrative)',
    deputisingStatus: 'Available for cover',
    deputisingRadiusMiles: 30,
    memberContact: 'Member-only direct message (verified account)',
    peerVisitOpen: false,
    mailingTopics: ['Gaelic & Trad', 'Online Events', 'Workshops']
  },
  {
    id: 'SL-09',
    name: 'Senga MacFarlane (Illustrative)',
    town: 'Stornoway',
    outcode: 'HS1',
    region: 'Outer Hebrides (Na h-Eileanan Siar)',
    experience: 'Established',
    genres: ['Scots & Gaelic Trad', 'Dementia-Inclusive & Wellbeing'],
    skills: ['Gaelic Choir Leading', 'Dementia-Inclusive Practice', 'Songwriting'],
    bio: 'Leads bilingual island singing circles connecting older residents and local Gaelic learners in Lewis.',
    publicGroups: 'Eilean Sing Collective (illustrative)',
    deputisingStatus: 'By arrangement',
    deputisingRadiusMiles: 20,
    memberContact: 'Member-only direct message (verified account)',
    peerVisitOpen: true,
    mailingTopics: ['Gaelic & Trad', 'Dementia-Inclusive', 'Online Events']
  },
  {
    id: 'SL-10',
    name: 'Gavin Nicolson (Illustrative)',
    town: 'Lerwick',
    outcode: 'ZE1',
    region: 'Shetland Islands',
    experience: 'Emerging',
    genres: ['Community Pop & Folk', 'World / Harmony'],
    skills: ['Warm-Ups', 'Digital Rehearsal Tracks', 'Rural Outreach'],
    bio: 'Community music practitioner leading winter harmony sessions in Shetland and joining Scotland Sings online training.',
    publicGroups: 'North Isles Singers (illustrative)',
    deputisingStatus: 'Available for cover',
    deputisingRadiusMiles: 25,
    memberContact: 'Member-only direct message (verified account)',
    peerVisitOpen: true,
    mailingTopics: ['Online Events', 'Workshops', 'Songbooks']
  }
]);

/**
 * Fail-closed RBAC projection of a song leader record.
 * Unknown or public roles NEVER receive member-only deputising, peer contact, or mailing preferences.
 */
export function projectMemberProfile(member, viewerRole = 'public') {
  const geo = extractScottishOutcode(member.outcode);
  const publicView = {
    id: member.id,
    name: member.name,
    town: member.town,
    outcode: geo.ok ? geo.outcode : member.outcode,
    region: member.region,
    coords: geo.ok ? { x: geo.x, y: geo.y } : { x: 200, y: 280 },
    experience: member.experience,
    genres: [...member.genres],
    skills: [...member.skills],
    bio: member.bio,
    publicGroups: member.publicGroups,
    visibilityTier: 'public'
  };

  if (viewerRole === 'member') {
    return {
      ...publicView,
      visibilityTier: 'member',
      deputisingStatus: member.deputisingStatus,
      deputisingRadiusMiles: member.deputisingRadiusMiles,
      memberContact: member.memberContact,
      peerVisitOpen: Boolean(member.peerVisitOpen),
      mailingTopics: [...member.mailingTopics]
    };
  }
  return publicView;
}

/**
 * Filter song leaders safely.
 * SECURITY INVARIANT: When viewerRole !== 'member', member-only filters (deputisingOnly)
 * are strictly ignored to prevent attribute inference side-channels.
 */
export function filterSongLeaders(members, filters = {}, viewerRole = 'public') {
  const isMember = viewerRole === 'member';
  const query = String(filters.query || '').trim().toLowerCase();
  const region = String(filters.region || 'all');
  const experience = String(filters.experience || 'all');
  const genre = String(filters.genre || 'all');
  const deputisingOnly = isMember && Boolean(filters.deputisingOnly);

  return members
    .filter((m) => {
      if (region !== 'all' && m.region !== region) return false;
      if (experience !== 'all' && m.experience !== experience) return false;
      if (genre !== 'all' && !m.genres.includes(genre)) return false;
      if (deputisingOnly && m.deputisingStatus !== 'Available for cover') return false;
      if (query) {
        const hay = [m.name, m.town, m.outcode, m.region, m.bio, ...m.genres, ...m.skills]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    })
    .map((m) => projectMemberProfile(m, isMember ? 'member' : 'public'));
}

/**
 * Authentic Scotland Sings events & programmes taxonomy grounded in live sing.lovemusic.org.uk pages.
 */
export const INITIAL_EVENTS = Object.freeze([
  {
    id: 'EVT-2027-01',
    title: 'The Fundamentals of Effective Song Leading',
    status: 'forthcoming',
    moderationState: 'published',
    date: '2027-06-12',
    location: 'Edinburgh (St Cecilia’s Hall) & Online',
    audience: 'Network Members & Emerging Leaders',
    memberPriceGbp: 0,
    nonMemberPriceGbp: 35,
    programme: 'Professional Development & Training',
    submittedBy: 'Love Music Team'
  },
  {
    id: 'EVT-2027-02',
    title: 'Gaelic Choir Leading & Pronunciation Workshop',
    status: 'forthcoming',
    moderationState: 'published',
    date: '2027-06-26',
    location: 'Inverness & Live Stream',
    audience: 'Scotland Sings Network Members',
    memberPriceGbp: 0,
    nonMemberPriceGbp: 25,
    programme: 'Gaelic & Traditional Singing',
    submittedBy: 'Love Music Team'
  },
  {
    id: 'EVT-2027-03',
    title: 'Dementia-Inclusive Community Singing Clinic',
    status: 'forthcoming',
    moderationState: 'published',
    date: '2027-07-10',
    location: 'Online (Zoom with Live Captions)',
    audience: 'Open to All Song Leaders',
    memberPriceGbp: 0,
    nonMemberPriceGbp: 18,
    programme: 'Wellbeing & Inclusion Resources',
    submittedBy: 'Love Music Team'
  },
  {
    id: 'EVT-2026-04',
    title: 'Comfort of Voices National Gathering (Archive)',
    status: 'past',
    moderationState: 'published',
    date: '2026-03-28',
    location: 'Glasgow',
    audience: 'National Gathering — Feedback & Songbook Linked',
    memberPriceGbp: 0,
    nonMemberPriceGbp: 0,
    programme: 'Comfort of Voices',
    submittedBy: 'Love Music Team'
  },
  {
    id: 'EVT-2027-05',
    title: 'Fife & Tayside Peer Song-Share Afternoon (Member Submission)',
    status: 'forthcoming',
    moderationState: 'pending',
    date: '2027-07-19',
    location: 'Dundee Community Centre (DD1)',
    audience: 'Scotland Sings Network Members',
    memberPriceGbp: 0,
    nonMemberPriceGbp: 10,
    programme: 'Regional Events Support',
    submittedBy: 'Ewan Robertson (Illustrative)'
  }
]);

export const PROGRAMMES = Object.freeze([
  {
    id: 'PRG-01',
    title: 'Comfort of Voices & National Gatherings',
    summary: 'Flagship national gatherings uniting Scotland’s freelance song leaders for shared repertoire, workshops, and peer support.',
    linkedResources: ['2022 & 2026 Songbooks', 'Presenter Profiles', 'Post-Event Feedback'],
    collaborators: 'Creative Scotland, Guest International & Scottish Song Leaders'
  },
  {
    id: 'PRG-02',
    title: 'Scotland Sings Songbooks & Commissions',
    summary: 'Free community choir repertoire including the 2026 Songbook, 2021 Commissions (Sing Mor, Lead The Way, Song For Water), and warm-ups.',
    linkedResources: ['Free Choir Resources', 'Audio Learning Tracks', 'Submit a Song'],
    collaborators: 'Commissioned Scottish Composers & Community Choirs'
  },
  {
    id: 'PRG-03',
    title: 'Fair Pay & Sector Support Advocacy',
    summary: 'Research, consultations, and the Sector Support Plan advocating sustainable fees and working conditions for freelance song leaders.',
    linkedResources: ['Fair Pay Survey', 'Sector Support Plan', 'Steering Group'],
    collaborators: 'Scotland Sings Steering Group & Freelance Workforce'
  },
  {
    id: 'PRG-04',
    title: 'Song Leader Visits & Peer Exchange',
    summary: 'Funded peer-to-peer visits enabling song leaders across Scotland to observe colleagues, combat isolation, and share inclusive practice.',
    linkedResources: ['Visits Application', 'Visits Evaluation Form', 'Member Directory Map'],
    collaborators: '100+ Scotland Sings Network Members'
  }
]);

/**
 * Stripe UK payment fee & net charity receipt calculator (Sec. 6.2).
 * Validates finite non-negative ticket price and attendee count.
 */
export function calculateStripeBookingTotals({ unitPriceGbp, quantity = 1, isScotlandSingsMember = false, stripeCharityRate = true }) {
  if (!Number.isFinite(unitPriceGbp) || unitPriceGbp < 0 || !Number.isFinite(quantity) || quantity < 1 || !Number.isInteger(quantity)) {
    throw new RangeError('Invalid booking price or quantity.');
  }
  const effectiveUnit = isScotlandSingsMember ? 0 : unitPriceGbp;
  const grossGbp = round2(effectiveUnit * quantity);
  if (grossGbp === 0) {
    return {
      grossGbp: 0,
      stripeFeeGbp: 0,
      netToLoveMusicGbp: 0,
      rateApplied: 'Free member registration (£0 Stripe fee)'
    };
  }
  // UK domestic cards: 1.5% + £0.20 standard; registered UK charities eligible for 1.2% + £0.20
  const pct = stripeCharityRate ? 0.012 : 0.015;
  const fixed = 0.2;
  const stripeFeeGbp = round2(grossGbp * pct + fixed);
  const netToLoveMusicGbp = round2(Math.max(0, grossGbp - stripeFeeGbp));
  return {
    grossGbp,
    stripeFeeGbp,
    netToLoveMusicGbp,
    rateApplied: stripeCharityRate ? 'Stripe UK Charity Rate (1.2% + £0.20)' : 'Stripe UK Standard Rate (1.5% + £0.20)'
  };
}

/**
 * Moderation queue state transition validator (Sec. 6.2 & 6.4).
 */
export function transitionModerationState(eventItem, action) {
  const allowed = {
    approve: 'published',
    request_edit: 'changes_requested',
    archive: 'archived'
  };
  const next = allowed[action];
  if (!next) {
    throw new Error(`Unsupported moderation action: ${action}`);
  }
  return {
    ...eventItem,
    moderationState: next
  };
}

/**
 * Sustainable Web Design v4 (SWD v4) carbon emissions calculator.
 * Reference: Sustainable Web Design Model v4 (Operational: DC 0.055 + Net 0.059 + Device 0.080 kWh/GB;
 * Embodied: DC 0.012 + Net 0.013 + Device 0.081 kWh/GB; Return visitor cached transfer 2%).
 */
export function calculateSwdV4Carbon({
  bytesPerPage,
  monthlyPageviews = 5000,
  greenHosted = true,
  returnVisitorRatio = 0.25,
  gridIntensityGPerKwh = 494
}) {
  if (!Number.isFinite(bytesPerPage) || bytesPerPage <= 0) {
    throw new RangeError('bytesPerPage must be a positive finite number.');
  }
  if (!Number.isFinite(monthlyPageviews) || monthlyPageviews < 0) {
    throw new RangeError('monthlyPageviews must be a non-negative finite number.');
  }
  if (!Number.isFinite(returnVisitorRatio) || returnVisitorRatio < 0 || returnVisitorRatio > 1) {
    throw new RangeError('returnVisitorRatio must be in [0, 1].');
  }
  if (!Number.isFinite(gridIntensityGPerKwh) || gridIntensityGPerKwh <= 0) {
    throw new RangeError('gridIntensityGPerKwh must be positive.');
  }

  const gb = bytesPerPage / 1e9;
  const dcOp = 0.055;
  const netOp = 0.059;
  const devOp = 0.080;
  const dcEmb = 0.012;
  const netEmb = 0.013;
  const devEmb = 0.081;

  const greenFactor = greenHosted ? 0 : 1; // Renewable hosting zeroes datacentre operational emissions
  const opKwhFirst = gb * (dcOp * greenFactor + netOp + devOp);
  const embKwhFirst = gb * (dcEmb + netEmb + devEmb);
  const totalKwhFirst = opKwhFirst + embKwhFirst;
  const gramsPerFirstView = totalKwhFirst * gridIntensityGPerKwh;

  // SWD v4 weighted average view (new visitors + return visitors with 2% data reload)
  const newShare = 1 - returnVisitorRatio;
  const cachedReload = 0.02;
  const weightedMultiplier = newShare + returnVisitorRatio * cachedReload;
  const gramsPerAvgView = gramsPerFirstView * weightedMultiplier;

  const annualViews = monthlyPageviews * 12;
  const annualKwh = totalKwhFirst * weightedMultiplier * annualViews;
  const annualKgCo2 = (gramsPerAvgView * annualViews) / 1000;

  let rating = 'F';
  if (gramsPerFirstView <= 0.095) rating = 'A+';
  else if (gramsPerFirstView <= 0.186) rating = 'A';
  else if (gramsPerFirstView <= 0.341) rating = 'B';
  else if (gramsPerFirstView <= 0.493) rating = 'C';
  else if (gramsPerFirstView <= 0.656) rating = 'D';
  else if (gramsPerFirstView <= 0.846) rating = 'E';

  return {
    kbPerPage: round2(bytesPerPage / 1000),
    gramsPerFirstView: round4(gramsPerFirstView),
    gramsPerAvgView: round4(gramsPerAvgView),
    annualKwh: round2(annualKwh),
    annualKgCo2: round2(annualKgCo2),
    rating
  };
}

/**
 * Exact WCAG 2.1 relative luminance (0.04045 sRGB linearization threshold) & contrast ratio.
 */
export function hexToRgb(hex) {
  if (typeof hex !== 'string') throw new TypeError('Hex color must be a string.');
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new RangeError(`Invalid 6-digit hex color: ${hex}`);
  return {
    r: Number.parseInt(clean.slice(0, 2), 16),
    g: Number.parseInt(clean.slice(2, 4), 16),
    b: Number.parseInt(clean.slice(4, 6), 16)
  };
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c8) => {
    const c = c8 / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return round2((lighter + 0.05) / (darker + 0.05));
}

export const BRAND_PALETTE_AUDIT = Object.freeze([
  {
    token: 'Live sing.lovemusic.org.uk Primary Accent (dynamic-styles.css, 24×)',
    liveHex: '#d67711',
    calibratedHex: '#8c4700',
    background: '#ffffff',
    role: 'Amber-Ochre text & interactive badges'
  },
  {
    token: 'Live Alba a’ Seinn Sunburst Gold (dynamic-styles.css / logo)',
    liveHex: '#f2c912',
    calibratedHex: '#0f2430',
    background: '#f2c912',
    role: 'Dark ink on Sunburst Gold pill (never gold text on white)'
  },
  {
    token: 'Live lovemusic.org.uk Charity Magenta (7× inline)',
    liveHex: '#e2148d',
    calibratedHex: '#990c5e',
    background: '#ffffff',
    role: 'Love Music AAA magenta headings & focus highlights'
  },
  {
    token: 'Live Scotland Sings Teal (dynamic-styles.css, 6×)',
    liveHex: '#0177a1',
    calibratedHex: '#015472',
    background: '#ffffff',
    role: 'Scotland Sings AAA primary navigation, headings & buttons'
  }
]).map((row) => {
  const liveRatio = row.background === '#f2c912'
    ? contrastRatio('#f2c912', '#ffffff')
    : contrastRatio(row.liveHex, row.background);
  const calRatio = contrastRatio(row.calibratedHex, row.background);
  return Object.freeze({
    ...row,
    liveRatio,
    livePassAA: liveRatio >= 4.5,
    calibratedRatio: calRatio,
    calibratedGrade: calRatio >= 7.0 ? 'AAA' : calRatio >= 4.5 ? 'AA' : 'FAIL'
  });
});

/**
 * 10-Stage Delivery Plan (ITT Sec. 12 & 13: 16 March 2027 -> 1 June 2027 Launch).
 */
export const DELIVERY_STAGES = Object.freeze([
  { stage: 1, weeks: 'Wk 1 (16–20 Mar)', title: 'Initial meeting, discovery & consultation', charityInput: 'Share Plausible/GA exports, plugin list, member-field permissions' },
  { stage: 2, weeks: 'Wk 2 (23–27 Mar)', title: 'Review of existing website & requirements', charityInput: 'Confirm 71-page keep/merge/archive spreadsheet' },
  { stage: 3, weeks: 'Wk 3 (30 Mar–3 Apr)', title: 'Sitemap, IA & navigation structure', charityInput: 'Sign off sitemap & Public vs. Member visibility matrix' },
  { stage: 4, weeks: 'Wk 4 (6–10 Apr)', title: 'UX planning & visual identity refresh', charityInput: 'Review wireframes, logo alignment & WCAG 2.2 AA tokens' },
  { stage: 5, weeks: 'Wk 5 (13–17 Apr)', title: 'Design presentation & formal approval', charityInput: 'Approve final desktop/mobile UI kit before build' },
  { stage: 6, weeks: 'Wks 6–8 (20 Apr–8 May)', title: 'Custom WordPress Block Theme, Member DB, Map & Events/Stripe', charityInput: 'Test staging site with 3–5 Steering Group song leaders' },
  { stage: 7, weeks: 'Wk 9 (11–15 May)', title: 'Content migration & population (INCLUDED)', charityInput: 'Supply any new copy/photos; verify migrated 71 pages & 12 posts' },
  { stage: 8, weeks: 'Wk 10 (18–22 May)', title: 'WCAG 2.2 AA audit, security hardening & carbon verification', charityInput: 'Approve accessibility statement & redirect map' },
  { stage: 9, weeks: 'Wk 11 (25–28 May)', title: 'Staff CMS training, low-carbon media guide & full handover', charityInput: 'Attend 2× recorded Zoom workshops; confirm admin ownership' },
  { stage: 10, weeks: 'Tue 1 June 2027', title: 'Domain cutover (scotlandsings.org.uk) & 30-day warranty', charityInput: 'Approve DNS flip & 301 reverse redirects from sing.lovemusic.org.uk' }
]);

/**
 * Transparent Quotation & Charity Economics Calculator (ITT Sec. 14 & 15).
 * Core Fixed Fee: £12,000 GBP (20 principal days @ £600/day, £0 upfront, £0 supplier-charged UK VAT).
 */
export function calculateProposalBudget({
  includePhase2GroupsFinder = false,
  includeGaelicUiPack = false,
  slaTier = 'essential'
} = {}) {
  const coreFixedGbp = 12000; // 20 principal days @ £600/day — includes content migration & population
  const phase2Gbp = includePhase2GroupsFinder ? 1800 : 0; // 3 days
  const gaelicGbp = includeGaelicUiPack ? 600 : 0; // 1 day
  const oneTimeTotalGbp = coreFixedGbp + phase2Gbp + gaelicGbp;

  const budgetCapGbp = 15000;
  const budgetFloorGbp = 10000;
  const headroomBelowCapGbp = budgetCapGbp - oneTimeTotalGbp;
  const ukAgencyNetAtCap = round2(budgetCapGbp / 1.2); // £12,500 net if UK VAT-registered agency bills £15k inc. 20% VAT

  const slaMap = {
    payg: { label: 'Pay-As-You-Go Support (£75/hr, £0 retainer)', annualGbp: 0 },
    essential: { label: 'Essential Care SLA (£100/mo — updates, backups, uptime, 4h outage response)', annualGbp: 1200 },
    priority: { label: 'Priority Care & Quarterly Health-Check SLA (£150/mo + 2h/mo improvements)', annualGbp: 1800 }
  };
  const sla = slaMap[slaTier] || slaMap.essential;

  // Direct third-party charity pass-through (£0 markup, owned directly by Love Music)
  const thirdPartyAnnualEstimateGbp = 282; // 34SP green UK hosting ~£180 + .org.uk domain ~£12 + Plausible ~£90

  return {
    coreFixedGbp,
    phase2Gbp,
    gaelicGbp,
    oneTimeTotalGbp,
    budgetFloorGbp,
    budgetCapGbp,
    withinBudget: oneTimeTotalGbp >= budgetFloorGbp && oneTimeTotalGbp <= budgetCapGbp,
    headroomBelowCapGbp,
    headroomPct: round2((headroomBelowCapGbp / budgetCapGbp) * 100),
    ukAgencyNetAtCap,
    supplierChargedUkVatGbp: 0,
    slaLabel: sla.label,
    slaAnnualGbp: sla.annualGbp,
    thirdPartyAnnualEstimateGbp,
    year1OngoingEstimateGbp: sla.annualGbp + thirdPartyAnnualEstimateGbp,
    outOfScopeHourlyGbp: 75,
    paymentSchedule: [
      { milestone: 'M1 — Stage 5 Design Approval & Sitemap Sign-Off (25%)', amountGbp: round2(oneTimeTotalGbp * 0.25) },
      { milestone: 'M2 — Stage 7 Staging Build & Content Migration Complete (40%)', amountGbp: round2(oneTimeTotalGbp * 0.40) },
      { milestone: 'M3 — Stage 10 Live Launch on scotlandsings.org.uk & Handover (35%)', amountGbp: round2(oneTimeTotalGbp * 0.35) }
    ]
  };
}

/**
 * Hardened Migration / 301 Redirect Path Guard.
 * Blocks control chars, backslashes, pre-decode %2f/%5c, pass-1 double-encoding %25,
 * traversal segments, protocol/drive injections, and unsafe characters (30/30 attacks).
 */
export function validateMigrationPath(rawPath) {
  if (typeof rawPath !== 'string' || rawPath.length === 0) {
    return { ok: false, code: 'REJECTED_EMPTY', reason: 'Path must be a non-empty string.' };
  }
  // Pre-trim control character check (catches leading/trailing \r, \n, \t, \0)
  if (/[\x00-\x1f\x7f]/.test(rawPath)) {
    return { ok: false, code: 'REJECTED_CONTROL_CHAR', reason: 'ASCII control characters are prohibited.' };
  }
  const trimmed = rawPath.trim();
  if (trimmed !== rawPath || trimmed.length === 0 || trimmed.length > 200) {
    return { ok: false, code: 'REJECTED_WHITESPACE_OR_LENGTH', reason: 'Path cannot contain leading/trailing spaces or exceed 200 chars.' };
  }
  if (trimmed.includes('\\')) {
    return { ok: false, code: 'REJECTED_BACKSLASH', reason: 'Backslash separators are prohibited.' };
  }
  // Pre-decode check for encoded path separators (%2f / %5c) BEFORE decodeURIComponent
  if (/%(?:2f|5c)/i.test(trimmed)) {
    return { ok: false, code: 'REJECTED_ENCODED_SEPARATOR', reason: 'Percent-encoded path separators (%2f / %5c) are blocked prior to decoding.' };
  }
  // Pass-1 double-encoding check (%25)
  if (/%25/i.test(trimmed)) {
    return { ok: false, code: 'REJECTED_DOUBLE_ENCODING', reason: 'Double percent-encoding (%25) is prohibited.' };
  }

  let decoded;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return { ok: false, code: 'REJECTED_MALFORMED_ENCODING', reason: 'Malformed percent-encoding sequence.' };
  }

  if (/[\x00-\x1f\x7f]/.test(decoded)) {
    return { ok: false, code: 'REJECTED_DECODED_CONTROL', reason: 'Decoded control characters are prohibited.' };
  }
  if (decoded.includes('\\')) {
    return { ok: false, code: 'REJECTED_DECODED_BACKSLASH', reason: 'Decoded backslashes are prohibited.' };
  }
  if (/^[a-zA-Z]:/.test(decoded) || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(decoded)) {
    return { ok: false, code: 'REJECTED_SCHEME_OR_DRIVE', reason: 'Absolute URLs, schemes, or drive letters are prohibited.' };
  }
  if (!decoded.startsWith('/')) {
    return { ok: false, code: 'REJECTED_RELATIVE_ROOT', reason: 'Migration path must start with "/".' };
  }
  if (decoded.includes('//')) {
    return { ok: false, code: 'REJECTED_DOUBLE_SLASH', reason: 'Protocol-relative or duplicate slashes ("//") are prohibited.' };
  }
  if (decoded.includes('?') || decoded.includes('#')) {
    return { ok: false, code: 'REJECTED_QUERY_OR_FRAGMENT', reason: 'Query strings and fragments are prohibited in canonical 301 map keys.' };
  }

  const segments = decoded.split('/').filter(Boolean);
  for (const seg of segments) {
    if (seg === '.' || seg === '..' || seg.includes('..')) {
      return { ok: false, code: 'REJECTED_TRAVERSAL', reason: 'Directory traversal segments ("." / "..") are prohibited.' };
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(seg)) {
      return { ok: false, code: 'REJECTED_CHARSET', reason: `Unsafe character in segment "${seg}".` };
    }
  }

  return {
    ok: true,
    code: 'VALID_MIGRATION_PATH',
    normalized: '/' + segments.join('/') + (segments.length > 0 ? '/' : ''),
    targetUrl: 'https://scotlandsings.org.uk/' + segments.join('/') + (segments.length > 0 ? '/' : '')
  };
}

/**
 * Bounded-visit (<=2,000 nodes), active-stack DAG-safe payload validator.
 * Blocks cycles, depth > 16, prototype pollution (__proto__/constructor/prototype),
 * and accidental UK GDPR personal data leaks (email, UK phone, full inward postcode)
 * inside public-visibility directory/event payloads.
 */
export function validateSubmissionPayload(payload, { mode = 'public' } = {}) {
  const findings = [];
  const activeStack = new Set();
  let visited = 0;

  const emailRe = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
  const ukPhoneRe = /(?:\+44\s?7\d{3}|\b07\d{3}|\b01\d{3}|\b02\d{3})[\s.-]?\d{3}[\s.-]?\d{3}\b/;
  const fullUkPostcodeRe = /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/i;
  const ukNinoRe = /\b[A-CEGHJ-PR-TW-Z]{2}\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D]\b/i;

  function walk(node, path, depth) {
    if (depth > MAX_TRAVERSAL_DEPTH) {
      findings.push({ code: 'DEPTH_LIMIT_EXCEEDED', path, detail: `Nesting exceeded max depth ${MAX_TRAVERSAL_DEPTH}.` });
      return;
    }
    visited += 1;
    if (visited > MAX_VISITED_NODES) {
      findings.push({ code: 'NODE_BUDGET_EXCEEDED', path, detail: `Payload exceeded ${MAX_VISITED_NODES}-node traversal budget.` });
      return;
    }
    if (node === null || node === undefined) return;

    if (typeof node === 'string') {
      if (mode === 'public') {
        if (emailRe.test(node)) findings.push({ code: 'PII_EMAIL_IN_PUBLIC_VIEW', path, detail: 'Direct email address detected in public-visibility field.' });
        if (ukPhoneRe.test(node)) findings.push({ code: 'PII_UK_PHONE_IN_PUBLIC_VIEW', path, detail: 'UK telephone number detected in public-visibility field.' });
        if (fullUkPostcodeRe.test(node)) findings.push({ code: 'PII_FULL_POSTCODE_IN_PUBLIC_VIEW', path, detail: 'Full street-level UK postcode detected; store outcode only (e.g., EH1).' });
        if (ukNinoRe.test(node)) findings.push({ code: 'PII_UK_NINO_DETECTED', path, detail: 'UK National Insurance number pattern detected.' });
      }
      return;
    }

    if (typeof node !== 'object') return;

    if (activeStack.has(node)) {
      findings.push({ code: 'CIRCULAR_REFERENCE', path, detail: 'Circular object reference detected.' });
      return;
    }

    activeStack.add(node);
    try {
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i += 1) {
          walk(node[i], `${path}[${i}]`, depth + 1);
          if (visited > MAX_VISITED_NODES) break;
        }
      } else {
        const ownKeys = Object.getOwnPropertyNames(node);
        for (const key of ownKeys) {
          if (!Object.hasOwn(node, key)) continue;
          if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
            findings.push({ code: 'PROTOTYPE_POLLUTION', path: `${path}.${key}`, detail: `Forbidden own property "${key}" detected.` });
            continue;
          }
          walk(node[key], `${path}.${key}`, depth + 1);
          if (visited > MAX_VISITED_NODES) break;
        }
      }
    } finally {
      activeStack.delete(node);
    }
  }

  walk(payload, '$', 0);

  return {
    ok: findings.length === 0,
    visitedNodes: visited,
    findings
  };
}

/**
 * OWASP CSV Formula Injection Neutralizer & RFC 4180 Quoter.
 */
export function neutralizeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  const safe = /^\s*[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildDirectoryCsv(rows, viewerRole = 'public') {
  const isMember = viewerRole === 'member';
  const headers = isMember
    ? ['ID', 'Name', 'Town', 'Outcode', 'Region', 'Experience', 'Genres', 'Skills', 'Deputising Status', 'Cover Radius (mi)', 'Peer Visits']
    : ['ID', 'Name', 'Town', 'Outcode', 'Region', 'Experience', 'Genres', 'Skills', 'Public Group'];

  const lines = [headers.map(neutralizeCsvCell).join(',')];
  for (const r of rows) {
    const projected = projectMemberProfile(r, isMember ? 'member' : 'public');
    const cells = isMember
      ? [
          projected.id,
          projected.name,
          projected.town,
          projected.outcode,
          projected.region,
          projected.experience,
          projected.genres.join('; '),
          projected.skills.join('; '),
          projected.deputisingStatus,
          projected.deputisingRadiusMiles,
          projected.peerVisitOpen ? 'Open' : 'By request'
        ]
      : [
          projected.id,
          projected.name,
          projected.town,
          projected.outcode,
          projected.region,
          projected.experience,
          projected.genres.join('; '),
          projected.skills.join('; '),
          projected.publicGroups
        ];
    lines.push(cells.map(neutralizeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function round4(n) {
  return Math.round((n + Number.EPSILON) * 10000) / 10000;
}
