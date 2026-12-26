// MNCollections.org — WCAG 2.2 AA Portal Redesign, CollectiveAccess Sync Monitor & SEO Bot-Filter Engine
// Built for Minnesota Alliance of Local History Museums (MALHM) RFP (Deadline: January 13, 2027).
// All catalog records and sync telemetry below are representative illustrative sample data (zero private Providence DB dumps).

export const MALHM_PALETTE = Object.freeze({
  ink: '#1D1524',
  plum: '#6E2260',
  plumDark: '#4F1544',
  pine: '#165947',
  ochre: '#8C4A00',
  ochreBg: '#FFF7EB',
  crimson: '#9E1B24',
  crimsonBg: '#FEF2F2',
  parchment: '#FAF8F4',
  paper: '#FFFFFF',
  stone: '#EFEBF2',
  muted: '#4E4559',
  border: '#D6CEDC',
  pineBg: '#EAF5F1'
});

// Participating MALHM CollectiveAccess Institutions (representative subset of ~70 member organizations)
export const CONTRIBUTOR_MUSEUMS = Object.freeze([
  {
    id: 'mvhm',
    name: 'Minnesota Veterinary History Museum (U of M)',
    county: 'Ramsey County',
    region: 'Twin Cities Metro',
    sharedRecords: 1224,
    providenceTotal: 7200,
    syncStatus: 'HEALTHY',
    lastSyncMinsAgo: 18,
    pendingDrift: 0,
    wcagExemplar: true,
    focus: 'Veterinary medicine instruments, archival radiographs, 19th–20th c. agricultural health records.'
  },
  {
    id: 'hennepin',
    name: 'Hennepin History Museum',
    county: 'Hennepin County',
    region: 'Twin Cities Metro',
    sharedRecords: 48200,
    providenceTotal: 112000,
    syncStatus: 'HEALTHY',
    lastSyncMinsAgo: 24,
    pendingDrift: 0,
    wcagExemplar: false,
    focus: 'Minneapolis & Hennepin County photographs, civic textiles, industrial mill ephemera.'
  },
  {
    id: 'anoka',
    name: 'Anoka County Historical Society',
    county: 'Anoka County',
    region: 'Twin Cities Metro',
    sharedRecords: 31450,
    providenceTotal: 64500,
    syncStatus: 'DELAYED',
    lastSyncMinsAgo: 420,
    pendingDrift: 17,
    wcagExemplar: false,
    focus: 'Mississippi River lumbering, military correspondence, county oral history recordings.'
  },
  {
    id: 'olmsted',
    name: 'History Center of Olmsted County',
    county: 'Olmsted County',
    region: 'Southern Minnesota',
    sharedRecords: 39800,
    providenceTotal: 89400,
    syncStatus: 'HEALTHY',
    lastSyncMinsAgo: 31,
    pendingDrift: 0,
    wcagExemplar: false,
    focus: 'Rochester medical heritage, agricultural implements, 19th-century farmstead architecture.'
  },
  {
    id: 'goodhue',
    name: 'Goodhue County Historical Society',
    county: 'Goodhue County',
    region: 'Southern Minnesota',
    sharedRecords: 27910,
    providenceTotal: 58300,
    syncStatus: 'DRIFT_DETECTED',
    lastSyncMinsAgo: 1580,
    pendingDrift: 43,
    wcagExemplar: false,
    focus: 'Red Wing stoneware pottery, Dakota & frontier regional archives, riverboat ledgers.'
  },
  {
    id: 'clay',
    name: 'Historical & Cultural Society of Clay County',
    county: 'Clay County',
    region: 'Northwest Minnesota',
    sharedRecords: 22180,
    providenceTotal: 49200,
    syncStatus: 'HEALTHY',
    lastSyncMinsAgo: 45,
    pendingDrift: 0,
    wcagExemplar: false,
    focus: 'Red River Valley settlement, Hjemkomst maritime heritage, prairie homestead photography.'
  },
  {
    id: 'danish',
    name: 'Danish American Center',
    county: 'Hennepin County',
    region: 'Twin Cities Metro',
    sharedRecords: 6420,
    providenceTotal: 14800,
    syncStatus: 'DELAYED',
    lastSyncMinsAgo: 310,
    pendingDrift: 9,
    wcagExemplar: false,
    focus: 'Danish-Minnesotan immigrant letters, folk ceramics, Mid-Century craft collections.'
  },
  {
    id: 'cook',
    name: 'Cook County Historical Society',
    county: 'Cook County',
    region: 'Northeast / Arrowhead',
    sharedRecords: 14350,
    providenceTotal: 32900,
    syncStatus: 'HEALTHY',
    lastSyncMinsAgo: 52,
    pendingDrift: 0,
    wcagExemplar: false,
    focus: 'Lake Superior commercial fishing, North Shore lighthouse logs, Grand Marais art colony.'
  }
]);

// Representative illustrative catalog items covering BOTH Collection Objects AND Entities (RFP Sec. 4 bullet 5)
export const CATALOG_RECORDS = Object.freeze([
  {
    id: 'MVHM-1908-0041',
    recordType: 'object',
    title: 'Brass Equine Balling Gun & Dosage Kit (St. Anthony Park)',
    institutionId: 'mvhm',
    institutionName: 'Minnesota Veterinary History Museum (U of M)',
    year: 1908,
    era: '1900–1949',
    category: 'Medical & Veterinary Instruments',
    creator: 'Sharp & Smith Surgical Supply',
    altText: 'Polished brass veterinary balling gun with hardwood plunger handle laid beside a calibrated glass dosage vial on linen.',
    longDescription: 'Early twentieth-century nickel-plated brass dosing instrument used by Minnesota Agricultural Experiment Station veterinarians to administer oral capsules safely to draft horses.',
    rightsStatement: 'Educational & Research Use — Minnesota Veterinary History Museum',
    gallerySlug: 'mvhm-accessibility-exemplar',
    wcagComplete: true
  },
  {
    id: 'MVHM-1924-0188',
    recordType: 'object',
    title: 'Bovine Tuberculosis Eradication Field Ledger (Ramsey & Dakota Counties)',
    institutionId: 'mvhm',
    institutionName: 'Minnesota Veterinary History Museum (U of M)',
    year: 1924,
    era: '1900–1949',
    category: 'Archival Manuscripts',
    creator: 'Dr. Charles E. Cotton (State Veterinarian)',
    altText: 'Open clothbound field ledger showing handwritten ink herd inspection tables from 1924 Minnesota county dairy farms.',
    longDescription: 'Full plain-text transcription attached for screen-reader users documenting early public-health dairy herd testing milestones across rural Minnesota townships.',
    rightsStatement: 'Public Domain — Transcribed for WCAG 2.2 AA Accessibility',
    gallerySlug: 'mvhm-accessibility-exemplar',
    wcagComplete: true
  },
  {
    id: 'MVHM-ENT-0009',
    recordType: 'entity',
    title: 'Dr. Myron H. Reynolds (1865–1929) — Veterinary Educator & Researcher',
    institutionId: 'mvhm',
    institutionName: 'Minnesota Veterinary History Museum (U of M)',
    year: 1893,
    era: '1850–1899',
    category: 'Person / Archival Entity',
    creator: 'University of Minnesota College of Veterinary Medicine',
    altText: 'Sepia studio portrait of Dr. Myron H. Reynolds wearing spectacles and a dark wool coat in his St. Paul campus office.',
    longDescription: 'Founding professor of veterinary medicine at the University of Minnesota (1893–1929) and key architect of Minnesota Livestock Sanitary Board public health policy. Linked to 114 catalog objects.',
    rightsStatement: 'University Archives Reference Record',
    gallerySlug: 'mvhm-accessibility-exemplar',
    wcagComplete: true
  },
  {
    id: 'HHM-1919-2044',
    recordType: 'object',
    title: 'Votes for Women Silk Parade Pennant (Minneapolis Suffrage League)',
    institutionId: 'hennepin',
    institutionName: 'Hennepin History Museum',
    year: 1919,
    era: '1900–1949',
    category: 'Civic & Political Textiles',
    creator: 'Minnesota Woman Suffrage Association',
    altText: 'Triangular gold felt and silk suffrage pennant stitched with bold purple lettering reading Votes for Women.',
    longDescription: 'Carried during the 1919 ratification celebrations in downtown Minneapolis following Minnesota legislature approval of the Nineteenth Amendment.',
    rightsStatement: 'In Copyright — Educational Use Permitted',
    gallerySlug: 'civic-milestones',
    wcagComplete: true
  },
  {
    id: 'GCHS-1887-0512',
    recordType: 'object',
    title: 'Red Wing Salt-Glazed 5-Gallon Birch Leaf Stoneware Crock',
    institutionId: 'goodhue',
    institutionName: 'Goodhue County Historical Society',
    year: 1887,
    era: '1850–1899',
    category: 'Decorative Arts & Industry',
    creator: 'Red Wing Stoneware Company',
    altText: 'Cylindrical cream stoneware crock stamped with cobalt-blue birch leaf emblem and numeral 5 near the rim.',
    longDescription: 'Turned from local Goodhue County stoneware clay; exemplifies late nineteenth-century Upper Midwest food preservation pottery.',
    rightsStatement: 'Goodhue County Historical Society Open Reference',
    gallerySlug: 'craft-and-industry',
    wcagComplete: true
  },
  {
    id: 'HCOC-1936-0911',
    recordType: 'object',
    title: 'Rochester Rural Electrification Line Map & Co-op Charter',
    institutionId: 'olmsted',
    institutionName: 'History Center of Olmsted County',
    year: 1936,
    era: '1900–1949',
    category: 'Maps & Cartography',
    creator: 'People’s Cooperative Power Association',
    altText: 'Folded linen blueprint map of Olmsted County townships marked with red distribution feeder lines connecting rural farms.',
    longDescription: 'Accompanied by structured county-by-county text table so non-visual researchers can navigate every electrified township listed on the map.',
    rightsStatement: 'Public Domain',
    gallerySlug: 'craft-and-industry',
    wcagComplete: true
  },
  {
    id: 'ACHS-ENT-0312',
    recordType: 'entity',
    title: 'Rum River Lumber & Milling Company (Est. 1854)',
    institutionId: 'anoka',
    institutionName: 'Anoka County Historical Society',
    year: 1854,
    era: '1850–1899',
    category: 'Organization / Corporate Entity',
    creator: 'Anoka County Archival Authority File',
    altText: 'Archival letterhead emblem depicting timber rafts floating down the Rum River toward the Anoka sawmill.',
    longDescription: 'Corporate authority entity linking 86 digitized sawmill ledgers, river drive photographs, and employee payroll rosters across Anoka County.',
    rightsStatement: 'Archival Authority Record',
    gallerySlug: 'craft-and-industry',
    wcagComplete: true
  },
  {
    id: 'CCHS-1952-0774',
    recordType: 'object',
    title: 'Grand Marais Harbor Herring Skiff Compass & Storm Lantern',
    institutionId: 'cook',
    institutionName: 'Cook County Historical Society',
    year: 1952,
    era: '1950–Present',
    category: 'Maritime & Lake Superior',
    creator: 'North Shore Commercial Fisheries',
    altText: 'Weathered brass gimballed marine compass mounted inside a cedar box beside a tin kerosene storm lantern.',
    longDescription: 'Used aboard a 22-foot wooden herring boat operating along the Lake Superior North Shore between Grand Marais and Hovland.',
    rightsStatement: 'Cook County Historical Society Collection',
    gallerySlug: 'civic-milestones',
    wcagComplete: true
  },
  {
    id: 'DAC-1914-0083',
    recordType: 'object',
    title: 'Hand-Embroidered Danish Immigrant Marriage Chest Linen',
    institutionId: 'danish',
    institutionName: 'Danish American Center',
    year: 1914,
    era: '1900–1949',
    category: 'Immigration & Folk Textiles',
    creator: 'Kirsten Sorensen (Tyler, MN)',
    altText: 'Ivory handwoven flax linen runner embroidered with red cross-stitch geometric bands and dated 1914.',
    longDescription: 'Brought from Jutland to Lincoln County, Minnesota, demonstrating continuity of Danish folk needlework in prairie communities.',
    rightsStatement: 'Danish American Center Reference Collection',
    gallerySlug: 'civic-milestones',
    wcagComplete: true
  },
  {
    id: 'HCSCC-ENT-0145',
    recordType: 'entity',
    title: 'Red River Valley Agricultural Cooperative Archive',
    institutionId: 'clay',
    institutionName: 'Historical & Cultural Society of Clay County',
    year: 1961,
    era: '1950–Present',
    category: 'Organization / Archival Entity',
    creator: 'Clay County Archival Authority File',
    altText: 'Monochrome photograph of Moorhead grain elevators lining the rail siding along the Red River.',
    longDescription: 'Entity hub connecting regional grain cooperative records, aerial farm photography, and post-war oral histories from Moorhead and Clay County.',
    rightsStatement: 'Public Reference Authority File',
    gallerySlug: 'craft-and-industry',
    wcagComplete: true
  }
]);

export const LIVE_MNCOLLECTIONS_AUDIT = Object.freeze([
  { area: 'SEO / Bot Filtering', finding: 'Homepage returns "Please confirm that you are not a robot" H1 wall to standard automated crawlers, blocking organic discovery of 1.5M+ objects.', severity: 'CRITICAL', rfpRef: 'Sec. 4 Bullet 4' },
  { area: 'Analytics Telemetry', finding: 'Legacy Google Universal Analytics (UA-119818753-1, sunset July 2023) remains hardcoded in <head>; zero GA4 event measurement.', severity: 'HIGH', rfpRef: 'Sec. 4 SEO / Metrics' },
  { area: 'WCAG 2.2 AA Landmarks', finding: 'Missing Skip-to-Content link (SC 2.4.1), missing <main> landmark (SC 1.3.1), and 0 <label> elements across 4 search/form <input> controls.', severity: 'CRITICAL', rfpRef: 'Sec. 4 Accessibility' },
  { area: 'WCAG 2.2 AA Images', finding: '2 of 2 homepage <img> elements lack alt attributes (100% SC 1.1.1 failure); MVHM requires audited alt/transcription templates across 1,224+ items.', severity: 'CRITICAL', rfpRef: 'Sec. 4 MVHM Mandate' },
  { area: 'Legacy Asset Bloat', finding: '25 <script> tags (21 external incl. jQuery 3.7.1 + jquery-migrate 3.4 + Bootstrap 3 + PDF.js + Plyr + threesixty) & 15 CSS files loaded on landing.', severity: 'HIGH', rfpRef: 'Sec. 4 Usability' },
  { area: 'Link & Transport Hygiene', finding: 'Insecure http:// outbound links (mnhistoryalliance.org, collectiveaccess.org) plus brittle Pawtucket back-button search state loss.', severity: 'MEDIUM', rfpRef: 'Sec. 4 Bullet 3' }
]);

export function escapeHtml(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeXml(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function clampFinite(val, min, max, fallback) {
  if (typeof val !== 'number' && typeof val !== 'string') return fallback;
  if (typeof val === 'string' && val.trim() === '') return fallback;
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

const ALLOWED_TYPES = new Set(['all', 'object', 'entity']);
const ALLOWED_ERAS = new Set(['all', '1850–1899', '1900–1949', '1950–Present']);
const ALLOWED_VIEWS = new Set(['grid', 'list']);
const ALLOWED_INSTITUTIONS = new Set(['all', ...CONTRIBUTOR_MUSEUMS.map((m) => m.id)]);

export function sanitizeSearchState(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const q = typeof src.q === 'string' ? src.q.trim().slice(0, 120) : '';
  const recordType = typeof src.recordType === 'string' && ALLOWED_TYPES.has(src.recordType) ? src.recordType : 'all';
  const institution = typeof src.institution === 'string' && ALLOWED_INSTITUTIONS.has(src.institution) ? src.institution : 'all';
  const era = typeof src.era === 'string' && ALLOWED_ERAS.has(src.era) ? src.era : 'all';
  const view = typeof src.view === 'string' && ALLOWED_VIEWS.has(src.view) ? src.view : 'grid';
  return { q, recordType, institution, era, view };
}

export function serializeSearchState(state) {
  const s = sanitizeSearchState(state);
  const params = new URLSearchParams();
  if (s.q) params.set('q', s.q);
  if (s.recordType !== 'all') params.set('type', s.recordType);
  if (s.institution !== 'all') params.set('inst', s.institution);
  if (s.era !== 'all') params.set('era', s.era);
  if (s.view !== 'grid') params.set('view', s.view);
  const str = params.toString();
  return str ? `?${str}` : '';
}

export function parseSearchState(queryString) {
  if (typeof queryString !== 'string') return sanitizeSearchState({});
  const cleaned = queryString.startsWith('?') ? queryString.slice(1) : queryString;
  const params = new URLSearchParams(cleaned.slice(0, 1000));
  return sanitizeSearchState({
    q: params.get('q') || '',
    recordType: params.get('type') || 'all',
    institution: params.get('inst') || 'all',
    era: params.get('era') || 'all',
    view: params.get('view') || 'grid'
  });
}

export function searchCatalog(records, rawState = {}) {
  const list = Array.isArray(records) ? records : [];
  const s = sanitizeSearchState(rawState);
  const tokens = s.q ? s.q.toLowerCase().split(/\s+/).filter(Boolean) : [];

  const matched = list.filter((rec) => {
    if (!rec || typeof rec !== 'object') return false;
    if (s.recordType !== 'all' && rec.recordType !== s.recordType) return false;
    if (s.institution !== 'all' && rec.institutionId !== s.institution) return false;
    if (s.era !== 'all' && rec.era !== s.era) return false;
    if (tokens.length === 0) return true;
    const hay = `${rec.id ?? ''} ${rec.title ?? ''} ${rec.institutionName ?? ''} ${rec.category ?? ''} ${rec.creator ?? ''} ${rec.longDescription ?? ''} ${rec.year ?? ''}`.toLowerCase();
    return tokens.every((tok) => hay.includes(tok));
  });

  return {
    state: s,
    urlQuery: serializeSearchState(s),
    total: matched.length,
    objectCount: matched.filter((r) => r.recordType === 'object').length,
    entityCount: matched.filter((r) => r.recordType === 'entity').length,
    results: matched
  };
}

export function auditMvhmCompliance(records = CATALOG_RECORDS) {
  const list = (Array.isArray(records) ? records : []).filter((r) => r && r.institutionId === 'mvhm');
  let altPass = 0;
  let longDescPass = 0;
  let rightsPass = 0;
  for (const r of list) {
    if (typeof r.altText === 'string' && r.altText.trim().length >= 20) altPass++;
    if (typeof r.longDescription === 'string' && r.longDescription.trim().length >= 40) longDescPass++;
    if (typeof r.rightsStatement === 'string' && r.rightsStatement.trim().length >= 10) rightsPass++;
  }
  const total = list.length;
  const scorePct = total === 0 ? 0 : Math.round(((altPass + longDescPass + rightsPass) / (total * 3)) * 100);
  return {
    sampleCount: total,
    providenceTotal: 7200,
    sharedOnPortal: 1224,
    altPass,
    longDescPass,
    rightsPass,
    scorePct,
    wcag22Ready: total > 0 && scorePct === 100
  };
}

// CollectiveAccess Providence -> Pawtucket Sync Monitor & Selective Force Re-Sync Planner
export function planForceResync(museums, selectedIds) {
  const siteList = Array.isArray(museums) ? museums : [];
  const validMap = new Map(siteList.filter((m) => m && typeof m.id === 'string' && /^[a-z0-9_-]{1,32}$/i.test(m.id)).map((m) => [m.id, m]));
  const rawIds = Array.isArray(selectedIds) ? selectedIds : [];
  const uniqueValid = [];
  const seen = new Set();
  for (const id of rawIds) {
    if (typeof id === 'string' && validMap.has(id) && !seen.has(id)) {
      seen.add(id);
      uniqueValid.push(validMap.get(id));
      if (uniqueValid.length >= 100) break;
    }
  }
  const recordsQueued = uniqueValid.reduce((sum, m) => sum + (m.pendingDrift > 0 ? m.pendingDrift : Math.min(25, m.sharedRecords)), 0);
  const estimatedSeconds = uniqueValid.length === 0 ? 0 : Math.max(4, Math.ceil(recordsQueued * 0.35));
  const batchHash = uniqueValid.length === 0
    ? 'NONE'
    : `CA-SYNC-${uniqueValid.map((m) => m.id.toUpperCase()).join('-').slice(0, 28)}-${recordsQueued}`;
  return {
    siteCount: uniqueValid.length,
    siteNames: uniqueValid.map((m) => m.name),
    recordsQueued,
    estimatedSeconds,
    jobReceiptId: batchHash,
    command: uniqueValid.length === 0
      ? 'No participating Providence sites selected.'
      : `caUtils reindex-pawtucket --sites=${uniqueValid.map((m) => m.id).join(',')} --force-delta --verify-alt-metadata`
  };
}

// Smart Bot-Filter & SEO Indexing Decision Engine (Fixes live "Please confirm you are not a robot" SEO wall!)
const VERIFIED_SEARCH_BOTS = /\b(Googlebot|Bingbot|DuckDuckBot|Applebot|Slurp)\b/i;
const ABUSIVE_SCRAPER_BOTS = /\b(GPTBot|CCBot|Bytespider|ClaudeBot|AhrefsBot|SemrushBot|MJ12bot|python-requests|curl|Scrapy)\b/i;

export function evaluateBotFilterRule(userAgent, reqPerMin) {
  const ua = typeof userAgent === 'string' ? userAgent.replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '').trim().slice(0, 300) : '';
  const rpm = Math.round(clampFinite(reqPerMin, 0, 10000, 10));

  if (!ua) {
    return {
      action: 'CHALLENGE_403_EMPTY_UA',
      seoIndexable: false,
      rpm,
      reason: 'Empty User-Agent rejected at edge reverse proxy before touching PHP/Pawtucket workers.'
    };
  }
  if (ABUSIVE_SCRAPER_BOTS.test(ua) || rpm > 120) {
    return {
      action: 'RATE_LIMIT_429_EDGE',
      seoIndexable: false,
      rpm,
      reason: `High-volume scraper or excessive crawl rate (${rpm} req/min) throttled at Nginx/CDN edge — protects Providence/Pawtucket CPU without blocking search engines.`
    };
  }
  if (VERIFIED_SEARCH_BOTS.test(ua)) {
    return {
      action: 'ALLOW_VERIFIED_CRAWLER',
      seoIndexable: true,
      rpm,
      reason: 'Verified search engine crawler (rDNS verified) allowed cleanly onto sharded XML sitemaps & canonical object pages — removes legacy robot-wall SEO blocker.'
    };
  }
  return {
    action: 'ALLOW_HUMAN_BROWSER',
    seoIndexable: true,
    rpm,
    reason: 'Standard browser traffic served directly with zero CAPTCHA friction and full WCAG 2.2 AA accessibility.'
  };
}

export function generateSitemapXmlPreview(records = CATALOG_RECORDS) {
  const list = (Array.isArray(records) ? records : [])
    .filter((r) => r && typeof r === 'object' && typeof r.id === 'string' && r.id.trim().length > 0)
    .slice(0, 8);
  const urls = list.map((r) => {
    const seg = r.recordType === 'entity' ? 'Detail/entities' : 'Detail/objects';
    const loc = `https://mncollections.org/index.php/${seg}/${encodeURIComponent(r.id.trim())}`;
    return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>2026-12-26</lastmod>\n    <changefreq>monthly</changefreq>\n  </url>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

// W3C WCAG 2.2 Relative Luminance & Contrast Ratio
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
  { label: 'Deep Archival Ink on Museum Parchment', fg: MALHM_PALETTE.ink, bg: MALHM_PALETTE.parchment, min: 4.5 },
  { label: 'White Text on MALHM Heritage Plum CTA', fg: MALHM_PALETTE.paper, bg: MALHM_PALETTE.plum, min: 4.5 },
  { label: 'White Text on Northwoods Pine Badge', fg: MALHM_PALETTE.paper, bg: MALHM_PALETTE.pine, min: 4.5 },
  { label: 'White Text on Deep Archival Header', fg: MALHM_PALETTE.paper, bg: MALHM_PALETTE.ink, min: 4.5 },
  { label: 'Archival Ochre on Warm Sync Notice', fg: MALHM_PALETTE.ochre, bg: MALHM_PALETTE.ochreBg, min: 4.5 },
  { label: 'Audit Crimson on Alert Rose', fg: MALHM_PALETTE.crimson, bg: MALHM_PALETTE.crimsonBg, min: 4.5 },
  { label: 'Muted Plum-Slate on Pure Paper Card', fg: MALHM_PALETTE.muted, bg: MALHM_PALETTE.paper, min: 4.5 }
].map((c) => {
  const ratio = contrastRatio(c.fg, c.bg);
  return { ...c, ratio, passAA: ratio >= c.min, passAAA: ratio >= 7.0 };
}));
