import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PALETTE_PAIRS,
  CONTRIBUTION_CLASSES,
  STEP1_SYNTHETIC_SAMPLE,
  STEP2_SYNTHETIC_INDICATORS,
  DEFAULT_IJM_WORKFLOW_DAG,
  MAX_DAG_NODES,
  contrastRatio,
  esc,
  evaluateStep1Coverage,
  evaluateEvidenceConfidence,
  evaluateAiToolApproval,
  wilsonScoreInterval,
  sanitizeCsvCell,
  buildIntegrationCsv,
  validateSafeFilename,
  scrubSurvivorPii,
  validateWorkflowDag,
  validateIjmBudget,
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

test('2. Step 1 purposive sample matches verbatim IJM ToR Sec. 4 mix (14 records: 7 ILED, 3 Legal, 4 Aftercare)', () => {
  const res = evaluateStep1Coverage(STEP1_SYNTHETIC_SAMPLE, 'ALL');
  assert.equal(res.totalSampled, 14);
  assert.deepEqual(res.byPillar, { ILED: 7, Legal: 3, Aftercare: 4 });
  assert.ok(res.sufficientCount >= 3);
  assert.ok(res.insufficientCount >= 1);
  assert.ok(res.prevalenceWarning.toLowerCase().includes('non-prevalence'));
});

test('3. Verbatim 6-category Step 2 contribution taxonomy complete', () => {
  assert.deepEqual(CONTRIBUTION_CLASSES, [
    'Supports',
    'Contextualizes',
    'Qualifies',
    'Challenges',
    'Provides a bounded qualitative alternative',
    'Insufficient',
  ]);
  assert.ok(STEP2_SYNTHETIC_INDICATORS.every((i) => CONTRIBUTION_CLASSES.includes(i.contribution)));
});

test('4. Evidence-confidence engine enforces human QA & insufficient fail-closed', () => {
  const high = evaluateEvidenceConfidence({
    substantiveTranscripts: 4,
    directKnowledgeShare: 0.75,
    hasDisconfirmingChecked: true,
    translationVerified: true,
    contribution: 'Contextualizes',
  });
  assert.equal(high.level, 'High');
  const insuff = evaluateEvidenceConfidence({
    substantiveTranscripts: 0,
    directKnowledgeShare: 0.0,
    hasDisconfirmingChecked: true,
    translationVerified: true,
    contribution: 'Insufficient',
  });
  assert.equal(insuff.level, 'Insufficient');
});

test('5. Fail-closed Enterprise-Only AI governance gate blocks all public LLMs', () => {
  assert.equal(evaluateAiToolApproval('Enterprise-Licensed Microsoft Copilot (IJM Tenant)').approved, true);
  assert.equal(evaluateAiToolApproval('NVivo (Local Encrypted)').approved, true);
  assert.equal(evaluateAiToolApproval('Pure Human Coding').approved, true);
  assert.equal(evaluateAiToolApproval('ChatGPT Public').approved, false);
  assert.equal(evaluateAiToolApproval('Public Gemini').approved, false);
  assert.equal(evaluateAiToolApproval('claude.ai free tier').approved, false);
  assert.equal(evaluateAiToolApproval('Unknown Random AI App').approved, false);
});

test('6. Wilson 95% CI & n < 5 survivor subgroup anonymity suppression guard', () => {
  const sup = wilsonScoreInterval(3, 4);
  assert.equal(sup.suppressed, true);
  assert.equal(sup.rate, null);
  const ok = wilsonScoreInterval(12, 20);
  assert.equal(ok.suppressed, false);
  assert.equal(ok.rate, 60.0);
  assert.ok(ok.low > 35 && ok.high < 82);
});

test('7. OWASP CWE-1236 CSV formula neutralization (incl. CRLF bypass guard)', () => {
  const payloads = ['=CMD|calc', '+1+1', '-2+3', '@SUM(A1)', ' \t=HYPERLINK("x")', '\t+evil', 'line1\r\n=bad'];
  for (const p of payloads) {
    const out = sanitizeCsvCell(p);
    assert.ok(out.startsWith('"\''), `Expected formula neutralisation for ${JSON.stringify(p)}, got ${out}`);
    assert.ok(!/[\r\n]/.test(out));
  }
  const csv = buildIntegrationCsv(STEP2_SYNTHETIC_INDICATORS);
  assert.equal(csv.split('\n').length, 6);
});

test('8. Strict export filename path-traversal guard', () => {
  assert.equal(validateSafeFilename('ijm_malaysia_qual_matrix.csv').ok, true);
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

test('9. Malaysia Survivor & Informant PII scrubber redacts all 5 classes', () => {
  const sample = 'Case SURV-2026-084 | MyKad 910412-10-5432 | Passport A4829104 | Phone +60-12-345-6789 | case@shelter.org.my';
  const r = scrubSurvivorPii(sample);
  assert.equal(r.redactedCount, 5);
  assert.ok(r.scrubbed.includes('[REDACTED_CASE_ID]'));
  assert.ok(r.scrubbed.includes('[REDACTED_MYKAD]'));
  assert.ok(r.scrubbed.includes('[REDACTED_PASSPORT]'));
  assert.ok(r.scrubbed.includes('[REDACTED_MY_PHONE]'));
  assert.ok(r.scrubbed.includes('[REDACTED_EMAIL]'));
});

test('10. Bounded <= 2,000-node 2-Step IJM Workflow DAG prototype-pollution & cycle guard', () => {
  const ok = validateWorkflowDag(DEFAULT_IJM_WORKFLOW_DAG.nodes, DEFAULT_IJM_WORKFLOW_DAG.edges);
  assert.equal(ok.valid, true);
  assert.equal(ok.order.length, 10);

  // Safe prototype names via Object.create(null)
  assert.equal(validateWorkflowDag(['toString', 'valueOf'], [{ from: 'toString', to: 'valueOf' }]).valid, true);

  // Forbidden keys blocked
  assert.equal(validateWorkflowDag(['__proto__', 'a'], []).valid, false);
  assert.equal(validateWorkflowDag(['constructor', 'a'], []).valid, false);
  assert.equal(validateWorkflowDag(['prototype', 'a'], []).valid, false);

  // Self-loop and cycle blocked
  assert.equal(validateWorkflowDag(['a'], [{ from: 'a', to: 'a' }]).valid, false);
  assert.equal(validateWorkflowDag(['a', 'b'], [{ from: 'a', to: 'b' }, { from: 'b', to: 'a' }]).valid, false);

  // Exact bound: 2,000 OK, 2,001 blocked
  const n2000 = Array.from({ length: MAX_DAG_NODES }, (_, i) => `N${i}`);
  assert.equal(validateWorkflowDag(n2000, []).valid, true);
  const n2001 = Array.from({ length: MAX_DAG_NODES + 1 }, (_, i) => `N${i}`);
  assert.equal(validateWorkflowDag(n2001, []).valid, false);
});

test('11. IJM Malaysia USD budget arithmetic & exact Sec. 7 30/50/20% milestone caps', () => {
  const b = validateIjmBudget();
  assert.equal(b.compliant, true);
  assert.equal(b.daysSum, 25);
  assert.equal(b.pctSum, 100);
  assert.equal(b.grandTotal, 14000);
});

test('12. Pillar filter isolates ILED, Legal, and Aftercare accurately', () => {
  assert.equal(evaluateStep1Coverage(STEP1_SYNTHETIC_SAMPLE, 'ILED').totalSampled, 7);
  assert.equal(evaluateStep1Coverage(STEP1_SYNTHETIC_SAMPLE, 'Legal').totalSampled, 3);
  assert.equal(evaluateStep1Coverage(STEP1_SYNTHETIC_SAMPLE, 'Aftercare').totalSampled, 4);
});

test('13. XSS esc() escapes HTML & attribute metacharacters', () => {
  assert.equal(esc('<img src="x" onerror=\'alert(1)\'>&'), '&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt;&amp;');
});

test('14. Source hygiene: zero BOMs, zero external CDNs, zero local path leaks', () => {
  for (const fn of ['index.html', 'styles.css', 'engine.mjs', 'app.mjs']) {
    const buf = fs.readFileSync(path.join(demoDir, fn));
    assert.equal(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, false, `BOM in ${fn}`);
    const txt = buf.toString('utf8');
    assert.equal(/https?:\/\/(?:cdn|fonts\.googleapis|unpkg|jsdelivr|cdnjs)/i.test(txt), false, `CDN in ${fn}`);
    assert.equal(/C:\\Users|\/Users\/|antigravity\\brain/i.test(txt), false, `Path leak in ${fn}`);
  }
});
