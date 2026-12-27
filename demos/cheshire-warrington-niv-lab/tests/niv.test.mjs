import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DELIVERY_OPTIONS,
  PIPELINE_SCHEMES,
  STEERING_GROUP,
  ECW_WORKSTREAMS,
  ECW_PALETTE_TOKENS,
  appraiseDeliveryOptions,
  evaluatePipelinePortfolio,
  evaluateMarketDemand,
  validateNivArtifactPath,
  validateNivSubmissionPayload,
  sanitizeCsvCell,
  exportPipelineToCsv,
  calculateEcwPricing,
  computeContrastRatio
} from '../engine.mjs';

test('1. All 4 ITT WS1 delivery options, 8 WS3 pipeline schemes & 10 Steering Group stakeholders present', () => {
  assert.equal(Object.keys(DELIVERY_OPTIONS).length, 4);
  assert.equal(PIPELINE_SCHEMES.length, 8);
  assert.equal(STEERING_GROUP.length, 10);
  assert.deepEqual(PIPELINE_SCHEMES.map((s) => s.id), ['P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07', 'P08']);
});

test('2. Multi-criteria WS1 Options Appraisal scores cleanly in [0, 100] and ranks Option C highest at baseline weights', () => {
  const res = appraiseDeliveryOptions();
  assert.equal(res.ranked.length, 4);
  assert.equal(res.recommended.id, 'opt_c');
  for (const r of res.ranked) {
    assert.ok(r.score100 > 0 && r.score100 <= 100);
    assert.ok(r.weightedScore5 > 0 && r.weightedScore5 <= 5);
  }
});

test('3. HM Treasury Five-Case Green Book NPV/BCR & anti-double-counting revenue stackability invariants', () => {
  const core6 = evaluatePipelinePortfolio({ optionId: 'opt_c', legalId: 'cic', additionalityHaircutPct: 15, horizonYears: 10 });
  assert.equal(core6.schemeCount, 6);
  assert.equal(core6.launchViable, true);
  assert.ok(core6.bcr > 1.0, `Expected BCR > 1.0, got ${core6.bcr}`);
  assert.ok(core6.npvGbp > 0, `Expected positive NPV, got ${core6.npvGbp}`);
  assert.ok(core6.doubleCountPreventedAnnualGbp > 0, 'Haircut must reduce gross stacked revenue');
  assert.equal(
    core6.revenueSplit.bng + core6.revenueSplit.waterNfm + core6.revenueSplit.carbon + core6.revenueSplit.socialValue,
    core6.stackableAnnualRevenueGbp
  );
  assert.equal(core6.stackableAnnualRevenueGbp + core6.doubleCountPreventedAnnualGbp, core6.grossAnnualRevenueGbp);
});

test('4. Turning off Carbon & Social Value stacking lowers revenue conservatively without breaking accounting', () => {
  const full = evaluatePipelinePortfolio({ allowCarbonStack: true, allowSocialValueStack: true, additionalityHaircutPct: 15 });
  const coreOnly = evaluatePipelinePortfolio({ allowCarbonStack: false, allowSocialValueStack: false, additionalityHaircutPct: 15 });
  assert.ok(coreOnly.stackableAnnualRevenueGbp < full.stackableAnnualRevenueGbp);
  assert.equal(coreOnly.revenueSplit.carbon, 0);
  assert.equal(coreOnly.revenueSplit.socialValue, 0);
});

test('5. Legal structure surplus recycling & reserve allocations never exceed operating surplus', () => {
  for (const legalId of ['hosted', 'cic', 'clg', 'cls']) {
    const res = evaluatePipelinePortfolio({ legalId, horizonYears: 10 });
    for (const yr of res.yearly) {
      assert.ok(yr.reserveAlloc + yr.communityRecycle <= yr.operatingSurplus + 1);
      assert.ok(yr.reserveAlloc >= 0 && yr.communityRecycle >= 0);
    }
  }
});

test('6. WS2 4-Tier Market Validation aggregates gross and risk-weighted demand accurately', () => {
  const m = evaluateMarketDemand();
  assert.equal(m.totalGrossGbp, 15000000);
  assert.ok(m.totalWeightedGbp > 0 && m.totalWeightedGbp < m.totalGrossGbp);
  assert.equal(
    m.byTier.general_interest + m.byTier.qualified_opportunity + m.byTier.indicative_commitment + m.byTier.potential_contracted,
    m.totalGrossGbp
  );
});

test('7. Object.hasOwn prototype-pollution guards across options, legal structures, schemes, tiers & VAT', () => {
  for (const evil of ['toString', 'constructor', '__proto__', 'valueOf', 'hasOwnProperty']) {
    const port = evaluatePipelinePortfolio({ selectedIds: [evil, 'P01'], optionId: evil, legalId: evil });
    assert.equal(port.option.id, 'opt_c');
    assert.equal(port.legal.id, 'cic');
    assert.deepEqual(port.selectedIds, ['P01']);
    assert.ok(Number.isFinite(port.bcr));

    const m = evaluateMarketDemand([{ tier: evil, grossDemandGbp: 100000 }]);
    assert.equal(m.totalWeightedGbp, 15000);

    const p = calculateEcwPricing({ vatMode: evil });
    assert.equal(p.vatRate, 0);
    assert.equal(p.totalInvoiced, 66000);
  }
});

test('8. Hardened NIV dataset path validator blocks schemes, traversal & pass-1 double encoding', () => {
  assert.equal(validateNivArtifactPath('niv_data/lnrs/weaver_gowy_pipeline_2027.geojson').allowed, true);
  assert.equal(validateNivArtifactPath('niv_data/obc/five_case_summary.json').allowed, true);

  const attacks = [
    '', '   ',
    'https://evil.com/niv_data/lnrs/a.json',
    '//evil.com/niv_data/lnrs/a.json',
    'javascript:alert(1)',
    'file:///etc/passwd',
    'niv_data/lnrs/%252e%252e/landowner_pii.csv',
    'niv_data/lnrs/%252f%252fevil.csv',
    'niv_data/lnrs/../obc/a.json',
    'niv_data\\lnrs\\a.json',
    'niv_data/lnrs/a.json\r\nX:1',
    'niv_data/lnrs/a.json\x00.txt',
    'niv_data/other/a.json',
    'niv_data/lnrs/payload.exe',
    '%E0%A4%A'
  ];
  for (const bad of attacks) {
    assert.equal(validateNivArtifactPath(bad).allowed, false, `Should reject: ${bad}`);
  }
  assert.equal(validateNivArtifactPath('niv_data/lnrs/%252e%252e/landowner_pii.csv').code, 'REJECTED_DOUBLE_ENCODING');
});

test('9. Recursive UK GDPR PII validator catches BOTH top-level AND deeply nested PII fields inside arrays/objects', () => {
  const clean = validateNivSubmissionPayload({
    schema_version: 'cw-niv-v1',
    schemes: [{ scheme_id: 'P01', demand_tier: 'indicative_commitment', est_capex_gbp: 2400000 }]
  });
  assert.equal(clean.valid, true);

  // Deeply nested PII inside schemes[0].meta.contact.email & landowner_name!
  const nestedPii = validateNivSubmissionPayload({
    schema_version: 'cw-niv-v1',
    schemes: [{
      scheme_id: 'P01',
      demand_tier: 'indicative_commitment',
      est_capex_gbp: 2400000,
      meta: { contact: { landowner_name: 'A. Farmer', email: 'a@example.co.uk', bank_iban: 'GB29NWBK' } }
    }]
  });
  assert.equal(nestedPii.valid, false);
  assert.ok(nestedPii.errors.some((e) => e.includes('schemes[0].meta.contact.landowner_name')));
  assert.ok(nestedPii.errors.some((e) => e.includes('schemes[0].meta.contact.email')));
  assert.ok(nestedPii.errors.some((e) => e.includes('schemes[0].meta.contact.bank_iban')));

  // Prototype key blocked in scheme_id & demand_tier
  const protoBad = validateNivSubmissionPayload({
    schema_version: 'cw-niv-v1',
    schemes: [{ scheme_id: 'constructor', demand_tier: '__proto__', est_capex_gbp: 1000 }]
  });
  assert.equal(protoBad.valid, false);
});

test('10. OWASP CSV formula injection sanitizer neutralizes all dangerous leading tokens', () => {
  const payloads = ['=1+1', '+CMD()', '-2+3', '@SUM(A1)', '\t=1', '\r=1', '  =HYPERLINK()', ' +cmd', ' -1', ' @x'];
  for (const p of payloads) {
    const out = sanitizeCsvCell(p);
    assert.ok(out.startsWith(`"'`), `Failed to neutralize: ${p}`);
  }
  assert.equal(exportPipelineToCsv(PIPELINE_SCHEMES).split('\r\n').length, 9);
});

test('11. Exact Appendix 2 Workstream / Day / Cost / Percentage / £80k Cap sums', () => {
  assert.equal(ECW_WORKSTREAMS.length, 5);
  const days = ECW_WORKSTREAMS.reduce((a, w) => a + w.days, 0);
  const cost = ECW_WORKSTREAMS.reduce((a, w) => a + w.costGbp, 0);
  assert.equal(days, 110);
  assert.equal(cost, 66000);
  for (const w of ECW_WORKSTREAMS) assert.equal(w.days * 600, w.costGbp);

  const calc = calculateEcwPricing({ vatMode: 'outside_uk_scope' });
  assert.equal(calc.totalDays, 110);
  assert.equal(calc.totalExclVat, 66000);
  assert.equal(calc.supplierVat, 0);
  assert.equal(calc.totalInvoiced, 66000);
  assert.equal(calc.headroomUnderCap, 14000);
  assert.equal(calc.headroomPct, 17.5);
  assert.equal(calc.validityDays, 120);
  assert.equal(calc.socialValueToolFeeGbp, 0);
  const pctSum = calc.schedule.reduce((a, r) => a + r.pct, 0);
  assert.ok(Math.abs(pctSum - 100.0) <= 0.02);
});

test('12. 20% UK VAT domestic comparator computes exact £13,200 VAT delta', () => {
  const comp = calculateEcwPricing({ vatMode: 'uk_standard_20' });
  assert.equal(comp.supplierVat, 13200);
  assert.equal(comp.totalInvoiced, 79200);
});

test('13. Exact WCAG 2.1 (0.04045 threshold) contrast ratio verification for ECW brand tokens', () => {
  assert.equal(computeContrastRatio('#1B1B26', '#FFFFFF'), 17.05);
  assert.equal(computeContrastRatio('#4DC4CF', '#1B1B26'), 8.21);
  assert.equal(computeContrastRatio('#4DC4CF', '#FFFFFF'), 2.08); // Raw cyan fails white bg -> calibrated to #0C6E77
  assert.equal(computeContrastRatio('#0C6E77', '#FFFFFF'), 5.98);
  assert.equal(computeContrastRatio('#245B26', '#FFFFFF'), 8.08);
  assert.equal(computeContrastRatio('#6E5423', '#FFFFFF'), 7.11);
  for (const t of ECW_PALETTE_TOKENS) {
    assert.ok(computeContrastRatio(t.fg, t.bg) >= t.minRatio, `${t.token} contrast failed`);
  }
});

test('14. Horizon BCR monotonicity & empty-portfolio safe handling without NaN', () => {
  const y5 = evaluatePipelinePortfolio({ horizonYears: 5 });
  const y10 = evaluatePipelinePortfolio({ horizonYears: 10 });
  const y15 = evaluatePipelinePortfolio({ horizonYears: 15 });
  assert.ok(y15.bcr > y10.bcr && y10.bcr > y5.bcr);

  const empty = evaluatePipelinePortfolio({ selectedIds: [] });
  assert.equal(empty.schemeCount, 0);
  assert.equal(empty.launchViable, false);
  assert.equal(empty.stackableAnnualRevenueGbp, 0);
  assert.ok(Number.isFinite(empty.bcr));
});
