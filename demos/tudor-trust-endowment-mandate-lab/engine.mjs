export const MAX_DAG_NODES = 2000;
export const ENDOWMENT_GBP_M = 210;
export const PUBLIC_EQUITY_GBP_M = 147; // ~70% of £210m (Appendix 1 verbatim)

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Verbatim 6 Working Investment Requirements (Tudor Trust ITT p. 7)
export const WORKING_REQUIREMENTS = [
  {
    id: "perf",
    label: "20-Yr Net Performance",
    question: "Does net risk-adjusted return sustain 20-year resourcing needs vs. appropriate benchmarks?",
  },
  {
    id: "diversification",
    label: "Genuine Diversification",
    question: "Reduces concentration & style overlap against existing ~20% Tribe/Columbia fixed income & illiquids?",
  },
  {
    id: "exclusions",
    label: "Arms & Fossil Exclusions",
    question: "Enforces firm arms & fossil-fuel exclusions cleanly without pooled-fund dilution?",
  },
  {
    id: "stewardship",
    label: "Stewardship & Escalation",
    question: "Demonstrates real voting, corporate engagement & time-bound escalation (not tick-box ESG)?",
  },
  {
    id: "accountability",
    label: "Manager Accountability",
    question: "Gives Tudor real mandate leverage, transparent disclosure & clear exit/replacement triggers?",
  },
  {
    id: "racial_justice",
    label: "Racial Justice Tier 1-2",
    question: "Meets credible minimum expectations on racialised/gendered outcome disclosure (Appendix 2)?",
  },
];

// Illustrative comparative fit profiles (0-100) across 4 candidate mandate architectures
export const MANDATE_STRUCTURES = {
  baseline: {
    name: "Current Baseline (~70% Single Core / Sarasin)",
    note: "Illustrative baseline anchored in Appendix 1 (~£147m single global equity manager). Tested cleanly at Phase 1 against fees, style drift, benchmark attribution & stewardship.",
    callout: "Diagnostic Starting Point: Separate manager execution issues from mandate-design and style concentration before deciding whether to retain, restructure, or replace.",
    scores: { perf: 72, diversification: 64, exclusions: 86, stewardship: 76, accountability: 70, racial_justice: 66 },
  },
  single_seg: {
    name: "Re-Tendered Single Core Global (Segregated / Bespoke)",
    note: "Uses Tudor's ~£147m scale to negotiate bespoke arms/fossil exclusions, custom voting/escalation KPIs, and clean Investment Committee governance.",
    callout: "Scale Advantage: At ~£147m, a segregated or bespoke global mandate unlocks firm exclusions & direct voting accountability without doubling trustee monitoring burden.",
    scores: { perf: 82, diversification: 78, exclusions: 95, stewardship: 88, accountability: 92, racial_justice: 82 },
  },
  core_em: {
    name: "Core Global + Specialist Emerging Markets Split",
    note: "Separates ~12-18% Emerging Markets into a dedicated specialist mandate; must clear Scope 4's strict bar that expected benefit justifies added fees & governance.",
    callout: "Scope 4 Hurdle: Splitting Emerging Markets improves regional depth & diversification (88/100) only if specialist fees (~75-95 bps) & committee oversight are strictly justified.",
    scores: { perf: 84, diversification: 88, exclusions: 88, stewardship: 84, accountability: 82, racial_justice: 85 },
  },
  sys_steward: {
    name: "Systematic Low-Fee Core + High-Stewardship Active",
    note: "Pairs a low-cost custom-screened systematic core (~20-25 bps) with a concentrated stewardship-led active satellite for maximum accountability & fee discipline.",
    callout: "Fee & Stewardship Blend: Compresses blended fees sharply while concentrating active risk budget where stewardship, voting escalation & racial-justice disclosure truly bite.",
    scores: { perf: 85, diversification: 86, exclusions: 93, stewardship: 90, accountability: 89, racial_justice: 84 },
  },
};

export const PORTFOLIO_CONTEXT_CARDS = [
  {
    title: "~£210m / 20-Yr Horizon",
    body: "Shifting from finite spend-down to a 20-year resourcing horizon changes liquidity, return & stewardship needs.",
    tag: "ITT pp. 2 & 5",
    tone: "",
  },
  {
    title: "~70% Public Equities",
    body: "Principally managed by Sarasin (~£147m) — immediate core focus of performance, fee & mandate testing.",
    tag: "Appendix 1 p. 18",
    tone: "teal",
  },
  {
    title: "~20% FI & ~10% Other",
    body: "Tribe Impact Capital & Columbia Threadneedle (~20%), plus illiquids & cash (~10%) informing Phase 2 note.",
    tag: "Appendix 1 p. 18",
    tone: "copper",
  },
  {
    title: "3-Tier Racial Justice Lens",
    body: "Integrates exploratory work with Enith Williams (Reparative Finance Lab) into practical diligence criteria.",
    tag: "Appendix 2 p. 20",
    tone: "slate",
  },
];

// Verbatim 5 Scope of Work Streams (ITT pp. 9-11)
export const SCOPE_STREAMS = [
  {
    id: "Scope 1",
    title: "Review Current Mandate",
    body: "Benchmark net performance, fees, style/exposures, diversification, restrictions & stewardship of the ~70% Sarasin mandate.",
    foot: "Deliverable D2",
    tone: "",
  },
  {
    id: "Scope 2",
    title: "Refine Search Spec",
    body: "Translate Tudor's 6 working requirements & Appendix 2 expectations into a practical, focused manager-search specification.",
    foot: "Deliverable D3",
    tone: "teal",
  },
  {
    id: "Scope 3",
    title: "Broad Open Search",
    body: "Open universe beyond conventional RI house lists: active, passive/systematic, stewardship-led, return-led, pooled & bespoke.",
    foot: "Deliverables D4-D6",
    tone: "copper",
  },
  {
    id: "Scope 4",
    title: "Mandate & EM Split",
    body: "Test single core vs. core-plus-specialist & separate Emerging Markets — requiring net benefit to justify fees & governance.",
    foot: "Deliverables D6 & D9",
    tone: "slate",
  },
  {
    id: "Scope 5",
    title: "Wider Portfolio Note",
    body: "Proportionate Phase 2 context on 20-year liquidity, fixed income resilience, growth/defensive balance, private & community capital.",
    foot: "Deliverable D8",
    tone: "",
  },
];

// Verbatim Appendix 2 Three-Tier Racial Justice Framework (ITT p. 20)
export const RACIAL_JUSTICE_TIERS = [
  {
    title: "Tier 1: Credible Minimum Expectations",
    body: "Baseline manager hurdle tested in this search: transparent firm/portfolio disclosure, firm arms/fossil exclusions & demonstrated willingness to engage with racialised and gendered outcomes.",
    foot: "Core Diligence Gate (D3-D6)",
    tone: "",
  },
  {
    title: "Tier 2: Progressive Stewardship & Accountability",
    body: "Evaluates active proxy voting, corporate escalation timelines, accountability to affected communities & explicit criteria for when engagement must give way to replacing a mandate.",
    foot: "Differentiator Across Shortlist",
    tone: "teal",
  },
  {
    title: "Tier 3: Longer-Term Repair & Power Redistribution",
    body: "Longer-horizon questions of repair, community governance & power redistribution — tested honestly for where listed-equity markets are constrained and carried into Phase 2 wider-endowment work.",
    foot: "Phase 2 Roadmap Note (D8)",
    tone: "copper",
  },
];

// Verbatim 9 Deliverables (ITT p. 12)
export const ITT_DELIVERABLES = [
  { id: "D1", spec: "Kick-off meeting with Tudor's Senior Leadership Team & Investment Committee defining strategic questions." },
  { id: "D2", spec: "Concise assessment of the existing ~70% public-equity mandate (performance, fees, style, stewardship)." },
  { id: "D3", spec: "Agreed, practical manager-search specification grounded in the 6 working requirements & Appendix 2." },
  { id: "D4", spec: "Open-universe market review & longlist (explaining universe construction & zero house-list bias)." },
  { id: "D5", spec: "Manageable, high-conviction shortlist selected with staff & trustees for deeper due diligence." },
  { id: "D6", spec: "Comparative due diligence (performance, risk, fees, portfolio characteristics, exclusions, stewardship, accountability, flexibility)." },
  { id: "D7", spec: "Plain-English trustee learning sessions at key milestones + support for shortlisted manager meetings." },
  { id: "D8", spec: "Concise Phase 2 note identifying wider-endowment areas beyond public equities (liquidity, FI, private/community)." },
  { id: "D9", spec: "Final recommendation setting out strongest options, trade-offs, preferred mandate structure & Phase 2 priorities (end May 2027)." },
];

// Verbatim 8 Scope Boundaries (ITT p. 13)
export const SCOPE_BOUNDARIES = [
  "Not a full strategic asset-allocation (SAA) review.",
  "Not development of Tudor's wider 20-year endowment or resourcing strategy.",
  "Not a standalone fixed-income manager search.",
  "Not a private-markets manager search.",
  "Not development of a new racial-justice investment framework (engages Appendix 2 directly).",
  "Not transition management or implementation (unless separately agreed).",
  "Not ongoing investment consultancy beyond end May 2027.",
  "Not OCIO or fiduciary-management services (all investment decisions remain with Tudor's Board & IC).",
];

// Illustrative Open-Universe Manager Voting / Stewardship Diligence Matrix (with n < 5 suppression test)
export const MANAGER_DILIGENCE_SAMPLE = [
  { manager: "Archetype A — Active Global Stewardship (Segregated)", votes: 28, escalations: 23, note: "=SUM(B2:B6) formula check" },
  { manager: "Archetype B — Systematic Custom-Screened Core", votes: 32, escalations: 25, note: "Proxy voting note\r\n+CMD|calc!A0 injected" },
  { manager: "Archetype C — Concentrated Return-Led Global Equity", votes: 22, escalations: 13, note: "Strong alpha; weaker escalation log" },
  { manager: "Archetype D — Specialist Emerging Markets Sleeve", votes: 18, escalations: 12, note: "Higher fee (82 bps); check Scope 4 bar" },
  { manager: "Archetype E — Pooled Sustainable Multi-Client Fund", votes: 25, escalations: 16, note: "Limited bespoke exclusion flexibility" },
  { manager: "Archetype F — Boutique Emerging Manager (Small Sample)", votes: 4, escalations: 3, note: "Small proxy history masked" },
];

export function modelMandateEconomics({ wrapper, drawdownPct, feeBps, alphaBps, strictExclusions, separateEm }) {
  const safeFee = Math.max(5, Number(feeBps) || 48);
  const safeAlpha = Number(alphaBps) || 0;
  const emFeeAdd = separateEm ? 12 : 0;
  const govDragBps = (wrapper === "core_em" || separateEm ? 10 : wrapper === "core_sat" ? 6 : 2);
  const effectiveFeeBps = safeFee + emFeeAdd;

  const annualFeeK = Math.round((PUBLIC_EQUITY_GBP_M * 1000) * (effectiveFeeBps / 10000));
  // Illustrative 20-year cumulative fee drag on £147m assuming 5.5% gross nominal growth vs 5.5%-fee
  const grossRate = 0.055;
  const netRate = grossRate - effectiveFeeBps / 10000;
  const fvGross = PUBLIC_EQUITY_GBP_M * Math.pow(1 + grossRate, 20);
  const fvNet = PUBLIC_EQUITY_GBP_M * Math.pow(1 + netRate, 20);
  const feeDrag20YrM = Number((fvGross - fvNet).toFixed(1));

  const netValueBps = safeAlpha - effectiveFeeBps - govDragBps;
  const annualDrawdownM = Number((ENDOWMENT_GBP_M * (Number(drawdownPct) / 100)).toFixed(2));

  const exclusionControl = strictExclusions && (wrapper === "single_seg" || wrapper === "core_sat")
    ? "Direct Segregated Control"
    : strictExclusions
      ? "Screen-Dependent (Verify)"
      : "Unconstrained (Fails Brief)";

  const verdict = !strictExclusions
    ? "FAILS FIRM RESTRICTIONS: Arms and fossil-fuel exclusions are mandatory working requirements (ITT pp. 7 & 18)."
    : separateEm && netValueBps < 0
      ? "SCOPE 4 CAUTION: Separate Emerging Markets sleeve fails to clear extra fee (+12 bps) & governance overhead — favour single global core unless specialist alpha/diversification clears hurdle."
      : netValueBps >= 0
        ? "CLEARS FEE & GOVERNANCE HURDLE: Expected diversification/return lift covers blended fees & trustee oversight across Tudor's 20-year resourcing horizon."
        : "FEE-DRAG WATCH: Review fee tiering or systematic-core blending to protect 20-year real resourcing capacity (£" + annualDrawdownM + "m/yr drawdown).";

  return {
    effectiveFeeBps,
    annualFeeK,
    feeDrag20YrM,
    netValueBps,
    exclusionControl,
    annualDrawdownM,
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
  const headers = ["Manager_Archetype", "Key_Votes_n", "Escalations", "Rate_Pct", "Wilson_95_Low", "Wilson_95_High", "Disclosure_Guard", "Diligence_Note"];
  const lines = [headers.map(sanitizeCsvCell).join(",")];
  for (const r of rows) {
    const ci = wilsonCI(r.escalations, r.votes, 5);
    lines.push([
      r.manager,
      r.votes,
      ci.suppressed ? "SUPPRESSED" : r.escalations,
      ci.suppressed ? "SUPPRESSED" : ci.ratePct,
      ci.suppressed ? "SUPPRESSED" : ci.lowPct,
      ci.suppressed ? "SUPPRESSED" : ci.highPct,
      ci.suppressed ? "Suppressed (n < 5 small sample)" : "Published (n >= 5)",
      r.note,
    ].map(sanitizeCsvCell).join(","));
  }
  return lines.join("\n");
}

// Confidential Mandate & UK Trustee PII Scrubber
export function scrubMandatePii(text) {
  let out = String(text ?? "");
  const counts = { accountId: 0, lei: 0, email: 0, postcode: 0, phone: 0 };

  out = out.replace(/\bTT-[A-Z]{2,4}-\d{3,6}\b/g, () => { counts.accountId++; return "[REDACTED_MANDATE_ID]"; });
  out = out.replace(/\bLEI-[A-Z0-9]{16,20}\b/g, () => { counts.lei++; return "[REDACTED_LEI]"; });
  out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, () => { counts.email++; return "[REDACTED_EMAIL]"; });
  out = out.replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}\b/gi, () => { counts.postcode++; return "[REDACTED_UK_POSTCODE]"; });
  out = out.replace(/(?:\+44\s?|0)(?:7\d{3}|1\d{2,4}|2\d{1,3})\s?\d{3,4}\s?\d{3,4}\b/g, () => { counts.phone++; return "[REDACTED_UK_PHONE]"; });

  const total = counts.accountId + counts.lei + counts.email + counts.postcode + counts.phone;
  return { redacted: out, counts, total };
}

// Diligence Vault Path-Traversal Guard (strictly inside TudorTrust-EquityReview/)
export function validateVaultPath(rawPath) {
  const input = String(rawPath ?? "").trim();
  if (!input) return { ok: false, reason: "Empty path rejected." };
  if (input.includes("\0") || /%00/i.test(input)) return { ok: false, reason: "Null-byte injection detected." };
  if (input.includes("\\") || /%5c/i.test(input)) return { ok: false, reason: "Backslash path separator blocked." };
  if (/^[a-zA-Z]:/.test(input) || input.startsWith("/")) return { ok: false, reason: "Absolute or drive-prefixed path blocked." };
  if (/(^|\/)\.\.(\/|$)/.test(input) || /%2e%2e/i.test(input)) return { ok: false, reason: "Parent-directory path traversal (..) blocked." };

  const normalized = input.replace(/\/+/g, "/");
  if (!normalized.startsWith("TudorTrust-EquityReview/")) {
    return { ok: false, reason: "Path must stay strictly confined inside TudorTrust-EquityReview/." };
  }
  if (!/^[A-Za-z0-9._/-]+$/.test(normalized)) {
    return { ok: false, reason: "Disallowed special characters in vault path." };
  }
  return { ok: true, normalized, reason: "Confined safely inside TudorTrust-EquityReview/." };
}

// 16-Week Commission Milestone DAG (40.0 Principal Days @ £800/d = £32,000.00)
export const COMMISSION_MILESTONES = [
  { id: "T1", label: "SLT & IC Kick-Off + Strategic Framing (D1)", window: "Wk 1 (15 Feb)", days: 3.0, deps: [] },
  { id: "T2", label: "Current ~70% Sarasin Equity Mandate Review (D2)", window: "Wks 2-4", days: 6.0, deps: ["T1"] },
  { id: "T3", label: "Agreed Search Specification & App. 2 Mapping (D3)", window: "Wks 4-5", days: 4.0, deps: ["T2"] },
  { id: "T4", label: "Open-Universe Market Review & Longlist (D4)", window: "Wks 6-8", days: 7.0, deps: ["T3"] },
  { id: "T5", label: "Shortlist Selection & Working Session (D5, D7)", window: "Wks 9-10", days: 4.0, deps: ["T4"] },
  { id: "T6", label: "Comparative DD, EM Split & Manager Meetings (D6, D7)", window: "Wks 10-13", days: 8.0, deps: ["T5"] },
  { id: "T7", label: "Wider Portfolio Context Phase 2 Note (D8)", window: "Wks 13-14", days: 4.0, deps: ["T2", "T6"] },
  { id: "T8", label: "Final IC Recommendation & Learning Handover (D9)", window: "Wks 15-16 (May)", days: 4.0, deps: ["T6", "T7"] },
];

export function validateCommissionDag(nodes) {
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
  { name: "Hero White on Tudor Plum", fg: "#FFFFFF", bg: "#4B0E3F" },
  { name: "Hero Pill White on Deep Plum", fg: "#FFFFFF", bg: "#33082A" },
  { name: "Primary Ink on Warm Ivory", fg: "#1C131A", bg: "#FAF7F4" },
  { name: "Primary Ink on Pure Card", fg: "#1C131A", bg: "#FFFFFF" },
  { name: "Muted Ink on Pure Card", fg: "#42313E", bg: "#FFFFFF" },
  { name: "Muted Ink on Warm Ivory", fg: "#42313E", bg: "#FAF7F4" },
  { name: "Tudor Plum Accent on Tint", fg: "#4B0E3F", bg: "#F1EAE4" },
  { name: "Forest Teal on Pure Card", fg: "#134E4A", bg: "#FFFFFF" },
  { name: "Copper Accent on Pure Card", fg: "#8C2D0B", bg: "#FFFFFF" },
  { name: "Primary Ink on Tint Notice", fg: "#1C131A", bg: "#F1EAE4" },
];

export function auditContrastPalette() {
  const results = CONTRAST_PAIRS.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, passAAA: ratio >= 7.0 };
  });
  const passed = results.filter((r) => r.passAAA).length;
  return { results, passed, total: results.length, allPass: passed === results.length };
}
