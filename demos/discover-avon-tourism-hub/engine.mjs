// DiscoverAvon.org — Town of Avon, Colorado Tourism Website Redesign Prototype Engine
// Built for Town of Avon RFP (ewood@avon.org · Deadline: January 15, 2027) — Colorado HB21-1110 / WCAG 2.2 AA.

export const AVON_PALETTE = Object.freeze({
  alpine: '#0E2433',
  alpineSoft: '#1B3A4E',
  spruce: '#125B49',
  spruceDark: '#0C4234',
  amber: '#8E4900',
  amberBg: '#FFF7EB',
  rust: '#9E2323',
  rustBg: '#FEF2F2',
  snow: '#FAFBFD',
  paper: '#FFFFFF',
  mist: '#EDF2F6',
  muted: '#435361',
  border: '#CFD9E2',
  spruceBg: '#E9F5F1'
});

// Representative Avon, Colorado destinations & experiences (grounded in live DiscoverAvon.org CPT taxonomy)
export const AVON_EXPERIENCES = Object.freeze([
  {
    id: 'nottingham-park',
    title: 'Harry A. Nottingham Park & Lake',
    category: 'Attractions',
    seasons: ['summer', 'winter', 'shoulder'],
    cpt: 'main_attractions',
    walkMinutes: 4,
    freeBusStop: 'Avon Station / Benchmark Rd',
    mapCoords: { x: 350, y: 156 },
    accessibility: 'Paved lakeside loop, ADA kayak launch & accessible pavilion seating.',
    summary: '48-acre mountain lakefront park in the heart of Avon featuring paddleboarding, disc golf, winter Nordic loops, and signature fireworks & concert nights.'
  },
  {
    id: 'beaver-creek-gondola',
    title: 'Riverfront Express Gondola → Beaver Creek Resort',
    category: 'Outdoor',
    seasons: ['winter', 'summer', 'shoulder'],
    cpt: 'main_attractions',
    walkMinutes: 6,
    freeBusStop: 'Riverfront Village Transit Plaza',
    mapCoords: { x: 245, y: 245 },
    accessibility: 'Level gondola boarding, ADA drop-off bay & heated walkways.',
    summary: 'Direct 8-minute gondola connection from Avon Village to Beaver Creek skiing, Birds of Prey World Cup runs, and summer alpine wildflower hiking.'
  },
  {
    id: 'walking-mountains',
    title: 'Walking Mountains Science Center',
    category: 'Attractions',
    seasons: ['summer', 'winter', 'shoulder'],
    cpt: 'main_attractions',
    walkMinutes: 14,
    freeBusStop: 'Buck Creek Rd Free Bus Loop',
    mapCoords: { x: 525, y: 108 },
    accessibility: 'LEED Platinum accessible nature campus with tactile exhibits & paved creek trail.',
    summary: 'Award-winning Rocky Mountain natural science campus offering free guided snowshoe walks, summer wildflower ecology hikes, and family exhibits.'
  },
  {
    id: 'avon-rec-center',
    title: 'Avon Recreation Center & Aquatics',
    category: 'Outdoor',
    seasons: ['winter', 'summer', 'shoulder'],
    cpt: 'main_attractions',
    walkMinutes: 5,
    freeBusStop: 'Lake Street Civic Stop',
    mapCoords: { x: 430, y: 155 },
    accessibility: 'Zero-entry leisure pool, hydraulic pool lift, elevator & family locker rooms.',
    summary: '40,000 sq ft alpine wellness hub featuring lap & leisure pools, steam/sauna recovery after ski days, fitness studios, and lakeside views.'
  },
  {
    id: 'performance-pavilion',
    title: 'Avon Performance Pavilion & AvonLIVE! Concerts',
    category: 'Arts & Events',
    seasons: ['summer', 'shoulder'],
    cpt: 'things_to_do',
    walkMinutes: 5,
    freeBusStop: 'Nottingham Park West Stop',
    mapCoords: { x: 300, y: 150 },
    accessibility: 'Dedicated ADA lawn viewing terrace, paved pathways & assistive listening.',
    summary: 'Architectural lakeside amphitheater hosting free summer AvonLIVE! concerts, Salute to the USA celebrations, and community cultural festivals.'
  },
  {
    id: 'eagle-valley-trail',
    title: 'Eagle Valley Paved Trail & Eagle River Whitewater Park',
    category: 'Outdoor',
    seasons: ['summer', 'shoulder'],
    cpt: 'things_to_do',
    walkMinutes: 7,
    freeBusStop: 'West Avon / Bob the Bridge',
    mapCoords: { x: 165, y: 215 },
    accessibility: 'Smooth ADA-grade paved riverside multi-use path connecting Avon to Edwards & Vail.',
    summary: 'Scenic paved cycling, strolling, and river-viewing corridor along the Eagle River with kayak features and direct village bike rentals.'
  },
  {
    id: 'village-dining',
    title: 'Avon Village Craft Dining, Coffee & Aprés Corridor',
    category: 'Dining',
    seasons: ['winter', 'summer', 'shoulder'],
    cpt: 'things_to_do',
    walkMinutes: 3,
    freeBusStop: 'Main Street Mall Pedestrian Core',
    mapCoords: { x: 390, y: 222 },
    accessibility: 'Heated level pedestrian plazas & step-free patio entrances across village eateries.',
    summary: 'Walkable culinary district pairing Rocky Mountain bistros, craft breweries, family bakeries, and heated aprés-ski patios minutes from I-70 Exit 167.'
  },
  {
    id: 'riverfront-lodging',
    title: 'Avon Riverfront Hotels & Valley Basecamp Lodging',
    category: 'Lodging',
    seasons: ['winter', 'summer', 'shoulder'],
    cpt: 'places_to_stay',
    walkMinutes: 5,
    freeBusStop: 'Riverfront & Benchmark Hotel Loop',
    mapCoords: { x: 270, y: 210 },
    accessibility: 'ADA-compliant resort suites, ski valet accessibility & free town shuttle pickups.',
    summary: 'High-value Vail Valley basecamp hotels and short-term rentals offering direct gondola access, midweek off-peak rates, and car-free village stays.'
  },
  {
    id: 'avon-transit',
    title: 'Free Avon Transit Bus & Core-Valley Connections',
    category: 'Transit',
    seasons: ['winter', 'summer', 'shoulder'],
    cpt: 'getting_around',
    walkMinutes: 2,
    freeBusStop: 'Avon Station Central Hub',
    mapCoords: { x: 470, y: 235 },
    accessibility: '100% low-floor wheelchair-ramp equipped buses with audio/visual stop announcements.',
    summary: 'Zero-fare electric & clean-transit buses linking Avon lodging, Nottingham Park, Beaver Creek, and Core Transit to Vail without parking stress.'
  }
]);

export const AVON_EVENTS = Object.freeze([
  { id: 'ev-bop', name: 'Audi FIS Ski World Cup — Birds of Prey', season: 'winter', window: 'Early December (Annual)', venue: 'Beaver Creek via Avon Gondola', highlight: 'Two weekends of world-class alpine racing with free Avon Village transit & fan festivities.' },
  { id: 'ev-wwg', name: 'Winter Mountain Music & Aprés Series', season: 'winter', window: 'January – March', venue: 'Avon Village & Riverfront Plaza', highlight: 'Midweek & weekend live mountain music driving shoulder and overnight lodging stays.' },
  { id: 'ev-spring', name: 'Alpine Trail Opening & Sustainability Week', season: 'shoulder', window: 'May – June', venue: 'Walking Mountains & Eagle Valley Trail', highlight: 'Guided wildflower hikes, river cleanups, and car-free valley cycling promotions.' },
  { id: 'ev-live', name: 'AvonLIVE! Free Lakeside Concert Series', season: 'summer', window: 'Wednesdays, June – August', venue: 'Avon Performance Pavilion', highlight: 'Midweek outdoor concerts on Nottingham Lake drawing regional overnight families.' },
  { id: 'ev-salute', name: 'Salute to the USA Fireworks & Festival', season: 'summer', window: 'July 3 (Annual)', venue: 'Harry A. Nottingham Park', highlight: 'Colorado’s premier mountain fireworks celebration over Nottingham Lake with free transit.' },
  { id: 'ev-autumn', name: 'Aspen Gold Foliage & Harvest Dining Week', season: 'shoulder', window: 'September – October', venue: 'Avon Village & Beaver Creek Trails', highlight: 'Peak-foliage photography trails and chef dining specials capturing high-margin fall travel.' }
]);

// Empirical Live Audit of https://discoveravon.org/ (Measured December 26, 2026)
export const LIVE_AVON_AUDIT = Object.freeze([
  { area: 'Colorado HB21-1110 / H1', finding: 'Homepage (/) renders ZERO <h1> elements (h1s: []) and duplicate "Welcome" <h2> headings — breaks screen-reader outline & destination SEO.', severity: 'CRITICAL', rfpRef: 'Accessibility & SEO' },
  { area: 'High-Intent 404 Dead Ends', finding: 'High-intent tourist URLs /lodging/ and /dining/ return HTTP 404 today (/events/ 301-chains 3 folders deep to /things-to-do/arts-culture/events-festivals/).', severity: 'CRITICAL', rfpRef: 'IA & Migration' },
  { area: 'WCAG 2.2 AA Missing Alt/Title', finding: '3/7 (42.9%) homepage & 3/5 (60.0%) hub-page images lack non-empty alt; missing Skip-to-Content link; 1/2 iframes missing title attribute.', severity: 'CRITICAL', rfpRef: 'HB21-1110 / WCAG' },
  { area: 'Duplicate jQuery & Script Bloat', finding: 'Homepage loads jQuery TWICE (code.jquery.com/jquery-3.7.1 + /wp-includes/js/jquery/jquery.js) across 31 <script> tags (27 scripts on hubs).', severity: 'HIGH', rfpRef: 'Performance / CWV' },
  { area: 'Zero Homepage Search', finding: '0 <input> search controls on landing page; visitors cannot search lodging, dining, trails, or events directly from DiscoverAvon.org home.', severity: 'HIGH', rfpRef: 'Visitor UX' },
  { area: 'Clean WP CPT Migration Map', finding: 'Live /wp-json/wp/v2/types exposes 5 exact CPTs (things_to_do, places_to_stay, main_attractions, getting_around, public_health) ready for lossless WP 6.7+ migration.', severity: 'INFO', rfpRef: 'CMS Migration' }
]);

const REDIRECT_MAP = Object.freeze({
  '/lodging': '/places-to-stay/hotels/',
  '/hotels': '/places-to-stay/hotels/',
  '/stay': '/places-to-stay/',
  '/dining': '/things-to-do/food-drink/',
  '/restaurants': '/things-to-do/food-drink/',
  '/food': '/things-to-do/food-drink/',
  '/events': '/things-to-do/events-festivals/',
  '/festivals': '/things-to-do/events-festivals/',
  '/ski': '/main-attractions/beaver-creek/',
  '/bus': '/getting-around/avon-by-bus/',
  '/transit': '/getting-around/avon-by-bus/',
  '/park': '/main-attractions/harry-a-nottingham-park/'
});

export function escapeHtml(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clampFinite(val, min, max, fallback) {
  if (typeof val !== 'number' && typeof val !== 'string') return fallback;
  if (typeof val === 'string' && val.trim() === '') return fallback;
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

const ALLOWED_SEASONS = new Set(['all', 'winter', 'summer', 'shoulder']);
const ALLOWED_CATEGORIES = new Set(['all', 'Attractions', 'Outdoor', 'Dining', 'Lodging', 'Arts & Events', 'Transit']);

export function filterExperiences(items, rawQuery = {}) {
  const list = Array.isArray(items) ? items : [];
  const qObj = rawQuery && typeof rawQuery === 'object' ? rawQuery : {};
  const q = typeof qObj.q === 'string' ? qObj.q.trim().slice(0, 120).toLowerCase() : '';
  const season = typeof qObj.season === 'string' && ALLOWED_SEASONS.has(qObj.season) ? qObj.season : 'all';
  const category = typeof qObj.category === 'string' && ALLOWED_CATEGORIES.has(qObj.category) ? qObj.category : 'all';
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

  const matched = list.filter((it) => {
    if (!it || typeof it !== 'object') return false;
    if (season !== 'all' && (!Array.isArray(it.seasons) || !it.seasons.includes(season))) return false;
    if (category !== 'all' && it.category !== category) return false;
    if (tokens.length === 0) return true;
    const hay = `${it.id ?? ''} ${it.title ?? ''} ${it.category ?? ''} ${it.summary ?? ''} ${it.freeBusStop ?? ''} ${it.accessibility ?? ''}`.toLowerCase();
    return tokens.every((tok) => hay.includes(tok));
  });

  return {
    filters: { q, season, category },
    total: matched.length,
    results: matched
  };
}

export function buildItinerarySummary(selectedIds, catalog = AVON_EXPERIENCES) {
  const validMap = new Map((Array.isArray(catalog) ? catalog : [])
    .filter((x) => x && typeof x.id === 'string')
    .map((x) => [x.id, x]));
  const raw = Array.isArray(selectedIds) ? selectedIds : [];
  const items = [];
  const seen = new Set();
  for (const id of raw) {
    if (typeof id === 'string' && validMap.has(id) && !seen.has(id)) {
      seen.add(id);
      items.push(validMap.get(id));
      if (items.length >= 12) break;
    }
  }
  const walkableCount = items.filter((i) => typeof i.walkMinutes === 'number' && i.walkMinutes <= 10).length;
  const estimatedDays = items.length === 0 ? 0 : Math.max(1, Math.ceil(items.length / 3));
  const shareUrl = items.length === 0
    ? 'https://discoveravon.org/itinerary/'
    : `https://discoveravon.org/itinerary/?stops=${items.map((i) => encodeURIComponent(i.id)).join(',')}`;
  return {
    count: items.length,
    items,
    walkableCount,
    estimatedDays,
    carFreeScorePct: items.length === 0 ? 0 : Math.round((walkableCount / items.length) * 100),
    shareUrl
  };
}

// Hardened 301 Redirect Resolver (Neutralizes open redirects, traversal, backslash, scheme colons, and multi-encoded bypasses)
export function resolveAvonRedirect(rawPath) {
  if (typeof rawPath !== 'string') {
    return { matched: false, status: 400, target: '/', blocked: true, reason: 'Non-string input rejected.' };
  }
  const trimmed = rawPath.trim().slice(0, 200);
  if (!trimmed || /[\u0000-\u001F\u007F\\]/.test(trimmed) || !/^\/(?![\\/])/.test(trimmed)) {
    return { matched: false, status: 400, target: '/', blocked: true, reason: 'Blocked unsafe protocol, backslash, relative, or protocol-relative redirect attempt.' };
  }
  let decoded;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return { matched: false, status: 400, target: '/', blocked: true, reason: 'Malformed percent-encoding rejected.' };
  }
  if (/%[0-9a-f]{2}/i.test(decoded)) {
    return { matched: false, status: 400, target: '/', blocked: true, reason: 'Double- or multi-encoded percent-escape rejected (REJECTED_DOUBLE_ENCODING).' };
  }
  const decodedPath = decoded.split(/[?#]/)[0];
  if (
    /[\u0000-\u001F\u007F\\]/.test(decoded) ||
    !/^\/(?![\\/])/.test(decodedPath) ||
    decodedPath.includes('..') ||
    decodedPath.includes('//') ||
    decodedPath.includes(':')
  ) {
    return { matched: false, status: 400, target: '/', blocked: true, reason: 'Post-decode open-redirect, scheme colon, double-slash, or path-traversal vector blocked.' };
  }
  const cleanPath = ('/' + decodedPath.replace(/^\/+/, '').replace(/\/+$/, '')).toLowerCase();
  if (Object.prototype.hasOwnProperty.call(REDIRECT_MAP, cleanPath)) {
    return {
      matched: true,
      status: 301,
      target: REDIRECT_MAP[cleanPath],
      blocked: false,
      reason: `Permanent 301 redirect rescues legacy / high-intent tourist path (${cleanPath}) -> canonical destination hub.`
    };
  }
  return {
    matched: false,
    status: 200,
    target: cleanPath === '/' ? '/' : `${cleanPath}/`,
    blocked: false,
    reason: 'Path resolves directly on canonical WordPress 6.7+ block architecture.'
  };
}

// 3-Year Total Cost of Ownership (TCO) Model — Required explicitly by Town of Avon RFP
export function calculateThreeYearTco(input = {}) {
  const safe = input && typeof input === 'object' ? input : {};
  const annualHostingUsd = Math.round(clampFinite(safe.annualHostingUsd, 240, 6000, 480));
  const annualDomainDnsUsd = Math.round(clampFinite(safe.annualDomainDnsUsd, 15, 500, 20));
  const includeOptionalSla = Boolean(safe.includeOptionalSla);
  const annualSlaUsd = includeOptionalSla ? 2400 : 0;
  const legacyDmoSaasAnnualUsd = Math.round(clampFinite(safe.legacyDmoSaasAnnualUsd, 4000, 35000, 14000));

  const annualRecurringUsd = annualHostingUsd + annualDomainDnsUsd + annualSlaUsd;
  const threeYearRecurringUsd = annualRecurringUsd * 3;
  const threeYearSaasUsd = legacyDmoSaasAnnualUsd * 3;
  const threeYearSavingsUsd = Math.max(0, threeYearSaasUsd - threeYearRecurringUsd);

  return {
    inputs: { annualHostingUsd, annualDomainDnsUsd, includeOptionalSla, legacyDmoSaasAnnualUsd },
    annualRecurringUsd,
    threeYearRecurringUsd,
    threeYearSaasUsd,
    threeYearSavingsUsd,
    proprietaryLicenseUsd: 0
  };
}

export function buildDestinationJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: 'Avon, Colorado — The Heart of the Valley',
    url: 'https://discoveravon.org/',
    description: 'Year-round Rocky Mountain destination in Colorado’s Vail Valley minutes from Beaver Creek Resort, featuring Nottingham Park, free Avon Transit, alpine trails, dining, and lodging.',
    touristType: ['Skiers & Snowboarders', 'Outdoor Families', 'Midweek Mountain Travelers', 'Arts & Music Visitors'],
    geo: { '@type': 'GeoCoordinates', latitude: 39.6314, longitude: -106.5222 },
    includesAttraction: AVON_EXPERIENCES.slice(0, 4).map((e) => ({
      '@type': 'TouristAttraction',
      name: e.title,
      description: e.summary
    }))
  };
  return JSON.stringify(schema, null, 2).replace(/</g, '\\u003c');
}

// W3C WCAG 2.2 / Colorado HB21-1110 Mathematical Contrast Verification
export function hexToRelativeLuminance(hex) {
  if (typeof hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hex)) {
    throw new TypeError(`Invalid 6-digit hex color: ${hex}`);
  }
  const channels = [1, 3, 5].map((i) => {
    const s = parseInt(hex.slice(i, i + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = hexToRelativeLuminance(fgHex);
  const l2 = hexToRelativeLuminance(bgHex);
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

export const WCAG_CONTRAST_CHECKS = Object.freeze([
  { label: 'Alpine Slate Ink on Mountain Snow Canvas', fg: AVON_PALETTE.alpine, bg: AVON_PALETTE.snow, min: 4.5 },
  { label: 'White Text on Vail Valley Spruce CTA', fg: AVON_PALETTE.paper, bg: AVON_PALETTE.spruce, min: 4.5 },
  { label: 'White Text on Deep Alpine Header', fg: AVON_PALETTE.paper, bg: AVON_PALETTE.alpine, min: 4.5 },
  { label: 'Aspen Amber on Warm Shoulder-Season Badge', fg: AVON_PALETTE.amber, bg: AVON_PALETTE.amberBg, min: 4.5 },
  { label: 'Audit Rust on Alert Rose', fg: AVON_PALETTE.rust, bg: AVON_PALETTE.rustBg, min: 4.5 },
  { label: 'Spruce Text on Soft Transit Mint', fg: AVON_PALETTE.spruce, bg: AVON_PALETTE.spruceBg, min: 4.5 },
  { label: 'Muted Mountain Slate on Pure Paper Card', fg: AVON_PALETTE.muted, bg: AVON_PALETTE.paper, min: 4.5 }
].map((c) => {
  const ratio = contrastRatio(c.fg, c.bg);
  return { ...c, ratio, passAA: ratio >= c.min, passAAA: ratio >= 7.0 };
}));
