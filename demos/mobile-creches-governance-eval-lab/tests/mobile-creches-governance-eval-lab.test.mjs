import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MC_PALETTE,
  MC_GOVERNANCE_TIERS,
  SELF_EVAL_DOMAINS,
  GOVERNANCE_BENCHMARKS,
  contrastRatio,
  esc,
  wilsonInterval,
  diagnoseGovernanceBalance,
  evaluateConfidentialConsent,
  scrubGovernancePii,
  csvSafeCell,
  exportGovernanceDomainsToCsv,
  sanitizeExportPath,
  validateGovernanceDag,
} from '../engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = path.resolve(__dirname, '..');

test('1. Exact 4 Mobile Creches governance tiers, 6 self-eval domains & 5 Indian/International benchmarks', () => {
  assert.equal(MC_GOVERNANCE_TIERS.length, 4);
  assert.deepEqual(MC_GOVERNANCE_TIERS.map((t) => t.id), ['GB', 'GC', 'AC', 'EXEC']);
  assert.equal(SELF_EVAL_DOMAINS.length, 6);
  assert.equal(GOVERNANCE_BENCHMARKS.length, 5);
  assert.ok(GOVERNANCE_BENCHMARKS.some((b) => /Societies Registration Act/i.test(b.framework)));
  assert.ok(GOVERNANCE_BENCHMARKS.some((b) => /UK Charity Governance Code/i.test(b.framework)));
});

test('2. Exact 0.04045 sRGB WCAG 2.1 AAA palette verification (10/10 pairs >= 7.0:1)', () => {
  const pairs = [
    [MC_PALETTE.inkPrimary, MC_PALETTE.bgCanvas],
    [MC_PALETTE.inkPrimary, MC_PALETTE.bgCard],
    [MC_PALETTE.inkMuted, MC_PALETTE.bgCanvas],
    [MC_PALETTE.inkMuted, MC_PALETTE.bgCard],
    [MC_PALETTE.white, MC_PALETTE.accentCrimson],
    [MC_PALETTE.white, MC_PALETTE.accentForest],
    [MC_PALETTE.white, MC_PALETTE.accentOchre],
    [MC_PALETTE.white, MC_PALETTE.accentIndigo],
    [MC_PALETTE.accentCrimson, MC_PALETTE.bgTint],
    [MC_PALETTE.accentForest, MC_PALETTE.bgTint],
  ];
  for (const [fg, bg] of pairs) {
    const ratio = contrastRatio(fg, bg);
    assert.ok(ratio >= 7.0, `Expected WCAG AAA >= 7.0:1 for ${fg} on ${bg}, got ${ratio}`);
  }
});

test('3. Over- vs. Under-Governance diagnostic detects Over-Governed, Optimal & Under-Governed regimes', () => {
  const over = diagnoseGovernanceBalance({ committeeCount: 9, approvalLayers: 5, delegationClarity: 85, statutoryCompliance: 92, staggeredTransition: 80 });
  assert.equal(over.diagnosis, 'OVER_GOVERNED_FRICTION');
  assert.ok(over.balanceIndex > 15);

  const under = diagnoseGovernanceBalance({ committeeCount: 2, approvalLayers: 1, delegationClarity: 35, statutoryCompliance: 42, staggeredTransition: 20 });
  assert.equal(under.diagnosis, 'UNDER_GOVERNED_EXPOSURE');
  assert.ok(under.balanceIndex < -15);

  const opt = diagnoseGovernanceBalance({ committeeCount: 4, approvalLayers: 2, delegationClarity: 84, statutoryCompliance: 90, staggeredTransition: 80 });
  assert.equal(opt.diagnosis, 'BALANCED_OPTIMAL');
  assert.ok(Math.abs(opt.balanceIndex) <= 15);
});

test('4. Verbatim RFP Sec. 7.2 outputs all 5 mandatory strengthening verbs (DROP/SIMPLIFY/REDUCE/ADD/IMPROVE)', () => {
  const res = diagnoseGovernanceBalance();
  assert.deepEqual(res.actions.map((a) => a.verb), ['DROP', 'SIMPLIFY', 'REDUCE', 'ADD', 'IMPROVE']);
  assert.ok(res.actions.every((a) => a.recommendation.length > 20));
});

test('5. Wilson 95% CI computes bounded intervals and suppresses n < 5 under Board anonymity guard', () => {
  const valid = wilsonInterval(9, 12, 5);
  assert.equal(valid.suppressed, false);
  assert.equal(valid.pct, 75.0);
  assert.ok(valid.lo >= 0 && valid.lo < valid.pct && valid.hi > valid.pct && valid.hi <= 100);

  const supp = wilsonInterval(3, 4, 5);
  assert.equal(supp.suppressed, true);
  assert.match(supp.display, /Suppressed \(n=4 < 5/);
});

test('6. Confidential consent gate blocks unconsented participation, keeps attribution off by default & fails closed on withdrawal', () => {
  const blocked = evaluateConfidentialConsent({ informedConsent: true, anonymisedSynthesisConsent: false });
  assert.equal(blocked.allowSurveyOrInterview, false);
  assert.equal(blocked.status, 'BLOCKED_PENDING_CONSENT');

  const ok = evaluateConfidentialConsent({ informedConsent: true, anonymisedSynthesisConsent: true, namedQuoteConsent: false });
  assert.equal(ok.allowSurveyOrInterview, true);
  assert.equal(ok.allowNamedAttribution, false);

  const wd = evaluateConfidentialConsent({ informedConsent: true, anonymisedSynthesisConsent: true, namedQuoteConsent: true, withdrawn: true });
  assert.equal(wd.status, 'WITHDRAWN_FAIL_CLOSED');
  assert.equal(wd.allowSurveyOrInterview, false);
  assert.equal(wd.allowNamedAttribution, false);
});

test('7. India DPDP Act 2023 PII scrubber redacts Member IDs, PAN, Aadhaar, Indian mobiles & emails', () => {
  const sample = 'Member MC-GC-014 PAN ABCDE1234F Aadhaar 4512 8890 3312 phone +91 98100 12345 email board@demo.org';
  const res = scrubGovernancePii(sample);
  assert.equal(res.counts.memberIds, 1);
  assert.equal(res.counts.panIds, 1);
  assert.equal(res.counts.aadhaarIds, 1);
  assert.equal(res.counts.phones, 1);
  assert.equal(res.counts.emails, 1);
  assert.equal(res.totalRedactions, 5);
  assert.match(res.scrubbed, /\[REDACTED_MEMBER_ID\]/);
  assert.match(res.scrubbed, /\[REDACTED_PAN\]/);
  assert.match(res.scrubbed, /\[REDACTED_AADHAAR\]/);
});

test('8. HTML escaping neutralises XSS payloads cleanly', () => {
  const xss = '<img src=x onerror="alert(\'xss\')">&';
  const safe = esc(xss);
  assert.ok(!safe.includes('<') && !safe.includes('>'));
  assert.equal(safe, '&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt;&amp;');
});

test('9. OWASP CWE-1236 CSV neutralisation prefixes formula triggers including leading whitespace', () => {
  assert.equal(csvSafeCell('=HYPERLINK("http://evil")'), `"'=HYPERLINK(""http://evil"")"`);
  assert.equal(csvSafeCell('  +SUM(A1:A9)'), `'  +SUM(A1:A9)`);
  assert.equal(csvSafeCell('\t-2+3'), `'\t-2+3`);
  assert.equal(csvSafeCell('@cmd'), `'@cmd`);
  const csv = exportGovernanceDomainsToCsv();
  assert.match(csv, /Suppressed \(n=4 < 5/);
});

test('10. Path-traversal guard blocks ../, encoded %2e%2e, Windows paths, protocols & invalid extensions', () => {
  assert.equal(sanitizeExportPath('mc_gdc_eval_2027.csv').ok, true);
  for (const bad of ['../secret.csv', '..\\win.csv', '%2e%2e/x.csv', 'C:\\tmp\\a.csv', 'file:///etc/passwd', 'run.exe', '']) {
    assert.equal(sanitizeExportPath(bad).ok, false, `Expected block for ${bad}`);
  }
});

test('11. Bounded <=2,000-node Governance DAG validator blocks cycles, overflow & prototype pollution', () => {
  const good = validateGovernanceDag([{ from: 'D1', to: 'D2' }, { from: 'D2', to: 'D3' }, { from: 'D3', to: 'D4' }]);
  assert.equal(good.ok, true);
  assert.deepEqual(good.order, ['D1', 'D2', 'D3', 'D4']);

  assert.equal(validateGovernanceDag([{ from: 'A', to: 'B' }, { from: 'B', to: 'A' }]).ok, false);
  assert.equal(validateGovernanceDag([{ from: 'A', to: 'A' }]).ok, false);
  assert.equal(validateGovernanceDag([{ from: '__proto__', to: 'D4' }]).ok, false);
  assert.equal(validateGovernanceDag([{ from: 'constructor', to: 'D4' }]).ok, false);
  assert.equal(validateGovernanceDag([{ from: 'toString', to: 'valueOf' }]).ok, true);

  const big = Array.from({ length: 2000 }, (_, i) => ({ from: `N${i}`, to: `N${i + 1}` }));
  assert.equal(validateGovernanceDag(big, 2000).ok, false);
});

test('12. Tier Optimisation Score improves monotonically when role clarity & transition readiness increase', () => {
  const low = diagnoseGovernanceBalance({ committeeCount: 4, approvalLayers: 2, delegationClarity: 40, statutoryCompliance: 70, staggeredTransition: 30 });
  const high = diagnoseGovernanceBalance({ committeeCount: 4, approvalLayers: 2, delegationClarity: 90, statutoryCompliance: 90, staggeredTransition: 85 });
  assert.ok(high.optimizationScore > low.optimizationScore);
});

test('13. Zero external CDNs, zero UTF-8 BOMs, and zero local filesystem or personal email leaks', () => {
  const files = ['index.html', 'styles.css', 'engine.mjs', 'app.mjs'];
  for (const f of files) {
    const buf = fs.readFileSync(path.join(DEMO_DIR, f));
    assert.ok(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `BOM detected in ${f}`);
    const txt = buf.toString('utf8');
    assert.ok(!/https?:\/\/(?:cdn|fonts\.googleapis|unpkg|cdnjs|jsdelivr)/i.test(txt), `External CDN in ${f}`);
    assert.ok(!/C:\\Users\\|\/Users\/|nguyennhanqng123/i.test(txt), `Local path/email leak in ${f}`);
  }
});

test('14. HTML accessibility landmarks, skip link, 4 ARIA tabs and semantic form labels present', () => {
  const html = fs.readFileSync(path.join(DEMO_DIR, 'index.html'), 'utf8');
  assert.match(html, /class="skip-link"/);
  assert.match(html, /<main id="main"/);
  assert.equal((html.match(/role="tab"/g) || []).length, 4);
  assert.equal((html.match(/role="tabpanel"/g) || []).length, 4);
  assert.match(html, /<label for="slComms">/);
  assert.match(html, /<label for="pathInput">/);
  assert.match(html, /<label for="roleSelect">/);
});
