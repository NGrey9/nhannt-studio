import test from 'node:test';
import assert from 'node:assert/strict';
import {
  READY_MODULES,
  MEKONG_COUNTRIES,
  COMPETENCY_TASKS,
  MKCF_PHASES,
  READY_PALETTE_TOKENS,
  computeContrastRatio,
  computeSampleMarginPct,
  evaluateLmnaPriorities,
  validateLmnaDatasetPath,
  validateLmnaD5Payload,
  sanitizeCsvCell,
  exportTasksToCsv,
  calculateMkcfBudget
} from '../engine.mjs';

test('1. All 5 READY modules, 5 Mekong countries (+ regional pooled) & 10 workplace tasks present', () => {
  assert.equal(READY_MODULES.length, 5);
  const countriesOnly = Object.values(MEKONG_COUNTRIES).filter((c) => c.id !== 'all_mekong');
  assert.equal(countriesOnly.length, 5);
  assert.equal(countriesOnly.reduce((a, c) => a + c.surveyTarget, 0), MEKONG_COUNTRIES.all_mekong.surveyTarget);
  assert.equal(countriesOnly.reduce((a, c) => a + c.kiiTarget, 0), MEKONG_COUNTRIES.all_mekong.kiiTarget);
  assert.equal(COMPETENCY_TASKS.length, 10);
});

test('2. Priority engine ranks steepest employer gap modules highest and stays strictly inside [1, 5]', () => {
  const res = evaluateLmnaPriorities({ countryId: 'all_mekong', employerSize: 'all', gapWeightPct: 45 });
  assert.equal(res.topPriority.id, 'M4'); // AI Literacy has steepest gap (4.45 vs 2.55 = 1.90)
  for (const m of res.modules) {
    assert.ok(m.importance >= 1 && m.importance <= 5);
    assert.ok(m.preparedness >= 1 && m.preparedness <= 5);
    assert.equal(Math.round((m.importance - m.preparedness) * 100) / 100, m.gap);
  }
});

test('3. Sample Margin of Error flags directional country cells (<50) vs deep-dive Viet Nam (n=70)', () => {
  assert.equal(computeSampleMarginPct(70).directionalOnly, false);
  assert.equal(computeSampleMarginPct(30).directionalOnly, true);
  assert.equal(computeSampleMarginPct(12).directionalOnly, true);
  assert.equal(computeSampleMarginPct(0).directionalOnly, true);
});

test('4. Object.hasOwn prototype-pollution guards protect country & employer-size lookups', () => {
  const res = evaluateLmnaPriorities({ countryId: '__proto__', employerSize: 'constructor', gapWeightPct: NaN });
  assert.equal(res.country.id, 'all_mekong');
  assert.equal(res.employerSize.id, 'all');
  assert.ok(Number.isFinite(res.avgGap));
});

test('5. 3-Year MKCF budget enforces exact $20k / $5k / $15k ($40k) ceilings at $450/d default ($36,000)', () => {
  const def = calculateMkcfBudget();
  assert.equal(def.dayRateUsd, 450);
  assert.equal(def.totalDays, 80);
  assert.equal(def.totalQuotedUsd, 36000);
  assert.equal(def.totalMaxUsd, 40000);
  assert.equal(def.totalHeadroomUsd, 4000);
  assert.equal(def.headroomPct, 10.0);
  assert.equal(def.allWithinCeilings, true);
  assert.equal(def.schedule[0].quotedUsd, 18000);
  assert.equal(def.schedule[1].quotedUsd, 4500);
  assert.equal(def.schedule[2].quotedUsd, 13500);
});

test('6. MKCF reference daily rate clamps strictly inside [$300, $500] and never breaches annual ceilings', () => {
  const hi = calculateMkcfBudget({ dayRateUsd: 999 });
  const lo = calculateMkcfBudget({ dayRateUsd: 50 });
  assert.equal(hi.dayRateUsd, 500);
  assert.equal(hi.totalQuotedUsd, 40000);
  assert.equal(hi.allWithinCeilings, true);
  assert.equal(lo.dayRateUsd, 300);
  assert.equal(lo.totalQuotedUsd, 24000);
  assert.equal(MKCF_PHASES.length, 3);
});

test('7. Hardened D5 dataset path validator blocks pre-trim control chars, traversal, schemes & pass-1 double encoding', () => {
  assert.equal(validateLmnaDatasetPath('ready_lmna_d5/baseline/mekong_y1_2027.csv').allowed, true);
  assert.equal(validateLmnaDatasetPath('ready_lmna_d5/baseline/%252e%252e/hr.csv').code, 'REJECTED_DOUBLE_ENCODING');
  assert.equal(validateLmnaDatasetPath('ready_lmna_d5/baseline/a.csv\n').code, 'REJECTED_CONTROL_CHARS');
  assert.equal(validateLmnaDatasetPath('ready_lmna_d5/baseline/../secret.csv').code, 'REJECTED_TRAVERSAL');
  assert.equal(validateLmnaDatasetPath('https://evil.example/a.csv').code, 'REJECTED_SCHEME_OR_UNC');
  assert.equal(validateLmnaDatasetPath('other/a.csv').code, 'REJECTED_ALLOWLIST');
});

test('8. Active-stack DAG-safe PII validator passes harmless shared DAG refs while catching true cycles (#546)', () => {
  const sharedTag = { wave: 'Y1', region: 'Mekong' };
  const dag = {
    schema_version: 'ready-lmna-d5-v1',
    separate_future_contact_consent: true,
    responses: [
      { country_id: 'viet_nam', module_id: 'M4', importance_1_5: 4.5, preparedness_1_5: 2.5, meta: sharedTag },
      { country_id: 'thailand', module_id: 'M3', importance_1_5: 4.2, preparedness_1_5: 3.0, meta: sharedTag }
    ]
  };
  assert.equal(validateLmnaD5Payload(dag).valid, true);

  const cyc = { schema_version: 'ready-lmna-d5-v1', separate_future_contact_consent: true, responses: [{ country_id: 'viet_nam', module_id: 'M1', importance_1_5: 4, preparedness_1_5: 3 }] };
  cyc.self = cyc;
  const r = validateLmnaD5Payload(cyc);
  assert.equal(r.valid, false);
  assert.ok(r.errors.some((e) => e.includes('CIRCULAR_REFERENCE_DETECTED')));
});

test('9. Bounded-visit guard catches exponential in-memory diamond DAG expansion (#558 upgrade)', () => {
  // Build a 14-layer binary diamond DAG (2^14 = 16,384 paths, depth <= 15, non-cyclic!)
  let node = { leaf: 1 };
  for (let i = 0; i < 13; i++) {
    node = { a: node, b: node };
  }
  const r = validateLmnaD5Payload({
    schema_version: 'ready-lmna-d5-v1',
    separate_future_contact_consent: true,
    responses: [{ country_id: 'viet_nam', module_id: 'M2', importance_1_5: 4, preparedness_1_5: 3, diamond: node }]
  });
  assert.equal(r.valid, false);
  assert.ok(r.errors.some((e) => e.includes('NODE_VISIT_LIMIT_EXCEEDED')));
});

test('10. Recursive PII & depth guard blocks nested HR emails/names & >16 depth', () => {
  const pii = validateLmnaD5Payload({
    schema_version: 'ready-lmna-d5-v1',
    separate_future_contact_consent: true,
    responses: [{ country_id: 'viet_nam', module_id: 'M5', importance_1_5: 4.5, preparedness_1_5: 2.8, raw: { hr_name: 'Lan', work_email: 'a@b.vn' } }]
  });
  assert.equal(pii.valid, false);
  assert.ok(pii.errors.some((e) => e.includes('hr_name')));

  let deep = { ok: 1 };
  for (let i = 0; i < 19; i++) deep = { next: deep };
  const dRes = validateLmnaD5Payload({
    schema_version: 'ready-lmna-d5-v1',
    separate_future_contact_consent: true,
    responses: [{ country_id: 'viet_nam', module_id: 'M1', importance_1_5: 4, preparedness_1_5: 3, deep }]
  });
  assert.equal(dRes.valid, false);
  assert.ok(dRes.errors.some((e) => e.includes('DEPTH_LIMIT_EXCEEDED')));
});

test('11. ToR Sec. 7.1/7.2 separate consent & Mekong country/Likert bounds strictly enforced', () => {
  const bad = validateLmnaD5Payload({
    schema_version: 'ready-lmna-d5-v1',
    separate_future_contact_consent: false,
    responses: [{ country_id: 'all_mekong', module_id: 'toString', importance_1_5: 6, preparedness_1_5: 0 }]
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.some((e) => e.includes('separate_future_contact_consent')));
  assert.ok(bad.errors.some((e) => e.includes('country_id')));
  assert.ok(bad.errors.some((e) => e.includes('unknown module_id')));
  assert.ok(bad.errors.some((e) => e.includes('importance_1_5')));
});

test('12. OWASP CSV formula injection sanitizer neutralizes all dangerous leading tokens', () => {
  for (const c of ['=1+1', '+SUM(A1)', '-2+3', '@CMD', '\t=1', '\r=1', '  =HYPERLINK("x")']) {
    assert.ok(sanitizeCsvCell(c).startsWith(`"'`));
  }
  const csv = exportTasksToCsv();
  assert.ok(csv.includes('AI Literacy'));
  assert.ok(csv.includes('Decree 13'));
});

test('13. Exact WCAG 2.1 (0.04045) contrast ratios verified for READY x VietHope x MKCF tokens', () => {
  assert.equal(computeContrastRatio('#0F354C', '#FFFFFF'), 12.85);
  assert.equal(computeContrastRatio('#1B4965', '#FFFFFF'), 9.60);
  assert.equal(computeContrastRatio('#00A9C4', '#FFFFFF'), 2.81); // raw READY cyan fails AA
  assert.equal(computeContrastRatio('#00687A', '#FFFFFF'), 6.44); // calibrated teal passes AA+
  assert.equal(computeContrastRatio('#7EC242', '#FFFFFF'), 2.17); // raw READY lime fails AA
  assert.equal(computeContrastRatio('#2F6E1A', '#FFFFFF'), 6.24); // calibrated green passes AA+
  assert.equal(computeContrastRatio('#A7E859', '#0F354C'), 8.77); // lime on navy passes AAA
  assert.equal(computeContrastRatio('#D9822B', '#FFFFFF'), 2.93); // raw MKCF amber fails AA
  assert.equal(computeContrastRatio('#9A4D00', '#FFFFFF'), 6.11); // calibrated ochre passes AA+
  for (const t of READY_PALETTE_TOKENS) {
    assert.ok(computeContrastRatio(t.fg, t.bg) >= t.minRatio, `Failed token: ${t.token}`);
  }
});

test('14. Increasing gap-severity weight shifts AI/Data Literacy priority smoothly without NaN', () => {
  const lo = evaluateLmnaPriorities({ gapWeightPct: 20 });
  const hi = evaluateLmnaPriorities({ gapWeightPct: 70 });
  assert.ok(Number.isFinite(lo.topPriority.priorityScore));
  assert.ok(Number.isFinite(hi.topPriority.priorityScore));
  assert.ok(hi.modules.find((m) => m.id === 'M4').priorityScore > hi.modules.find((m) => m.id === 'M1').priorityScore);
});
