// RT4D / Bank of the Lao PDR (BOL) — Payment System Security, Fraud Prevention & Interoperability Design Lab
// Milestone Demo #70 | Zero external dependencies | Deterministic pure ES module

export const MAX_DAG_NODES = 2000;

export const RT4D_PALETTE_AUDIT = Object.freeze([
  { id: 'hero-title', label: 'Hero Title on RT4D Deep Forest', fg: '#FFFFFF', bg: '#17492A' },
  { id: 'hero-sub', label: 'Hero Subtitle on RT4D Deep Forest', fg: '#E2F4E8', bg: '#17492A' },
  { id: 'body-ink', label: 'Primary Body Ink on White Card', fg: '#0E1F14', bg: '#FFFFFF' },
  { id: 'muted-card', label: 'Muted Caption Ink on White Card', fg: '#294433', bg: '#FFFFFF' },
  { id: 'body-tint', label: 'Primary Ink on Botanical Sage Tint', fg: '#0E1F14', bg: '#E9F2EC' },
  { id: 'forest-card', label: 'RT4D Forest Accent on White', fg: '#17492A', bg: '#FFFFFF' },
  { id: 'navy-card', label: 'BOL Institutional Navy on White', fg: '#0D2D5E', bg: '#FFFFFF' },
  { id: 'teal-card', label: 'QR Interoperability Teal on White', fg: '#0A4D5C', bg: '#FFFFFF' },
  { id: 'ochre-card', label: 'Fraud Risk Ochre on White', fg: '#6F3700', bg: '#FFFFFF' },
  { id: 'crimson-card', label: 'Cyber Alert Crimson on White', fg: '#881427', bg: '#FFFFFF' }
]);

// Illustrative pre-build readiness model reflecting BOL ToR p.3 beneficiaries (BOL + 14 commercial bank partners + domestic PBOs)
export const ECOSYSTEM_ENTITIES = Object.freeze([
  { id: 'BOL-OVS', shortLabel: 'BOL Oversight', cohort: 'Regulator', apiSec: 84, qrInterop: 88, aiFraud: 68, dltGov: 62, cyber87: 86 },
  { id: 'BNK-BCEL', shortLabel: 'BCEL (Named)', cohort: 'Tier-1 Bank', apiSec: 86, qrInterop: 92, aiFraud: 74, dltGov: 66, cyber87: 82 },
  { id: 'BNK-JDB', shortLabel: 'JDB (Named)', cohort: 'Tier-1 Bank', apiSec: 82, qrInterop: 88, aiFraud: 70, dltGov: 64, cyber87: 78 },
  { id: 'BNK-LDB', shortLabel: 'LDB (Named)', cohort: 'Tier-1 Bank', apiSec: 78, qrInterop: 85, aiFraud: 64, dltGov: 58, cyber87: 75 },
  { id: 'BNK-ACL', shortLabel: 'ACLEDA (Named)', cohort: 'Tier-1 Bank', apiSec: 84, qrInterop: 89, aiFraud: 72, dltGov: 60, cyber87: 80 },
  { id: 'BNK-P5', shortLabel: 'Peer Banks 5-9', cohort: 'Peer Bank', apiSec: 69, qrInterop: 76, aiFraud: 54, dltGov: 48, cyber87: 66 },
  { id: 'BNK-P10', shortLabel: 'Peer Banks 10-14', cohort: 'Peer Bank', apiSec: 62, qrInterop: 71, aiFraud: 48, dltGov: 42, cyber87: 60 },
  { id: 'PBO-WAL', shortLabel: 'Mobile Wallets', cohort: 'Domestic PBO', apiSec: 74, qrInterop: 82, aiFraud: 60, dltGov: 56, cyber87: 64 },
  { id: 'PBO-QR', shortLabel: 'QR Aggregators', cohort: 'Domestic PBO', apiSec: 66, qrInterop: 79, aiFraud: 50, dltGov: 52, cyber87: 58 },
  { id: 'SW-LAP', shortLabel: 'LAPNet Switch', cohort: 'Switch', apiSec: 88, qrInterop: 94, aiFraud: 71, dltGov: 60, cyber87: 85 }
]);

export const FRAUD_TYPOLOGIES = Object.freeze([
  {
    id: 'quishing',
    name: 'Cross-Border QR Tampering & Quishing',
    baseLikelihood: 82,
    baseImpact: 78,
    aiSignal: 'Merchant ID mismatch + abnormal geo-velocity across ASEAN QR rails',
    slaTier: 'P1 Immediate (<= 1h BOL Alert)',
    controlFeature: 'Signed dynamic EMVCo QR payloads + verified merchant-name display before PIN'
  },
  {
    id: 'mule-layering',
    name: 'Transnational Scam Mule-Account Layering',
    baseLikelihood: 86,
    baseImpact: 88,
    aiSignal: 'Graph fan-in/fan-out burst across newly onboarded accounts within <15 min',
    slaTier: 'P1 Immediate (<= 1h BOL Alert)',
    controlFeature: 'Automated velocity cooling-off cap + instant 1-tap BOL scam freeze button'
  },
  {
    id: 'api-abuse',
    name: 'Open-Banking API Credential Stuffing & Replay',
    baseLikelihood: 70,
    baseImpact: 90,
    aiSignal: 'Token replay / anomalous IP ASN / missing mTLS FAPI 2.0 client binding',
    slaTier: 'P1 Immediate (<= 1h BOL Alert)',
    controlFeature: 'FAPI 2.0 mTLS + DPoP sender-constrained tokens + automated rate-limit circuit breaker'
  },
  {
    id: 'social-impersonation',
    name: 'Impersonation & Fake Government / Bank Scam',
    baseLikelihood: 88,
    baseImpact: 76,
    aiSignal: 'First-time high-value transfer by vulnerable/older user during active phone call',
    slaTier: 'P2 Urgent (<= 4h BOL Digest)',
    controlFeature: 'Plain-Lao audio/visual scam warning prompt + customizable daily transaction limits'
  },
  {
    id: 'synthetic-kyc',
    name: 'Synthetic Identity PBO Onboarding Fraud',
    baseLikelihood: 64,
    baseImpact: 74,
    aiSignal: 'Device fingerprint collision across multiple e-wallet KYC submissions',
    slaTier: 'P2 Urgent (<= 4h BOL Digest)',
    controlFeature: 'Tiered e-KYC verification limits + shared BOL/PBO fraud-indicator watchlist'
  },
  {
    id: 'cross-border-split',
    name: 'Cross-Border Smurfing / Velocity Splitting',
    baseLikelihood: 72,
    baseImpact: 70,
    aiSignal: 'Repeated sub-threshold cross-border QR transfers within rolling 24h window',
    slaTier: 'P3 Standard (<= 24h Report)',
    controlFeature: 'Cumulative 24h cross-border transfer threshold + standardized incident XML/CSV log'
  }
]);

export const RT4D_TEMPLATE_SECTIONS = Object.freeze([
  { id: 'S01', name: '1. Project Overview', group: 'Core', focus: '4 BOL Objectives, 14 commercial banks, LAPNet, MSMEs & RCEP Art. 12.2/12.7 link' },
  { id: 'S02', name: '2. Project Description', group: 'Core', focus: '4 implemented activities: Diagnostic, Secure API/DLT Frameworks, Vientiane Dialogues, Literacy' },
  { id: 'S03', name: '3. Work Plan & Timeline', group: 'Core', focus: 'Activities, outputs, deliverables, responsible parties & realistic implementation dates' },
  { id: 'S04', name: '4. Risk Management & Sustainability', group: 'Core', focus: 'Stakeholder latency, consensus divergence, cross-cutting drift & BOL institutional handover' },
  { id: 'S05', name: '5. Child Protection & PSEAH (DFAT)', group: 'Safeguarding', focus: 'DFAT Child Protection & PSEAH safeguards for youth digital literacy & community outreach' },
  { id: 'S06', name: '6. Project Management & Reporting', group: 'Governance', focus: 'BOL Payment Systems Oversight Dept, RT4D Manager (Sianong Phomkong) & DFAT sign-offs' },
  { id: 'S07', name: '7. GEDSI Mainstreaming', group: 'Cross-Cutting', focus: 'Women, children, older persons, persons with disabilities — accessible audio/visual security controls' },
  { id: 'S08', name: '8. Communications & Media', group: 'Cross-Cutting', focus: 'Pre-, during-, and post-activity outreach communicating RCEP digital-trust benefits' },
  { id: 'S09', name: '9. Business Engagement', group: 'Cross-Cutting', focus: '14 commercial banks, PBOs, e-commerce platforms & cross-border Lao MSMEs' },
  { id: 'S10', name: '10. ASEAN LDE Priorities', group: 'Cross-Cutting', focus: 'Tailored proportionate standards for Lao PDR as an ASEAN Lesser Developed Economy (LDE)' },
  { id: 'S11', name: '11. MEL Framework', group: 'MEL', focus: 'Concrete "Number of..." / "Percent of..." output, outcome & gender-disaggregated indicators' }
]);

export const RT4D_MEL_INDICATORS = Object.freeze([
  { id: 'MEL-01', outcome: 'Outcome 1 (Regulatory)', indicator: 'Number of BOL technical guidelines drafted for API security, blockchain & cross-border QR under RCEP Art. 12.2/12.7', target: '3 frameworks', collector: 'BOL Payment Systems Oversight Dept' },
  { id: 'MEL-02', outcome: 'Outcome 2 (Operators)', indicator: 'Percent of 14 integrated commercial banks & PBOs completing API/cyber readiness gap self-assessment', target: '>= 85% (12/14)', collector: 'LAPNet + BOL Supervisory Portal' },
  { id: 'MEL-03', outcome: 'Outcome 3 (AI Fraud)', indicator: 'Percent of payment operators adopting standardized AI-assisted fraud incident reporting protocol', target: '>= 80% within 12m', collector: 'BOL Incident Desk' },
  { id: 'MEL-04', outcome: 'Outcome 4 (GEDSI)', indicator: 'Number of women, older persons & persons with disabilities reached via accessible scam-awareness campaigns', target: '>= 50% female / 100% accessible', collector: 'BOL Consumer Unit + GEDSI Partner' }
]);

export const RT4D_DESIGN_MILESTONES = Object.freeze([
  { id: 'T1_1_INCEPTION', label: 'Task 1.1: Inception Meetings w/ RT4D & BOL (Week 1)', deps: [] },
  { id: 'T1_2_WORKPLAN', label: 'Task 1.2: Develop & Submit Project Design Work Plan (Week 1)', deps: ['T1_1_INCEPTION'] },
  { id: 'T1_3_WP_APPROVE', label: 'Task 1.3-1.4: RT4D & BOL Work Plan Review & Revision (Weeks 2-3)', deps: ['T1_2_WORKPLAN'] },
  { id: 'T2_1_CONSULT', label: 'Task 2.1: Stakeholder Consultations w/ BOL, Banks & PBOs (Week 3)', deps: ['T1_3_WP_APPROVE'] },
  { id: 'T2_2_SUMMARY', label: 'Task 2.2-2.3: Consultation Summary (<= 3 pages) & Approval (Week 4)', deps: ['T2_1_CONSULT'] },
  { id: 'T3_1_DRAFT', label: 'Task 3.1-3.2: 11-Section Project Design Draft + MEL/GEDSI Sync (Weeks 4-5)', deps: ['T2_2_SUMMARY'] },
  { id: 'T3_3_FEEDBACK', label: 'Task 3.3: RT4D & BOL Structured Feedback on Draft (Week 5)', deps: ['T3_1_DRAFT'] },
  { id: 'T4_1_REVISE1', label: 'Task 4.1-4.3: Round 1 Revision & Clarification Meeting (Weeks 5-6)', deps: ['T3_3_FEEDBACK'] },
  { id: 'T4_4_REVISE2', label: 'Task 4.4: Round 2 Final Alignment Revision (Weeks 6-7)', deps: ['T4_1_REVISE1'] },
  { id: 'T4_5_APPROVAL', label: 'Task 4.5: Final Approval by RT4D, BOL & Australia DFAT (Weeks 7-8)', deps: ['T4_4_REVISE2'] }
]);

// --- WCAG 2.1 Exact Relative Luminance (0.04045 sRGB threshold) ---
export function parseHex(hex) {
  const clean = String(hex || '').trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255
  ];
}

export function relativeLuminance(hex) {
  const [r, g, b] = parseHex(hex).map((c) =>
    c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export function auditPaletteAAA(pairs = RT4D_PALETTE_AUDIT) {
  const rows = pairs.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, passAAA: ratio >= 7.0 };
  });
  return {
    rows,
    minRatio: Math.min(...rows.map((r) => r.ratio)),
    allPassAAA: rows.every((r) => r.passAAA)
  };
}

// --- Payment Ecosystem Readiness & Gap-to-Target Scorer ---
export function computeEntityReadiness(entity) {
  const score = Number(
    (
      entity.apiSec * 0.25 +
      entity.qrInterop * 0.20 +
      entity.aiFraud * 0.20 +
      entity.dltGov * 0.15 +
      entity.cyber87 * 0.20
    ).toFixed(1)
  );
  return { ...entity, composite: score };
}

export function computeEcosystemSummary(entities, targetThreshold = 75) {
  const list = (Array.isArray(entities) ? entities : []).map(computeEntityReadiness);
  const target = Math.max(50, Math.min(95, Number(targetThreshold) || 75));
  if (list.length === 0) {
    return { count: 0, meanScore: 0, readyCount: 0, gapCount: 0, target, rows: [] };
  }
  const meanScore = Number((list.reduce((s, e) => s + e.composite, 0) / list.length).toFixed(1));
  const rows = list.map((e) => ({
    ...e,
    meetsTarget: e.composite >= target,
    gapPoints: Number(Math.max(0, target - e.composite).toFixed(1))
  }));
  const readyCount = rows.filter((r) => r.meetsTarget).length;
  return {
    count: rows.length,
    meanScore,
    readyCount,
    gapCount: rows.length - readyCount,
    target,
    rows
  };
}

// --- AI Fraud Typology Risk & Mitigation Simulator ---
export function evaluateFraudScenario(typologyId, aiCoveragePct = 65, consumerControlsActive = true) {
  const typ = FRAUD_TYPOLOGIES.find((f) => f.id === typologyId) || FRAUD_TYPOLOGIES[0];
  const aiCov = Math.max(0, Math.min(100, Number(aiCoveragePct) || 0));
  const inherentRisk = Number(((typ.baseLikelihood * 0.5 + typ.baseImpact * 0.5)).toFixed(1));
  const aiReduction = Number(((aiCov / 100) * 0.42 * inherentRisk).toFixed(1));
  const controlReduction = consumerControlsActive ? Number((0.18 * inherentRisk).toFixed(1)) : 0;
  const residualRisk = Number(Math.max(8, inherentRisk - aiReduction - controlReduction).toFixed(1));
  const band = residualRisk >= 60 ? 'CRITICAL' : residualRisk >= 38 ? 'ELEVATED' : 'CONTROLLED';
  return {
    id: typ.id,
    name: typ.name,
    inherentRisk,
    aiReduction,
    controlReduction,
    residualRisk,
    band,
    slaTier: typ.slaTier,
    aiSignal: typ.aiSignal,
    controlFeature: typ.controlFeature
  };
}

// --- RT4D 11-Section Project Design Completeness Evaluator ---
export function evaluateDesignCompleteness(checkedIds) {
  const set = new Set(Array.isArray(checkedIds) ? checkedIds : []);
  const total = RT4D_TEMPLATE_SECTIONS.length;
  const done = RT4D_TEMPLATE_SECTIONS.filter((s) => set.has(s.id)).length;
  const missing = RT4D_TEMPLATE_SECTIONS.filter((s) => !set.has(s.id)).map((s) => s.name);
  const pct = Number(((done / total) * 100).toFixed(1));
  return {
    done,
    total,
    pct,
    dfatReady: done === total,
    missing
  };
}

// --- Wilson 95% CI + Small-Bank Anonymity Suppression (n < 5) ---
export function wilsonScoreInterval(successes, total, minCell = 5) {
  const n = Math.max(0, Math.floor(Number(total) || 0));
  const k = Math.max(0, Math.min(n, Math.floor(Number(successes) || 0)));
  if (n === 0) {
    return { n: 0, k: 0, suppressed: true, reason: 'No observations', p: null, low: null, high: null };
  }
  if (n < minCell) {
    return {
      n,
      k,
      suppressed: true,
      reason: `Suppressed (n=${n} < ${minCell} confidential bank/PBO anonymity threshold)`,
      p: null,
      low: null,
      high: null
    };
  }
  const z = 1.959963984540054;
  const p = k / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  return {
    n,
    k,
    suppressed: false,
    reason: 'Disclosable aggregate',
    p: Number((p * 100).toFixed(1)),
    low: Number((Math.max(0, center - margin) * 100).toFixed(1)),
    high: Number((Math.min(1, center + margin) * 100).toFixed(1))
  };
}

// --- Lao PDR Payment & Consumer PII Scrubber (RT4D Sec. X + Law No. 87/NA) ---
export function scrubLaoPaymentPii(text) {
  const raw = String(text || '');
  const counts = { account: 0, laoPhone: 0, email: 0, qrTerminal: 0, natId: 0 };
  let out = raw;

  out = out.replace(/\b(?:BCEL|JDB|LDB|ACLEDA|LAPNET)-[A-Z0-9]{4,12}\b/gi, () => {
    counts.account += 1;
    return '[REDACTED_PAYMENT_ACCT]';
  });
  out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, () => {
    counts.email += 1;
    return '[REDACTED_EMAIL]';
  });
  out = out.replace(/(?<!\d)(?:\+856[\s.-]?20|\b020)[\s.-]?\d{4}[\s.-]?\d{4}(?!\d)/g, () => {
    counts.laoPhone += 1;
    return '[REDACTED_LAO_PHONE]';
  });
  out = out.replace(/\bLAOQR-TERM-\d{4,8}\b/gi, () => {
    counts.qrTerminal += 1;
    return '[REDACTED_QR_TERMINAL]';
  });
  out = out.replace(/\b(?:LAO-NID-\d{6,10}|P\d{7,9})\b/gi, () => {
    counts.natId += 1;
    return '[REDACTED_CITIZEN_ID]';
  });

  const totalRedactions = Object.values(counts).reduce((a, b) => a + b, 0);
  return { scrubbed: out, counts, totalRedactions };
}

// --- OWASP CWE-1236 CSV Neutralizer (Including Multi-Line CRLF Guard) ---
export function sanitizeCsvCell(val) {
  const raw = String(val ?? '');
  const hasFormulaRisk = /(?:^|[\r\n])[\t\v\f ]*[=+\-@]/.test(raw) || /^[\t\r\n]/.test(raw);
  const flattened = raw.replace(/\r\n|\r|\n/g, ' ');
  const neutralized = hasFormulaRisk ? `'${flattened}` : flattened;
  if (/[",]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function buildSafeCsv(headers, rows) {
  const headLine = headers.map(sanitizeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(sanitizeCsvCell).join(','));
  return [headLine, ...bodyLines].join('\r\n');
}

// --- RT4D Egnyte Controlled-Repository Path-Traversal Guard ---
export function isSafeEgnytePath(inputPath) {
  if (typeof inputPath !== 'string' || inputPath.length === 0 || inputPath.length > 200) {
    return false;
  }
  if (/[\x00-\x1f\\]/.test(inputPath)) return false;
  if (/^[a-zA-Z]:/.test(inputPath) || inputPath.startsWith('/')) return false;
  let decoded = inputPath;
  try {
    decoded = decodeURIComponent(inputPath);
  } catch {
    return false;
  }
  if (decoded.includes('\\') || decoded.includes('..') || decoded.startsWith('/')) return false;
  const segments = decoded.split('/');
  if (segments.some((s) => s === '' || s === '.' || s === '..')) return false;
  return /^[a-zA-Z0-9._/-]+$/.test(decoded);
}

// --- Bounded <= 2,000-Node Prototype-Pollution-Safe DAG Validator ---
export function validateWorkflowDag(nodes) {
  if (!Array.isArray(nodes) || nodes.length === 0) {
    return { valid: false, error: 'DAG requires at least one milestone node.', order: [] };
  }
  if (nodes.length > MAX_DAG_NODES) {
    return {
      valid: false,
      error: `DAG node limit exceeded (${nodes.length} > ${MAX_DAG_NODES}).`,
      order: []
    };
  }
  const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
  const map = Object.create(null);
  for (const n of nodes) {
    if (!n || typeof n.id !== 'string' || n.id.length === 0 || FORBIDDEN_KEYS.has(n.id)) {
      return { valid: false, error: `Invalid or forbidden node id: ${String(n && n.id)}`, order: [] };
    }
    if (Object.prototype.hasOwnProperty.call(map, n.id)) {
      return { valid: false, error: `Duplicate node id: ${n.id}`, order: [] };
    }
    const deps = Array.isArray(n.deps) ? n.deps : [];
    for (const d of deps) {
      if (typeof d !== 'string' || FORBIDDEN_KEYS.has(d)) {
        return { valid: false, error: `Invalid or forbidden dependency key: ${String(d)}`, order: [] };
      }
    }
    map[n.id] = deps;
  }

  for (const id of Object.keys(map)) {
    for (const d of map[id]) {
      if (!Object.prototype.hasOwnProperty.call(map, d)) {
        return { valid: false, error: `Missing dependency "${d}" referenced by "${id}".`, order: [] };
      }
    }
  }

  const state = Object.create(null);
  const order = [];
  for (const root of Object.keys(map)) {
    if (state[root] === 2) continue;
    const stack = [{ id: root, idx: 0 }];
    state[root] = 1;
    while (stack.length > 0) {
      const top = stack[stack.length - 1];
      const deps = map[top.id];
      if (top.idx < deps.length) {
        const depId = deps[top.idx];
        top.idx += 1;
        if (state[depId] === 1) {
          return { valid: false, error: `Cycle detected involving "${top.id}" -> "${depId}".`, order: [] };
        }
        if (!state[depId]) {
          state[depId] = 1;
          stack.push({ id: depId, idx: 0 });
        }
      } else {
        state[top.id] = 2;
        order.push(top.id);
        stack.pop();
      }
    }
  }

  return { valid: true, error: null, nodeCount: nodes.length, order };
}
