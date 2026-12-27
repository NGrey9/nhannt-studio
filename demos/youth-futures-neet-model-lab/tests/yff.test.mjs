import test from 'node:test';
import assert from 'node:assert/strict';
import {
  POLICY_LEVERS,
  YFF_PHASES,
  YFF_PALETTE_TOKENS,
  buildTransitionMatrix,
  simulateNeetProjection,
  solveTargetNeetRate,
  validateLeoArtifactPath,
  validateSimPathsOrLeoPayload,
  sanitizeCsvCell,
  exportLeversToCsv,
  calculateYffPricing,
  computeContrastRatio
} from '../engine.mjs';

test('1. Exact 10 indicative policy levers present with valid evidence strength & bounds', () => {
  assert.equal(POLICY_LEVERS.length, 10);
  const ids = POLICY_LEVERS.map((l) => l.id);
  assert.deepEqual(ids, ['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L08', 'L09', 'L10']);
  for (const l of POLICY_LEVERS) {
    assert.ok(l.defaultReach > 0 && l.defaultReach <= 1);
    assert.ok(l.effectSizeCiHalf > 0);
    assert.ok(l.evidenceStrength.length > 3);
  }
});

test('2. 5x5 Markov transition matrix rows conserve probability identically (sum === 1.0)', () => {
  for (const scenarioId of ['central', 'optimistic', 'pessimistic', 'recession']) {
    for (const regionId of ['england', 'north_east', 'west_midlands', 'london']) {
      const { matrix } = buildTransitionMatrix({
        regionId,
        scenarioId,
        year: 2028,
        vacancyShiftPct: -12,
        activeLevers: ['L01', 'L02', 'L04', 'L05', 'L07', 'L10']
      });
      assert.equal(matrix.length, 5);
      for (const row of matrix) {
        assert.equal(row.length, 5);
        const sum = row.reduce((a, b) => a + b, 0);
        assert.ok(Math.abs(sum - 1.0) < 1e-9, `Row sum drifted: ${sum}`);
        for (const p of row) assert.ok(p >= 0 && p <= 1);
      }
    }
  }
});

test('3. Stock conservation across 10-year simulation horizon & recession shock response', () => {
  const central = simulateNeetProjection({ regionId: 'england', scenarioId: 'central', horizonYears: 10, activeLevers: [] });
  const recession = simulateNeetProjection({ regionId: 'england', scenarioId: 'recession', horizonYears: 10, activeLevers: [] });
  assert.equal(central.policySeries.length, 11);
  for (const pt of recession.policySeries) {
    const sum = pt.dist.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 1.0) < 0.002, `Distribution sum drifted: ${sum}`);
    assert.ok(pt.ciLowPct <= pt.neetRatePct && pt.neetRatePct <= pt.ciHighPct);
  }
  // Recession 2029 downturn must raise NEET rate above central 2029
  const c2029 = central.policySeries.find((x) => x.year === 2029);
  const r2029 = recession.policySeries.find((x) => x.year === 2029);
  assert.ok(r2029.neetRatePct > c2029.neetRatePct, 'Recession must elevate 2029 NEET rate above central');
});

test('4. Multi-lever policy package prevents double counting (strictly sub-additive vs naive sum)', () => {
  const pkg = simulateNeetProjection({
    regionId: 'england',
    scenarioId: 'central',
    horizonYears: 9,
    activeLevers: ['L01', 'L02', 'L04', 'L05', 'L07']
  });
  const dec = pkg.summary.decomposition;
  assert.ok(dec.policyHeads < 0, 'Active positive levers must reduce NEET count');
  assert.ok(dec.doubleCountPreventedHeads > 0, 'Overlap & displacement must prevent naive double counting');
  assert.ok(Math.abs(dec.policyHeads) < Math.abs(dec.naiveSingleLeverSumHeads));
});

test('5. Plain-language driver decomposition satisfies exact accounting identity', () => {
  const res = simulateNeetProjection({
    regionId: 'west_midlands',
    subgroupId: 'send',
    scenarioId: 'pessimistic',
    vacancyShiftPct: -8,
    activeLevers: ['L01', 'L05', 'L07']
  });
  const d = res.summary.decomposition;
  assert.equal(d.popAndBaselineDriftHeads + d.economyHeads + d.policyHeads, d.totalHeadDelta);
  assert.ok(Math.abs((d.baselineDriftPp + d.economyPp + d.policyPp) - d.totalRateDeltaPp) <= 0.02);
});

test('6. Goal-Seek solver converges accurately and reports unreachable targets honestly', () => {
  const reachable = solveTargetNeetRate({
    targetRatePct: 11.2,
    regionId: 'england',
    scenarioId: 'central',
    activeLevers: ['L01', 'L02', 'L04', 'L05', 'L07']
  });
  assert.equal(reachable.achievable, true);
  assert.ok(reachable.requiredScale > 0 && reachable.requiredScale <= 2.5);
  assert.ok(reachable.achievedRatePct <= 11.22);

  const impossible = solveTargetNeetRate({
    targetRatePct: 3.0,
    regionId: 'north_east',
    scenarioId: 'pessimistic',
    activeLevers: ['L01']
  });
  assert.equal(impossible.achievable, false);
});

test('7. Object.hasOwn prototype-pollution guards across all lookup maps (regions, subgroups, scenarios, levers, VAT)', () => {
  for (const evilKey of ['toString', 'constructor', '__proto__', 'valueOf', 'hasOwnProperty']) {
    const sim = simulateNeetProjection({
      regionId: evilKey,
      subgroupId: evilKey,
      scenarioId: evilKey,
      activeLevers: [evilKey, 'L04']
    });
    assert.equal(sim.config.regionId, 'england');
    assert.equal(sim.config.subgroupId, 'all_16_24');
    assert.equal(sim.config.scenarioId, 'central');
    assert.deepEqual(sim.config.activeLevers, ['L04']);
    assert.ok(Number.isFinite(sim.summary.policyEndRatePct));

    const price = calculateYffPricing({ includeOptionalUi: false, vatStatus: evilKey });
    assert.equal(price.vatRate, 0);
    assert.equal(price.totalInclVat, 132000);
  }
});

test('8. Hardened ONS SRS LEO export path validator blocks traversal, schemes & pass-1 double encoding', () => {
  assert.equal(validateLeoArtifactPath('leo_exports/stage1/starting_pop_2024.parquet').allowed, true);
  assert.equal(validateLeoArtifactPath('leo_exports/stage2/transitions_england_2024.csv').allowed, true);

  const attacks = [
    '', '   ',
    'https://evil.com/leo_exports/stage1/a.csv',
    '//evil.com/leo_exports/stage1/a.csv',
    'javascript:alert(1)',
    'file:///etc/passwd',
    'leo_exports/stage2/%252e%252e/secrets.csv',
    'leo_exports/stage2/%252f%252fevil.csv',
    'leo_exports/stage2/../stage1/a.csv',
    'leo_exports\\stage2\\a.csv',
    'leo_exports/stage2/a.csv\r\nX-Inject:1',
    'leo_exports/stage2/a.csv\x00.txt',
    'leo_exports/stage3/a.csv',
    'leo_exports/stage2/evil.exe',
    '%E0%A4%A'
  ];
  for (const bad of attacks) {
    assert.equal(validateLeoArtifactPath(bad).allowed, false, `Should reject: ${bad}`);
  }
  assert.equal(validateLeoArtifactPath('leo_exports/stage2/%252e%252e/secrets.csv').code, 'REJECTED_DOUBLE_ENCODING');
  assert.equal(validateLeoArtifactPath('leo_exports/stage2/%252f%252fevil.csv').code, 'REJECTED_DOUBLE_ENCODING');
});

test('9. ONS SRS Statistical Disclosure Control (SDC) & SimPaths JSON schema validator', () => {
  const valid = validateSimPathsOrLeoPayload({
    schema_version: 'yff-simpaths-v1',
    min_cell_count: 15,
    transition_deltas: [{ subgroup: 'uc_claimants', delta_pp: -1.4, se_pp: 0.35 }]
  });
  assert.equal(valid.valid, true);

  // Blocks individual-level PII fields
  const withPii = validateSimPathsOrLeoPayload({
    schema_version: 'yff-simpaths-v1',
    nino: 'QQ123456C',
    min_cell_count: 25,
    transition_deltas: [{ subgroup: 'uc_claimants', delta_pp: -1.4, se_pp: 0.35 }]
  });
  assert.equal(withPii.valid, false);
  assert.ok(withPii.errors.some((e) => e.includes('PII')));

  // Blocks small unrounded cells (< 10)
  const smallCell = validateSimPathsOrLeoPayload({
    schema_version: 'yff-simpaths-v1',
    min_cell_count: 7,
    transition_deltas: [{ subgroup: 'uc_claimants', delta_pp: -1.4, se_pp: 0.35 }]
  });
  assert.equal(smallCell.valid, false);

  // Blocks prototype key in subgroup
  const protoSub = validateSimPathsOrLeoPayload({
    schema_version: 'yff-simpaths-v1',
    min_cell_count: 20,
    transition_deltas: [{ subgroup: 'constructor', delta_pp: -1.0, se_pp: 0.2 }]
  });
  assert.equal(protoSub.valid, false);
});

test('10. OWASP CSV formula injection sanitizer neutralizes all dangerous leading tokens', () => {
  const payloads = ['=1+1', '+CMD()', '-2+3', '@SUM(A1)', '\t=1', '\r=1', '  =HYPERLINK()', ' +cmd', ' -1', ' @x'];
  for (const p of payloads) {
    const out = sanitizeCsvCell(p);
    assert.ok(out.startsWith(`"'`), `Failed to neutralize CSV payload: ${JSON.stringify(p)} -> ${out}`);
  }
  assert.equal(sanitizeCsvCell('Safe "Quoted" Cell'), '"Safe ""Quoted"" Cell"');
  const csv = exportLeversToCsv(POLICY_LEVERS);
  assert.equal(csv.split('\r\n').length, 11);
});

test('11. Exact Phase / Day / Cost / Payment Schedule sums & ITT Cap invariants', () => {
  const daysSum = YFF_PHASES.reduce((a, p) => a + p.days, 0);
  const costSum = YFF_PHASES.reduce((a, p) => a + p.costGbp, 0);
  assert.equal(daysSum, 220);
  assert.equal(costSum, 132000);
  for (const p of YFF_PHASES) {
    assert.equal(p.days * 600, p.costGbp, `Phase ${p.id} day*rate mismatch`);
  }

  const core = calculateYffPricing({ includeOptionalUi: false, vatStatus: 'zero_export' });
  assert.equal(core.coreDays, 220);
  assert.equal(core.coreTotalGbp, 132000);
  assert.equal(core.sarimaxDays, 20);
  assert.equal(core.sarimaxLineGbp, 12000);
  assert.equal(core.totalExclVat, 132000);
  assert.equal(core.totalInclVat, 132000);
  assert.equal(core.headroomUnderCap, 109000);

  const pctSum = core.schedule.reduce((a, r) => a + r.pctOfCore, 0);
  assert.ok(Math.abs(pctSum - 100.0) <= 0.02, `Payment schedule pct sum: ${pctSum}`);
});

test('12. Separately costed optional Scenario UI & 20% VAT comparator math', () => {
  const withUi = calculateYffPricing({ includeOptionalUi: true, vatStatus: 'zero_export' });
  assert.equal(withUi.totalDays, 240);
  assert.equal(withUi.totalExclVat, 144000);
  assert.equal(withUi.totalInclVat, 144000);

  const vatComp = calculateYffPricing({ includeOptionalUi: false, vatStatus: 'uk_standard_20' });
  assert.equal(vatComp.vatAmount, 26400);
  assert.equal(vatComp.totalInclVat, 158400);
});

test('13. Exact WCAG 2.1 (0.04045 threshold) contrast ratio check across all YFF UI tokens', () => {
  assert.equal(computeContrastRatio('#5B1237', '#FFFFFF'), 13.24);
  assert.equal(computeContrastRatio('#FFD166', '#5B1237'), 9.18);
  assert.equal(computeContrastRatio('#B23E12', '#FFFFFF'), 5.85);
  assert.equal(computeContrastRatio('#02697A', '#FFFFFF'), 6.36);
  assert.equal(computeContrastRatio('#8A5B00', '#FFFFFF'), 5.87);
  // Raw ITT orange #D44E1A fails normal text AA (4.28:1 < 4.5:1), proving why we calibrated to #B23E12!
  assert.equal(computeContrastRatio('#D44E1A', '#FFFFFF'), 4.28);

  for (const t of YFF_PALETTE_TOKENS) {
    const r = computeContrastRatio(t.fg, t.bg);
    assert.ok(r >= t.minRatio, `${t.token} failed ${t.minLevel}: ${r}:1 < ${t.minRatio}:1`);
  }
});

test('14. Regional vacancy shock moves projected NEET rate monotonically in expected economic direction', () => {
  const negVac = simulateNeetProjection({ regionId: 'north_east', vacancyShiftPct: -15, activeLevers: [] });
  const zeroVac = simulateNeetProjection({ regionId: 'north_east', vacancyShiftPct: 0, activeLevers: [] });
  const posVac = simulateNeetProjection({ regionId: 'north_east', vacancyShiftPct: 15, activeLevers: [] });
  assert.ok(negVac.summary.baselineEndRatePct > zeroVac.summary.baselineEndRatePct);
  assert.ok(zeroVac.summary.baselineEndRatePct > posVac.summary.baselineEndRatePct);
});
