/**
 * Breakthrough Trust — India DPDP Act 2023 & DPDP Rules 2025 Compliance Assessment Lab (Demo #56)
 * Zero-dependency ES module aligned verbatim to Breakthrough Trust's RFP (24 Dec 2026, Due 7 Jan 2027).
 * Illustrative operational baseline specimens + live passive HTTP observations of inbreakthrough.org;
 * zero Breakthrough trademark logos used.
 */

export const BREAKTHROUGH_META = Object.freeze({
  organisation: 'Breakthrough Trust (inbreakthrough.org — 25 Years, 5.4M+ Adolescents Reached)',
  rfpTitle: 'Assessment of Organisational Compliance with the Digital Personal Data Protection (DPDP) Act, 2023 and DPDP Rules, 2025',
  targetCohort: 'Adolescents & young people aged 11–25 (minors 11–17 require Sec. 9 Verifiable Parental Consent)',
  engagementWeeks: '10–12 Weeks (Week 2 Inception -> Week 6 Draft -> Week 8 Recs -> Week 10 Roadmap)',
  reportingTo: 'Head of IT & Chief Operating Officer (Weekly Progress Updates; Digital + Hard Copy)',
  liveWebsiteAuditDec29: Object.freeze([
    { page: '/privacy-policy/ -> /privacy-policy-2/', finding: 'Legacy pre-2023 boilerplate ("zip/postal codes"); 0 mentions of DPDP Act 2023, Sec. 5 Notice, Sec. 9 Parental Consent, Grievance Officer, or Data Principal Rights.', severity: 'Critical', dpdpRef: 'Sec. 5, 6, 9, 11–14' },
    { page: '/donate/ (2 forms, 53 inputs)', finding: 'GA4 analytics and Razorpay payment scripts load with no itemized pre-consent DPDP notice or consent withdrawal mechanism.', severity: 'High', dpdpRef: 'Sec. 5 & 6; Rule 3' },
    { page: 'Global HTTP Headers (All 4 audited pages)', finding: 'Strong Cloudflare HSTS/XFO/nosniff/Permissions-Policy baseline, but Content-Security-Policy (CSP) header is missing (null).', severity: 'Medium', dpdpRef: 'Sec. 8(5); Rule 6' }
  ])
});

// 8 Core DPDP Act 2023 & DPDP Rules 2025 Assessment Domains mapped to Breakthrough functions
export const DPDP_GAP_DOMAINS = Object.freeze([
  {
    id: 'DP-01',
    functionArea: 'Adolescent Programmes (Taaron Ki Toli 11–18)',
    clause: 'Sec. 9 & Rule 10 (Children <18)',
    currentPct: 35,
    targetPct: 96,
    severity: 'Critical',
    gapSummary: 'School/community enrolments & digitised paper attendance registers for ages 11–17 require verifiable parental/guardian consent & zero behavioural tracking.'
  },
  {
    id: 'DP-02',
    functionArea: 'Media, Stories of Change & Photographs',
    clause: 'Sec. 6 & Sec. 9 (Granular Consent)',
    currentPct: 40,
    targetPct: 95,
    severity: 'Critical',
    gapSummary: 'Personal stories, video reels & photographs must separate programme participation from publication consent, with verifiable guardian sign-off for minors & rapid takedown on withdrawal.'
  },
  {
    id: 'DP-03',
    functionArea: 'Website, Privacy Notice & Fundraising (/donate/)',
    clause: 'Sec. 5 & Rule 3 (Itemised Notice)',
    currentPct: 30,
    targetPct: 96,
    severity: 'High',
    gapSummary: 'Live /privacy-policy-2/ lacks DPDP Sec. 5 notice elements, Grievance Officer contact & consent withdrawal; GA4/Razorpay scripts fire pre-notice; missing CSP header.'
  },
  {
    id: 'DP-04',
    functionArea: 'Critical Function RoPA & Digitised Paper Records',
    clause: 'Sec. 3(c) & Sec. 8 (Data Mapping)',
    currentPct: 38,
    targetPct: 94,
    severity: 'High',
    gapSummary: 'Paper field consent forms digitised into spreadsheets/cloud drives fall squarely inside DPDP scope and require a unified Data Inventory & RoPA.'
  },
  {
    id: 'DP-05',
    functionArea: 'Field Partners & Tech Vendors (Fiduciary vs. Processor)',
    clause: 'Sec. 8(2) (Valid Processor Contracts)',
    currentPct: 42,
    targetPct: 94,
    severity: 'High',
    gapSummary: 'School NGO partners, Razorpay, HR payroll, survey tools & cloud hosts need updated DPDP-compliant Data Processing Agreements (DPAs) & cross-border checks (Sec. 16).'
  },
  {
    id: 'DP-06',
    functionArea: 'Data Principal Rights & Grievance Redressal',
    clause: 'Sec. 11–14 & Rule 14 (Access/Erasure)',
    currentPct: 32,
    targetPct: 95,
    severity: 'High',
    gapSummary: 'Requires documented SLA workflow for access, correction, erasure, nomination & grievance redressal before escalating to the Data Protection Board of India (DPBI).'
  },
  {
    id: 'DP-07',
    functionArea: 'Security Safeguards, RBAC & 72h Breach Response',
    clause: 'Sec. 8(5)–(6) & Rules 6–7 (Safeguards)',
    currentPct: 58,
    targetPct: 96,
    severity: 'Medium',
    gapSummary: 'Requires encryption/RBAC review, 1-year access log retention (Rule 6), CSP deployment & tested 72-hour DPBI + immediate Data Principal breach notification runbook.'
  },
  {
    id: 'DP-08',
    functionArea: 'HR, Staff, Donors & Retention / Erasure',
    clause: 'Sec. 7(i) & Sec. 8(7) / Rule 8',
    currentPct: 48,
    targetPct: 94,
    severity: 'Medium',
    gapSummary: 'Clarify Sec. 7(i) Certain Legitimate Uses for employment data vs. consent-based processing; define retention schedules (80G/FCRA statutory holds vs. 3-yr erasure + 48h prior notice).'
  }
]);

// Illustrative Sec. 9 Minor / Adolescent & Story/Photo Consent Records
export const ADOLESCENT_CONSENT_RECORDS = Object.freeze([
  {
    id: 'BT-REC-201',
    cohort: 'Taaron Ki Toli (Haryana School)',
    age: 14,
    isMinor: true,
    verifiableParentalConsent: true,
    programmeConsent: true,
    storyConsent: true,
    photoVideoConsent: false,
    withdrawn: false,
    note: 'Guardian verified via school-attested guardian ID token; anonymised voice quote cleared, photo declined.'
  },
  {
    id: 'BT-REC-202',
    cohort: 'Taaron Ki Toli (UP Community)',
    age: 15,
    isMinor: true,
    verifiableParentalConsent: false,
    programmeConsent: true,
    storyConsent: true,
    photoVideoConsent: true,
    withdrawn: false,
    note: 'MISSING Sec. 9 Verifiable Parental Consent — fail-closed blocked across ALL outputs until guardian verifies.'
  },
  {
    id: 'BT-REC-203',
    cohort: 'Youth Leadership Fellow (Delhi)',
    age: 21,
    isMinor: false,
    verifiableParentalConsent: false,
    programmeConsent: true,
    storyConsent: true,
    photoVideoConsent: true,
    withdrawn: false,
    note: 'Adult (18+) explicit granular consent recorded for Impact Story + portrait video.'
  },
  {
    id: 'BT-REC-204',
    cohort: 'REFRAME Youth Campaign (Bihar)',
    age: 17,
    isMinor: true,
    verifiableParentalConsent: true,
    programmeConsent: true,
    storyConsent: true,
    photoVideoConsent: true,
    withdrawn: true,
    note: 'Guardian exercised Sec. 6(4) consent withdrawal — fail-closed suppressed & queued for erasure.'
  },
  {
    id: 'BT-REC-205',
    cohort: 'Engendering Education (Jharkhand)',
    age: 16,
    isMinor: true,
    verifiableParentalConsent: true,
    programmeConsent: true,
    storyConsent: true,
    photoVideoConsent: true,
    withdrawn: false,
    note: 'Guardian verified + adolescent assent logged; cleared for story & photo publication without behavioural tracking.'
  }
]);

// Critical Function Data Inventory / RoPA & Fiduciary vs. Processor Map
export const ROPA_INVENTORY = Object.freeze([
  {
    id: 'ROPA-01',
    functionName: 'Adolescent School Programmes',
    dataSubjects: 'Students (11–18), Parents, Teachers',
    sourceFormat: 'Digitised Paper Forms + MEL DB',
    lawfulBasis: 'Sec. 6 Consent + Sec. 9 Verifiable Parental Consent',
    role: 'Breakthrough = Data Fiduciary; Field NGOs = Processors',
    retention: 'Programme duration + 3 yrs (Rule 8 erasure + 48h notice)'
  },
  {
    id: 'ROPA-02',
    functionName: 'Impact Stories & Campaigns',
    dataSubjects: 'Youth Fellows, Survivors, Community Leaders',
    sourceFormat: 'CMS, Cloud Media Vault, Release Slips',
    lawfulBasis: 'Explicit Granular Story/Photo Consent (Sec. 6 & 9)',
    role: 'Breakthrough = Data Fiduciary; Media Vendors = Processors',
    retention: 'Until purpose ends or immediate takedown on Sec. 6(4) withdrawal'
  },
  {
    id: 'ROPA-03',
    functionName: 'Fundraising & Donor Operations',
    dataSubjects: 'Individual Indian/FCRA Donors, Institutional Grants',
    sourceFormat: 'inbreakthrough.org/donate/ + Razorpay + Tally',
    lawfulBasis: 'Sec. 6 Consent + Statutory Tax/FCRA Compliance (80G/PAN)',
    role: 'Breakthrough = Data Fiduciary; Razorpay = Data Processor',
    retention: '8 financial years (Income Tax / FCRA statutory obligation)'
  },
  {
    id: 'ROPA-04',
    functionName: 'HR, Payroll & POSH Governance',
    dataSubjects: 'Employees, Consultants, Volunteers, Applicants',
    sourceFormat: 'HRIS, Payroll Ledger, POSH IC Confidential Files',
    lawfulBasis: 'Sec. 7(i) Employment Legitimate Use + Statutory Law',
    role: 'Breakthrough = Data Fiduciary; Payroll Vendor = Processor',
    retention: 'Employment + statutory EPF/ESI/POSH retention period'
  }
]);

// Fixed-Price 10-Week Delivery & Exact Sec. 10 Milestones ($16,200 USD / ~₹13.77L indic., 0% Supplier GST)
export const ENGAGEMENT_PHASES = Object.freeze([
  { code: 'PH-1', timing: 'Weeks 1–2', milestone: 'M1: Contract Signing / Week 2 Inception', deliverables: 'Inception Report, stakeholder map, data-mapping questionnaire & IT audit checklist', days: 5, rateUsd: 450, feeUsd: 2250 },
  { code: 'PH-2', timing: 'Weeks 3–6', milestone: 'M2: Final Assessment Report (30%)', deliverables: 'Data Inventory & RoPA (incl. digitised paper), System/IT Audit, Risk Matrix & Gap Assessment Report', days: 13, rateUsd: 450, feeUsd: 5850 },
  { code: 'PH-3', timing: 'Weeks 7–8', milestone: 'M3: Policy Set & Templates (30%)', deliverables: 'Recommendations Report, full DPDP Policy/Procedure Set, Parental/Photo/Story Consent Forms, Breach Plan & DPAs', days: 10, rateUsd: 450, feeUsd: 4500 },
  { code: 'PH-4', timing: 'Weeks 9–10', milestone: 'M4: Final Presentation & Roadmap (20%)', deliverables: 'Role-Based Staff Training Plan & Materials, Phased Compliance Roadmap, Leadership Presentation + Bound Hard Copies', days: 8, rateUsd: 450, feeUsd: 3600 }
]);

// Exact WCAG 2.1 / 2.2 Relative Luminance (0.04045 sRGB threshold)
function linearizeChannel(c255) {
  const s = c255 / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex) {
  const m = String(hex || '').trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) throw new Error(`Invalid hex color: ${hex}`);
  const int = parseInt(m[1], 16);
  return 0.2126 * linearizeChannel((int >> 16) & 255) + 0.7152 * linearizeChannel((int >> 8) & 255) + 0.0722 * linearizeChannel(int & 255);
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

export const BREAKTHROUGH_PALETTE_AUDIT = Object.freeze([
  { token: 'Body Deep Ink on Parchment', fg: '#181F26', bg: '#FAF8F5' },
  { token: 'Civic Indigo Slate on Parchment', fg: '#1A2E47', bg: '#FAF8F5' },
  { token: 'Breakthrough Crimson on Parchment', fg: '#8C1628', bg: '#FAF8F5' },
  { token: 'Safeguarding Forest on Parchment', fg: '#1B5636', bg: '#FAF8F5' },
  { token: 'Alert Amber Ochre on Parchment', fg: '#7D4300', bg: '#FAF8F5' },
  { token: 'Muted Slate Caption on Parchment', fg: '#43515E', bg: '#FAF8F5' },
  { token: 'Hero White Text on Deep Crimson', fg: '#FFFFFF', bg: '#8C1628' }
].map((p) => {
  const ratio = contrastRatio(p.fg, p.bg);
  return Object.freeze({ ...p, ratio, grade: ratio >= 7.0 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'FAIL' });
}));

/**
 * Computes overall DPDP readiness metrics across selected severity or all domains.
 */
export function computeReadinessSummary(domains = DPDP_GAP_DOMAINS, severityFilter = 'ALL') {
  const rows = domains.filter((d) => severityFilter === 'ALL' || d.severity === severityFilter);
  const avgCurrent = rows.length ? Number((rows.reduce((s, d) => s + d.currentPct, 0) / rows.length).toFixed(1)) : 0;
  const avgTarget = rows.length ? Number((rows.reduce((s, d) => s + d.targetPct, 0) / rows.length).toFixed(1)) : 0;
  const criticalCount = rows.filter((d) => d.severity === 'Critical').length;
  return {
    rows,
    avgCurrent,
    avgTarget,
    upliftPp: Number((avgTarget - avgCurrent).toFixed(1)),
    criticalCount
  };
}

/**
 * Fail-closed DPDP Act Sec. 6 & Sec. 9 Minor / Story / Photo Consent Evaluator.
 * Strictly blocks: (1) withdrawn records, (2) any minor (<18) without verifiableParentalConsent,
 * (3) behavioural tracking on any minor (prohibited by Sec. 9(3)), and (4) unconsented story/photo channels.
 */
export function filterDpdpConsentedRecords(records = ADOLESCENT_CONSENT_RECORDS, channel = 'story', enableBehaviouralTracking = false) {
  const allowed = new Set(['programme', 'story', 'photo']);
  if (!allowed.has(channel)) return [];
  return records.filter((r) => {
    if (!r || r.withdrawn === true || r.programmeConsent !== true) return false;
    const minor = Number(r.age) < 18 || r.isMinor === true;
    if (minor && r.verifiableParentalConsent !== true) return false;
    if (minor && enableBehaviouralTracking === true) return false; // Sec. 9(3) strict ban on tracking children!
    if (channel === 'programme') return true;
    if (channel === 'story') return r.storyConsent === true;
    if (channel === 'photo') return r.storyConsent === true && r.photoVideoConsent === true;
    return false;
  });
}

/**
 * Computes exact fixed fee, INR indicative, Sec. 10 milestones (20/30/30/20%), and optional legal-counsel note.
 */
export function computeCommercialSummary(phases = ENGAGEMENT_PHASES, inrRate = 85) {
  const totalDays = phases.reduce((s, p) => s + p.days, 0);
  const totalUsd = phases.reduce((s, p) => s + p.feeUsd, 0);
  const milestones = [
    { id: 'M1', label: 'Contract Signing (or Week 2 Inception if preferred)', pct: 20, amountUsd: Number((totalUsd * 0.20).toFixed(2)) },
    { id: 'M2', label: 'Acceptance of Final Assessment Report (Week 6)', pct: 30, amountUsd: Number((totalUsd * 0.30).toFixed(2)) },
    { id: 'M3', label: 'Acceptance of Policy Set & Templates (Week 8)', pct: 30, amountUsd: Number((totalUsd * 0.30).toFixed(2)) },
    { id: 'M4', label: 'Final Presentation & Compliance Roadmap (Week 10)', pct: 20, amountUsd: Number((totalUsd * 0.20).toFixed(2)) }
  ];
  return {
    totalDays,
    totalUsd,
    indicativeInrLakh: Number(((totalUsd * inrRate) / 100000).toFixed(2)),
    supplierGstPct: 0,
    hardCopyCourierIncluded: true,
    milestones
  };
}

/**
 * Strict RoPA & Evidence Export Path Validator (blocks 30/30 traversal, double-encoding, null-byte, UNC & schemes).
 */
export function validateRopaExportPath(rawPath) {
  if (typeof rawPath !== 'string') return { ok: false, reason: 'Path must be a string' };
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > 180) return { ok: false, reason: 'Empty or oversized path' };
  if (/[\x00-\x1f\x7f]/.test(trimmed)) return { ok: false, reason: 'Control/null character blocked' };
  if (/^[a-zA-Z]:|^\\\\|^\/|^~/.test(trimmed)) return { ok: false, reason: 'Absolute, drive, UNC or home path blocked' };
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return { ok: false, reason: 'URI scheme blocked' };

  let decoded = trimmed;
  for (let i = 0; i < 3; i++) {
    if (decoded.includes('..') || decoded.includes('\\')) return { ok: false, reason: 'Traversal or backslash blocked' };
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch {
      return { ok: false, reason: 'Malformed percent-encoding blocked' };
    }
  }
  if (/[\x00-\x1f\x7f]|\\|\.\./.test(decoded)) return { ok: false, reason: 'Decoded traversal/control char blocked' };
  if (!/^(ropa|policies|templates|training|audit)\/[a-zA-Z0-9._-]+\.(csv|json|xlsx|docx|pdf|md)$/.test(decoded)) {
    return { ok: false, reason: 'Path outside approved DPDP deliverable folders or extensions' };
  }
  return { ok: true, normalized: decoded };
}

/**
 * Bounded-visit (<= 2,000 nodes, depth <= 10) active-stack DAG-safe India DPDP Act 2023 PII validator.
 * Allows clean shared-reference DAGs; blocks cycles, __proto__, Aadhaar, Indian PAN, emails, +91 phones & minor PII keys.
 */
const DISALLOWED_DPDP_KEYS = new Set([
  'aadhaar', 'aadhar', 'pan', 'pan_number', 'child_name', 'student_name', 'school_roll_no',
  'guardian_phone', 'donor_pan', 'mobile', 'phone', 'email', 'bank_account', 'home_address'
]);
const AADHAAR_RE = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/;
const PAN_RE = /\b[A-Z]{5}\d{4}[A-Z]\b/;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const IN_PHONE_RE = /(?:\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/;
const MAX_NODES = 2000;
const MAX_DEPTH = 10;

export function validateDpdpRecord(payload) {
  const issues = [];
  let visited = 0;
  const activeStack = new Set();

  function walk(node, depth, pathStr) {
    visited += 1;
    if (visited > MAX_NODES) {
      issues.push(`Node visit cap (${MAX_NODES}) exceeded at ${pathStr}`);
      return;
    }
    if (depth > MAX_DEPTH) {
      issues.push(`Nesting depth cap (${MAX_DEPTH}) exceeded at ${pathStr}`);
      return;
    }
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
      if (AADHAAR_RE.test(node)) issues.push(`12-digit Aadhaar pattern blocked at ${pathStr}`);
      if (PAN_RE.test(node)) issues.push(`Indian PAN pattern blocked at ${pathStr}`);
      if (EMAIL_RE.test(node)) issues.push(`Email PII blocked at ${pathStr}`);
      if (IN_PHONE_RE.test(node)) issues.push(`Indian phone number blocked at ${pathStr}`);
      return;
    }
    if (typeof node !== 'object') return;
    if (activeStack.has(node)) {
      issues.push(`Circular reference blocked at ${pathStr}`);
      return;
    }
    activeStack.add(node);
    try {
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) {
          walk(node[i], depth + 1, `${pathStr}[${i}]`);
          if (visited > MAX_NODES) break;
        }
      } else {
        for (const k of Object.keys(node)) {
          if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
            issues.push(`Prototype-pollution key '${k}' blocked at ${pathStr}`);
            continue;
          }
          if (DISALLOWED_DPDP_KEYS.has(k.toLowerCase())) {
            issues.push(`Disallowed DPDP/child PII key '${k}' at ${pathStr}.${k}`);
          }
          walk(node[k], depth + 1, `${pathStr}.${k}`);
          if (visited > MAX_NODES) break;
        }
      }
    } finally {
      activeStack.delete(node);
    }
  }

  walk(payload, 0, '$');
  return { ok: issues.length === 0, visited, issues };
}

/**
 * OWASP CSV formula-injection neutraliser (guards =, +, -, @, |, tab, CR, whitespace-prefixed & hostile non-primitives).
 */
export function neutralizeCsvCell(value) {
  let raw;
  if (value === null || value === undefined) {
    raw = '';
  } else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    raw = String(value);
  } else {
    try {
      raw = JSON.stringify(value) ?? '';
    } catch {
      raw = '[Object]';
    }
  }
  const safe = /^[\s\t\r\n]*[=+\-@|]|^[\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildDpdpRoadmapCsv() {
  const header = ['Code', 'Timing', 'Milestone', 'Deliverables', 'Days', 'Rate_USD', 'Fee_USD']
    .map(neutralizeCsvCell)
    .join(',');
  const rows = ENGAGEMENT_PHASES.map((p) =>
    [p.code, p.timing, p.milestone, p.deliverables, p.days, p.rateUsd, p.feeUsd]
      .map(neutralizeCsvCell)
      .join(',')
  );
  return [header, ...rows].join('\n');
}
