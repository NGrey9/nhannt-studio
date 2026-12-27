import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTERVENTIONS,
  ACTORS,
  EVIDENCE_DOMAINS,
  NT_WORK_PACKAGES,
  NT_PALETTE_TOKENS,
  evaluatePreventionEconomics,
  validatePreventionPath,
  validatePreventionPayload,
  sanitizeCsvCell,
  exportDomainsToCsv,
  calculateNtPricing,
  computeContrastRatio
} from '../engine.mjs';

test('1. All 4 brief urban interventions, 6 outcome domains & 6 institutional actors present with 100% share sums', () => {
  assert.equal(INTERVENTIONS.length, 4);
  assert.equal(EVIDENCE_DOMAINS.length, 6);
  assert.equal(ACTORS.length, 6);
  for (const item of INTERVENTIONS) {
    const pSum = Object.values(item.payerShares).reduce((a, b) => a + b, 0);
    const bSum = Object.values(item.benefitShares).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(pSum - 1.0) < 1e-9, `${item.id} payer share sum ${pSum}`);
    assert.ok(Math.abs(bSum - 1.0) < 1e-9, `${item.id} benefit share sum ${bSum}`);
  }
});

test('2. 3-Tier HM Treasury Prevention value conservation & Cost of Inaction calculation', () => {
  const res = evaluatePreventionEconomics({ archetypeId: 'northern_town', horizonYears: 10, includeWellbeing: true, optimismBiasPct: 15 });
  assert.equal(res.pvCashableGbp + res.pvNonCashableGbp + res.pvWellbeingGbp, res.pvTotalBenefitsGbp);
  assert.equal(res.pvTotalBenefitsGbp - res.pvCostsGbp, res.npvGbp);
  assert.ok(res.totalBcr > res.fiscalBcr && res.fiscalBcr > 1.0);
  assert.ok(res.pvInactionCostGbp > 0);
  // Inaction damage must compound monotonically year over year
  assert.ok(res.yearly[9].inactionDamage > res.yearly[0].inactionDamage);
});

test('3. Excluding wider WELLBY value isolates public fiscal savings cleanly', () => {
  const full = evaluatePreventionEconomics({ includeWellbeing: true });
  const fiscal = evaluatePreventionEconomics({ includeWellbeing: false });
  assert.equal(fiscal.pvWellbeingGbp, 0);
  assert.equal(fiscal.totalBcr, fiscal.fiscalBcr);
  assert.ok(fiscal.pvTotalBenefitsGbp < full.pvTotalBenefitsGbp);
});

test('4. Distributional Who-Pays vs Who-Benefits sums conserve 100% of PV costs and PV benefits', () => {
  const res = evaluatePreventionEconomics({ archetypeId: 'inner_city_borough' });
  const costSum = res.distribution.reduce((a, d) => a + d.pvCostGbp, 0);
  const benSum = res.distribution.reduce((a, d) => a + d.pvBenefitGbp, 0);
  assert.ok(Math.abs(costSum - res.pvCostsGbp) <= 6, `Actor cost sum drift: ${costSum} vs ${res.pvCostsGbp}`);
  assert.ok(Math.abs(benSum - res.pvTotalBenefitsGbp) <= 6, `Actor benefit sum drift: ${benSum} vs ${res.pvTotalBenefitsGbp}`);
  // Local authorities bear majority of cost while NHS captures net surplus (wrong-pocket phenomenon!)
  const la = res.distribution.find((d) => d.id === 'local_auth');
  const nhs = res.distribution.find((d) => d.id === 'nhs_icb');
  assert.ok(la.costSharePct > 50 && la.wrongPocketGapPp < 0);
  assert.ok(nhs.wrongPocketGapPp > 10);
  assert.ok(res.wrongPocketIndex > 35);
});

test('5. Increasing HM Treasury optimism bias reduces BCR monotonically', () => {
  const b0 = evaluatePreventionEconomics({ optimismBiasPct: 0 });
  const b15 = evaluatePreventionEconomics({ optimismBiasPct: 15 });
  const b35 = evaluatePreventionEconomics({ optimismBiasPct: 35 });
  assert.ok(b0.totalBcr > b15.totalBcr && b15.totalBcr > b35.totalBcr);
});

test('6. Object.hasOwn prototype-pollution guards across archetypes, interventions & VAT modes', () => {
  for (const evil of ['toString', 'constructor', '__proto__', 'valueOf', 'hasOwnProperty']) {
    const res = evaluatePreventionEconomics({ archetypeId: evil, activeIds: [evil, 'I01'] });
    assert.equal(res.archetype.id, 'northern_town');
    assert.deepEqual(res.activeIds, ['I01']);
    assert.ok(Number.isFinite(res.totalBcr));

    const p = calculateNtPricing({ vatMode: evil });
    assert.equal(p.vatRate, 0);
    assert.equal(p.totalInvoiced, 26400);
  }
});

test('7. Hardened evidence dataset path validator blocks traversal, schemes & pass-1 double encoding', () => {
  assert.equal(validatePreventionPath('ntc_evidence/enca/urban_canopy_england_2026.csv').allowed, true);
  assert.equal(validatePreventionPath('ntc_evidence/case_studies/bristol_suds.json').allowed, true);

  const attacks = [
    '', '   ',
    'https://evil.com/ntc_evidence/enca/a.csv',
    '//evil.com/ntc_evidence/enca/a.csv',
    'javascript:alert(1)',
    'file:///etc/passwd',
    'ntc_evidence/nhs/%252e%252e/patients.csv',
    'ntc_evidence/nhs/%252f%252fevil.csv',
    'ntc_evidence/nhs/../enca/a.csv',
    'ntc_evidence\\nhs\\a.csv',
    'ntc_evidence/nhs/a.csv\r\nX:1',
    'ntc_evidence/nhs/a.csv\x00.txt',
    'ntc_evidence/other/a.csv',
    'ntc_evidence/nhs/shell.exe',
    '%E0%A4%A'
  ];
  for (const bad of attacks) {
    assert.equal(validatePreventionPath(bad).allowed, false, `Should reject: ${bad}`);
  }
  assert.equal(validatePreventionPath('ntc_evidence/nhs/%252e%252e/patients.csv').code, 'REJECTED_DOUBLE_ENCODING');
});

test('8. Depth-guarded recursive UK GDPR PII validator catches nested PII, excessive nesting (>16) & circular refs', () => {
  const ok = validatePreventionPayload({
    schema_version: 'ntc-prevention-v1',
    case_studies: [{ intervention_id: 'I01', archetype_id: 'northern_town', annual_cashable_gbp: 265000 }]
  });
  assert.equal(ok.valid, true);

  // Nested health PII blocked
  const nestedPii = validatePreventionPayload({
    schema_version: 'ntc-prevention-v1',
    case_studies: [{
      intervention_id: 'I03', archetype_id: 'northern_town', annual_cashable_gbp: 320000,
      cohort: { referral: { nhs_number: '999-123-4567', email: 'p@nhs.uk' } }
    }]
  });
  assert.equal(nestedPii.valid, false);
  assert.ok(nestedPii.errors.some((e) => e.includes('nhs_number')));
  assert.ok(nestedPii.errors.some((e) => e.includes('email')));

  // Excessive nesting (>16) explicitly emits DEPTH_LIMIT_EXCEEDED validation error (#533 hardening!)
  let deep = { leaf: 1 };
  for (let i = 0; i < 20; i++) deep = { child: deep };
  const deepRes = validatePreventionPayload({
    schema_version: 'ntc-prevention-v1',
    case_studies: [{ intervention_id: 'I01', archetype_id: 'northern_town', annual_cashable_gbp: 100, deep }]
  });
  assert.equal(deepRes.valid, false);
  assert.ok(deepRes.errors.some((e) => e.includes('DEPTH_LIMIT_EXCEEDED')));

  // Circular object explicitly emits CIRCULAR_REFERENCE_DETECTED without stack overflow
  const cyc = { schema_version: 'ntc-prevention-v1', case_studies: [{ intervention_id: 'I01', archetype_id: 'northern_town', annual_cashable_gbp: 100 }] };
  cyc.self = cyc;
  const cycRes = validatePreventionPayload(cyc);
  assert.equal(cycRes.valid, false);
  assert.ok(cycRes.errors.some((e) => e.includes('CIRCULAR_REFERENCE_DETECTED')));
});

test('9. Prototype keys blocked inside case_studies schema rows', () => {
  const res = validatePreventionPayload({
    schema_version: 'ntc-prevention-v1',
    case_studies: [{ intervention_id: 'constructor', archetype_id: '__proto__', annual_cashable_gbp: 100 }]
  });
  assert.equal(res.valid, false);
});

test('10. OWASP CSV formula injection sanitizer neutralizes all dangerous leading tokens', () => {
  const payloads = ['=1+1', '+CMD()', '-2+3', '@SUM(A1)', '\t=1', '\r=1', '  =HYPERLINK()', ' +cmd', ' -1', ' @x'];
  for (const p of payloads) {
    assert.ok(sanitizeCsvCell(p).startsWith(`"'`), `Failed CSV guard: ${p}`);
  }
  assert.equal(exportDomainsToCsv(EVIDENCE_DOMAINS).split('\r\n').length, 7);
});

test('11. Exact 8-Week Work Package / Day / Cost / Percentage / £30k Cap sums', () => {
  assert.equal(NT_WORK_PACKAGES.length, 4);
  const days = NT_WORK_PACKAGES.reduce((a, w) => a + w.days, 0);
  const cost = NT_WORK_PACKAGES.reduce((a, w) => a + w.costGbp, 0);
  assert.equal(days, 44);
  assert.equal(cost, 26400);
  for (const w of NT_WORK_PACKAGES) assert.equal(w.days * 600, w.costGbp);

  const calc = calculateNtPricing({ vatMode: 'outside_uk_scope' });
  assert.equal(calc.totalDays, 44);
  assert.equal(calc.totalExclVat, 26400);
  assert.equal(calc.supplierVat, 0);
  assert.equal(calc.totalInvoiced, 26400);
  assert.equal(calc.headroomUnderCap, 3600);
  assert.equal(calc.headroomPct, 12.0);
  assert.equal(calc.openToolFeeGbp, 0);
  const pctSum = calc.schedule.reduce((a, r) => a + r.pct, 0);
  assert.ok(Math.abs(pctSum - 100.0) <= 0.02);
});

test('12. 20% UK VAT domestic comparator computes exact £5,280 VAT delta', () => {
  const comp = calculateNtPricing({ vatMode: 'uk_standard_20' });
  assert.equal(comp.supplierVat, 5280);
  assert.equal(comp.totalInvoiced, 31680);
});

test('13. Exact WCAG 2.1 (0.04045 threshold) contrast verification for National Trust & Crown Estate tokens', () => {
  assert.equal(computeContrastRatio('#00293E', '#FFFFFF'), 15.14);
  assert.equal(computeContrastRatio('#00612F', '#FFFFFF'), 7.63);
  assert.equal(computeContrastRatio('#007A3B', '#FFFFFF'), 5.46);
  assert.equal(computeContrastRatio('#FFDF01', '#00293E'), 11.4);
  assert.equal(computeContrastRatio('#FFDF01', '#FFFFFF'), 1.33); // Raw NT yellow fails white -> calibrated to #7A5600
  assert.equal(computeContrastRatio('#7A5600', '#FFFFFF'), 6.65);
  assert.equal(computeContrastRatio('#04667B', '#FFFFFF'), 6.58);
  for (const t of NT_PALETTE_TOKENS) {
    assert.ok(computeContrastRatio(t.fg, t.bg) >= t.minRatio, `${t.token} contrast failed`);
  }
});

test('14. Horizon BCR monotonicity & empty intervention portfolio safe handling without NaN', () => {
  const y5 = evaluatePreventionEconomics({ horizonYears: 5 });
  const y10 = evaluatePreventionEconomics({ horizonYears: 10 });
  const y15 = evaluatePreventionEconomics({ horizonYears: 15 });
  assert.ok(y15.totalBcr > y10.totalBcr && y10.totalBcr > y5.totalBcr);

  const empty = evaluatePreventionEconomics({ activeIds: [] });
  assert.equal(empty.activeCount, 0);
  assert.equal(empty.pvTotalBenefitsGbp, 0);
  assert.ok(Number.isFinite(empty.totalBcr) && Number.isFinite(empty.wrongPocketIndex));
});
