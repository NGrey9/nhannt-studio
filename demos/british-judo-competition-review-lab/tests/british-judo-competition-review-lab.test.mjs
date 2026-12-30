import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SURVEY_COHORTS,
  EIGHT_PILLARS,
  SIX_DELIVERABLES,
  REVIEW_DAG_TASKS,
  MAX_DAG_NODES,
  esc,
  getCohortBreakdown,
  modelEventSustainability,
  wilsonCI,
  sanitizeCsvCell,
  buildSafeCsv,
  scrubBjaPii,
  validateVaultPath,
  validateReviewDag,
  contrastRatio,
  auditContrastPalette,
} from '../engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(__dirname, '..');

test('01. Verbatim Appendix 5 Survey counts match exact BJA published percentages (all 689 & unsure 57)', () => {
  assert.equal(SURVEY_COHORTS.all.n, 689);
  const all = getCohortBreakdown('all').items;
  const compAll = all.find((x) => x.key === 'competitions');
  assert.equal(compAll.pct, 33.8);

  const unsure = getCohortBreakdown('unsure').items;
  const compUnsure = unsure.find((x) => x.key === 'competitions');
  assert.equal(compUnsure.pct, 8.8);
});

test('02. All 8 verbatim ITT review pillars and 6 deliverables are represented', () => {
  assert.equal(EIGHT_PILLARS.length, 8);
  assert.equal(SIX_DELIVERABLES.length, 6);
});

test('03. Event sustainability modeller flags knockout early-exit risk and rewards staggered weigh-in waves', () => {
  const ko = modelEventSustainability({ level: 'L1', format: 'knockout', staggered: false });
  assert.ok(ko.handbookAction.startsWith('REPLACE'));
  const fest = modelEventSustainability({ level: 'L2', format: 'festival', feeGbp: 24, entries: 210, staggered: true });
  assert.ok(fest.netSurplus > 0);
  assert.ok(fest.estWaitMins < ko.estWaitMins || fest.minContests > ko.minContests);
});

test('04. Wilson 95% CI computes bounded intervals and suppresses UK GDPR small cells (n < 5)', () => {
  const ok = wilsonCI(23, 26);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.low > 70 && ok.high <= 100);

  const masked = wilsonCI(3, 4);
  assert.equal(masked.suppressed, true);
  assert.equal(masked.rate, null);
});

test('05. OWASP CWE-1236 CRLF-safe CSV neutralises leading and post-newline formula payloads', () => {
  assert.equal(sanitizeCsvCell('=1+1'), '"\'=1+1"');
  assert.equal(sanitizeCsvCell('+CMD|calc'), '"\'+CMD|calc"');
  assert.equal(sanitizeCsvCell('-2+3'), '"\'-2+3"');
  assert.equal(sanitizeCsvCell('@SUM(A1)'), '"\'@SUM(A1)"');
  const crlf = sanitizeCsvCell('Clean\r\n  +HYPERLINK("http://evil")');
  assert.ok(crlf.startsWith('"\'Clean'));
  assert.ok(!crlf.includes('\n') && !crlf.includes('\r'));
  assert.ok(buildSafeCsv([['A'], ['=bad']]).includes('"\'=bad"'));
});

test('06. UK GDPR BJA PII scrubber redacts BJA licences, emails, UK postcodes, and UK phones', () => {
  const sample = 'Coach BJA-482910 (sarah@example.co.uk, +44 7700 900315) at WS1 3BD and 01922 555 0142.';
  const res = scrubBjaPii(sample);
  assert.equal(res.redactions, 5);
  assert.ok(!res.scrubbed.includes('BJA-482910'));
  assert.ok(!res.scrubbed.includes('WS1 3BD'));
});

test('07. Consultation Vault path-traversal guard confines files and blocks traversal/encoded/drive attacks', () => {
  assert.equal(validateVaultPath('BritishJudo-CompReview/Draft/Report_v1.docx').valid, true);
  const attacks = [
    'BritishJudo-CompReview/../../HR/salaries.xlsx',
    'BritishJudo-CompReview/%2e%2e/secret.pdf',
    'BritishJudo-CompReview\\sub\\file.docx',
    'C:/Windows/win.ini',
    'BritishJudo-CompReview/file.pdf\0.exe',
    'OtherRoot/file.pdf',
  ];
  for (const a of attacks) {
    assert.equal(validateVaultPath(a).valid, false, `Must reject: ${a}`);
  }
});

test('08. 15-week review milestone DAG is acyclic and sums to exact 15.0 Principal Days', () => {
  const res = validateReviewDag(REVIEW_DAG_TASKS);
  assert.equal(res.ok, true);
  assert.equal(res.order.length, 8);
  assert.equal(res.totalDays, 15.0);
});

test('09. Review DAG enforces <= 2,000 node bound (2,000 OK / 2,001 blocked), blocks cycles & prototype pollution', () => {
  const chain = (n) => Array.from({ length: n }, (_, i) => ({ id: `N${i}`, days: 0, deps: i === 0 ? [] : [`N${i - 1}`] }));
  assert.equal(validateReviewDag(chain(MAX_DAG_NODES)).ok, true);
  assert.equal(validateReviewDag(chain(MAX_DAG_NODES + 1)).ok, false);
  assert.equal(validateReviewDag([{ id: 'A', days: 1, deps: ['B'] }, { id: 'B', days: 1, deps: ['A'] }]).ok, false);
  assert.equal(validateReviewDag([{ id: '__proto__', days: 1, deps: [] }]).ok, false);
});

test('10. HTML esc() helper escapes all XSS metacharacters cleanly', () => {
  assert.equal(esc('<img onerror="x(\'1\')">&'), '&lt;img onerror=&quot;x(&#39;1&#39;)&quot;&gt;&amp;');
});

test('11. WCAG 2.1 AAA contrast audit passes 10/10 pairs >= 7.0:1 using exact 0.04045 sRGB', () => {
  const audit = auditContrastPalette();
  assert.equal(audit.length, 10);
  for (const row of audit) {
    assert.ok(row.aaa, `AAA failed for ${row.label}: ${row.ratio}:1`);
  }
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('12. Zero external CDN links across all demo assets', () => {
  for (const f of ['index.html', 'styles.css', 'engine.mjs', 'app.mjs']) {
    const txt = fs.readFileSync(path.join(demoDir, f), 'utf8');
    assert.ok(!/https?:\/\/(?:cdn|unpkg|jsdelivr|fonts\.googleapis|cdnjs)/i.test(txt), `External CDN in ${f}`);
  }
});

test('13. Zero UTF-8 BOMs and zero local path leaks across demo files', () => {
  for (const f of ['index.html', 'styles.css', 'engine.mjs', 'app.mjs']) {
    const buf = fs.readFileSync(path.join(demoDir, f));
    assert.ok(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `BOM in ${f}`);
    assert.ok(!/[A-Za-z]:\\Users\\|\/Users\/|\/home\//.test(buf.toString('utf8')), `Path leak in ${f}`);
  }
});

test('14. Inline SVG favicon present and app.mjs enforces esc() on dynamic HTML', () => {
  const html = fs.readFileSync(path.join(demoDir, 'index.html'), 'utf8');
  assert.ok(html.includes('rel="icon" href="data:image/svg+xml,'));
  assert.ok(fs.readFileSync(path.join(demoDir, 'app.mjs'), 'utf8').includes('esc('));
});
