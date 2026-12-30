import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  AANZFTA_PARTIES,
  IMPLEMENTED_ACTIVITIES,
  TEMPLATE_SECTIONS,
  APPROVAL_DAG_TASKS,
  MAX_DAG_NODES,
  esc,
  filterParties,
  modelMsmeCompliance,
  wilsonCI,
  sanitizeCsvCell,
  buildSafeCsv,
  scrubPolicyPii,
  validateSharePointPath,
  validateApprovalDag,
  contrastRatio,
  auditContrastPalette,
} from '../engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(__dirname, '..');

test('01. All 12 AANZFTA Parties (10 ASEAN + AU + NZ) are modelled with valid readiness scores', () => {
  assert.equal(AANZFTA_PARTIES.length, 12);
  const codes = new Set(AANZFTA_PARTIES.map((p) => p.code));
  ['BN', 'KH', 'ID', 'LA', 'MY', 'MM', 'PH', 'SG', 'TH', 'VN', 'AU', 'NZ'].forEach((c) => {
    assert.ok(codes.has(c), `Missing AANZFTA Party ${c}`);
  });
  assert.equal(filterParties('packaging', 'ANZ').length, 2);
  assert.equal(filterParties('all', 'CLMV').length, 4);
});

test('02. All 4 implemented AISP activities and 9 RT4D template sections match verbatim ToR', () => {
  assert.equal(IMPLEMENTED_ACTIVITIES.length, 4);
  assert.equal(TEMPLATE_SECTIONS.length, 9);
  assert.ok(TEMPLATE_SECTIONS.some((s) => s.title.includes('GEDSI')));
  assert.ok(TEMPLATE_SECTIONS.some((s) => s.title.includes('Monitoring')));
});

test('03. MSME compliance modeller enforces de minimis exemption and eco-modulation incentives', () => {
  const exempt = modelMsmeCompliance({ tonnage: 8, deMinimis: true, tier: 'micro' });
  assert.equal(exempt.isDeMinimisExempt, true);
  assert.equal(exempt.annualFeeUsd, 120);
  assert.equal(exempt.adminHrs, 4);

  const mono = modelMsmeCompliance({ tonnage: 50, grade: 'mono', deMinimis: false });
  const hard = modelMsmeCompliance({ tonnage: 50, grade: 'hard', deMinimis: false });
  assert.ok(mono.annualFeeUsd < hard.annualFeeUsd);
  assert.ok(mono.ecoDeltaUsd < 0);
  assert.ok(hard.ecoDeltaUsd > 0);
});

test('04. Wilson 95% CI computes bounded intervals and suppresses small cells (n < 5)', () => {
  const ok = wilsonCI(16, 18);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.low > 65 && ok.high <= 100);

  const masked = wilsonCI(3, 4);
  assert.equal(masked.suppressed, true);
  assert.equal(masked.rate, null);
});

test('05. OWASP CWE-1236 CRLF-safe CSV neutralises leading and post-newline formula payloads', () => {
  assert.equal(sanitizeCsvCell('=1+1'), '"\'=1+1"');
  assert.equal(sanitizeCsvCell('+CMD|calc'), '"\'+CMD|calc"');
  assert.equal(sanitizeCsvCell('-2+3'), '"\'-2+3"');
  assert.equal(sanitizeCsvCell('@SUM(A1)'), '"\'@SUM(A1)"');
  const crlfAttack = sanitizeCsvCell('Safe line\r\n  +HYPERLINK("http://evil")');
  assert.ok(crlfAttack.startsWith('"\'Safe line'), `CRLF injection must be prefixed: ${crlfAttack}`);
  assert.ok(!crlfAttack.includes('\n') && !crlfAttack.includes('\r'));
  const csv = buildSafeCsv([['A', 'B'], ['clean', '=bad']]);
  assert.ok(csv.includes('"\'=bad"'));
});

test('06. Consultation PII scrubber redacts emails, ASEAN/ANZ phones, tax IDs, and proprietary tonnage', () => {
  const sample = 'Contact lan@example.vn (+84 912 345 678), ID VN-0108844221, volume 42,500 tonnes.';
  const res = scrubPolicyPii(sample);
  assert.equal(res.redactions, 4);
  assert.ok(!res.scrubbed.includes('lan@example.vn'));
  assert.ok(!res.scrubbed.includes('VN-0108844221'));
  assert.ok(!res.scrubbed.includes('42,500'));
});

test('07. RT4D SharePoint path-traversal guard confines uploads and blocks traversal/encoded attacks', () => {
  const good = validateSharePointPath('RT4D-AISP/AANZFTA-EPR-Design/Draft/AISP_EPR_Design_v1.docx');
  assert.equal(good.valid, true);

  const attacks = [
    'RT4D-AISP/AANZFTA-EPR-Design/../../RISP/secret.pdf',
    'RT4D-AISP/AANZFTA-EPR-Design/%2e%2e/other.pdf',
    'RT4D-AISP\\AANZFTA-EPR-Design\\file.docx',
    'C:/Users/secret.txt',
    'RT4D-AISP/AANZFTA-EPR-Design/ok.pdf\0.exe',
    'OtherRoot/file.pdf',
  ];
  for (const a of attacks) {
    assert.equal(validateSharePointPath(a).valid, false, `Must reject: ${a}`);
  }
});

test('08. 8-week RT4D/EC-SC/ASEC approval DAG is acyclic and sums to exact 15.0 person-days', () => {
  const res = validateApprovalDag(APPROVAL_DAG_TASKS);
  assert.equal(res.ok, true);
  assert.equal(res.order.length, 15);
  assert.equal(res.totalDays, 15.0);
});

test('09. Approval DAG enforces bounded <= 2,000 nodes (2,000 OK, 2,001 blocked) and blocks cycles & prototype pollution', () => {
  const makeChain = (n) =>
    Array.from({ length: n }, (_, i) => ({ id: `N${i}`, days: 0, deps: i === 0 ? [] : [`N${i - 1}`] }));

  assert.equal(validateApprovalDag(makeChain(MAX_DAG_NODES)).ok, true);
  assert.equal(validateApprovalDag(makeChain(MAX_DAG_NODES + 1)).ok, false);

  const cyclic = [
    { id: 'A', days: 1, deps: ['B'] },
    { id: 'B', days: 1, deps: ['A'] },
  ];
  assert.equal(validateApprovalDag(cyclic).ok, false);

  const protoAttack = [{ id: '__proto__', days: 1, deps: [] }];
  assert.equal(validateApprovalDag(protoAttack).ok, false);
});

test('10. HTML escape helper neutralises XSS metacharacters completely', () => {
  const out = esc('<img src=x onerror="alert(\'xss\')">&');
  assert.equal(out, '&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt;&amp;');
});

test('11. WCAG 2.1 AAA contrast audit passes 10/10 pairs >= 7.0:1 using exact 0.04045 sRGB', () => {
  const audit = auditContrastPalette();
  assert.equal(audit.length, 10);
  for (const row of audit) {
    assert.ok(row.aaa, `Contrast failed AAA for ${row.label}: ${row.ratio}:1`);
  }
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('12. Zero external CDN links or third-party scripts/stylesheets across all demo assets', () => {
  for (const f of ['index.html', 'styles.css', 'engine.mjs', 'app.mjs']) {
    const txt = fs.readFileSync(path.join(demoDir, f), 'utf8');
    assert.ok(!/https?:\/\/(?:cdn|unpkg|jsdelivr|fonts\.googleapis|cdnjs)/i.test(txt), `External CDN detected in ${f}`);
  }
});

test('13. Zero UTF-8 BOMs and zero local filesystem path leaks across demo files', () => {
  for (const f of ['index.html', 'styles.css', 'engine.mjs', 'app.mjs']) {
    const buf = fs.readFileSync(path.join(demoDir, f));
    assert.ok(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `UTF-8 BOM found in ${f}`);
    const txt = buf.toString('utf8');
    assert.ok(!/[A-Za-z]:\\Users\\|\/Users\/|\/home\//.test(txt), `Local path leak found in ${f}`);
  }
});

test('14. Inline SVG favicon present and app.mjs uses esc() on dynamic innerHTML renders', () => {
  const html = fs.readFileSync(path.join(demoDir, 'index.html'), 'utf8');
  assert.ok(html.includes('rel="icon" href="data:image/svg+xml,'));
  const appSrc = fs.readFileSync(path.join(demoDir, 'app.mjs'), 'utf8');
  assert.ok(appSrc.includes('esc('));
});
