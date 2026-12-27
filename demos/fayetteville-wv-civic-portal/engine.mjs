/**
 * Town of Fayetteville, West Virginia — WCAG 2.1/2.2 AA Civic & Gorge Gateway Engine
 * Pure zero-dependency ESM logic for:
 *  1. Exact WCAG 2.1 sRGB contrast math (0.04045 threshold) + live Fayetteville brand audit
 *  2. 2-click audience/service directory & accessible barrier/request submission
 *  3. Searchable Council meetings, document library & events + OWASP-safe CSV export
 *  4. Staff CMS accessibility & staging-leak pre-publish guardrail validator
 *  5. Hardened 301 redirect & WP Engine leak resolver (zero open-redirect / double-encoding bypasses)
 *  6. 3-Year TCO & optional wish-list calculator (0% hosting markup)
 */

export const EMPIRICAL_AUDIT_FAYETTEVILLE = Object.freeze({
  domain: 'fayettevillewv.gov',
  auditedDate: '2026-12-27',
  dualUaStatus: { browserUa: 200, plainFetch: 200, htmlBytes: 44143 },
  pagesAudited: 17,
  skipLinksFound: 0,
  imagesAudited: 68,
  missingAltAttr: 18,
  emptyAltAttr: 25,
  missingOrEmptyAlt: 43,
  wpEngineHostLeaksTotal: 36,
  wpEnginePagesAffected: 14,
  fayettestageLeaks: 2,
  fayettevilleWvWpeLeaks: 34,
  insecureHttpWpeLinks: 21,
  securityHeadersPresent: 0,
  securityHeadersChecked: 6,
  exposedWpRestUsers: 5,
  wpInventory: {
    pages: 50,
    posts: 57,
    media: 800,
    customPostTypes: ['council', 'tribe_events', 'tribe_venue', 'tribe_organizer']
  },
  gtmContainer: 'GTM-TGBMWPD',
  resident404Paths: [
    '/pay/', '/payments/', '/make-payments/', '/permits/', '/ordinances/',
    '/agendas/', '/minutes/', '/calendar/', '/forms/', '/accessibility/',
    '/jobs/', '/bids/', '/rfp/', '/search/'
  ],
  thirdPartyIntegrations: [
    {
      name: 'Xpress-pay Online Payments',
      url: 'https://pay.xpress-pay.com/org/2A7ACB4816844EA',
      control: 'External Third-Party Hosted Portal',
      flagStrategy: 'Explicit external-portal disclosure badge, keyboard-accessible handoff, and direct Treasurer phone/in-person alternative (304-574-0101).'
    },
    {
      name: 'American Legal Publishing (Codified Ordinances)',
      url: 'https://codelibrary.amlegal.com/codes/fayetteville/latest/overview',
      control: 'External Third-Party Code Library',
      flagStrategy: 'Clear external legal archive banner, Town Recorder accessible-format request link, and semantic topical jump links.'
    },
    {
      name: 'Town of Fayetteville Facebook Page',
      url: 'https://www.facebook.com/TownOfFayetteville/',
      control: 'External Social Platform',
      flagStrategy: 'Never used as sole source for public notices; all alerts mirrored natively as WCAG AA HTML posts on fayettevillewv.gov.'
    },
    {
      name: 'Google Tag Manager Container',
      url: 'https://fayettevillewv.gov/',
      control: 'Town-Owned Analytics (GTM-TGBMWPD)',
      flagStrategy: 'Zero visual DOM interference, non-blocking load, full admin handover to Town-owned Google account.'
    },
    {
      name: 'TextMyGov Resident Widget',
      url: 'https://textmygov.com/',
      control: 'Third-Party Script (textmygov.com/widget-update/dist/app.js)',
      flagStrategy: 'Flagged in Accessibility Statement; evaluated during discovery to verify keyboard/focus-trap compliance or replace with native accessible SMS instructions.'
    }
  ]
});

export const LEGACY_BRAND_AUDIT = Object.freeze([
  { token: 'Legacy Bright Green', hex: '#0CC13D', uses: 22, bg: '#FFFFFF', replacementName: 'Appalachian Pine', replacementHex: '#14532D', replacementBg: '#FFFFFF', role: 'Primary buttons, focus links & badges' },
  { token: 'Legacy Medium Green', hex: '#219653', uses: 13, bg: '#FFFFFF', replacementName: 'Forest Action Green', replacementHex: '#166534', replacementBg: '#FFFFFF', role: 'Secondary CTAs & active nav indicators' },
  { token: 'Legacy Leaf Green', hex: '#1C8D3B', uses: 9, bg: '#FFFFFF', replacementName: 'Gorge Spruce Dark', replacementHex: '#0F2E22', replacementBg: '#FFFFFF', role: 'Headings, hero surfaces & primary borders' },
  { token: 'Legacy Bridge Gold', hex: '#EBBD48', uses: 11, bg: '#FFFFFF', replacementName: 'Accessible Ochre / Dark-Surface Gold', replacementHex: '#855800', replacementBg: '#FFFFFF', role: 'Text accents (#855800 on white) & Gorge Gold (#EBBD48 strictly on #0F2E22 dark bands = 8.30:1 AAA)' },
  { token: 'Legacy Muted Gray', hex: '#828282', uses: 6, bg: '#FFFFFF', replacementName: 'Slate Ink', replacementHex: '#33413B', replacementBg: '#FFFFFF', role: 'Body captions, metadata & table labels' },
  { token: 'Legacy Steel Blue', hex: '#678FA8', uses: 2, bg: '#FFFFFF', replacementName: 'New River Slate', replacementHex: '#1E4E68', replacementBg: '#FFFFFF', role: 'Informational notices & recreation callouts' }
]);

export const SERVICES_CATALOG = Object.freeze([
  {
    id: 'svc-pay',
    title: 'Pay Utility Bills, B&O Taxes & Town Fees',
    audience: ['residents', 'businesses'],
    department: "Treasurer's Office",
    clicks: 2,
    destination: 'https://pay.xpress-pay.com/org/2A7ACB4816844EA',
    external: true,
    thirdPartyLabel: 'Xpress-pay (External Portal)',
    summary: 'Verified Town Xpress-pay portal for municipal payments, paired with Town Hall drop-off and phone support (304-574-0101).'
  },
  {
    id: 'svc-ordinances',
    title: 'Codified Town Ordinances & Zoning Code',
    audience: ['residents', 'businesses'],
    department: 'Recorder & Zoning',
    clicks: 2,
    destination: 'https://codelibrary.amlegal.com/codes/fayetteville/latest/overview',
    external: true,
    thirdPartyLabel: 'American Legal Publishing (External)',
    summary: 'Official searchable municipal code hosted by American Legal Publishing with accessible HTML request path for residents.'
  },
  {
    id: 'svc-meetings',
    title: 'Town Council Agendas, Minutes & Public Notices',
    audience: ['residents', 'staff'],
    department: 'Town Council',
    clicks: 1,
    destination: '#records',
    external: false,
    thirdPartyLabel: 'Native WCAG 2.1 AA',
    summary: 'Regular Council sessions on the 1st and 3rd Thursdays at 6:00 PM at Town Hall (125 N. Court St.), with structured HTML summaries.'
  },
  {
    id: 'svc-gorge',
    title: 'New River Gorge Visitor, Parking & Bridge Day Info',
    audience: ['visitors', 'residents'],
    department: 'Tourism & Parks',
    clicks: 1,
    destination: '#records',
    external: false,
    thirdPartyLabel: 'Canonical fayettevillewv.gov (0 Staging Leaks)',
    summary: 'Lightweight mobile-first downtown parking, trailhead access, Town Park & Skate Park info, and Bridge Day (3rd Saturday in October).'
  },
  {
    id: 'svc-business',
    title: 'Municipal Business License, Permits & Zoning',
    audience: ['businesses'],
    department: 'Zoning & Code Enforcement',
    clicks: 2,
    destination: '#records',
    external: false,
    thirdPartyLabel: 'Native HTTPS + HTML Forms',
    summary: 'New Business Start Guide, B&O tax filings, building/zoning permits, and municipal vendor license workflows.'
  },
  {
    id: 'svc-parks',
    title: 'Fayetteville Parks, Shelter Reservations & Recycling',
    audience: ['residents', 'visitors'],
    department: 'Parks & Public Works',
    clicks: 2,
    destination: '#records',
    external: false,
    thirdPartyLabel: 'Native WCAG 2.1 AA',
    summary: 'Town Park, Huse Memorial Park, Skate Park, shelter reservations, and residential recycling schedules.'
  },
  {
    id: 'svc-safety',
    title: 'Police, Fire Department & Emergency Alerts',
    audience: ['residents', 'visitors'],
    department: 'Police & Fire',
    clicks: 1,
    destination: '#services',
    external: false,
    thirdPartyLabel: 'Native Alert Banner + Facebook Mirror',
    summary: 'Non-emergency contacts, public safety announcements, and accessible application packets (zero insecure HTTP links).'
  },
  {
    id: 'svc-staff',
    title: 'Staff Block-Pattern Publishing & Accessibility Guardrails',
    audience: ['staff'],
    department: 'Town Administration',
    clicks: 1,
    destination: '#cms',
    external: false,
    thirdPartyLabel: 'WordPress 6.7+ Role-Based CMS',
    summary: 'Pre-built accessible section patterns with automated alt-text, heading-order, contrast, and staging-URL checks before publishing.'
  }
]);

export const PUBLIC_RECORDS = Object.freeze([
  { id: 'rec-2026-12-17', category: 'Agenda & Minutes', date: '2026-12-17', title: 'Town Council Regular Meeting Minutes — December 17, 2026', department: 'Town Council', format: 'HTML Summary + Tagged PDF', status: 'WCAG AA Ready', audience: 'Residents' },
  { id: 'rec-2026-12-08', category: 'Procurement / RFP', date: '2026-12-08', title: 'Town of Fayetteville Website Redesign RFP (ADA Title II / WCAG 2.1 AA)', department: 'Town Manager', format: 'HTML + Accessible PDF', status: 'Open through Jan 21, 2027', audience: 'Businesses' },
  { id: 'rec-2026-12-03', category: 'Agenda & Minutes', date: '2026-12-03', title: 'Town Council Regular Meeting Minutes — December 3, 2026', department: 'Town Council', format: 'Legacy PDF', status: 'Remediation Queued (WL-1)', audience: 'Residents' },
  { id: 'rec-biz-guide', category: 'Business & Permits', date: '2026-10-15', title: 'New Business Start Guide & Municipal Business License Packet', department: 'Zoning & Treasurer', format: 'HTML Guide + Form', status: 'Rescued from HTTP WP Engine Leak', audience: 'Businesses' },
  { id: 'rec-bo-tax', category: 'Business & Permits', date: '2026-10-01', title: 'Business & Occupation (B&O) Tax Filing Instructions', department: "Treasurer's Office", format: 'HTML + Xpress-pay Handoff', status: 'Rescued from HTTP WP Engine Leak', audience: 'Businesses' },
  { id: 'rec-event-council', category: 'Events & Meetings', date: '2027-01-07', title: 'Town Council Regular Session (1st Thursday, 6:00 PM — 125 N. Court St.)', department: 'Town Council', format: 'Public Meeting', status: 'ADA Accessible Venue & Live Notice', audience: 'Residents' },
  { id: 'rec-event-council-2', category: 'Events & Meetings', date: '2027-01-21', title: 'Town Council Regular Session & Website RFP Closing (4:00 PM)', department: 'Town Council', format: 'Public Meeting / Deadline', status: 'WCAG AA Calendar Entry', audience: 'Businesses' },
  { id: 'rec-event-bridgeday', category: 'Events & Meetings', date: '2027-10-16', title: 'Bridge Day 2027 — New River Gorge Downtown Visitor & Parking Hub', department: 'Tourism & Public Safety', format: 'Mobile-First Event Page', status: 'Rural-Bandwidth Optimized (<180 KB)', audience: 'Visitors' }
]);

export const REDIRECT_MAP = Object.freeze({
  '/pay/': { target: '/departments/treasurers-office/#xpress-pay', code: 301, reason: 'Rescues resident 404 to verified Xpress-pay payment guide' },
  '/payments/': { target: '/departments/treasurers-office/#xpress-pay', code: 301, reason: 'Rescues resident 404 to verified Xpress-pay payment guide' },
  '/make-payments/': { target: '/departments/treasurers-office/#xpress-pay', code: 301, reason: 'Rescues legacy nav comment path to verified Xpress-pay hub' },
  '/permits/': { target: '/departments/zoning-department/', code: 301, reason: 'Rescues business permit shortcut to Zoning & Code Enforcement' },
  '/ordinances/': { target: '/departments/town-council/#codified-ordinances', code: 301, reason: 'Rescues ordinance lookup to American Legal Publishing handoff' },
  '/agendas/': { target: '/news/public-notices/', code: 301, reason: 'Rescues Council agenda shortcut to Public Meetings & Notices' },
  '/minutes/': { target: '/news/public-notices/', code: 301, reason: 'Rescues Council minutes shortcut to searchable Document Library' },
  '/calendar/': { target: '/events/', code: 301, reason: 'Canonicalizes calendar lookup to WCAG-compliant Events Calendar' },
  '/forms/': { target: '/document-library/', code: 301, reason: 'Routes form seekers to accessible HTML forms & library' },
  '/accessibility/': { target: '/accessibility-statement/', code: 301, reason: 'Routes ADA visitors to mandatory WCAG 2.1 AA Statement & Barrier Form' },
  '/jobs/': { target: '/about-fayetteville/employment/', code: 301, reason: 'Replaces insecure HTTP staging PDF link with canonical employment page' },
  '/bids/': { target: '/news/public-notices/#procurement', code: 301, reason: 'Routes contractors to open Town RFPs & Procurement notices' },
  '/rfp/': { target: '/news/public-notices/#procurement', code: 301, reason: 'Routes RFP bidders directly to active Town solicitations' },
  '/search/': { target: '/?s=', code: 301, reason: 'Redirects direct /search/ hits to accessible native site search' },
  '/tourism-information/': { target: '/visit-fayetteville/', code: 301, reason: 'Replaces homepage fayettestage.wpengine.com leak with canonical tourism hub' }
});

/**
 * Exact WCAG 2.1 relative luminance & contrast ratio (0.04045 sRGB threshold).
 */
export function parseHexColor(hex) {
  if (typeof hex !== 'string') return null;
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const n = parseInt(clean, 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
    normalized: `#${clean.toUpperCase()}`
  };
}

export function relativeLuminance(rgb) {
  const linear = [rgb.r, rgb.g, rgb.b].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function computeWcagContrast(fgHex, bgHex) {
  const fg = parseHexColor(fgHex);
  const bg = parseHexColor(bgHex);
  if (!fg || !bg) {
    return { valid: false, error: 'Enter valid 6-digit hex colors (e.g., #14532D and #FFFFFF).' };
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

export function filterServices({ audience = 'all', query = '' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  const aud = String(audience || 'all').toLowerCase();
  return SERVICES_CATALOG.filter((item) => {
    const audOk = aud === 'all' || item.audience.includes(aud);
    if (!audOk) return false;
    if (!q) return true;
    const hay = `${item.title} ${item.department} ${item.summary} ${item.thirdPartyLabel}`.toLowerCase();
    return hay.includes(q);
  });
}

export function filterRecords({ category = 'all', query = '' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  const cat = String(category || 'all').toLowerCase();
  return PUBLIC_RECORDS.filter((rec) => {
    const catOk = cat === 'all' || rec.category.toLowerCase() === cat;
    if (!catOk) return false;
    if (!q) return true;
    const hay = `${rec.title} ${rec.department} ${rec.category} ${rec.format} ${rec.status} ${rec.date}`.toLowerCase();
    return hay.includes(q);
  });
}

/**
 * OWASP-hardened CSV cell sanitizer:
 * Neutralizes leading whitespace + formula triggers (=, +, -, @, tab, CR) BEFORE newline flattening.
 */
export function sanitizeCsvCell(value) {
  const raw = value === null || value === undefined ? '' : String(value);
  const needsPrefix = /^\s*[=+\-@\t\r]/.test(raw);
  const flattened = raw.replace(/\r?\n/g, ' ');
  const safe = needsPrefix ? `'${flattened}` : flattened;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportRecordsCsv(records) {
  const list = Array.isArray(records) ? records : [];
  const header = ['Record ID', 'Category', 'Date', 'Title', 'Department', 'Format', 'Accessibility Status'].map(sanitizeCsvCell).join(',');
  const rows = list.map((r) => [
    r.id, r.category, r.date, r.title, r.department, r.format, r.status
  ].map(sanitizeCsvCell).join(','));
  return [header, ...rows].join('\n');
}

/**
 * Accessible form validation for resident service requests & WCAG barrier reporting.
 */
export function validateServiceSubmission({ name = '', email = '', type = 'service', pageUrl = '', details = '' } = {}) {
  const errors = {};
  const cleanName = String(name).trim();
  const cleanEmail = String(email).trim();
  const cleanDetails = String(details).trim();
  const cleanUrl = String(pageUrl).trim();

  if (cleanName.length < 2 || cleanName.length > 120) {
    errors.name = 'Enter your full name (2–120 characters).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
    errors.email = 'Enter a valid email address so Town staff can send your confirmation.';
  }
  if (cleanUrl && !/^(\/[a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=-]*|https:\/\/fayettevillewv\.gov\/[^\s]*)$/.test(cleanUrl)) {
    errors.pageUrl = 'Enter a Fayetteville page path (e.g., /departments/parks/) or https://fayettevillewv.gov/... URL.';
  }
  if (cleanDetails.length < 12 || cleanDetails.length > 1200) {
    errors.details = 'Describe your request or accessibility barrier (12–1,200 characters).';
  }
  const valid = Object.keys(errors).length === 0;
  if (!valid) {
    return { valid: false, errors };
  }
  const receiptNum = 1000 + ((cleanName.length * 37 + cleanEmail.length * 19 + cleanDetails.length * 13) % 8999);
  const prefix = type === 'barrier' ? 'ADA' : 'FAY';
  return {
    valid: true,
    errors: {},
    receiptId: `${prefix}-2027-${receiptNum}`,
    routedTo: type === 'barrier' ? 'Town Manager & WCAG Coordinator (2-business-day SLA)' : 'Fayetteville Town Hall Staff Queue (1-business-day SLA)',
    summary: `Confirmation prepared for ${cleanName} (${cleanEmail}). Prototype simulation — no external email transmitted.`
  };
}

/**
 * Staff CMS Pre-Publish Accessibility & Staging-Leak Guardrail Validator.
 */
export function evaluateCmsDraft({ title = '', headingOrder = 'H1 -> H2 -> H3', altText = '', linkText = '', bodyUrl = '' } = {}) {
  const issues = [];
  const t = String(title).trim();
  const alt = String(altText).trim();
  const link = String(linkText).trim();
  const url = String(bodyUrl).trim();

  if (t.length < 5) {
    issues.push({ severity: 'BLOCK', rule: 'WCAG 2.4.2 Page Titled', message: 'Provide a descriptive page or notice title (at least 5 characters).' });
  }
  if (/H1\s*->\s*H[3-6]/i.test(headingOrder) || /No H1/i.test(headingOrder)) {
    issues.push({ severity: 'BLOCK', rule: 'WCAG 1.3.1 Heading Hierarchy', message: 'Do not skip heading levels or omit H1. Follow sequential H1 -> H2 -> H3 order.' });
  }
  if (!alt || /^(image|photo|img|logo|picture|untitled|\d+\.(jpg|png|svg))$/i.test(alt)) {
    issues.push({ severity: 'BLOCK', rule: 'WCAG 1.1.1 Non-text Content', message: 'Provide meaningful alt text describing the image purpose (avoid empty or generic "Logo"/"Image" labels).' });
  }
  if (/^(click here|read more|here|link|more)$/i.test(link)) {
    issues.push({ severity: 'WARN', rule: 'WCAG 2.4.4 Link Purpose', message: `Replace vague link text ("${link}") with a descriptive destination (e.g., "Download 2027 B&O Tax Packet").` });
  }
  if (/wpengine\.com/i.test(url)) {
    issues.push({ severity: 'BLOCK', rule: 'Canonical .gov Integrity', message: 'Staging/WP Engine host URL detected. Rewrite to canonical https://fayettevillewv.gov/... before publishing.' });
  }
  if (/^http:\/\//i.test(url)) {
    issues.push({ severity: 'BLOCK', rule: 'HTTPS Mixed-Content Guard', message: 'Unencrypted http:// URL blocked. Use https:// for all documents and municipal links.' });
  }
  const blocking = issues.filter((i) => i.severity === 'BLOCK').length;
  return {
    canPublish: blocking === 0,
    blockingCount: blocking,
    warningCount: issues.length - blocking,
    status: blocking === 0 ? (issues.length === 0 ? 'READY_TO_PUBLISH' : 'PASS_WITH_WARNINGS') : 'BLOCKED_PRE_PUBLISH',
    issues
  };
}

/**
 * Hardened 301 Redirect & WP Engine Leak Resolver.
 * Security invariants:
 *  - Rejects control chars, backslashes, schemes (:), protocol-relative (//), dot-segments (..),
 *    and pass-1 double-encoding payloads (/%252f etc.).
 *  - Cleanly normalizes legacy https://fayettestage.wpengine.com/... & http(s)://fayettevillewv.wpengine.com/...
 *    links strictly onto canonical relative fayettevillewv.gov paths when explicitly allowed,
 *    while blocking any arbitrary external host/protocol bypass.
 */
export function resolveFayettevilleRedirect(rawInput) {
  if (typeof rawInput !== 'string') {
    return { ok: false, code: 400, reason: 'REJECTED_INVALID_TYPE' };
  }
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 512) {
    return { ok: false, code: 400, reason: 'REJECTED_EMPTY_OR_TOO_LONG' };
  }
  if (/[\x00-\x1f\x7f\\]/.test(trimmed)) {
    return { ok: false, code: 400, reason: 'REJECTED_CONTROL_OR_BACKSLASH' };
  }

  let candidate = trimmed;
  let rescuedFromWpe = false;

  // Allow ONLY Fayetteville's own known legacy WP Engine host prefixes to be rewritten to relative path
  const wpeMatch = candidate.match(/^https?:\/\/(fayettestage|fayettevillewv)\.wpengine\.com(\/[^\s]*)?$/i);
  if (wpeMatch) {
    candidate = wpeMatch[2] || '/';
    rescuedFromWpe = true;
  }

  // Must be a strict single-leading-slash relative path (pre-decode)
  if (!/^\/(?![\\/])/.test(candidate)) {
    return { ok: false, code: 400, reason: 'REJECTED_EXTERNAL_OR_NON_RELATIVE' };
  }
  if (candidate.includes(':') || candidate.includes('//')) {
    return { ok: false, code: 400, reason: 'REJECTED_SCHEME_OR_PROTOCOL_RELATIVE' };
  }

  let decodedOnce;
  try {
    decodedOnce = decodeURIComponent(candidate);
  } catch {
    return { ok: false, code: 400, reason: 'REJECTED_MALFORMED_ENCODING' };
  }

  // Pass-1 double-encoding rejection
  if (/%[0-9a-f]{2}/i.test(decodedOnce)) {
    return { ok: false, code: 400, reason: 'REJECTED_DOUBLE_ENCODING' };
  }
  if (/[\x00-\x1f\x7f\\]/.test(decodedOnce) || !/^\/(?![\\/])/.test(decodedOnce)) {
    return { ok: false, code: 400, reason: 'REJECTED_POST_DECODE_UNSAFE' };
  }
  if (decodedOnce.includes(':') || decodedOnce.includes('//') || /(^|\/)\.\.(\/|$)/.test(decodedOnce)) {
    return { ok: false, code: 400, reason: 'REJECTED_TRAVERSAL_OR_SCHEME' };
  }

  // Strip query/hash for lookup while validating path cleanly
  const pathOnly = decodedOnce.split(/[?#]/)[0];
  const normalized = pathOnly.endsWith('/') ? pathOnly.toLowerCase() : `${pathOnly.toLowerCase()}/`;

  if (Object.prototype.hasOwnProperty.call(REDIRECT_MAP, normalized)) {
    const entry = REDIRECT_MAP[normalized];
    return {
      ok: true,
      code: entry.code,
      input: trimmed,
      target: entry.target,
      rescuedFromWpe,
      reason: rescuedFromWpe ? `Stripped legacy WP Engine host + ${entry.reason}` : entry.reason
    };
  }

  if (rescuedFromWpe) {
    return {
      ok: true,
      code: 301,
      input: trimmed,
      target: pathOnly,
      rescuedFromWpe: true,
      reason: 'Rewrote legacy WP Engine host directly to canonical HTTPS fayettevillewv.gov path'
    };
  }

  return {
    ok: true,
    code: 200,
    input: trimmed,
    target: pathOnly,
    rescuedFromWpe: false,
    reason: 'Safe canonical relative path on fayettevillewv.gov (no redirect needed)'
  };
}

/**
 * 3-Year TCO & Optional Wish-List Calculator (Town of Fayetteville General Fund).
 */
export function calculateFayettevilleTco({
  includePdfRemediation = false,
  includeBridgeDayMap = false,
  includeSpanishToggle = false,
  includeAnnualSupport = true,
  directAnnualHostUsd = 480,
  govSaasAnnualBenchmarkUsd = 14500
} = {}) {
  const baseBuild = 31200;
  const pdfFee = includePdfRemediation ? 2250 : 0;
  const mapFee = includeBridgeDayMap ? 1800 : 0;
  const langFee = includeSpanishToggle ? 1500 : 0;
  const wishListTotal = pdfFee + mapFee + langFee;
  const oneTimeTotal = baseBuild + wishListTotal;

  const hostPerYear = Math.max(0, Math.min(5000, Number(directAnnualHostUsd) || 0));
  const supportPerYear = includeAnnualSupport ? 2880 : 0;
  const recurringPerYear = hostPerYear + supportPerYear;
  const threeYearTotal = oneTimeTotal + recurringPerYear * 3;

  const saasBench = Math.max(5000, Math.min(40000, Number(govSaasAnnualBenchmarkUsd) || 14500));
  const saasThreeYear = 28000 + saasBench * 3;
  const savingsVsSaas = saasThreeYear - threeYearTotal;

  return {
    baseBuild,
    wishListTotal,
    oneTimeTotal,
    hostPerYear,
    vendorHostingMarkupUsd: 0,
    supportPerYear,
    recurringPerYear,
    threeYearTotal,
    saasThreeYear,
    savingsVsSaas
  };
}
