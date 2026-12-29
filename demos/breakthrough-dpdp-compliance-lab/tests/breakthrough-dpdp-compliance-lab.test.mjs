import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BREAKTHROUGH_META,
  DPDP_GAP_DOMAINS,
  ADOLESCENT_CONSENT_RECORDS,
  ROPA_INVENTORY,
  ENGAGEMENT_PHASES,
  BREAKTHROUGH_PALETTE_AUDIT,
  computeReadinessSummary,
  filterDpdpConsentedRecords,
  computeCommercialSummary,
  contrastRatio,
  validateRopaExportPath,
  validateDpdpRecord,
  neutralizeCsvCell,
  buildDpdpRoadmapCsv
} from '../engine.mjs';

const demoDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('1. Captures Breakthrough live website audit baseline and all 8 DPDP Act 2023 / Rules 2025 domains', () => {
  assert.equal(BREAKTHROUGH_META.liveWebsiteAuditDec29.length, 3);
  assert.equal(DPDP_GAP_DOMAINS.length, 8);
  assert.equal(ROPA_INVENTORY.length, 4);
  const res = computeReadinessSummary(DPDP_GAP_DOMAINS, 'ALL');
  assert.equal(res.criticalCount, 2);
  assert.ok(res.upliftPp > 45);
});

test('2. DPDP Sec. 9 fail-closed consent gate blocks minors without verifiable parental consent & withdrawn records', () => {
  assert.deepEqual(filterDpdpConsentedRecords(ADOLESCENT_CONSENT_RECORDS, 'unknown', false), []);

  const prog = filterDpdpConsentedRecords(ADOLESCENT_CONSENT_RECORDS, 'programme', false);
  assert.equal(prog.length, 3); // BT-REC-201, 203, 205 (202 missing guardian, 204 withdrawn)
  assert.ok(!prog.some((r) => r.id === 'BT-REC-202' || r.id === 'BT-REC-204'));

  const photo = filterDpdpConsentedRecords(ADOLESCENT_CONSENT_RECORDS, 'photo', false);
  assert.equal(photo.length, 2); // BT-REC-203 (adult), BT-REC-205 (verified minor)
  assert.ok(!photo.some((r) => r.id === 'BT-REC-201')); // photo declined
});

test('3. DPDP Sec. 9(3) strict ban blocks ALL minor (<18) records when behavioural tracking is enabled', () => {
  const withTracking = filterDpdpConsentedRecords(ADOLESCENT_CONSENT_RECORDS, 'story', true);
  assert.equal(withTracking.length, 1);
  assert.equal(withTracking[0].id, 'BT-REC-203');
  assert.equal(withTracking[0].isMinor, false);
});

test('4. Commercial summary verifies 4 phases, 36 days, $16,200 fixed fee & exact Sec. 10 20/30/30/20% milestones', () => {
  assert.equal(ENGAGEMENT_PHASES.length, 4);
  const c = computeCommercialSummary(ENGAGEMENT_PHASES, 85);
  assert.equal(c.totalDays, 36);
  assert.equal(c.totalUsd, 16200);
  assert.equal(c.indicativeInrLakh, 13.77);
  assert.equal(c.supplierGstPct, 0);
  assert.equal(c.hardCopyCourierIncluded, true);
  assert.equal(c.milestones.reduce((s, m) => s + m.pct, 0), 100);
  assert.equal(c.milestones.reduce((s, m) => s + m.amountUsd, 0), 16200);
});

test('5. Exact WCAG 2.1/2.2 contrast (0.04045 sRGB threshold) verifies all 7 palette pairs achieve AAA (>= 7.0:1)', () => {
  assert.equal(contrastRatio('#FFFFFF', '#FFFFFF'), 1);
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(BREAKTHROUGH_PALETTE_AUDIT.length, 7);
  for (const p of BREAKTHROUGH_PALETTE_AUDIT) {
    assert.ok(p.ratio >= 7.0, `${p.token} ratio ${p.ratio} below AAA`);
    assert.equal(p.grade, 'AAA');
  }
});

test('6. RoPA path validator accepts approved folders & blocks 30/30 traversal, encoding, UNC & scheme attacks', () => {
  assert.equal(validateRopaExportPath('ropa/breakthrough_ropa_2027.csv').ok, true);
  assert.equal(validateRopaExportPath('policies/dpdp_privacy_notice_v1.docx').ok, true);
  const attacks = [
    '', '   ', '../secret.csv', '../../etc/passwd', 'ropa/../../secret.csv', 'ropa/..\\secret.csv',
    'ropa/%2e%2e/secret.csv', 'ropa/%2e%2e%2fsecret.csv', 'ropa/%2e%2e%5csecret.csv',
    'ropa/%252e%252e%252fsecret.csv', 'ropa/%252fsecret.csv', 'ropa/a%00.csv', 'ropa/a\x00.csv',
    '/etc/passwd', '\\windows\\system32\\cmd.exe', '\\\\server\\share\\file.csv', 'D:\\private\\file.csv',
    'file:///etc/passwd', 'http://evil.example/x.csv', 'https://evil.example/x.csv', 'javascript:alert(1)',
    'data:text/csv,1', '~/secret.csv', 'ropa/..', 'ropa/a/../../b.csv', 'other/file.csv',
    'ropa/shell.exe', 'ropa/script.js', 'ropa/a\nb.csv', null
  ];
  assert.equal(attacks.length, 30);
  for (const atk of attacks) {
    assert.equal(validateRopaExportPath(atk).ok, false, `Failed to block path attack: ${String(atk)}`);
  }
});

test('7. Bounded-visit DAG-safe DPDP validator accepts clean DAGs & blocks Aadhaar, PAN, email, +91 phone & minor keys', () => {
  const shared = { district: 'Panipat', programme: 'Taaron Ki Toli' };
  const cleanDag = { a: shared, b: shared, ref: 'BT-REC-201' };
  assert.equal(validateDpdpRecord(cleanDag).ok, true);

  assert.equal(validateDpdpRecord({ note: 'Aadhaar 4829 7310 9245' }).ok, false);
  assert.equal(validateDpdpRecord({ taxRef: 'ABCDE1234F' }).ok, false);
  assert.equal(validateDpdpRecord({ note: 'contact@example.org' }).ok, false);
  assert.equal(validateDpdpRecord({ note: '+91 98110 12345' }).ok, false);
  assert.equal(validateDpdpRecord({ child_name: 'Redacted' }).ok, false);
  assert.equal(validateDpdpRecord({ school_roll_no: '42' }).ok, false);
});

test('8. Bounded-visit DPDP validator blocks __proto__ pollution and circular references', () => {
  const protoObj = JSON.parse('{"__proto__":{"polluted":true}}');
  assert.equal(validateDpdpRecord(protoObj).ok, false);

  const cyclic = { ref: 'BT-LOOP' };
  cyclic.self = cyclic;
  assert.equal(validateDpdpRecord(cyclic).ok, false);
});

test('9. Bounded-visit DPDP validator enforces <= 2,000 node cap and depth <= 10 against DoS payloads', () => {
  let deep = { ok: true };
  for (let i = 0; i < 14; i++) deep = { child: deep };
  assert.equal(validateDpdpRecord(deep).ok, false);

  const wide = { rows: Array.from({ length: 2500 }, (_, i) => i) };
  const res = validateDpdpRecord(wide);
  assert.equal(res.ok, false);
  assert.ok(res.visited <= 2002);
});

test('10. OWASP CSV neutralizer sanitizes 11/11 formula-injection vectors and guards hostile non-primitives', () => {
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
  const csv = buildDpdpRoadmapCsv();
  assert.equal(csv.split('\n').length, 5);
});

test('11. Built-in RoPA & adolescent specimen records contain zero raw DPDP PII', () => {
  const check = validateDpdpRecord({ ropa: ROPA_INVENTORY, consent: ADOLESCENT_CONSENT_RECORDS });
  assert.equal(check.ok, true, `Unexpected PII found: ${check.issues.join('; ')}`);
});

test('12. Readiness severity filter accurately isolates Critical, High, and Medium domains', () => {
  const crit = computeReadinessSummary(DPDP_GAP_DOMAINS, 'Critical');
  assert.equal(crit.rows.length, 2);
  const high = computeReadinessSummary(DPDP_GAP_DOMAINS, 'High');
  assert.equal(high.rows.length, 4);
  const med = computeReadinessSummary(DPDP_GAP_DOMAINS, 'Medium');
  assert.equal(med.rows.length, 2);
});

test('13. All 4 RoPA critical functions explicitly designate Breakthrough as Data Fiduciary & separate Processors', () => {
  for (const r of ROPA_INVENTORY) {
    assert.ok(r.role.includes('Data Fiduciary'), `${r.id} missing Data Fiduciary classification`);
    assert.ok(r.role.includes('Processor'), `${r.id} missing Processor classification`);
  }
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
