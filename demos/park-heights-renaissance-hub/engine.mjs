// Park Heights Renaissance (boldnewheights.org) — Pure ESM Campaign & WCAG 2.2 AA Engine
// Zero external dependencies. Exact WCAG 2.1/2.2 contrast math (0.04045 sRGB threshold),
// OWASP CSV formula guard, hardened pass-1 double-encoding 301 redirect resolver,
// secure intake & file-upload validator, multilingual EN/ES/FR store, and 3-category RFP pricing model.

export const PHR_AUDIT_BASELINE = Object.freeze({
  auditedDate: '2026-12-27',
  liveDomain: 'https://boldnewheights.org',
  rfpDeadline: '2027-01-04T17:00:00-05:00',
  targetLaunch: '2027-03-31',
  donationUrl: 'https://boldnewheights.networkforgood.com/projects/30977-phr-website',
  livePagesCount: 63,
  recommendedPageRange: '28–36',
  reusableTemplateCount: 10,
  livePostsCount: 89,
  liveMediaCount: 1132,
  liveOrphanCitygovStubs: 15,
  homepageHtmlKb: 112.7,
  homepageH1Count: 0,
  homepageScripts: 46,
  homepageStylesheets: 46,
  maxInnerScripts: 56, // /contact/
  eventsPageScripts: 54, // /events/
  auditedPagesCount: 12,
  auditedImagesTotal: 106,
  auditedImagesEmptyAlt: 61,
  auditedEmptyAltPct: 57.5,
  homepageImagesTotal: 17,
  homepageImagesEmptyAlt: 15,
  homepageEmptyAltPct: 88.2,
  owaspHeadersPresent: 1, // Only Permissions-Policy (host-injected private-state-token)
  owaspHeadersTotal: 6,
  exposedRestUsers: 5,
  ga4TagsDetected: 0,
  liveMisdirects: 3, // /housing/ -> housing.jpeg, /about/ -> /about-the-city-3/, /fr/ -> franciscan-center
  live404Routes: 16,
  detectablePlugins: 11,
  legacyTheme: 'citygov'
});

export const PHR_I18N = Object.freeze({
  en: {
    langCode: 'en',
    badge: 'BALTIMORE COMMUNITY QUARTERBACK • PROTOTYPE (DEMO #43)',
    heroTitle: 'Bold New Heights for Park Heights — Collective Impact in Action',
    heroLead: 'Campaign-style WordPress 6.7+ Block Theme prototype for Park Heights Renaissance (boldnewheights.org): unifying 6 collective-impact pillars, staff-updatable impact data, WCAG 2.2 AA accessibility, EN/ES/FR readiness, and zero-bloat performance ahead of March 31, 2027.',
    ctaDonate: 'Support Park Heights (Network for Good)',
    ctaPartner: 'Partner or Volunteer',
    tabs: {
      impact: 'Campaign & Impact Data',
      events: 'Events & Media Room',
      accessibility: 'Intake & WCAG Contrast Lab',
      architecture: 'Sitemap, Templates & 301',
      audit: 'Live Audit & 3-Tier Pricing'
    },
    pillarHeading: 'Collective Impact Pillars & Staff-Updatable Outcomes',
    pillarNote: 'Illustrative prototype metrics modeled for staff updates via native WordPress block fields or validated CSV/JSON upload ($0 third-party chart license).',
    supportHeading: 'Support PHR — Donations, Sponsorships & Philanthropic Partnerships',
    filterAll: 'All 6 Pillars'
  },
  es: {
    langCode: 'es',
    badge: 'LIDERAZGO COMUNITARIO EN BALTIMORE • PROTOTIPO (DEMO #43)',
    heroTitle: 'Nuevas Alturas para Park Heights — Impacto Colectivo en Acción',
    heroLead: 'Prototipo de tema de bloques WordPress 6.7+ estilo campaña para Park Heights Renaissance (boldnewheights.org): integrando 6 pilares de impacto colectivo, datos editables por el equipo, accesibilidad WCAG 2.2 AA y arquitectura multilingüe EN/ES/FR.',
    ctaDonate: 'Apoyar a Park Heights (Network for Good)',
    ctaPartner: 'Asociarse o Voluntariado',
    tabs: {
      impact: 'Campaña y Datos de Impacto',
      events: 'Eventos y Sala de Prensa',
      accessibility: 'Formularios y Contraste WCAG',
      architecture: 'Mapa del Sitio y 301',
      audit: 'Auditoría en Vivo y Precios'
    },
    pillarHeading: 'Pilares de Impacto Colectivo y Resultados Editables',
    pillarNote: 'Indicadores ilustrativos del prototipo diseñados para actualización directa por el personal de PHR mediante bloques nativos de WordPress o carga CSV/JSON.',
    supportHeading: 'Apoye a PHR — Donaciones, Patrocinios y Alianzas Filantrópicas',
    filterAll: 'Los 6 Pilares'
  },
  fr: {
    langCode: 'fr',
    badge: 'MOTEUR COMMUNAUTAIRE À BALTIMORE • PROTOTYPE (DÉMO #43)',
    heroTitle: 'Vers de Nouveaux Sommets pour Park Heights — Impact Collectif',
    heroLead: 'Prototype WordPress 6.7+ à blocs conçu pour Park Heights Renaissance (boldnewheights.org) : 6 piliers d’impact collectif, indicateurs éditables par l’équipe, conformité WCAG 2.2 AA et architecture prête pour EN/ES/FR.',
    ctaDonate: 'Soutenir Park Heights (Network for Good)',
    ctaPartner: 'Devenir Partenaire ou Bénévole',
    tabs: {
      impact: 'Campagne & Données d’Impact',
      events: 'Événements & Médias',
      accessibility: 'Formulaires & Contraste WCAG',
      architecture: 'Architecture & Redirections 301',
      audit: 'Audit Réel & Tarification'
    },
    pillarHeading: 'Piliers d’Impact Collectif & Indicateurs Éditables',
    pillarNote: 'Indicateurs illustratifs du prototype conçus pour être mis à jour par le personnel de PHR via des blocs WordPress natifs ou un import CSV/JSON sécurisé.',
    supportHeading: 'Soutenir PHR — Dons, Parrainages et Partenariats Philanthropiques',
    filterAll: 'Les 6 Piliers'
  }
});

export const PHR_IMPACT_PILLARS = Object.freeze([
  {
    id: 'housing',
    pillar: 'Housing Development',
    program: 'Housing & Homeownership Counseling',
    liveSlug: '/housing-development/',
    metricValue: 3.15,
    metricUnit: '$M City Financing',
    metricDisplay: '$3.15M+',
    metricCaption: 'Documented public-private affordable housing financing highlighted on live boldnewheights.org',
    statusTag: 'Active Initiative',
    dataSource: 'Live PHR Site Record (Page ID 7380) + Staff Block Field',
    accent: '#0B4B44'
  },
  {
    id: 'main-street',
    pillar: 'Economic Development',
    program: 'The Main Street Program',
    liveSlug: '/main-street-program/',
    metricValue: 6,
    metricUnit: 'Corridor Blocks',
    metricDisplay: '6 Pillars',
    metricCaption: 'Small-business corridor revitalization, facade vibrancy & local merchant convene-and-connect model',
    statusTag: 'Corridor Growth',
    dataSource: 'PHR Collective Impact Framework (RFP Sec. 1)',
    accent: '#2E6B24'
  },
  {
    id: 'workforce',
    pillar: 'Workforce Development',
    program: 'Career Pathways & Employer Alignment',
    liveSlug: '/workforce-development/',
    metricValue: 100,
    metricUnit: '% Resident-First',
    metricDisplay: 'Job-Ready',
    metricCaption: 'Aligning residents, training providers, anchor employers & supportive placement networks across Park Heights',
    statusTag: 'Partner Network',
    dataSource: 'Staff-Editable WordPress Outcome Block (Illustrative)',
    accent: '#02687D'
  },
  {
    id: 'education',
    pillar: 'Education & Youth',
    program: 'Education & Enough Initiative',
    liveSlug: '/enough-initiative/',
    metricValue: 20,
    metricUnit: 'Years Master Plan',
    metricDisplay: '20-Yr Vision',
    metricCaption: 'Youth opportunity, family stability & community school partnerships anchored in the Park Heights Master Plan',
    statusTag: 'ENOUGH Cohort',
    dataSource: 'Live PHR Impact Summit & Enough Initiative Pages',
    accent: '#681D78'
  },
  {
    id: 'wellness',
    pillar: 'Community Wellness & Safety',
    program: 'Clean & Green + Safe Streets',
    liveSlug: '/programs/safe-streets/',
    metricValue: 12,
    metricUnit: 'Year-Round Actions',
    metricDisplay: 'Clean & Safe',
    metricCaption: 'Resident-led block stewardship, public space activation, health partnerships & trauma-informed safety coordination',
    statusTag: 'Neighborhood Care',
    dataSource: 'Live PHR Clean & Green / Safe Streets Pages',
    accent: '#8A5400'
  },
  {
    id: 'leadership',
    pillar: 'Community Leadership',
    program: 'George E. Mitchell Fellowship Grant',
    liveSlug: '/gemgrant/',
    metricValue: 1,
    metricUnit: 'Fellowship Track',
    metricDisplay: 'GEM Grant',
    metricCaption: 'Investing directly in Park Heights grassroots leaders, civic organizers & resident-led neighborhood initiatives',
    statusTag: 'Fellowship Open',
    dataSource: 'Live PHR /gemgrant/ Programme Track',
    accent: '#B3430B'
  }
]);

export const PHR_EVENTS_MEDIA = Object.freeze([
  {
    id: 'ev-impact-summit-2027',
    type: 'Event',
    status: 'Upcoming',
    date: '2027-01-28',
    title: 'Park Heights Impact Summit — 20 Years of the Master Plan',
    pillar: 'Community Leadership',
    location: 'Baltimore, MD (In-Person Convening)',
    summary: 'Verified live Tribe Event (Jan 28, 2027, 8:00 AM): convening residents, partners, funders & civic leaders to reflect on 20 years of progress and next-decade priorities.',
    ctaLabel: 'Event Registration Details',
    url: 'https://boldnewheights.org/impact-summit/'
  },
  {
    id: 'ev-spider-anderson',
    type: 'Event',
    status: 'Annual Flagship',
    date: '2027-06-14',
    title: 'The Spider Anderson Fest (Annual Community Celebration)',
    pillar: 'Community Wellness & Safety',
    location: 'Park Heights Corridor, Baltimore, MD',
    summary: 'Flagship neighborhood festival celebrating Park Heights culture, local vendors, families & community partners — currently missing a dedicated /spider-anderson-fest/ route (404).',
    ctaLabel: 'Festival & Vendor Intake',
    url: 'https://boldnewheights.org/events/'
  },
  {
    id: 'ev-impact-gala-2026',
    type: 'Event',
    status: 'Archive',
    date: '2026-10-15',
    title: '2026 PHR Impact Gala & Souvenir Journal Archive',
    pillar: 'Economic Development',
    location: 'Baltimore, MD',
    summary: 'Annual philanthropic gala & sponsorship showcase. Redesign fixes live typo slug (request-from -> request-form) and preserves searchable historical gala archives.',
    ctaLabel: 'View Sponsorship Tiers',
    url: 'https://boldnewheights.org/2026-impact-gala/'
  },
  {
    id: 'med-affordable-housing',
    type: 'Media Coverage',
    status: 'Local & Regional Press',
    date: '2026-07-13',
    title: '$3.15M in City Financing to Build Affordable Housing in Park Heights',
    pillar: 'Housing Development',
    location: 'Baltimore Press Coverage',
    summary: 'Highlighted milestone story covering public-private housing investment — upgraded with WCAG 2.2 AA descriptive alt text, Open Graph cards & structured NewsArticle schema.',
    ctaLabel: 'Read Press Highlight',
    url: 'https://boldnewheights.org/media-room/'
  },
  {
    id: 'med-school-closures',
    type: 'News & Updates',
    status: 'Community Story',
    date: '2026-11-18',
    title: 'Beyond the Classroom: Exploring the Impact of School Closures on Communities',
    pillar: 'Education & Youth',
    location: 'Park Heights Renaissance Blog',
    summary: 'Published PHR community analysis demonstrating collective-impact advocacy — migrated cleanly with zero uncategorized-post leaks and readable staff block templates.',
    ctaLabel: 'Read Update',
    url: 'https://boldnewheights.org/news/'
  },
  {
    id: 'med-nhp-gala',
    type: 'Media Coverage',
    status: 'National Coverage',
    date: '2026-10-29',
    title: 'Supporting Homes, Opportunity & Stronger Communities at NHP Foundation Gala',
    pillar: 'Housing Development',
    location: 'National Philanthropic Spotlight',
    summary: 'Featured in Media Room gallery alongside national/local articles, captioned video reels, and press-kit downloads.',
    ctaLabel: 'Open Media Gallery',
    url: 'https://boldnewheights.org/media-room/'
  }
]);

// Exact WCAG 2.1 / 2.2 Relative Luminance & Contrast Ratio (strict 0.04045 sRGB threshold)
function srgbChannelToLinear(channel8Bit) {
  const s = channel8Bit / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function normalizeHex(hex) {
  if (typeof hex !== 'string') return null;
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned.split('').map(c => c + c).join('').toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

export function relativeLuminance(hex) {
  const norm = normalizeHex(hex);
  if (!norm) throw new Error(`Invalid hex color: ${hex}`);
  const r = parseInt(norm.slice(1, 3), 16);
  const g = parseInt(norm.slice(3, 5), 16);
  const b = parseInt(norm.slice(5, 7), 16);
  return 0.2126 * srgbChannelToLinear(r) + 0.7152 * srgbChannelToLinear(g) + 0.0722 * srgbChannelToLinear(b);
}

export function computeContrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function evaluateWcag(fgHex, bgHex) {
  const ratio = computeContrastRatio(fgHex, bgHex);
  return {
    fg: normalizeHex(fgHex),
    bg: normalizeHex(bgHex),
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3.0,
    aaaNormal: ratio >= 7.0,
    grade: ratio >= 7.0 ? 'AAA Pass' : ratio >= 4.5 ? 'AA Pass' : ratio >= 3.0 ? 'AA Large Only' : 'FAIL'
  };
}

export const PHR_PALETTE_AUDIT = Object.freeze([
  {
    token: '--e-global-color-primary',
    role: 'Primary Leaf Green (Links/Buttons)',
    liveHex: '#498B3B',
    liveBg: '#FFFFFF',
    calibratedHex: '#2E6B24',
    calibratedBg: '#FFFFFF'
  },
  {
    token: '--e-global-color-accent',
    role: 'Cyan Teal Accent (Badges/Icons)',
    liveHex: '#039FBE',
    liveBg: '#FFFFFF',
    calibratedHex: '#02687D',
    calibratedBg: '#FFFFFF'
  },
  {
    token: '--e-global-color-9cde42a',
    role: 'Amber Gold (Highlights/Tags)',
    liveHex: '#FFB100',
    liveBg: '#FFFFFF',
    calibratedHex: '#8A5400',
    calibratedBg: '#FFFFFF'
  },
  {
    token: '--e-global-color-57e7b32',
    role: 'Chartreuse Lime (Dark-Surface Accent)',
    liveHex: '#CBFF8C',
    liveBg: '#FFFFFF',
    calibratedHex: '#CBFF8C',
    calibratedBg: '#0B4B44'
  },
  {
    token: 'RFP Deep Pine Primary',
    role: 'Campaign Masthead & Primary Surface',
    liveHex: '#0B4B44',
    liveBg: '#FFFFFF',
    calibratedHex: '#0B4B44',
    calibratedBg: '#FFFFFF'
  },
  {
    token: 'RFP Royal Purple',
    role: 'Secondary Campaign Pillar Accent',
    liveHex: '#681D78',
    liveBg: '#FFFFFF',
    calibratedHex: '#681D78',
    calibratedBg: '#FFFFFF'
  },
  {
    token: 'RFP Cover Orange',
    role: 'Campaign Highlight Bar & Pin',
    liveHex: '#E8641B',
    liveBg: '#FFFFFF',
    calibratedHex: '#B3430B',
    calibratedBg: '#FFFFFF'
  }
].map(row => ({
  ...row,
  liveEval: evaluateWcag(row.liveHex, row.liveBg),
  calibratedEval: evaluateWcag(row.calibratedHex, row.calibratedBg)
})));

export const PHR_SITEMAP_TEMPLATES = Object.freeze([
  { num: 1, template: 'Campaign Homepage', pages: '1', purpose: 'Hero storytelling, single H1, 6 collective-impact pillars, live counters & donate/partner CTAs' },
  { num: 2, template: 'About, History & Leadership', pages: '4–5', purpose: 'Mission/vision/values, Park Heights Master Plan history, Board of Directors, Careers & Financials' },
  { num: 3, template: 'Collective Impact Hub', pages: '1–2', purpose: 'Community Quarterback model linking 6 impact pillars, partners & cross-sector priorities' },
  { num: 4, template: 'Program & Initiative Detail', pages: '7–8', purpose: 'Main Street, Education, Workforce, Housing, Enough Initiative, GEM Fellowship, Clean & Green, Safe Streets' },
  { num: 5, template: 'Dynamic Impact Data Story', pages: '2–3', purpose: 'Staff-updatable counters, demographic indicators & accessible SVG charts (CSV/JSON or native blocks)' },
  { num: 6, template: 'News & Updates (Archive + Single)', pages: '2 + 89 posts', purpose: 'Searchable/categorized staff posts with clean taxonomy (eliminates Uncategorized & Town News leaks)' },
  { num: 7, template: 'Events Hub, Detail & Archive', pages: '3–4', purpose: 'Single unified Events Calendar (removes duplicate wp-fullcalendar), Impact Summit, Spider Anderson Fest & archives' },
  { num: 8, template: 'Media Coverage Gallery', pages: '1–2', purpose: 'Filterable national/local press, captioned video reels, press kit & descriptive WCAG alt-text metadata' },
  { num: 9, template: 'Support PHR & Sponsorships', pages: '3–4', purpose: 'Network for Good giving flow, Gala/Summit sponsorship tiers, corporate & foundation partnership pathways' },
  { num: 10, template: 'Intake Forms & Legal Notices', pages: '4–5', purpose: 'Departmental contact, Volunteer/Partner/Vendor forms w/ retention rules, Privacy Policy, Terms & Accessibility Statement' }
]);

// Exact live 404 + canonical-guess misdirect rescue map
export const PHR_REDIRECT_RULES = Object.freeze({
  // 3 LIVE CANONICAL-GUESS MISDIRECTS (curl -sI verified Dec 27, 2026)
  '/housing': { target: '/housing-development/', status: 301, category: 'Misdirect Rescue', liveBug: 'Live 301 dumps users onto raw /wp-content/uploads/2021/10/housing.jpeg!' },
  '/about': { target: '/about-us/', status: 301, category: 'Misdirect Rescue', liveBug: 'Live 301 dumps users onto citygov demo stub /about-the-city-3/!' },
  '/fr': { target: '/fr/accueil/', status: 301, category: 'Multilingual Rescue', liveBug: 'Live 301 dumps French visitors onto /w2dc_listing/franciscan-center-prepared-meals/!' },
  // 16 LIVE 404 ROUTES + TYPO SLUG FIX
  '/es': { target: '/es/inicio/', status: 301, category: 'Multilingual Rescue', liveBug: 'Live 404 — prepares Spanish multilingual architecture (RFP Sec. F)' },
  '/privacy-policy': { target: '/legal/privacy-policy/', status: 301, category: 'Legal 404 Rescue', liveBug: 'Live 404 — required Legal Page (RFP Page 4 & Sec. H)' },
  '/terms': { target: '/legal/terms-and-conditions/', status: 301, category: 'Legal 404 Rescue', liveBug: 'Live 404 — required Legal Page (RFP Page 4 & Sec. H)' },
  '/accessibility': { target: '/legal/accessibility-statement/', status: 301, category: 'WCAG 404 Rescue', liveBug: 'Live 404 — WCAG 2.2 AA compliance & feedback route' },
  '/accessibility-statement': { target: '/legal/accessibility-statement/', status: 301, category: 'WCAG 404 Rescue', liveBug: 'Live 404 — WCAG 2.2 AA statement route' },
  '/volunteer': { target: '/support-phr/volunteer/', status: 301, category: 'Intake 404 Rescue', liveBug: 'Live 404 — direct volunteer intake route (RFP Sec. E)' },
  '/partner': { target: '/support-phr/partnerships/', status: 301, category: 'Intake 404 Rescue', liveBug: 'Live 404 — institutional & sponsorship partnership route' },
  '/support-phr': { target: '/support-our-organization/', status: 301, category: 'Giving 404 Rescue', liveBug: 'Live 404 — aligns with RFP Page 4 "Support PHR" label' },
  '/grants': { target: '/gemgrant/', status: 301, category: 'Program 404 Rescue', liveBug: 'Live 404 — routes to George E. Mitchell Fellowship Grant' },
  '/fellowship': { target: '/gemgrant/', status: 301, category: 'Program 404 Rescue', liveBug: 'Live 404 — routes to George E. Mitchell Fellowship Grant' },
  '/spider-anderson-fest': { target: '/events/spider-anderson-fest/', status: 301, category: 'Event 404 Rescue', liveBug: 'Live 404 — dedicated flagship festival landing route' },
  '/our-team': { target: '/about-us/leadership/', status: 301, category: 'About 404 Rescue', liveBug: 'Live 404 — routes to PHR staff & Board leadership' },
  '/leadership': { target: '/about-us/leadership/', status: 301, category: 'About 404 Rescue', liveBug: 'Live 404 — routes to PHR staff & Board leadership' },
  '/initiatives': { target: '/impact-initiatives/', status: 301, category: 'Impact 404 Rescue', liveBug: 'Live 404 — routes to Collective Impact & 6 Pillars' },
  '/press': { target: '/media-room/', status: 301, category: 'Media 404 Rescue', liveBug: 'Live 404 — routes to Media Coverage gallery' },
  '/contact-us': { target: '/contact/', status: 301, category: 'Contact 404 Rescue', liveBug: 'Live 404 — routes to departmental Contact & Intake hub' },
  '/2026-impact-gala/2026-impact-gala-souvenir-journal-ad-request-from': { target: '/2026-impact-gala/souvenir-journal-ad-request-form/', status: 301, category: 'Slug Typo Fix', liveBug: 'Fixes live typo slug "request-from" -> "request-form"' }
});

// Hardened Open-Redirect & Double-Encoding Defense (pass-1 strict guard)
export function resolvePhrRedirect(rawInput) {
  if (typeof rawInput !== 'string') {
    return { allowed: false, code: 'REJECTED_INVALID_INPUT', target: null, status: 400 };
  }
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { allowed: false, code: 'REJECTED_EMPTY', target: null, status: 400 };
  }
  // Reject control characters / CR / LF / null bytes immediately
  if (/[\x00-\x1F\x7F]/.test(trimmed)) {
    return { allowed: false, code: 'REJECTED_CONTROL_CHARS', target: null, status: 400 };
  }
  // Reject protocol-relative, backslash smuggling, or scheme injection before decoding
  if (!/^\/(?![\\/])/.test(trimmed)) {
    return { allowed: false, code: 'REJECTED_EXTERNAL_OR_RELATIVE', target: null, status: 400 };
  }
  if (trimmed.includes('\\') || trimmed.includes(':') || trimmed.includes('//')) {
    return { allowed: false, code: 'REJECTED_SMUGGLED_SCHEME', target: null, status: 400 };
  }
  let decoded;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return { allowed: false, code: 'REJECTED_MALFORMED_ENCODING', target: null, status: 400 };
  }
  // Pass-1 double-encoding rejection (any residual %XX after single decode)
  if (/%[0-9a-f]{2}/i.test(decoded)) {
    return { allowed: false, code: 'REJECTED_DOUBLE_ENCODING', target: null, status: 400 };
  }
  if (/[\x00-\x1F\x7F]/.test(decoded) || decoded.includes('\\') || decoded.includes(':') || decoded.includes('//') || decoded.includes('..')) {
    return { allowed: false, code: 'REJECTED_TRAVERSAL_OR_SCHEME', target: null, status: 400 };
  }
  const cleanPath = decoded.split(/[?#]/)[0].toLowerCase().replace(/\/+$/, '') || '/';
  const match = Object.hasOwn(PHR_REDIRECT_RULES, cleanPath) ? PHR_REDIRECT_RULES[cleanPath] : null;
  if (!match) {
    return { allowed: true, code: 'PASSTHROUGH_INTERNAL', target: cleanPath === '/' ? '/' : `${cleanPath}/`, status: 200, liveBug: 'Clean internal path (no redirect required).' };
  }
  return {
    allowed: true,
    code: 'RESCUED_301',
    source: `${cleanPath}/`,
    target: match.target,
    status: match.status,
    category: match.category,
    liveBug: match.liveBug
  };
}

export function filterEventsMedia(items, { query = '', type = 'All', pillar = 'All' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return items.filter(item => {
    if (type !== 'All' && item.type !== type) return false;
    if (pillar !== 'All' && item.pillar !== pillar) return false;
    if (!q) return true;
    const hay = `${item.title} ${item.pillar} ${item.location} ${item.summary} ${item.status} ${item.type}`.toLowerCase();
    return hay.includes(q);
  });
}

// Strict OWASP CSV Formula Injection Guard (/^\s*[=+\-@\t\r]/)
export function sanitizeCsvCell(value) {
  const str = String(value ?? '');
  const guarded = /^\s*[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = guarded.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportEventsCsv(items) {
  const headers = ['ID', 'Type', 'Status', 'Date', 'Title', 'Collective Impact Pillar', 'Location', 'URL'];
  const rows = [headers.map(sanitizeCsvCell).join(',')];
  for (const item of items) {
    rows.push([
      item.id,
      item.type,
      item.status,
      item.date,
      item.title,
      item.pillar,
      item.location,
      item.url
    ].map(sanitizeCsvCell).join(','));
  }
  return rows.join('\r\n');
}

// Accessible Intake & Secure File Upload Validator (RFP Sec. E & Sec. H)
const ALLOWED_UPLOAD_EXTS = new Set(['pdf', 'docx', 'png', 'jpg', 'jpeg']);
const DANGEROUS_EXTS = new Set(['exe', 'php', 'phtml', 'js', 'mjs', 'html', 'htm', 'svg', 'sh', 'bat', 'ps1', 'cmd', 'zip', 'jsp']);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateIntakeSubmission({
  name = '',
  email = '',
  inquiryType = 'Partnership / Sponsorship',
  department = 'Community Partnerships',
  message = '',
  attachmentName = '',
  attachmentBytes = 0,
  consentChecked = false
} = {}) {
  const errors = {};
  if (String(name).trim().length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim())) {
    errors.email = 'Please provide a valid email address (e.g., partner@organization.org).';
  }
  if (String(message).trim().length < 15) {
    errors.message = 'Please describe your inquiry, event, or sponsorship goal (at least 15 characters).';
  }
  if (!consentChecked) {
    errors.consent = 'Please acknowledge PHR’s documented form-data retention and deletion policy.';
  }

  const trimmedFile = String(attachmentName || '').trim();
  if (trimmedFile) {
    if (/[/\\]|\.\./.test(trimmedFile) || /[\x00-\x1F\x7F]/.test(trimmedFile)) {
      errors.attachment = 'Invalid filename characters or path traversal blocked.';
    } else {
      const parts = trimmedFile.toLowerCase().split('.');
      if (parts.length < 2) {
        errors.attachment = 'Uploaded file must include an allowed extension (.pdf, .docx, .png, .jpg).';
      } else {
        const finalExt = parts[parts.length - 1];
        const hasDangerousMiddle = parts.slice(1).some(ext => DANGEROUS_EXTS.has(ext));
        if (hasDangerousMiddle || !ALLOWED_UPLOAD_EXTS.has(finalExt)) {
          errors.attachment = `Blocked file extension (.${finalExt}). Allowed formats: PDF, DOCX, PNG, JPG only.`;
        } else if (Number(attachmentBytes) > MAX_UPLOAD_BYTES) {
          errors.attachment = 'Attachment exceeds the 10 MB security cap.';
        } else if (Number(attachmentBytes) < 0 || Number.isNaN(Number(attachmentBytes))) {
          errors.attachment = 'Invalid file size reported.';
        }
      }
    }
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    retentionPolicy: valid
      ? {
          routedDepartment: department,
          inquiryType,
          storageEncryption: 'TLS 1.3 in transit + AES-256 at rest (private non-public directory)',
          retentionWindowDays: inquiryType === 'Grant / Sponsorship Proposal' ? 365 : 90,
          autoPurgeSchedule: 'Automated quarterly purge + verified deletion audit log (RFP Sec. H)'
        }
      : null
  };
}

// Exact RFP Page 9 3-Category Pricing Calculator
export const PHR_PRICING_CATALOG = Object.freeze({
  basePhases: [
    { id: 'p1', label: 'Phase 1: Discovery, Sitemap Audit, Wireframes & Hosting Review (Jan 8–22)', days: 8, amount: 4800 },
    { id: 'p2', label: 'Phase 2: Campaign Visual Design System & WCAG 2.2 AA Calibration (Jan 23–Feb 5)', days: 9, amount: 5400 },
    { id: 'p3', label: 'Phase 3: WordPress 6.7+ Custom Block Theme (10 Templates), Dynamic Data & EN/ES/FR Architecture (Feb 6–26)', days: 14, amount: 8400 },
    { id: 'p4', label: 'Phase 4: Content Optimization, Migration (28–36p, 89 Posts, 1,132 Media), 301 Map, SEO & GA4 (Feb 27–Mar 14)', days: 9, amount: 5400 },
    { id: 'p5', label: 'Phase 5: Security Hardening (6/6 OWASP, MFA/RBAC), QA, Staff Training, Launch + 30d Warranty (Mar 15–31)', days: 8, amount: 4800 }
  ],
  enhancements: [
    { id: 'e1_motion', label: 'E1. Advanced Motion Storytelling & Interactive Corridor Map (Reduced-Motion Safe)', amount: 2400 },
    { id: 'e2_copy', label: 'E2. Net-New Campaign Copywriting & Impact Case Studies (Up to 12 Stories)', amount: 3000 },
    { id: 'e3_i18n', label: 'E3. Human Spanish (ES) & French (FR) Translation + Bilingual QA (28–36 Pages)', amount: 3600 },
    { id: 'e4_media', label: 'E4. Community Video/Photo Post-Production + WCAG Captions & Transcripts', amount: 1800 },
    { id: 'e5_support60', label: 'E5. Optional 60-Day Post-Launch Extended Support (Days 31–90, RFP Sec. J)', amount: 1500 }
  ],
  carePlans: {
    none: { label: 'Self-Managed by PHR Staff (Included 30d Warranty Only)', annual: 0, monthly: 0 },
    annual: { label: 'Optional Annual Care & Security Plan (Prepaid — Saves $300/yr)', annual: 2700, monthly: 225 },
    monthly: { label: 'Optional Monthly Care & Security Plan (Cancel Anytime)', annual: 3000, monthly: 250 }
  },
  hostingOptions: {
    existing: { label: 'Retain Hardened Existing PHR Hosting ($0 Extra)', annual: 0 },
    managed: { label: 'Recommended Managed WP Hosting Upgrade (Direct PHR Billing, 0% Markup)', annual: 480 }
  }
});

export function calculatePhrPricing({
  selectedEnhancements = [],
  carePlan = 'annual',
  hosting = 'existing',
  years = 3
} = {}) {
  const baseFee = PHR_PRICING_CATALOG.basePhases.reduce((s, p) => s + p.amount, 0);
  const baseDays = PHR_PRICING_CATALOG.basePhases.reduce((s, p) => s + p.days, 0);
  const chosenSet = new Set(selectedEnhancements);
  const enhancementsTotal = PHR_PRICING_CATALOG.enhancements
    .filter(e => chosenSet.has(e.id))
    .reduce((s, e) => s + e.amount, 0);
  const careObj = Object.hasOwn(PHR_PRICING_CATALOG.carePlans, carePlan)
    ? PHR_PRICING_CATALOG.carePlans[carePlan]
    : PHR_PRICING_CATALOG.carePlans.none;
  const hostObj = Object.hasOwn(PHR_PRICING_CATALOG.hostingOptions, hosting)
    ? PHR_PRICING_CATALOG.hostingOptions[hosting]
    : PHR_PRICING_CATALOG.hostingOptions.existing;
  const annualOngoing = careObj.annual + hostObj.annual;
  const year1Total = baseFee + enhancementsTotal + annualOngoing;
  const multiYearTotal = baseFee + enhancementsTotal + annualOngoing * Math.max(1, Number(years) || 1);

  return {
    baseDays,
    baseFee,
    enhancementsTotal,
    careAnnual: careObj.annual,
    hostingAnnual: hostObj.annual,
    annualOngoing,
    year1Total,
    years: Math.max(1, Number(years) || 1),
    multiYearTotal,
    outOfScopeHourly: 95
  };
}

export function buildPhrJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: 'Park Heights Renaissance, Inc.',
    alternateName: 'PHR — A Bold New Heights',
    url: 'https://boldnewheights.org',
    email: 'info@phrmd.org',
    telephone: '+1-410-664-4890',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '4301 Park Heights Ave, Suite A',
      addressLocality: 'Baltimore',
      addressRegion: 'MD',
      postalCode: '21215',
      addressCountry: 'US'
    },
    areaServed: 'Park Heights, Baltimore, Maryland',
    availableLanguage: ['English', 'Spanish', 'French'],
    sameAs: [
      'https://boldnewheights.networkforgood.com/projects/30977-phr-website'
    ]
  };
}
