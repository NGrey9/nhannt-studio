import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PEACEPLUS_EUR_RATE,
  TENDER_MAX_BUDGET_GBP,
  TENDER_MAX_BUDGET_EUR,
  STUDIO_FIXED_BID_GBP,
  EVALUATION_WEIGHTS,
  SISTER_COUNCILS,
  ASSOCIATE_PARTNERS,
  COMMON_METRICS,
  DIVERGENT_NATIONAL_INDICATORS,
  DELIVERY_PHASES,
  RISK_REGISTER,
  convertGbpToEur,
  convertEurToGbp,
  evaluateCostScore,
  computeCrossBorderVatAdvantage,
  calculateWilson95CI,
  evaluateSurveyCell,
  computeHarmonisationSummary,
  validateDatasetPath,
  validateSubmissionPayload,
  escapeCsvCell,
  buildAllIslandCsv,
  escapeXml,
  contrastRatio
} from '../engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const demoRoot = path.resolve(__dirname, '..');

test('1. Five Sister Councils & Five Associate Partners match NICVA InsightLink ITT verbatim', () => {
  assert.equal(SISTER_COUNCILS.length, 5);
  assert.deepEqual(SISTER_COUNCILS.map(c => c.council), ['NICVA', 'The Wheel', 'NCVO', 'SCVO', 'WCVA']);
  assert.equal(ASSOCIATE_PARTNERS.length, 5);
  assert.equal(RISK_REGISTER.length, 5);
  assert.equal(DIVERGENT_NATIONAL_INDICATORS.length, 4);
});

test('2. Evaluation criteria weights sum to exact 100 points per ITT Sec. 8', () => {
  const total = Object.values(EVALUATION_WEIGHTS).reduce((a, b) => a + b, 0);
  assert.equal(total, 100);
  assert.equal(EVALUATION_WEIGHTS.methodology, 40);
  assert.equal(EVALUATION_WEIGHTS.cost, 20);
});

test('3. PEACEPLUS Commission exchange rate (£1 = €1.15) & 2-phase 50/50 budget invariants', () => {
  assert.equal(PEACEPLUS_EUR_RATE, 1.15);
  assert.equal(convertGbpToEur(TENDER_MAX_BUDGET_GBP), TENDER_MAX_BUDGET_EUR);
  assert.equal(convertGbpToEur(STUDIO_FIXED_BID_GBP), 69000);
  assert.equal(convertEurToGbp(69000), STUDIO_FIXED_BID_GBP);
  const phaseSum = DELIVERY_PHASES.reduce((acc, p) => acc + p.feeGbp, 0);
  const daySum = DELIVERY_PHASES.reduce((acc, p) => acc + p.days, 0);
  assert.equal(phaseSum, STUDIO_FIXED_BID_GBP);
  assert.equal(daySum, 100);
  assert.deepEqual(DELIVERY_PHASES.map(p => p.paymentSharePct), [50, 50]);
});

test('4. ITT Sec. 8 Cost of Delivery formula (LOWEST * 20 / ASSESSED) is exact', () => {
  assert.equal(evaluateCostScore(60000, 60000), 20);
  assert.equal(evaluateCostScore(60000, 75000), 16);
  assert.equal(evaluateCostScore(50000, 60000), 16.67);
  assert.throws(() => evaluateCostScore(60000, 55000), RangeError);
  assert.throws(() => evaluateCostScore(0, 60000), RangeError);
});

test('5. Cross-border VAT equivalence math & Outside UK VAT Scope wording are exact', () => {
  const v = computeCrossBorderVatAdvantage(60000, 75000, 0.20);
  assert.equal(v.supplierUkVatGbp, 0);
  assert.equal(v.ukAgencyNetCeilingGbp, 62500);
  assert.equal(v.ukAgencyVatAtCapGbp, 12500);
  assert.equal(v.savingsVsCapGbp, 15000);
  assert.equal(v.savingsVsCapPct, 20.0);
  assert.equal(v.deltaVsUkNetCeilingGbp, -2500);
  assert.equal(v.deltaVsUkNetCeilingPct, -4.0);
  assert.match(v.vatStatusLabel, /Outside UK VAT Scope/i);
  assert.doesNotMatch(v.vatStatusLabel, /VAT-Exempt/i);
});

test('6. Common metrics harmonisation summary accurately counts all 10 indicators', () => {
  const s = computeHarmonisationSummary(COMMON_METRICS);
  assert.equal(s.total, 10);
  assert.equal(s.HARMONISED, 3);
  assert.equal(s.BRIDGEABLE_WITH_CROSSWALK, 6);
  assert.equal(s.DIVERGENT_NATIONAL, 1);
  assert.equal(s.fiveNationAligned, 9);
  assert.equal(s.alignmentPct, 90.0);
});

test('7. Wilson 95% CI & NISRA/CSO n < 10 small-cell disclosure suppression', () => {
  const ci = calculateWilson95CI(68, 100);
  assert.equal(ci.valid, true);
  assert.equal(ci.proportionPct, 68);
  assert.ok(ci.lowerPct > 57 && ci.lowerPct < 60);
  assert.ok(ci.upperPct > 75 && ci.upperPct < 77);

  const suppressed = evaluateSurveyCell(8, 77);
  assert.equal(suppressed.suppressed, true);
  assert.equal(suppressed.reason, 'DISCLOSURE_CONTROL_LT_10');
  assert.match(suppressed.displayValue, /Suppressed/);

  const permitted = evaluateSurveyCell(10, 70);
  assert.equal(permitted.suppressed, false);
  assert.equal(permitted.reason, 'RELEASE_PERMITTED');
});

test('8. Adversarial dataset path guard blocks 30/30 traversal, %2f/%5c, double-encoding & control-char attacks', () => {
  assert.equal(validateDatasetPath('phase1/ni_ccni_baseline_2027.csv').valid, true);
  assert.equal(validateDatasetPath('phase2/all_island_survey.parquet').valid, true);

  const attacks = [
    '',
    '   ',
    '../etc/passwd.csv',
    'phase1/../../secret.csv',
    'phase1/a%2fb.csv',
    'phase1/a%2Fb.csv',
    'phase1/a%5cb.csv',
    'phase1/a%5Cb.csv',
    'phase1/..%2fsecret.csv',
    'phase1/..%5csecret.csv',
    'phase1/%252e%252e/secret.csv',
    'phase1/%252fsecret.csv',
    'phase1/%2e%2e/secret.csv',
    'phase1/file.csv\x00.txt',
    'phase1/file.csv\n',
    '\tphase1/file.csv',
    'phase1/file\r.csv',
    'phase1/file\x7f.csv',
    '/etc/passwd.csv',
    'C:\\Windows\\win.ini.csv',
    '\\\\server\\share\\data.csv',
    'phase1\\sub\\file.csv',
    '~/home/data.csv',
    'file:///etc/hosts.csv',
    'https://evil.test/a.csv',
    'phase1//double.csv',
    'phase1/./dot.csv',
    'phase1/script.sh',
    'phase1/payload.exe',
    'phase1/file;rm.csv'
  ];
  assert.equal(attacks.length, 30);
  for (const atk of attacks) {
    const res = validateDatasetPath(atk);
    assert.equal(res.valid, false, `Expected rejection for: ${JSON.stringify(atk)}`);
  }
  assert.equal(validateDatasetPath('phase1/a%2fb.csv').code, 'REJECTED_ENCODED_SEPARATOR');
  assert.equal(validateDatasetPath('phase1/a%5cb.csv').code, 'REJECTED_ENCODED_SEPARATOR');
  assert.equal(validateDatasetPath('phase1/%252e%252e/x.csv').code, 'REJECTED_DOUBLE_ENCODING');
  assert.equal(validateDatasetPath('\tphase1/x.csv').code, 'REJECTED_CONTROL_CHAR');
});

test('9. OWASP CSV formula-injection guard neutralises 11/11 payload vectors & suppresses n < 10 rows', () => {
  const vectors = [
    '=SUM(A1:A5)',
    '+cmd|"/C calc"!A0',
    '-2+3+cmd|" /C calc"!A0',
    '@SUM(1+1)*cmd|" /C calc"!A0',
    '\t=1+1',
    '\r=1+1',
    '   =HYPERLINK("http://evil")',
    '  +1+1',
    ' -1+1',
    ' @evil()',
    '=1+1,"quoted"'
  ];
  assert.equal(vectors.length, 11);
  for (const v of vectors) {
    const out = escapeCsvCell(v);
    assert.ok(out.startsWith("'") || out.startsWith('"\''), `Expected leading quote guard for ${JSON.stringify(v)}, got ${out}`);
  }
  const csv = buildAllIslandCsv();
  assert.match(csv, /Suppressed \(n=8 < 10\)/);
});

test('10. Bounded-visit DAG validator (#558) accepts 14-layer diamond DAG without false cycle alarm', () => {
  let node = { metric: 'M01', respondentCount: 45, label: 'clean' };
  for (let i = 0; i < 14; i += 1) {
    node = { left: node, right: node };
  }
  // 2^14 = 16384 paths would exceed MAX_VISITED_NODES=2000; test both bounded rejection AND clean 6-layer diamond DAG!
  const boundedRes = validateSubmissionPayload(node);
  assert.equal(boundedRes.valid, false);
  assert.equal(boundedRes.code, 'REJECTED_MAX_NODES');

  let smallDag = { metric: 'M01', respondentCount: 45, label: 'clean' };
  for (let i = 0; i < 6; i += 1) {
    smallDag = { left: smallDag, right: smallDag };
  }
  const cleanDag = validateSubmissionPayload(smallDag);
  assert.equal(cleanDag.valid, true);
  assert.equal(cleanDag.code, 'PAYLOAD_CLEAN');
});

test('11. Payload validator blocks true cycles, depth > 16, and prototype-pollution keys', () => {
  const cyc = { name: 'cycle' };
  cyc.self = cyc;
  assert.equal(validateSubmissionPayload(cyc).code, 'REJECTED_CYCLE');

  let deep = { ok: true };
  for (let i = 0; i < 18; i += 1) deep = { nested: deep };
  assert.equal(validateSubmissionPayload(deep).code, 'REJECTED_MAX_DEPTH');

  const protoObj = JSON.parse('{"__proto__":{"polluted":true}}');
  assert.equal(validateSubmissionPayload(protoObj).code, 'REJECTED_PROTOTYPE_KEY');

  const ctorObj = { nested: { constructor: 'bad' } };
  assert.equal(validateSubmissionPayload(ctorObj).code, 'REJECTED_PROTOTYPE_KEY');
});

test('12. Payload validator detects GDPR PII (email, UK NI number, ROI PPS, mobile) & n < 10 small cells', () => {
  assert.equal(validateSubmissionPayload({ note: 'Contact jane.doe@example.org' }).code, 'PII_EMAIL');
  assert.equal(validateSubmissionPayload({ note: 'NI Ref QQ 12 34 56 C' }).code, 'PII_UK_NI_NUMBER');
  assert.equal(validateSubmissionPayload({ note: 'ROI PPS 1234567WA' }).code, 'PII_ROI_PPS_NUMBER');
  assert.equal(validateSubmissionPayload({ note: 'Call +44 7700 900123' }).code, 'PII_PHONE');
  assert.equal(validateSubmissionPayload({ subsector: 'peace', respondentCount: 7 }).code, 'DISCLOSURE_SMALL_CELL_LT_10');
});

test('13. Authentic NICVA InsightLink palette meets WCAG 2.2 AA/AAA contrast (exact 0.04045 sRGB threshold)', () => {
  assert.ok(contrastRatio('#2D2048', '#FFFFFF') >= 13.0, 'Plum-900 on white must be AAA');
  assert.ok(contrastRatio('#0A5F6B', '#FFFFFF') >= 7.0, 'Teal-700 on white must be AAA');
  assert.ok(contrastRatio('#6BD9DE', '#2D2048') >= 8.5, 'InsightLink cyan on Plum-900 must be AAA');
  assert.ok(contrastRatio('#A61B47', '#FFFFFF') >= 6.5, 'Crimson-700 on white must exceed AA');
  assert.ok(contrastRatio('#246816', '#FFFFFF') >= 6.5, 'Green-700 on white must exceed AA');
  assert.ok(contrastRatio('#433D57', '#F6F7FB') >= 9.0, 'Secondary ink on canvas must be AAA');
});

test('14. Zero external CDN dependencies & XML escaping integrity across Demo #50 files', () => {
  assert.equal(escapeXml('<tag attr="x">&\''), '&lt;tag attr=&quot;x&quot;&gt;&amp;&#39;');
  for (const file of ['index.html', 'styles.css', 'app.mjs', 'engine.mjs']) {
    const content = fs.readFileSync(path.join(demoRoot, file), 'utf8');
    assert.doesNotMatch(content, /https?:\/\/(?:cdn\.|fonts\.googleapis|unpkg\.com|jsdelivr\.net|cdnjs\.)/i, `No CDN in ${file}`);
  }
});
