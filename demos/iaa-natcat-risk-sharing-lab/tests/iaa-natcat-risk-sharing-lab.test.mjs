import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PALETTE_PAIRS,
  CASE_STUDIES,
  OUT_OF_SCOPE_ITEMS,
  NON_DUPLICATION_MAP,
  DEFAULT_IAA_GOVERNANCE_DAG,
  MAX_DAG_NODES,
  contrastRatio,
  esc,
  evaluateRiskSharing,
  wilsonScoreInterval,
  checkScopeControl,
  sanitizeCsvCell,
  buildTriggerCsv,
  validateSafeFilename,
  scrubConfidentialPii,
  validateGovernanceDag,
  validateIaaBudget,
} from '../engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(__dirname, '..');

test('1. WCAG 2.1 AAA contrast >= 7.0:1 (exact 0.04045 sRGB) across all UI pairs', () => {
  assert.ok(PALETTE_PAIRS.length >= 10);
  for (const pair of PALETTE_PAIRS) {
    const ratio = contrastRatio(pair.fg, pair.bg);
    assert.ok(ratio >= 7.0, `${pair.name} (${pair.fg} on ${pair.bg}) ratio ${ratio} < 7.0`);
  }
});

test('2. Loss allocation waterfall exact reconciliation across all 3 case studies & stress extremes', () => {
  for (const caseId of Object.keys(CASE_STUDIES)) {
    for (const severityMult of [0.5, 1.0, 2.0]) {
      for (const uncertaintyUpliftPct of [-20, 15, 60]) {
        const r = evaluateRiskSharing({ caseId, severityMult, uncertaintyUpliftPct, deductiblePct: 10, poolCapScalePct: 75, reHaircutPct: 25 });
        assert.equal(r.reconciliation.balanced, true);
        assert.ok(r.reconciliation.diff < 0.01);
        for (const val of Object.values(r.layers)) {
          assert.ok(Number.isFinite(val) && val >= 0);
        }
      }
    }
  }
});

test('3. Climate uncertainty & reinsurance hardening monotonicity', () => {
  const base = evaluateRiskSharing({ caseId: 'mature_flood', severityMult: 1.0, uncertaintyUpliftPct: 0, reHaircutPct: 0 });
  const highUnc = evaluateRiskSharing({ caseId: 'mature_flood', severityMult: 1.0, uncertaintyUpliftPct: 40, reHaircutPct: 0 });
  const hardRe = evaluateRiskSharing({ caseId: 'mature_flood', severityMult: 1.2, uncertaintyUpliftPct: 20, reHaircutPct: 40 });
  assert.ok(highUnc.grossLoss > base.grossLoss);
  assert.ok(highUnc.metrics.totalSovereignExposure >= base.metrics.totalSovereignExposure);
  assert.ok(hardRe.breachCount >= base.breachCount);
});

test('4. All 7 verbatim RFP Sec. 3.1(4) governance triggers fire cleanly', () => {
  const calm = evaluateRiskSharing({ caseId: 'multiperil_nonflood', severityMult: 0.7, uncertaintyUpliftPct: 0, deductiblePct: 5, poolCapScalePct: 100, reHaircutPct: 0 });
  const stress = evaluateRiskSharing({ caseId: 'emerging_flood', severityMult: 1.8, uncertaintyUpliftPct: 50, deductiblePct: 20, poolCapScalePct: 40, reHaircutPct: 35 });
  assert.equal(calm.triggers.length, 7);
  assert.equal(stress.triggers.length, 7);
  assert.equal(calm.breachCount, 0);
  assert.ok(stress.breachCount >= 5);
  assert.equal(stress.overallStatus, 'RECALIBRATION REQUIRED');
});

test('5. Incomplete-data Wilson 95% CI & thin-sample n < 10 suppression guard', () => {
  const thin = wilsonScoreInterval(3, 7);
  assert.equal(thin.suppressed, true);
  assert.equal(thin.rate, null);
  const ok = wilsonScoreInterval(48, 120);
  assert.equal(ok.suppressed, false);
  assert.equal(ok.rate, 40.0);
  assert.ok(ok.low > 30 && ok.high < 50);
});

test('6. OWASP CWE-1236 CSV formula neutralization on trigger export', () => {
  const payloads = ['=CMD|calc', '+1+1', '-2+3', '@SUM(A1)', ' \t=HYPERLINK("x")', '\t+evil', 'line1\r\n=bad'];
  for (const p of payloads) {
    const out = sanitizeCsvCell(p);
    assert.ok(out.startsWith('"\''), `Expected formula neutralisation for ${JSON.stringify(p)}, got ${out}`);
    assert.ok(!/[\r\n]/.test(out));
  }
  const csv = buildTriggerCsv(evaluateRiskSharing({ caseId: 'mature_flood' }));
  assert.equal(csv.split('\n').length, 8);
});

test('7. Strict export filename path-traversal guard', () => {
  assert.equal(validateSafeFilename('iaa_natcat_triggers.csv').ok, true);
  const attacks = [
    '../secret.csv',
    '..\\win.csv',
    '%2e%2e/etc.csv',
    'a%2fb.csv',
    'a%5cb.csv',
    'C:\\temp\\x.csv',
    '/etc/passwd',
    'file://x.csv',
    'http://evil.com/x.csv',
    'javascript:alert(1)',
    'bad\x00.csv',
    'payload.exe',
    'a'.repeat(65) + '.csv',
  ];
  for (const bad of attacks) {
    assert.equal(validateSafeFilename(bad).ok, false, `Should reject ${bad}`);
  }
});

test('8. Bounded <= 2,000-node Actuarial Governance DAG prototype-pollution & cycle guard', () => {
  const ok = validateGovernanceDag(DEFAULT_IAA_GOVERNANCE_DAG.nodes, DEFAULT_IAA_GOVERNANCE_DAG.edges);
  assert.equal(ok.valid, true);
  assert.equal(ok.order.length, 10);

  // Safe object prototype property names via Object.create(null)
  assert.equal(validateGovernanceDag(['toString', 'valueOf'], [{ from: 'toString', to: 'valueOf' }]).valid, true);

  // Forbidden prototype pollution keys blocked
  assert.equal(validateGovernanceDag(['__proto__', 'a'], []).valid, false);
  assert.equal(validateGovernanceDag(['constructor', 'a'], []).valid, false);
  assert.equal(validateGovernanceDag(['prototype', 'a'], []).valid, false);

  // Self-loop and cycle blocked
  assert.equal(validateGovernanceDag(['a'], [{ from: 'a', to: 'a' }]).valid, false);
  assert.equal(validateGovernanceDag(['a', 'b'], [{ from: 'a', to: 'b' }, { from: 'b', to: 'a' }]).valid, false);

  // Exact boundary: 2,000 OK, 2,001 blocked
  const n2000 = Array.from({ length: MAX_DAG_NODES }, (_, i) => `N${i}`);
  assert.equal(validateGovernanceDag(n2000, []).valid, true);
  const n2001 = Array.from({ length: MAX_DAG_NODES + 1 }, (_, i) => `N${i}`);
  assert.equal(validateGovernanceDag(n2001, []).valid, false);
});

test('9. Confidential Policyholder PII scrubber across all 5 identifier classes', () => {
  const sample = 'Policy POL-991042 | NatID 412-558-901 | IBAN GB29NWBK60161331926819 | Tel +44-207-946-0912 | analyst@pool.org';
  const res = scrubConfidentialPii(sample);
  assert.equal(res.redactedCount, 5);
  assert.ok(res.scrubbed.includes('[REDACTED_POLICY_ID]'));
  assert.ok(res.scrubbed.includes('[REDACTED_NAT_ID]'));
  assert.ok(res.scrubbed.includes('[REDACTED_IBAN]'));
  assert.ok(res.scrubbed.includes('[REDACTED_PHONE]'));
  assert.ok(res.scrubbed.includes('[REDACTED_EMAIL]'));
});

test('10. Scope-Control Out-of-Scope enforcement matches all 9 RFP Sec. 3.2 boundaries', () => {
  assert.equal(OUT_OF_SCOPE_ITEMS.length, 9);
  const blocked = checkScopeControl('Build a hydrological model, rank vendor tools, and write VBA macro stochastic software');
  assert.equal(blocked.inScope, false);
  assert.ok(blocked.blockedExclusions.length >= 3);
  const allowed = checkScopeControl('Stress-test flood pool retention and sovereign backstop under +25% hazard uplift');
  assert.equal(allowed.inScope, true);
});

test('11. IAA Two-Fiscal-Year Budget Cap invariant (<= CAD 50,000/FY, <= CAD 100,000 total)', () => {
  const b = validateIaaBudget();
  assert.equal(b.compliant, true);
  assert.equal(b.coreHours, 560);
  assert.equal(b.fy2027, 48000);
  assert.equal(b.fy2028, 19200);
  assert.equal(b.fy2028Max, 24000);
  assert.equal(b.coreTotal, 67200);
  assert.equal(b.grandCeiling, 72000);
  assert.ok(b.fy2027 <= 50000 && b.fy2028Max <= 50000 && b.grandCeiling <= 100000);
});

test('12. Mandatory 3 case-study archetypes & 6-body non-duplication map present', () => {
  assert.deepEqual(Object.keys(CASE_STUDIES).sort(), ['emerging_flood', 'mature_flood', 'multiperil_nonflood']);
  assert.equal(NON_DUPLICATION_MAP.length, 6);
});

test('13. XSS esc() escapes all HTML/attribute metacharacters', () => {
  assert.equal(esc('<script>"&\'</script>'), '&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;');
});

test('14. Source hygiene: zero BOMs, zero external CDNs, zero local path leaks', () => {
  const files = ['index.html', 'styles.css', 'engine.mjs', 'app.mjs'];
  for (const fname of files) {
    const buf = fs.readFileSync(path.join(demoDir, fname));
    assert.equal(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, false, `BOM found in ${fname}`);
    const txt = buf.toString('utf8');
    assert.equal(/https?:\/\/(?:cdn|fonts\.googleapis|unpkg|jsdelivr|cdnjs)/i.test(txt), false, `External CDN found in ${fname}`);
    assert.equal(/C:\\Users|\/Users\/|antigravity\\brain/i.test(txt), false, `Local path leak found in ${fname}`);
  }
});
