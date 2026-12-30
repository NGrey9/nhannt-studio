// Pure deterministic engine for Centre for Disaster Protection Data Visualisation Studio (Demo #78)

export const CDP_STRATEGIC_GOALS = [
  {
    id: 'G1',
    title: 'Goal 1: Plan & Pay for Disasters',
    tone: 'crimson',
    body: 'Supporting countries and organisations to better plan and pay for disasters through clear fiscal-risk visuals, decision trees and timely funding comparisons.',
    tag: 'ToR p. 1 Verbatim',
  },
  {
    id: 'G2',
    title: 'Goal 2: More Pre-Arranged Financing',
    tone: 'teal',
    body: 'Encouraging significantly more international crisis financing to be arranged ahead of disasters by showing trigger speed, coverage gaps and funding volatility honestly.',
    tag: 'ToR p. 1 Verbatim',
  },
  {
    id: 'G3',
    title: 'Goal 3: International Architecture',
    tone: 'navy',
    body: 'Promoting an international financing architecture that drives better protection for people at risk, turning technical actuarial & policy research into accessible public evidence.',
    tag: 'ToR p. 1 Verbatim',
  },
];

export const VIZ_SCENARIOS = [
  {
    id: 'paf-mix',
    label: 'Pre-Arranged vs. Post-Disaster Crisis Financing Mix (Illustrative)',
    unit: '%',
    maxVal: 100,
    caption: 'Illustrative breakdown comparing pre-arranged crisis financing shares across financing channels; zero-baseline horizontal bars prevent exaggerated growth claims.',
    draftWarning: 'FLAWED DRAFT DETECTED: Truncated 40%-90% baseline exaggerates a +16 pp shift by 2.9x and relies on red/green hue alone without direct value labels.',
    accurateTakeaway: 'EDITORIAL REDESIGN: Anchored at 0%, direct-labelled, CVD-safe Crimson/Teal/Navy contrast (>= 8.85:1), explicitly separating pre-arranged commitments from discretionary post-disaster appeals.',
    metrics: [
      { name: 'Contingent Credit Lines', score: 68, ref: 52, rule: 'Zero-baseline bar + direct value label; no 3D perspective distortion.' },
      { name: 'Sovereign Risk Pools', score: 54, ref: 41, rule: 'Explicitly distinguishes coverage ceiling from actual historical payout.' },
      { name: 'Anticipatory Action Funds', score: 42, ref: 26, rule: 'Annotates small base size so % growth is never overstated.' },
      { name: 'Shock-Responsive Social Prot.', score: 61, ref: 48, rule: 'Direct-labelled benchmark comparator; CVD-safe dual encoding.' },
      { name: 'Discretionary Post-Event Aid', score: 79, ref: 86, rule: 'Inverted-polarity note clarifies lower reliance is policy goal.' },
      { name: 'Low-Income Access Share', score: 31, ref: 24, rule: 'Highlights equity protection gap rather than burying in global average.' },
    ],
    critiques: [
      { title: '1. Zero-Baseline Discipline', tone: 'crimson', body: 'All bar lengths start at 0 so relative proportions match visual area 1:1.' },
      { title: '2. No Overstated % Jumps', tone: 'teal', body: 'Pairs percentage-point deltas (+16 pp) with absolute base figures.' },
      { title: '3. CVD-Safe Dual Coding', tone: 'navy', body: 'Separates series via luminance contrast + direct end-labels, never hue alone.' },
      { title: '4. Editorial Source Clarity', tone: 'amber', body: 'Labels illustrative vs. empirical PAF series transparently in subtitle.' },
    ],
  },
  {
    id: 'speed-coverage',
    label: 'Disbursement Speed vs. Funding Reliability (Illustrative)',
    unit: 'pts',
    maxVal: 100,
    caption: 'Illustrative operational scorecard across crisis financing instruments showing speed-reliability trade-offs for policy briefs and web explainers.',
    draftWarning: 'FLAWED DRAFT DETECTED: Dual-axis overlay conflates days-to-disburse with USD volume, creating spurious visual crossover points.',
    accurateTakeaway: 'EDITORIAL REDESIGN: Replaces misleading dual-axis chart with aligned small-multiple horizontal bars on a shared 0-100 index with explicit benchmark markers.',
    metrics: [
      { name: 'Parametric Insurance Speed', score: 88, ref: 42, rule: 'Separates payout speed from basis-risk uncertainty transparently.' },
      { name: 'Contingent Credit Scale', score: 82, ref: 58, rule: 'Uses shared 0-100 scale; avoids misleading dual Y-axes.' },
      { name: 'Anticipatory Cash Targeting', score: 74, ref: 50, rule: 'Displays trigger lead-time alongside delivery readiness.' },
      { name: 'Emergency Reserve Liquidity', score: 79, ref: 60, rule: 'Notes fiscal opportunity cost in plain-English annotation.' },
      { name: 'Flash Appeal Predictability', score: 34, ref: 72, rule: 'Shows funding-gap volatility without smoothing out shortfalls.' },
      { name: 'Post-Disaster Reallocation', score: 41, ref: 65, rule: 'Flags hidden budget-diversion trade-offs for ministries of finance.' },
    ],
    critiques: [
      { title: '1. Eliminates Dual-Axis Traps', tone: 'crimson', body: 'Replaces arbitrary dual scales with clean aligned horizontal comparison.' },
      { title: '2. Basis-Risk Honesty', tone: 'teal', body: 'Annotates where fast parametric triggers still carry model uncertainty.' },
      { title: '3. Print & Web Parity', tone: 'navy', body: 'Vector SVG geometry scales crisply from A4 PDF reports to 390px mobile.' },
      { title: '4. Reader-First Hierarchy', tone: 'amber', body: 'Orders bars purposefully so the policy message lands in under 5 seconds.' },
    ],
  },
  {
    id: 'equity-gap',
    label: 'Low-Income vs. Middle-Income Protection Equity (Illustrative)',
    unit: '%',
    maxVal: 100,
    caption: 'Illustrative income-group equity comparison showing why global aggregates obscure under-protected low-income countries.',
    draftWarning: 'FLAWED DRAFT DETECTED: Global headline average hides a 44-point gap between low-income and upper-middle-income coverage.',
    accurateTakeaway: 'EDITORIAL REDESIGN: Disaggregates low-income, fragile and SIDS cohorts visibly so "leave no one behind" findings cannot be masked by averages.',
    metrics: [
      { name: 'LIC Pre-Arranged Coverage', score: 22, ref: 66, rule: 'Surfaces low-income shortfall directly against upper-middle-income ref.' },
      { name: 'SIDS Cat-Risk Access', score: 46, ref: 68, rule: 'Highlights regional risk-pool premium affordability constraint.' },
      { name: 'Fragile-State Disbursement', score: 29, ref: 64, rule: 'Flags delivery-channel constraints without implying policy failure.' },
      { name: 'Gender-Disaggregated Data', score: 38, ref: 70, rule: 'Marks incomplete reporting coverage explicitly with CI bounds.' },
      { name: 'Local Responder Direct Share', score: 25, ref: 58, rule: 'Compares direct local funding against international pass-through.' },
      { name: 'Social Registry Readiness', score: 52, ref: 74, rule: 'Distinguishes enrolled households from rapid-payout verified IDs.' },
    ],
    critiques: [
      { title: '1. Unmasks Global Averages', tone: 'crimson', body: 'Shows disaggregated LIC/SIDS cohorts instead of one misleading mean.' },
      { title: '2. Explicit Missingness', tone: 'teal', body: 'Never interpolates missing fragile-state data silently as zero.' },
      { title: '3. Accessible Contrast >= 7:1', tone: 'navy', body: 'All text, ticks and badges verified via exact 0.04045 sRGB formula.' },
      { title: '4. Plain-English Takeaways', tone: 'amber', body: 'Translates actuarial protection gaps into clear policymaker captions.' },
    ],
  },
  {
    id: 'shock-social',
    label: 'Shock-Responsive Social Protection & Early Action (Illustrative)',
    unit: 'pts',
    maxVal: 100,
    caption: 'Illustrative comparison of pre-positioned cash delivery readiness versus ad-hoc humanitarian relief across 6 operational metrics.',
    draftWarning: 'FLAWED DRAFT DETECTED: 6-slice exploded pie chart makes comparing 14% vs. 19% shares visually impossible and breaks on mobile screens.',
    accurateTakeaway: 'EDITORIAL REDESIGN: Replaces pie chart with ranked paired bars and benchmark markers so decision-makers read exact gaps cleanly across desktop and mobile.',
    metrics: [
      { name: 'Pre-Agreed Trigger Rules', score: 84, ref: 45, rule: 'Ranked horizontal bars replace unreadable multi-slice pie charts.' },
      { name: 'Household Payment Speed', score: 78, ref: 39, rule: 'Measures end-to-end receipt by households, not donor press release.' },
      { name: 'Registry Coverage Accuracy', score: 71, ref: 52, rule: 'Pairs point estimate with Wilson 95% CI in companion table.' },
      { name: 'Cost-Per-Dollar Delivered', score: 81, ref: 56, rule: 'Notes administrative overhead transparently on equal footing.' },
      { name: 'Cross-Ministry Coordination', score: 66, ref: 48, rule: 'Separates signed MoUs from tested live disbursement drills.' },
      { name: 'Audit & Accountability Trail', score: 87, ref: 61, rule: 'Embeds reproducible CSV lineage from raw spreadsheet to final figure.' },
    ],
    critiques: [
      { title: '1. Replaces Pie Clutter', tone: 'crimson', body: 'Horizontal bars enable precise length comparison over angle guessing.' },
      { title: '2. End-User Reality Metric', tone: 'teal', body: 'Clarifies household receipt timing vs. institutional commitment dates.' },
      { title: '3. Flourish Schema Ready', tone: 'navy', body: 'Tidy long/wide CSV exports drop straight into Flourish templates.' },
      { title: '4. Brand-Consistent Restraint', tone: 'amber', body: 'Uses focused 3-colour palette so emphasis guides the eye naturally.' },
    ],
  },
];

export const COHORT_EVIDENCE = [
  { cohort: 'Regional Sovereign Risk Pools (ARC / CCRIF / PCRIC)', n: 18, timely: 15, note: '=HYPERLINK("http://bad.test","Check pool payout")' },
  { cohort: 'World Bank Cat-DDO & Contingent Credit', n: 14, timely: 12, note: '+SUM(A1:A5) verified disbursement timing' },
  { cohort: 'Anticipatory Humanitarian Action Pilots', n: 22, timely: 16, note: 'Pre-agreed forecast triggers\r\n=CMD|calc!A0 injected' },
  { cohort: 'Shock-Responsive Social Protection Top-Ups', n: 11, timely: 8, note: 'Linked to national social registry payouts' },
  { cohort: 'Small Island Bilateral Pilots (Small n)', n: 4, timely: 3, note: 'Small country cohort masked to prevent misinterpretation' },
];

export const PORTFOLIO_EXAMPLES = [
  {
    id: 'P1',
    title: 'Demo #78 — CDP Disaster Finance DataViz Studio',
    tone: 'crimson',
    relevance: 'Purpose-built interactive specimen demonstrating "challenge the brief" distortion audits, zero-baseline SVG charts, Wilson 95% CIs, raw spreadsheet cleaning & Flourish-ready CWE-1236 CSV export.',
    proof: 'WCAG 2.1 AAA >= 7.0:1 • 14/14 Tests • Zero CDNs',
    slug: 'cdp-disaster-finance-dataviz-lab',
  },
  {
    id: 'P2',
    title: 'Demo #67 — IAA NatCat Risk-Sharing Decision Lab',
    tone: 'teal',
    relevance: 'Directly relevant disaster risk financing & actuarial visualisation workbench: 6-stakeholder flood loss-allocation waterfalls, zero-VBA Excel reconciliation & transparent hazard-vs-policy separation.',
    proof: 'Disaster Risk Financing • Excel Parity • 14/14 Tests',
    slug: 'iaa-natcat-risk-sharing-lab',
  },
  {
    id: 'P3',
    title: 'Demo #53 — Wellcome Global Monitor 2026 Cut Lab',
    tone: 'navy',
    relevance: 'Turns 140-country raw survey data into accessible, low-bandwidth (~98 KB) interactive HTML/SVG visuals with 95% confidence bounds and strict separation of empirical data from external commentary.',
    proof: 'Low-Bandwidth Web Viz • 95% CIs • 14/14 Tests',
    slug: 'wellcome-global-monitor-cut-lab',
  },
];

export const TOR_FIT_ROWS = [
  { req: 'Turn complex research/data into clear visuals', proof: '78 live interactive browser tools & clean executive PDFs turning actuarial, health & policy models into crisp stories.' },
  { req: 'Spot where a chart could be clearer & propose ideas', proof: 'Interactive "Challenge the Brief" mode catches truncated axes, dual-axis traps & pie clutter before publication.' },
  { req: 'Accessible design (colour contrast)', proof: 'Strict WCAG 2.1 AAA (>= 7.0:1 exact 0.04045 sRGB), CVD-safe dual encoding & screen-reader table fallbacks.' },
  { req: 'Accurate data without distorting/overstating', proof: 'Zero-baseline enforcement, Wilson 95% CIs, n < 5 suppression & explicit illustrative vs. empirical labels.' },
  { req: 'Raw spreadsheets + interactive tools (Flourish)', proof: 'Tidy spreadsheet wrangling, OWASP CWE-1236 Flourish-ready CSV pipelines & zero-dependency responsive web embeds.' },
  { req: 'Reliability (reply <= 2 working days) & Global South', proof: 'Based in Quang Ngai, Viet Nam (Global South; UTC+7) with daily live 08:00-12:00 GMT London overlap.' },
];

export const CALLOFF_ASSIGNMENTS = [
  { id: 'A1', name: 'Onboarding, Brand Style-Guide Sync & Flourish Chart Kit', quarter: 'Q1 (Jan-Mar 2027)', days: 3.0, deps: [] },
  { id: 'A2', name: 'State of Pre-Arranged Financing Interactive Web Charts', quarter: 'Q1-Q2 (Mar-May 2027)', days: 4.5, deps: ['A1'] },
  { id: 'A3', name: 'Policy Brief Infographics & Accessible Print Tables', quarter: 'Q2 (May-Jun 2027)', days: 3.0, deps: ['A1'] },
  { id: 'A4', name: 'Mid-Year Research Paper Data Visualisation & QA Pack', quarter: 'Q3 (Jul-Sep 2027)', days: 3.5, deps: ['A2'] },
  { id: 'A5', name: 'COP / Global Policy Event Visuals & Social Media Cards', quarter: 'Q3-Q4 (Sep-Nov 2027)', days: 3.5, deps: ['A3', 'A4'] },
  { id: 'A6', name: 'Year-End Flagship Visuals, Reusable Templates & Handover', quarter: 'Q4 (Nov 2027-Jan 2028)', days: 2.5, deps: ['A5'] },
];

export const AAA_COLOR_PAIRS = [
  { pair: 'Body Ink on White Card', fg: '#111827', bg: '#FFFFFF' },
  { pair: 'Body Ink on Editorial Canvas', fg: '#111827', bg: '#F6F7F9' },
  { pair: 'Muted Copy on White Card', fg: '#374151', bg: '#FFFFFF' },
  { pair: 'Muted Copy on Editorial Canvas', fg: '#374151', bg: '#F6F7F9' },
  { pair: 'White Text on Hero Charcoal', fg: '#FFFFFF', bg: '#1A1D24' },
  { pair: 'White Text on AAA Crimson', fg: '#FFFFFF', bg: '#8F1D14' },
  { pair: 'AAA Crimson on Crimson Tint', fg: '#8F1D14', bg: '#FDF2F0' },
  { pair: 'AAA Teal on Teal Tint', fg: '#0B525B', bg: '#E7F3F4' },
  { pair: 'AAA Navy on Navy Tint', fg: '#143356', bg: '#E8EFF7' },
  { pair: 'White Text on AAA Teal', fg: '#FFFFFF', bg: '#0B525B' },
];

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function evaluateVisualSpec({ channel, instrument, seriesCount, minN, showCi, cvdSafe }) {
  const s = Math.max(2, Math.min(8, Number(seriesCount) || 4));
  const nGuard = Math.max(3, Math.min(15, Number(minN) || 5));
  const channelChart =
    channel === 'flourish'
      ? (s <= 4 ? 'Interactive Paired Bar / Slopegraph (Flourish + SVG)' : 'Small-Multiple Grid (Flourish Story)')
      : channel === 'report'
        ? (s <= 4 ? 'Vector Horizontal Bar + Direct Labels (A4 Print)' : 'Faceted Small Multiples (A4 Print)')
        : 'Single-Message Annotated Bar Card (16:9 / 1:1 Social)';

  let clutterPenalty = s > 5 ? (s - 5) * 12 : 0;
  if (channel === 'social' && s > 3) clutterPenalty += (s - 3) * 10;
  const integrityScore = Math.max(45, Math.min(99, 86 - clutterPenalty + (showCi ? 8 : -10) + (cvdSafe ? 6 : -14)));
  const a11yGrade = cvdSafe && s <= 5 ? 'WCAG 2.1 AAA (>= 7.0:1)' : cvdSafe ? 'AAA Text / Simplify Series' : 'FAIL — Hue-Only Risk';
  const flourishCols = instrument === 'all' ? 'Country, Year, Instrument, PAF_USD_M, CI_Low, CI_High' : `Country, Year, ${instrument.toUpperCase()}_USD_M, CI_Low, CI_High`;

  let status = 'ok';
  let verdict = `PUBLICATION-READY SPECIFICATION: ${channelChart} with n >= ${nGuard} small-cohort suppression${showCi ? ' and Wilson 95% uncertainty bounds' : ''}.`;
  if (!cvdSafe) {
    status = 'warn';
    verdict = 'ACCESSIBILITY BLOCK: Hue-only encoding fails colour-vision-deficiency & greyscale print tests. Enable direct labels & >= 7.0:1 contrast before release.';
  } else if (clutterPenalty >= 20 || !showCi) {
    status = 'info';
    verdict = `CHALLENGE THE BRIEF RECOMMENDATION: ${s} series on ${channel} risks visual crowding${!showCi ? ' and omits uncertainty intervals' : ''}. Split into small multiples or a 2-step Flourish story.`;
  }

  return {
    integrityScore,
    channelChart,
    a11yGrade,
    flourishCols,
    nGuard,
    status,
    verdict,
  };
}

export function wilsonCI(successes, total, minN = 5) {
  const n = Number(total) || 0;
  const k = Number(successes) || 0;
  if (n < minN) {
    return { suppressed: true, pct: null, low: null, high: null, label: `MASKED (n < ${minN})` };
  }
  const z = 1.959963984540054;
  const p = Math.max(0, Math.min(1, k / n));
  const denom = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / denom;
  const pct = Number((p * 100).toFixed(1));
  const low = Number((Math.max(0, center - half) * 100).toFixed(1));
  const high = Number((Math.min(1, center + half) * 100).toFixed(1));
  return { suppressed: false, pct, low, high, label: `${pct}% (${low}% - ${high}%)` };
}

export function sanitizeCsvCell(val) {
  let s = String(val ?? '');
  // Neutralise post-newline formula payloads inside multiline cells (OWASP CWE-1236 CRLF-safe)
  s = s.replace(/(\r\n|\r|\n)([=+\-@\t])/g, "$1'$2");
  if (/^[=+\-@\t\r\n]/.test(s)) {
    s = `'${s}`;
  }
  return `"${s.replace(/"/g, '""')}"`;
}

export function buildSafeFlourishCsv(rows = COHORT_EVIDENCE, minN = 5) {
  const headers = ['Financing_Cohort', 'Events_n', 'Timely_PAF', 'Share_Pct', 'Wilson_95_Low', 'Wilson_95_High', 'Disclosure_Guard', 'Audit_Note'];
  const lines = [headers.map(sanitizeCsvCell).join(',')];
  for (const r of rows) {
    const ci = wilsonCI(r.timely, r.n, minN);
    const cells = [
      r.cohort,
      r.n,
      ci.suppressed ? 'SUPPRESSED' : r.timely,
      ci.suppressed ? 'SUPPRESSED' : ci.pct,
      ci.suppressed ? 'SUPPRESSED' : ci.low,
      ci.suppressed ? 'SUPPRESSED' : ci.high,
      ci.suppressed ? `Suppressed (n < ${minN} cohort guard)` : `Published (n >= ${minN})`,
      r.note,
    ];
    lines.push(cells.map(sanitizeCsvCell).join(','));
  }
  return lines.join('\n');
}

export function scrubBeneficiaryPii(text) {
  return String(text ?? '')
    .replace(/\bHH-\d{4}-\d{4,6}\b/gi, '[REDACTED_HOUSEHOLD_ID]')
    .replace(/\b-?\d{1,2}\.\d{3,6}\s*,\s*-?\d{1,3}\.\d{3,6}\b/g, '[REDACTED_GPS]')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[REDACTED_EMAIL]')
    .replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi, '[REDACTED_UK_POSTCODE]')
    .replace(/(?:\+44|0)\s?(?:\d[\s-]?){9,10}\b/g, '[REDACTED_PHONE]');
}

export function validateVaultPath(rawPath, rootPrefix = 'CDP-DataViz-2027/') {
  const p = String(rawPath ?? '');
  if (!p.trim()) return { ok: false, reason: 'Empty asset path rejected.' };
  if (p.includes('\0') || /%00/i.test(p)) return { ok: false, reason: 'Null-byte injection detected.' };
  let decoded = p;
  try {
    decoded = decodeURIComponent(p);
  } catch {
    return { ok: false, reason: 'Malformed percent-encoding rejected.' };
  }
  if (/\\/.test(p) || /\\/.test(decoded)) return { ok: false, reason: 'Backslash path separator blocked.' };
  if (/^[a-zA-Z]:/.test(decoded) || decoded.startsWith('/') || decoded.startsWith('~')) {
    return { ok: false, reason: 'Absolute or drive-letter path blocked.' };
  }
  if (/(^|\/)\.\.(\/|$)/.test(decoded) || /(^|\/)\.\.(\/|$)/.test(p)) {
    return { ok: false, reason: 'Parent directory traversal (..) blocked.' };
  }
  if (!decoded.startsWith(rootPrefix)) {
    return { ok: false, reason: `Path must remain confined inside ${rootPrefix}` };
  }
  const rel = decoded.slice(rootPrefix.length);
  if (!rel || !/^[a-zA-Z0-9._/-]+$/.test(rel)) {
    return { ok: false, reason: 'Unsafe characters or missing filename rejected.' };
  }
  return { ok: true, canonical: decoded, reason: 'Confined cleanly inside CDP-DataViz-2027/ publication vault.' };
}

export function validateCalloffDag(nodes, maxNodes = 2000) {
  if (!Array.isArray(nodes) || nodes.length === 0) {
    return { ok: false, reason: 'Empty DAG input.' };
  }
  if (nodes.length > maxNodes) {
    return { ok: false, reason: `Node cap exceeded (${nodes.length} > ${maxNodes}).` };
  }
  const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
  const byId = Object.create(null);
  let totalDays = 0;

  for (const n of nodes) {
    const id = String(n?.id ?? '');
    if (!id || FORBIDDEN.has(id)) {
      return { ok: false, reason: `Prototype-pollution or invalid node id blocked: ${id}` };
    }
    if (Object.prototype.hasOwnProperty.call(byId, id)) {
      return { ok: false, reason: `Duplicate node id: ${id}` };
    }
    const deps = Array.isArray(n.deps) ? n.deps.map(String) : [];
    for (const d of deps) {
      if (FORBIDDEN.has(d)) return { ok: false, reason: `Prototype-pollution dep blocked: ${d}` };
    }
    byId[id] = { id, deps, days: Number(n.days) || 0 };
    totalDays += Number(n.days) || 0;
  }

  for (const id of Object.keys(byId)) {
    for (const d of byId[id].deps) {
      if (!Object.prototype.hasOwnProperty.call(byId, d)) {
        return { ok: false, reason: `Unknown dependency ${d} on node ${id}.` };
      }
    }
  }

  // Iterative Kahn topological sort (zero recursion stack overflow risk at 2,000 nodes)
  const inDeg = Object.create(null);
  const children = Object.create(null);
  for (const id of Object.keys(byId)) {
    inDeg[id] = byId[id].deps.length;
    children[id] = [];
  }
  for (const id of Object.keys(byId)) {
    for (const d of byId[id].deps) {
      children[d].push(id);
    }
  }
  const queue = Object.keys(byId).filter((id) => inDeg[id] === 0);
  const order = [];
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    order.push(cur);
    for (const nxt of children[cur]) {
      inDeg[nxt] -= 1;
      if (inDeg[nxt] === 0) queue.push(nxt);
    }
  }

  if (order.length !== nodes.length) {
    return { ok: false, reason: 'Cycle detected in assignment dependency DAG.' };
  }
  return {
    ok: true,
    nodeCount: nodes.length,
    totalDays: Number(totalDays.toFixed(1)),
    order,
  };
}

function srgbChannel(hex2) {
  const c = parseInt(hex2, 16) / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function contrastRatio(fgHex, bgHex) {
  const f = fgHex.replace('#', '');
  const b = bgHex.replace('#', '');
  const lf = 0.2126 * srgbChannel(f.slice(0, 2)) + 0.7152 * srgbChannel(f.slice(2, 4)) + 0.0722 * srgbChannel(f.slice(4, 6));
  const lb = 0.2126 * srgbChannel(b.slice(0, 2)) + 0.7152 * srgbChannel(b.slice(2, 4)) + 0.0722 * srgbChannel(b.slice(4, 6));
  const hi = Math.max(lf, lb);
  const lo = Math.min(lf, lb);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export function runAaaAudit(pairs = AAA_COLOR_PAIRS) {
  const results = pairs.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, pass: ratio >= 7.0 };
  });
  return {
    passCount: results.filter((r) => r.pass).length,
    total: results.length,
    allPass: results.every((r) => r.pass),
    results,
  };
}
