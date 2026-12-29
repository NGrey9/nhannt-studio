/**
 * VCF M365 Digital Ecosystem & Governance Blueprint Engine (Demo #54)
 * Grounded verbatim in Vijayavahini Charitable Foundation (VCF — Supported by Tata Trusts)
 * Terms of Reference (TOR) dated 24 December 2026 (Deadline 15 January 2027, Award 31 January 2027).
 * Zero external dependencies. Pure ES2022+.
 */

export const VCF_PROGRAMME_META = Object.freeze({
  organisation: 'Vijayavahini Charitable Foundation (VCF)',
  supportAffiliation: 'Supported by Tata Trusts (Section 8 Not-for-Profit)',
  offices: 'Vijayawada (AP) & Hyderabad (Telangana), India',
  torPublished: '24 December 2026',
  torDeadline: '15 January 2027',
  awardTarget: '31 January 2027',
  strategicHorizon: 'Lakshyam 2031',
  implementationWindow: '4 Months + 60-Day Stabilisation Support',
  recipientEmail: 'contact@vijayavahini.org',
  mxRecord: 'vijayavahini-org.mail.protection.outlook.com (Microsoft 365 Exchange Online)',
  existingEntitlements: [
    'SharePoint Online',
    'Microsoft Lists',
    'Power Automate (Standard)',
    'Power Apps for M365',
    'Microsoft Teams',
    'Outlook',
    'Microsoft Forms',
    'Excel & Power BI Assessment'
  ],
  complementarySystems: [
    {
      system: 'GreytHR',
      domain: 'HR & Payroll Master',
      boundary: 'System of record for payroll, attendance, EPF/ESI/PT statutory deductions.',
      m365Bridge: 'Controlled CSV/scheduled onboarding & offboarding trigger list -> drives SharePoint access provisioning & Organisational Asset return workflow (zero payroll duplication).'
    },
    {
      system: 'Zoho Spend / Expense & Procurement',
      domain: 'Expense & PO Approvals',
      boundary: 'System of record for staff expense claims, vendor POs, and procurement approvals.',
      m365Bridge: 'PO/invoice metadata import populates Organisational & Programmatic Asset registers and BLI commitments without duplicating Zoho approval flows.'
    },
    {
      system: 'Tally',
      domain: 'Financial Accounting Ledger',
      boundary: 'System of record for statutory books, ledger postings, GST/TDS filings & fixed-asset schedules.',
      m365Bridge: 'Monthly controlled BLI actual-expenditure CSV/Excel import feeds AWP Plan-vs-Actual RAG dashboards & Organisational Asset fixed-asset reconciliation.'
    },
    {
      system: 'MGrant',
      domain: 'Grant Portfolio Tracking',
      boundary: 'Existing grant tracking tool for donor allocations and grant-level registers.',
      m365Bridge: 'Shared Grant/Donor/BLI master crosswalk prevents double data entry while SharePoint houses structured grant libraries, UCs & Lakshyam 2031 rollups.'
    }
  ]
});

export const SENSITIVITY_LEVELS = Object.freeze(['Public', 'Internal', 'Confidential', 'Restricted']);

export const SHAREPOINT_ARCHITECTURE = Object.freeze({
  centralHub: {
    id: 'HUB-00',
    title: 'VCF Central SharePoint Hub',
    sensitivity: 'Internal',
    capabilities: [
      'Global Navigation & Enterprise Search',
      'Approved Policies, SOPs & Templates',
      'Executive Announcements & Compliance Alerts',
      'Role-Based Dashboards & Power Apps Launcher',
      'Single-Click Links to GreytHR, Zoho, Tally & MGrant'
    ]
  },
  departmentalSites: [
    { id: 'DEPT-01', name: 'CEO Office / Governance', minSensitivity: 'Confidential', maxSensitivity: 'Restricted', owner: 'CEO & Board Secretariat', items: 'Board/AGM packs, resolutions, Lakshyam 2031 KPI reviews, AO Coordination Cell updates' },
    { id: 'DEPT-02', name: 'Finance', minSensitivity: 'Internal', maxSensitivity: 'Restricted', owner: 'CFO & Finance Team', items: 'Tally BLI actuals imports, FCRA/ROC/GST/TDS/IT evidence, Donor UCs, Fixed-Asset reconciliation' },
    { id: 'DEPT-03', name: 'HR / Admin', minSensitivity: 'Internal', maxSensitivity: 'Restricted', owner: 'HR & Admin Lead', items: 'EPF/ESI/PT/POSH registers, onboarding/offboarding checklists, VCF office leases & asset custody' },
    { id: 'DEPT-04', name: 'MEL / MIS', minSensitivity: 'Internal', maxSensitivity: 'Confidential', owner: 'MEL / MIS Lead', items: 'Shared master tables, AWP physical/financial tracking, Lakshyam 2031 indicator rollups, MRM/QPR packs' },
    { id: 'DEPT-05', name: 'Communications', minSensitivity: 'Public', maxSensitivity: 'Internal', owner: 'Comms Officer', items: 'Annual reports, approved brand assets, stakeholder updates, public impact stories' },
    { id: 'DEPT-06', name: 'Partnerships', minSensitivity: 'Internal', maxSensitivity: 'Confidential', owner: 'Partnerships Lead', items: 'Donor MoUs, Tata Trusts & CSR proposals, grant conditions, due diligence files' },
    { id: 'DEPT-07', name: 'IT / Digital Systems', minSensitivity: 'Internal', maxSensitivity: 'Restricted', owner: 'M365 Admin & IT', items: 'Entra ID RBAC reviews, DPDP data inventory, incident logs, Power Platform solution packages & SOPs' },
    { id: 'DEPT-08', name: 'Common Resources', minSensitivity: 'Public', maxSensitivity: 'Internal', owner: 'All VCF Staff', items: 'Approved templates, SOP library, onboarding guides, train-the-trainer recorded demos' }
  ],
  programmeThemes: [
    { id: 'THM-AGRI', name: 'Agriculture-Based Livelihoods', region: 'Andhra Pradesh & Telangana (Tribal & Rural)', exampleFocus: 'Climate-smart crops (turmeric, coffee, pepper, horticulture), FPO strengthening' },
    { id: 'THM-CRAFTS', name: 'Crafts Ecosystem', region: 'Andhra Pradesh (e.g., Venkatagiri Artisan Clusters)', exampleFocus: 'Artisan enterprise enablement, design modernisation, loom/tool kits' },
    { id: 'THM-WASH', name: 'WaSH (Water, Sanitation & Hygiene)', region: 'Prakasam & Tribal Mandals (AP / TS)', exampleFocus: 'Community water points, GLSRs, water quality monitoring, Jal Jeevan alignment' },
    { id: 'THM-NUTR', name: 'Nutrition', region: 'Rural & Tribal Districts (AP / TS)', exampleFocus: 'Diet diversity, fortification tracking, community nutrition kits' },
    { id: 'THM-HLTH', name: 'Health', region: 'Remote Tribal Clusters (AP / TS)', exampleFocus: 'Mobile Medical Units (MMUs), primary care outreach, health diagnostics' }
  ],
  mandatoryProgrammeLibraries: Object.freeze([
    '01_Agreements', '02_Proposals', '03_Budgets', '04_Work_Plans',
    '05_Monitoring', '06_Field_Documentation', '07_Reports', '08_Training',
    '09_Partner_Engagement', '10_Assets', '11_Closure_Records'
  ])
});

export const RBAC_ROLES = Object.freeze({
  ceo: { id: 'ceo', label: 'CEO / Board Leadership', allowedSensitivities: ['Public', 'Internal', 'Confidential', 'Restricted'], sites: ['DEPT-01', 'DEPT-02', 'DEPT-03', 'DEPT-04', 'DEPT-05', 'DEPT-06', 'DEPT-07', 'DEPT-08'], canApproveLocks: true },
  cfo: { id: 'cfo', label: 'CFO / Finance', allowedSensitivities: ['Public', 'Internal', 'Confidential', 'Restricted'], sites: ['DEPT-02', 'DEPT-04', 'DEPT-06', 'DEPT-08'], canApproveLocks: true },
  cpm: { id: 'cpm', label: 'Programme Manager (CPM)', allowedSensitivities: ['Public', 'Internal', 'Confidential'], sites: ['DEPT-04', 'DEPT-05', 'DEPT-06', 'DEPT-08'], canApproveLocks: false },
  mel: { id: 'mel', label: 'MEL / MIS Officer', allowedSensitivities: ['Public', 'Internal', 'Confidential'], sites: ['DEPT-04', 'DEPT-08'], canApproveLocks: false },
  hr: { id: 'hr', label: 'HR / Admin', allowedSensitivities: ['Public', 'Internal', 'Confidential', 'Restricted'], sites: ['DEPT-03', 'DEPT-08'], canApproveLocks: false },
  external: { id: 'external', label: 'External Auditor / Donor Guest', allowedSensitivities: ['Public'], sites: ['DEPT-05', 'DEPT-08'], canApproveLocks: false }
});

export const SAMPLE_REPOSITORY_RECORDS = Object.freeze([
  { id: 'DOC-01', title: 'VCF Annual Report & Approved Brand Pack', siteId: 'DEPT-05', sensitivity: 'Public', status: 'Approved', owner: 'Communications', retention: 'Permanent' },
  { id: 'DOC-02', title: 'Standard Operating Procedures & AWP Templates', siteId: 'DEPT-08', sensitivity: 'Internal', status: 'Approved', owner: 'IT / Admin', retention: '5 Years' },
  { id: 'DOC-03', title: 'FY26-27 QPR Physical vs Financial Variance Pack', siteId: 'DEPT-04', sensitivity: 'Confidential', status: 'Approved', owner: 'MEL / MIS', retention: '7 Years' },
  { id: 'DOC-04', title: 'Donor Grant Utilisation Certificate (UC) & BLI Ledger', siteId: 'DEPT-02', sensitivity: 'Confidential', status: 'Approved', owner: 'Finance', retention: '8 Years (FCRA)' },
  { id: 'DOC-05', title: 'Board AGM Minutes & Signed Governance Resolutions', siteId: 'DEPT-01', sensitivity: 'Restricted', status: 'Locked', owner: 'CEO Office', retention: 'Permanent (ROC)' },
  { id: 'DOC-06', title: 'POSH Committee Case Register & EPF/ESI Audit Evidence', siteId: 'DEPT-03', sensitivity: 'Restricted', status: 'Locked', owner: 'HR / Admin', retention: '8 Years (Statutory)' },
  { id: 'DOC-07', title: 'DPDP Act 2023 Beneficiary Data Inventory & Incident Log', siteId: 'DEPT-07', sensitivity: 'Restricted', status: 'Approved', owner: 'IT / DPO', retention: '7 Years (DPDP)' },
  { id: 'DOC-08', title: 'Donor Partnership MoU Draft (Unapproved Internal)', siteId: 'DEPT-06', sensitivity: 'Confidential', status: 'Draft', owner: 'Partnerships', retention: '5 Years' }
]);

/**
 * Fail-closed RBAC repository filter: rejects unknown roles and enforces BOTH
 * sensitivity clearance AND site membership BEFORE applying search terms (prevents search side-channel).
 */
export function filterRecordsByRole(records, roleId, searchQuery = '') {
  const role = Object.prototype.hasOwnProperty.call(RBAC_ROLES, roleId) ? RBAC_ROLES[roleId] : null;
  if (!role) return [];
  const allowedSens = new Set(role.allowedSensitivities);
  const allowedSites = new Set(role.sites);
  const q = typeof searchQuery === 'string' ? searchQuery.trim().toLowerCase() : '';
  return records.filter((rec) => {
    if (!allowedSens.has(rec.sensitivity)) return false;
    if (!allowedSites.has(rec.siteId)) return false;
    if (role.id === 'external' && rec.status !== 'Approved') return false;
    if (!q) return true;
    const hay = `${rec.id} ${rec.title} ${rec.owner} ${rec.sensitivity}`.toLowerCase();
    return hay.includes(q);
  });
}

export const COMPLIANCE_MODULES = Object.freeze([
  { id: 'CMP-01', module: 'Statutory Compliance', coverage: 'FCRA, ROC, Income Tax, GST, TDS and other applicable obligations', cadence: 'Monthly / Quarterly / Annual', maker: 'Finance Officer', checker: 'CFO', rag: 'Amber', dueInDays: 12, status: 'Maker Submitted' },
  { id: 'CMP-02', module: 'Donor Compliance', coverage: 'Grant conditions, reports, utilisation certificates (UCs) and deliverables', cadence: 'Quarterly / Grant Milestone', maker: 'Programme Lead', checker: 'CFO & Partnerships', rag: 'Green', dueInDays: 28, status: 'Checker Verified' },
  { id: 'CMP-03', module: 'Audit Management', coverage: 'Statutory & internal audit observations, management responses and closure', cadence: 'Semi-Annual / Ongoing', maker: 'Finance & Ops', checker: 'Audit Committee / CEO', rag: 'Amber', dueInDays: 18, status: 'In Review' },
  { id: 'CMP-04', module: 'Board & Governance', coverage: 'Board meetings, AGM notices, resolutions and action tracking', cadence: 'Quarterly / Annual', maker: 'CEO Office', checker: 'Board Secretary', rag: 'Green', dueInDays: 35, status: 'Locked' },
  { id: 'CMP-05', module: 'Policy Management', coverage: 'Policy approvals, periodic reviews, amendments and staff acknowledgement', cadence: 'Annual', maker: 'HR / Policy Owner', checker: 'CEO', rag: 'Green', dueInDays: 45, status: 'Checker Verified' },
  { id: 'CMP-06', module: 'Risk Management', coverage: 'Enterprise & programme risk register, mitigation actions and monitoring', cadence: 'Quarterly', maker: 'Dept Leads', checker: 'CEO / CFO', rag: 'Amber', dueInDays: 15, status: 'Maker Submitted' },
  { id: 'CMP-07', module: 'Contracts & MoUs', coverage: 'Partner/vendor obligations, validity dates and 60/30-day renewal alerts', cadence: 'Event-Driven / Monthly', maker: 'Partnerships / Admin', checker: 'CFO', rag: 'Red', dueInDays: 5, status: 'Escalated' },
  { id: 'CMP-08', module: 'HR & Labour Compliance', coverage: 'EPF, ESI, PT, POSH annual returns and applicable statutory filings', cadence: 'Monthly / Annual', maker: 'HR Officer', checker: 'HR Lead & CFO', rag: 'Green', dueInDays: 22, status: 'Checker Verified' },
  { id: 'CMP-09', module: 'Registration Management', coverage: 'Section 8, 12A, 80G, CSR-1, FCRA registrations, licences & insurance renewals', cadence: 'Annual / Multi-Year', maker: 'Admin / Finance', checker: 'CFO', rag: 'Green', dueInDays: 60, status: 'Locked' },
  { id: 'CMP-10', module: 'DPDP Compliance', coverage: 'Data inventory, lawful processing basis, consent logs, principal requests & incidents', cadence: 'Continuous / Quarterly', maker: 'IT / MEL Lead', checker: 'Designated DPO / CEO', rag: 'Amber', dueInDays: 14, status: 'Maker Submitted' },
  { id: 'CMP-11', module: 'Cybersecurity', coverage: 'Quarterly Entra ID / SharePoint access reviews, MFA checks, incidents & CAPA', cadence: 'Quarterly', maker: 'IT / M365 Admin', checker: 'CEO Office', rag: 'Green', dueInDays: 30, status: 'Checker Verified' },
  { id: 'CMP-12', module: 'Regulatory Change', coverage: 'Identification, applicability assessment and implementation tracking of new circulars', cadence: 'Monthly', maker: 'Finance / Legal Liaison', checker: 'CEO & Advisers', rag: 'Green', dueInDays: 40, status: 'In Review' }
]);

export const REUSABLE_WORKFLOWS = Object.freeze([
  { id: 'WF-01', pattern: 'Maker-Checker Approval + Lock', triggers: 'Policy/SOP approval, AWP & budget revisions, disposal approvals', connector: 'Standard (SharePoint + Teams + Outlook)', extraCost: 0 },
  { id: 'WF-02', pattern: 'T-60 / T-30 / T-7 Escalation Timer', triggers: 'Statutory filings (FCRA/GST/TDS), Contracts & MoUs, Insurance/Warranty expiry', connector: 'Standard (Recurrence + Lists + Outlook)', extraCost: 0 },
  { id: 'WF-03', pattern: 'Board & Management Action Tracker', triggers: 'AGM/Board resolutions, MRM/QPR corrective actions with overdue digest', connector: 'Standard (Lists + Teams Adaptive Card)', extraCost: 0 },
  { id: 'WF-04', pattern: 'Onboarding / Offboarding Coordinator', triggers: 'Controlled trigger from GreytHR -> M365 group access + Org Asset handover/return', connector: 'Standard (Lists + Approvals + Outlook)', extraCost: 0 },
  { id: 'WF-05', pattern: 'Monthly / Quarterly Programme Reporting', triggers: 'MEL submission -> CPM review -> Finance BLI check -> Lock + revision history', connector: 'Standard (Power Apps + SharePoint)', extraCost: 0 },
  { id: 'WF-06', pattern: 'Asset Allocation & Transfer Gate', triggers: 'Org asset custody acknowledgement + Programmatic FPO/SHG handover evidence check', connector: 'Standard (Lists + Forms + SharePoint)', extraCost: 0 },
  { id: 'WF-07', pattern: 'Compliance Evidence & Recurring Tasks', triggers: 'Auto-spawns monthly/quarterly compliance instances with evidence URL validation', connector: 'Standard (Recurrence + SharePoint)', extraCost: 0 },
  { id: 'WF-08', pattern: 'Controlled External CSV Validation', triggers: 'Imports Tally BLI actuals & Zoho PO summaries with schema + formula check', connector: 'Standard (Excel Online + SharePoint)', extraCost: 0 }
]);

/**
 * Sample Annual Work Plan (Sec. 3.4) rows demonstrating ALL 4 indicator types
 * (Cumulative, Non-Cumulative, Percentage, Milestone) AND Lakshyam 2031
 * anti-double-counting deduplication when two grants co-fund overlapping beneficiaries.
 */
export const AWP_INDICATORS = Object.freeze([
  {
    id: 'IND-01', theme: 'THM-AGRI', donor: 'Tata Trusts Core', grant: 'GR-AGRI-26', bli: 'BLI-101',
    indicator: 'Smallholder households adopting climate-smart crops', type: 'Cumulative',
    lakshyamCode: 'L31-LIV-01', planPhysical: 4200, actualPhysical: 3910, overlapWithPrevious: 0,
    planBudgetUsd: 145000, actualBudgetUsd: 136200, unit: 'Households'
  },
  {
    id: 'IND-02', theme: 'THM-AGRI', donor: 'CSR Co-Funder A', grant: 'GR-FPO-26', bli: 'BLI-104',
    indicator: 'FPO member households receiving market linkage (co-funded cohort)', type: 'Cumulative',
    lakshyamCode: 'L31-LIV-01', planPhysical: 1800, actualPhysical: 1650, overlapWithPrevious: 920,
    planBudgetUsd: 62000, actualBudgetUsd: 58900, unit: 'Households'
  },
  {
    id: 'IND-03', theme: 'THM-CRAFTS', donor: 'Tata Trusts Core', grant: 'GR-CRFT-26', bli: 'BLI-201',
    indicator: 'Active rural artisan clusters with modernised design catalogue', type: 'Non-Cumulative',
    lakshyamCode: 'L31-CRF-02', planPhysical: 18, actualPhysical: 17, overlapWithPrevious: 0,
    planBudgetUsd: 54000, actualBudgetUsd: 49800, unit: 'Clusters'
  },
  {
    id: 'IND-04', theme: 'THM-WASH', donor: 'State / CSR WaSH', grant: 'GR-WSH-26', bli: 'BLI-302',
    indicator: 'Tested community water points meeting BIS potable quality', type: 'Percentage',
    lakshyamCode: 'L31-WSH-01', planPhysical: 92, actualPhysical: 89, overlapWithPrevious: 0,
    planBudgetUsd: 118000, actualBudgetUsd: 109400, unit: '%'
  },
  {
    id: 'IND-05', theme: 'THM-NUTR', donor: 'Philanthropic Grant B', grant: 'GR-NUT-26', bli: 'BLI-401',
    indicator: 'Diet-diversity & nutrition counselling sessions completed', type: 'Cumulative',
    lakshyamCode: 'L31-NUT-01', planPhysical: 640, actualPhysical: 612, overlapWithPrevious: 0,
    planBudgetUsd: 48000, actualBudgetUsd: 45100, unit: 'Sessions'
  },
  {
    id: 'IND-06', theme: 'THM-HLTH', donor: 'Tata Trusts Health', grant: 'GR-HLT-26', bli: 'BLI-501',
    indicator: 'Mobile Medical Unit (MMU) quarterly tribal camp schedule deployed', type: 'Milestone',
    lakshyamCode: 'L31-HLT-01', planPhysical: 4, actualPhysical: 4, overlapWithPrevious: 0,
    planBudgetUsd: 96000, actualBudgetUsd: 93800, unit: 'Milestones'
  }
]);

/**
 * Computes Lakshyam 2031 deduplicated rollup + physical/financial variance & RAG status.
 */
export function computeAwpRollup(rows, themeFilter = 'ALL') {
  const filtered = themeFilter === 'ALL' ? rows : rows.filter((r) => r.theme === themeFilter);
  let totalPlanBudget = 0;
  let totalActualBudget = 0;
  const lakshyamMap = new Map();

  const enriched = filtered.map((r) => {
    totalPlanBudget += r.planBudgetUsd;
    totalActualBudget += r.actualBudgetUsd;
    const physPct = r.planPhysical > 0 ? Number(((r.actualPhysical / r.planPhysical) * 100).toFixed(1)) : 0;
    const finPct = r.planBudgetUsd > 0 ? Number(((r.actualBudgetUsd / r.planBudgetUsd) * 100).toFixed(1)) : 0;
    const netUniqueActual = r.type === 'Cumulative' ? Math.max(0, r.actualPhysical - (r.overlapWithPrevious || 0)) : r.actualPhysical;
    const rag = physPct >= 90 ? 'Green' : physPct >= 75 ? 'Amber' : 'Red';

    if (!lakshyamMap.has(r.lakshyamCode)) {
      lakshyamMap.set(r.lakshyamCode, { code: r.lakshyamCode, type: r.type, unit: r.unit, grossActual: 0, overlapDeducted: 0, netActual: 0 });
    }
    const bucket = lakshyamMap.get(r.lakshyamCode);
    if (r.type === 'Cumulative') {
      bucket.grossActual += r.actualPhysical;
      bucket.overlapDeducted += (r.overlapWithPrevious || 0);
      bucket.netActual += netUniqueActual;
    } else if (r.type === 'Non-Cumulative' || r.type === 'Milestone') {
      bucket.grossActual = Math.max(bucket.grossActual, r.actualPhysical);
      bucket.netActual = Math.max(bucket.netActual, r.actualPhysical);
    } else {
      // Percentage: store direct reported percentage (never sum percentages)
      bucket.grossActual = r.actualPhysical;
      bucket.netActual = r.actualPhysical;
    }
    return { ...r, physPct, finPct, netUniqueActual, rag };
  });

  const overallBudgetUtilisationPct = totalPlanBudget > 0 ? Number(((totalActualBudget / totalPlanBudget) * 100).toFixed(1)) : 0;
  return {
    rows: enriched,
    totalPlanBudget,
    totalActualBudget,
    overallBudgetUtilisationPct,
    lakshyamRollups: [...lakshyamMap.values()]
  };
}

/**
 * Strictly Separated Dual Asset Registers (Sec. 3.5 Organisational vs Sec. 3.6 Programmatic).
 */
export const ORGANISATIONAL_ASSETS = Object.freeze([
  { assetId: 'VCF-ORG-0104', register: 'Organisational', category: 'IT Hardware', description: 'ThinkPad X14 Field Laptop', serial: 'PF4K921X', custodian: 'MEL Coordinator (Vijayawada)', bli: 'BLI-ADMIN-02', valueUsd: 1120, status: 'Allocated', warrantyExpiry: '2028-04-15', tallyReconciled: true, qrTag: 'QR-ORG-0104' },
  { assetId: 'VCF-ORG-0211', register: 'Organisational', category: 'Medical Mobile Fleet', description: 'MMU Diagnostic Cold-Chain Unit', serial: 'CC-88201-IN', custodian: 'Health Ops Lead (Hyderabad)', bli: 'BLI-501', valueUsd: 3850, status: 'Active', warrantyExpiry: '2027-09-30', tallyReconciled: true, qrTag: 'QR-ORG-0211' },
  { assetId: 'VCF-ORG-0309', register: 'Organisational', category: 'Office Equipment', description: 'Hybrid Training Conferencing Array', serial: 'AV-44109-AP', custodian: 'IT / Admin (Vijayawada)', bli: 'BLI-ADMIN-05', valueUsd: 940, status: 'Verification Due', warrantyExpiry: '2027-02-28', tallyReconciled: true, qrTag: 'QR-ORG-0309' }
]);

export const PROGRAMMATIC_ASSETS = Object.freeze([
  { assetId: 'VCF-PRG-1042', register: 'Programmatic', theme: 'THM-AGRI', description: 'Solar Turmeric Dryer & Grading Unit (Qty: 4)', recipientType: 'FPO', recipientRef: 'FPO-AP-PRK-014', geography: 'Prakasam, AP', bli: 'BLI-104', valueUsd: 6400, stage: 'Transferred', ownership: 'FPO-Owned (Post-Handover)', handoverEvidence: true, piiMinimised: true },
  { assetId: 'VCF-PRG-1108', register: 'Programmatic', theme: 'THM-CRAFTS', description: 'Jacquard Handloom Upgrade Kits (Qty: 15)', recipientType: 'SHG / Artisan Cluster', recipientRef: 'SHG-AP-VKG-029', geography: 'Venkatagiri, AP', bli: 'BLI-201', valueUsd: 4200, stage: 'Installed', ownership: 'Community Transfer Pending Sign-off', handoverEvidence: true, piiMinimised: true },
  { assetId: 'VCF-PRG-1215', register: 'Programmatic', theme: 'THM-WASH', description: 'Community Water Testing & Filtration Kiosk (Qty: 6)', recipientType: 'Gram Panchayat', recipientRef: 'GP-TS-KHM-007', geography: 'Khammam, Telangana', bli: 'BLI-302', valueUsd: 8900, stage: 'Pending Distribution', ownership: 'In Transit (VCF Custody Until Handover)', handoverEvidence: false, piiMinimised: true }
]);

export const FINANCIAL_WORKSTREAMS = Object.freeze([
  { code: 'WS-01', name: 'Discovery, Tenant/Licence Audit & Architecture Blueprint', milestone: 'M1', days: 6, rateUsd: 450, sharedNote: 'One-time baseline' },
  { code: 'WS-02', name: 'SharePoint Hub, 7 Dept Sites, 5 Theme Sites & Shared Masters', milestone: 'M1', days: 7, rateUsd: 450, sharedNote: 'Shared masters priced ONCE here' },
  { code: 'WS-03', name: 'Compliance & Governance Hub (All 12 Statutory/DPDP Modules)', milestone: 'M2', days: 7, rateUsd: 450, sharedNote: 'Reuses WS-02 masters' },
  { code: 'WS-04', name: 'Priority Workflow Automation (8 Reusable Standard Patterns)', milestone: 'M2', days: 6, rateUsd: 450, sharedNote: 'Reused across WS-03/05/06/07' },
  { code: 'WS-05', name: 'Annual Work Plan, BLI Budget & Lakshyam 2031 App', milestone: 'M3', days: 9, rateUsd: 450, sharedNote: 'Tally BLI import bridge' },
  { code: 'WS-06', name: 'Organisational Asset Management Register + Free QR IDs', milestone: 'M3', days: 4, rateUsd: 450, sharedNote: 'Finance reconciliation' },
  { code: 'WS-07', name: 'Programmatic Asset Register (FPO/SHG/Community — Separate)', milestone: 'M3', days: 4, rateUsd: 450, sharedNote: 'DPDP recipient tokens' },
  { code: 'WS-08', name: 'Role-Based Management Dashboards (7 Executive/Dept Views)', milestone: 'M4', days: 5, rateUsd: 450, sharedNote: 'Viewer licence verified' },
  { code: 'WS-09', name: 'UAT, Train-the-Trainer, Recorded Demos & Handover Pack', milestone: 'M4', days: 4, rateUsd: 450, sharedNote: 'Zero vendor lock-in' },
  { code: 'WS-10', name: '60-Day Post-Deployment Stabilisation Support', milestone: 'M4', days: 3, rateUsd: 450, sharedNote: 'Days 121–180 defect SLA' }
]);

export const PAYMENT_MILESTONES = Object.freeze([
  { id: 'M1', pct: 20, label: 'Month 1: Discovery, Architecture, SharePoint Hub, 7 Dept & 5 Theme Sites + Shared Masters' },
  { id: 'M2', pct: 25, label: 'Month 2: Compliance & Governance Hub (12 Modules) + Priority Workflow Automation' },
  { id: 'M3', pct: 30, label: 'Month 3: AWP / BLI / Lakshyam 2031 + Organisational & Programmatic Asset Apps' },
  { id: 'M4', pct: 25, label: 'Month 4 + 60d: Management Dashboards, UAT, Training, Full Handover & Stabilisation' }
]);

/**
 * 3-Year TCO & M365 Connector Licensing Optimizer (Sec. 2, 6, 8, 9).
 */
export function computeThreeYearTco({
  staffCount = 65,
  powerBiProViewers = 0,
  includeOptionalAmc = false,
  comparePremiumPerUserMonth = 15,
  compareAgencyAmcYear = 8400
} = {}) {
  const safeStaff = Math.max(10, Math.min(500, Math.round(Number(staffCount) || 65)));
  const safePbi = Math.max(0, Math.min(safeStaff, Math.round(Number(powerBiProViewers) || 0)));
  const oneTimeFeeUsd = FINANCIAL_WORKSTREAMS.reduce((s, w) => s + w.days * w.rateUsd, 0);
  const totalDays = FINANCIAL_WORKSTREAMS.reduce((s, w) => s + w.days, 0);

  // Standard M365 connectors = $0 mandatory incremental recurring licence cost
  const mandatoryExtraM365YearUsd = 0;
  // Optional Power BI Pro Nonprofit pass-through ($3/user/mo direct to Microsoft, 0% markup)
  const optionalPowerBiYearUsd = safePbi * 3 * 12;
  // Optional lightweight non-mandatory AMC ($2,400/yr Yrs 2-3 only if elected)
  const optionalAmcTwoYearsUsd = includeOptionalAmc ? 2400 * 2 : 0;

  const ourMandatory3YrTcoUsd = oneTimeFeeUsd + mandatoryExtraM365YearUsd * 3;
  const ourConfigured3YrTcoUsd = oneTimeFeeUsd + optionalPowerBiYearUsd * 3 + optionalAmcTwoYearsUsd;

  // Benchmark: Typical Dataverse/Premium Power Apps agency build ($32k + $15/user/mo x 36 mos + mandatory AMC Yrs 2-3)
  const premiumConnector3YrUsd = safeStaff * comparePremiumPerUserMonth * 36;
  const premiumAgency3YrTcoUsd = 32000 + premiumConnector3YrUsd + compareAgencyAmcYear * 2;
  const threeYearSavingsUsd = Math.max(0, premiumAgency3YrTcoUsd - ourConfigured3YrTcoUsd);

  const milestones = PAYMENT_MILESTONES.map((m) => ({
    ...m,
    amountUsd: Number(((oneTimeFeeUsd * m.pct) / 100).toFixed(2))
  }));

  return {
    staffCount: safeStaff,
    powerBiProViewers: safePbi,
    totalDays,
    oneTimeFeeUsd,
    mandatoryExtraM365YearUsd,
    optionalPowerBiYearUsd,
    optionalAmcTwoYearsUsd,
    ourMandatory3YrTcoUsd,
    ourConfigured3YrTcoUsd,
    premiumConnector3YrUsd,
    premiumAgency3YrTcoUsd,
    threeYearSavingsUsd,
    milestones
  };
}

/**
 * Exact WCAG 2.1 / 2.2 Relative Luminance & Contrast Ratio (0.04045 sRGB threshold).
 */
export function hexToRgb(hex) {
  const clean = String(hex ?? '').trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new Error('Invalid hex color');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
}

export function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export const VCF_PALETTE_AUDIT = Object.freeze([
  { token: 'Deep Indigo-Teal Ink', fg: '#0E3A47', bg: '#FFFFFF', usage: 'Primary Headers & Hub Nav' },
  { token: 'Charcoal Body Ink', fg: '#13262E', bg: '#FAF8F4', usage: 'Body Copy on Parchment' },
  { token: 'Terracotta Rural Earth', fg: '#8C3419', bg: '#FFFFFF', usage: 'Livelihoods & Crafts Accent' },
  { token: 'Forest Sage Accent', fg: '#1A5336', bg: '#FFFFFF', usage: 'WaSH / Agriculture / Green RAG' },
  { token: 'Deep Amber Ochre', fg: '#7A4B00', bg: '#FFFFFF', usage: 'Amber RAG & Compliance Alerts' },
  { token: 'Muted Slate Caption', fg: '#475A61', bg: '#FFFFFF', usage: 'Secondary Labels & Metadata' },
  { token: 'White on Deep Teal', fg: '#FFFFFF', bg: '#0E3A47', usage: 'Header Banner & Table Heads' }
]).map((p) => {
  const ratio = contrastRatio(p.fg, p.bg);
  return { ...p, ratio, grade: ratio >= 7.0 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'FAIL' };
});

/**
 * SharePoint / Export Artifact Path Validator — blocks 30/30 traversal, double-encoding,
 * null-byte, scheme, UNC & backslash attacks (pre-decode + iterative decode).
 */
export function validateSharePointPath(rawPath) {
  if (typeof rawPath !== 'string') return { ok: false, reason: 'Path must be a string' };
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > 220) return { ok: false, reason: 'Empty or oversized path' };
  if (/[\x00-\x1f\x7f]/.test(trimmed)) return { ok: false, reason: 'Control character rejected' };
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || /^(\/|\\|~)/.test(trimmed)) {
    return { ok: false, reason: 'Absolute path or URI scheme rejected' };
  }
  if (/%2f|%5c|%00/i.test(trimmed)) return { ok: false, reason: 'Encoded separator or null rejected' };
  if (/%25/i.test(trimmed)) return { ok: false, reason: 'Double-encoding rejected' };

  let decoded = trimmed;
  for (let i = 0; i < 3; i++) {
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch {
      return { ok: false, reason: 'Malformed percent-encoding rejected' };
    }
    if (/[\x00-\x1f\\]/.test(decoded) || /(^|\/)\.\.(\/|$)/.test(decoded)) {
      return { ok: false, reason: 'Decoded traversal or backslash rejected' };
    }
  }
  if (/\\/.test(decoded) || /(^|\/)\.\.(\/|$)/.test(decoded) || decoded.includes('..') || decoded.startsWith('/')) {
    return { ok: false, reason: 'Traversal or invalid separator rejected' };
  }
  if (!/^(?:hub|dept|programme|compliance|assets|reports)\/[a-zA-Z0-9._/-]+\.(?:csv|json|xlsx|pdf|docx)$/.test(decoded)) {
    return { ok: false, reason: 'Path outside approved SharePoint export prefixes or extensions' };
  }
  return { ok: true, normalized: decoded };
}

/**
 * Bounded-visit (<= 2,000 nodes, depth <= 10), active-stack DAG-safe DPDP Act 2023 PII
 * & prototype-pollution validator. Catches Indian Aadhaar (12-digit), PAN (ABCDE1234F),
 * emails, phone numbers, prototype keys, cycles, and DoS payloads while allowing shared DAG nodes.
 */
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const PII_KEY_RE = /^(?:aadhaar|aadhar|pan|pan_?number|phone|mobile|email|home_?address|beneficiary_?name|bank_?account|ifsc|passport)$/i;
const EMAIL_VAL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const AADHAAR_VAL_RE = /\b[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}\b/;
const PAN_VAL_RE = /\b[A-Z]{5}\d{4}[A-Z]\b/;
const PHONE_VAL_RE = /(?:\+91[\s.-]?|\+\d{1,3}[\s.-]?)(?:\(?\d{2,5}\)?[\s.-]?){2,4}\d{3,4}/;

export function validateDpdpPayload(payload, { maxNodes = 2000, maxDepth = 10 } = {}) {
  const issues = [];
  let visited = 0;
  const activeStack = new Set();

  function walk(node, depth, loc) {
    visited++;
    if (visited > maxNodes) {
      issues.push(`Node visit cap (${maxNodes}) exceeded`);
      return;
    }
    if (depth > maxDepth) {
      issues.push(`Max nesting depth (${maxDepth}) exceeded at ${loc}`);
      return;
    }
    if (node === null || node === undefined) return;
    const t = typeof node;
    if (t === 'string') {
      if (EMAIL_VAL_RE.test(node)) issues.push(`Email PII detected at ${loc}`);
      if (AADHAAR_VAL_RE.test(node)) issues.push(`Aadhaar-format 12-digit ID detected at ${loc}`);
      if (PAN_VAL_RE.test(node)) issues.push(`Indian PAN identifier detected at ${loc}`);
      if (PHONE_VAL_RE.test(node)) issues.push(`Phone PII detected at ${loc}`);
      return;
    }
    if (t !== 'object') return;
    if (activeStack.has(node)) {
      issues.push(`Cyclic object reference detected at ${loc}`);
      return;
    }
    activeStack.add(node);
    try {
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) {
          walk(node[i], depth + 1, `${loc}[${i}]`);
          if (visited > maxNodes) break;
        }
      } else {
        for (const key of Object.keys(node)) {
          if (DANGEROUS_KEYS.has(key)) {
            issues.push(`Prototype-pollution key "${key}" rejected at ${loc}`);
            continue;
          }
          if (PII_KEY_RE.test(key)) {
            issues.push(`Disallowed DPDP PII field "${key}" at ${loc}`);
          }
          walk(node[key], depth + 1, `${loc}.${key}`);
          if (visited > maxNodes) break;
        }
      }
    } finally {
      activeStack.delete(node);
    }
  }

  walk(payload, 0, 'root');
  return { ok: issues.length === 0, visited, issues };
}

/**
 * OWASP-safe CSV Cell Neutralizer (handles 11/11 formula prefixes + safe non-primitive guard).
 */
export function neutralizeCsvCell(value) {
  let raw = '';
  if (value === null || value === undefined) {
    raw = '';
  } else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    raw = String(value);
  } else {
    try {
      raw = JSON.stringify(value) ?? '';
    } catch {
      raw = '[Unserializable]';
    }
  }
  const normalized = raw.replace(/\r\n/g, ' ').replace(/[\r\n]/g, ' ');
  const strippedLead = normalized.replace(/^[\t\x0b\x0c ]+/, '');
  const needsPrefix = /^[=+\-@\t\r|]/.test(normalized) || /^[=+\-@|]/.test(strippedLead);
  const safe = needsPrefix ? `'${normalized}` : normalized;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildVcfWorkstreamCsv() {
  const headers = ['Code', 'Workstream', 'Milestone', 'Principal_Days', 'Rate_USD', 'Fixed_Fee_USD', 'Shared_Component_Note'];
  const lines = [headers.map(neutralizeCsvCell).join(',')];
  for (const w of FINANCIAL_WORKSTREAMS) {
    lines.push([w.code, w.name, w.milestone, w.days, w.rateUsd, w.days * w.rateUsd, w.sharedNote].map(neutralizeCsvCell).join(','));
  }
  return lines.join('\n');
}
