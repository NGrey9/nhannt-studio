import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ROLE_CAP_USD,
  STUDIO_BID_USD,
  RESEARCH_QUESTIONS,
  FORM990_FILINGS,
  CONSTITUENT_SEGMENTS,
  SCENARIOS,
  computeFilingMetrics,
  summarizeFilings,
  coefficientOfVariationPct,
  herfindahlIndex,
  classifyConcentration,
  stressTestMix,
  calculateWilson95CI,
  evaluateSurveyCell,
  computeFeeSchedule,
  validateDatasetPath,
  validateSubmissionPayload,
  escapeCsvCell,
  buildSegmentCsv,
  escapeXml,
  contrastRatio
} from '../engine.mjs';

const demoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('1. Three research questions and eight Form 990 fiscal years are present and ordered', () => {
  assert.equal(RESEARCH_QUESTIONS.length, 3);
  assert.deepEqual(FORM990_FILINGS.map(f => f.fy), [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]);
  for (const f of FORM990_FILINGS) {
    // Other revenue (e.g. net losses on asset sales) can be negative, so components may exceed total
    // revenue slightly; they must still reconcile to within 1% (FY2023 differs by $3,575 = 0.03%).
    const parts = f.contributions + f.programService + f.investment;
    assert.ok(Math.abs(parts - f.revenue) / f.revenue < 0.01, `components do not reconcile in FY${f.fy}`);
  }
});

test('2. Eight-year Form 990 aggregates are exact', () => {
  const s = summarizeFilings();
  assert.equal(s.totalRevenue, 86007892);
  assert.equal(s.totalExpenses, 76879123);
  assert.equal(s.cumulativeSurplus, 9128769);
  assert.equal(s.contributionSharePct, 87.9);
  assert.equal(s.programServiceSharePct, 10.6);
  assert.equal(s.investmentSharePct, 1.4);
  assert.deepEqual(s.deficitYears, [2019, 2020, 2021, 2022]);
});

test('3. Sample coefficient of variation uses the n-1 denominator', () => {
  assert.equal(coefficientOfVariationPct([10, 20, 30]), 50);
  const s = summarizeFilings();
  assert.equal(s.revenueCvPct, 47.1);
  assert.equal(s.expenseCvPct, 24.9);
  assert.throws(() => coefficientOfVariationPct([5]), RangeError);
});

test('4. Per-year metrics: surplus, shares and net-asset months', () => {
  const fy24 = computeFilingMetrics(FORM990_FILINGS[7]);
  assert.equal(fy24.surplus, 3574534);
  assert.equal(fy24.contributionSharePct, 85.7);
  assert.equal(fy24.netAssets, 18410566);
  assert.equal(fy24.netAssetMonths, 41.4);
  const fy22 = computeFilingMetrics(FORM990_FILINGS[5]);
  assert.equal(fy22.surplus, -5038815);
  assert.equal(fy22.netAssetMonths, 10.6);
  assert.throws(() => computeFilingMetrics({ fy: 1, revenue: 0, expenses: 1 }), RangeError);
});

test('5. Observed mix is derived from Form 990 shares and is highly concentrated', () => {
  const base = SCENARIOS.find(s => s.id === 'baseline');
  const s = summarizeFilings();
  assert.ok(Math.abs(base.mix.philanthropy * 100 - s.contributionSharePct) < 0.05);
  assert.ok(Math.abs(base.mix.programs * 100 - 10.7) < 0.05);
  assert.equal(herfindahlIndex(base.mix), 7843);
  assert.equal(classifyConcentration(7843), 'Highly concentrated');
});

test('6. Every scenario mix sums to 1 and diversified scenarios lower HHI', () => {
  const hhis = SCENARIOS.map(s => herfindahlIndex(s.mix));
  assert.deepEqual(hhis, [7843, 4176, 3618, 2834]);
  assert.throws(() => herfindahlIndex({ a: 0.5, b: 0.4 }), RangeError);
  assert.throws(() => herfindahlIndex({ a: -0.1, b: 1.1 }), RangeError);
});

test('7. Stress test is monotonic in severity and bounded', () => {
  const base = SCENARIOS[0].mix;
  assert.equal(stressTestMix(base, 0), 100);
  assert.equal(stressTestMix(base, 1), 57.4);
  assert.ok(stressTestMix(base, 0.5) > stressTestMix(base, 1));
  assert.equal(stressTestMix(SCENARIOS[3].mix, 1), 68.1);
  assert.throws(() => stressTestMix(base, 1.5), RangeError);
});

test('8. Wilson 95% CI and n < 10 small-cell suppression, with percentage validation', () => {
  const ci = calculateWilson95CI(105, 148);
  assert.equal(ci.proportionPct, 70.9);
  assert.equal(ci.lowerPct, 63.2);
  assert.equal(ci.upperPct, 77.7);
  const hbcu = CONSTITUENT_SEGMENTS.find(s => s.id === 'hbcu');
  assert.equal(evaluateSurveyCell(hbcu.respondents, hbcu.financialStrainPct).reason, 'DISCLOSURE_CONTROL_LT_10');
  assert.equal(evaluateSurveyCell(10, 150).reason, 'INVALID_PERCENTAGE');
  assert.equal(evaluateSurveyCell(10, Number.NaN).reason, 'INVALID_PERCENTAGE');
  assert.equal(evaluateSurveyCell(10, 50).reason, 'RELEASE_PERMITTED');
});

test('9. Fee schedule: 80 days at $600 = $48,000, $2,000 (4.0%) under the $50,000 cap', () => {
  const f = computeFeeSchedule();
  assert.equal(f.totalDays, 80);
  assert.equal(f.totalUsd, STUDIO_BID_USD);
  assert.equal(f.underCapUsd, 2000);
  assert.equal(f.underCapPct, 4);
  assert.equal(f.withinCap, true);
  assert.equal(ROLE_CAP_USD, 50000);
  assert.deepEqual(f.rows.map(r => r.feeUsd), [13200, 14400, 14400, 6000]);
});

test('10. Path guard blocks 30/30 adversarial inputs including pre-decode %2f/%5c', () => {
  assert.equal(validateDatasetPath('phase1/constituent_survey_2027.csv').valid, true);
  const attacks = ['', '   ', '../x.csv', 'a/../../b.csv', 'a/b%2fc.csv', 'a/b%2Fc.csv', 'a/b%5cc.csv', 'a/b%5Cc.csv', 'a/..%2fx.csv', 'a/..%5cx.csv',
    'a/%252e%252e/x.csv', 'a/%252fx.csv', 'a/%2e%2e/x.csv', 'a/x.csv\x00.txt', 'a/x.csv\n', '\ta/x.csv', 'a/x\r.csv', 'a/x\x7f.csv', '/etc/x.csv', 'C:\\w\\x.csv',
    '\\\\srv\\x.csv', 'a\\b.csv', '~/x.csv', 'file:///x.csv', 'https://e.test/x.csv', 'a//x.csv', 'a/./x.csv', 'a/run.sh', 'a/x.exe', 'a/x;rm.csv'];
  assert.equal(attacks.length, 30);
  for (const a of attacks) assert.equal(validateDatasetPath(a).valid, false, JSON.stringify(a));
  assert.equal(validateDatasetPath('a/b%2fc.csv').code, 'REJECTED_ENCODED_SEPARATOR');
  assert.equal(validateDatasetPath('a/b%5cc.csv').code, 'REJECTED_ENCODED_SEPARATOR');
  assert.equal(validateDatasetPath('a/%252e%252e/x.csv').code, 'REJECTED_DOUBLE_ENCODING');
  assert.equal(validateDatasetPath('\ta/x.csv').code, 'REJECTED_CONTROL_CHAR');
});

test('11. CSV export neutralises 11/11 formula-injection vectors and suppresses small cells', () => {
  const vectors = ['=SUM(A1)', '+cmd|"/C calc"!A0', '-2+3', '@SUM(1)', '\t=1', '\r=1', '   =HYPERLINK("x")', '  +1', ' -1', ' @x()', '=1,"q"'];
  assert.equal(vectors.length, 11);
  for (const v of vectors) {
    const out = escapeCsvCell(v);
    assert.ok(out.startsWith("'") || out.startsWith('"\''), `${JSON.stringify(v)} -> ${out}`);
  }
  assert.match(buildSegmentCsv(), /Suppressed \(n=9 < 10\)/);
});

test('12. Payload validator: bounded visits, shared DAG allowed, cycles/depth/prototype keys rejected', () => {
  let dag = { label: 'ok', respondents: 40 };
  for (let i = 0; i < 6; i += 1) dag = { l: dag, r: dag };
  assert.equal(validateSubmissionPayload(dag).code, 'PAYLOAD_CLEAN');
  let big = { label: 'ok', respondents: 40 };
  for (let i = 0; i < 14; i += 1) big = { l: big, r: big };
  assert.equal(validateSubmissionPayload(big).code, 'REJECTED_MAX_NODES');
  const cyc = { a: 1 };
  cyc.self = cyc;
  assert.equal(validateSubmissionPayload(cyc).code, 'REJECTED_CYCLE');
  let deep = { ok: true };
  for (let i = 0; i < 18; i += 1) deep = { n: deep };
  assert.equal(validateSubmissionPayload(deep).code, 'REJECTED_MAX_DEPTH');
  assert.equal(validateSubmissionPayload(JSON.parse('{"x":{"__proto__":{"p":1}}}')).code, 'REJECTED_PROTOTYPE_KEY');
  assert.equal(validateSubmissionPayload({ constructor: 'x' }).code, 'REJECTED_PROTOTYPE_KEY');
  const nullProto = Object.create(null);
  nullProto.note = 'fine';
  assert.equal(validateSubmissionPayload(nullProto).code, 'PAYLOAD_CLEAN');
});

test('13. PII and small-cell detection (email, US SSN, phone, n < 10)', () => {
  assert.equal(validateSubmissionPayload({ note: 'reach me at a.b@example.org' }).code, 'PII_EMAIL');
  assert.equal(validateSubmissionPayload({ note: 'SSN 123-45-6789' }).code, 'PII_US_SSN');
  assert.equal(validateSubmissionPayload({ note: 'call (703) 555-0142' }).code, 'PII_PHONE');
  assert.equal(validateSubmissionPayload({ segment: 'hbcu', respondents: 9 }).code, 'DISCLOSURE_SMALL_CELL_LT_10');
  assert.equal(validateSubmissionPayload({ note: 'FY2024 revenue 8912315' }).code, 'PAYLOAD_CLEAN');
});

test('14. CLIR palette contrast (WCAG 2.1, 0.04045) and zero CDN dependencies', () => {
  assert.ok(contrastRatio('#9A1C46', '#FFFFFF') >= 7.0);
  assert.ok(contrastRatio('#800D33', '#FFFFFF') >= 10.0);
  assert.ok(contrastRatio('#1F2A36', '#FFFFFF') >= 14.0);
  assert.ok(contrastRatio('#0B6E69', '#FFFFFF') >= 6.0);
  assert.ok(contrastRatio('#4A4F57', '#F7F5F2') >= 7.0);
  assert.ok(contrastRatio('#8A4B00', '#FFFFFF') >= 6.5);
  assert.equal(escapeXml('<a href="x">&\''), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
  for (const file of ['index.html', 'styles.css', 'app.mjs', 'engine.mjs']) {
    const c = fs.readFileSync(path.join(demoRoot, file), 'utf8');
    assert.doesNotMatch(c, /https?:\/\/(?:cdn\.|fonts\.googleapis|unpkg\.com|jsdelivr\.net|cdnjs\.)/i, file);
  }
});
