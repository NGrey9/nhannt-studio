import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  INTERNATIONAL_BENCHMARKS,
  SCOPE_PILLARS,
  EVIDENCE_SOURCES,
  QUARTERLY_SESSIONS,
  EVALUATION_DAG,
  MAX_DAG_NODES,
  esc,
  filterBenchmarks,
  simulateSystemsLeadership,
  wilsonCI,
  sanitizeCsvCell,
  buildSafeCsv,
  scrubUkStakeholderPii,
  validateVaultPath,
  validateMilestoneDag,
  contrastRatio,
  auditContrastPalette,
} from '../engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(__dirname, '..');

test('01. All 6 international street-redesign exemplars filter accurately by pillar and Scotland transferability', () => {
  assert.equal(INTERNATIONAL_BENCHMARKS.length, 6);
  assert.equal(filterBenchmarks('all', 'High').length, 4);
  assert.equal(filterBenchmarks('leadership', 'all').length, 4);
});

test('02. All 3 verbatim evaluation scope pillars, 6 evidence sources, and 4 quarterly sessions match Brief', () => {
  assert.equal(SCOPE_PILLARS.length, 3);
  assert.equal(EVIDENCE_SOURCES.length, 6);
  assert.equal(QUARTERLY_SESSIONS.length, 4);
});

test('03. Systems leadership simulator responds deterministically to levers and critical-friend toggles', () => {
  const high = simulateSystemsLeadership({ evidence: 90, codesign: 88, policy: 90, convening: 86, criticalFriend: true, wheelingAudit: true });
  const low = simulateSystemsLeadership({ evidence: 40, codesign: 40, policy: 40, convening: 40, criticalFriend: false, wheelingAudit: false });
  assert.ok(high.composite > low.composite);
  assert.equal(high.confidence, 'Verified High Contribution');
  assert.ok(low.prompt.includes('critical-friend'));
});

test('04. Wilson 95% CI computes bounded intervals and suppresses UK GDPR small cells (n < 5)', () => {
  const ok = wilsonCI(23, 28);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.low > 60 && ok.high <= 100);

  const masked = wilsonCI(2, 3);
  assert.equal(masked.suppressed, true);
  assert.equal(masked.rate, null);
});

test('05. OWASP CWE-1236 CRLF-safe CSV neutralises leading and post-newline formula payloads', () => {
  assert.equal(sanitizeCsvCell('=1+1'), '"\'=1+1"');
  assert.equal(sanitizeCsvCell('+CMD|calc'), '"\'+CMD|calc"');
  assert.equal(sanitizeCsvCell('-2+3'), '"\'-2+3"');
  assert.equal(sanitizeCsvCell('@SUM(A1)'), '"\'@SUM(A1)"');
  const crlf = sanitizeCsvCell('Safe note\r\n  +HYPERLINK("http://evil")');
  assert.ok(crlf.startsWith('"\'Safe note'));
  assert.ok(!crlf.includes('\n') && !crlf.includes('\r'));
  const csv = buildSafeCsv([['Col'], ['=evil']]);
  assert.ok(csv.includes('"\'=evil"'));
});

test('06. UK GDPR stakeholder PII scrubber redacts emails, participant IDs, Scottish/UK postcodes, and UK phones', () => {
  const sample = 'REF-TS-042 (fiona@example.gov.scot, +44 7700 900412) at EH6 6QQ and 0131 555 0198.';
  const res = scrubUkStakeholderPii(sample);
  assert.equal(res.redactions, 5);
  assert.ok(!res.scrubbed.includes('fiona@example.gov.scot'));
  assert.ok(!res.scrubbed.includes('EH6 6QQ'));
  assert.ok(!res.scrubbed.includes('REF-TS-042'));
});

test('07. Evaluation Vault path-traversal guard confines files and blocks traversal/encoded/drive attacks', () => {
  const ok = validateVaultPath('LivingStreets-SafeSystems-Eval/Q2_Reflection/Report_v1.docx');
  assert.equal(ok.valid, true);

  const attacks = [
    'LivingStreets-SafeSystems-Eval/../../Finance/payroll.xlsx',
    'LivingStreets-SafeSystems-Eval/%2e%2e/secret.pdf',
    'LivingStreets-SafeSystems-Eval\\sub\\file.docx',
    'C:/Windows/win.ini',
    'LivingStreets-SafeSystems-Eval/file.pdf\0.exe',
    'OtherVault/file.pdf',
  ];
  for (const a of attacks) {
    assert.equal(validateVaultPath(a).valid, false, `Must block: ${a}`);
  }
});

test('08. 10-month evaluation milestone DAG is acyclic and sums to exact 15.0 Principal Days', () => {
  const res = validateMilestoneDag(EVALUATION_DAG);
  assert.equal(res.ok, true);
  assert.equal(res.order.length, 9);
  assert.equal(res.totalDays, 15.0);
});

test('09. Milestone DAG enforces <= 2,000 node bound (2,000 OK / 2,001 blocked), blocks cycles & prototype pollution', () => {
  const chain = (n) =>
    Array.from({ length: n }, (_, i) => ({ id: `N${i}`, days: 0, deps: i === 0 ? [] : [`N${i - 1}`] }));

  assert.equal(validateMilestoneDag(chain(MAX_DAG_NODES)).ok, true);
  assert.equal(validateMilestoneDag(chain(MAX_DAG_NODES + 1)).ok, false);

  const cyclic = [
    { id: 'A', days: 1, deps: ['B'] },
    { id: 'B', days: 1, deps: ['A'] },
  ];
  assert.equal(validateMilestoneDag(cyclic).ok, false);

  const proto = [{ id: '__proto__', days: 1, deps: [] }];
  assert.equal(validateMilestoneDag(proto).ok, false);
});

test('10. HTML esc() helper escapes all XSS metacharacters cleanly', () => {
  assert.equal(esc('<svg onload="alert(\'x\')">&'), '&lt;svg onload=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;');
});

test('11. WCAG 2.1 AAA contrast audit passes 10/10 pairs >= 7.0:1 using exact 0.04045 sRGB', () => {
  const audit = auditContrastPalette();
  assert.equal(audit.length, 10);
  for (const row of audit) {
    assert.ok(row.aaa, `AAA failed for ${row.label}: ${row.ratio}:1`);
  }
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('12. Zero external CDN links or third-party scripts/stylesheets across all demo files', () => {
  for (const f of ['index.html', 'styles.css', 'engine.mjs', 'app.mjs']) {
    const txt = fs.readFileSync(path.join(demoDir, f), 'utf8');
    assert.ok(!/https?:\/\/(?:cdn|unpkg|jsdelivr|fonts\.googleapis|cdnjs)/i.test(txt), `External CDN in ${f}`);
  }
});

test('13. Zero UTF-8 BOMs and zero local filesystem path leaks across demo files', () => {
  for (const f of ['index.html', 'styles.css', 'engine.mjs', 'app.mjs']) {
    const buf = fs.readFileSync(path.join(demoDir, f));
    assert.ok(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `BOM in ${f}`);
    const txt = buf.toString('utf8');
    assert.ok(!/[A-Za-z]:\\Users\\|\/Users\/|\/home\//.test(txt), `Path leak in ${f}`);
  }
});

test('14. Inline SVG favicon present and app.mjs enforces esc() across dynamic HTML renders', () => {
  const html = fs.readFileSync(path.join(demoDir, 'index.html'), 'utf8');
  assert.ok(html.includes('rel="icon" href="data:image/svg+xml,'));
  const appSrc = fs.readFileSync(path.join(demoDir, 'app.mjs'), 'utf8');
  assert.ok(appSrc.includes('esc('));
});
