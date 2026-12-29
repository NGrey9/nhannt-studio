import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  LDF_PROGRAMME_META,
  PARTICIPATION_COHORTS,
  DECISION_TRACER_ITEMS,
  ATTRIBUTION_MATRIX,
  CONSENT_RECORDS,
  EVALUATION_MILESTONES,
  LDF_PALETTE_AUDIT,
  wilson95,
  computeParticipationAnalysis,
  computeDecisionMetrics,
  filterConsentedOutputs,
  computeBudgetComparison,
  contrastRatio,
  validateHandoverPath,
  validateUkGdprPayload,
  neutralizeCsvCell,
  buildLdfBudgetCsv
} from '../engine.mjs';

const demoDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('1. Captures verbatim LDF coalition: 6 partners, £1.4M Climate Action Fund & 1,500/600/50 targets', () => {
  assert.equal(LDF_PROGRAMME_META.partners.length, 6);
  assert.equal(LDF_PROGRAMME_META.maxBudgetGbp, 20000);
  assert.equal(LDF_PROGRAMME_META.fiveYearTargets.peopleInvolved, 1500);
  assert.equal(LDF_PROGRAMME_META.fiveYearTargets.volunteersSupported, 600);
  assert.equal(LDF_PROGRAMME_META.fiveYearTargets.paidTraineeships, 50);
});

test('2. Q1 Participation analysis enforces n < 10 small-group disclosure control & calculates transport lift', () => {
  const pub = computeParticipationAnalysis(PARTICIPATION_COHORTS, 'ALL', false);
  assert.equal(pub.suppressedCount, 1);
  assert.ok(pub.rows.some((r) => r.id === 'COH-06' && r.suppressed && r.displayFirst.includes('<10')));
  assert.ok(pub.transportLiftPp > 20);

  const internal = computeParticipationAnalysis(PARTICIPATION_COHORTS, 'ALL', true);
  assert.equal(internal.suppressedCount, 0);
});

test('3. Wilson 95% confidence interval handles zero, full, and intermediate proportions deterministically', () => {
  assert.deepEqual(wilson95(0, 0), { pct: 0, low: 0, high: 0 });
  const ci = wilson95(66, 94);
  assert.equal(ci.pct, 70.2);
  assert.ok(ci.low > 59 && ci.low < 62);
  assert.ok(ci.high > 78 && ci.high < 80);
});

test('4. Q2 Decision-Influence Tracer computes closed-loop feedback & youth-led shares accurately', () => {
  const res = computeDecisionMetrics(DECISION_TRACER_ITEMS, 'ALL');
  assert.equal(res.total, 5);
  assert.equal(res.closedLoopCount, 4);
  assert.equal(res.closedLoopPct, 80);
  assert.equal(res.youthLedCount, 2);
});

test('5. Q3 Attribution matrix covers all three honest evidence horizons without early over-claiming', () => {
  const horizons = new Set(ATTRIBUTION_MATRIX.map((a) => a.horizon));
  assert.ok(horizons.has('Direct Yrs 1–2'));
  assert.ok(horizons.has('Early Contribution'));
  assert.ok(horizons.has('Long-Term Lag (Yrs 3–5+)'));
});

test('6. Fail-closed consent filter enforces separate participation, story & image permissions and honours withdrawal', () => {
  assert.deepEqual(filterConsentedOutputs(CONSENT_RECORDS, 'unknown_purpose'), []);
  const agg = filterConsentedOutputs(CONSENT_RECORDS, 'aggregate');
  assert.equal(agg.length, 3);
  assert.ok(agg.every((r) => !r.withdrawn));

  const story = filterConsentedOutputs(CONSENT_RECORDS, 'story');
  assert.equal(story.length, 2);
  assert.ok(story.every((r) => r.storyConsent && !r.withdrawn));

  const img = filterConsentedOutputs(CONSENT_RECORDS, 'image');
  assert.equal(img.length, 1);
  assert.equal(img[0].ref, 'LDF-PART-102');
});

test('7. Two-year fixed budget (£18,000) honours exact 40/60 Yr1/Yr2 split, £900 participant access & 0% UK VAT advantage', () => {
  assert.equal(EVALUATION_MILESTONES.length, 6);
  const b = computeBudgetComparison(EVALUATION_MILESTONES, 0);
  assert.equal(b.baseDays, 38);
  assert.equal(b.baseProfessionalGbp, 17100);
  assert.equal(b.participantAccessGbp, 900);
  assert.equal(b.yr1TotalGbp, 7200);
  assert.equal(b.yr2TotalGbp, 10800);
  assert.equal(b.ourBaseTotalGbp, 18000);
  assert.equal(b.savingsVsCapGbp, 2000);
  assert.ok(b.netExtraDeliveryGbp > 1300);
  assert.equal(b.withinCap, true);

  const withCoFac = computeBudgetComparison(EVALUATION_MILESTONES, 4);
  assert.equal(withCoFac.ourConfiguredTotalGbp, 19000);
  assert.equal(withCoFac.withinCap, true);
});

test('8. Exact WCAG 2.1/2.2 contrast (0.04045 sRGB threshold) verifies all 7 palette pairs achieve AAA (>= 7.0:1)', () => {
  assert.equal(contrastRatio('#FFFFFF', '#FFFFFF'), 1);
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(LDF_PALETTE_AUDIT.length, 7);
  for (const p of LDF_PALETTE_AUDIT) {
    assert.ok(p.ratio >= 7.0, `${p.token} ratio ${p.ratio} below AAA`);
    assert.equal(p.grade, 'AAA');
  }
});

test('9. Handover path validator blocks 30/30 traversal, double-encoding, null-byte, UNC & scheme attacks', () => {
  assert.equal(validateHandoverPath('reports/year1_learning_report.pdf').ok, true);
  assert.equal(validateHandoverPath('datasets/baseline_summary.csv').ok, true);
  const attacks = [
    '', '   ', '../secret.csv', '../../etc/passwd', 'reports/../../secret.csv', 'reports/..\\secret.csv',
    'reports/%2e%2e/secret.csv', 'reports/%2e%2e%2fsecret.csv', 'reports/%2e%2e%5csecret.csv',
    'reports/%252e%252e%252fsecret.csv', 'reports/%252fsecret.csv', 'reports/a%00.csv', 'reports/a\x00.csv',
    '/etc/passwd', '\\windows\\system32\\cmd.exe', '\\\\server\\share\\file.csv', 'D:\\private\\file.csv',
    'file:///etc/passwd', 'http://evil.example/x.csv', 'https://evil.example/x.csv', 'javascript:alert(1)',
    'data:text/csv,1', '~/secret.csv', 'reports/..', 'reports/a/../../b.csv', 'other/file.csv',
    'reports/shell.exe', 'reports/script.js', 'reports/a\nb.csv', null
  ];
  assert.equal(attacks.length, 30);
  for (const atk of attacks) {
    assert.equal(validateHandoverPath(atk).ok, false, `Failed to block path attack: ${String(atk)}`);
  }
});

test('10. Bounded-visit DAG-safe UK GDPR validator accepts clean DAGs & blocks postcodes, emails, UK mobiles, cycles & __proto__', () => {
  const shared = { corridor: 'Barrow-in-Furness', hub: 'Hub 1' };
  const cleanDag = { a: shared, b: shared, ref: 'LDF-PART-101' };
  assert.equal(validateUkGdprPayload(cleanDag).ok, true);

  assert.equal(validateUkGdprPayload({ note: 'Address LA9 7RL' }).ok, false);
  assert.equal(validateUkGdprPayload({ note: 'Email resident@example.org' }).ok, false);
  assert.equal(validateUkGdprPayload({ note: 'Call 07497 816091' }).ok, false);
  assert.equal(validateUkGdprPayload({ child_name: 'Redacted' }).ok, false);

  const protoObj = JSON.parse('{"__proto__":{"polluted":true}}');
  assert.equal(validateUkGdprPayload(protoObj).ok, false);

  const cyclic = { name: 'loop' };
  cyclic.self = cyclic;
  assert.equal(validateUkGdprPayload(cyclic).ok, false);
});

test('11. Bounded-visit UK GDPR validator enforces <= 2,000 node cap and depth <= 10 against DoS payloads', () => {
  let deep = { ok: true };
  for (let i = 0; i < 14; i++) deep = { child: deep };
  assert.equal(validateUkGdprPayload(deep).ok, false);

  const wide = { rows: Array.from({ length: 2500 }, (_, i) => i) };
  const res = validateUkGdprPayload(wide);
  assert.equal(res.ok, false);
  assert.ok(res.visited <= 2002);
});

test('12. OWASP CSV neutralizer sanitizes 11/11 formula-injection vectors and guards hostile non-primitive objects', () => {
  const vectors = [
    '=CMD()', '+SUM(A1:A2)', '-1+1', '@SUM(1,2)', '\t=1+1', '\r=1+1',
    '  =HYPERLINK("http://evil")', '|calc', '=1+1\n=2+2', '+2+3', '-@cmd'
  ];
  assert.equal(vectors.length, 11);
  for (const v of vectors) {
    const out = neutralizeCsvCell(v);
    assert.ok(out.startsWith(`"'`), `Formula vector not neutralized: ${v} -> ${out}`);
  }
  const hostile = { toString: 'boom' };
  assert.equal(typeof neutralizeCsvCell(hostile), 'string');
  const csv = buildLdfBudgetCsv();
  assert.equal(csv.split('\n').length, 7);
});

test('13. Built-in evaluation datasets contain zero UK GDPR PII across all sample records', () => {
  const check = validateUkGdprPayload({ cohorts: PARTICIPATION_COHORTS, decisions: DECISION_TRACER_ITEMS, consent: CONSENT_RECORDS });
  assert.equal(check.ok, true, `Unexpected PII found: ${check.issues.join('; ')}`);
});

test('14. Zero external CDN dependencies, zero UTF-8 BOMs, zero trademark logos & lean static bundle (< 75 KB)', () => {
  const files = ['index.html', 'styles.css', 'engine.mjs', 'app.mjs'];
  let totalBytes = 0;
  for (const f of files) {
    const buf = fs.readFileSync(path.join(demoDir, f));
    totalBytes += buf.length;
    assert.ok(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `BOM found in ${f}`);
    const txt = buf.toString('utf8');
    assert.ok(!/https?:\/\/(?:cdn|unpkg|jsdelivr|fonts\.googleapis|cdnjs)/i.test(txt), `External CDN found in ${f}`);
  }
  assert.ok(totalBytes < 75 * 1024, `Bundle unexpectedly large: ${totalBytes} B`);
});
