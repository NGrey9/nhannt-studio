// Hulo Humanitarian Logistics Cooperative — Zero-Dep Service Architecture, Value Model, Search, 301 & WCAG Engine
// Grounded in #hulo-CFI-Marketing-2027-001 (Feb-Apr 2027) and live hulo.coop audit (Dec 26, 2026).

export const HULO_PALETTE = Object.freeze({
  obsidian: '#0F1419',
  obsidianSoft: '#1B242E',
  signalYellow: '#FDE157',
  signalAmber: '#FCC838',
  navy: '#103A5C',
  emerald: '#16613E',
  paper: '#FFFFFF',
  canvas: '#F6F7F4',
  stone: '#ECEEE9',
  muted: '#4A5560',
  border: '#D2D7D0',
  danger: '#B42318',
  dangerBg: '#FEF3F2',
  safeBg: '#ECF7F0'
});

export const STAKEHOLDER_JOURNEYS = Object.freeze([
  {
    id: 'ngo-ops',
    label: 'NGO Member & Ops Director',
    eyebrow: 'Workstream A + B · Humanitarian Coopetition',
    headline: 'Pool procurement, international freight, and SCM tooling across NGOs without losing operational autonomy.',
    summary: 'Replaces the legacy /advocate-for-change/ silo with a product-led cooperative hub where humanitarian directors compare pooled savings, onboard into JPIs or LINK, and track value creation in two clicks.',
    primaryCta: { label: 'Model Pooled Savings & CO2', tab: 'narrative', focus: 'calculator' },
    secondaryCta: { label: 'Explore 6 Service Bricks', tab: 'roadmap', filter: 'All' },
    highlights: [
      'Direct canonical routes: /solutions/joint-initiatives/ & /solutions/link/',
      'Governance transparency across Hulo’s 4 shareholder colleges',
      'Concrete value-creation KPIs for boards and institutional donors'
    ]
  },
  {
    id: 'field-log',
    label: 'Field Logistician',
    eyebrow: 'Operational Tools · Low-Bandwidth Ready',
    headline: 'Find shared warehouses, EUHAB air cargo slots, and LINK workflows fast — even on field connections.',
    summary: 'Strips 59 WordPress/Elementor scripts down to 2 lightweight modules so humanitarian teams in crisis contexts access Shared Resources, GJTI corridors, and LINK guides instantly.',
    primaryCta: { label: 'Inspect 301 Route & Speed Plan', tab: 'taxonomy', focus: 'redirects' },
    secondaryCta: { label: 'Audit Current hulo.coop Bloat', tab: 'audit', focus: 'metrics' },
    highlights: [
      'Shared Resources mobile app (Android/iOS) surfaced on first scroll',
      'Zero broken /link/, /services/, /transport/, or /en/ dead ends',
      'WCAG 2.2 AA keyboard & screen-reader clarity (0% missing alt text)'
    ]
  },
  {
    id: 'donor',
    label: 'Institutional Donor & Funder',
    eyebrow: 'Fundraising Narrative · Evidence & ESG',
    headline: 'Verify how cooperative humanitarian logistics multiplies every euro of emergency aid funding.',
    summary: 'Separates institutional member onboarding from donor impact storytelling — pairing Hulo’s revised fundraising narrative with Business Analytics & Research (BAR) carbon and efficiency benchmarks.',
    primaryCta: { label: 'Compare Institutional vs. Donor Narrative', tab: 'narrative', focus: 'narrative' },
    secondaryCta: { label: 'Review 18-Month Launch Roadmap', tab: 'roadmap', filter: 'Workstream B' },
    highlights: [
      'Dedicated Fundraising Narrative toggle aligned to ECHO / AFD / foundations',
      'BAR sectoral logistics benchmarks & sustainable procurement ESG thresholds',
      'Clean EN / FR bilingual routing with zero French breadcrumb leaks'
    ]
  },
  {
    id: 'partner',
    label: 'Academic & Private Partner',
    eyebrow: 'Co-Innovation · Research & Ecosystems',
    headline: 'Partner with Hulo on humanitarian supply chain research, Airbus Foundation flights, or tech co-builds.',
    summary: 'Maps clear partner entry pathways for universities, logistics carriers, and software collaborators alongside Hulo’s transparent multi-stakeholder cooperative statutes (established 2021 in France).',
    primaryCta: { label: 'Browse Roadmap & Deliverables', tab: 'roadmap', filter: 'Workstream C' },
    secondaryCta: { label: 'Inspect EN/FR JSON-LD Schema', tab: 'taxonomy', focus: 'schema' },
    highlights: [
      'Structured BAR academic project intake & open-research index',
      'Clear private-sector engagement criteria & ethical procurement charter',
      'Machine-readable Schema.org Organization + SoftwareApplication metadata'
    ]
  }
]);

// All 6 real Hulo operational service bricks verified live on hulo.coop (Dec 26, 2026)
export const HULO_SERVICE_BRICKS = Object.freeze([
  {
    id: 'brick-jpi',
    code: 'BRICK 01',
    name: 'Joint Initiatives (JPIs & JHRIs)',
    pillar: 'Pooled Operations',
    ownerRole: 'Joint Initiatives Lead',
    legacyUrl: '/advocate-for-change/joint-initiatives/',
    canonicalUrl: '/solutions/joint-initiatives/',
    maturity: 'Scaling Core',
    audience: 'Procurement & Country Directors',
    summary: 'Multi-NGO Joint Procurement Initiatives (JPIs), Joint HR Initiatives (JHRIs), and in-country logistics pooling delivering economies of scale and shared ESG procurement thresholds.',
    launchAction: 'Rebrand as flagship entry product; fix /procurement/ redirect away from enriched-flour blog post.'
  },
  {
    id: 'brick-gjti',
    code: 'BRICK 02',
    name: 'International Joint Transport (GJTI)',
    pillar: 'Pooled Operations',
    ownerRole: 'Global Transport Coordinator',
    legacyUrl: '/advocate-for-change/global-joint-transport-initiative/',
    canonicalUrl: '/solutions/international-transport/',
    maturity: 'Active Global',
    audience: 'Emergency Supply & Freight Leads',
    summary: 'Consolidated international air and sea humanitarian cargo pooling via the EU Humanitarian Air Bridge (EUHAB) and Airbus Foundation partnership reaching hard-to-access crisis regions.',
    launchAction: 'Surface active corridor calendar, partner eligibility checklist, and rapid cargo-slot request CTA.'
  },
  {
    id: 'brick-shared',
    code: 'BRICK 03',
    name: 'Shared Resources Mobile App',
    pillar: 'Digital Solutions',
    ownerRole: 'Digital Product Owner',
    legacyUrl: '/advocate-for-change/shared-resources/',
    canonicalUrl: '/solutions/shared-resources/',
    maturity: 'Live App (iOS/Android)',
    audience: 'Field Logisticians & Base Managers',
    summary: 'Inter-organisational mobile marketplace enabling humanitarian teams worldwide to share warehouses, vehicles, office spaces, and operational assets sustainably in the field.',
    launchAction: 'Product-launch landing page with interactive use-case cards, store badges, and 60-second onboarding.'
  },
  {
    id: 'brick-link',
    code: 'BRICK 04',
    name: 'LINK Supply Chain Software',
    pillar: 'Digital Solutions',
    ownerRole: 'LINK Product Manager',
    legacyUrl: '/advocate-for-change/supply-chain-management-software-link/',
    canonicalUrl: '/solutions/link/',
    maturity: 'Flagship SaaS',
    audience: 'NGO HQ Logistics, Finance & Program Teams',
    summary: 'End-to-end humanitarian SCM software unifying procurement workflows, framework agreement management, stock visibility, compliance checks, and finance coordination.',
    launchAction: 'Dedicated SaaS-grade product page at /solutions/link/ (+ 301 from /link/) with live demo booking.'
  },
  {
    id: 'brick-bar',
    code: 'BRICK 05',
    name: 'Business Analytics & Research (BAR)',
    pillar: 'Intelligence & Impact',
    ownerRole: 'BAR Department Head',
    legacyUrl: '/advocate-for-change/business-analytics-research/',
    canonicalUrl: '/solutions/analytics-research/',
    maturity: 'Growth Engine',
    audience: 'Donors, Academics & Logistics Leaders',
    summary: 'Dedicated humanitarian supply chain analytics department processing member logistics datasets, producing sectoral benchmarks, carbon footprint models, and academic partnerships.',
    launchAction: 'Turn BAR into Hulo’s proof engine publishing open KPI benchmarks and methodology briefs.'
  },
  {
    id: 'brick-coop',
    code: 'BRICK 06',
    name: 'Coopetition & Cooperative Governance',
    pillar: 'Institutional Mandate',
    ownerRole: 'General Management & Comms',
    legacyUrl: '/advocate-for-change/',
    canonicalUrl: '/cooperative/advocacy-and-governance/',
    maturity: 'Foundational',
    audience: 'Members, Boards & Institutional Funders',
    summary: 'Established in France in 2021 by 9 logistics directors across 4 shareholder colleges (Founding NGOs, Employees, Beneficiary NGOs, Partners), championing sector-wide coopetition.',
    launchAction: 'Decouple advocacy narrative from operational product URLs so services stand clearly on their own.'
  }
]);

export const NARRATIVE_MODES = Object.freeze({
  institutional: {
    id: 'institutional',
    label: 'Institutional & Member Narrative',
    audience: 'NGO Logistics Directors, CEOs, Field Operations & New Cooperative Members',
    tagline: 'Built by humanitarians, owned by members: shared logistics infrastructure that cuts friction without sacrificing independence.',
    elevator: 'Hulo is the world’s first humanitarian logistics cooperative — founded in 2021 by nine NGO logistics directors to turn fragmented supply chains into shared operational leverage. Through six modular bricks spanning Joint Procurement, International Joint Transport (EUHAB), the Shared Resources app, LINK SCM software, and BAR analytics, organizations pool volumes, lower unit costs, and deploy faster while keeping full programmatic sovereignty.',
    pillars: [
      { title: '1. Operational Sovereignty + Scale', detail: 'Coopetition governance across 4 shareholder colleges ensures NGOs govern the roadmap instead of locking into commercial vendors.' },
      { title: '2. Modular Entry ("Start With One Brick")', detail: 'Participants can join a single JPI, book a shared air-bridge slot, or adopt LINK without waiting for full cooperative membership.' },
      { title: '3. Field-Proven Interoperability', detail: 'Every tool — from Shared Resources on mobile to LINK framework agreements — is engineered around humanitarian compliance realities.' }
    ]
  },
  fundraising: {
    id: 'fundraising',
    label: 'Fundraising & Institutional Donor Narrative',
    audience: 'DG ECHO, AFD, UN Agencies, Philanthropic Foundations & Private Climate Partners',
    tagline: 'Every euro invested in shared humanitarian supply chains unlocks measurable cost savings, faster crisis reach, and lower Scope 3 emissions.',
    elevator: 'Supply chains account for the largest operational expenditure in humanitarian aid, yet most NGOs still procure, ship, and manage stocks in isolated silos. Hulo transforms donor funding into durable, sector-wide public goods: pooled tenders with mandatory ESG criteria, consolidated emergency air/sea corridors (EUHAB & Airbus Foundation), open-access resource sharing, and empirical BAR analytics that prove systemic efficiency across member NGOs.',
    pillars: [
      { title: '1. Systemic Aid Multiplier', detail: 'Funding one cooperative platform strengthens dozens of international and local NGOs simultaneously rather than one single-agency silo.' },
      { title: '2. Verifiable Environmental & ESG Impact', detail: 'Consolidated transport reduces redundant cargo flights while Joint Procurement embeds enforceable environmental & ethical supplier thresholds.' },
      { title: '3. Transparent Cooperative Sustainability', detail: 'Clear value-creation indicators (cost avoided, tonnes consolidated, compliance hours saved) track progress toward self-sustaining cooperative finance.' }
    ]
  }
});

// 12-18 Month Product-Launch & Website Evolution Roadmap (Searchable Corpus for Workstreams A, B, C)
export const ROADMAP_CATALOG = Object.freeze([
  {
    id: 'rm-01',
    quarter: 'Feb 2027 (Wks 1–3)',
    workstream: 'Workstream A',
    brick: 'All 6 Service Bricks',
    title: 'Service Brick Inventory, Business-Owner Interviews & Critical Audit',
    deliverable: 'Deliverables 1 & 2: Service brick mapping + critical offer presentation audit',
    summary: 'Interview all 6 business owners, audit live hulo.coop conversion gaps (59 scripts, 98.1% missing alt, /procurement/ bug), and validate buyer personas.',
    keywords: ['audit', 'mapping', 'owners', 'personas', 'workstream a', 'inventory', 'discovery']
  },
  {
    id: 'rm-02',
    quarter: 'Mar 2027 (Wks 4–6)',
    workstream: 'Workstream B',
    brick: 'Coopetition & Governance',
    title: 'Dual Narrative Overhaul & Value-Creation Indicator Framework',
    deliverable: 'Deliverables 4 & 5: Institutional + Fundraising narratives & KPI framework',
    summary: 'Unify Hulo’s overarching coopetition message into two tested versions (NGO member vs. donor fundraising) backed by auditable pooled-value indicators.',
    keywords: ['narrative', 'fundraising', 'institutional', 'kpi', 'value', 'workstream b', 'coopetition']
  },
  {
    id: 'rm-03',
    quarter: 'Mar 2027 (Wks 5–8)',
    workstream: 'Workstream A',
    brick: 'LINK Supply Chain Software',
    title: 'Product-Launch Positioning & 18-Month Marketing Roadmaps per Brick',
    deliverable: 'Deliverables 3 & 6: New product-launch offer sheets + 12–18m roadmaps',
    summary: 'Reposition LINK, Shared Resources, JPIs, GJTI, and BAR with SaaS-clarity product sheets, launch calendars, channels, milestones, and lean budget estimates.',
    keywords: ['link', 'software', 'product launch', 'roadmap', 'marketing', 'shared resources', 'jpi', 'gjti']
  },
  {
    id: 'rm-04',
    quarter: 'Apr 2027 (Wks 9–12)',
    workstream: 'Workstream C',
    brick: 'All 6 Service Bricks',
    title: 'Website Evolution Strategy, Clean IA, Supplier Brief & v1 Content',
    deliverable: 'Deliverables 7 & 8: Validated web strategy, IA, 301 map, supplier plan & v1 copy',
    summary: 'Decouple operational services from /advocate-for-change/, fix EN/FR taxonomy and 301 redirects, finalize WCAG 2.2 AA wireframes, supplier spec, and v1 page copy.',
    keywords: ['website', 'redesign', 'ia', 'architecture', '301', 'suppliers', 'content', 'workstream c', 'wcag']
  },
  {
    id: 'rm-05',
    quarter: 'May–Jul 2027 (Phase 2)',
    workstream: 'Workstream C',
    brick: 'All 6 Service Bricks',
    title: 'Zero-Elementor Bilingual EN/FR Build, Migration & WCAG 2.2 AA Launch',
    deliverable: 'Optional Phase 2 Production Launch (zero page-builder bloat)',
    summary: 'Migrate hulo.coop from Elementor 4.4.3 (59 scripts) to lean native WordPress Block Theme or Astro static core, resolve 100% alt-text & 404s, launch cleanly.',
    keywords: ['elementor', 'wordpress', 'migration', 'launch', 'bilingual', 'french', 'english', 'performance']
  },
  {
    id: 'rm-06',
    quarter: 'Q3 2027 – Q2 2028',
    workstream: 'Workstream A',
    brick: 'Business Analytics & Research (BAR)',
    title: 'Quarterly Product Launches, BAR Benchmark Releases & Donor Reporting',
    deliverable: '12–18 Month Go-To-Market Cadence',
    summary: 'Sequence quarterly campaigns (LINK NGO webinars, Shared Resources field kit, EUHAB corridor digest, BAR annual impact brief) measured against value-creation KPIs.',
    keywords: ['bar', 'analytics', 'webinar', 'euhab', 'adoption', 'growth', 'campaign', '2028']
  }
]);

// Real empirically audited broken & misrouted hulo.coop URLs (Measured Dec 26, 2026) -> Clean 301 canonical targets
export const HULO_REDIRECT_MAP = Object.freeze([
  { from: '/procurement/', to: '/solutions/joint-initiatives/', status: 301, reason: 'CRITICAL FIX: Live hulo.coop currently 301-redirects /procurement/ to /procurement-of-enriched-flour/!' },
  { from: '/link/', to: '/solutions/link/', status: 301, reason: 'Fixes live HTTP 404 measured Dec 26, 2026 for Hulo’s flagship LINK SCM software' },
  { from: '/services/', to: '/solutions/', status: 301, reason: 'Fixes live HTTP 404 measured Dec 26, 2026 for primary intuitive service-catalog path' },
  { from: '/solutions/overview/', to: '/solutions/', status: 301, reason: 'Consolidates overview alias cleanly into top-level /solutions/ hub' },
  { from: '/transport/', to: '/solutions/international-transport/', status: 301, reason: 'Fixes live HTTP 404 measured Dec 26, 2026 for EUHAB / GJTI cargo corridor requests' },
  { from: '/en/', to: '/', status: 301, reason: 'Fixes live HTTP 404 on /en/ (mirroring active /fr/ French root cleanly)' },
  { from: '/advocate-for-change/supply-chain-management-software-link/', to: '/solutions/link/', status: 301, reason: 'Frees LINK from legacy /advocate-for-change/ parent while preserving 100% backlink SEO' },
  { from: '/advocate-for-change/shared-resources/', to: '/solutions/shared-resources/', status: 301, reason: 'Promotes Shared Resources mobile app out of advocacy subfolder into Digital Solutions' },
  { from: '/advocate-for-change/joint-initiatives/', to: '/solutions/joint-initiatives/', status: 301, reason: 'Promotes JPIs / JHRIs into canonical product taxonomy' },
  { from: '/advocate-for-change/global-joint-transport-initiative/', to: '/solutions/international-transport/', status: 301, reason: 'Shortens 44-char nested slug into clear international transport path' },
  { from: '/advocate-for-change/business-analytics-research/', to: '/solutions/analytics-research/', status: 301, reason: 'Promotes BAR department into top-level Intelligence & Research offering' }
]);

// Live empirically measured hulo.coop audit findings (Dec 26, 2026)
export const HULO_LIVE_AUDIT_METRICS = Object.freeze([
  { metric: 'Homepage Script Tags (<script>)', current: '59 scripts (233.2 KB HTML)', target: '2 core scripts (<= 35 KB HTML)', delta: '-96.6%' },
  { metric: 'External Stylesheets (Elementor 4.4.3)', current: '27–28 CSS files per page', target: '1 bundled stylesheet (0 Elementor)', delta: '-96.4%' },
  { metric: 'Missing / Empty Image Alt Attributes (/)', current: '53 of 54 images (98.1%)', target: '0 of N (100% WCAG 2.2 AA)', delta: '0 violations' },
  { metric: 'Missing Alt Across 5 Service Brick Pages', current: '76 of 81 images (93.8%)', target: '0 of N (Automated CI Gate)', delta: '0 violations' },
  { metric: 'Intuitive Product URLs (/link/, /services/, /transport/, /en/)', current: 'HTTP 404 Not Found', target: 'HTTP 301 -> Canonical 200', delta: '100% fixed' },
  { metric: 'Live /procurement/ Route Misdirection', current: '301 -> /procurement-of-enriched-flour/', target: '301 -> /solutions/joint-initiatives/', delta: 'Fixed critical UX' },
  { metric: 'Service Architecture & Copy Defects', current: 'All 5 bricks under /advocate-for-change/; "Accueil" on EN; "humanitairan" typo; empty /cookies-policy/', target: 'Clean /solutions/* IA, EN/FR parity & populated legal pages', delta: '100% clean' }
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

function tokenize(str) {
  if (typeof str !== 'string') return [];
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .slice(0, 16);
}

/**
 * Deterministic full-text search over Hulo's 12-18 month roadmap & CfI deliverables.
 * Null-options safe, prototype-pollution safe, XSS safe.
 */
export function searchHuloCatalog(query, options = {}) {
  const safeQuery = typeof query === 'string' ? query.trim().slice(0, 140) : '';
  const opts = options && typeof options === 'object' ? options : {};
  const wsFilter = typeof opts.workstream === 'string' ? opts.workstream : 'All';
  const tokens = tokenize(safeQuery);

  const filtered = ROADMAP_CATALOG.filter((item) => {
    if (wsFilter !== 'All' && item.workstream !== wsFilter) return false;
    return true;
  });

  if (tokens.length === 0) {
    return {
      query: safeQuery,
      total: filtered.length,
      results: filtered.map((it) => ({ ...it, score: 1, matchedTerms: [] }))
    };
  }

  const scored = [];
  for (const item of filtered) {
    const titleLow = item.title.toLowerCase();
    const sumLow = item.summary.toLowerCase();
    const brickLow = item.brick.toLowerCase();
    const kwSet = new Set(item.keywords.map((k) => k.toLowerCase()));
    let score = 0;
    const matched = [];
    for (const tok of tokens) {
      let hit = false;
      if (titleLow.includes(tok)) { score += 5.0; hit = true; }
      if (kwSet.has(tok)) { score += 4.0; hit = true; }
      else {
        for (const kw of kwSet) {
          if (kw.includes(tok)) { score += 2.2; hit = true; break; }
        }
      }
      if (brickLow.includes(tok)) { score += 2.5; hit = true; }
      if (sumLow.includes(tok)) { score += 1.8; hit = true; }
      if (hit) matched.push(tok);
    }
    if (score > 0) {
      scored.push({ ...item, score: Number(score.toFixed(2)), matchedTerms: [...new Set(matched)] });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return { query: safeQuery, total: scored.length, results: scored };
}

/**
 * Highlights matched terms safely by matching on raw text BEFORE escaping each segment,
 * guaranteeing HTML entities (&amp;, &lt;) are never split or corrupted and XSS is neutralized.
 */
export function highlightSafeExcerpt(text, terms) {
  if (typeof text !== 'string') return '';
  if (!Array.isArray(terms) || terms.length === 0) return escapeHtml(text);
  const safeTerms = [...new Set(
    terms.filter((t) => typeof t === 'string' && /^[a-z0-9-]{2,32}$/i.test(t))
  )].sort((a, b) => b.length - a.length);
  if (safeTerms.length === 0) return escapeHtml(text);
  const pattern = new RegExp(safeTerms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi');
  let out = '';
  let lastIndex = 0;
  for (const m of text.matchAll(pattern)) {
    out += escapeHtml(text.slice(lastIndex, m.index));
    out += `<mark>${escapeHtml(m[0])}</mark>`;
    lastIndex = m.index + m[0].length;
  }
  out += escapeHtml(text.slice(lastIndex));
  return out;
}

function clampFinite(val, min, max, fallback) {
  if (typeof val !== 'number' && typeof val !== 'string') return fallback;
  if (typeof val === 'string' && val.trim() === '') return fallback;
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/**
 * Workstream B Illustrative Value-Creation Indicator Calculator (parametric model; clearly labeled non-historical).
 * Computes cooperative leverage benchmarks across JPIs, GJTI freight consolidation, Shared Resources, and LINK.
 */
export function evaluateValueModel(input = {}) {
  const safe = input && typeof input === 'object' ? input : {};
  const ngoCount = Math.round(clampFinite(safe.ngoCount, 2, 120, 12));
  const pooledProcurementEur = Math.round(clampFinite(safe.pooledProcurementEur, 100000, 50000000, 4500000));
  const consolidatedShipments = Math.round(clampFinite(safe.consolidatedShipments, 1, 500, 28));
  const sharedWarehouses = Math.round(clampFinite(safe.sharedWarehouses, 1, 200, 16));

  // Scale-adjusted conservative pooled savings rate (6% base up to 14% cap as coalition grows)
  const savingsRate = Number(Math.min(0.14, 0.06 + Math.log2(ngoCount) * 0.018).toFixed(4));
  const estimatedSavingsEur = Math.round(pooledProcurementEur * savingsRate);
  // Conservative 1.8 tonnes CO2e avoided per consolidated international emergency cargo flight/container
  const co2TonnesAvoided = Number((consolidatedShipments * 1.8).toFixed(1));
  // Conservative 140 operational hours saved per shared field facility / LINK workflow cohort per year
  const staffHoursSaved = sharedWarehouses * 140 + ngoCount * 85;
  // Illustrative warehouse cost-sharing avoidance (~€9,500/site/yr)
  const sharedAssetValueEur = sharedWarehouses * 9500;

  return {
    isIllustrativeModel: true,
    inputs: { ngoCount, pooledProcurementEur, consolidatedShipments, sharedWarehouses },
    savingsRatePct: Number((savingsRate * 100).toFixed(2)),
    estimatedSavingsEur,
    co2TonnesAvoided,
    staffHoursSaved,
    sharedAssetValueEur,
    totalEconomicLeverageEur: estimatedSavingsEur + sharedAssetValueEur
  };
}

/**
 * Hardened 301 Redirect & Taxonomy Resolver for Hulo's migration off /advocate-for-change/.
 * Rejects control characters, backslashes, open redirects (//, /%2f), double encoding, traversal, and schemes.
 */
export function resolveHuloRedirect(inputPath) {
  if (typeof inputPath !== 'string') {
    return { ok: false, status: 400, error: 'INVALID_PATH', target: null };
  }
  if (/[\x00-\x1f\x7f\\]/.test(inputPath)) {
    return { ok: false, status: 400, error: 'REJECTED_CONTROL_CHAR_OR_BACKSLASH', target: null };
  }
  const raw = inputPath.trim();
  if (!raw || !raw.startsWith('/') || /^\/[\\/]/.test(raw)) {
    return { ok: false, status: 400, error: 'REJECTED_OPEN_REDIRECT_OR_MALFORMED', target: null };
  }
  let decoded;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return { ok: false, status: 400, error: 'MALFORMED_URI_ENCODING', target: null };
  }
  if (/%[0-9a-f]{2}/i.test(decoded)) {
    return { ok: false, status: 400, error: 'REJECTED_DOUBLE_ENCODING', target: null };
  }
  try {
    if (decodeURIComponent(decoded) !== decoded) {
      return { ok: false, status: 400, error: 'REJECTED_DOUBLE_ENCODING', target: null };
    }
  } catch {
    return { ok: false, status: 400, error: 'MALFORMED_URI_ENCODING', target: null };
  }
  if (!/^\/(?![\\/])/.test(decoded) || /[\x00-\x1f\x7f\\]/.test(decoded) || /\/{2,}/.test(decoded)) {
    return { ok: false, status: 400, error: 'REJECTED_OPEN_REDIRECT_OR_CONTROL_CHAR', target: null };
  }
  const decodedPath = decoded.split('?')[0].split('#')[0];
  if (/(^|\/)\.\.?(\/|$)/.test(decodedPath) || /:/.test(decodedPath)) {
    return { ok: false, status: 400, error: 'REJECTED_TRAVERSAL_OR_SCHEME', target: null };
  }
  const cleanPath = decodedPath.toLowerCase().replace(/\/+$/, '') + '/';
  const match = HULO_REDIRECT_MAP.find((r) => r.from.toLowerCase() === cleanPath);
  if (match) {
    return { ok: true, status: 301, from: match.from, target: match.to, reason: match.reason };
  }
  return { ok: true, status: 200, from: cleanPath, target: cleanPath, reason: 'Canonical route — serves directly with HTTP 200 (zero redirect hop).' };
}

/**
 * Generates validated JSON-LD for Hulo (Organization + WebSite + LINK SoftwareApplication),
 * escaping '<' to '\\u003c' so embedded JSON-LD script tags cannot be broken out of.
 */
export function buildHuloJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://hulo.coop/#organization',
        name: 'hulo — Humanitarian Logistics Cooperative',
        url: 'https://hulo.coop/',
        foundingDate: '2021',
        foundingLocation: { '@type': 'Country', name: 'France' },
        inLanguage: ['en', 'fr'],
        description: 'The world’s first humanitarian logistics cooperative pooling Joint Procurement, International Joint Transport (EUHAB), Shared Resources, LINK SCM Software, and Business Analytics & Research (BAR).'
      },
      {
        '@type': 'WebSite',
        '@id': 'https://hulo.coop/#website',
        url: 'https://hulo.coop/',
        name: 'hulo — Humanitarian Logistics Cooperative',
        publisher: { '@id': 'https://hulo.coop/#organization' },
        inLanguage: ['en', 'fr']
      },
      {
        '@type': 'SoftwareApplication',
        '@id': 'https://hulo.coop/solutions/link/#software',
        name: 'LINK — Humanitarian Supply Chain Management Software',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        url: 'https://hulo.coop/solutions/link/',
        provider: { '@id': 'https://hulo.coop/#organization' },
        description: 'End-to-end humanitarian procurement, framework agreement, stock, and compliance platform developed by and for solidarity actors.'
      }
    ]
  };
  return JSON.stringify(schema, null, 2).replace(/</g, '\\u003c');
}

// W3C WCAG 2.2 Relative Luminance & Contrast Ratio Math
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
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export const WCAG_CONTRAST_CHECKS = Object.freeze([
  { label: 'Obsidian Ink on Ivory Canvas', fg: HULO_PALETTE.obsidian, bg: HULO_PALETTE.canvas, min: 4.5 },
  { label: 'Obsidian Ink on Hulo Signal Yellow', fg: HULO_PALETTE.obsidian, bg: HULO_PALETTE.signalYellow, min: 4.5 },
  { label: 'Obsidian Ink on Hulo Signal Amber', fg: HULO_PALETTE.obsidian, bg: HULO_PALETTE.signalAmber, min: 4.5 },
  { label: 'White Text on Obsidian Masthead', fg: HULO_PALETTE.paper, bg: HULO_PALETTE.obsidian, min: 4.5 },
  { label: 'White Text on Humanitarian Navy', fg: HULO_PALETTE.paper, bg: HULO_PALETTE.navy, min: 4.5 },
  { label: 'White Text on Cooperative Emerald', fg: HULO_PALETTE.paper, bg: HULO_PALETTE.emerald, min: 4.5 },
  { label: 'Muted Slate on Pure Paper Card', fg: HULO_PALETTE.muted, bg: HULO_PALETTE.paper, min: 4.5 }
].map((c) => {
  const ratio = contrastRatio(c.fg, c.bg);
  return { ...c, ratio, passAA: ratio >= c.min, passAAA: ratio >= 7.0 };
}));
