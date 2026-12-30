export const MAX_DAG_NODES = 2000;
export const FIXED_BUILD_CHF = 39200; // 56.0 Principal Days @ CHF 700/d (6-mo support & warranty included)

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Verbatim GESDA Ecosystem Properties (GESDA-RFP-2026-456 Sec. 1 & 2)
export const GESDA_INITIATIVES = [
  {
    id: "corp",
    title: "GESDA Corporate Hub",
    url: "www.gesda.global",
    mode: "Unified CMS Core",
    audiences: ["scientists", "diplomats", "private", "civil"],
    summary: "Replaces legacy WordPress + Elementor with locked design-system blocks, custom post types, fast search & 700+ Anticipation Summit portal.",
    tone: "",
  },
  {
    id: "experiences",
    title: "Anticipatory Leadership Programmes",
    url: "gesda.global/experiences",
    mode: "Integrated Into Unified Site",
    audiences: ["diplomats", "private", "civil"],
    summary: "Executive science-diplomacy curricula & cohort journeys integrated under shared navigation, design tokens & non-tech CMS editing.",
    tone: "teal",
  },
  {
    id: "portal",
    title: "Portal to Anticipation",
    url: "gesda.global/portal/",
    mode: "Integrated Into Unified Site",
    audiences: ["civil", "diplomats", "scientists"],
    summary: "Public & institutional gateway to anticipatory science experiences, event listings, and cross-linked multimedia learning assets.",
    tone: "copper",
  },
  {
    id: "compass",
    title: "GESDA Compass",
    url: "gesda.global/compass/",
    mode: "Integrated + App Bridge",
    audiences: ["diplomats", "private", "scientists"],
    summary: "Strategic foresight tool wrapped cleanly in GESDA's unified shell while preserving its dedicated product roadmap & interactive API hooks.",
    tone: "slate",
  },
  {
    id: "radar",
    title: "Science Breakthrough Radar (Linked)",
    url: "radar.gesda.global",
    mode: "Separate Flagship (Harmonised)",
    audiences: ["scientists", "diplomats", "private"],
    summary: "2,000+ scientists forecasting 5-, 10- & 25-year breakthroughs — stays standalone per RFP Sec. 2 while sharing unified design cues & deep links.",
    tone: "",
  },
  {
    id: "oqi",
    title: "Open Quantum Institute & Summit",
    url: "open-quantum-institute.cern",
    mode: "Partner Anchor + 700+ Summit",
    audiences: ["scientists", "diplomats", "private", "civil"],
    summary: "Seamless cross-linking to CERN's Open Quantum Institute and GESDA's annual 700+ attendee Geneva Science & Diplomacy Anticipation Summit.",
    tone: "teal",
  },
];

// Interactive Global Anticipation Map Hubs (Deliverable: "interactive map", RFP p. 3)
export const GLOBAL_MAP_HUBS = [
  {
    id: "geneva",
    label: "Geneva HQ",
    x: 266,
    y: 84,
    region: "Campus Biotech, 1202 Geneva (CH)",
    horizon: "5 / 10 / 25-Year Core Anchor",
    detail: "GESDA Foundation headquarters (initiated by Swiss Federal Government, City & Canton of Geneva): hosts the 700+ Anticipation Summit, Radar editorial hub & Open Quantum Institute link at CERN.",
  },
  {
    id: "americas",
    label: "Americas",
    x: 126,
    y: 90,
    region: "North & Latin America Networks",
    horizon: "Quantum & Neurotech",
    detail: "Connects Radar contributing laboratories, multilateral missions in New York & Washington, and Anticipatory Leadership cohorts across universities & private R&D.",
  },
  {
    id: "africa",
    label: "Africa",
    x: 288,
    y: 138,
    region: "Pan-African Science Diplomacy",
    horizon: "Equitable Access & OQI",
    detail: "Advances equitable quantum-computing use cases (Open Quantum Institute), diplomatic training, and civil-society engagement for inclusive multilateral governance.",
  },
  {
    id: "asia",
    label: "Asia-Pacific",
    x: 422,
    y: 94,
    region: "ASEAN, East & South Asia",
    horizon: "AI, Eco-Regeneration & Bio",
    detail: "Engages deep-tech scientists, policy institutes and private-sector partners contributing to 5–25 year breakthrough anticipation and regional diplomatic forums.",
  },
  {
    id: "nordic_eu",
    label: "Europe Hub",
    x: 332,
    y: 52,
    region: "EU & European Research Area",
    horizon: "AI Governance & Digital Commons",
    detail: "Links European ministries, regulatory leaders, academic consortia and Swiss-European science diplomacy dialogues under Swiss FADP & European accessibility standards.",
  },
];

// Verbatim 4 Target User Groups (RFP Sec. 1 & 3)
export const TARGET_AUDIENCES = [
  {
    id: "scientists",
    title: "1. Scientists & Researchers",
    body: "Includes 2,000+ scientists contributing to the Science Breakthrough Radar — requires rapid topical search, structured citations & direct links to Radar and OQI.",
    foot: "Primary Journey: Radar + OQI",
    tone: "",
  },
  {
    id: "diplomats",
    title: "2. Diplomats & Policy-Makers",
    body: "Multilateral decision-makers shaping governance of emerging science — needs scannable policy briefs, Anticipatory Leadership & Compass entry points.",
    foot: "Primary Journey: /experiences + /compass/",
    tone: "teal",
  },
  {
    id: "private",
    title: "3. Private Sector",
    body: "Industry, venture & R&D leaders translating 5–25 year breakthroughs into sustainable ventures — needs clear initiative roadmaps & Summit participation paths.",
    foot: "Primary Journey: Summit + Compass",
    tone: "copper",
  },
  {
    id: "civil",
    title: "4. Civil Society & Citizens",
    body: "Global public & NGOs engaging with societal implications of emerging tech — requires plain-English accessibility (WCAG AAA), interactive map & Portal to Anticipation.",
    foot: "Primary Journey: /portal/ + Map",
    tone: "slate",
  },
];

// All 5 CMS Platforms Explicitly Named in RFP Sec. 2 + Legacy Elementor Baseline
export const CMS_PLATFORMS = {
  wp_fse: {
    name: "WordPress 6.x Block-Native FSE (Zero-Elementor)",
    editorEase: 94,
    customBridge: 92,
    securityScore: 91,
    annualLicenseChf: 0,
    note: "RECOMMENDED PRIMARY: Eliminates 100% of Elementor bloat & paid plugins while giving GESDA's incoming Q1 2027 Digital Comms Manager intuitive visual block editing, locked design-system tokens, Custom Post Types, REST bridge for /experiences, /portal/ & /compass/, and CHF 0/yr CMS licensing.",
  },
  cloudcannon: {
    name: "CloudCannon + Astro Static CMS",
    editorEase: 91,
    customBridge: 95,
    securityScore: 97,
    annualLicenseChf: 550,
    note: "STRONG ALTERNATIVE (SAME BUILD FEE): Visual Git-backed static editing with near-zero attack surface and native React/Astro island mounts for Compass & Portal; incurs ~CHF 550/yr direct CloudCannon subscription.",
  },
  decap: {
    name: "Decap CMS + Next.js Git-Backed",
    editorEase: 80,
    customBridge: 94,
    securityScore: 96,
    annualLicenseChf: 0,
    note: "OPEN-SOURCE STATIC OPTION: CHF 0/yr licensing and high security, though Markdown/Git workflows feel less visual for non-technical diplomatic/communications editors than Block-Native WordPress FSE or CloudCannon.",
  },
  pagecms: {
    name: "Page CMS + Static Architecture",
    editorEase: 82,
    customBridge: 90,
    securityScore: 94,
    annualLicenseChf: 0,
    note: "LIGHTWEIGHT GIT CMS: Clean YAML/Markdown editing at CHF 0/yr licensing; best for smaller static microsites, with thinner native media/workflow tooling for 700+ attendee Summit operations.",
  },
  drupal: {
    name: "Drupal 11 Structured Enterprise",
    editorEase: 74,
    customBridge: 86,
    securityScore: 92,
    annualLicenseChf: 0,
    note: "HEAVY ENTERPRISE CMS: Powerful taxonomy & multi-language governance, but steeper editorial learning curve and higher ongoing PHP/module maintenance overhead for a lean foundation comms team.",
  },
  legacy_el: {
    name: "Current Baseline (WordPress + Elementor)",
    editorEase: 46,
    customBridge: 42,
    securityScore: 54,
    annualLicenseChf: 360,
    note: "LEGACY STATUS QUO (RETIRED): Bloated DOM output, brittle Elementor plugin dependencies, inconsistent custom-page wrappers across initiatives & frustrating dashboard for non-technical GESDA staff.",
  },
};

export function evaluateCmsArchitecture({ platformKey, hostingMode, editors, customApps, includeSla, zeroElementor }) {
  const p = CMS_PLATFORMS[platformKey] || CMS_PLATFORMS.wp_fse;
  const hostYr = hostingMode === "swiss_managed" ? 1800 : 0;
  const slaYr = includeSla ? 3600 : 0;
  // Year 1 includes 6-month support/warranty in Fixed Build CHF 39,200 -> SLA only bills from Year 2 onwards (or 2.5 yrs over 3 yrs -> clean 2 full post-warranty yrs)
  const recurringYr1 = p.annualLicenseChf + hostYr;
  const recurringYr2Plus = p.annualLicenseChf + hostYr + slaYr;
  const total3YrChf = FIXED_BUILD_CHF + recurringYr1 + 2 * recurringYr2Plus;

  const editorBonus = zeroElementor && platformKey !== "legacy_el" ? 3 : 0;
  const complexityAdj = Number(customApps) > 4 && platformKey === "legacy_el" ? -10 : 0;
  const fitScore = Math.min(99, Math.max(35, Math.round((p.editorEase * 0.35 + p.customBridge * 0.35 + p.securityScore * 0.30) + editorBonus + complexityAdj)));

  const verdict = platformKey === "legacy_el"
    ? "UNSUITABLE FOR 2027 LAUNCH: Elementor plugin sprawl blocks unified governance across " + customApps + " custom initiatives and fails RFP Sec. 2 ease-of-management goals."
    : !zeroElementor
      ? "WARNING: Enabling unlocked page-builder overrides risks recreating Elementor style drift across " + editors + " non-technical editors."
      : `${p.note} (Calibrated for ${editors} editors & ${customApps} custom initiative apps; 6-month post-launch support & warranty included in CHF 39,200 fixed fee.)`;

  return {
    platformName: p.name,
    fitScore,
    annualLicenseChf: p.annualLicenseChf,
    recurringYr2Plus,
    total3YrChf,
    verdict,
  };
}

// Legacy WordPress/Elementor Migration Readiness Sample (includes n < 5 suppression + CWE-1236 payloads)
export const MIGRATION_AUDIT_SAMPLE = [
  { section: "Corporate Pages & Foundation Governance", pages: 28, ready: 25, note: "=HYPERLINK(\"http://bad\",\"Legacy Elementor shortcodes\")" },
  { section: "Anticipatory Leadership (/experiences)", pages: 18, ready: 16, note: "Custom header unify\r\n+CMD|calc!A0 injected" },
  { section: "Portal to Anticipation (/portal/)", pages: 22, ready: 19, note: "Map media embeds & alt text cleanly" },
  { section: "GESDA Compass Landing & Shell (/compass/)", pages: 14, ready: 13, note: "Preserve standalone app route & tokens" },
  { section: "Anticipation Summit (700+ Attendees) & Events", pages: 34, ready: 30, note: "Structured Event CPT + speaker archive" },
  { section: "Legacy Archive Micro-Templates (Small Cohort)", pages: 4, ready: 3, note: "Small section masked (n < 5)" },
];

// 3 Proposed Design Directions (RFP p. 3 "maximum of three proposals" & p. 4 "carried into the standard")
export const DESIGN_CONCEPTS = [
  {
    title: "Concept A: Diplomatic Precision (Recommended)",
    swatches: ["#4A0E78", "#0D4F54", "#F8F7FC", "#8A3508"],
    carried: "Carries forward GESDA's iconic Geneva diplomatic violet, subtle orbital/anticipation dot motifs & high-clarity sans/serif contrast — while retiring heavy Elementor boxes & mismatched gradients.",
    responsive: "Fluid 12-col desktop / 4-col mobile CSS grid, strict 44px touch targets, locked token library (SIL OFL web+print fonts).",
    foot: "Best Balance: Authority + Editorial Speed",
    tone: "",
  },
  {
    title: "Concept B: Anticipatory Editorial Grid",
    swatches: ["#2E084C", "#134E4A", "#FFFFFF", "#243447"],
    carried: "Preserves Radar's 5/10/25-year horizon colour-coding and data-storytelling rhythm across corporate & initiative pages for seamless cross-site recognition.",
    responsive: "Magazine-grade asymmetric desktop cards collapsing to single-column scannable drawers on 390px mobile.",
    foot: "Strongest For Long-Form Research & Press",
    tone: "teal",
  },
  {
    title: "Concept C: Swiss Modular Science",
    swatches: ["#1A1424", "#4A0E78", "#EFEAF7", "#0D4F54"],
    carried: "Inspired by Swiss International Typographic Style & Campus Biotech precision — elevates tabular KPIs, interactive global maps & low-bandwidth diplomatic access.",
    responsive: "Ultra-fast (< 1.0s LCP) mobile-first component shells with zero layout shift (CLS 0.00) across global missions.",
    foot: "Fastest Global Low-Bandwidth Performance",
    tone: "copper",
  },
];

// 13 Verbatim Key Deliverables (RFP Sec. 2.1, p. 3)
export const KEY_DELIVERABLES = [
  { id: "D01", spec: "Briefing sessions & full audit of WordPress, Radar & 3 custom initiatives (/experiences, /portal/, /compass/)." },
  { id: "D02", spec: "Core functionalities: responsive design, language options, interactive map, search, social sharing, custom post types & clean IA." },
  { id: "D03", spec: "SEO keyword research aligned to GESDA's four science-diplomacy communities." },
  { id: "D04", spec: "Design concept proposals (maximum of 3 concepts shared for GESDA review & selection in April 2027)." },
  { id: "D05", spec: "Final documented design system & component library (tokens, components, desktop & mobile templates)." },
  { id: "D06", spec: "Full website rebuild / CMS migration compatible with custom-built initiative pages." },
  { id: "D07", spec: "Cross-browser & mobile device testing against mutually agreed acceptance criteria." },
  { id: "D08", spec: "Clear administrator user manual & live training for GESDA staff (incl. Q1 2027 Digital Comms Manager)." },
  { id: "D09", spec: "6-month post-launch administrative & technical support, QC & non-CMS updates (included in fixed fee)." },
  { id: "D10", spec: "Complete handover: 100% source code, design files & documented design system for full GESDA independence." },
  { id: "D11", spec: "6-month post-launch defect-correction warranty (included in fixed price)." },
  { id: "D12", spec: "Swiss FADP data-protection & FDFA Code of Conduct compliance + NDA/DPA execution." },
  { id: "D13", spec: "Separately priced optional annual Swiss-region hosting & post-6-month maintenance SLA." },
];

// Verbatim Evaluation Criteria (RFP Sec. 6, p. 5)
export const EVALUATION_CRITERIA = [
  { criterion: "Technical Approach (CMS, Testing, Security & Swiss FADP)", weight: "30%", proof: "Block-native WP FSE or CloudCannon/Astro + zero-Elementor tokens + FADP PII/Vault guards." },
  { criterion: "Relevant Experience (Comparable Websites)", weight: "20%", proof: "76 live browser builds / 884 automated tests + 4 inspectable non-profit/science web portals." },
  { criterion: "Team (Expertise, Seniority & Availability)", weight: "15%", proof: "100% direct Principal delivery by Thanh Nhan Nguyen (zero junior handoff; presenter = builder)." },
  { criterion: "Pricing & Value (Fixed CHF Transparency)", weight: "15%", proof: "CHF 39,200 fixed (incl. 6-mo care & warranty); CHF 0/yr CMS licence; 4 arrears milestones." },
  { criterion: "Concept & Design Quality", weight: "10%", proof: "Live working Demo #76 specimen + 3 clear mood-board concepts preserving GESDA's best cues." },
  { criterion: "Project Plan (Realism & Fixed Milestones)", weight: "10%", proof: "DAG-verified Mar–3 Sep 2027 schedule locked 1:1 to every RFP Sec. 7.1 milestone date." },
];

// Verbatim 4 Out-of-Scope Boundaries (RFP Sec. 2.2, p. 3)
export const OUT_OF_SCOPE_ITEMS = [
  "Content creation: all editorial text & media assets are provided by GESDA.",
  "Content extraction: GESDA supplies the full existing WordPress content database & files.",
  "Translation: the website launches in English only (i18n-ready architecture included for future expansion).",
  "Hosting & ongoing maintenance beyond the included 6-month window: strictly separately priced optional items.",
];

// Wilson 95% CI with small-sample suppression (n < 5)
export function wilsonCI(successes, n, minCell = 5) {
  const total = Number(n) || 0;
  const k = Number(successes) || 0;
  if (total < minCell) {
    return { suppressed: true, ratePct: null, lowPct: null, highPct: null, label: `MASKED (n < ${minCell})` };
  }
  const z = 1.959963984540054;
  const p = Math.max(0, Math.min(1, k / total));
  const z2 = z * z;
  const denom = 1 + z2 / total;
  const center = (p + z2 / (2 * total)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + z2 / (4 * total)) / total)) / denom;
  const ratePct = Number((p * 100).toFixed(1));
  const lowPct = Number((Math.max(0, center - margin) * 100).toFixed(1));
  const highPct = Number((Math.min(1, center + margin) * 100).toFixed(1));
  return {
    suppressed: false,
    ratePct,
    lowPct,
    highPct,
    label: `${ratePct}% (${lowPct}% - ${highPct}%)`,
  };
}

// OWASP CWE-1236 CRLF-safe CSV formula neutralisation
export function sanitizeCsvCell(val) {
  let str = String(val ?? "");
  str = str.replace(/(\r\n|\r|\n)+/g, " ");
  if (/^[\t\r\n ]*[=+\-@]/.test(str)) {
    str = "'" + str;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildSafeCsv(rows) {
  const headers = ["GESDA_Section", "Pages_n", "Clean_Schema", "Readiness_Pct", "Wilson_95_Low", "Wilson_95_High", "Audit_Guard", "Migration_Note"];
  const lines = [headers.map(sanitizeCsvCell).join(",")];
  for (const r of rows) {
    const ci = wilsonCI(r.ready, r.pages, 5);
    lines.push([
      r.section,
      r.pages,
      ci.suppressed ? "SUPPRESSED" : r.ready,
      ci.suppressed ? "SUPPRESSED" : ci.ratePct,
      ci.suppressed ? "SUPPRESSED" : ci.lowPct,
      ci.suppressed ? "SUPPRESSED" : ci.highPct,
      ci.suppressed ? "Suppressed (n < 5 small cohort)" : "Published (n >= 5)",
      r.note,
    ].map(sanitizeCsvCell).join(","));
  }
  return lines.join("\n");
}

// Swiss FADP (nFADP 2023) Contributor & Summit PII Scrubber
export function scrubSwissFadpPii(text) {
  let out = String(text ?? "");
  const counts = { ahv: 0, sciId: 0, email: 0, postcode: 0, phone: 0 };

  out = out.replace(/\b756\.\d{4}\.\d{4}\.\d{2}\b/g, () => { counts.ahv++; return "[REDACTED_CH_AHV]"; });
  out = out.replace(/\bGESDA-[A-Z]{2,5}-\d{3,6}\b/g, () => { counts.sciId++; return "[REDACTED_GESDA_ID]"; });
  out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, () => { counts.email++; return "[REDACTED_EMAIL]"; });
  out = out.replace(/\bCH-\d{4}\b/g, () => { counts.postcode++; return "[REDACTED_CH_POSTCODE]"; });
  out = out.replace(/(?:\+41\s?|0)(?:2[12467]|3[1-4]|4[134]|5[2568]|6[12]|7[5-9]|8[1]|91)(?:\s?\d{2,3}){2,3}\b/g, () => { counts.phone++; return "[REDACTED_CH_PHONE]"; });

  const total = counts.ahv + counts.sciId + counts.email + counts.postcode + counts.phone;
  return { redacted: out, counts, total };
}

// Migration & Source Vault Path-Traversal Guard (strictly inside GESDA-WebRebuild-2027/)
export function validateVaultPath(rawPath) {
  const input = String(rawPath ?? "").trim();
  if (!input) return { ok: false, reason: "Empty path rejected." };
  if (input.includes("\0") || /%00/i.test(input)) return { ok: false, reason: "Null-byte injection detected." };
  if (input.includes("\\") || /%5c/i.test(input)) return { ok: false, reason: "Backslash path separator blocked." };
  if (/^[a-zA-Z]:/.test(input) || input.startsWith("/")) return { ok: false, reason: "Absolute or drive-prefixed path blocked." };
  if (/(^|\/)\.\.(\/|$)/.test(input) || /%2e%2e/i.test(input)) return { ok: false, reason: "Parent-directory path traversal (..) blocked." };

  const normalized = input.replace(/\/+/g, "/");
  if (!normalized.startsWith("GESDA-WebRebuild-2027/")) {
    return { ok: false, reason: "Path must stay strictly confined inside GESDA-WebRebuild-2027/." };
  }
  if (!/^[A-Za-z0-9._/-]+$/.test(normalized)) {
    return { ok: false, reason: "Disallowed special characters in vault path." };
  }
  return { ok: true, normalized, reason: "Confined safely inside GESDA-WebRebuild-2027/." };
}

// Fixed 2027 Delivery DAG aligned 1:1 with RFP Sec. 7.1 (56.0 Principal Days @ CHF 700/d = CHF 39,200.00)
export const LAUNCH_MILESTONES = [
  { id: "T1", label: "Kick-Off, NDA/DPA, Full WP/Initiatives Audit & SEO Keywords", window: "Mar 2027", days: 6.0, deps: [] },
  { id: "T2", label: "Up to 3 Design Concepts, Mood Boards & Site Design Approval", window: "Apr 2027", days: 8.0, deps: ["T1"] },
  { id: "T3", label: "Documented Design System & Desktop/Mobile Component Library", window: "Apr–May 2027", days: 7.0, deps: ["T2"] },
  { id: "T4", label: "CMS Rebuild, Custom Post Types, Search, Map & Initiative Bridge", window: "May–Jun 2027", days: 14.0, deps: ["T3"] },
  { id: "T5", label: "Structured Content Migration (from GESDA DB) & SEO Redirects", window: "Jul 2027", days: 6.0, deps: ["T4"] },
  { id: "T6", label: "Cross-Browser/Mobile QA, WCAG AAA & Security Acceptance Testing", window: "Jul–Aug 2027", days: 5.0, deps: ["T5"] },
  { id: "T7", label: "Admin User Manual, Staff Training, Code Handover & Launch (3 Sep)", window: "Aug–3 Sep 2027", days: 4.0, deps: ["T6"] },
  { id: "T8", label: "Included 6-Month Post-Launch Support, QC & Defect Warranty", window: "Sep 2027–Mar 2028", days: 6.0, deps: ["T7"] },
];

export function validateLaunchDag(nodes) {
  if (!Array.isArray(nodes)) return { ok: false, reason: "Nodes must be an array." };
  if (nodes.length > MAX_DAG_NODES) {
    return { ok: false, reason: `Node bound exceeded (${nodes.length} > ${MAX_DAG_NODES}).` };
  }
  const FORBIDDEN = new Set(["__proto__", "constructor", "prototype"]);
  const map = Object.create(null);
  let totalDays = 0;

  for (const n of nodes) {
    const id = String(n?.id ?? "");
    if (!id || FORBIDDEN.has(id)) return { ok: false, reason: `Forbidden or invalid node id: ${id}` };
    if (Object.prototype.hasOwnProperty.call(map, id)) return { ok: false, reason: `Duplicate node id: ${id}` };
    const deps = Array.isArray(n.deps) ? n.deps.map(String) : [];
    for (const d of deps) {
      if (FORBIDDEN.has(d)) return { ok: false, reason: `Forbidden dependency key: ${d}` };
    }
    map[id] = { id, days: Number(n.days) || 0, deps };
    totalDays += map[id].days;
  }

  const state = Object.create(null);
  const order = [];
  for (const id of Object.keys(map)) {
    if (state[id] === 2) continue;
    const stack = [[id, 0]];
    while (stack.length) {
      const top = stack[stack.length - 1];
      const curr = top[0];
      if (top[1] === 0) {
        if (state[curr] === 1) return { ok: false, reason: `Cycle detected at ${curr}.` };
        if (state[curr] === 2) { stack.pop(); continue; }
        state[curr] = 1;
      }
      const deps = map[curr].deps;
      if (top[1] < deps.length) {
        const dep = deps[top[1]++];
        if (!Object.prototype.hasOwnProperty.call(map, dep)) {
          return { ok: false, reason: `Missing dependency ${dep} referenced by ${curr}.` };
        }
        if (state[dep] === 1) return { ok: false, reason: `Cycle detected: ${curr} -> ${dep}.` };
        if (state[dep] !== 2) stack.push([dep, 0]);
      } else {
        state[curr] = 2;
        order.push(curr);
        stack.pop();
      }
    }
  }
  return { ok: true, order, totalDays: Number(totalDays.toFixed(1)), nodeCount: nodes.length };
}

// Exact WCAG 2.1 AAA Contrast Audit (IEC 61966-2-1 threshold = 0.04045)
function linearize(c255) {
  const s = c255 / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
export function contrastRatio(fgHex, bgHex) {
  const lum = (hex) => {
    const [r, g, b] = hexToRgb(hex);
    return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
  };
  const l1 = lum(fgHex);
  const l2 = lum(bgHex);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export const CONTRAST_PAIRS = [
  { name: "Hero White on Geneva Violet", fg: "#FFFFFF", bg: "#4A0E78" },
  { name: "Hero Pill White on Deep Violet", fg: "#FFFFFF", bg: "#2E084C" },
  { name: "Primary Ink on Swiss Alabaster", fg: "#1A1424", bg: "#F8F7FC" },
  { name: "Primary Ink on Pure Card", fg: "#1A1424", bg: "#FFFFFF" },
  { name: "Muted Ink on Pure Card", fg: "#413454", bg: "#FFFFFF" },
  { name: "Muted Ink on Swiss Alabaster", fg: "#413454", bg: "#F8F7FC" },
  { name: "Geneva Violet Accent on Tint", fg: "#4A0E78", bg: "#EFEAF7" },
  { name: "Quantum Teal on Pure Card", fg: "#0D4F54", bg: "#FFFFFF" },
  { name: "Burnished Copper on Pure Card", fg: "#8A3508", bg: "#FFFFFF" },
  { name: "Primary Ink on Tint Notice", fg: "#1A1424", bg: "#EFEAF7" },
];

export function auditContrastPalette() {
  const results = CONTRAST_PAIRS.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, passAAA: ratio >= 7.0 };
  });
  const passed = results.filter((r) => r.passAAA).length;
  return { results, passed, total: results.length, allPass: passed === results.length };
}
