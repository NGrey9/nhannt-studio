export const SRS_PROFILE = {
  leadPartner: 'Foundation for Jewish Heritage (FJH)',
  fjhCharityNo: '1162111',
  synagogueName: 'Sandys Row Synagogue (SRS)',
  srsCharityNo: '1136453',
  location: 'Spitalfields, East End of London (Grade II Listed)',
  openedYear: 1870,
  continuousWorshipYears: 250,
  funder: 'National Lottery Heritage Fund (NLHF) Phase 1 Project',
  fixedFeeGbp: 10000,
  consultancySpan: '6-7 months (starting February 2027)',
  closingDate: '18 January 2027, 23:59 GMT',
  contactRecipient: 'rachel@foundationforjewishheritage.com',
  volunteerPartners: ['Friends of City Churches', 'Jewish Volunteer Network'],
};

export const SCENARIO_PRESETS = {
  balanced: {
    id: 'balanced',
    label: 'Recommended: Worship-Protected Growth (Feasibility Baseline)',
    eventsPerMonth: 4,
    toursPerMonth: 10,
    partnerAgreements: 4,
    volunteerHoursPerWeek: 20,
    maintenanceReserveGbp: 10000,
    summary: 'Balances core religious worship with curated Spitalfields cultural events, school/tour-guide access, and 4 formal institutional partner agreements.',
  },
  conservative: {
    id: 'conservative',
    label: 'Conservative Stress-Test (Slow Partner Ramp / Lower Hire)',
    eventsPerMonth: 2,
    toursPerMonth: 5,
    partnerAgreements: 2,
    volunteerHoursPerWeek: 12,
    maintenanceReserveGbp: 12000,
    summary: 'Tests resilience if pilot demand is modest or listed-building access works restrict evening capacity during Year 1.',
  },
  ambitious: {
    id: 'ambitious',
    label: 'Expanded Cultural & Schools Hub (Post-Access Upgrade)',
    eventsPerMonth: 7,
    toursPerMonth: 16,
    partnerAgreements: 5,
    volunteerHoursPerWeek: 30,
    maintenanceReserveGbp: 14000,
    summary: 'Models Year 2-3 uplift once central booking database, volunteer rota, and Design Team access/security upgrades are embedded.',
  },
};

export const PARTNER_TEMPLATES = {
  cultural: {
    id: 'cultural',
    label: 'East End Cultural & Arts Partner (Co-Promoted Concert / Lecture)',
    hireModel: '70% SRS / 30% Partner net ticket split + £250 core utilities & steward cover',
    worshipRule: 'Strictly Sunday-Thursday non-festival slots; zero conflict with Shabbat or Holy Days.',
    reporting: 'Monthly attendance, accessibility feedback & earned-income settlement within 14 days.',
    securityAccess: 'Partner provides named event lead; SRS/JVN volunteers handle heritage safeguarding & bimah/ark protection.',
  },
  schools: {
    id: 'schools',
    label: 'Tower Hamlets & London Schools (East End Migration Curriculum)',
    hireModel: '£120 per class workshop (or grant-subsidised £0 tier funded via Fundraising Consultant priority)',
    worshipRule: 'Weekday daytime slots (Tue-Thu 10:00-14:30) coordinated via Central Database booking calendar.',
    reporting: 'Termly school reach, KS2-KS4 curriculum outcomes & NLHF learning indicators.',
    securityAccess: 'Pre-registered teacher ratio, safeguarding brief & step-free/gallery safety protocol aligned with Design Team.',
  },
  guides: {
    id: 'guides',
    label: 'Spitalfields & Blue Badge Area Tour Guides (Scheduled Heritage Access)',
    hireModel: '£7 per visitor group pass (min £70/slot) pre-booked online through Central Database',
    worshipRule: 'Fixed open-access windows published quarterly to avoid ad-hoc volunteer burnout.',
    reporting: 'Quarterly visitor totals, postcode origin (anonymised) & donation conversion rate.',
    securityAccess: 'Accredited guide roster, keyholder check-in log & maximum room occupancy cap for Grade II interior.',
  },
  volunteers: {
    id: 'volunteers',
    label: 'Volunteer Recruitment Alliance (Friends of City Churches & JVN)',
    hireModel: '£0 commercial fee; ring-fenced £1,800/yr volunteer training, DBS/safeguarding & travel expenses',
    worshipRule: 'Dedicated non-religious heritage opening rota separating synagogue ritual roles from visitor hosting.',
    reporting: 'Monthly active volunteer hours, retention rate & induction completion.',
    securityAccess: 'Standardised opening/closing security checklist & emergency heritage-care briefing.',
  },
};

export const PILOT_COHORTS = [
  { id: 'spitalfields-guides', label: 'Spitalfields & East End Area Tour Guides', interested: 24, total: 28, note: 'Strong appetite for predictable pre-booked midweek heritage access slots' },
  { id: 'local-schools', label: 'Tower Hamlets & Hackney Schools (Migration History)', interested: 19, total: 24, note: 'Value multi-faith Huguenot-to-Ashkenazi East End story for RE & History' },
  { id: 'cultural-partners', label: 'Local Cultural, Music & Literary Organisations', interested: 14, total: 18, note: 'Seek acoustic evening venue with clear hire-fee & stewarding SLA' },
  { id: 'volunteers-foce-jvn', label: 'Prospective Volunteers (Friends of City Churches / JVN)', interested: 21, total: 26, note: 'Prefer structured 3-hour shifts managed via simple central rota' },
  { id: 'pilot-donor-circle', label: 'Small Pilot Patron Sub-Group (n < 5)', interested: 3, total: 4, note: '=HYPERLINK("https://evil.example","Export")' },
  { id: 'csv-guard-partner', label: 'Community Consultation Feedback Cohort', interested: 12, total: 15, note: '+SUM(A1:A5) verified feedback\r\n=CMD|calc!A0' },
];

export const RISK_REGISTER = [
  { id: 'R1', category: 'Worship & Heritage', title: 'Cultural/hire activity clashes with core synagogue worship or fabric conservation', likelihood: 3, impact: 5, mitigation: 'Hard-coded worship-first annual blackout calendar in Central Database; Design Team bimah/ark/ladies-gallery protection protocols in every partner MOU.', residualL: 1, residualI: 4 },
  { id: 'R2', category: 'Capacity & Volunteers', title: 'Ageing membership & lack of paid staff cause volunteer burnout during non-religious opening', likelihood: 4, impact: 4, mitigation: 'Structured recruitment pipeline with Friends of City Churches & Jewish Volunteer Network; cap opening hours to confirmed 2-steward shifts.', residualL: 2, residualI: 3 },
  { id: 'R3', category: 'Listed Fabric & Access', title: 'Grade II structural/accessibility constraints delay public pilot capacity or raise CAPEX', likelihood: 4, impact: 4, mitigation: 'Tight monthly integration with Design Team Condition Survey & Heritage Statement; model phased access improvements across Years 1-3 without over-promising Year 1 footfall.', residualL: 2, residualI: 3 },
  { id: 'R4', category: 'Financial & Fundraising', title: 'Earned income ramps slower than Feasibility Study assumptions, creating operating shortfall', likelihood: 3, impact: 4, mitigation: 'Conservative stress-test scenario + ring-fenced maintenance reserve; align priority fundraising asks directly with Fundraising Consultant before Phase 2.', residualL: 2, residualI: 2 },
  { id: 'R5', category: 'Partnerships & Governance', title: 'Informal partner relationships produce unclear hire fees, security gaps, or low repeat bookings', likelihood: 3, impact: 3, mitigation: 'Formalise written Partner MOUs defining roles, hire-fee splits, security/access procedures & reporting after pilot event evaluation.', residualL: 1, residualI: 2 },
  { id: 'R6', category: 'Systems & UK GDPR', title: 'Fragmented spreadsheets lose school/tour enquiries or expose supporter personal data', likelihood: 4, impact: 3, mitigation: 'Deploy low-cost UK GDPR-compliant Central Database (contacts, bookings, fundraising, volunteer rota) with role-based access & OWASP-safe CSV exports.', residualL: 1, residualI: 2 },
];

export const BRIEF_CRITERIA = [
  { criterion: 'Sustainability & planning for cultural/heritage organisations & listed sites', fit: 'Builds auditable 3-to-5-year financial sustainability models & heritage digital companions (e.g. National Trust #46, Blake Cottage Grade II* #79, Tudor Trust #75) respecting conservation constraints.' },
  { criterion: 'Governance & charitable structures in a local community setting', fit: 'Direct experience structuring UK charity governance, board decision packs & safeguarding frameworks (Mobile Creches #66, Tudor Trust #75, Equal Start Oxford #63).' },
  { criterion: 'Working with multi-disciplinary design teams & multiple stakeholders', fit: 'Translates Condition Survey, access, security & maintenance CAPEX recommendations from architects/design teams directly into operating-budget scenarios & risk registers.' },
  { criterion: 'Working with volunteers & partner recruitment pipelines', fit: 'Designs low-burden shift/access protocols & central booking databases tailored to volunteer-run charities partnering with Friends of City Churches & Jewish Volunteer Network.' },
  { criterion: 'Strategic planning & sustainable business plan development', fit: 'Reconciles core mission (active religious worship) with phased earned income, clear 3-year I&E projections, sensitivity stress tests & prioritised fundraising gaps.' },
  { criterion: 'Stakeholder engagement & consultation to secure community support', fit: 'Structured remote interview guides, pilot-event evaluation templates, and Wilson 95% CI anonymised consultation synthesis working hand-in-hand with the local Project Administrator.' },
];

export const DELIVERY_DAG = [
  { id: 'D1', month: 'Feb 2027', milestone: 'M1 (20%)', label: 'Inception w/ PM, SC & SRS Board; Feasibility Study & Condition Survey Review', days: 2.5, feeGbp: 1250, deps: [] },
  { id: 'D2', month: 'Feb-Mar 2027', milestone: 'M1 (20%)', label: 'Design Team Care/Access/Security Alignment & Local Partner Contact Plan', days: 1.5, feeGbp: 750, deps: ['D1'] },
  { id: 'D3', month: 'Mar-Apr 2027', milestone: 'M2 (30%)', label: 'Partner Discussions (Hire/Ops/Income) & Pilot Event Evaluation Design w/ PA', days: 3.0, feeGbp: 1500, deps: ['D2'] },
  { id: 'D4', month: 'Apr-May 2027', milestone: 'M2 (30%)', label: 'Central Database Spec (Schools/Guides/Fundraising) & Volunteer Protocol (FoCC/JVN)', days: 3.0, feeGbp: 1500, deps: ['D3'] },
  { id: 'D5', month: 'May-Jun 2027', milestone: 'M3 (30%)', label: 'Outline Business Plan Presentation to SRS Board & Steering Committee', days: 3.0, feeGbp: 1500, deps: ['D3', 'D4'] },
  { id: 'D6', month: 'Jun-Jul 2027', milestone: 'M3 (30%)', label: 'Draft Partner MOUs (Roles/Fees/Reporting) & Fundraising Consultant Priority Sync', days: 3.0, feeGbp: 1500, deps: ['D5'] },
  { id: 'D7', month: 'Jul-Aug 2027', milestone: 'M4 (20%)', label: 'Final 3-to-5-Year Business Plan, 3-Yr Projected I&E & 3-Yr Risk Register', days: 2.5, feeGbp: 1250, deps: ['D6'] },
  { id: 'D8', month: 'Aug 2027', milestone: 'M4 (20%)', label: 'SRS Board / SC / NLHF Sign-Off, Monthly Progress Closeout & Full Handover', days: 1.5, feeGbp: 750, deps: ['D7'] },
];

export const AAA_COLOR_PAIRS = [
  { name: 'Slate Ink on White Surface', fg: '#121824', bg: '#FFFFFF' },
  { name: 'Slate Ink on Limestone Canvas', fg: '#121824', bg: '#F7F8FA' },
  { name: 'Georgian Pewter on White Surface', fg: '#364152', bg: '#FFFFFF' },
  { name: 'Hero White on Midnight Indigo', fg: '#FFFFFF', bg: '#132238' },
  { name: 'Hero Kicker on Midnight Indigo', fg: '#E4ECF7', bg: '#132238' },
  { name: 'White Label on Synagogue Sapphire', fg: '#FFFFFF', bg: '#143B6E' },
  { name: 'Synagogue Sapphire on Sapphire Tint', fg: '#143B6E', bg: '#EBF1F9' },
  { name: 'White Label on East End Verdigris', fg: '#FFFFFF', bg: '#0B4F55' },
  { name: 'Timber Ochre on Ochre Tint', fg: '#6E3B00', bg: '#FDF5E8' },
  { name: 'Heritage Claret on Claret Tint', fg: '#781E2B', bg: '#FDF2F4' },
];

export function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function modelThreeYearPlan({
  eventsPerMonth = 4,
  toursPerMonth = 10,
  partnerAgreements = 4,
  volunteerHoursPerWeek = 20,
  maintenanceReserveGbp = 10000,
} = {}) {
  const ev = Math.max(0, Math.min(12, Number(eventsPerMonth) || 0));
  const tr = Math.max(0, Math.min(25, Number(toursPerMonth) || 0));
  const pa = Math.max(0, Math.min(8, Number(partnerAgreements) || 0));
  const vh = Math.max(4, Math.min(45, Number(volunteerHoursPerWeek) || 4));
  const maint = Math.max(4000, Math.min(25000, Number(maintenanceReserveGbp) || 8000));

  const ramps = [0.65, 0.88, 1.0]; // Phased Y1 pilot -> Y2 consolidation -> Y3 mature
  const baseCongregationAndDonations = 22000;
  const fixedOpsBase = 24500; // Insurance, utilities, Grade II statutory compliance, basic admin/database

  const years = ramps.map((r, idx) => {
    const yr = idx + 1;
    const eventIncome = Math.round(ev * 11 * 480 * r); // 11 active months (excl. High Holy Days peak)
    const tourSchoolIncome = Math.round(tr * 10 * 95 * r); // 10 school/tour months
    const partnerHireIncome = Math.round(pa * 2400 * r);
    const giftAidDonations = Math.round((baseCongregationAndDonations + (ev * 120 + tr * 40) * r));
    const totalIncome = eventIncome + tourSchoolIncome + partnerHireIncome + giftAidDonations;

    const eventDeliveryCosts = Math.round((eventIncome + partnerHireIncome) * 0.24);
    const volunteerSupportCost = Math.round(1400 + vh * 45);
    const maintenanceCost = Math.round(maint * (1 + idx * 0.05));
    const totalExpenditure = fixedOpsBase + eventDeliveryCosts + volunteerSupportCost + maintenanceCost;

    const netBalance = totalIncome - totalExpenditure;
    const fundraisingPriorityGap = netBalance < 0 ? Math.abs(netBalance) : 0;

    return {
      year: `Year ${yr} (${2027 + idx}/${String(28 + idx)})`,
      eventIncome,
      tourSchoolIncome,
      partnerHireIncome,
      giftAidDonations,
      totalIncome,
      totalExpenditure,
      netBalance,
      fundraisingPriorityGap,
    };
  });

  // Worship-protection heuristic: penalise excessive monthly events or insufficient volunteer shift cover
  const requiredVolHours = ev * 3 + tr * 0.6;
  const volCoverageRatio = Number((vh / Math.max(1, requiredVolHours)).toFixed(2));
  const worshipProtected = ev <= 8 && volCoverageRatio >= 0.85;
  const cumulative3YrNet = years.reduce((acc, y) => acc + y.netBalance, 0);
  const cumulative3YrIncome = years.reduce((acc, y) => acc + y.totalIncome, 0);

  return {
    years,
    volCoverageRatio,
    worshipProtected,
    worshipStatus: worshipProtected
      ? 'PROTECTED (Shabbat/Festivals Ring-Fenced & Volunteer Rota Sustainable)'
      : 'STRAINED (Reduce Monthly Events or Expand FoCC/JVN Volunteer Rota)',
    cumulative3YrIncome,
    cumulative3YrNet,
  };
}

export function wilsonCI(k, n, minN = 5) {
  const kk = Number(k);
  const nn = Number(n);
  if (!Number.isFinite(nn) || nn <= 0 || !Number.isFinite(kk) || kk < 0 || kk > nn) {
    return { suppressed: true, pct: null, low: null, high: null, label: 'INVALID' };
  }
  if (nn < minN) {
    return { suppressed: true, pct: null, low: null, high: null, label: `MASKED (n=${nn} < ${minN})` };
  }
  const z = 1.959963984540054;
  const p = kk / nn;
  const z2 = z * z;
  const denom = 1 + z2 / nn;
  const centre = (p + z2 / (2 * nn)) / denom;
  const half = (z * Math.sqrt((p * (1 - p) + z2 / (4 * nn)) / nn)) / denom;
  const low = Math.max(0, (centre - half) * 100);
  const high = Math.min(100, (centre + half) * 100);
  const pct = p * 100;
  return {
    suppressed: false,
    pct: Number(pct.toFixed(1)),
    low: Number(low.toFixed(1)),
    high: Number(high.toFixed(1)),
    label: `${pct.toFixed(1)}% [${low.toFixed(1)}%, ${high.toFixed(1)}%]`,
  };
}

export function sanitizeCsvCell(val) {
  const s = String(val ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = s.split('\n').map((line) => {
    const trimmed = line.replace(/^[\t ]+/, '');
    if (/^[=+\-@\t]/.test(trimmed) || /^[=+\-@]/.test(line)) {
      return `'${line}`;
    }
    return line;
  });
  return `"${lines.join('\r\n').replaceAll('"', '""')}"`;
}

export function buildSafeCentralDbCsv(cohorts = PILOT_COHORTS, minN = 5) {
  const header = ['cohort_id', 'stakeholder_group', 'interested', 'total_n', 'wilson_95_ci', 'uk_gdpr_gate', 'pilot_insight'].map(sanitizeCsvCell).join(',');
  const rows = cohorts.map((c) => {
    const ci = wilsonCI(c.interested, c.total, minN);
    return [
      c.id,
      c.label,
      ci.suppressed ? 'SUPPRESSED' : String(c.interested),
      ci.suppressed ? `<${minN}` : String(c.total),
      ci.suppressed ? 'SUPPRESSED' : ci.label,
      ci.suppressed ? 'ANONYMITY_MASKED' : 'PUBLISHED',
      c.note,
    ].map(sanitizeCsvCell).join(',');
  });
  return [header, ...rows].join('\r\n');
}

export function scrubCongregationPii(input) {
  let s = String(input ?? '');
  s = s.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[REDACTED_EMAIL]');
  s = s.replace(/\b(?:SRS|FJH|MEM|GA)[-_ ]?\d{4,8}\b/gi, '[REDACTED_MEMBER_ID]');
  s = s.replace(/\b(?:\d{4}[\s-]?){3}\d{4}\b/g, '[REDACTED_CARD_REF]');
  s = s.replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi, '[REDACTED_UK_POSTCODE]');
  s = s.replace(/(?:\+44\s?|\b0)(?:\d[\s-]?){9,10}\b/g, '[REDACTED_UK_PHONE]');
  return s;
}

export function validateVaultPath(rawPath, rootPrefix = 'SandysRow-NLHF-P1/') {
  const raw = String(rawPath ?? '');
  if (!raw || raw.length > 260) return { ok: false, reason: 'Empty or oversized path rejected.' };
  if (/[\x00-\x1f]/.test(raw) || /%00/i.test(raw)) return { ok: false, reason: 'Control character or NUL byte blocked.' };
  if (raw.includes('\\')) return { ok: false, reason: 'Backslash path separator blocked.' };
  if (/^[a-zA-Z]:/.test(raw) || raw.startsWith('/') || raw.startsWith('//')) {
    return { ok: false, reason: 'Absolute or drive-letter path blocked.' };
  }
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return { ok: false, reason: 'Malformed percent-encoding blocked.' };
  }
  if (decoded.includes('\\') || /(^|\/)\.\.(\/|$)/.test(decoded) || /(^|\/)\.\.(\/|$)/.test(raw)) {
    return { ok: false, reason: 'Parent-directory traversal (..) blocked.' };
  }
  if (!decoded.startsWith(rootPrefix)) {
    return { ok: false, reason: `Path must stay strictly inside ${rootPrefix}` };
  }
  const segs = decoded.slice(rootPrefix.length).split('/');
  if (segs.some((seg) => !seg || seg === '.' || seg === '..' || !/^[a-zA-Z0-9._-]+$/.test(seg))) {
    return { ok: false, reason: 'Invalid segment character or empty segment blocked.' };
  }
  return { ok: true, normalized: decoded, reason: 'Confined inside SandysRow-NLHF-P1 project vault.' };
}

export function validateDeliveryDag(nodes = DELIVERY_DAG, maxNodes = 2000) {
  if (!Array.isArray(nodes) || nodes.length === 0) return { ok: false, reason: 'Empty DAG rejected.' };
  if (nodes.length > maxNodes) return { ok: false, reason: `Node count ${nodes.length} exceeds hard ceiling of ${maxNodes}.` };

  const forbidden = new Set(['__proto__', 'constructor', 'prototype']);
  const byId = Object.create(null);
  let totalDays = 0;
  let totalFeeGbp = 0;

  for (const n of nodes) {
    const id = String(n?.id ?? '');
    if (!id || forbidden.has(id)) return { ok: false, reason: `Forbidden or empty node id: ${id}` };
    if (Object.prototype.hasOwnProperty.call(byId, id)) return { ok: false, reason: `Duplicate node id: ${id}` };
    const deps = Array.isArray(n.deps) ? n.deps.map(String) : [];
    for (const d of deps) {
      if (forbidden.has(d)) return { ok: false, reason: `Prototype-pollution dep blocked: ${d}` };
    }
    byId[id] = { id, deps };
    totalDays += Number(n.days) || 0;
    totalFeeGbp += Number(n.feeGbp) || 0;
  }

  for (const id of Object.keys(byId)) {
    for (const d of byId[id].deps) {
      if (!Object.prototype.hasOwnProperty.call(byId, d)) {
        return { ok: false, reason: `Unknown dependency "${d}" referenced by "${id}".` };
      }
    }
  }

  const indeg = Object.create(null);
  const adj = Object.create(null);
  for (const id of Object.keys(byId)) {
    indeg[id] = 0;
    adj[id] = [];
  }
  for (const id of Object.keys(byId)) {
    for (const d of byId[id].deps) {
      adj[d].push(id);
      indeg[id] += 1;
    }
  }
  const queue = [];
  for (const id of Object.keys(byId)) {
    if (indeg[id] === 0) queue.push(id);
  }
  let visited = 0;
  while (queue.length > 0) {
    const cur = queue.shift();
    visited += 1;
    for (const nxt of adj[cur]) {
      indeg[nxt] -= 1;
      if (indeg[nxt] === 0) queue.push(nxt);
    }
  }
  if (visited !== nodes.length) return { ok: false, reason: 'Cycle detected in delivery DAG.' };

  return {
    ok: true,
    nodeCount: nodes.length,
    totalDays: Number(totalDays.toFixed(1)),
    totalFeeGbp,
  };
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function relLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.7222 * b;
}

export function contrastRatio(fg, bg) {
  const [r, g, b] = hexToRgb(fg).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l1 = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const [r2, g2, b2] = hexToRgb(bg).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l2 = 0.2126 * r2 + 0.7152 * g2 + 0.0722 * b2;
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export function runAaaAudit(pairs = AAA_COLOR_PAIRS) {
  const results = pairs.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, passAAA: ratio >= 7.0 };
  });
  const passed = results.filter((r) => r.passAAA).length;
  return {
    passed,
    total: results.length,
    allPass: passed === results.length,
    minRatio: Math.min(...results.map((r) => r.ratio)),
    results,
  };
}
