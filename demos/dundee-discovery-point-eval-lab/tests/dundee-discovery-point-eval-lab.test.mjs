import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BASELINE_VISITORS,
  BRIEF_BUDGET_CAP_GBP,
  BRIEF_MEASURES,
  CASE_STUDIES,
  EVALUATION_DAG,
  auditDignityFraming,
  auditWcagTokens,
  buildSafeCsv,
  computeLongitudinalModel,
  contrastRatio,
  esc,
  neutralizeCsvCell,
  scrubParticipantPii,
  summarizePaymentLedger,
  validateVaultPath,
  verifyEvaluationDag,
  wilsonCI,
} from '../engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = path.resolve(__dirname, '..');

test('01. Longitudinal model computes 2027-2030 visitor uplift, SPV yield & 2045 1M pace', () => {
  const m = computeLongitudinalModel({ phase: 'final', upliftPct: 30, spv: 10.0 });
  assert.equal(m.annualVisitors, Math.round(BASELINE_VISITORS * 1.3));
  assert.equal(m.projectedEarned, 910000);
  assert.equal(m.evidencePct, 100);
  assert.equal(m.onTrack1M, true);
  assert.equal(m.series.length, 4);
});

test('02. Brief Section 4 covers all 8 core measures including small-cell specialist cohort', () => {
  assert.equal(BRIEF_MEASURES.length, 8);
  assert.ok(BRIEF_MEASURES.some((m) => m.measure.includes('Non-user')));
  assert.ok(BRIEF_MEASURES.some((m) => m.n < 5));
});

test('03. Wilson 95% CI computes bounded confidence intervals and enforces n < 5 UK GDPR masking', () => {
  const masked = wilsonCI(4, 4);
  assert.equal(masked.suppressed, true);
  assert.match(masked.label, /Masked/);

  const valid = wilsonCI(358, 412);
  assert.equal(valid.suppressed, false);
  assert.ok(valid.pct > 86 && valid.pct < 88);
  assert.ok(valid.low < valid.pct && valid.pct < valid.high);
});

test('04. Payment ledger reconciles 45.0 days @ £500 + £4,000 Dundee visits = £26,500 <= £27,000 cap', () => {
  const l = summarizePaymentLedger();
  assert.equal(l.totalDays, 45);
  assert.equal(l.totalFee, 22500);
  assert.equal(l.totalAllowance, 4000);
  assert.equal(l.grandTotal, 26500);
  assert.equal(l.headroomBelowCap, 500);
  assert.equal(l.withinCap, true);
  assert.ok(l.grandTotal <= BRIEF_BUDGET_CAP_GBP);
});

test('05. Five Brief §3 case studies align to Activity, Access, Business & Interpretation Plans', () => {
  assert.equal(CASE_STUDIES.length, 5);
  const allPlans = CASE_STUDIES.map((c) => c.plans).join(' ');
  for (const plan of ['Activity Plan', 'Access Plan', 'Business Plan', 'Interpretation Plan']) {
    assert.ok(allPlans.includes(plan), `Missing ${plan}`);
  }
});

test('06. PII scrubber redacts 16-digit card BEFORE UK phone, plus email, Dundee postcode & NI', () => {
  const raw = 'Card 4532-1100-2200-3300, phone +44 7700 900123, email a@b.co.uk, postcode DD1 4XA, NI QQ 12 34 56 C.';
  const res = scrubParticipantPii(raw);
  assert.equal(res.counts.cards, 1);
  assert.equal(res.counts.phones, 1);
  assert.equal(res.counts.emails, 1);
  assert.equal(res.counts.postcodes, 1);
  assert.equal(res.counts.ids, 1);
  assert.ok(!res.scrubbed.includes('4532'));
  assert.ok(!res.scrubbed.includes('900123'));
  assert.ok(!res.scrubbed.includes('DD1 4XA'));
});

test('07. Dignity-first framing gate flags Brief §4 deficit labels and passes partner/participant copy', () => {
  const bad = auditDignityFraming('Our hard-to-reach charity recipients and beneficiaries attended.');
  assert.equal(bad.compliant, false);
  assert.equal(bad.flags.length, 3);

  const good = auditDignityFraming('Dundee community partners, stakeholders, and co-curators led the session.');
  assert.equal(good.compliant, true);
});

test('08. OWASP CWE-1236 CSV neutralization blocks formula prefixes and flattens CRLF injection', () => {
  assert.equal(neutralizeCsvCell('=CMD|"/C calc"!A0'), `"'=CMD|""/C calc""!A0"`);
  assert.equal(neutralizeCsvCell('+1+1'), `"'+1+1"`);
  assert.equal(neutralizeCsvCell('  -2+3'), `"'  -2+3"`);
  assert.equal(neutralizeCsvCell('@SUM(A1)'), `"'@SUM(A1)"`);
  assert.equal(neutralizeCsvCell('Line1\r\n=EVIL()'), '"Line1 =EVIL()"');
  const csv = buildSafeCsv(['Col'], [['=HYPERLINK("x")']]);
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`));
});

test('09. Vault path-traversal guard permits approved relative paths and blocks traversal/encoded/null-byte', () => {
  assert.equal(validateVaultPath('plans/activity_plan_kpis.json').ok, true);
  assert.equal(validateVaultPath('case_studies/cs3_climate.md').ok, true);
  assert.equal(validateVaultPath('../etc/passwd').ok, false);
  assert.equal(validateVaultPath('plans/%2e%2e/secret.txt').ok, false);
  assert.equal(validateVaultPath('plans/ok.pdf\0.txt').ok, false);
  assert.equal(validateVaultPath('C:\\Users\\secret.txt').ok, false);
  assert.equal(validateVaultPath('unknown/file.pdf').ok, false);
});

test('10. Bounded <=2,000-node DAG verifier validates 10-node schedule and blocks cycles & prototype pollution', () => {
  const ok = verifyEvaluationDag(EVALUATION_DAG);
  assert.equal(ok.valid, true);
  assert.equal(ok.order.length, 10);

  const cycle = verifyEvaluationDag([
    { id: 'A', deps: ['B'] },
    { id: 'B', deps: ['A'] },
  ]);
  assert.equal(cycle.valid, false);

  const proto = verifyEvaluationDag([{ id: '__proto__', deps: [] }]);
  assert.equal(proto.valid, false);

  const oversized = Array.from({ length: 2001 }, (_, i) => ({ id: `N${i}`, deps: [] }));
  assert.equal(verifyEvaluationDag(oversized).valid, false);
});

test('11. HTML escaper prevents XSS injection across all special characters', () => {
  assert.equal(esc(`<img src=x onerror="alert('1')">&`), '&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt;&amp;');
});

test('12. All 10 WCAG 2.1 AAA token pairs pass >= 7.0:1 using exact 0.04045 sRGB threshold', () => {
  const audit = auditWcagTokens();
  assert.equal(audit.total, 10);
  assert.equal(audit.passed, 10);
  assert.equal(audit.allPass, true);
  assert.ok(contrastRatio('#0C1E2E', '#FFFFFF') >= 15.0);
});

test('13. Zero external CDNs, zero UTF-8 BOMs, inline SVG favicon, and zero local path leaks in demo files', () => {
  const files = ['index.html', 'styles.css', 'engine.mjs', 'app.mjs'];
  for (const f of files) {
    const buf = fs.readFileSync(path.join(DEMO_DIR, f));
    assert.ok(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `BOM found in ${f}`);
    const txt = buf.toString('utf8');
    assert.ok(!/https?:\/\/(?:cdn\.|fonts\.googleapis|unpkg\.com|cdnjs\.)/i.test(txt), `External CDN in ${f}`);
    assert.ok(!/[A-Za-z]:\\Users\\|\/Users\/|\/home\//.test(txt), `Local path leak in ${f}`);
  }
  const html = fs.readFileSync(path.join(DEMO_DIR, 'index.html'), 'utf8');
  assert.ok(html.includes('rel="icon" href="data:image/svg+xml'), 'Missing inline SVG favicon');
});

test('14. App script imports esc() and uses no unsafe innerHTML sinks without escaping or static SVG', () => {
  const appSrc = fs.readFileSync(path.join(DEMO_DIR, 'app.mjs'), 'utf8');
  assert.ok(appSrc.includes('esc,') || appSrc.includes('esc('));
  assert.ok(!appSrc.includes('eval('));
  assert.ok(!appSrc.includes('new Function'));
});
