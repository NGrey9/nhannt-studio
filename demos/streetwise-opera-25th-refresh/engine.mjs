/**
 * Streetwise Opera (UK Registered Charity No. 1092931)
 * 25th Anniversary Brand Refresh, Digital Archive & Enthuse Giving Engine
 * Pure zero-dependency ESM logic:
 *  1. Exact WCAG 2.1 sRGB contrast math (0.04045 threshold) + live streetwiseopera.org palette audit
 *  2. Enthuse Individual Giving & Changemakers Gift Aid (+25%) impact calculator
 *  3. 25-Year NLHF Digital Archive & Programmes search + OWASP-safe CSV export
 *  4. Live 19-CPT JetEngine consolidation map & Elementor asset-bloat telemetry
 *  5. Hardened 301 redirect resolver rescuing 9 live 404 shortcuts (zero open-redirect / double-encoding bypasses)
 *  6. 5-Phase £18,000 GBP budget & cross-border 0% UK VAT advantage calculator
 */

export const EMPIRICAL_AUDIT_STREETWISE = Object.freeze({
  domain: 'streetwiseopera.org',
  charityNumber: '1092931',
  auditedDate: '2026-12-27',
  homepageHtmlBytes: 209980,
  homepageScripts: 61,
  homepageExtScripts: 37,
  homepageCss: 52,
  homepageElementorAssets: 47,
  homepageJetAssets: 23,
  volunteerPageScripts: 131,
  volunteerPageExtScripts: 47,
  volunteerPageCss: 46,
  homepageRawH1: 'Home',
  uniqueHtmlPagesAudited: 13,
  skipLinksFound: 0,
  imagesAudited: 128,
  missingAltAttr: 13,
  emptyAltAttr: 59,
  missingOrEmptyAlt: 72,
  missingAltPct: 56.3,
  getInvolvedMissingOrEmptyAlt: 15,
  getInvolvedTotalImgs: 17,
  securityHeadersPresent: 1,
  securityHeadersPresentList: ['X-Content-Type-Options: nosniff'],
  securityHeadersChecked: 6,
  exposedWpRestUsers: 12,
  ga4Property: 'G-05K6HB4MYQ',
  enthuseDonateUrl: 'https://streetwiseopera.enthuse.com/donate#!/',
  enthuseChangemakerUrl: 'https://streetwiseopera.enthuse.com/becomeachangemaker#!/',
  wpInventory: {
    pages: 230,
    posts: 222,
    media: 2444,
    jetEngineCptCount: 19,
    jetEngineCpts: [
      'projects', 're-discover-events', 'artists', 'repertoire', 'sesound-actions',
      'resound-events', 'resound-blog', 'instagram', 'portraits', 'session-links',
      'session-videos', 'session', 'vacancy', 'bio', 'region', 'team-member',
      'production', 'review', 'event'
    ]
  },
  missing404Paths: [
    '/what-we-do/', '/productions/', '/performances/', '/workshops/',
    '/our-history/', '/archive/', '/accessibility/', '/accessibility-statement/', '/tickets/'
  ]
});

export const CORE_VALUES_AND_PRINCIPLES = Object.freeze([
  {
    principle: '01 / Performer-Led Dignity & Pride',
    values: 'Ambition · Staying true',
    beforeCopy: 'Generic homepage H1 ("Home") & scattered legacy project pages that hide performer voices.',
    afterCopy: 'Lead every page with co-created operatic excellence and lived-experience pride — never charity pity.'
  },
  {
    principle: '02 / Bridge Arts & Homelessness Explicitly',
    values: 'Creativity · Generosity',
    beforeCopy: 'Funders & donors struggle to tell whether Streetwise is a venue opera house or a homelessness service.',
    afterCopy: 'Make our dual impact unmistakable within 5 seconds: world-class co-created opera + evidence-backed wellbeing recovery.'
  },
  {
    principle: '03 / Story Before Transaction (Enthuse Funnel)',
    values: 'Collaboration · Fun',
    beforeCopy: 'Clicking /donate/ immediately redirects off-site to Enthuse before showing impact, Gift Aid, or Changemaker perks.',
    afterCopy: 'Warm on-site Giving Hub explains 25th-anniversary impact & +25% Gift Aid first, then hands off seamlessly to Enthuse.'
  },
  {
    principle: '04 / Inclusive Access for Every Voice',
    values: 'Always learning · Generosity',
    beforeCopy: '0/13 skip links, 56.3% missing/empty alt tags, 70 Elementor+Jet assets per load, failing yellow/green contrast.',
    afterCopy: 'Native WCAG 2.2 AA typography, calibrated AA/AAA brand tokens, lean Elementor Global Kit, and calm mobile readability.'
  }
]);

export const BRAND_CONTRAST_AUDIT = Object.freeze([
  { token: 'Signature Magenta', hex: '#E60064', bg: '#FFFFFF', replacementName: 'Stage Crimson / Deep Ruby', replacementHex: '#B80050', replacementBg: '#FFFFFF', role: 'Keep #E60064 for bold display bars; use #B80050 (6.66:1 AA+) or #A30047 (7.93:1 AAA) for links, buttons & tinted cards' },
  { token: 'Legacy Spotlight Yellow', hex: '#FFCB05', bg: '#FFFFFF', replacementName: 'Warm Spotlight Ochre (Light) / #FFCB05 on #4B0E38', replacementHex: '#8A5300', replacementBg: '#FFFFFF', role: 'Never set #FFCB05 on white (1.52:1); use #FFCB05 strictly on #4B0E38 Deep Plum (9.72:1 AAA) and #8A5300 on light surfaces' },
  { token: 'Legacy Workshop Green', hex: '#61A229', bg: '#FFFFFF', replacementName: 'Workshop Sage', replacementHex: '#2E6014', replacementBg: '#FFFFFF', role: 'Programme availability badges, London/Manchester/Nottingham workshop tags & success confirmations' },
  { token: 'Legacy Muted Slate', hex: '#ABB8C3', bg: '#FFFFFF', replacementName: 'Stage Slate', replacementHex: '#3E3342', replacementBg: '#FFFFFF', role: 'Archive dates, captions, metadata labels & footer legal/charity disclosures (No. 1092931)' }
]);

export const AUDIENCE_JOURNEYS = Object.freeze([
  {
    id: 'aud-donors',
    audience: 'donors',
    label: 'Individual Donors & Changemakers',
    headline: 'Fund life-changing workshops & our 25th Anniversary',
    summary: 'See exactly how monthly Changemaker gifts and single donations fund singing workshops in London, Manchester & Nottingham — with +25% UK Gift Aid explained before Enthuse checkout.',
    ctaLabel: 'Jump to Enthuse Giving Calculator',
    target: '#giving-calc',
    tag: 'Primary Growth Priority (Brief p.7)'
  },
  {
    id: 'aud-participants',
    audience: 'participants',
    label: 'Performers & Frontline Participants',
    headline: 'Join a welcoming singing workshop near you',
    summary: 'Plain-English, calm, mobile-friendly workshop schedules for London, Manchester & Nottingham plus Opera Pioneers, Streetsong and Opera Futures pathways — zero jargon.',
    ctaLabel: 'Explore Programmes & Cities',
    target: 'archive',
    tag: 'London · Manchester · Nottingham'
  },
  {
    id: 'aud-funders',
    audience: 'funders',
    label: 'Trusts, Foundations & Heritage Partners',
    headline: 'Arts excellence + measurable homelessness impact',
    summary: 'Clear evidence hub uniting our robust wellbeing evaluation outcomes, National Lottery Heritage Fund 25-year digital archive, and EDI commitment so funders see both halves of our mission.',
    ctaLabel: 'Inspect 25-Year Archive & Impact',
    target: 'archive',
    tag: 'NLHF 25th Anniversary Funded'
  },
  {
    id: 'aud-sector',
    audience: 'sector',
    label: 'Arts & Homelessness Sector Peers',
    headline: 'Co-creation partnerships, careers & frontline outreach',
    summary: 'Connect with Streetsong (commissioned by The Connection at St Martin’s), Opera Futures frontline sessions, and artistic collaborations with world-class composers and directors.',
    ctaLabel: 'View Sector Partnerships',
    target: 'archive',
    tag: 'Non-Venue-Based National Company'
  }
]);

export const ARCHIVE_AND_PROGRAMMES = Object.freeze([
  { id: 'sw-2027-25th', year: '2027', track: '25-Year Archive', city: 'National', title: '25th Anniversary Production (Summer 2027)', summary: 'Ambitious milestone operatic production celebrating 25 years of performer-led co-creation and looking boldly into Streetwise Opera’s future.', cptTarget: 'production (Unified JetEngine CPT)', status: 'Featured Launch Hub' },
  { id: 'sw-nlhf-arch', year: '2002–2027', track: '25-Year Archive', city: 'National', title: 'National Lottery Heritage Fund 25-Year Digital Archive & Exhibition', summary: 'Searchable multi-media archive preserving 25 years of performer portraits, repertoire, reviews, and oral histories across 19 consolidated JetEngine records.', cptTarget: 'archive_item (Unified JetEngine CPT)', status: 'NLHF Funded Milestone' },
  { id: 'sw-pioneers', year: '2026–2027', track: 'Frontline & Pioneers', city: 'National', title: 'Opera Pioneers Mentored Careers Programme', summary: 'Short mentored pathway helping people with lived experience of homelessness take their first steps into opera, arts, and heritage careers.', cptTarget: 'programme (Unified JetEngine CPT)', status: 'Active Intake' },
  { id: 'sw-streetsong', year: '2026–2027', track: 'Frontline & Pioneers', city: 'London', title: 'Streetsong — Street Outreach Reimagined', summary: 'Commissioned by The Connection at St Martin’s, pairing composers with frontline engagement teams so people rough sleeping express themselves through song.', cptTarget: 'programme (Unified JetEngine CPT)', status: 'Active Frontline Outreach' },
  { id: 'sw-futures', year: '2027', track: 'Frontline & Pioneers', city: 'London, Manchester & Nottingham', title: 'Opera Futures — Employment & Confidence Sessions', summary: 'Frontline homelessness sessions using operatic breath, voice, and stagecraft techniques to build communication skills for participants moving into employment.', cptTarget: 'programme (Unified JetEngine CPT)', status: 'Launching Q1 2027' },
  { id: 'sw-wk-lon', year: 'Weekly', track: 'Workshops & Cities', city: 'London', title: 'London Singing & Creative Workshops', summary: 'Weekly welcoming creative workshops in Central London empowering performers recovering from homelessness to rebuild confidence and social networks.', cptTarget: 'workshop_session + region', status: 'Open Weekly' },
  { id: 'sw-wk-man', year: 'Weekly', track: 'Workshops & Cities', city: 'Manchester', title: 'Manchester Singing & Creative Workshops', summary: 'Collaborative vocal and creative sessions partnering with leading northern arts organisations and homelessness recovery centres.', cptTarget: 'workshop_session + region', status: 'Open Weekly' },
  { id: 'sw-wk-not', year: 'Weekly', track: 'Workshops & Cities', city: 'Nottingham', title: 'Nottingham Singing & Creative Workshops', summary: 'Weekly singing, storytelling, and ensemble workshops connecting participants with professional artists and peer communities.', cptTarget: 'workshop_session + region', status: 'Open Weekly' }
]);

export const JETENGINE_CONSOLIDATION = Object.freeze([
  { legacyCpts: 'projects, production, repertoire, review', targetSchema: 'production & archive_item', benefit: 'Unifies 25-year repertoire, reviews, and productions into one filterable NLHF Digital Archive with clean taxonomies.' },
  { legacyCpts: 'event, resound-events, re-discover-events', targetSchema: 'event (with Programme taxonomy)', benefit: 'Eliminates 3 overlapping event post types so staff publish performances once and display across Whats On & city pages.' },
  { legacyCpts: 'session, session-links, session-videos, sesound-actions', targetSchema: 'workshop_session (fixes sesound typo)', benefit: 'Consolidates 4 fragmented workshop/session CPTs and retires the typo slug while preserving 301 links.' },
  { legacyCpts: 'artists, bio, team-member, portraits', targetSchema: 'person (Role taxonomy: Performer/Artist/Staff)', benefit: 'Single JetEngine relation links performers, composers, and portraits cleanly to 25-year archive records.' },
  { legacyCpts: 'resound-blog, instagram', targetSchema: 'Native WP Posts + lightweight embed', benefit: 'Removes heavy social-feed CPT bloat that contributed to 61–131 scripts per page.' },
  { legacyCpts: 'region, vacancy', targetSchema: 'region taxonomy + vacancy CPT', benefit: 'Converts static region CPT into fast relational taxonomy for London, Manchester & Nottingham filtering.' }
]);

export const REDIRECT_MAP = Object.freeze({
  '/what-we-do/': { target: '/about/#our-work', code: 301, reason: 'Rescues visitor 404 to mission, workshops & frontline programmes hub' },
  '/productions/': { target: '/whats-on/#productions', code: 301, reason: 'Rescues opera-goer 404 to 25th Anniversary & repertoire showcase' },
  '/performances/': { target: '/whats-on/', code: 301, reason: 'Rescues audience 404 to live What’s On performances calendar' },
  '/workshops/': { target: '/get-involved/#workshops', code: 301, reason: 'Rescues participant 404 to London, Manchester & Nottingham workshops' },
  '/our-history/': { target: '/history/', code: 301, reason: 'Canonicalizes history inquiry to 25-Year NLHF Heritage & History hub' },
  '/archive/': { target: '/history/#digital-archive', code: 301, reason: 'Routes researchers & funders to 25-Year Digital Archive & Exhibition' },
  '/accessibility/': { target: '/accessibility-statement/', code: 301, reason: 'Routes assistive-tech visitors to new WCAG 2.2 AA Accessibility Statement' },
  '/accessibility-statement/': { target: '/about/accessibility-statement/', code: 301, reason: 'Canonical accessibility statement & barrier-reporting page' },
  '/tickets/': { target: '/whats-on/#tickets', code: 301, reason: 'Rescues ticket seeker 404 to upcoming performances & booking links' },
  '/donate/': { target: '/support-us/#enthuse-giving', code: 301, reason: 'Replaces abrupt off-site Enthuse jump with story-first Gift Aid Giving Hub' }
});

export function parseHexColor(hex) {
  if (typeof hex !== 'string') return null;
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const n = parseInt(clean, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, normalized: `#${clean.toUpperCase()}` };
}

export function relativeLuminance(rgb) {
  const lin = [rgb.r, rgb.g, rgb.b].map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function computeWcagContrast(fgHex, bgHex) {
  const fg = parseHexColor(fgHex);
  const bg = parseHexColor(bgHex);
  if (!fg || !bg) {
    return { valid: false, error: 'Enter valid 6-digit hex colors (e.g., #B80050 and #FFFFFF).' };
  }
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const raw = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  const ratio = Math.round(raw * 100) / 100;
  return {
    valid: true,
    fg: fg.normalized,
    bg: bg.normalized,
    ratio,
    ratioText: `${ratio.toFixed(2)}:1`,
    passAALarge: raw >= 3.0,
    passAANormal: raw >= 4.5,
    passAAA: raw >= 7.0,
    grade: raw >= 7.0 ? 'AAA' : raw >= 4.5 ? 'AA' : raw >= 3.0 ? 'AA Large Only' : 'FAIL'
  };
}

/**
 * Enthuse Individual Donor & UK Gift Aid (+25%) Calculator.
 */
export function calculateEnthuseGift({ amountGbp = 25, frequency = 'monthly', ukGiftAid = true } = {}) {
  const amt = Math.max(5, Math.min(10000, Math.round((Number(amountGbp) || 25) * 100) / 100));
  const isMonthly = frequency === 'monthly';
  const giftAidBonus = ukGiftAid ? Math.round(amt * 0.25 * 100) / 100 : 0;
  const totalPerGift = Math.round((amt + giftAidBonus) * 100) / 100;
  const annualImpact = isMonthly ? Math.round(totalPerGift * 12 * 100) / 100 : totalPerGift;

  let impactStatement = 'Helps provide sheet music, lyric sheets, and welcoming refreshments at a weekly workshop.';
  if (annualImpact >= 300) {
    impactStatement = 'Helps sustain a full term of singing and creative workshops across London, Manchester, or Nottingham.';
  } else if (annualImpact >= 100) {
    impactStatement = 'Helps fund artist facilitation and vocal coaching for performers preparing for the 25th Anniversary stage.';
  }

  return {
    amountGbp: amt,
    frequency: isMonthly ? 'monthly' : 'single',
    ukGiftAid: Boolean(ukGiftAid),
    giftAidBonus,
    totalPerGift,
    annualImpact,
    enthuseUrl: isMonthly
      ? EMPIRICAL_AUDIT_STREETWISE.enthuseChangemakerUrl
      : EMPIRICAL_AUDIT_STREETWISE.enthuseDonateUrl,
    impactStatement
  };
}

export function filterArchive({ track = 'all', city = 'all', query = '' } = {}) {
  const tr = String(track || 'all').toLowerCase();
  const ci = String(city || 'all').toLowerCase();
  const q = String(query || '').trim().toLowerCase();
  return ARCHIVE_AND_PROGRAMMES.filter((item) => {
    const trOk = tr === 'all' || item.track.toLowerCase() === tr;
    const ciOk = ci === 'all' || item.city.toLowerCase().includes(ci);
    if (!trOk || !ciOk) return false;
    if (!q) return true;
    const hay = `${item.title} ${item.summary} ${item.city} ${item.track} ${item.year} ${item.cptTarget}`.toLowerCase();
    return hay.includes(q);
  });
}

/**
 * OWASP-hardened CSV exporter: neutralizes /^\s*[=+\-@\t\r]/ BEFORE flattening CR/LF.
 */
export function sanitizeCsvCell(value) {
  const raw = value === null || value === undefined ? '' : String(value);
  const needsPrefix = /^\s*[=+\-@\t\r]/.test(raw);
  const flattened = raw.replace(/\r?\n/g, ' ');
  const safe = needsPrefix ? `'${flattened}` : flattened;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportArchiveCsv(items) {
  const list = Array.isArray(items) ? items : [];
  const head = ['ID', 'Year', 'Track', 'City', 'Title', 'JetEngine CPT Target', 'Status'].map(sanitizeCsvCell).join(',');
  const rows = list.map((r) => [r.id, r.year, r.track, r.city, r.title, r.cptTarget, r.status].map(sanitizeCsvCell).join(','));
  return [head, ...rows].join('\n');
}

/**
 * Hardened 301 Redirect Resolver for Streetwise Opera.
 * Rejects control chars, backslashes, schemes (:), protocol-relative (//),
 * traversal (..), and pass-1 double-encoding payloads (/%252f).
 */
export function resolveStreetwiseRedirect(rawPath) {
  if (typeof rawPath !== 'string') return { ok: false, code: 400, reason: 'REJECTED_INVALID_TYPE' };
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > 512) return { ok: false, code: 400, reason: 'REJECTED_EMPTY_OR_TOO_LONG' };
  if (/[\x00-\x1f\x7f\\]/.test(trimmed)) return { ok: false, code: 400, reason: 'REJECTED_CONTROL_OR_BACKSLASH' };
  if (!/^\/(?![\\/])/.test(trimmed)) return { ok: false, code: 400, reason: 'REJECTED_NON_RELATIVE' };
  if (trimmed.includes(':') || trimmed.includes('//')) return { ok: false, code: 400, reason: 'REJECTED_SCHEME_OR_PROTOCOL_RELATIVE' };

  let decoded;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return { ok: false, code: 400, reason: 'REJECTED_MALFORMED_ENCODING' };
  }
  if (/%[0-9a-f]{2}/i.test(decoded)) return { ok: false, code: 400, reason: 'REJECTED_DOUBLE_ENCODING' };
  if (/[\x00-\x1f\x7f\\]/.test(decoded) || !/^\/(?![\\/])/.test(decoded)) return { ok: false, code: 400, reason: 'REJECTED_POST_DECODE_UNSAFE' };
  if (decoded.includes(':') || decoded.includes('//') || /(^|\/)\.\.(\/|$)/.test(decoded)) return { ok: false, code: 400, reason: 'REJECTED_TRAVERSAL_OR_SCHEME' };

  const pathOnly = decoded.split(/[?#]/)[0];
  const normalized = pathOnly.endsWith('/') ? pathOnly.toLowerCase() : `${pathOnly.toLowerCase()}/`;
  if (Object.prototype.hasOwnProperty.call(REDIRECT_MAP, normalized)) {
    const e = REDIRECT_MAP[normalized];
    return { ok: true, code: e.code, input: trimmed, target: e.target, reason: e.reason };
  }
  return { ok: true, code: 200, input: trimmed, target: pathOnly, reason: 'Safe canonical path on streetwiseopera.org' };
}

/**
 * 5-Phase £18,000 GBP Budget & Cross-Border 0% UK VAT Calculator.
 */
export function calculateStreetwiseBudget({ includeAnnualCare = false } = {}) {
  const phases = [
    { phase: 'Phase 1: Mission, Vision & 7-Value Discovery Workshops', days: 4, gbp: 2400 },
    { phase: 'Phase 2: Creative Principles, 4 Audience Journeys & Tone of Voice', days: 4, gbp: 2400 },
    { phase: 'Phase 3: 25th-Anniversary Brand Refresh (Logo, AA/AAA Palette, Type)', days: 6, gbp: 3600 },
    { phase: 'Phase 4: WordPress + Elementor + JetEngine Refresh, Enthuse & WCAG QA', days: 12, gbp: 7200 },
    { phase: 'Phase 5: Launch, Brand & Elementor Toolkit, Staff Training & 60d Care', days: 4, gbp: 2400 }
  ];
  const totalDays = phases.reduce((a, p) => a + p.days, 0);
  const coreFeeGbp = phases.reduce((a, p) => a + p.gbp, 0);
  const ceilingGbp = 19000;
  const headroomGbp = ceilingGbp - coreFeeGbp;
  const ukVatRatePct = 0; // Cross-border B2B services exported from Vietnam
  const ukAgencyVatCostAtCeiling = Math.round((ceilingGbp - ceilingGbp / 1.2) * 100) / 100; // £3,166.67
  const optionalAnnualCareGbp = includeAnnualCare ? 2400 : 0;
  return {
    phases,
    totalDays,
    dayRateGbp: 600,
    coreFeeGbp,
    ceilingGbp,
    headroomGbp,
    ukVatRatePct,
    ukAgencyVatCostAtCeiling,
    optionalAnnualCareGbp,
    year1TotalGbp: coreFeeGbp + optionalAnnualCareGbp,
    milestonesGbp: [4500, 4500, 6300, 2700] // 25% / 25% / 35% / 15% = £18,000
  };
}
