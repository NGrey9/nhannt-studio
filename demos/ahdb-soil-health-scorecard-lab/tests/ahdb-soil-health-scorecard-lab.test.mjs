import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRESET_FIELDS,
  evaluateScorecard,
  scaleEarthwormCount,
  computeRotationalDelta,
  wilsonCI95,
  calculateEconomicBenefit,
  scrubFarmPII,
  safeCsvCell,
  exportScorecardCsv,
  validateProtocolAssetPath,
  traverseActionDag,
  auditPaletteAAA,
} from '../engine.mjs';

test('1. England & Wales v1.3 exact benchmark fidelity across cropping & grassland', () => {
  const res = evaluateScorecard(PRESET_FIELDS[0]);
  const byKey = Object.fromEntries(res.indicators.map(i => [i.key, i]));
  assert.equal(res.nation, 'EW');
  assert.equal(byKey.vess.status, 'Investigate');
  assert.equal(byKey.pH.status, 'Review');
  assert.equal(byKey.p.status, 'Review');
  assert.equal(byKey.k.status, 'Monitor');
  assert.equal(byKey.mg.status, 'Monitor');
  assert.equal(byKey.earthworms.status, 'Review');
  assert.equal(byKey.som.status, 'Review');
});

test('2. Scotland Modified Morgan P/K/Mg & automated SoilFinder SOM classification', () => {
  const res = evaluateScorecard(PRESET_FIELDS[1]);
  const byKey = Object.fromEntries(res.indicators.map(i => [i.key, i]));
  assert.equal(res.nation, 'SCOT');
  assert.equal(byKey.pH.status, 'Investigate');
  assert.equal(byKey.p.status, 'Review');
  assert.equal(byKey.k.status, 'Review');
  assert.equal(byKey.mg.status, 'Monitor');
  assert.equal(byKey.som.status, 'Review'); // 5.8 between LQ 5.4 and Median 8.2
});

test('3. Continuous half-open intervals close all v1.3 Excel dead-zones cleanly', () => {
  const res = evaluateScorecard(PRESET_FIELDS[2]);
  const byKey = Object.fromEntries(res.indicators.map(i => [i.key, i]));
  assert.equal(byKey.p.deadZoneFixed, true); // Olsen P = 9.55
  assert.equal(byKey.p.status, 'Review');
  assert.equal(byKey.k.deadZoneFixed, true); // K = 60.5
  assert.equal(byKey.k.status, 'Review');
  assert.equal(byKey.mg.deadZoneFixed, true); // Mg = 25.55
  assert.equal(byKey.mg.status, 'Review');
  assert.equal(byKey.pmn.deadZoneFixed, true); // PMN = 27.5
  assert.equal(byKey.pmn.status, 'Review');
  assert.ok(res.deadZoneCount >= 4);
});

test('4. Mineral-soil >20% peat scope guard & calcareous CO2-C caveat active', () => {
  const peat = evaluateScorecard(PRESET_FIELDS[3]);
  assert.equal(peat.isPeatOutOfScope, true);
  assert.equal(peat.indicators.find(i => i.key === 'som').status, 'Scope Guard');
  assert.ok(peat.scopeAlerts.some(a => a.code === 'SCOPE-PEAT'));

  const calc = evaluateScorecard(PRESET_FIELDS[2]);
  assert.ok(calc.scopeAlerts.some(a => a.code === 'CAVEAT-CALC'));
});

test('5. Earthworm spade-width scaling supports linear & area modes and avoids #DIV/0!', () => {
  const lin = scaleEarthwormCount([10, 10, 10], 10, 'linear');
  assert.equal(lin.scaled, 20);
  const area = scaleEarthwormCount([10, 10, 10], 10, 'area');
  assert.equal(area.scaled, 40);
  const zeroSafe = scaleEarthwormCount([], 0, 'linear');
  assert.equal(zeroSafe.scaled, 0);
  assert.equal(Number.isNaN(zeroSafe.scaled), false);
});

test('6. PR656 (91250004) early indicators scored alongside core indicators', () => {
  const res = evaluateScorecard(PRESET_FIELDS[0]);
  const agg = res.indicators.find(i => i.key === 'aggStability');
  const poxc = res.indicators.find(i => i.key === 'poxc');
  assert.equal(agg.status, 'Review');
  assert.equal(poxc.status, 'Review');
});

test('7. Rotational Year 1 vs Year 5 trajectory detects multi-indicator improvements', () => {
  const ev = evaluateScorecard(PRESET_FIELDS[0]);
  const deltas = computeRotationalDelta(ev, PRESET_FIELDS[0].revisit);
  assert.equal(deltas.length, 6);
  assert.equal(deltas.filter(d => d.improved).length, 6);
});

test('8. Wilson 95% CI computes bounded intervals and flags n<30 sampling gaps', () => {
  const large = wilsonCI95(161, 170);
  assert.equal(large.smallSampleGap, false);
  assert.ok(large.low > 85 && large.high <= 100 && large.low < large.p && large.p < large.high);
  const small = wilsonCI95(11, 18);
  assert.equal(small.smallSampleGap, true);
});

test('9. On-farm economic benefit modeller enforces low < mid < high and linear area scaling', () => {
  const ev = evaluateScorecard(PRESET_FIELDS[0]);
  const e100 = calculateEconomicBenefit(ev, 100);
  const e200 = calculateEconomicBenefit(ev, 200);
  assert.ok(e100.farmLow > 0 && e100.farmLow < e100.farmMid && e100.farmMid < e100.farmHigh);
  assert.equal(e200.farmMid, e100.farmMid * 2);
});

test('10. Farm PII scrubber strips what3words, UK postcodes, OS grid refs, emails & farm names', () => {
  const raw = 'Farm: Fenview Mixed Farm, ///barley.furrow.loam, PE14 8AB, TF 4215 0982, grower@fenview.co.uk';
  const clean = scrubFarmPII(raw);
  assert.equal(clean.includes('barley.furrow.loam'), false);
  assert.equal(clean.includes('PE14 8AB'), false);
  assert.equal(clean.includes('TF 4215 0982'), false);
  assert.equal(clean.includes('grower@fenview.co.uk'), false);
  assert.equal(clean.includes('Fenview Mixed Farm'), false);
});

test('11. OWASP CSV formula-injection neutralization prefixes dangerous leading characters', () => {
  assert.equal(safeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
  assert.equal(safeCsvCell('+2+2'), '"\'+2+2"');
  assert.equal(safeCsvCell(' -1+1'), '"\' -1+1"');
  assert.equal(safeCsvCell('@SUM(A1:A2)'), '"\'@SUM(A1:A2)"');
  const csv = exportScorecardCsv(evaluateScorecard(PRESET_FIELDS[0]), { farmName: '=EVIL()', fieldName: 'N1', what3words: '///a.b.c' }, true);
  assert.equal(csv.includes('///a.b.c'), false);
});

test('12. Protocol asset path-traversal guard rejects traversal, encoding, drive letters & nulls', () => {
  assert.equal(validateProtocolAssetPath('protocols/ew_v2_benchmarks.pdf').ok, true);
  assert.equal(validateProtocolAssetPath('../secrets.pdf').ok, false);
  assert.equal(validateProtocolAssetPath('protocols/%2e%2e/etc/passwd.pdf').ok, false);
  assert.equal(validateProtocolAssetPath('C:\\Windows\\win.ini.pdf').ok, false);
  assert.equal(validateProtocolAssetPath('protocols/bad\0.pdf').ok, false);
});

test('13. Bounded-visit <=2,000-node DAG & prototype-pollution guard terminates cycles safely', () => {
  const cyclic = { A: ['B'], B: ['C'], C: ['A'] };
  const r1 = traverseActionDag(cyclic, 'A', 2000);
  assert.equal(r1.ok, true);
  assert.equal(r1.cycleDetected, true);
  assert.equal(r1.visitedCount, 3);

  const poll = Object.create(null);
  poll['__proto__'] = ['X'];
  assert.equal(traverseActionDag(poll, 'A').ok, false);

  const big = {};
  for (let i = 0; i < 2500; i++) big[`N${i}`] = [`N${i + 1}`];
  const r2 = traverseActionDag(big, 'N0', 2000);
  assert.equal(r2.ok, true);
  assert.equal(r2.visitedCount, 2000);
  assert.equal(r2.truncated, true);
});

test('14. WCAG 2.1 AAA exact 0.04045 sRGB contrast audit passes 7/7 pairings >= 7.0:1', () => {
  const res = auditPaletteAAA();
  assert.equal(res.total, 7);
  assert.equal(res.passed, 7);
  assert.equal(res.allPass, true);
});
