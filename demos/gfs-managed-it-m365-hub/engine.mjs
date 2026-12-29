// Pure deterministic engine for Demo #61:
// Girls Friendly Society (Charity 1054310) — Remote Managed IT, M365 & Security Hub
// Grounded verbatim in Tender-for-IT-Support-December-2026-FINAL.docx (Due 6 Jan 2027 09:00 GMT).

export const GFS_DEPARTMENTS = Object.freeze([
  { id: 'finance', name: 'Finance & Support Services', laptops: 5, m365Bp: 5, teamsPrem: 1, sensitivity: 'Finance / Payroll / HR', pos: { x: 120, y: 66 } },
  { id: 'delivery', name: 'Delivery (Girls Groups)', laptops: 9, m365Bp: 8, teamsPrem: 0, sensitivity: 'Safeguarding-Restricted', pos: { x: 380, y: 54 } },
  { id: 'fundraising', name: 'Fundraising & Comms', laptops: 5, m365Bp: 4, teamsPrem: 0, sensitivity: 'Donor CRM / UK GDPR', pos: { x: 640, y: 66 } },
  { id: 'impact', name: 'Development & Impact', laptops: 5, m365Bp: 4, teamsPrem: 0, sensitivity: 'Programme Analytics', pos: { x: 175, y: 274 } },
  { id: 'exec', name: 'Executive Office', laptops: 3, m365Bp: 3, teamsPrem: 0, sensitivity: 'Trustee / Governance', pos: { x: 585, y: 274 } },
]);

export const CONTRACT_TERMS = Object.freeze({
  yr1: { id: 'yr1', label: '1-Year Term (Flexible)', years: 1, monthlyBaseGbp: 790, onboardingGbp: 1440, discountPct: 0, cpiCap: 'Annual review (CPI cap 3%)' },
  yr2: { id: 'yr2', label: '2-Year Term (5% Saving)', years: 2, monthlyBaseGbp: 750, onboardingGbp: 1080, discountPct: 5, cpiCap: '0% increase Yr 2' },
  yr3: { id: 'yr3', label: '3-Year Term (10% Saving — Recommended)', years: 3, monthlyBaseGbp: 710, onboardingGbp: 720, discountPct: 10, cpiCap: '0% Yrs 1–2; CPI <= 3% Yr 3' },
});

export const SLA_TIERS = Object.freeze([
  { id: 'p1', priority: 'P1 — Critical', scope: 'M365 tenant outage, suspected security/phishing breach, SharePoint data-loss event', response: '15 mins (incl. UK afternoon P1 pager)', targetFix: '4 business hours', escalation: 'Immediate Principal + GFS DPO / Nic Shoults' },
  { id: 'p2', priority: 'P2 — High', scope: 'Staff laptop unusable, MFA lockout blocking group delivery, Backupify job failure', response: '1 business hour', targetFix: '8 business hours (same/next day)', escalation: 'Principal Engineer remote session + Autopilot swap' },
  { id: 'p3', priority: 'P3 — Standard', scope: 'M365 app error, Teams/SharePoint permissions, printer/peripheral setup, licence change', response: '4 business hours', targetFix: '2 business days', escalation: 'Scheduled remote screen-share clinic' },
  { id: 'p4', priority: 'P4 — Planned', scope: 'New starter Autopilot laptop build, leaver offboarding, quarterly licence/security review', response: '1 business day', targetFix: '3 business days (or agreed start date)', escalation: 'Monthly service review tracker' },
]);

export const CROSSOVER_PHASES = Object.freeze([
  { phase: 'Month 1 (Mar 2027)', title: 'Discovery, Incumbent Handover & Audit', outputs: 'Full asset register (27 laptops), M365 tenant & Entra ID security baseline, Datto Backupify restore audit, Sophos contract exit review.' },
  { phase: 'Month 2 (Apr 2027)', title: 'Intune Autopilot, Defender & Safeguarding RBAC', outputs: 'Enrol all 27 laptops into Intune MDM + BitLocker key escrow, configure least-privilege Safeguarding boundaries, validate Defender for Business parity.' },
  { phase: 'Month 3 (May 2027)', title: 'Staff Onboarding, Dry-Run & Go-Live Readiness', outputs: 'Staff helpdesk & phishing micro-training across all 5 departments, UK VoIP/email/Teams ticket test, disaster-recovery drill, 1 June 2027 cutover sign-off.' },
]);

export const INCLUDED_VS_EXTRA = Object.freeze([
  { item: 'Remote Helpdesk (UK VoIP Phone, Email & Teams Ticket)', status: 'Included', note: 'Unlimited standard support tickets across 27 base devices (up to 30 users)' },
  { item: 'Microsoft 365 Admin, Licensing & Quarterly Optimisation', status: 'Included', note: 'User provisioning, SharePoint/Teams governance, Nonprofit grant audit' },
  { item: 'Endpoint Patching, BitLocker Encryption & Defender/Sophos Mgmt', status: 'Included', note: 'Automated Windows/macOS updates, vulnerability alerts, incident triage' },
  { item: 'Datto Backupify Daily Monitoring & Quarterly Restore Drills', status: 'Included', note: 'Verified SharePoint/Exchange/OneDrive recovery + auditor evidence pack' },
  { item: 'Proactive Quarterly Service Reviews & Board IT Roadmap', status: 'Included', note: 'SLA metrics, cost-saving licence review, cyber posture report to Nic Shoults' },
  { item: 'New Starter Additional Devices (> 27 Base Laptops)', status: 'Extra (£24/mo)', note: 'Pro-rated per additional laptop; includes Intune Autopilot enrolment' },
  { item: 'Physical Hardware Purchase / UK Courier / OEM Repair', status: 'Pass-Through (0%)', note: 'Direct UK VAT-registered distributor drop-ship billed at actual invoice (0% markup)' },
  { item: 'Major Out-of-Scope Projects (e.g. CRM Rebuild / Web Dev)', status: 'Extra (£65/hr)', note: 'Pre-quoted fixed-price or £65/hr only with prior written approval from GFS' },
]);

export const WCAG_CONTRAST_PAIRS = Object.freeze([
  { label: 'Deep GFS Plum Ink on White', fg: '#230747', bg: '#FFFFFF' },
  { label: 'Deep GFS Plum Ink on Lilac Stone', fg: '#230747', bg: '#F7F5FA' },
  { label: 'GFS Brand Plum on White', fg: '#330968', bg: '#FFFFFF' },
  { label: 'GFS Deep Teal on White', fg: '#004A59', bg: '#FFFFFF' },
  { label: 'GFS Berry Accent on White', fg: '#7A1C4B', bg: '#FFFFFF' },
  { label: 'GFS Botanical Green on White', fg: '#145335', bg: '#FFFFFF' },
  { label: 'White Text on Deep GFS Plum', fg: '#FFFFFF', bg: '#230747' },
]);

export function relativeLuminance(hex) {
  const clean = String(hex || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new Error(`Invalid hex color: ${hex}`);
  const rgb = [0, 2, 4].map((i) => {
    const c = parseInt(clean.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

export function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

export function auditWcagPalette() {
  const results = WCAG_CONTRAST_PAIRS.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, passAA: ratio >= 4.5, passAAA: ratio >= 7.0 };
  });
  return {
    allAAA: results.every((r) => r.passAAA),
    minRatio: Math.min(...results.map((r) => r.ratio)),
    maxRatio: Math.max(...results.map((r) => r.ratio)),
    results,
  };
}

export function calculateGfsTco({
  termId = 'yr3',
  laptopCount = 27,
  consolidateSophos = true,
  useNonprofitGrants = true,
} = {}) {
  const term = CONTRACT_TERMS[termId] || CONTRACT_TERMS.yr3;
  const laptops = Math.max(27, Math.min(60, Math.round(Number(laptopCount) || 27)));
  const extraLaptops = Math.max(0, laptops - 27);
  const monthlyManagedGbp = term.monthlyBaseGbp + (extraLaptops * 24);
  const annualManagedGbp = monthlyManagedGbp * 12;
  const totalManagedOverTermGbp = (annualManagedGbp * term.years) + term.onboardingGbp;

  // Benchmark comparison: typical UK VAT-registered MSP at £38/device/mo + 20% non-reclaimable charity VAT
  const ukMspMonthlyGrossGbp = Math.round(laptops * 38 * 1.2);
  const ukMspTermGrossGbp = (ukMspMonthlyGrossGbp * 12 * term.years) + 1800;
  const managedSavingsVsUkMspGbp = Math.max(0, ukMspTermGrossGbp - totalManagedOverTermGbp);

  // Direct charity licensing estimate (pass-through at 0% markup, paid directly by GFS):
  // 24 M365 BP (10 free nonprofit grant + 14 @ £4.50/mo vs commercial £18.10/mo), 1 Teams Premium (£8/mo), Datto Backupify (£65/mo), Sophos (£4.50/laptop/mo)
  const bpUsers = Math.max(24, laptops - 3);
  const m365MonthlyGbp = useNonprofitGrants
    ? Math.max(0, bpUsers - 10) * 4.5
    : bpUsers * 4.5;
  const sophosMonthlyGbp = consolidateSophos ? 0 : laptops * 4.5;
  const backupifyMonthlyGbp = 65;
  const teamsPremMonthlyGbp = 8;
  const directLicenceAnnualGbp = Math.round((m365MonthlyGbp + sophosMonthlyGbp + backupifyMonthlyGbp + teamsPremMonthlyGbp) * 12);

  const sophosAnnualSavingGbp = consolidateSophos ? Math.round(laptops * 4.5 * 12) : 0;
  const grantAnnualSavingGbp = useNonprofitGrants ? Math.round(10 * 4.5 * 12) : 0;
  const totalLicenceOptimisationTermGbp = (sophosAnnualSavingGbp + grantAnnualSavingGbp) * term.years;

  // 0% supplier UK VAT saving on our own managed fee compared to 20% UK VAT
  const vatReliefTermGbp = Math.round(totalManagedOverTermGbp * 0.20);

  return {
    term,
    laptops,
    extraLaptops,
    monthlyManagedGbp,
    perDeviceMonthlyGbp: Number((monthlyManagedGbp / laptops).toFixed(2)),
    annualManagedGbp,
    onboardingGbp: term.onboardingGbp,
    totalManagedOverTermGbp,
    directLicenceAnnualGbp,
    sophosAnnualSavingGbp,
    grantAnnualSavingGbp,
    totalLicenceOptimisationTermGbp,
    vatReliefTermGbp,
    managedSavingsVsUkMspGbp,
    combinedTermAdvantageGbp: managedSavingsVsUkMspGbp + totalLicenceOptimisationTermGbp,
  };
}

export function reconcileEstateCounts() {
  const totalLaptops = GFS_DEPARTMENTS.reduce((a, d) => a + d.laptops, 0);
  const totalM365Bp = GFS_DEPARTMENTS.reduce((a, d) => a + d.m365Bp, 0);
  const totalTeamsPrem = GFS_DEPARTMENTS.reduce((a, d) => a + d.teamsPrem, 0);
  return { totalLaptops, totalM365Bp, totalTeamsPrem, departmentCount: GFS_DEPARTMENTS.length };
}

// --- SECURITY & SAFEGUARDING GUARDS (FAIL-CLOSED) ---

export function neutralizeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  const raw = typeof value === 'object' ? JSON.stringify(value) : String(value);
  const cleaned = raw.replace(/\r\n/g, ' ').replace(/[\r\n]/g, ' ');
  const trimmedStart = cleaned.replace(/^[\t\v\f\u00A0\s]+/, '');
  const dangerous = /^[=+\-@\t\r]/.test(cleaned) || /^[=+\-@]/.test(trimmedStart);
  const safe = dangerous ? `'${cleaned}` : cleaned;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildSlaBudgetCsv(tco) {
  const header = ['Category', 'Detail', 'Term', 'Amount (GBP Incl. VAT)', 'VAT Treatment'];
  const rows = [
    ['Managed Support Fee', `${tco.laptops} laptops (${tco.perDeviceMonthlyGbp} GBP/device/mo)`, tco.term.label, tco.annualManagedGbp, '0% Supplier UK VAT'],
    ['Crossover & Onboarding', '1 Mar - 31 May 2027 (Intune Autopilot + Defender + Audit)', 'One-off', tco.onboardingGbp, '0% Supplier UK VAT'],
    ['Managed Term Total', `Fixed support + onboarding over ${tco.term.years} year(s)`, `${tco.term.years} Year(s)`, tco.totalManagedOverTermGbp, '0% Supplier UK VAT'],
    ['Direct Charity Licences (Est.)', 'M365 Business Premium + Teams Prem + Datto Backupify', 'Annual Direct Pass-Through', tco.directLicenceAnnualGbp, '0% Studio Markup'],
    ['Sophos Consolidation Saving', 'Replacing Sophos with included M365 Defender for Business', 'Annual Saving', tco.sophosAnnualSavingGbp, 'Licence Optimisation'],
    ['Nonprofit Grant Saving', '10 Free Microsoft Nonprofit M365 Business Premium Grants', 'Annual Saving', tco.grantAnnualSavingGbp, 'Charity Grant'],
  ];
  return [header, ...rows].map((r) => r.map(neutralizeCsvCell).join(',')).join('\n');
}

export function isSafeTicketAttachment(inputPath) {
  if (typeof inputPath !== 'string' || inputPath.length === 0 || inputPath.length > 260) return false;
  if (/[\0\r\n]/.test(inputPath)) return false;
  let decoded = inputPath;
  try {
    for (let i = 0; i < 3; i += 1) {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    }
  } catch {
    return false;
  }
  const normalized = decoded.replace(/\\/g, '/');
  if (/^[a-zA-Z]:|^\/|^~|^[a-zA-Z][a-zA-Z0-9+.-]*:/i.test(normalized)) return false;
  if (normalized.includes('..') || normalized.includes('//')) return false;
  if (!/^[a-zA-Z0-9._/-]+$/.test(normalized)) return false;
  return /\.(png|jpg|jpeg|pdf|csv|json|txt|log)$/i.test(normalized);
}

const POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_NODES = 2000;
const MAX_DEPTH = 10;

export function validateBoundedObject(root) {
  let visited = 0;
  const active = new WeakSet();
  function walk(node, depth) {
    if (depth > MAX_DEPTH) return { ok: false, reason: `Maximum nesting depth (${MAX_DEPTH}) exceeded` };
    if (node === null || typeof node !== 'object') return { ok: true };
    visited += 1;
    if (visited > MAX_NODES) return { ok: false, reason: `Maximum payload node count (${MAX_NODES}) exceeded` };
    if (active.has(node)) return { ok: false, reason: 'Circular object reference blocked' };
    active.add(node);
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        const r = walk(node[i], depth + 1);
        if (!r.ok) { active.delete(node); return r; }
      }
    } else {
      for (const k of Object.keys(node)) {
        if (POISON_KEYS.has(k)) { active.delete(node); return { ok: false, reason: `Prototype pollution key blocked: ${k}` }; }
        const r = walk(node[k], depth + 1);
        if (!r.ok) { active.delete(node); return r; }
      }
    }
    active.delete(node);
    return { ok: true };
  }
  return walk(root, 0);
}

const SAFEGUARDING_PII_RX = /^(child|girl|youngPerson|parent|carer|volunteer|donor|safeguarding).*(name|dob|address|email|phone|mobile|notes|id)|^(homeAddress|personalPhone|personalEmail|dbsNumber|nationalInsurance)$/i;

export function scrubUkPii(text) {
  return String(text || '')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[REDACTED_EMAIL]')
    .replace(/\b(?:GIR\s?0AA|[A-PR-UWYZ][A-HK-Y]?\d[A-Z\d]?\s?\d[ABD-HJLN-UW-Z]{2})\b/gi, '[REDACTED_UK_POSTCODE]')
    .replace(/(?:\+44\s?7\d{3}|\b07\d{3})[\s.-]?\d{3}[\s.-]?\d{3}\b/g, '[REDACTED_UK_MOBILE]');
}

export function validateSupportTicketPayload(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (e) {
    return { ok: false, error: `Invalid JSON: ${e.message}` };
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Ticket payload root must be a JSON object' };
  }
  const guard = validateBoundedObject(parsed);
  if (!guard.ok) return { ok: false, error: guard.reason };

  if (typeof parsed.ticketId !== 'string' || !/^GFS-\d{4}$/.test(parsed.ticketId)) {
    return { ok: false, error: 'ticketId must match GFS-0000 format' };
  }
  if (parsed.attachment && !isSafeTicketAttachment(parsed.attachment)) {
    return { ok: false, error: `Unsafe ticket attachment path blocked: ${parsed.attachment}` };
  }
  if (parsed.sharepointSite && /safeguarding/i.test(String(parsed.sharepointSite)) && !parsed.dpoBreakGlassApproved) {
    return { ok: false, error: 'Least-privilege safeguarding block: access to Safeguarding SharePoint requires explicit GFS DPO break-glass approval' };
  }

  const strippedFields = [];
  const clean = {};
  for (const [k, v] of Object.entries(parsed)) {
    if (SAFEGUARDING_PII_RX.test(k)) {
      strippedFields.push(k);
      continue;
    }
    clean[k] = typeof v === 'string' ? scrubUkPii(v) : v;
  }

  const sla = SLA_TIERS.find((s) => s.id === String(clean.priority || 'p2').toLowerCase()) || SLA_TIERS[1];
  return { ok: true, strippedFields, sanitized: clean, matchedSla: sla };
}
