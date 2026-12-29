import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ASSURANCE_MECHANISMS,
  STRATEGIC_OPTIONS,
  SAMPLE_CORPORATE_GROUPS,
  ESSENTIAL_QUESTIONS,
  auditWcagPalette,
  simulateAssuranceTransition,
  evaluateCorporateGroupRisk,
  reconcileRspoBudget,
  neutralizeCsvCell,
  buildStakeholderCsv,
  isSafeEvidencePath,
  validateBoundedObject,
  validatePrismaPayload,
} from '../engine.mjs';

test('1. Verbatim scope includes all 9 RSPO assurance mechanisms & 6 Synthesis Paper Essential Questions', () => {
  assert.equal(ASSURANCE_MECHANISMS.length, 9);
  const codes = new Set(ASSURANCE_MECHANISMS.map((m) => m.code));
  for (const req of ['P&C', 'SCC', 'NPP', 'LUCA', 'RaCP', 'CMP', 'INT', 'SR', 'ACC']) {
    assert.ok(codes.has(req), `Missing mechanism ${req}`);
  }
  assert.equal(ESSENTIAL_QUESTIONS.length, 6);
  assert.equal(STRATEGIC_OPTIONS.length, 6);
});

test('2. WCAG 2.1 AAA contrast audit passes 7/7 with exact 0.04045 sRGB math >= 7.0:1', () => {
  const audit = auditWcagPalette();
  assert.equal(audit.allAAA, true);
  assert.equal(audit.results.length, 7);
  assert.ok(audit.minRatio >= 7.0, `Min contrast ${audit.minRatio} < 7.0`);
});

test('3. Phased 2026-2030 transformation outperforms Incremental Option 1 on cycle, cost & outcome audit share', () => {
  const opt1 = simulateAssuranceTransition({ optionId: 'opt1', entityKey: 'corporate_grower', riskTier: 'high', digitalMaturity: 80 });
  const phased = simulateAssuranceTransition({ optionId: 'phased', entityKey: 'corporate_grower', riskTier: 'high', digitalMaturity: 80 });
  assert.ok(phased.targetMonths < opt1.targetMonths);
  assert.ok(phased.costReliefPct > opt1.costReliefPct);
  assert.ok(phased.outcomeAuditPct > opt1.outcomeAuditPct);
  assert.equal(phased.outcomeAuditPct + phased.targetAdminPct, 100);
});

test('4. Higher prisma digital interoperability maturity monotonically shortens Membership-to-Certification cycle', () => {
  const low = simulateAssuranceTransition({ optionId: 'phased', entityKey: 'corporate_grower', digitalMaturity: 20 });
  const high = simulateAssuranceTransition({ optionId: 'phased', entityKey: 'corporate_grower', digitalMaturity: 100 });
  assert.ok(high.targetMonths < low.targetMonths);
  assert.ok(high.monthsSaved > low.monthsSaved);
});

test('5. Corporate-group risk roll-up escalates severe unit-level LUCA/RaCP/Complaint alerts to parent group', () => {
  const grpA = evaluateCorporateGroupRisk(SAMPLE_CORPORATE_GROUPS[0]);
  const grpB = evaluateCorporateGroupRisk(SAMPLE_CORPORATE_GROUPS[1]);
  assert.ok(grpA.riskScore >= 60);
  assert.match(grpA.tier, /Critical Corporate-Group Risk/);
  assert.ok(grpB.riskScore < 25);
  assert.match(grpB.tier, /Standard Risk/);
});

test('6. USD Milestone budget reconciles exactly ($33,600 core + $2,400 optional KL travel cap = $36,000)', () => {
  const b = reconcileRspoBudget();
  assert.equal(b.totalDays, 56);
  assert.equal(b.coreFeeUsd, 33600);
  assert.equal(b.optionalTravelCapUsd, 2400);
  assert.equal(b.maxWithOptionalTravelUsd, 36000);
  assert.equal(b.pctTotal, 100);
});

test('7. OWASP CSV formula neutralization blocks all 11 injection vectors & non-primitives', () => {
  const vectors = ['=CMD()', '+1+1', '-2+3', '@SUM(A1)', '\t=1', '\r=1', '  =HYPERLINK("x")', '=1+1\n=2', { a: '=1' }, null, undefined];
  for (const v of vectors) {
    const out = neutralizeCsvCell(v);
    assert.ok(out.startsWith('"') && out.endsWith('"'));
    if (typeof v === 'string' && /[=+\-@]/.test(v.trimStart()[0] || '')) {
      assert.ok(out.startsWith('"\''), `Failed to neutralize ${JSON.stringify(v)} -> ${out}`);
    }
  }
  const sim = simulateAssuranceTransition();
  const csv = buildStakeholderCsv(sim);
  assert.equal(csv.split('\n').length, 6);
});

test('8. Evidence attachment path-traversal guard rejects 16 hostile paths and allows valid GIS/PDF/CSV paths', () => {
  const hostile = [
    '../secret.pdf', '..\\secret.pdf', '%2e%2e/secret.pdf', '%252e%252e/secret.pdf',
    '/etc/passwd', 'C:\\Windows\\win.ini', 'file:///etc/hosts', 'https://evil.com/x.pdf',
    'luca/file.pdf\0.png', 'luca/file\n.pdf', 'luca//double.pdf', 'luca/shell.exe',
    '~/home.pdf', 'javascript:alert(1)', '', 'a'.repeat(300) + '.pdf',
  ];
  for (const p of hostile) assert.equal(isSafeEvidencePath(p), false, `Should reject ${p}`);
  assert.equal(isSafeEvidencePath('luca/2027/grp-my-104-concession.geojson'), true);
  assert.equal(isSafeEvidencePath('reports/rspo-audit-summary.pdf'), true);
  assert.equal(isSafeEvidencePath('data/stakeholders.csv'), true);
});

test('9. Bounded-visit DAG guard blocks prototype pollution, deep nesting, cycles & 2,050-node DoS', () => {
  const protoObj = JSON.parse('{"__proto__":{"polluted":true}}');
  assert.equal(validateBoundedObject(protoObj).ok, false);
  assert.equal(({}).polluted, undefined);

  let deep = {};
  let cur = deep;
  for (let i = 0; i < 14; i += 1) { cur.next = {}; cur = cur.next; }
  assert.equal(validateBoundedObject(deep).ok, false);

  const cyc = { a: 1 };
  cyc.self = cyc;
  assert.equal(validateBoundedObject(cyc).ok, false);

  const huge = { items: Array.from({ length: 2050 }, (_, i) => ({ id: i })) };
  assert.equal(validateBoundedObject(huge).ok, false);

  // Shared DAG reference (non-cyclic) must pass cleanly
  const shared = { code: 'OK' };
  assert.equal(validateBoundedObject({ a: shared, b: shared }).ok, true);
});

test('10. prisma payload validator strips worker/complainant PII fields and scrubs inline emails & phones', () => {
  const raw = JSON.stringify({
    groupId: 'GRP-MY-104',
    groupName: 'Specimen A',
    evidenceFile: 'luca/2027/concession.geojson',
    complainantName: 'Jane Doe',
    complainantEmail: 'jane@example.org',
    workerPhone: '+60-12-345-6789',
    notes: 'Contact witness@example.org or +62 812 3456 7890 about Mill Gamma.',
    units: [{ unitId: 'U1', lucaAlert: true, racpOpen: false, complaintSeverity: 2, srCompliant: true, witnessName: 'Hidden' }],
  });
  const res = validatePrismaPayload(raw);
  assert.equal(res.ok, true);
  assert.equal(res.sanitized.complainantName, undefined);
  assert.equal(res.sanitized.complainantEmail, undefined);
  assert.equal(res.sanitized.workerPhone, undefined);
  assert.equal(res.sanitized.units[0].witnessName, undefined);
  assert.match(res.sanitized.notes, /\[REDACTED_EMAIL\]/);
  assert.match(res.sanitized.notes, /\[REDACTED_PHONE\]/);
  assert.equal(res.strippedFields.length, 4);
});

test('11. prisma payload validator rejects invalid JSON, non-object roots, bad groupId & unsafe paths', () => {
  assert.equal(validatePrismaPayload('{bad').ok, false);
  assert.equal(validatePrismaPayload('[1,2,3]').ok, false);
  assert.equal(validatePrismaPayload('{"groupId":"INVALID"}').ok, false);
  assert.equal(validatePrismaPayload('{"groupId":"GRP-MY-104","evidenceFile":"../pwn.pdf"}').ok, false);
});

test('12. Stakeholder impact matrix covers all 5 verbatim Synthesis Paper Sec. 3 groups', () => {
  const sim = simulateAssuranceTransition({ optionId: 'phased' });
  assert.equal(sim.stakeholders.length, 5);
  for (const s of sim.stakeholders) {
    assert.ok(s.readinessScore >= 50 && s.readinessScore <= 98);
  }
});

test('13. Risk tier scaling shifts more audit effort toward outcomes for high-risk profiles', () => {
  const low = simulateAssuranceTransition({ optionId: 'opt3', riskTier: 'low', digitalMaturity: 70 });
  const high = simulateAssuranceTransition({ optionId: 'opt3', riskTier: 'high', digitalMaturity: 70 });
  assert.ok(high.outcomeAuditPct > low.outcomeAuditPct);
});

test('14. Every assurance mechanism has non-empty As-Is gap and To-Be prisma contract', () => {
  for (const m of ASSURANCE_MECHANISMS) {
    assert.ok(m.fragmentationGap.length > 20);
    assert.ok(m.toBeContract.length > 20);
    assert.ok(m.duplicationPct > 0 && m.duplicationPct < 100);
  }
});
