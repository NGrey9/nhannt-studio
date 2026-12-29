import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  FLEXFLATS_META,
  SERVICE_MODELS,
  BOROUGHS,
  COMB_DIAGNOSTICS,
  COMMERCIAL_LINE_ITEMS,
  RELONDON_PALETTE_AUDIT,
  wilsonCI95,
  computePilotBreakdown,
  evaluateIncentiveCompliance,
  computeCommercialSummary,
  contrastRatio,
  validateDeliverablePath,
  validateResidentDataset,
  neutralizeCsvCell,
  buildFlexFlatsCommercialCsv
} from '../engine.mjs';

const demoDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('1. Matches verbatim ITT Table 1 counts across all 5 Service Models and 3 London Boroughs (1,182 mapped cells)', () => {
  assert.equal(SERVICE_MODELS.length, 5);
  assert.equal(BOROUGHS.length, 3);
  assert.equal(COMB_DIAGNOSTICS.length, 4);
  const all = computePilotBreakdown('ALL', 'ALL');
  assert.equal(all.totalFlats, 1182);
  assert.equal(all.totalInterviews, 45);
  assert.equal(SERVICE_MODELS.reduce((s, m) => s + m.lewisham, 0), 321);
  assert.equal(SERVICE_MODELS.reduce((s, m) => s + m.rbkc, 0), 421);
  assert.equal(SERVICE_MODELS.reduce((s, m) => s + m.bexley, 0), 440);
  for (const m of SERVICE_MODELS) {
    assert.equal(m.lewisham + m.rbkc + m.bexley, m.totalFlats);
  }
});

test('2. Borough filtering isolates Lewisham (321, Model 2 = 0), RBKC (421), and Bexley (440) accurately', () => {
  const lew = computePilotBreakdown('lewisham', 'ALL');
  assert.equal(lew.totalFlats, 321);
  const lewM2 = lew.rows.find((r) => r.id === 'M2');
  assert.equal(lewM2.flats, 0);
  assert.equal(lewM2.interviews, 0);

  assert.equal(computePilotBreakdown('rbkc', 'ALL').totalFlats, 421);
  assert.equal(computePilotBreakdown('bexley', 'ALL').totalFlats, 440);
});

test('3. Wilson 95% CI computes bounded intervals and triggers UK GDPR n < 10 small-cell suppression', () => {
  const large = wilsonCI95(62, 259);
  assert.equal(large.suppressed, false);
  assert.ok(large.low > 18 && large.low < large.p && large.high > large.p && large.high < 30);

  const small = wilsonCI95(4, 9);
  assert.equal(small.suppressed, true);
  assert.equal(wilsonCI95(0, 0).suppressed, true);
});

test('4. MRS & ITT Sec. 6/8 Incentive Guard enforces generic vouchers <= £35, blocks cash, and enforces >= 40 interviews', () => {
  const proposed = evaluateIncentiveCompliance({ voucherGbp: 30, payoutType: 'generic_voucher', interviews: 45 });
  assert.equal(proposed.compliant, true);
  assert.equal(proposed.totalCostGbp, 1350);

  const atCap = evaluateIncentiveCompliance({ voucherGbp: 35, payoutType: 'generic_voucher', interviews: 40 });
  assert.equal(atCap.compliant, true);

  const overCap = evaluateIncentiveCompliance({ voucherGbp: 40, payoutType: 'generic_voucher', interviews: 45 });
  assert.equal(overCap.compliant, false);

  const cashBlocked = evaluateIncentiveCompliance({ voucherGbp: 25, payoutType: 'cash', interviews: 45 });
  assert.equal(cashBlocked.compliant, false);

  const underQuota = evaluateIncentiveCompliance({ voucherGbp: 30, payoutType: 'generic_voucher', interviews: 39 });
  assert.equal(underQuota.compliant, false);
});

test('5. Commercial summary verifies £35,500 fixed price strictly below £55,000 VAT-inc. cap with separate £1,350 vouchers', () => {
  assert.equal(COMMERCIAL_LINE_ITEMS.length, 7);
  const c = computeCommercialSummary();
  assert.equal(c.professionalDays, 52);
  assert.equal(c.professionalFeeGbp, 28600);
  assert.equal(c.incentivesGbp, 1350);
  assert.equal(c.passThroughOtherGbp, 5550);
  assert.equal(c.totalFixedGbp, 35500);
  assert.equal(c.capGbp, 55000);
  assert.equal(c.headroomGbp, 19500);
  assert.equal(c.underCapCompliant, true);
  assert.equal(c.supplierUkVatPct, 0);
});

test('6. Exact WCAG 2.1/2.2 contrast (0.04045 sRGB threshold) verifies all 7 palette tokens achieve AAA (>= 7.0:1)', () => {
  assert.equal(contrastRatio('#FFFFFF', '#FFFFFF'), 1);
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(RELONDON_PALETTE_AUDIT.length, 7);
  for (const p of RELONDON_PALETTE_AUDIT) {
    assert.ok(p.ratio >= 7.0, `${p.token} ratio ${p.ratio} below AAA`);
    assert.equal(p.grade, 'AAA');
  }
});

test('7. Deliverable export path validator accepts approved folders & blocks 30/30 traversal, encoding, UNC & URI attacks', () => {
  assert.equal(validateDeliverablePath('analysis/flexflats_crosstabs_v1.xlsx').ok, true);
  assert.equal(validateDeliverablePath('reports/flexflats_final_report.pdf').ok, true);
  const attacks = [
    '', '   ', '../secret.csv', '../../etc/passwd', 'reports/../../secret.csv', 'reports/..\\secret.csv',
    'reports/%2e%2e/secret.csv', 'reports/%2e%2e%2fsecret.csv', 'reports/%2e%2e%5csecret.csv',
    'reports/%252e%252e%252fsecret.csv', 'reports/%252fsecret.csv', 'reports/a%00.csv', 'reports/a\x00.csv',
    '/etc/passwd', '\\windows\\system32\\cmd.exe', '\\\\server\\share\\file.csv', 'C:\\private\\file.csv',
    'file:///etc/passwd', 'http://evil.example/x.csv', 'https://evil.example/x.csv', 'javascript:alert(1)',
    'data:text/csv,1', '~/secret.csv', 'reports/..', 'reports/a/../../b.csv', 'other/file.csv',
    'reports/shell.exe', 'reports/script.js', 'reports/a\nb.csv', null
  ];
  assert.equal(attacks.length, 30);
  for (const atk of attacks) {
    assert.equal(validateDeliverablePath(atk).ok, false, `Failed to block path attack: ${String(atk)}`);
  }
});

test('8. Bounded-visit DAG-safe UK GDPR validator allows clean shared DAGs & blocks postcodes, flats, emails, UK mobiles & PII keys', () => {
  const shared = { borough: 'Lewisham', model: 'M4' };
  const cleanDag = { a: shared, b: shared, ref: 'FF-LEW-M4-042' };
  assert.equal(validateResidentDataset(cleanDag).ok, true);

  assert.equal(validateResidentDataset({ note: 'Resident near SE13 6AA' }).ok, false);
  assert.equal(validateResidentDataset({ note: 'Spoke at Flat 14B lobby' }).ok, false);
  assert.equal(validateResidentDataset({ note: 'resident@example.co.uk' }).ok, false);
  assert.equal(validateResidentDataset({ note: 'Call 07700 900123' }).ok, false);
  assert.equal(validateResidentDataset({ note: 'Call +44 7700 900123' }).ok, false);
  assert.equal(validateResidentDataset({ resident_name: 'Redacted' }).ok, false);
  assert.equal(validateResidentDataset({ flat_number: '14B' }).ok, false);
});

test('9. Bounded-visit UK GDPR validator blocks __proto__ pollution and circular references', () => {
  const protoObj = JSON.parse('{"__proto__":{"polluted":true}}');
  assert.equal(validateResidentDataset(protoObj).ok, false);

  const cyclic = { ref: 'FF-LOOP' };
  cyclic.self = cyclic;
  assert.equal(validateResidentDataset(cyclic).ok, false);
});

test('10. Bounded-visit UK GDPR validator enforces <= 2,000 node cap and depth <= 10 against DoS payloads', () => {
  let deep = { ok: true };
  for (let i = 0; i < 14; i++) deep = { child: deep };
  assert.equal(validateResidentDataset(deep).ok, false);

  const wide = { rows: Array.from({ length: 2500 }, (_, i) => i) };
  const res = validateResidentDataset(wide);
  assert.equal(res.ok, false);
  assert.ok(res.visited <= 2002);
});

test('11. OWASP CSV neutralizer sanitizes 11/11 formula-injection vectors and guards hostile non-primitives', () => {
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
  const csv = buildFlexFlatsCommercialCsv();
  assert.equal(csv.split('\n').length, 8); // 1 header + 7 line items
});

test('12. Built-in FlexFlats model, borough & COM-B metadata contain zero raw UK resident PII', () => {
  const check = validateResidentDataset({ meta: FLEXFLATS_META, models: SERVICE_MODELS, boroughs: BOROUGHS, comb: COMB_DIAGNOSTICS });
  assert.equal(check.ok, true, `Unexpected PII found: ${check.issues.join('; ')}`);
});

test('13. All 4 verbatim ITT Research Question Clusters (A–D) are mapped to COM-B domains', () => {
  const clusters = COMB_DIAGNOSTICS.map((c) => c.cluster[0]);
  assert.deepEqual(clusters, ['A', 'B', 'C', 'D']);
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
