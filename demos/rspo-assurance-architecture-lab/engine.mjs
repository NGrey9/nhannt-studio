// Pure deterministic engine for Milestone Demo #60:
// RSPO Assurance System Architecture & Risk-Based Transition Lab
// Grounded verbatim in RSPO ToR (15 Dec 2026) & Synthesis Paper (For Tender Purposes).

export const ASSURANCE_MECHANISMS = Object.freeze([
  {
    id: 'pc',
    code: 'P&C',
    name: 'Principles & Criteria (P&C) Certification Audit',
    pillar: 'Core Certification',
    asIsPos: { x: 110, y: 74 },
    toBePos: { x: 150, y: 56 },
    duplicationPct: 42,
    adminSharePct: 68,
    cycleWeeks: 26,
    riskFocus: 'High-risk deforestation, peatland, labour welfare & FPIC land rights across growers/mills.',
    fragmentationGap: 'Auditors re-check corporate policies, land legality, and HCV/HCS records already reviewed in NPP/LUCA.',
    toBeContract: 'Pulls verified corporate-group profile, LUCA clearance & active Complaints flags automatically from prisma shared risk ledger.',
  },
  {
    id: 'scc',
    code: 'SCC',
    name: 'Supply Chain Certification (SCC) Audit',
    pillar: 'Core Certification',
    asIsPos: { x: 295, y: 74 },
    toBePos: { x: 380, y: 56 },
    duplicationPct: 36,
    adminSharePct: 74,
    cycleWeeks: 18,
    riskFocus: 'Chain-of-custody traceability (IP, SG, MB, Credits) and mass-balance integrity across facilities.',
    fragmentationGap: 'Separate site-level audit scheduling and manual volume reconciliation disconnected from SR compliance.',
    toBeContract: 'Automated prisma volume-ledger anomaly checks trigger focused audits while low-risk administrative checks run digitally.',
  },
  {
    id: 'npp',
    code: 'NPP',
    name: 'New Planting Procedure (NPP)',
    pillar: 'Pre-Planting & Land',
    asIsPos: { x: 480, y: 74 },
    toBePos: { x: 610, y: 56 },
    duplicationPct: 48,
    adminSharePct: 62,
    cycleWeeks: 34,
    riskFocus: 'Pre-clearance HCV/HCS, SEIA, FPIC and greenhouse-gas assessments prior to new land development.',
    fragmentationGap: 'Sequential multi-stage document reviews with manual handoffs between HCVRN, CB reviewers, and Secretariat.',
    toBeContract: 'Unified digital submission schema with shared GIS boundary validation and parallel risk-tiered review gates.',
  },
  {
    id: 'luca',
    code: 'LUCA',
    name: 'Land Use Change Analysis (LUCA)',
    pillar: 'Pre-Planting & Land',
    asIsPos: { x: 665, y: 74 },
    toBePos: { x: 150, y: 264 },
    duplicationPct: 44,
    adminSharePct: 58,
    cycleWeeks: 28,
    riskFocus: 'Historical satellite vegetation-change quantification (post-Nov 2005 / May 2014 cut-offs) to scope liability.',
    fragmentationGap: 'Static GIS file resubmissions disconnected from active RaCP compensation tracking and mill boundaries.',
    toBeContract: 'Standardised geospatial API ingesting verified concession polygons directly into prisma risk intelligence & RaCP ledger.',
  },
  {
    id: 'racp',
    code: 'RaCP',
    name: 'Remediation & Compensation Procedure (RaCP)',
    pillar: 'Pre-Planting & Land',
    asIsPos: { x: 110, y: 278 },
    toBePos: { x: 380, y: 264 },
    duplicationPct: 46,
    adminSharePct: 64,
    cycleWeeks: 40,
    riskFocus: 'Environmental remediation and social compensation for historic non-compliant land clearing.',
    fragmentationGap: 'Long multi-year review loops separated from annual P&C surveillance and corporate-group risk status.',
    toBeContract: 'Milestone-tracked digital compensation ledger linked to Corporate Group ID with automated escalation triggers.',
  },
  {
    id: 'complaints',
    code: 'CMP',
    name: 'Complaints System',
    pillar: 'Oversight & Redress',
    asIsPos: { x: 295, y: 278 },
    toBePos: { x: 610, y: 264 },
    duplicationPct: 38,
    adminSharePct: 54,
    cycleWeeks: 32,
    riskFocus: 'Grievance intake, investigation & resolution for human rights, labour exploitation, and land conflicts.',
    fragmentationGap: 'Case findings often sit outside routine CB audit scoping; complainant PII risk if poorly segregated.',
    toBeContract: 'PII-redacted risk signals feed CB pre-audit scoping automatically so auditors investigate live grievances deeply.',
  },
  {
    id: 'integrity',
    code: 'INT',
    name: 'Integrity Processes',
    pillar: 'Oversight & Redress',
    asIsPos: { x: 480, y: 278 },
    toBePos: { x: 150, y: 162 },
    duplicationPct: 34,
    adminSharePct: 60,
    cycleWeeks: 20,
    riskFocus: 'System-wide assurance quality monitoring, compliance trend tracking, and investigative verification.',
    fragmentationGap: 'Manual cross-referencing across siloed unit spreadsheets limits early detection of corporate-level patterns.',
    toBeContract: 'Continuous corporate-group risk intelligence dashboard aggregating P&C, SCC, LUCA, RaCP & Complaints telemetry.',
  },
  {
    id: 'sr',
    code: 'SR',
    name: 'Shared Responsibility (SR) Requirements',
    pillar: 'Membership & Market',
    asIsPos: { x: 665, y: 278 },
    toBePos: { x: 610, y: 162 },
    duplicationPct: 40,
    adminSharePct: 76,
    cycleWeeks: 16,
    riskFocus: 'Non-grower member obligations on sustainable uptake targets, human rights & transparent reporting.',
    fragmentationGap: 'Annual ACOP/SR documentary disclosures duplicated against SCC records without proportional risk triage.',
    toBeContract: 'Pre-populated prisma annual reporting linked to verified PalmTrace/SCC uptake data and automated variance flags.',
  },
  {
    id: 'accred',
    code: 'ACC',
    name: 'Accreditation Oversight (CB / ASI)',
    pillar: 'Oversight & Redress',
    asIsPos: { x: 388, y: 176 },
    toBePos: { x: 380, y: 348 },
    duplicationPct: 32,
    adminSharePct: 66,
    cycleWeeks: 22,
    riskFocus: 'Certification Body competence, interpretation consistency, auditor calibration, and witness assessments.',
    fragmentationGap: 'CBs face fragmented guidance annexes and heavy admin reporting rather than targeted high-risk calibration.',
    toBeContract: 'Single harmonised interpretation library & risk-calibrated CB oversight metrics integrated with prisma audit feeds.',
  },
]);

export const STRATEGIC_OPTIONS = Object.freeze([
  {
    id: 'opt1',
    code: 'Option 1',
    name: 'Incremental Improvement',
    horizon: 'Short Term (2027)',
    integrationGain: 15,
    riskShiftPp: 8,
    cycleReductionPct: 10,
    costDriverReliefPct: 8,
    credibilityDelta: '+2% (Low disruption)',
    summary: 'Refine existing procedures, consolidate guidance annexes, and align interpretation consistency without altering core workflows.',
  },
  {
    id: 'opt2',
    code: 'Option 2',
    name: 'Integrated Assurance Architecture',
    horizon: 'Medium Term (2027–2028)',
    integrationGain: 45,
    riskShiftPp: 18,
    cycleReductionPct: 24,
    costDriverReliefPct: 18,
    credibilityDelta: '+9% (Eliminates silo gaps)',
    summary: 'Interconnect P&C, SCC, NPP, LUCA, RaCP, Complaints, Integrity & Accreditation through shared risk assessments and data schemas.',
  },
  {
    id: 'opt3',
    code: 'Option 3',
    name: 'Risk-Based Assurance Transformation',
    horizon: 'Medium Term (2027–2028)',
    integrationGain: 38,
    riskShiftPp: 32,
    cycleReductionPct: 20,
    costDriverReliefPct: 22,
    credibilityDelta: '+14% (Targets high-risk harms)',
    summary: 'Rebalance audit effort away from low-risk documentary admin toward investigative social, labour, and land-conflict verification.',
  },
  {
    id: 'opt4',
    code: 'Option 4',
    name: 'Outcome-Based Assurance',
    horizon: 'Medium–Long Term (2028–2029)',
    integrationGain: 34,
    riskShiftPp: 26,
    cycleReductionPct: 14,
    costDriverReliefPct: 12,
    credibilityDelta: '+18% (Measurable impact proof)',
    summary: 'Link certification indicators directly to verifiable sustainability outcomes: zero deforestation, worker welfare, biodiversity & grievance closure.',
  },
  {
    id: 'opt5',
    code: 'Option 5',
    name: 'Digital Assurance Ecosystem',
    horizon: 'Long Term (2028–2030)',
    integrationGain: 58,
    riskShiftPp: 24,
    cycleReductionPct: 34,
    costDriverReliefPct: 28,
    credibilityDelta: '+15% (Real-time risk telemetry)',
    summary: 'Leverage prisma digital workflows, remote satellite monitoring, open APIs, and corporate-group risk intelligence.',
  },
  {
    id: 'phased',
    code: 'Recommended',
    name: 'Phased 2026–2030 Transformation (Synthesis Sec. 6)',
    horizon: 'Short -> Medium -> Long Term',
    integrationGain: 62,
    riskShiftPp: 34,
    cycleReductionPct: 36,
    costDriverReliefPct: 29,
    credibilityDelta: '+22% (Highest credibility & ROI)',
    summary: 'Short-term harmonisation (Opt 1) -> Medium-term integrated risk-based core (Opts 2+3) -> Long-term digital outcome ecosystem (Opts 4+5).',
  },
]);

export const ENTITY_PROFILES = Object.freeze({
  corporate_grower: { label: 'Corporate Grower Group (Multi-Mill / Concession)', baseMonths: 22, baseAdminPct: 68, baseCostIdx: 100 },
  single_mill: { label: 'Single Mill & Supply Base Unit', baseMonths: 16, baseAdminPct: 64, baseCostIdx: 72 },
  smallholder: { label: 'Independent Smallholder Group (ISH)', baseMonths: 18, baseAdminPct: 71, baseCostIdx: 58 },
  supply_chain: { label: 'Downstream Supply Chain Facility (SCC / SR)', baseMonths: 9, baseAdminPct: 76, baseCostIdx: 44 },
});

export const STAKEHOLDER_GROUPS = Object.freeze([
  { id: 'growers', name: 'Growers & Certificate Holders', pain: 'Repeated data requests & long Membership-to-Certification wait', base: 54, wCycle: 0.62, wCost: 0.45, wShift: 0.14 },
  { id: 'cbs', name: 'Certification Bodies (CBs)', pain: 'Specialist competence demands & fragmented interpretation annexes', base: 50, wCycle: 0.35, wCost: 0.52, wShift: 0.25 },
  { id: 'auditors', name: 'Field & Social Auditors', pain: 'Excessive paperwork limiting deep human-rights/land investigations', base: 48, wCycle: 0.22, wCost: 0.36, wShift: 0.62 },
  { id: 'secretariat', name: 'RSPO Secretariat & ASC', pain: 'Siloed mechanism queues & manual corporate-risk cross-checks', base: 55, wCycle: 0.55, wCost: 0.48, wShift: 0.22 },
  { id: 'external', name: 'Buyers, Investors & Regulators', pain: 'Need verifiable deforestation & labour outcomes beyond paperwork', base: 47, wCycle: 0.20, wCost: 0.28, wShift: 0.68 },
]);

export const SAMPLE_CORPORATE_GROUPS = Object.freeze([
  {
    groupId: 'GRP-MY-104',
    groupName: 'Illustrative Plantation Group A (Multi-Unit Specimen)',
    jurisdiction: 'Sabah & Kalimantan (Illustrative)',
    units: [
      { unitId: 'U-104-1', name: 'Mill Alpha (P&C)', status: 'Certified', lucaAlert: false, racpOpen: false, complaintSeverity: 0, srCompliant: true },
      { unitId: 'U-104-2', name: 'Estate Beta (NPP/LUCA)', status: 'In Review', lucaAlert: true, racpOpen: true, complaintSeverity: 2, srCompliant: true },
      { unitId: 'U-104-3', name: 'Mill Gamma (P&C)', status: 'Certified', lucaAlert: false, racpOpen: false, complaintSeverity: 3, srCompliant: false },
    ],
  },
  {
    groupId: 'GRP-ID-209',
    groupName: 'Illustrative Smallholder Cooperative B (ISH Specimen)',
    jurisdiction: 'Riau & Jambi (Illustrative)',
    units: [
      { unitId: 'U-209-1', name: 'ISH Group East (P&C ISH)', status: 'Milestone A', lucaAlert: false, racpOpen: false, complaintSeverity: 0, srCompliant: true },
      { unitId: 'U-209-2', name: 'ISH Group West (P&C ISH)', status: 'Milestone B', lucaAlert: false, racpOpen: false, complaintSeverity: 1, srCompliant: true },
    ],
  },
  {
    groupId: 'GRP-EU-315',
    groupName: 'Illustrative Downstream Processor C (SCC/SR Specimen)',
    jurisdiction: 'Netherlands & Malaysia (Illustrative)',
    units: [
      { unitId: 'U-315-1', name: 'Refinery North (SCC MB)', status: 'Certified', lucaAlert: false, racpOpen: false, complaintSeverity: 0, srCompliant: true },
      { unitId: 'U-315-2', name: 'Trading Entity South (SR)', status: 'Active', lucaAlert: false, racpOpen: false, complaintSeverity: 0, srCompliant: false },
    ],
  },
]);

export const MILESTONE_BUDGET = Object.freeze([
  { id: 'M1', phase: 'Month 1 (Mar 2027)', title: 'Inception, prisma & 9-Mechanism Baseline Architecture Map', days: 10, rateUsd: 600, pct: 18 },
  { id: 'M2', phase: 'Month 2 (Apr 2027)', title: 'Stakeholder Consultations, Fragmentation & Cost-Driver Diagnosis', days: 17, rateUsd: 600, pct: 30 },
  { id: 'M3', phase: 'Month 3 (May 2027)', title: 'Future Risk-Based Architecture Blueprint, Data Model & Transition Plan', days: 18, rateUsd: 600, pct: 32 },
  { id: 'M4', phase: 'Month 4 (Jun 2027, <=30 Jun)', title: 'Final Report, BoG/Secretariat Presentation & Open Tool Handover', days: 11, rateUsd: 600, pct: 20 },
]);

export const OPTIONAL_TRAVEL_CAP_USD = 2400;

export const ESSENTIAL_QUESTIONS = Object.freeze([
  { q: 'Q1', question: 'What should be the primary objective of the next generation RSPO assurance system?', link: 'Shift from documentary compliance checkboxing to verifiable deforestation, worker-welfare & grievance outcomes.' },
  { q: 'Q2', question: 'How much integration is desirable across existing assurance mechanisms?', link: 'Shared corporate-group risk spine across all 9 mechanisms while preserving independent Accreditation & Complaints redress.' },
  { q: 'Q3', question: 'How can assurance activities be better aligned with sustainability risks and outcomes?', link: 'Tiered risk-scoring algorithm directing investigative social/land audit hours to high-risk units & corporate groups.' },
  { q: 'Q4', question: 'What level of simplification is possible without reducing credibility?', link: 'Single-entry digital KYC/polygon submissions & consolidated guidance cutting duplication ~40% with zero standard dilution.' },
  { q: 'Q5', question: 'What investments in digital capability and data infrastructure are required?', link: 'Open API contracts linking prisma, GIS/LUCA satellite telemetry, PalmTrace volumes & PII-safe Complaints flags.' },
  { q: 'Q6', question: 'How should corporate-level risks be incorporated into future assurance models?', link: 'Deterministic Parent-Group Risk Roll-Up preventing severe unit-level grievances or LUCA liabilities hiding behind siloed certificates.' },
]);

export const WCAG_CONTRAST_PAIRS = Object.freeze([
  { label: 'Deep Forest Ink on White', fg: '#0F2920', bg: '#FFFFFF' },
  { label: 'Deep Forest Ink on Warm Stone', fg: '#0F2920', bg: '#F7F6F0' },
  { label: 'RSPO Emerald on White', fg: '#0D5236', bg: '#FFFFFF' },
  { label: 'Assurance Teal on White', fg: '#134857', bg: '#FFFFFF' },
  { label: 'Palm Ochre on White', fg: '#7A4209', bg: '#FFFFFF' },
  { label: 'Muted Forest Slate on White', fg: '#374D45', bg: '#FFFFFF' },
  { label: 'White Text on Deep Forest', fg: '#FFFFFF', bg: '#0F2920' },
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
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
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

export function simulateAssuranceTransition({
  optionId = 'phased',
  entityKey = 'corporate_grower',
  riskTier = 'high',
  digitalMaturity = 80,
} = {}) {
  const opt = STRATEGIC_OPTIONS.find((o) => o.id === optionId) || STRATEGIC_OPTIONS[STRATEGIC_OPTIONS.length - 1];
  const ent = ENTITY_PROFILES[entityKey] || ENTITY_PROFILES.corporate_grower;
  const mat = Math.max(0, Math.min(100, Number(digitalMaturity) || 0));
  const riskFactor = riskTier === 'high' ? 1.15 : riskTier === 'low' ? 0.85 : 1.0;

  const digitalBoost = (mat / 100) * 0.25;
  const effectiveCycleCut = Math.min(0.55, (opt.cycleReductionPct / 100) * (0.8 + digitalBoost));
  const effectiveCostCut = Math.min(0.45, (opt.costDriverReliefPct / 100) * (0.8 + digitalBoost));
  const effectiveRiskShift = Math.min(42, Math.round(opt.riskShiftPp * riskFactor * (0.85 + digitalBoost * 0.6)));

  const targetMonths = Number(Math.max(4.0, ent.baseMonths * (1 - effectiveCycleCut)).toFixed(1));
  const monthsSaved = Number((ent.baseMonths - targetMonths).toFixed(1));
  const targetAdminPct = Math.max(24, ent.baseAdminPct - effectiveRiskShift);
  const outcomeAuditPct = 100 - targetAdminPct;
  const targetCostIdx = Math.round(ent.baseCostIdx * (1 - effectiveCostCut));
  const duplicationCutPct = Math.min(68, Math.round(opt.integrationGain * (0.85 + digitalBoost * 0.5)));

  const stakeholders = STAKEHOLDER_GROUPS.map((s) => {
    const score = Math.min(97, Math.round(
      s.base + (effectiveCycleCut * 100 * s.wCycle) + (effectiveCostCut * 100 * s.wCost) + (effectiveRiskShift * s.wShift),
    ));
    return { ...s, readinessScore: score };
  });

  return {
    option: opt,
    entity: ent,
    riskTier,
    digitalMaturity: mat,
    baseMonths: ent.baseMonths,
    targetMonths,
    monthsSaved,
    baseAdminPct: ent.baseAdminPct,
    targetAdminPct,
    outcomeAuditPct,
    baseCostIdx: ent.baseCostIdx,
    targetCostIdx,
    costReliefPct: Math.round(effectiveCostCut * 100),
    duplicationCutPct,
    stakeholders,
  };
}

export function evaluateCorporateGroupRisk(group) {
  const units = Array.isArray(group?.units) ? group.units : [];
  let lucaCount = 0;
  let racpCount = 0;
  let maxComplaint = 0;
  let srGaps = 0;
  for (const u of units) {
    if (u.lucaAlert) lucaCount += 1;
    if (u.racpOpen) racpCount += 1;
    if (Number(u.complaintSeverity) > maxComplaint) maxComplaint = Number(u.complaintSeverity);
    if (u.srCompliant === false) srGaps += 1;
  }
  const rawScore = (lucaCount * 24) + (racpCount * 18) + (maxComplaint * 15) + (srGaps * 12);
  const riskScore = Math.min(100, rawScore);
  let tier = 'Standard Risk (Streamlined Digital Verification)';
  let action = 'Allow digital-first desktop surveillance & pre-populated prisma checklists; routine field cycle.';
  if (riskScore >= 60) {
    tier = 'Critical Corporate-Group Risk (Mandatory Investigative Audit)';
    action = 'Escalate to Corporate Group ID: trigger joint Integrity/CB unannounced social & GIS field audit; pause fast-track approvals until RaCP/Complaints milestone verified.';
  } else if (riskScore >= 25) {
    tier = 'Elevated Corporate Risk (Targeted Thematic Verification)';
    action = 'Flag parent group in prisma risk register: focus next surveillance on open SR/grievance conditions while waiving redundant admin paperwork.';
  }
  return {
    groupId: group.groupId,
    groupName: group.groupName,
    unitCount: units.length,
    lucaCount,
    racpCount,
    maxComplaint,
    srGaps,
    riskScore,
    tier,
    action,
  };
}

export function reconcileRspoBudget() {
  const totalDays = MILESTONE_BUDGET.reduce((a, m) => a + m.days, 0);
  const coreFeeUsd = MILESTONE_BUDGET.reduce((a, m) => a + (m.days * m.rateUsd), 0);
  const pctTotal = MILESTONE_BUDGET.reduce((a, m) => a + m.pct, 0);
  const maxWithOptionalTravelUsd = coreFeeUsd + OPTIONAL_TRAVEL_CAP_USD;
  return {
    totalDays,
    dayRateUsd: 600,
    coreFeeUsd,
    optionalTravelCapUsd: OPTIONAL_TRAVEL_CAP_USD,
    maxWithOptionalTravelUsd,
    pctTotal,
    milestones: MILESTONE_BUDGET.map((m) => ({ ...m, costUsd: m.days * m.rateUsd })),
  };
}

// --- SECURITY & GOVERNANCE GUARDS (FAIL-CLOSED) ---

export function neutralizeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  const raw = typeof value === 'object' ? JSON.stringify(value) : String(value);
  const cleaned = raw.replace(/\r\n/g, ' ').replace(/[\r\n]/g, ' ');
  const trimmedStart = cleaned.replace(/^[\t\v\f\u00A0\s]+/, '');
  const dangerous = /^[=+\-@\t\r]/.test(cleaned) || /^[=+\-@]/.test(trimmedStart);
  const safe = dangerous ? `'${cleaned}` : cleaned;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildStakeholderCsv(simResult) {
  const header = ['Stakeholder Group', 'Current Pain Point', 'Option', 'Target Cycle (Months)', 'Cost Relief (%)', 'Outcome Audit Share (%)', 'Readiness Index'];
  const rows = simResult.stakeholders.map((s) => [
    s.name,
    s.pain,
    simResult.option.name,
    simResult.targetMonths,
    `${simResult.costReliefPct}%`,
    `${simResult.outcomeAuditPct}%`,
    s.readinessScore,
  ]);
  return [header, ...rows].map((r) => r.map(neutralizeCsvCell).join(',')).join('\n');
}

export function isSafeEvidencePath(inputPath) {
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
  return /\.(geojson|json|shp|gpkg|csv|pdf|xlsx)$/i.test(normalized);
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

const PII_FIELD_RX = /^(complainant|worker|whistleblower|witness|contact|reporter|person).*(name|email|phone|mobile|tel|id|passport|address)|^(email|phone|mobile|nationalId|workerName|complainantName)$/i;

export function scrubInlinePii(text) {
  return String(text || '')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[REDACTED_EMAIL]')
    .replace(/(?:\+?\d[\d\s().-]{7,}\d)/g, '[REDACTED_PHONE]');
}

export function validatePrismaPayload(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (e) {
    return { ok: false, error: `Invalid JSON: ${e.message}` };
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Payload root must be a JSON object' };
  }
  const guard = validateBoundedObject(parsed);
  if (!guard.ok) return { ok: false, error: guard.reason };

  if (typeof parsed.groupId !== 'string' || !/^GRP-[A-Z]{2}-\d{3}$/.test(parsed.groupId)) {
    return { ok: false, error: 'groupId must match GRP-XX-000 format' };
  }
  if (parsed.evidenceFile && !isSafeEvidencePath(parsed.evidenceFile)) {
    return { ok: false, error: `Unsafe evidence attachment path blocked: ${parsed.evidenceFile}` };
  }

  const strippedFields = [];
  const clean = {};
  for (const [k, v] of Object.entries(parsed)) {
    if (PII_FIELD_RX.test(k)) {
      strippedFields.push(k);
      continue;
    }
    if (typeof v === 'string') {
      clean[k] = scrubInlinePii(v);
    } else if (Array.isArray(v)) {
      clean[k] = v.map((item) => {
        if (item && typeof item === 'object' && !Array.isArray(item)) {
          const ci = {};
          for (const [ik, iv] of Object.entries(item)) {
            if (PII_FIELD_RX.test(ik)) { strippedFields.push(ik); continue; }
            ci[ik] = typeof iv === 'string' ? scrubInlinePii(iv) : iv;
          }
          return ci;
        }
        return typeof item === 'string' ? scrubInlinePii(item) : item;
      });
    } else {
      clean[k] = v;
    }
  }

  const riskRollup = evaluateCorporateGroupRisk({
    groupId: clean.groupId,
    groupName: clean.groupName || clean.groupId,
    units: Array.isArray(clean.units) ? clean.units : [],
  });

  return { ok: true, strippedFields, sanitized: clean, riskRollup };
}
