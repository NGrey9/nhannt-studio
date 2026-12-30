export const MAX_DAG_NODES = 2000;
export const STUDY_FIXED_GBP = 28800; // 40.0 Principal Days @ £720/d (vs. £35,000 +VAT indicative order)

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Verbatim Coexistence & Policy Evaluation Axes (ITT p. 2)
export const COEXISTENCE_METRICS = [
  { id: "efficiency", label: "Spectrum Efficiency", refScore: 62, question: "Increases UK bits/Hz utilisation across underused bands & time windows?" },
  { id: "interference", label: "Interference Protection", refScore: 90, question: "Prevents harmful interference between terrestrial mobile, Wi-Fi & satellite D2D?" },
  { id: "certainty", label: "Investment Certainty", refScore: 86, question: "Preserves predictable operator capex incentives & clear licence rights?" },
  { id: "ux_handoff", label: "Seamless Consumer UX", refScore: 64, question: "Enables invisible multi-network handoffs without session drops?" },
  { id: "geo_flex", label: "Geo / Space Granularity", refScore: 55, question: "Unlocks localised rural, campus, indoor & orbital-beam sharing cleanly?" },
  { id: "gov_readiness", label: "UK Governance Readiness", refScore: 70, question: "Fits Ofcom/DSIT authorisation, enforcement & operator dispute resolution?" },
];

// Illustrative UK Hybrid Connectivity Scenarios (ITT pp. 1-2)
export const HYBRID_SCENARIOS = {
  d2d_mobile: {
    name: "Terrestrial Mobile + Satellite D2D (Rural/Seamless)",
    caption: "Models UK rural & maritime seamless fallback between terrestrial MNO bands and direct-to-device (D2D) LEO constellations across geography/space & cross-border licence boundaries.",
    callout: "Key UK Tension: D2D unlocks near-100% geographic coverage for consumers (UX 88/100), but demands tight power-flux density (PFD) limits & adjacent-channel coordination near coastal/national borders.",
    scores: { efficiency: 84, interference: 78, certainty: 80, ux_handoff: 88, geo_flex: 92, gov_readiness: 76 },
  },
  mobile_wifi: {
    name: "Urban Converged 5G Mobile + Wi-Fi 6E/7",
    caption: "Tests upper 6 GHz and dense indoor/outdoor offload where consumers traverse licensed 5G and unlicensed/shared Wi-Fi seamlessly under hybrid steering.",
    callout: "Key UK Tension: High urban spectral efficiency (89/100) and consumer throughput require clear cross-technology sensing & listen-before-talk rules to balance MNO capex against Wi-Fi ecosystem innovation.",
    scores: { efficiency: 89, interference: 82, certainty: 79, ux_handoff: 91, geo_flex: 84, gov_readiness: 81 },
  },
  neutral_private: {
    name: "Enterprise Private 5G + Neutral-Host Indoor",
    caption: "Evaluates UK Shared Access Licence (3.8–4.2 GHz / 1800 MHz / 2300 MHz) deployments across ports, hospitals, venues & campuses combining private slicing with MNO neutral-host coverage.",
    callout: "UK Proven Strength: Localised geographic & indoor-building separation delivers high interference protection (91/100) and strong spectrum reuse without eroding macro-MNO investment certainty.",
    scores: { efficiency: 86, interference: 91, certainty: 85, ux_handoff: 86, geo_flex: 94, gov_readiness: 88 },
  },
  shared_incumbent: {
    name: "Dynamic Shared Access + Exclusive Incumbent",
    caption: "Examines dynamic time/frequency sharing over fixed links, satellite earth stations or underused exclusive holdings using next-gen automated coordination.",
    callout: "Policy Frontier: Highest long-term efficiency lift (90/100), but requires deterministic incumbent eviction/protection guarantees & legally clear licence conditions before operators commit capital.",
    scores: { efficiency: 90, interference: 84, certainty: 74, ux_handoff: 82, geo_flex: 89, gov_readiness: 73 },
  },
};

// Verbatim 4 Coexistence Spectrum Dimensions (ITT p. 2)
export const SPECTRUM_DIMENSIONS = [
  { title: "1. Frequency Dimension", body: "Dynamic channel partitioning, adjacent-band emission masks & carrier aggregation across licensed/shared tiers.", tag: "ITT p. 2", tone: "" },
  { title: "2. Geography & Space", body: "Localised indoor neutral-host zones, rural D2D satellite beam footprints & orbital elevation separation.", tag: "ITT p. 2", tone: "teal" },
  { title: "3. Time Dimension", body: "Sub-second opportunistic duty cycles, scheduled incumbent release & dynamic traffic-responsive lending.", tag: "ITT p. 2", tone: "copper" },
  { title: "4. Licence Conditions", body: "Use-it-or-share-it obligations, priority-tier QoS guarantees, PFD ceilings & automated enforcement triggers.", tag: "ITT p. 2", tone: "slate" },
];

// Verbatim 4 Priority Scope Areas (ITT pp. 1-2)
export const SCOPE_AREAS = [
  { id: "Area 1", title: "Hybrid Networks & UX", body: "How end users experience seamless multi-network connectivity across mobile, Wi-Fi, fixed, private, neutral-host & D2D satellite.", foot: "Deliverable 1", tone: "" },
  { id: "Area 2", title: "Sharing & Coexistence", body: "Conflicts between shared & exclusive licensing; policy balance across efficiency, interference protection & investment certainty.", foot: "Deliverable 2", tone: "teal" },
  { id: "Area 3", title: "Next-Gen Sharing Tech", body: "Horizon scan of cross-technology sensing, AI-enabled coordination & automated databases (Now vs. Later; beyond CBRS/AFC).", foot: "Deliverable 3", tone: "copper" },
  { id: "Area 4", title: "Market & Governance", body: "Competition, operator investment, business models, customer relationships & evolving UK regulatory/industry governance.", foot: "Deliverable 4", tone: "slate" },
];

// Horizon-Scanning Now vs. Later Technology Cards (ITT p. 2 verbatim rule: define first, distinguish Now vs Later, skip CBRS/AFC rehash)
export const HORIZON_TECH_CARDS = [
  {
    title: "Cross-Technology Sensing",
    definition: "Real-time RF energy, preamble & waveform detection enabling heterogeneous radios (e.g., 5G NR-U, Wi-Fi 7, private links) to detect co-channel occupancy without a shared control plane.",
    now: "Proven today in single-band LBT/energy detect & local radar-sensing (DFS) — still vulnerable to hidden-node false negatives.",
    later: "Horizon: Cooperative multi-node wideband RF sensing + ML signal classification for zero-coordination multi-RAT sharing.",
    foot: "Maturity: TRL 5–6 -> UK Sandbox Priority",
    tone: "",
  },
  {
    title: "AI-Enabled Dynamic Coordination",
    definition: "Machine-learning interference prediction, traffic-demand forecasting & autonomous power/beam control coordinating spectrum access across terrestrial and non-terrestrial nodes.",
    now: "Proven today in closed single-operator RAN optimisation (O-RAN RIC / load balancing) — not yet trusted for cross-operator legal enforcement.",
    later: "Horizon: Verifiable, bounded-risk multi-operator AI coordinators with deterministic safety fallbacks & auditable Ofcom compliance logs.",
    foot: "Maturity: TRL 4–6 -> Governance & Audit Gate",
    tone: "teal",
  },
  {
    title: "Next-Gen Automated Databases",
    definition: "Real-time, federated spectrum-state registries moving beyond static first-generation geo-location lookups (without rehashing CBRS/AFC basics) toward continuous telemetry-fed allocation.",
    now: "Proven today in semi-static Shared Access coordination & satellite ephemeris catalogues with manual/batch updates.",
    later: "Horizon: Event-driven, millisecond-refresh federated databases integrating live satellite beam steering, neutral-host leases & automated SLA enforcement.",
    foot: "Maturity: TRL 7–8 -> Near-Term UK Scale",
    tone: "copper",
  },
];

// Expected Deliverables & Governance Cadence (ITT pp. 2-3)
export const STUDY_DELIVERABLES = [
  { id: "CP1", spec: "Month 1 Checkpoint & Interim Scoping Note: Agreed priority weighting, 4D taxonomy & stakeholder list with UK SPF drafting group." },
  { id: "D1", spec: "Hybrid Connectivity Ecosystem Synthesis: End-user journeys & use cases across mobile, Wi-Fi, fixed, private, neutral-host & D2D satellite." },
  { id: "D2", spec: "Future Options for Spectrum Access, Sharing & 4D Coexistence: Policy weight assessment (efficiency, interference protection, investment certainty)." },
  { id: "D3", spec: "Next-Gen Sharing Tech Horizon Scan: Definitions, Now-vs-Later maturity & UK experimentation roadmap (sensing, AI coordination, automated DBs)." },
  { id: "D4", spec: "Market & Governance Implications: Competition, operator business models, investment & industry-government governance evolution." },
  { id: "MPR", spec: "Mid-Point Peer Review (Month 3): Draft final report circulated to UK SPF drafting group for structured challenge & technical refinement." },
  { id: "FIN", spec: "Final Report + Press Release & Dissemination Support (Month 4): Publication-ready study + joint UK SPF secretariat press release." },
];

// Verbatim Evaluation Criteria (ITT p. 3)
export const EVALUATION_CRITERIA = [
  { criterion: "Understanding the Requirements", weight: "20%", proof: "Verbatim 4D coexistence frame, hybrid UX, Now-vs-Later split & zero CBRS/AFC rehash." },
  { criterion: "Relevant Experiences", weight: "20%", proof: "77 live quantitative policy & engineering systems (incl. IAA actuarial, GESDA, RT4D, AHDB)." },
  { criterion: "Methodology and Approach", weight: "20%", proof: "Reproducible 4D modelling, transparent Ofcom/ITU/CEPT synthesis & structured UK SPF engagement." },
  { criterion: "Resources Allocated (CVs)", weight: "20%", proof: "100% direct Principal delivery (40.0d Thanh Nhan Nguyen; zero junior handoff; daily GMT overlap)." },
  { criterion: "Project Management", weight: "10%", proof: "DAG-verified 4-month plan with monthly checkpoints, Month 1 scoping note & Month 3 peer review." },
  { criterion: "Price", weight: "10%", proof: "£28,800.00 firm fixed excl. VAT (17.7% below £35k order; £34,560 even w/ 20% RC VAT)." },
];

// Verbatim Contractual & Technical Rules (ITT pp. 2-4)
export const MANDATORY_RULES = [
  "Strict <= 5-Page Technical Response Limit (ITT p. 4): Pages 1–4 technical response + Page 5 firm commercial quote (5 pages total).",
  "Contractual Conditions Acceptance (ITT p. 4): Accepts techUK / UK SPF Terms & Conditions; explicitly withdraws any standard supplier conditions of sale.",
  "Non-Repetition Rule (ITT p. 2): Does NOT re-explain established CBRS or AFC frameworks; focuses strictly on UK next-gen gaps.",
  "Virtual / Hybrid Drafting Group Cadence (ITT p. 3): Full availability for monthly UK SPF drafting-group updates & joint press-release dissemination.",
];

// Illustrative UK Stakeholder Consultation Matrix (with n < 5 commercial-sensitivity masking + CWE-1236 payloads)
export const STAKEHOLDER_EVIDENCE_SAMPLE = [
  { cohort: "UK Mobile Network Operators (MNOs)", consulted: 8, supportive: 5, note: "=SUM(B2:B6) formula test" },
  { cohort: "Wi-Fi, Fixed Wireless & Unlicensed Ecosystem", consulted: 14, supportive: 12, note: "6 GHz coexistence\r\n+CMD|calc!A0 injected" },
  { cohort: "Neutral-Host & Private 5G Enterprise Integrators", consulted: 12, supportive: 11, note: "Strong demand for 3.8–4.2 GHz automation" },
  { cohort: "Satellite & Direct-to-Device (D2D) Operators", consulted: 9, supportive: 8, note: "Needs harmonised UK PFD & cross-border rules" },
  { cohort: "Equipment Vendors & Spectrum Database Innovators", consulted: 11, supportive: 10, note: "Ready for Ofcom AI/sensing trials" },
  { cohort: "Niche Incumbent Scientific / Passive Users (Small n)", consulted: 4, supportive: 2, note: "Small stakeholder cell masked" },
];

export function evaluateSpectrumPolicy({ enabler, regime, guardMhz, latencyMs, includeD2d, sandboxActive }) {
  const baseEff = { cross_sensing: 84, ai_coord: 89, auto_db: 82, d2d_coord: 85 }[enabler] ?? 84;
  const baseProt = { cross_sensing: 74, ai_coord: 78, auto_db: 88, d2d_coord: 76 }[enabler] ?? 78;
  const baseCert = { exclusive_heavy: 88, balanced_hybrid: 84, dynamic_first: 72 }[regime] ?? 82;

  const g = Math.max(0, Math.min(25, Number(guardMhz) || 0));
  const lat = Math.max(20, Math.min(1000, Number(latencyMs) || 250));

  const effScore = Math.min(98, Math.max(40, Math.round(baseEff - g * 0.6 + (regime === "dynamic_first" ? 5 : regime === "exclusive_heavy" ? -6 : 2) + (lat <= 250 ? 3 : -4))));
  const interferenceMarginDb = Number((6.0 + g * 0.55 - (includeD2d ? 2.1 : 0) + (baseProt - 75) * 0.25).toFixed(1));
  const certaintyScore = Math.min(97, Math.max(45, Math.round(baseCert + (sandboxActive ? 5 : -4) + (g >= 8 ? 3 : -5) - (includeD2d && g < 6 ? 6 : 0))));
  const trlLabel = { cross_sensing: "TRL 5–6 (Horizon)", ai_coord: "TRL 4–6 (Horizon)", auto_db: "TRL 7–8 (Proven+)", d2d_coord: "TRL 6–7 (Emerging)" }[enabler] ?? "TRL 6";

  const verdict = interferenceMarginDb < 8.0
    ? "INTERFERENCE RISK ALERT: Margin (" + interferenceMarginDb + " dB) is too tight for D2D/adjacent-channel coexistence — widen guardband or require automated database fallback."
    : !sandboxActive
      ? "SANDBOX RECOMMENDED: Without Ofcom/DSIT experimentation conditions, operator investment certainty (" + certaintyScore + "/100) lags technical sharing potential."
      : "BALANCED UK POLICY PATH: Delivers strong spectral efficiency (" + effScore + "/100), safe interference margin (" + interferenceMarginDb + " dB) & high operator certainty (" + certaintyScore + "/100) under UK experimentation governance.";

  return {
    effScore,
    interferenceMarginDb,
    certaintyScore,
    trlLabel,
    verdict,
  };
}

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
  const headers = ["Stakeholder_Cohort", "Consulted_n", "Pro_Dynamic_Share", "Support_Pct", "Wilson_95_Low", "Wilson_95_High", "Disclosure_Guard", "Evidence_Note"];
  const lines = [headers.map(sanitizeCsvCell).join(",")];
  for (const r of rows) {
    const ci = wilsonCI(r.supportive, r.consulted, 5);
    lines.push([
      r.cohort,
      r.consulted,
      ci.suppressed ? "SUPPRESSED" : r.supportive,
      ci.suppressed ? "SUPPRESSED" : ci.ratePct,
      ci.suppressed ? "SUPPRESSED" : ci.lowPct,
      ci.suppressed ? "SUPPRESSED" : ci.highPct,
      ci.suppressed ? "Suppressed (n < 5 confidentiality)" : "Published (n >= 5)",
      r.note,
    ].map(sanitizeCsvCell).join(","));
  }
  return lines.join("\n");
}

// UK Operator, Ofcom Licence & Transmitter Coordinate PII Scrubber
export function scrubOperatorPii(text) {
  let out = String(text ?? "");
  const counts = { licenceId: 0, coords: 0, email: 0, postcode: 0, phone: 0 };

  out = out.replace(/\bOFCOM-[A-Z]{2,5}-\d{3,6}\b/g, () => { counts.licenceId++; return "[REDACTED_OFCOM_LICENCE]"; });
  out = out.replace(/\b-?\d{1,2}\.\d{3,6}\s*,\s*-?\d{1,3}\.\d{3,6}\b/g, () => { counts.coords++; return "[REDACTED_SITE_COORDS]"; });
  out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, () => { counts.email++; return "[REDACTED_EMAIL]"; });
  out = out.replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}\b/gi, () => { counts.postcode++; return "[REDACTED_UK_POSTCODE]"; });
  out = out.replace(/(?:\+44\s?|0)(?:7\d{3}|1\d{2,4}|2\d{1,3})\s?\d{3,4}\s?\d{3,4}\b/g, () => { counts.phone++; return "[REDACTED_UK_PHONE]"; });

  const total = counts.licenceId + counts.coords + counts.email + counts.postcode + counts.phone;
  return { redacted: out, counts, total };
}

// Study Evidence Vault Path-Traversal Guard (strictly inside UKSPF-SpectrumStudy-2027/)
export function validateVaultPath(rawPath) {
  const input = String(rawPath ?? "").trim();
  if (!input) return { ok: false, reason: "Empty path rejected." };
  if (input.includes("\0") || /%00/i.test(input)) return { ok: false, reason: "Null-byte injection detected." };
  if (input.includes("\\") || /%5c/i.test(input)) return { ok: false, reason: "Backslash path separator blocked." };
  if (/^[a-zA-Z]:/.test(input) || input.startsWith("/")) return { ok: false, reason: "Absolute or drive-prefixed path blocked." };
  if (/(^|\/)\.\.(\/|$)/.test(input) || /%2e%2e/i.test(input)) return { ok: false, reason: "Parent-directory path traversal (..) blocked." };

  const normalized = input.replace(/\/+/g, "/");
  if (!normalized.startsWith("UKSPF-SpectrumStudy-2027/")) {
    return { ok: false, reason: "Path must stay strictly confined inside UKSPF-SpectrumStudy-2027/." };
  }
  if (!/^[A-Za-z0-9._/-]+$/.test(normalized)) {
    return { ok: false, reason: "Disallowed special characters in vault path." };
  }
  return { ok: true, normalized, reason: "Confined safely inside UKSPF-SpectrumStudy-2027/." };
}

// 4-Month Study Milestone DAG (40.0 Principal Days @ £720/d = £28,800.00 excl. VAT)
export const STUDY_MILESTONES = [
  { id: "T1", label: "Kick-Off, UK SPF Drafting-Group Scoping & Interim Scoping Note (CP1)", window: "Month 1 (Feb)", days: 5.0, deps: [] },
  { id: "T2", label: "Area 1: Hybrid Networks & Consumer Experience Evidence Mapping (D1)", window: "Month 1–2", days: 6.0, deps: ["T1"] },
  { id: "T3", label: "Area 2: Sharing Modalities, 4D Coexistence & Policy Weight Analysis (D2)", window: "Month 2", days: 7.0, deps: ["T1"] },
  { id: "T4", label: "Area 3: Next-Gen Sensing, AI Coordination & Automated DB Horizon Scan (D3)", window: "Month 2–3", days: 6.0, deps: ["T3"] },
  { id: "T5", label: "Area 4: Market Competition, Operator Models & UK Governance Appraisal (D4)", window: "Month 3", days: 5.0, deps: ["T2", "T3"] },
  { id: "T6", label: "Draft Final Report & Month 3 Mid-Point Peer Review With UK SPF (MPR)", window: "Month 3 (Apr)", days: 4.0, deps: ["T4", "T5"] },
  { id: "T7", label: "Peer-Review Integration, Regulatory QA & Final Study Report (FIN)", window: "Month 4 (May)", days: 5.0, deps: ["T6"] },
  { id: "T8", label: "Joint UK SPF Secretariat Press Release & Public Dissemination Pack", window: "Month 4 (May)", days: 2.0, deps: ["T7"] },
];

export function validateStudyDag(nodes) {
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
  { name: "Hero White on Telecom Navy", fg: "#FFFFFF", bg: "#0B2545" },
  { name: "Hero Pill White on Deep Navy", fg: "#FFFFFF", bg: "#07182E" },
  { name: "Primary Ink on Signal Paper", fg: "#0E1A2B", bg: "#F4F7FA" },
  { name: "Primary Ink on Pure Card", fg: "#0E1A2B", bg: "#FFFFFF" },
  { name: "Muted Ink on Pure Card", fg: "#33465E", bg: "#FFFFFF" },
  { name: "Muted Ink on Signal Paper", fg: "#33465E", bg: "#F4F7FA" },
  { name: "Telecom Navy Accent on Tint", fg: "#0B2545", bg: "#E6EEF6" },
  { name: "Spectrum Teal on Pure Card", fg: "#0B525B", bg: "#FFFFFF" },
  { name: "Signal Copper on Pure Card", fg: "#8C3508", bg: "#FFFFFF" },
  { name: "Primary Ink on Tint Notice", fg: "#0E1A2B", bg: "#E6EEF6" },
];

export function auditContrastPalette() {
  const results = CONTRAST_PAIRS.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, passAAA: ratio >= 7.0 };
  });
  const passed = results.filter((r) => r.passAAA).length;
  return { results, passed, total: results.length, allPass: passed === results.length };
}
