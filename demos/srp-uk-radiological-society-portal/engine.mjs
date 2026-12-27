// The Society for Radiological Protection (SRP) & UK RPC — New Website Prototype Engine
// Zero-dependency ES module | WCAG 2.2 AA/AAA | UK GDPR | RBAC DMS | Stripe Conference & CPD Engine

export const PALETTE = Object.freeze({
  srpGold: '#F6C800',
  srpCharcoal: '#111820',
  srpSlate: '#1D2B38',
  scienceTeal: '#0E5A64',
  ukrpcBlue: '#16447A',
  amberInk: '#784800',
  crimsonAlert: '#9E1F24',
  mutedInk: '#425261',
  surfaceWhite: '#FFFFFF',
  surfaceIvory: '#F6F7F9',
  surfaceGoldTint: '#FFF9E6',
  surfaceTealTint: '#E9F4F6'
});

export const RBAC_ROLES = Object.freeze([
  Object.freeze({ id: 'public', label: 'Public / Student', level: 0, desc: 'Accesses open public radiation guidance, careers, UK RPC register & public documents only.' }),
  Object.freeze({ id: 'member', label: 'SRP Member', level: 1, desc: 'Unlocks member-only technical guidance, archived conference presentations, CPD declaration & EDI profile.' }),
  Object.freeze({ id: 'committee', label: 'Committee Chair', level: 2, desc: 'Edits assigned committee pages, reviews abstracts, and accesses committee governance minutes.' }),
  Object.freeze({ id: 'admin', label: 'SRP Admin / IT', level: 3, desc: 'Full RBAC management, retrospective DMS keyword tagging, 3-month+ Action Monitor log & CSV analytics.' })
]);

export const DMS_DOCUMENTS = Object.freeze([
  Object.freeze({
    id: 'doc-01',
    filename: 'SRP_Public_Guide_Ionising_Radiation_Schools_2026.pdf',
    collection: 'Society Document',
    year: 2026,
    minRole: 'public',
    scopeLabel: 'General Public Access',
    aiCrawlerPolicy: 'Allow Public Search Indexing',
    keywords: Object.freeze(['schools', 'public', 'teachers', 'ionising', 'guidance', 'education']),
    sizeKb: 640
  }),
  Object.freeze({
    id: 'doc-02',
    filename: 'SRP_IRPA_Non_Ionising_EMF_Public_Briefing_Dec2026.pdf',
    collection: 'Society Document',
    year: 2026,
    minRole: 'public',
    scopeLabel: 'General Public Access',
    aiCrawlerPolicy: 'Allow Public Search Indexing',
    keywords: Object.freeze(['emf', 'irpa', 'optical', 'non-ionising', 'public', 'guidance']),
    sizeKb: 485
  }),
  Object.freeze({
    id: 'doc-03',
    filename: 'SRP_Annual_Conference_2026_Medical_Dosimetry_Keynote.pptx',
    collection: 'Archived Event Presentation',
    year: 2026,
    minRole: 'member',
    scopeLabel: 'Members Only (Signed URL)',
    aiCrawlerPolicy: 'Blocked from AI Crawlers (noindex, noai)',
    keywords: Object.freeze(['medical', 'dosimetry', 'conference', 'hospital', 'xray', 'presentation']),
    sizeKb: 4120
  }),
  Object.freeze({
    id: 'doc-04',
    filename: 'SRP_Nuclear_Decommissioning_RP_Workshop_Slides_2025.pdf',
    collection: 'Archived Event Presentation',
    year: 2025,
    minRole: 'member',
    scopeLabel: 'Members Only (Signed URL)',
    aiCrawlerPolicy: 'Blocked from AI Crawlers (noindex, noai)',
    keywords: Object.freeze(['nuclear', 'decommissioning', 'workshop', 'regulation', 'safety']),
    sizeKb: 3290
  }),
  Object.freeze({
    id: 'doc-05',
    filename: 'SRP_Practical_Advice_IRR17_Compliance_Checklist_v3.pdf',
    collection: 'Society Document',
    year: 2025,
    minRole: 'member',
    scopeLabel: 'Members Only (Signed URL)',
    aiCrawlerPolicy: 'Blocked from AI Crawlers (noindex, noai)',
    keywords: Object.freeze(['irr17', 'legislation', 'rpa', 'compliance', 'checklist']),
    sizeKb: 820
  }),
  Object.freeze({
    id: 'doc-06',
    filename: 'SRP_Radiation_Protection_Today_Summer_2026_Issue.pdf',
    collection: 'Society Document',
    year: 2026,
    minRole: 'member',
    scopeLabel: 'Members Only (Signed URL)',
    aiCrawlerPolicy: 'Blocked from AI Crawlers (noindex, noai)',
    keywords: Object.freeze(['journal', 'magazine', 'summer', '2026', 'articles']),
    sizeKb: 5400
  }),
  Object.freeze({
    id: 'doc-07',
    filename: 'SRP_IT_Committee_Website_Governance_Minutes_Dec2026.pdf',
    collection: 'Society Document',
    year: 2026,
    minRole: 'committee',
    scopeLabel: 'Committee Reserved',
    aiCrawlerPolicy: 'Blocked from AI Crawlers (noindex, noai)',
    keywords: Object.freeze(['committee', 'governance', 'minutes', 'it', 'tender']),
    sizeKb: 310
  }),
  Object.freeze({
    id: 'doc-08',
    filename: 'SRP_Annual_Council_Risk_Register_2027_Confidential.pdf',
    collection: 'Society Document',
    year: 2027,
    minRole: 'admin',
    scopeLabel: 'Admin / Council Restricted',
    aiCrawlerPolicy: 'Blocked from AI Crawlers (noindex, noai)',
    keywords: Object.freeze(['council', 'risk', 'gdpr', 'audit', 'confidential']),
    sizeKb: 275
  })
]);

export const ACTION_MONITOR_LOGS = Object.freeze([
  Object.freeze({ id: 'log-1', timestamp: '2026-12-26 14:22 UTC', actor: 'Admin (Secretariat)', role: 'admin', action: 'Added keyword "irr17" to SRP_Practical_Advice_IRR17_Compliance_Checklist_v3.pdf (original filename retained).' }),
  Object.freeze({ id: 'log-2', timestamp: '2026-12-24 09:15 UTC', actor: 'Dr H. Patel (Medical Committee Chair)', role: 'committee', action: 'Updated Medical Radiation Guidance page & uploaded 2 auto-resized WebP diagrams.' }),
  Object.freeze({ id: 'log-3', timestamp: '2026-12-21 16:40 UTC', actor: 'Admin (Events Manager)', role: 'admin', action: 'Exported 142 Annual Conference 2027 delegate bookings to CSV (UK GDPR audit logged).' }),
  Object.freeze({ id: 'log-4', timestamp: '2026-12-18 11:05 UTC', actor: 'System Security Cron', role: 'admin', action: 'Verified 24h point-in-time UK London (eu-west-2) DB + S3 snapshot integrity; 0 AI crawler bypasses.' })
]);

export const UKRPC_REGISTER = Object.freeze([
  Object.freeze({ regNo: 'UKRPC-CR-1042', name: 'Dr Eleanor Vance', level: 'CRadP', sector: 'Medical & Healthcare', region: 'South West England', status: 'Active (CPD Verified 2026)' }),
  Object.freeze({ regNo: 'UKRPC-CR-1189', name: 'Gareth Pritchard', level: 'CRadP', sector: 'Nuclear Power Cycle', region: 'North West England', status: 'Active (CPD Verified 2026)' }),
  Object.freeze({ regNo: 'UKRPC-IR-2034', name: 'Priya Subramanian', level: 'IRadP', sector: 'University Research', region: 'London & South East', status: 'Active (CPD Verified 2026)' }),
  Object.freeze({ regNo: 'UKRPC-IR-2190', name: 'Callum MacLeod', level: 'IRadP', sector: 'Industrial NDT & Gauges', region: 'Scotland', status: 'Active (CPD Verified 2026)' }),
  Object.freeze({ regNo: 'UKRPC-TR-3088', name: 'Hannah Okafor', level: 'TechRadP', sector: 'Environmental Monitoring', region: 'Wales', status: 'Active (CPD Verified 2026)' }),
  Object.freeze({ regNo: 'UKRPC-TR-3155', name: 'David Kowalski', level: 'TechRadP', sector: 'Medical & Healthcare', region: 'Midlands', status: 'Active (CPD Verified 2026)' })
]);

export const CONFERENCE_OPTIONS = Object.freeze([
  Object.freeze({ id: 'full-delegate', label: 'Full 3-Day Annual Conference Pass (May 2027 — Member)', netGbp: 360 }),
  Object.freeze({ id: 'non-member-delegate', label: 'Full 3-Day Annual Conference Pass (May 2027 — Non-Member)', netGbp: 480 }),
  Object.freeze({ id: 'accommodation', label: 'Conference Hotel Accommodation (2 Nights B&B)', netGbp: 240 }),
  Object.freeze({ id: 'gala-dinner', label: 'Annual Society Gala Dinner & Dunster Lecture Reception', netGbp: 65 }),
  Object.freeze({ id: 'sub-workshop', label: 'Sub-Event: Practical Dosimetry & Emergency Response Workshop', netGbp: 95 })
]);

export const LIVE_SRP_AUDIT = Object.freeze([
  Object.freeze({
    area: 'End-of-Life PHP 7.4.33',
    finding: 'Live srp-uk.org exposes X-Powered-By: PHP/7.4.33 — PHP 7.4 reached official End-of-Life in Nov 2022 (> 4 years unpatched upstream).',
    severity: 'CRITICAL',
    ittRef: 'Sec. 4 & Sec. 7'
  }),
  Object.freeze({
    area: 'Unprotected Session & Headers',
    finding: 'PHPSESSID cookie lacks Secure, HttpOnly, and SameSite flags; zero HSTS, CSP, X-Frame-Options, or X-Content-Type-Options security headers.',
    severity: 'CRITICAL',
    ittRef: 'Sec. 4 & Sec. 7'
  }),
  Object.freeze({
    area: 'Dual EOL jQuery 1.11.3 + UI',
    finding: 'Loads 11-year-old jQuery 1.11.3 TWICE (Google CDN + local /assets/) plus jQuery UI 1.11.4 and legacy IE7–IE10 meta compatibility tags.',
    severity: 'CRITICAL',
    ittRef: 'Sec. 4 & Sec. 7'
  }),
  Object.freeze({
    area: 'Dead UA Analytics & Sitemap',
    finding: 'Still emits decommissioned Google Universal Analytics UA-41049088-1 (dead since Jul 2023); /sitemap.xml returns soft HTML instead of XML; developer credit visible in footer.',
    severity: 'HIGH',
    ittRef: 'Sec. 6 & Sec. 7'
  }),
  Object.freeze({
    area: 'WCAG 2.2 AA & UK RPC 406',
    finding: 'srp-uk.org uses a logo-only <h1> with empty textContent (no page-title heading), 7/19 (36.8%) images missing alt, no Skip link; ukrpc.org.uk returns HTTP 406 to standard Mozilla/5.0 browser User-Agents (WAF/ModSecurity; 200 to plain curl), loads jQuery twice (3.3.1 + 3.7.1), 4/4 missing/empty alt.',
    severity: 'CRITICAL',
    ittRef: 'Sec. 3, 5 & 7'
  }),
  Object.freeze({
    area: 'Advisory-Only AI/Doc Block',
    finding: 'robots.txt lists /_getSrpDocument/, /_getDocument/ & /i/formuploads/ as advisory Disallow only — requires true server-side RBAC + signed UK London S3 URLs + X-Robots-Tag: noai.',
    severity: 'HIGH',
    ittRef: 'Sec. 6, 7 & 10'
  })
]);

export const ROUTE_REDIRECTS = Object.freeze({
  '/members': '/member-portal/',
  '/cpd': '/member-portal/cpd-declaration/',
  '/documents': '/document-vault/',
  '/register': '/uk-rpc/register/',
  '/events': '/annual-conference-2027/',
  '/careers': '/microsites/careers/',
  '/emf': '/microsites/electromagnetic-radiation/'
});

export function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function roleLevel(roleId) {
  const r = RBAC_ROLES.find((x) => x.id === roleId);
  return r ? r.level : 0;
}

export function searchDmsDocuments(options = {}, customKeywordsMap = {}) {
  const safe = options && typeof options === 'object' ? options : {};
  const role = typeof safe.role === 'string' ? safe.role : 'public';
  const userLvl = roleLevel(role);
  const q = typeof safe.q === 'string' ? safe.q.trim().toLowerCase().slice(0, 120) : '';
  const yearFilter = typeof safe.year === 'string' && safe.year !== 'all' ? Number(safe.year) : null;
  const page = Number.isInteger(safe.page) && safe.page >= 1 ? safe.page : 1;
  const pageSize = Number.isInteger(safe.pageSize) && safe.pageSize >= 1 && safe.pageSize <= 20 ? safe.pageSize : 4;

  const extraMap = customKeywordsMap && typeof customKeywordsMap === 'object' ? customKeywordsMap : {};

  const accessible = DMS_DOCUMENTS.filter((doc) => roleLevel(doc.minRole) <= userLvl);
  const matched = accessible.filter((doc) => {
    if (Number.isFinite(yearFilter) && doc.year !== yearFilter) return false;
    if (!q) return true;
    const extra = Array.isArray(extraMap[doc.id]) ? extraMap[doc.id] : [];
    const hay = `${doc.filename} ${doc.collection} ${doc.year} ${doc.keywords.join(' ')} ${extra.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(matched.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    role,
    totalAccessible: accessible.length,
    totalRestricted: DMS_DOCUMENTS.length - accessible.length,
    totalMatched: matched.length,
    page: safePage,
    totalPages,
    items: matched.slice(start, start + pageSize)
  };
}

export function searchUkRpcRegister(options = {}) {
  const safe = options && typeof options === 'object' ? options : {};
  const q = typeof safe.q === 'string' ? safe.q.trim().toLowerCase().slice(0, 120) : '';
  const level = typeof safe.level === 'string' && safe.level.trim() ? safe.level.trim() : 'all';

  return UKRPC_REGISTER.filter((p) => {
    if (level !== 'all' && p.level !== level) return false;
    if (!q) return true;
    const hay = `${p.regNo} ${p.name} ${p.level} ${p.sector} ${p.region}`.toLowerCase();
    return hay.includes(q);
  });
}

export function calculateConferenceOrder(selectedIds = [], vatRatePct = 20) {
  const ids = Array.isArray(selectedIds) ? selectedIds : [];
  const validRate = typeof vatRatePct === 'number' && Number.isFinite(vatRatePct)
    ? Math.min(30, Math.max(0, vatRatePct))
    : 20;
  const seen = new Set();
  const lines = [];
  for (const rawId of ids) {
    if (typeof rawId !== 'string' || seen.has(rawId)) continue;
    const opt = CONFERENCE_OPTIONS.find((o) => o.id === rawId);
    if (opt) {
      seen.add(rawId);
      lines.push(opt);
    }
  }
  const netGbp = lines.reduce((sum, l) => sum + l.netGbp, 0);
  const vatGbp = Math.round(netGbp * (validRate / 100) * 100) / 100;
  const grossGbp = Math.round((netGbp + vatGbp) * 100) / 100;
  return {
    lineCount: lines.length,
    lines,
    netGbp,
    vatRatePct: validRate,
    vatGbp,
    grossGbp,
    invoiceRef: `SRP-2027-INV-${String(1000 + netGbp).slice(-4)}`
  };
}

// OWASP CSV Formula Injection Neutralizer for Bookings Spreadsheet Export (Sec. 5 & Sec. 6)
export function exportBookingsCsv(bookings = []) {
  const rows = Array.isArray(bookings) ? bookings : [];
  const safeCell = (val) => {
    let s = typeof val === 'string' || typeof val === 'number' ? String(val) : '';
    s = s.replace(/\r?\n/g, ' ');
    if (/^\s*[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const header = ['InvoiceRef', 'DelegateName', 'Organisation', 'OptionsCount', 'GrossGBP', 'FeedbackSubmitted', 'CertificateIssued'];
  const body = rows.map((b) => {
    const obj = b && typeof b === 'object' ? b : {};
    return [
      safeCell(obj.invoiceRef),
      safeCell(obj.delegateName),
      safeCell(obj.organisation),
      safeCell(obj.optionsCount ?? 0),
      safeCell(obj.grossGbp ?? 0),
      safeCell(obj.feedbackSubmitted ? 'Yes' : 'Pending'),
      safeCell(obj.feedbackSubmitted ? 'Auto-Emailed' : 'Awaiting Feedback')
    ].join(',');
  });
  return [header.join(','), ...body].join('\n');
}

// Hardened Route & Legacy Path Resolver (Zero Open-Redirect / Scheme / Traversal / Double-Encoding)
export function resolveSrpRoute(rawPath) {
  if (typeof rawPath !== 'string') {
    return { matched: false, status: 400, target: '/', blocked: true, reason: 'Non-string path rejected.' };
  }
  const trimmed = rawPath.trim().slice(0, 200);
  if (!trimmed || /[\u0000-\u001F\u007F\\]/.test(trimmed) || !/^\/(?![\\/])/.test(trimmed)) {
    return { matched: false, status: 400, target: '/', blocked: true, reason: 'Blocked unsafe protocol, backslash, relative, or protocol-relative attempt.' };
  }
  let decoded;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return { matched: false, status: 400, target: '/', blocked: true, reason: 'Malformed percent-encoding rejected.' };
  }
  if (/%[0-9a-f]{2}/i.test(decoded)) {
    return { matched: false, status: 400, target: '/', blocked: true, reason: 'Multi-encoded percent-escape rejected (REJECTED_DOUBLE_ENCODING).' };
  }
  const decodedPath = decoded.split(/[?#]/)[0];
  if (
    /[\u0000-\u001F\u007F\\]/.test(decoded) ||
    !/^\/(?![\\/])/.test(decodedPath) ||
    decodedPath.includes('..') ||
    decodedPath.includes('//') ||
    decodedPath.includes(':')
  ) {
    return { matched: false, status: 400, target: '/', blocked: true, reason: 'Post-decode open-redirect, scheme colon, double-slash, or traversal blocked.' };
  }
  const clean = ('/' + decodedPath.replace(/^\/+/, '').replace(/\/+$/, '')).toLowerCase();
  if (Object.prototype.hasOwnProperty.call(ROUTE_REDIRECTS, clean)) {
    return {
      matched: true,
      status: 301,
      target: ROUTE_REDIRECTS[clean],
      blocked: false,
      reason: `Permanent 301 canonicalizes legacy SRP route (${clean}) -> modern UK GDPR portal.`
    };
  }
  return {
    matched: false,
    status: 200,
    target: clean === '/' ? '/' : `${clean}/`,
    blocked: false,
    reason: 'Path resolves cleanly with strict HTTP security headers & proper 404 handling.'
  };
}

export function buildSrpJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'The Society for Radiological Protection (SRP)',
    url: 'https://srp-uk.org/',
    description: 'UK Chartered professional and membership society and registered charity (No. 1122804) for radiation protection professionals and public safety.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'DS009 Dartington Hall, Dartington',
      addressLocality: 'Totnes',
      addressRegion: 'Devon',
      postalCode: 'TQ9 6EN',
      addressCountry: 'GB'
    },
    subOrganization: {
      '@type': 'Organization',
      name: 'UK Radiation Protection Council (UK RPC)',
      url: 'https://ukrpc.org.uk/'
    }
  };
  return JSON.stringify(schema, null, 2).replace(/</g, '\\u003c');
}

function relLuminance(hex) {
  const clean = String(hex || '').replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 0;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(clean.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relLuminance(fgHex);
  const l2 = relLuminance(bgHex);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

export const WCAG_CONTRAST_CHECKS = Object.freeze([
  Object.freeze({ label: 'Primary Body Text on White', fg: PALETTE.srpCharcoal, bg: PALETTE.surfaceWhite }),
  Object.freeze({ label: 'Charcoal Text on Official SRP Gold', fg: PALETTE.srpCharcoal, bg: PALETTE.srpGold }),
  Object.freeze({ label: 'Scientific Teal CTA on White', fg: PALETTE.scienceTeal, bg: PALETTE.surfaceWhite }),
  Object.freeze({ label: 'UK RPC Royal Blue on White', fg: PALETTE.ukrpcBlue, bg: PALETTE.surfaceWhite }),
  Object.freeze({ label: 'White Text on SRP Charcoal Header', fg: PALETTE.surfaceWhite, bg: PALETTE.srpCharcoal }),
  Object.freeze({ label: 'Amber Notice Ink on Gold Tint', fg: PALETTE.amberInk, bg: PALETTE.surfaceGoldTint }),
  Object.freeze({ label: 'Muted Metadata on Ivory Surface', fg: PALETTE.mutedInk, bg: PALETTE.surfaceIvory })
].map((item) => {
  const ratio = contrastRatio(item.fg, item.bg);
  return Object.freeze({ ...item, ratio, passAA: ratio >= 4.5, passAAA: ratio >= 7.0 });
}));
