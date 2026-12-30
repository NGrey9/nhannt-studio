import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  MAX_DAG_NODES,
  POLICY_CASES,
  EC_FFPA_MILESTONES,
  contrastRatio,
  auditPaletteAAA,
  computeQcaMetrics,
  evaluateProcessTracing,
  computePolicyFeedbackCost,
  wilsonScoreInterval,
  evaluateFairtradeAiGate,
  scrubFairtradePii,
  sanitizeCsvCell,
  buildSafeCsv,
  isSafeArchivePath,
  validateWorkflowDag
} from '../engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(__dirname, '..');

test('1. WCAG 2.1 AAA exact sRGB (0.04045) passes >= 7.0:1 across all 10 Fairtrade tokens', () => {
  const audit = auditPaletteAAA();
  assert.equal(audit.rows.length, 10);
  assert.equal(audit.allPassAAA, true);
  assert.ok(audit.minRatio >= 7.0, `Expected >= 7.0, got ${audit.minRatio}`);
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('2. Verbatim ToR anchor cases (7) plus illustrative national expansion slots (3) total 10 cases', () => {
  assert.equal(POLICY_CASES.length, 10);
  const verbatimCount = POLICY_CASES.filter((c) => c.sourceTag.includes('ToR Verbatim')).length;
  assert.equal(verbatimCount, 7);
  const levels = new Set(POLICY_CASES.map((c) => c.level));
  assert.deepEqual([...levels].sort(), ['EU', 'NFO', 'PN']);
});

test('3. QCA consistency and coverage compute deterministically for producerVoice * coalition', () => {
  const res = computeQcaMetrics(POLICY_CASES, ['producerVoice', 'coalition']);
  assert.equal(res.caseCount, 10);
  assert.equal(res.totalPositive, 8);
  assert.equal(res.matchCount, 7);
  assert.equal(res.matchAndPositive, 7);
  assert.equal(res.consistency, 1);
  assert.equal(res.rawCoverage, 0.875);
  assert.equal(res.sufficient, true);
});

test('4. QCA detects non-sufficient pathway when EUDR constrained case is included', () => {
  const res = computeQcaMetrics(POLICY_CASES, ['producerVoice', 'technicalBrief']);
  assert.equal(res.matchCount, 7);
  assert.equal(res.matchAndPositive, 6);
  assert.ok(res.consistency > 0.85 && res.consistency < 0.87);
  const lowRes = computeQcaMetrics(POLICY_CASES, ['technicalBrief']);
  assert.equal(lowRes.matchCount, 9);
  assert.equal(lowRes.matchAndPositive, 7);
  assert.equal(lowRes.sufficient, false);
});

test('5. Bayesian Process Tracing updates correctly across Doubly Decisive, Smoking Gun, Hoop & Straw tests', () => {
  const ddPass = evaluateProcessTracing(0.5, 'Doubly Decisive', true);
  assert.ok(ddPass.posterior > 0.90);
  const hoopFail = evaluateProcessTracing(0.5, 'Hoop', false);
  assert.ok(hoopFail.posterior < 0.15);
  const sgPass = evaluateProcessTracing(0.5, 'Smoking Gun', true);
  assert.ok(sgPass.posterior > 0.80);
  const straw = evaluateProcessTracing(0.5, 'Straw-in-the-Wind', true);
  assert.ok(straw.posterior > 0.50 && straw.posterior < 0.65);
});

test('6. Policy Feedback regulatory compliance-cost model balances Gross = Buffer + Residual', () => {
  const spo = computePolicyFeedbackCost('eudr', 'SPO', 30, 10);
  assert.equal(spo.grossPerCoop, spo.bufferedPerCoop + spo.netResidualPerCoop);
  assert.equal(spo.totalGrossEur, spo.totalBufferedEur + spo.totalNetResidualEur);
  assert.equal(spo.effectiveBufferPct, 48);
  const hlo = computePolicyFeedbackCost('eudr', 'HLO', 30, 0);
  assert.ok(hlo.grossPerCoop < spo.grossPerCoop);
});

test('7. Wilson 95% CI suppresses small KII cohorts (n < 5) and bounds disclosable proportions', () => {
  const sup = wilsonScoreInterval(3, 4, 5);
  assert.equal(sup.suppressed, true);
  assert.equal(sup.p, null);
  const ok = wilsonScoreInterval(14, 18, 5);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.low > 50 && ok.high < 95 && ok.low < ok.p && ok.p < ok.high);
});

test('8. Fairtrade ToR p.9 Consent-Gated AI policy fails closed on missing disclosure or consent', () => {
  const ok = evaluateFairtradeAiGate({
    proposalDisclosed: true,
    priorFairtradeConsent: true,
    usesPublicTrainingLlm: false,
    rawKiiPiiUploaded: false,
    humanAuditCompleted: true
  });
  assert.equal(ok.allowed, true);
  const blocked = evaluateFairtradeAiGate({
    proposalDisclosed: false,
    priorFairtradeConsent: false,
    usesPublicTrainingLlm: true,
    rawKiiPiiUploaded: true,
    humanAuditCompleted: false
  });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.violations.length, 5);
});

test('9. Producer & KII PII scrubber redacts FLO-ID, email, phone, farm GPS coordinates & IBAN', () => {
  const sample = 'Leader FLO-ID 41928 (FT-COOP-0412) email a.b@coop.org tel +265 999 412 880 plot 14.63491, -90.50688 DE89370400440532013000';
  const res = scrubFairtradePii(sample);
  assert.equal(res.counts.floId, 2);
  assert.equal(res.counts.email, 1);
  assert.equal(res.counts.phone, 1);
  assert.equal(res.counts.gps, 1);
  assert.equal(res.counts.ibanOrId, 1);
  assert.equal(res.totalRedactions, 6);
  assert.ok(!res.scrubbed.includes('41928'));
  assert.ok(!res.scrubbed.includes('14.63491'));
});

test('10. OWASP CWE-1236 CSV neutralizer blocks leading triggers and multi-line CRLF formula injection', () => {
  assert.equal(sanitizeCsvCell('=HYPERLINK("http://evil")'), `"'=HYPERLINK(""http://evil"")"` );
  assert.equal(sanitizeCsvCell('+1+1'), `'+1+1`);
  assert.equal(sanitizeCsvCell('-2+3'), `'-2+3`);
  assert.equal(sanitizeCsvCell('@SUM(A1)'), `'@SUM(A1)`);
  assert.equal(sanitizeCsvCell('line1\r\n=CMD|calc'), `'line1 =CMD|calc`);
  const csv = buildSafeCsv(['Col1', 'Col2'], [['safe', '=1+1']]);
  assert.ok(csv.includes("'=1+1"));
});

test('11. Strict archive path-traversal guard rejects .., URL-encoded traversal, Windows/POSIX roots & NUL', () => {
  assert.equal(isSafeArchivePath('cases/eu/csddd_brief_2024.pdf'), true);
  assert.equal(isSafeArchivePath('../secrets.txt'), false);
  assert.equal(isSafeArchivePath('cases/%2e%2e/etc/passwd'), false);
  assert.equal(isSafeArchivePath('/etc/passwd'), false);
  assert.equal(isSafeArchivePath('C:/Windows/win.ini'), false);
  assert.equal(isSafeArchivePath('cases\\bad.pdf'), false);
  assert.equal(isSafeArchivePath('cases/a\x00.pdf'), false);
});

test('12. EC FFPA milestone DAG validates cleanly and blocks cycles & prototype-pollution keys', () => {
  const ok = validateWorkflowDag(EC_FFPA_MILESTONES);
  assert.equal(ok.valid, true);
  assert.equal(ok.order.length, 10);
  assert.equal(ok.order[0], 'M0_CONTRACT');
  assert.equal(ok.order[9], 'M9_CLOSE');

  const cyc = validateWorkflowDag([
    { id: 'A', deps: ['B'] },
    { id: 'B', deps: ['A'] }
  ]);
  assert.equal(cyc.valid, false);

  const proto = validateWorkflowDag([{ id: '__proto__', deps: [] }]);
  assert.equal(proto.valid, false);
});

test('13. Bounded DAG accepts exact 2,000-node chain and blocks 2,001-node DoS payload', () => {
  const exact = Array.from({ length: MAX_DAG_NODES }, (_, i) => ({
    id: `N${i}`,
    deps: i === 0 ? [] : [`N${i - 1}`]
  }));
  const resOk = validateWorkflowDag(exact);
  assert.equal(resOk.valid, true);
  assert.equal(resOk.nodeCount, 2000);

  const over = [...exact, { id: 'N2000', deps: ['N1999'] }];
  const resBlock = validateWorkflowDag(over);
  assert.equal(resBlock.valid, false);
  assert.ok(resBlock.error.includes('2000'));
});

test('14. Static hygiene: zero external CDNs, zero UTF-8 BOMs, zero local path leaks & inline SVG favicon', () => {
  const files = ['index.html', 'styles.css', 'engine.mjs', 'app.mjs'];
  for (const f of files) {
    const buf = fs.readFileSync(path.join(demoDir, f));
    assert.ok(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `BOM found in ${f}`);
    const txt = buf.toString('utf8');
    assert.ok(!/https?:\/\/(?:cdn|unpkg|jsdelivr|fonts\.googleapis|cdnjs)/i.test(txt), `External CDN in ${f}`);
    assert.ok(!/C:\\Users\\|\/Users\//i.test(txt), `Local path leak in ${f}`);
  }
  const html = fs.readFileSync(path.join(demoDir, 'index.html'), 'utf8');
  assert.ok(html.includes('rel="icon" href="data:image/svg+xml,'), 'Missing inline SVG favicon');
});
