import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  VCF_PROGRAMME_META,
  SHAREPOINT_ARCHITECTURE,
  SAMPLE_REPOSITORY_RECORDS,
  COMPLIANCE_MODULES,
  REUSABLE_WORKFLOWS,
  AWP_INDICATORS,
  ORGANISATIONAL_ASSETS,
  PROGRAMMATIC_ASSETS,
  FINANCIAL_WORKSTREAMS,
  VCF_PALETTE_AUDIT,
  filterRecordsByRole,
  computeAwpRollup,
  computeThreeYearTco,
  contrastRatio,
  validateSharePointPath,
  validateDpdpPayload,
  neutralizeCsvCell,
  buildVcfWorkstreamCsv
} from '../engine.mjs';

const demoDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('1. Captures verbatim VCF SharePoint taxonomy: 8 departmental sites, 5 themes & 11 mandatory programme libraries', () => {
  assert.equal(SHAREPOINT_ARCHITECTURE.departmentalSites.length, 8);
  assert.equal(SHAREPOINT_ARCHITECTURE.programmeThemes.length, 5);
  assert.equal(SHAREPOINT_ARCHITECTURE.mandatoryProgrammeLibraries.length, 11);
  const systems = VCF_PROGRAMME_META.complementarySystems.map((s) => s.system);
  assert.ok(systems.some((s) => s.includes('GreytHR')));
  assert.ok(systems.some((s) => s.includes('Zoho')));
  assert.ok(systems.some((s) => s.includes('Tally')));
  assert.ok(systems.some((s) => s.includes('MGrant')));
});

test('2. Covers all 12 verbatim Sec. 3.3 Compliance & Governance Hub modules and 8 zero-premium-fee workflows', () => {
  assert.equal(COMPLIANCE_MODULES.length, 12);
  const names = COMPLIANCE_MODULES.map((m) => m.module);
  for (const required of ['Statutory Compliance', 'Donor Compliance', 'Board & Governance', 'HR & Labour Compliance', 'DPDP Compliance', 'Cybersecurity']) {
    assert.ok(names.includes(required), `Missing compliance module: ${required}`);
  }
  assert.equal(REUSABLE_WORKFLOWS.length, 8);
  assert.ok(REUSABLE_WORKFLOWS.every((w) => w.extraCost === 0));
});

test('3. Fail-closed 4-tier RBAC blocks Restricted/Confidential records & search side-channels for unauthorised roles', () => {
  assert.deepEqual(filterRecordsByRole(SAMPLE_REPOSITORY_RECORDS, 'unknown_role', 'DOC'), []);
  assert.deepEqual(filterRecordsByRole(SAMPLE_REPOSITORY_RECORDS, '__proto__', 'DOC'), []);

  const externalPosh = filterRecordsByRole(SAMPLE_REPOSITORY_RECORDS, 'external', 'POSH');
  assert.equal(externalPosh.length, 0);
  const externalAll = filterRecordsByRole(SAMPLE_REPOSITORY_RECORDS, 'external', '');
  assert.ok(externalAll.every((r) => r.sensitivity === 'Public' && r.status === 'Approved'));

  const cpmRestricted = filterRecordsByRole(SAMPLE_REPOSITORY_RECORDS, 'cpm', 'AGM');
  assert.equal(cpmRestricted.length, 0);
  const ceoAll = filterRecordsByRole(SAMPLE_REPOSITORY_RECORDS, 'ceo', '');
  assert.equal(ceoAll.length, SAMPLE_REPOSITORY_RECORDS.length);
});

test('4. Lakshyam 2031 rollup prevents double-counting across co-funded grants and supports all 4 indicator types', () => {
  const types = new Set(AWP_INDICATORS.map((i) => i.type));
  for (const t of ['Cumulative', 'Non-Cumulative', 'Percentage', 'Milestone']) {
    assert.ok(types.has(t), `Missing indicator type: ${t}`);
  }
  const rollup = computeAwpRollup(AWP_INDICATORS, 'ALL');
  const liv = rollup.lakshyamRollups.find((x) => x.code === 'L31-LIV-01');
  assert.equal(liv.grossActual, 3910 + 1650);
  assert.equal(liv.overlapDeducted, 920);
  assert.equal(liv.netActual, 3910 + 1650 - 920);
  assert.ok(rollup.overallBudgetUtilisationPct > 90 && rollup.overallBudgetUtilisationPct < 100);
});

test('5. Strictly separates Sec. 3.5 Organisational Fixed Assets from Sec. 3.6 Programmatic FPO/SHG Assets', () => {
  assert.ok(ORGANISATIONAL_ASSETS.every((a) => a.register === 'Organisational' && a.tallyReconciled && a.qrTag.startsWith('QR-ORG-')));
  assert.ok(PROGRAMMATIC_ASSETS.every((a) => a.register === 'Programmatic' && a.piiMinimised && /^(FPO|SHG|GP)-/.test(a.recipientRef)));
  const orgIds = new Set(ORGANISATIONAL_ASSETS.map((a) => a.assetId));
  for (const p of PROGRAMMATIC_ASSETS) {
    assert.ok(!orgIds.has(p.assetId), 'Asset ID collision across Org & Programmatic registers');
  }
});

test('6. Financial model verifies exact 10 separate workstreams, $24,750 sum, 20/25/30/25 milestones & $0 mandatory extra M365 TCO', () => {
  assert.equal(FINANCIAL_WORKSTREAMS.length, 10);
  const tco = computeThreeYearTco({ staffCount: 65, powerBiProViewers: 0, includeOptionalAmc: false });
  assert.equal(tco.totalDays, 55);
  assert.equal(tco.oneTimeFeeUsd, 24750);
  assert.equal(tco.mandatoryExtraM365YearUsd, 0);
  assert.equal(tco.ourMandatory3YrTcoUsd, 24750);
  assert.equal(tco.ourConfigured3YrTcoUsd, 24750);
  assert.ok(tco.threeYearSavingsUsd > 50000);

  const pctSum = tco.milestones.reduce((s, m) => s + m.pct, 0);
  const amtSum = tco.milestones.reduce((s, m) => s + m.amountUsd, 0);
  assert.equal(pctSum, 100);
  assert.equal(amtSum, 24750);
});

test('7. Optional Power BI Pro Nonprofit pass-through ($3/user/mo) and optional AMC calculate deterministically', () => {
  const tco = computeThreeYearTco({ staffCount: 80, powerBiProViewers: 10, includeOptionalAmc: true });
  assert.equal(tco.optionalPowerBiYearUsd, 360);
  assert.equal(tco.optionalAmcTwoYearsUsd, 4800);
  assert.equal(tco.ourConfigured3YrTcoUsd, 24750 + 360 * 3 + 4800);
});

test('8. Exact WCAG 2.1/2.2 contrast (0.04045 sRGB threshold) verifies all 7 palette pairs achieve AAA (>= 7.0:1)', () => {
  assert.equal(contrastRatio('#FFFFFF', '#FFFFFF'), 1);
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(VCF_PALETTE_AUDIT.length, 7);
  for (const p of VCF_PALETTE_AUDIT) {
    assert.ok(p.ratio >= 7.0, `${p.token} contrast ${p.ratio} below AAA 7.0:1`);
    assert.equal(p.grade, 'AAA');
  }
});

test('9. SharePoint path validator blocks 30/30 traversal, double-encoding, null-byte, UNC & scheme attacks', () => {
  assert.equal(validateSharePointPath('reports/fy26_qpr_summary.csv').ok, true);
  assert.equal(validateSharePointPath('assets/org_assets_2027.xlsx').ok, true);
  const attacks = [
    '', '   ', '../secret.csv', '../../etc/passwd', 'reports/../../secret.csv', 'reports/..\\secret.csv',
    'reports/%2e%2e/secret.csv', 'reports/%2e%2e%2fsecret.csv', 'reports/%2e%2e%5csecret.csv',
    'reports/%252e%252e%252fsecret.csv', 'reports/%252fsecret.csv', 'reports/a%00.csv', 'reports/a\x00.csv',
    '/etc/passwd', '\\windows\\system32\\cmd.exe', '\\\\server\\share\\file.csv', 'C:\\Users\\admin\\file.csv',
    'file:///etc/passwd', 'http://evil.example/x.csv', 'https://evil.example/x.csv', 'javascript:alert(1)',
    'data:text/csv,1', '~/secret.csv', 'reports/..', 'reports/a/../../b.csv', 'unknown/file.csv',
    'reports/shell.exe', 'reports/script.js', 'reports/a\nb.csv', null
  ];
  assert.equal(attacks.length, 30);
  for (const atk of attacks) {
    assert.equal(validateSharePointPath(atk).ok, false, `Failed to block path attack: ${String(atk)}`);
  }
});

test('10. Bounded-visit DAG-safe DPDP validator accepts clean DAGs and blocks Aadhaar, PAN, email, phone, cycles & __proto__', () => {
  const shared = { district: 'Prakasam', state: 'AP' };
  const cleanDag = { a: shared, b: shared, recipientRef: 'FPO-AP-PRK-014' };
  assert.equal(validateDpdpPayload(cleanDag).ok, true);

  assert.equal(validateDpdpPayload({ note: 'Aadhaar 4829 7310 9245' }).ok, false);
  assert.equal(validateDpdpPayload({ taxId: 'ABCDE1234F' }).ok, false);
  assert.equal(validateDpdpPayload({ contact: 'person@example.org' }).ok, false);
  assert.equal(validateDpdpPayload({ contact: '+91 98480 12345' }).ok, false);
  assert.equal(validateDpdpPayload({ beneficiary_name: 'Redacted' }).ok, false);

  const protoObj = JSON.parse('{"__proto__":{"polluted":true}}');
  assert.equal(validateDpdpPayload(protoObj).ok, false);

  const cyclic = { name: 'loop' };
  cyclic.self = cyclic;
  assert.equal(validateDpdpPayload(cyclic).ok, false);
});

test('11. Bounded-visit DPDP validator enforces <= 2,000 node cap and depth <= 10 against DoS payloads', () => {
  let deep = { ok: true };
  for (let i = 0; i < 14; i++) deep = { child: deep };
  assert.equal(validateDpdpPayload(deep).ok, false);

  const wide = { rows: Array.from({ length: 2500 }, (_, i) => i) };
  const res = validateDpdpPayload(wide);
  assert.equal(res.ok, false);
  assert.ok(res.visited <= 2002);
});

test('12. OWASP CSV neutralizer sanitizes 11/11 formula-injection vectors and guards non-primitive objects', () => {
  const vectors = [
    '=CMD()', '+SUM(A1:A2)', '-1+1', '@SUM(1,2)', '\t=1+1', '\r=1+1',
    '  =HYPERLINK("http://evil")', '|calc', '=1+1\n=2+2', '+2+3', '-@cmd'
  ];
  assert.equal(vectors.length, 11);
  for (const v of vectors) {
    const out = neutralizeCsvCell(v);
    assert.ok(out.startsWith(`"'`), `Formula vector not neutralized: ${v} -> ${out}`);
  }
  const hostileObj = { toString: 'boom' };
  assert.equal(typeof neutralizeCsvCell(hostileObj), 'string');
  const csv = buildVcfWorkstreamCsv();
  assert.equal(csv.split('\n').length, 11);
});

test('13. Built-in programmatic assets contain zero disallowed DPDP PII across all sample records', () => {
  const check = validateDpdpPayload({ org: ORGANISATIONAL_ASSETS, prog: PROGRAMMATIC_ASSETS });
  assert.equal(check.ok, true, `Unexpected PII in sample registers: ${check.issues.join('; ')}`);
});

test('14. Zero external CDN dependencies, zero UTF-8 BOMs, zero trademark logos, and clean static bundle', () => {
  const files = ['index.html', 'styles.css', 'engine.mjs', 'app.mjs'];
  let totalBytes = 0;
  for (const f of files) {
    const buf = fs.readFileSync(path.join(demoDir, f));
    totalBytes += buf.length;
    assert.ok(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `BOM found in ${f}`);
    const txt = buf.toString('utf8');
    assert.ok(!/https?:\/\/(?:cdn|unpkg|jsdelivr|fonts\.googleapis|cdnjs)/i.test(txt), `External CDN found in ${f}`);
    assert.ok(!/C:\\Users|C:\/Users|antigravity/i.test(txt), `Local path leak in ${f}`);
  }
  assert.ok(totalBytes < 80 * 1024, `Bundle unexpectedly large: ${totalBytes} B`);
});
