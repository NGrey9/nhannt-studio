import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  AAA_COLOR_PAIRS,
  CALLOFF_ASSIGNMENTS,
  CDP_STRATEGIC_GOALS,
  COHORT_EVIDENCE,
  PORTFOLIO_EXAMPLES,
  TOR_FIT_ROWS,
  VIZ_SCENARIOS,
  buildSafeFlourishCsv,
  esc,
  evaluateVisualSpec,
  runAaaAudit,
  sanitizeCsvCell,
  scrubBeneficiaryPii,
  validateCalloffDag,
  validateVaultPath,
  wilsonCI,
} from '../engine.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = path.resolve(HERE, '..');
const DEMO_FILES = ['index.html', 'styles.css', 'engine.mjs', 'app.mjs'];

test('01. All 3 verbatim CDP 2025-2030 strategic goals & 4 disaster-finance scenarios exist', () => {
  assert.equal(CDP_STRATEGIC_GOALS.length, 3);
  assert.equal(VIZ_SCENARIOS.length, 4);
  for (const sc of VIZ_SCENARIOS) {
    assert.equal(sc.metrics.length, 6);
    assert.equal(sc.critiques.length, 4);
    assert.ok(sc.draftWarning.includes('FLAWED DRAFT'));
  }
});

test('02. Portfolio showcase (3 examples), 6 verbatim ToR rows & 6 call-off slots exist', () => {
  assert.equal(PORTFOLIO_EXAMPLES.length, 3);
  assert.equal(TOR_FIT_ROWS.length, 6);
  assert.equal(CALLOFF_ASSIGNMENTS.length, 6);
});

test('03. Visual spec evaluator blocks hue-only encoding and flags social series clutter', () => {
  const blocked = evaluateVisualSpec({ channel: 'flourish', instrument: 'all', seriesCount: 4, minN: 5, showCi: true, cvdSafe: false });
  assert.equal(blocked.status, 'warn');
  assert.ok(blocked.a11yGrade.includes('FAIL'));

  const crowded = evaluateVisualSpec({ channel: 'social', instrument: 'insurance', seriesCount: 6, minN: 5, showCi: true, cvdSafe: true });
  assert.equal(crowded.status, 'info');

  const clean = evaluateVisualSpec({ channel: 'flourish', instrument: 'all', seriesCount: 4, minN: 5, showCi: true, cvdSafe: true });
  assert.equal(clean.status, 'ok');
  assert.ok(clean.integrityScore >= 90);
});

test('04. Wilson 95% CI computes valid bounds and masks small cohorts (n < 5)', () => {
  const ok = wilsonCI(15, 18, 5);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.low > 0 && ok.low < ok.pct && ok.pct < ok.high && ok.high <= 100);

  const masked = wilsonCI(3, 4, 5);
  assert.equal(masked.suppressed, true);
  assert.equal(masked.pct, null);
  assert.ok(masked.label.includes('MASKED'));
});

test('05. OWASP CWE-1236 CRLF-safe CSV neutralises leading and post-newline formulas', () => {
  assert.equal(sanitizeCsvCell('=SUM(A1:A5)'), `"'=SUM(A1:A5)"`);
  assert.equal(sanitizeCsvCell('+CMD|calc'), `"'+CMD|calc"`);
  assert.equal(sanitizeCsvCell('-1+1'), `"'-1+1"`);
  assert.equal(sanitizeCsvCell('@evil'), `"'@evil"`);
  const multi = sanitizeCsvCell('safe line\r\n=CMD|calc!A0');
  assert.ok(multi.includes("\r\n'=CMD|calc!A0"));

  const csv = buildSafeFlourishCsv(COHORT_EVIDENCE, 5);
  assert.ok(csv.includes("'=HYPERLINK"));
  assert.ok(csv.includes("'+SUM(A1:A5)"));
  assert.ok(csv.includes("\r\n'=CMD|calc!A0"));
  assert.ok(csv.includes('"SUPPRESSED"'));
});

test('06. Pre-publication PII scrubber redacts household IDs, GPS, emails, UK postcodes & phones', () => {
  const raw = 'Household HH-2027-88412 at 15.8801, 108.3380; jane.doe@example.org EC3M 1DT +44 20 7946 0192';
  const clean = scrubBeneficiaryPii(raw);
  assert.ok(!clean.includes('HH-2027-88412'));
  assert.ok(!clean.includes('15.8801'));
  assert.ok(!clean.includes('jane.doe@example.org'));
  assert.ok(!clean.includes('EC3M 1DT'));
  assert.ok(!clean.includes('7946'));
  assert.ok(clean.includes('[REDACTED_HOUSEHOLD_ID]'));
  assert.ok(clean.includes('[REDACTED_GPS]'));
  assert.ok(clean.includes('[REDACTED_EMAIL]'));
  assert.ok(clean.includes('[REDACTED_UK_POSTCODE]'));
  assert.ok(clean.includes('[REDACTED_PHONE]'));
});

test('07. Publication Vault path guard confines paths and blocks traversal/encoded/drive attacks', () => {
  assert.equal(validateVaultPath('CDP-DataViz-2027/paf-2027/chart.csv').ok, true);
  assert.equal(validateVaultPath('CDP-DataViz-2027/../secret.csv').ok, false);
  assert.equal(validateVaultPath('CDP-DataViz-2027/%2e%2e/secret.csv').ok, false);
  assert.equal(validateVaultPath('CDP-DataViz-2027/a\\b.csv').ok, false);
  assert.equal(validateVaultPath('C:/Windows/win.ini').ok, false);
  assert.equal(validateVaultPath('CDP-DataViz-2027/file.csv%00.png').ok, false);
  assert.equal(validateVaultPath('OtherRoot/file.csv').ok, false);
});

test('08. 12-month call-off assignment DAG is acyclic and sums to exact 20.0 days', () => {
  const res = validateCalloffDag(CALLOFF_ASSIGNMENTS);
  assert.equal(res.ok, true);
  assert.equal(res.nodeCount, 6);
  assert.equal(res.totalDays, 20.0);
});

test('09. Call-off DAG enforces <= 2,000 node bound (2,000 OK / 2,001 blocked), blocks cycles & prototype pollution', () => {
  const ok2000 = Array.from({ length: 2000 }, (_, i) => ({ id: `N${i}`, deps: i === 0 ? [] : [`N${i - 1}`], days: 0.01 }));
  assert.equal(validateCalloffDag(ok2000).ok, true);

  const over2001 = [...ok2000, { id: 'N2000', deps: ['N1999'], days: 0.01 }];
  assert.equal(validateCalloffDag(over2001).ok, false);

  const cyc = [
    { id: 'A', deps: ['B'], days: 1 },
    { id: 'B', deps: ['A'], days: 1 },
  ];
  assert.equal(validateCalloffDag(cyc).ok, false);

  const proto = [{ id: '__proto__', deps: [], days: 1 }];
  assert.equal(validateCalloffDag(proto).ok, false);
});

test('10. HTML esc() helper escapes all XSS metacharacters cleanly', () => {
  assert.equal(esc(`<img src="x" onerror='alert(1)&'>`), '&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&amp;&#39;&gt;');
});

test('11. WCAG 2.1 AAA contrast audit passes 10/10 pairs >= 7.0:1 using exact 0.04045 sRGB', () => {
  const audit = runAaaAudit(AAA_COLOR_PAIRS);
  assert.equal(audit.total, 10);
  assert.equal(audit.passCount, 10);
  assert.equal(audit.allPass, true);
  for (const r of audit.results) {
    assert.ok(r.ratio >= 7.0, `${r.pair} failed AAA: ${r.ratio}`);
  }
});

test('12. Zero external CDN links across all demo assets', () => {
  for (const f of DEMO_FILES) {
    const txt = fs.readFileSync(path.join(DEMO_DIR, f), 'utf8');
    assert.ok(!/https?:\/\/(cdn\.|unpkg\.|cdnjs\.|fonts\.googleapis|fonts\.gstatic|jsdelivr)/i.test(txt), `External CDN found in ${f}`);
  }
});

test('13. Zero UTF-8 BOMs and zero local path leaks across demo files', () => {
  for (const f of DEMO_FILES) {
    const raw = fs.readFileSync(path.join(DEMO_DIR, f));
    assert.ok(!(raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf), `UTF-8 BOM found in ${f}`);
    const txt = raw.toString('utf8');
    assert.ok(!/[A-Za-z]:\\Users\\|\/Users\/|\/home\//i.test(txt), `Local path leak found in ${f}`);
  }
});

test('14. Inline SVG favicon present and app.mjs enforces esc() on dynamic HTML', () => {
  const html = fs.readFileSync(path.join(DEMO_DIR, 'index.html'), 'utf8');
  assert.ok(html.includes('data:image/svg+xml'), 'Inline SVG favicon missing');
  const app = fs.readFileSync(path.join(DEMO_DIR, 'app.mjs'), 'utf8');
  assert.ok((app.match(/esc\(/g) || []).length >= 25, 'Insufficient esc() usage in app.mjs');
});
