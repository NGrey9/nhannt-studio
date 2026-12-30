export const MAX_DAG_NODES = 2000;

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Verbatim 6 Irish Housing Pathways (DFI & IWA ITT p. 1)
export const HOUSING_PATHWAYS = [
  {
    id: "social",
    label: "Social Housing",
    articles: "Arts. 19, 28, 9",
    inquiry: "Local Authority / AHB waiting times, disability priority assessments & accessible stock supply.",
  },
  {
    id: "private",
    label: "Private Rental",
    articles: "Arts. 19, 28, 9",
    inquiry: "HAP top-ups, landlord refusal of adaptations, security of tenure & Part M visitability gaps.",
  },
  {
    id: "affordable",
    label: "Affordable Housing",
    articles: "Arts. 19, 28",
    inquiry: "Eligibility income thresholds vs. extra cost of disability & lack of Universal Design units.",
  },
  {
    id: "cost_rental",
    label: "Cost Rental",
    articles: "Arts. 19, 28, 9",
    inquiry: "Accessibility of newly built cost-rental schemes & suitability for PA/assistive equipment.",
  },
  {
    id: "ownership",
    label: "Home Ownership",
    articles: "Arts. 19, 28",
    inquiry: "Mortgage protection/income barriers & hidden retrofit costs on standard residential stock.",
  },
  {
    id: "adaptation",
    label: "Home Adaptation Systems",
    articles: "Arts. 9, 19",
    inquiry: "Housing Adaptation Grant means-testing, OT assessment delays, contractor shortfalls & spatial limits.",
  },
];

// Illustrative co-design planning barrier scores (0-100) across the 5 verbatim ITT disability spectra (ages 18-65)
export const SPECTRUM_PROFILES = {
  all: {
    name: "All 5 Disability Spectra (18-65)",
    note: "Illustrative co-design baseline combining physical/sensory, neurological, acquired, psychosocial & intellectual pathways ahead of fieldwork validation.",
    callout: "Core Rights Signal: Private rental insecurity (84/100 barrier index) and home-adaptation grant bottlenecks (79/100) compound the absence of a statutory Personal Assistance framework across Ireland.",
    scores: { social: 74, private: 84, affordable: 71, cost_rental: 66, ownership: 76, adaptation: 79 },
  },
  physical: {
    name: "Physical / Sensory Disabilities",
    note: "Focuses on Building Regulations Part M visitability limits vs. Universal Design wheelchair liveability, hoist/turning spatial needs & sensory wayfinding.",
    callout: "Part M Gap: Visitable Part M dwellings frequently omit ground-floor wet rooms, turning circles & step-free balconies required for UN CRPD Article 19 independent living.",
    scores: { social: 80, private: 91, affordable: 76, cost_rental: 70, ownership: 78, adaptation: 88 },
  },
  neurological: {
    name: "Neurological Conditions",
    note: "Captures progressive adaptation needs, temperature/acoustic environmental control, assistive technology readiness & integrated clinical/community support.",
    callout: "Progressive Need Friction: Static one-off retrofit approvals fail progressive neurological conditions where spatial and assistive-technology requirements evolve.",
    scores: { social: 75, private: 82, affordable: 70, cost_rental: 65, ownership: 74, adaptation: 84 },
  },
  acquired: {
    name: "Acquired Disabilities",
    note: "Highlights acute hospital-to-community discharge bottlenecks when standard homes cannot be adapted rapidly under existing grant timelines.",
    callout: "Hospital-Discharge Bottleneck: Delayed OT assessments and home adaptation funding force inappropriate institutional or transitional placements contrary to Article 19.",
    scores: { social: 78, private: 86, affordable: 72, cost_rental: 67, ownership: 73, adaptation: 90 },
  },
  psychosocial: {
    name: "Psychosocial Disabilities",
    note: "Examines security of tenure, sensory-safe neighbourhoods, coordinated community mental-health supports & non-discriminatory rental access.",
    callout: "Tenure Security & Support: Precarious private tenancies and fragmented health/housing coordination undermine recovery and Article 28 social protection.",
    scores: { social: 69, private: 83, affordable: 68, cost_rental: 62, ownership: 75, adaptation: 61 },
  },
  intellectual: {
    name: "Intellectual Disabilities",
    note: "Examines supported independent living transitions out of congregated or ageing-parent settings, Easy Read housing applications & Assisted Decision-Making.",
    callout: "De-Congregation & Choice: Accessible Easy Read navigation and statutory Personal Assistance are essential for real community choice under Article 19.",
    scores: { social: 76, private: 79, affordable: 73, cost_rental: 66, ownership: 81, adaptation: 72 },
  },
};

export const STRUCTURAL_GAPS = [
  {
    title: "Part M vs. Universal Design",
    body: "Irish Building Regs Part M guarantees visitability, not lifelong wheelchair liveability or Universal Design Homes (UDH).",
    tag: "UN CRPD Art. 9",
    tone: "",
  },
  {
    title: "No Statutory PA Framework",
    body: "ITT Objective 3 explicitly highlights the lack of a legislative framework for Personal Assistance (PA) services.",
    tag: "UN CRPD Art. 19",
    tone: "navy",
  },
  {
    title: "Retrofit, AT & Spatial Pinch",
    body: "Grant delays, means-testing, assistive-tech storage & uncoordinated health/social care stall community living.",
    tag: "ITT Objective 2",
    tone: "copper",
  },
  {
    title: "IHREC Monitoring Evidence",
    body: "Produces actionable rights-based evidence directly informing IHREC as Ireland's Independent Monitoring Mechanism.",
    tag: "UN CRPD Art. 28",
    tone: "slate",
  },
];

// Verbatim 4 Project Objectives (ITT Sec. 2.2, p. 3)
export const ITT_OBJECTIVES = [
  {
    id: "Obj. 1",
    title: "Policy, Part M & Universal Design",
    body: "Collate up-to-date Irish housing policy, building regulations, planning rules (incl. Part M) & Universal Design gaps via desk research.",
    priority: "Output: Mar 2027 Policy & Lit Review",
    tone: "",
  },
  {
    id: "Obj. 2",
    title: "Lived Access & Support Reality",
    body: "Capture disabled people's (18-65) experiences of adapted design, retrofits, assistive tech, integrated care & spatial needs.",
    priority: "Covers All 6 Housing Pathways",
    tone: "navy",
  },
  {
    id: "Obj. 3",
    title: "Co-Designed Participatory Evidence",
    body: "Work with the Lived Experience Co-Design Group to evidence rights barriers, incl. the lack of statutory Personal Assistance.",
    priority: "Guided by Steering & Co-Design Groups",
    tone: "copper",
  },
  {
    id: "Obj. 4",
    title: "UN CRPD Policy Recommendations",
    body: "Deliver actionable, rights-based recommendations strengthening UN CRPD Arts. 9, 19 & 28 implementation for national policy & IHREC.",
    priority: "Plain English + Easy Read (Sep 2027)",
    tone: "slate",
  },
];

// Verbatim Governance Architecture (ITT Diagram 1, p. 2)
export const GOVERNANCE_BODIES = [
  {
    title: "1. Project Partners (DFI & IWA)",
    body: "Research commissioners (106 federation orgs + 20,000 IWA members). Fund & manage co-design logistics, compensation, publication & Sep 2027 event outside the EUR 20k fee.",
    foot: "Direct Reporting & IP Owner",
    tone: "",
  },
  {
    title: "2. Expert Steering Group",
    body: "Provides strategic governance, policy oversight, statutory housing context & formal review at May 2027 progress and Jul/Aug 2027 draft checkpoints.",
    foot: "Strategic Oversight",
    tone: "navy",
  },
  {
    title: "3. Lived Experience Co-Design Group",
    body: "Disabled experts by experience shaping interview guides, interpreting lived-experience findings, prioritising recommendations & verifying Easy Read text.",
    foot: "Compensated Outside EUR 20k",
    tone: "copper",
  },
  {
    title: "4. Independent Researcher",
    body: "NhanNT Studio (Thanh Nhan Nguyen) executing desk review, ethical fieldwork, accessible plain-English reporting & Sep 2027 roundtable presentation with professional independence.",
    foot: "Lead Author (ITT Sec. 3)",
    tone: "slate",
  },
];

// Verbatim 6 Project Outputs (ITT Sec. 2.3, p. 3)
export const ITT_OUTPUTS = [
  { when: "January 2027", spec: "Project commencement, Inception Protocol, ethics plan & Co-Design Group induction." },
  { when: "March 2027", spec: "Initial Policy & Literature Review Report (Irish housing policy, Part M, Universal Design & UN CRPD gaps)." },
  { when: "May 2027", spec: "Mid-point Presentation of Progress to the Expert Steering Group (fieldwork & co-design synthesis)." },
  { when: "July / August 2027", spec: "Full Draft Report in accessible plain English for review, with Steering Group presentation." },
  { when: "September 2027", spec: "Final Report sign-off + co-verified plain-English text supporting DFI/IWA Easy Read Policy Brief." },
  { when: "September 2027", spec: "Invited National Stakeholder Research Roundtable presentation organised by IWA & DFI." },
];

export const ETHICS_PILLARS = [
  {
    title: "Accessible Informed Consent & Assisted Decision-Making",
    body: "Multi-format consent (Plain English, Easy Read, large print, screen-reader HTML, audio/ISL-supported options) aligned with Ireland's Assisted Decision-Making (Capacity) Act 2015 and participant right to withdraw.",
  },
  {
    title: "EU GDPR Article 9 Special-Category Safeguards",
    body: "Strict data minimisation, immediate PPSN/Eircode/phone redaction, automatic n < 5 small-cell suppression in tables, and zero third-party AI training on participant transcripts.",
  },
  {
    title: "Trauma-Informed, Flexible Participatory Fieldwork",
    body: "Choice of video, phone, asynchronous text, or supported interviews with rest breaks, identity-first/person-first language respect (ITT Footnote 1), and clear safeguarding signposting.",
  },
  {
    title: "Plain English & Easy Read Co-Verification",
    body: "Drafts reviewed directly with DFI, IWA & the Co-Design Group so the Easy Read policy brief preserves full analytical accuracy while remaining genuinely clear and accessible.",
  },
];

// Illustrative Participatory Sampling Table (5 verbatim spectra + 1 n < 5 GDPR small-cell proof)
export const COHORT_SAMPLE_SYNTHESIS = [
  { cohort: "Physical / Sensory Disabilities (18-65)", n: 18, barrierCount: 16, note: "=HYPERLINK(\"http://evil\",\"Part M gap\")" },
  { cohort: "Neurological Conditions (18-65)", n: 10, barrierCount: 8, note: "Retrofit delay\r\n+CMD|calc!A0 injected" },
  { cohort: "Acquired Disabilities (18-65)", n: 9, barrierCount: 8, note: "Hospital discharge adaptation wait" },
  { cohort: "Psychosocial Disabilities (18-65)", n: 11, barrierCount: 9, note: "Private rental tenure insecurity" },
  { cohort: "Intellectual Disabilities (Co-Supported)", n: 10, barrierCount: 8, note: "Easy Read & supported living access" },
  { cohort: "Rural Gaeltacht Adaptive Subgroup (Small Cell)", n: 4, barrierCount: 4, note: "Protected small subgroup" },
];

export function modelHousingScenario({ pathway, standard, income, cost, hasPa, hasAt }) {
  const safeIncome = Math.max(500, Number(income) || 1850);
  const safeCost = Math.max(0, Number(cost) || 1150);
  const burdenPct = Number(((safeCost / safeIncome) * 100).toFixed(1));

  const standardScore = standard === "udh_plus" ? 38 : standard === "udh" ? 28 : 10;
  const pathwayBonus = pathway === "social" ? 12 : pathway === "cost_rental" ? 10 : pathway === "affordable" ? 8 : pathway === "ownership" ? 9 : pathway === "adaptation" ? 7 : 3;
  const paScore = hasPa ? 24 : 0;
  const atScore = hasAt ? 14 : 0;
  const affordScore = burdenPct <= 30 ? 12 : burdenPct <= 45 ? 6 : 0;

  const crpdScore = Math.min(100, standardScore + pathwayBonus + paScore + atScore + affordScore);
  const affordabilityStatus = burdenPct <= 30 ? "Affordable (<=30%)" : burdenPct <= 45 ? "Strained (31-45%)" : "Severe Burden (>45%)";
  const alignmentBand = crpdScore >= 75 ? "UN CRPD Aligned" : crpdScore >= 50 ? "Partial Rights Realisation" : "High Rights Deficit";

  const guidance = crpdScore >= 75
    ? "RIGHTS-REALISING BENCHMARK: Universal Design liveability, statutory Personal Assistance & manageable cost burden align with UN CRPD Arts. 9, 19 & 28."
    : !hasPa
      ? "CRITICAL ARTICLE 19 GAP: Absence of a legislative Personal Assistance (PA) framework blocks independent living even where physical housing is secured — priority IHREC recommendation."
      : standard === "partm"
        ? "ARTICLE 9 PART M LIMIT: Part M visitability falls short of wheelchair-liveable Universal Design; combine UDH standards with faster Housing Adaptation Grants."
        : "ARTICLE 28 COST PRESSURE: Extra disability-related living and housing costs push household burden above sustainable thresholds; target targeted affordability & HAP reform.";

  return {
    burdenPct,
    crpdScore,
    affordabilityStatus,
    alignmentBand,
    guidance,
  };
}

// Wilson 95% CI with EU GDPR Art. 9 small-cell suppression (n < 5)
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
  const headers = ["Cohort", "Sample_n", "Barrier_Count", "Rate_Pct", "Wilson_95_Low", "Wilson_95_High", "GDPR_Art9_Guard", "Fieldwork_Note"];
  const lines = [headers.map(sanitizeCsvCell).join(",")];
  for (const r of rows) {
    const ci = wilsonCI(r.barrierCount, r.n, 5);
    lines.push([
      r.cohort,
      r.n,
      ci.suppressed ? "SUPPRESSED" : r.barrierCount,
      ci.suppressed ? "SUPPRESSED" : ci.ratePct,
      ci.suppressed ? "SUPPRESSED" : ci.lowPct,
      ci.suppressed ? "SUPPRESSED" : ci.highPct,
      ci.suppressed ? "Suppressed (n < 5 EU GDPR Art. 9)" : "Published (n >= 5)",
      r.note,
    ].map(sanitizeCsvCell).join(","));
  }
  return lines.join("\n");
}

// EU GDPR Art. 9 Irish Disability Research PII Scrubber
export function scrubIrishPii(text) {
  let out = String(text ?? "");
  const counts = { ppsn: 0, email: 0, eircode: 0, phone: 0, caseId: 0 };

  out = out.replace(/\b\d{7}[A-Z]{1,2}\b/g, () => { counts.ppsn++; return "[REDACTED_PPSN]"; });
  out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, () => { counts.email++; return "[REDACTED_EMAIL]"; });
  out = out.replace(/\b(?:LA|HSE|AHB)-[A-Z]{2,5}-\d{3,7}\b/gi, () => { counts.caseId++; return "[REDACTED_CASE_ID]"; });
  out = out.replace(/\b[AC-FHKNPRTV-Y]\d{2}\s?[0-9AC-FHKNPRTV-Y]{4}\b/gi, () => { counts.eircode++; return "[REDACTED_EIRCODE]"; });
  out = out.replace(/(?:\+353|00353|0)\s?(?:8[3-9]|1|[2-79]\d)\s?\d{3}\s?\d{3,4}\b/g, () => { counts.phone++; return "[REDACTED_IE_PHONE]"; });

  const total = counts.ppsn + counts.email + counts.eircode + counts.phone + counts.caseId;
  return { redacted: out, counts, total };
}

// Research Vault Path-Traversal Guard (strictly inside DFI-IWA-HousingResearch/)
export function validateVaultPath(rawPath) {
  const input = String(rawPath ?? "").trim();
  if (!input) return { ok: false, reason: "Empty path rejected." };
  if (input.includes("\0") || /%00/i.test(input)) return { ok: false, reason: "Null-byte injection detected." };
  if (input.includes("\\") || /%5c/i.test(input)) return { ok: false, reason: "Backslash path separator blocked." };
  if (/^[a-zA-Z]:/.test(input) || input.startsWith("/")) return { ok: false, reason: "Absolute or drive-prefixed path blocked." };
  if (/(^|\/)\.\.(\/|$)/.test(input) || /%2e%2e/i.test(input)) return { ok: false, reason: "Parent-directory path traversal (..) blocked." };

  const normalized = input.replace(/\/+/g, "/");
  if (!normalized.startsWith("DFI-IWA-HousingResearch/")) {
    return { ok: false, reason: "Path must stay strictly confined inside DFI-IWA-HousingResearch/." };
  }
  if (!/^[A-Za-z0-9._/-]+$/.test(normalized)) {
    return { ok: false, reason: "Disallowed special characters in vault path." };
  }
  return { ok: true, normalized, reason: "Confined safely inside DFI-IWA-HousingResearch/." };
}

// 9-Month Research Milestone DAG (30.0 Principal Days @ EUR 540/d = EUR 16,200.00)
export const RESEARCH_MILESTONES = [
  { id: "T1", label: "Inception, Ethics Protocol & Co-Design Induction", window: "Jan 2027", days: 3.0, deps: [] },
  { id: "T2", label: "Objective 1: Policy, Part M & Universal Design Review", window: "Feb-Mar 2027", days: 5.0, deps: ["T1"] },
  { id: "T3", label: "Co-Design Workshop: Accessible Instruments & Sampling", window: "Mar 2027", days: 2.5, deps: ["T1", "T2"] },
  { id: "T4", label: "Objectives 2 & 3: Participatory Fieldwork (5 Spectra)", window: "Apr-Jun 2027", days: 8.0, deps: ["T3"] },
  { id: "T5", label: "Steering Group Mid-Point Progress Presentation", window: "May 2027", days: 1.5, deps: ["T2", "T3"] },
  { id: "T6", label: "Co-Design Interpretation & Rights Coding Synthesis", window: "Jun-Jul 2027", days: 4.0, deps: ["T4", "T5"] },
  { id: "T7", label: "Draft Plain-English Report & Steering Review", window: "Jul-Aug 2027", days: 3.5, deps: ["T6"] },
  { id: "T8", label: "Final Report, Easy Read Text & Roundtable Event", window: "Sep 2027", days: 2.5, deps: ["T7"] },
];

export function validateResearchDag(nodes) {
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

  const state = Object.create(null); // 0=unvisited, 1=visiting, 2=visited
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
  { name: "Hero White on Deep Emerald", fg: "#FFFFFF", bg: "#0C4A3E" },
  { name: "Hero Pill White on Dark Emerald", fg: "#FFFFFF", bg: "#08332B" },
  { name: "Primary Ink on Warm Canvas", fg: "#111F1C", bg: "#FAF9F5" },
  { name: "Primary Ink on Pure Card", fg: "#111F1C", bg: "#FFFFFF" },
  { name: "Muted Ink on Pure Card", fg: "#2B423D", bg: "#FFFFFF" },
  { name: "Muted Ink on Warm Canvas", fg: "#2B423D", bg: "#FAF9F5" },
  { name: "Emerald Accent on Tint", fg: "#0C4A3E", bg: "#EFECE3" },
  { name: "Civic Navy on Pure Card", fg: "#14365D", bg: "#FFFFFF" },
  { name: "Copper Warning on Pure Card", fg: "#8C310C", bg: "#FFFFFF" },
  { name: "Primary Ink on Tint Notice", fg: "#111F1C", bg: "#EFECE3" },
];

export function auditContrastPalette() {
  const results = CONTRAST_PAIRS.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, passAAA: ratio >= 7.0 };
  });
  const passed = results.filter((r) => r.passAAA).length;
  return { results, passed, total: results.length, allPass: passed === results.length };
}
