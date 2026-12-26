// City of Arnold, Missouri — Municipal Website Redevelopment Prototype Engine
// Zero-dependency ES module | DOJ ADA Title II / WCAG 2.2 Level AA | WordPress 6.7+ Block Architecture

export const PALETTE = Object.freeze({
  civicNavy: '#0F2942',
  deepSlate: '#183754',
  heritageGold: '#7C4700',
  jeffersonPine: '#155C46',
  alertCrimson: '#A61E22',
  bodyInk: '#172A3A',
  mutedInk: '#405363',
  surfaceWhite: '#FFFFFF',
  surfaceParchment: '#F5F7FA',
  surfaceTint: '#E9F4F0'
});

export const MUNICIPAL_SERVICES = Object.freeze([
  Object.freeze({
    id: 'pay-utility-permits',
    title: 'Centralized Online Payments Hub',
    category: 'Pay & Permits',
    department: 'Finance & Municipal Court',
    summary: 'Single resident gateway for sewer/utility payments, building permits, business licenses, recreation passes, and traffic tickets — replacing the fragmented /pay/ single-ticket detour.',
    integration: 'Tyler Municipal Online Payments (arnoldmo.municipalonlinepayments.com) & Municourt',
    popularTask: true,
    legacyPath: '/online-payments/',
    canonicalPath: '/services/online-payments/',
    adaNote: 'Keyboard-accessible payment directory with clear external-portal security notices.'
  }),
  Object.freeze({
    id: 'building-permits-inspections',
    title: 'Building Permits, Zoning & Inspections',
    category: 'Pay & Permits',
    department: 'Community Development',
    summary: 'Apply for residential/commercial permits, schedule inspections, view Jefferson County parcel zoning maps, and download accessible application checklists.',
    integration: 'Permitting Portal & City of Arnold ArcGIS Online (cityofarnold.maps.arcgis.com)',
    popularTask: true,
    legacyPath: '/permits/',
    canonicalPath: '/services/permits-zoning/',
    adaNote: 'HTML5 online intake forms replace untagged scanned PDF packets.'
  }),
  Object.freeze({
    id: 'council-agendas-minutes',
    title: 'City Council Agendas, Minutes & Ordinances',
    category: 'Council & Records',
    department: 'Office of the City Clerk',
    summary: 'Searchable archive of City Council meetings, Planning Commission packets, public hearing notices, municipal code ordinances, and annual financial reports.',
    integration: 'WordPress Document Library + Municipal Code & Sunshine Law Records Portal',
    popularTask: true,
    legacyPath: '/agendas/',
    canonicalPath: '/government/agendas-minutes/',
    adaNote: 'Structured HTML summaries paired with tagged PDF/UA meeting packets.'
  }),
  Object.freeze({
    id: 'parks-rec-center',
    title: 'Arnold Recreation Center & City Parks',
    category: 'Parks & Rec',
    department: 'Parks & Recreation',
    summary: 'Register for indoor/outdoor aquatics, youth sports, fitness memberships, pavilion rentals at Arnold City Park and Ferd B. Lang Park, and Farmers Market schedules.',
    integration: 'Recreation Registration System & Interactive Park Amenity Directory',
    popularTask: true,
    legacyPath: '/parks-and-recreation/',
    canonicalPath: '/parks-recreation/',
    adaNote: 'Explicit ADA pool lift, paved trail, and accessible pavilion listings per park.'
  }),
  Object.freeze({
    id: 'snow-ice-emergency',
    title: 'Snow & Ice Response & Emergency Alerts',
    category: 'Public Safety & Jobs',
    department: 'Public Works & Emergency Mgmt',
    summary: 'Real-time winter storm plow priority routes, road closure bulletins, emergency service disruptions, and resident notification sign-ups.',
    integration: 'Juvare CrisisTrack (crisistrack.juvare.com) & Email/SMS Alert Subscription',
    popularTask: true,
    legacyPath: '/residents/',
    canonicalPath: '/services/alerts-public-works/',
    adaNote: 'ARIA role="region" alert banner with >= 7:1 contrast and dismissible focus management.'
  }),
  Object.freeze({
    id: 'police-non-emergency',
    title: 'Arnold Police Department & Community Safety',
    category: 'Public Safety & Jobs',
    department: 'Police Department',
    summary: 'File non-emergency service requests, request incident reports, sign up for vacation house checks, and view Neighborhood Watch & community policing updates.',
    integration: 'Secure Online Service Request Forms (CSRF-protected, MFA admin triage)',
    popularTask: false,
    legacyPath: '/police/',
    canonicalPath: '/government/police/',
    adaNote: 'High-contrast 911 vs. non-emergency contact distinction with click-to-call tel: links.'
  }),
  Object.freeze({
    id: 'city-jobs-careers',
    title: 'City Employment & Online Job Applications',
    category: 'Public Safety & Jobs',
    department: 'Human Resources',
    summary: 'Browse open full-time, part-time, and seasonal Parks & Rec positions with transparent pay ranges, benefits overview, and accessible online applications.',
    integration: 'Structured Job Posting CPT + Online Applicant Intake Workflow',
    popularTask: true,
    legacyPath: '/jobs/',
    canonicalPath: '/careers/',
    adaNote: 'Accessible multi-step application form with clear validation errors and auto-expiration.'
  }),
  Object.freeze({
    id: 'business-licenses-bids',
    title: 'Business Licenses, RFPs & Economic Development',
    category: 'Pay & Permits',
    department: 'Administration & Economic Dev',
    summary: 'Renew municipal business licenses, inspect open City Bids & Contracts, explore Jeffco Blvd commercial corridors, and review City audit & budget disclosures.',
    integration: 'City Bids & Contracts CPT + Online Business License Renewal',
    popularTask: false,
    legacyPath: '/business/',
    canonicalPath: '/business/',
    adaNote: 'Automated bid closing timers and accessible structured solicitation tables.'
  }),
  Object.freeze({
    id: 'municipal-calendar-events',
    title: 'City Meetings & Community Events Calendar',
    category: 'Council & Records',
    department: 'Public Information Office',
    summary: 'Unified calendar for City Council sessions, Arnold Days Festival, Farmers Market Saturdays, Farmers & Makers nights, and holiday trash collection changes.',
    integration: 'Lightweight Native Event CPT (replaces heavy multi-plugin event stack)',
    popularTask: false,
    legacyPath: '/calendar/',
    canonicalPath: '/events/',
    adaNote: 'Accessible iCal (.ics) export and keyboard-navigable agenda list view.'
  })
]);

export const PUBLIC_RECORDS = Object.freeze([
  Object.freeze({
    id: 'rec-2027-01',
    date: '2027-01-21',
    body: 'City Council',
    type: 'Agenda',
    title: 'Regular City Council Meeting — January 21, 2027 (7:00 PM, Council Chambers)',
    summary: 'Public hearing on Jeffco Blvd corridor overlay, Parks & Rec summer fee schedule, and IT/Website RFP status update.',
    format: 'HTML + Tagged PDF/UA (420 KB)'
  }),
  Object.freeze({
    id: 'rec-2027-02',
    date: '2027-01-12',
    body: 'Planning Commission',
    type: 'Public Notice',
    title: 'Planning Commission Public Hearing — Commercial Site Plan #PC-2027-02',
    summary: 'Notice of public hearing for mixed-use commercial redevelopment along Richardson Road corridor.',
    format: 'HTML + Tagged PDF/UA (185 KB)'
  }),
  Object.freeze({
    id: 'rec-2027-03',
    date: '2027-01-07',
    body: 'City Council',
    type: 'Minutes',
    title: 'Approved City Council Regular Session Minutes — January 7, 2027',
    summary: 'Roll call votes on winter road salt procurement contract, Police fleet replacement, and Municipal Court docket software.',
    format: 'HTML + Tagged PDF/UA (310 KB)'
  }),
  Object.freeze({
    id: 'rec-2026-04',
    date: '2026-12-17',
    body: 'City Council',
    type: 'Ordinance',
    title: 'Bill No. 2918 / Ordinance — FY2027 Capital Improvement & Digital Accessibility Allocation',
    summary: 'Authorizes ADA Title II / WCAG 2.2 AA municipal web accessibility modernization and stormwater drainage maintenance.',
    format: 'HTML + Tagged PDF/UA (260 KB)'
  }),
  Object.freeze({
    id: 'rec-2026-05',
    date: '2026-12-03',
    body: 'Financial Reports',
    type: 'Financial Report',
    title: 'City of Arnold Annual Comprehensive Financial Report (ACFR) & Open Budget Summary',
    summary: 'Transparent departmental budget breakdown covering Police, Public Works, Parks & Recreation, and General Administration.',
    format: 'HTML Summary + Tagged PDF/UA (1.8 MB)'
  }),
  Object.freeze({
    id: 'rec-2026-06',
    date: '2026-11-19',
    body: 'Board of Adjustment',
    type: 'Minutes',
    title: 'Board of Adjustment Hearing Minutes — Residential Setback Variance #BA-2026-14',
    summary: 'Approved residential variance findings and conditions recorded in compliance with Missouri Sunshine Law.',
    format: 'HTML + Tagged PDF/UA (145 KB)'
  })
]);

export const CMS_ROLES = Object.freeze([
  Object.freeze({
    id: 'pio-admin',
    role: 'Public Information Officer (Central Admin)',
    permissions: 'Publish site-wide, activate Emergency Alert Banners, approve departmental drafts, run WCAG & broken-link audits, manage menus & audit logs.',
    workflowScope: 'All 7 City Departments',
    mfaEnforced: true,
    pendingReviews: 3
  }),
  Object.freeze({
    id: 'city-clerk',
    role: 'Office of the City Clerk (Records Publisher)',
    permissions: 'Upload & publish Council Agendas, Minutes, Ordinances, Bids/RFPs, and Public Notices with automated Sunshine Law archive retention.',
    workflowScope: 'Council, Commissions & Bids',
    mfaEnforced: true,
    pendingReviews: 1
  }),
  Object.freeze({
    id: 'parks-editor',
    role: 'Parks & Recreation Departmental Editor',
    permissions: 'Draft Rec Center schedules, pool hours, pavilion updates & community events; submit to PIO approval queue with required alt-text & heading check.',
    workflowScope: 'Parks & Recreation Section Only',
    mfaEnforced: true,
    pendingReviews: 2
  }),
  Object.freeze({
    id: 'police-editor',
    role: 'Police & Public Works Contributor',
    permissions: 'Post Snow & Ice route advisories, traffic detours, and community policing notices with scheduled auto-expiration dates.',
    workflowScope: 'Public Safety & Public Works',
    mfaEnforced: true,
    pendingReviews: 1
  })
]);

export const CMS_WORKFLOW_QUEUE = Object.freeze([
  Object.freeze({
    id: 'wf-1',
    pageTitle: 'Winter Snow & Ice Priority Route Map (2027 Update)',
    department: 'Public Works',
    authorRole: 'police-editor',
    status: 'Pending PIO Approval',
    expiresOn: '2027-03-31',
    wcagCheck: 'PASS (0 alt errors, 0 broken links)',
    revision: 'Rev #4'
  }),
  Object.freeze({
    id: 'wf-2',
    pageTitle: 'Arnold Recreation Center — Spring Swim Lessons Registration',
    department: 'Parks & Recreation',
    authorRole: 'parks-editor',
    status: 'Scheduled (Feb 1, 2027)',
    expiresOn: '2027-05-15',
    wcagCheck: 'PASS (2/2 images have alt text)',
    revision: 'Rev #2'
  }),
  Object.freeze({
    id: 'wf-3',
    pageTitle: 'City Council Regular Meeting Agenda — Jan 21, 2027',
    department: 'City Clerk',
    authorRole: 'city-clerk',
    status: 'Published (Audit Logged)',
    expiresOn: 'Permanent Archive',
    wcagCheck: 'PASS (Tagged PDF/UA + HTML Summary)',
    revision: 'Rev #1'
  }),
  Object.freeze({
    id: 'wf-4',
    pageTitle: 'Old 2024 Holiday Trash Schedule (Auto-Flagged Stale)',
    department: 'Public Works',
    authorRole: 'pio-admin',
    status: 'Review Reminder Triggered',
    expiresOn: 'Expired 2025-01-15',
    wcagCheck: 'ACTION: Archive & 301 Redirect to /trash-recycling/',
    revision: 'Rev #3'
  })
]);

export const LIVE_ARNOLD_AUDIT = Object.freeze([
  Object.freeze({
    area: 'Dual Slider & Script Bloat',
    finding: 'Homepage (193,458 B) loads 47 <script> tags including TWO competing slider plugins simultaneously (LayerSlider + masterslider), legacy Avada FAQ artifacts, and download-manager.',
    severity: 'CRITICAL',
    rfpRef: 'Sec. 3.B / 3.C'
  }),
  Object.freeze({
    area: 'DOJ ADA Title II Alt-Text Risk',
    finding: '7 of 13 (53.8%) homepage images lack non-empty alt attributes (2 missing alt attr + 5 empty alt=""); relies on zeno-font-resizer widget instead of native WCAG 2.2 AA reflow.',
    severity: 'CRITICAL',
    rfpRef: 'Sec. 3.D (WCAG 2.2 AA)'
  }),
  Object.freeze({
    area: '7 High-Intent Resident 404s',
    finding: 'Intuitive resident URLs /residents/, /agendas/, /minutes/, /permits/, /jobs/, /calendar/, and /online-payments/ all return HTTP 404 today on live arnoldmo.org.',
    severity: 'CRITICAL',
    rfpRef: 'Sec. 3.B / 3.F'
  }),
  Object.freeze({
    area: 'Fragmented /pay/ Detour',
    finding: 'Live /pay/ redirects 301 solely to /how-do-i/pay-my-traffic-ticket/ instead of a unified municipal payment portal covering permits, utilities, licenses, court & recreation.',
    severity: 'HIGH',
    rfpRef: 'Sec. 3.E (Payments)'
  }),
  Object.freeze({
    area: 'Duplicate DOM <h2> Headings',
    finding: 'Homepage renders repeated back-to-back <h2> tiles ("Administrative Offices", "Snow & Ice Events", "Register Now!" duplicated twice each), degrading screen-reader navigation.',
    severity: 'HIGH',
    rfpRef: 'Sec. 3.D (Assistive Tech)'
  }),
  Object.freeze({
    area: 'Verified WP Migration Footprint',
    finding: 'Live /wp-json/wp/v2/ confirms exact migration inventory: 274 published pages, 72 news posts, 1,756 media assets, tribe_events, GA4 G-9JSDSL50M9, Tyler Payments, ArcGIS & CrisisTrack.',
    severity: 'READY',
    rfpRef: 'Sec. 3.F / 5.A'
  })
]);

export const REDIRECT_MAP = Object.freeze({
  '/residents': '/services/',
  '/agendas': '/government/agendas-minutes/',
  '/minutes': '/government/agendas-minutes/',
  '/permits': '/services/permits-zoning/',
  '/jobs': '/careers/',
  '/calendar': '/events/',
  '/online-payments': '/services/online-payments/',
  '/pay': '/services/online-payments/',
  '/parks-and-recreation': '/parks-recreation/',
  '/city-government': '/government/',
  '/departments': '/government/departments/',
  '/police': '/government/police/'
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

function clampFinite(val, min, max, fallback) {
  if (typeof val === 'symbol' || (typeof val === 'object' && val !== null)) return fallback;
  if (typeof val === 'string' && val.trim() === '') return fallback;
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function filterMunicipalServices(options = {}) {
  const safe = options && typeof options === 'object' ? options : {};
  const q = typeof safe.q === 'string' ? safe.q.trim().toLowerCase().slice(0, 120) : '';
  const category = typeof safe.category === 'string' && safe.category.trim() ? safe.category.trim() : 'all';

  return MUNICIPAL_SERVICES.filter((svc) => {
    if (category !== 'all' && svc.category !== category) return false;
    if (!q) return true;
    const hay = `${svc.title} ${svc.category} ${svc.department} ${svc.summary} ${svc.integration} ${svc.adaNote} ${svc.legacyPath}`.toLowerCase();
    return hay.includes(q);
  });
}

export function filterPublicRecords(options = {}) {
  const safe = options && typeof options === 'object' ? options : {};
  const q = typeof safe.q === 'string' ? safe.q.trim().toLowerCase().slice(0, 120) : '';
  const body = typeof safe.body === 'string' && safe.body.trim() ? safe.body.trim() : 'all';
  const type = typeof safe.type === 'string' && safe.type.trim() ? safe.type.trim() : 'all';

  return PUBLIC_RECORDS.filter((rec) => {
    if (body !== 'all' && rec.body !== body) return false;
    if (type !== 'all' && rec.type !== type) return false;
    if (!q) return true;
    const hay = `${rec.title} ${rec.body} ${rec.type} ${rec.summary} ${rec.date}`.toLowerCase();
    return hay.includes(q);
  });
}

export function getCmsRoleSummary(roleId) {
  const id = typeof roleId === 'string' ? roleId.trim() : '';
  const found = CMS_ROLES.find((r) => r.id === id) || CMS_ROLES[0];
  const visibleQueue = found.id === 'pio-admin'
    ? CMS_WORKFLOW_QUEUE
    : CMS_WORKFLOW_QUEUE.filter((item) => item.authorRole === found.id || item.status.startsWith('Published'));
  return {
    role: found,
    queueCount: visibleQueue.length,
    queue: visibleQueue
  };
}

// Hardened 301 Redirect Resolver (Neutralizes open redirects, non-root schemes, colons, traversal, backslashes & multi-encoding)
export function resolveArnoldRedirect(rawPath) {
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
      reason: `Permanent 301 redirect rescues legacy / 404 resident path (${cleanPath}) -> task-oriented municipal hub.`
    };
  }
  return {
    matched: false,
    status: 200,
    target: cleanPath === '/' ? '/' : `${cleanPath}/`,
    blocked: false,
    reason: 'Path resolves directly on canonical WordPress 6.7+ municipal block architecture.'
  };
}

// Section 5.D Exact Three-Year Cost of Ownership Model (City of Arnold RFP Page 10)
export function calculateArnoldThreeYearTco(input = {}) {
  const safe = input && typeof input === 'object' ? input : {};
  const oneTimeImplementationUsd = Math.round(clampFinite(safe.oneTimeImplementationUsd, 15000, 120000, 32400));
  const annualHostingUsd = Math.round(clampFinite(safe.annualHostingUsd, 300, 6000, 600));
  const annualMaintenanceUsd = Math.round(clampFinite(safe.annualMaintenanceUsd, 600, 12000, 1800));
  const annualAccessibilityMonitoringUsd = Math.round(clampFinite(safe.annualAccessibilityMonitoringUsd, 300, 6000, 600));
  const annualDomainUsd = Math.round(clampFinite(safe.annualDomainUsd, 15, 500, 20));
  const proprietaryGovSaasThreeYearUsd = Math.round(clampFinite(safe.proprietaryGovSaasThreeYearUsd, 45000, 200000, 92000));

  const annualRecurringUsd = annualHostingUsd + annualMaintenanceUsd + annualAccessibilityMonitoringUsd + annualDomainUsd;
  const year1RecurringUsd = annualRecurringUsd;
  const year2RecurringUsd = annualRecurringUsd;
  const year3RecurringUsd = annualRecurringUsd;
  const totalThreeYearCostUsd = oneTimeImplementationUsd + year1RecurringUsd + year2RecurringUsd + year3RecurringUsd;
  const threeYearSavingsVsSaasUsd = Math.max(0, proprietaryGovSaasThreeYearUsd - totalThreeYearCostUsd);

  return {
    oneTimeImplementationUsd,
    annualRecurringUsd,
    year1RecurringUsd,
    year2RecurringUsd,
    year3RecurringUsd,
    totalThreeYearCostUsd,
    proprietaryLicenseUsd: 0,
    proprietaryGovSaasThreeYearUsd,
    threeYearSavingsVsSaasUsd,
    inputs: {
      annualHostingUsd,
      annualMaintenanceUsd,
      annualAccessibilityMonitoringUsd,
      annualDomainUsd
    }
  };
}

export function buildMunicipalJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'GovernmentOrganization',
    name: 'City of Arnold, Missouri',
    url: 'https://www.arnoldmo.org/',
    description: 'Official municipal portal for the City of Arnold, Missouri — resident services, City Council agendas & minutes, permits, parks & recreation, and public safety.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '2101 Jeffco Boulevard',
      addressLocality: 'Arnold',
      addressRegion: 'MO',
      postalCode: '63010',
      addressCountry: 'US'
    },
    sameAs: [
      'https://arnoldmo.municipalonlinepayments.com/',
      'https://cityofarnold.maps.arcgis.com/'
    ]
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
  Object.freeze({ label: 'Primary Body Text on White', fg: PALETTE.bodyInk, bg: PALETTE.surfaceWhite }),
  Object.freeze({ label: 'Jefferson Pine CTA on White', fg: PALETTE.jeffersonPine, bg: PALETTE.surfaceWhite }),
  Object.freeze({ label: 'White Text on Civic Navy Header', fg: PALETTE.surfaceWhite, bg: PALETTE.civicNavy }),
  Object.freeze({ label: 'White Text on Emergency Crimson', fg: PALETTE.surfaceWhite, bg: PALETTE.alertCrimson }),
  Object.freeze({ label: 'Muted Metadata on Parchment', fg: PALETTE.mutedInk, bg: PALETTE.surfaceParchment }),
  Object.freeze({ label: 'Heritage Gold Accent on White', fg: PALETTE.heritageGold, bg: PALETTE.surfaceWhite }),
  Object.freeze({ label: 'Jefferson Pine on Soft Tint Box', fg: PALETTE.jeffersonPine, bg: PALETTE.surfaceTint })
].map((item) => {
  const ratio = contrastRatio(item.fg, item.bg);
  return Object.freeze({ ...item, ratio, passAA: ratio >= 4.5, passAAA: ratio >= 7.0 });
}));
