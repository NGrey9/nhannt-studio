import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  MAX_DAG_NODES,
  ECOSYSTEM_ENTITIES,
  FRAUD_TYPOLOGIES,
  RT4D_TEMPLATE_SECTIONS,
  RT4D_DESIGN_MILESTONES,
  contrastRatio,
  auditPaletteAAA,
  computeEcosystemSummary,
  evaluateFraudScenario,
  evaluateDesignCompleteness,
  wilsonScoreInterval,
  scrubLaoPaymentPii,
  sanitizeCsvCell,
  buildSafeCsv,
  isSafeEgnytePath,
  validateWorkflowDag
} from '../engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(__dirname, '..');

test('1. WCAG 2.1 AAA exact sRGB (0.04045) passes >= 7.0:1 across all 10 RT4D/BOL tokens', () => {
  const audit = auditPaletteAAA();
  assert.equal(audit.rows.length, 10);
  assert.equal(audit.allPassAAA, true);
  assert.ok(audit.minRatio >= 7.0, `Expected >= 7.0, got ${audit.minRatio}`);
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('2. Ecosystem readiness model covers BOL, LAPNet, 4 named banks (BCEL/JDB/LDB/ACLEDA), peers & PBOs', () => {
  assert.equal(ECOSYSTEM_ENTITIES.length, 10);
  const names = ECOSYSTEM_ENTITIES.map((e) => e.shortLabel).join(' ');
  for (const bank of ['BCEL', 'JDB', 'LDB', 'ACLEDA', 'LAPNet', 'BOL']) {
    assert.ok(names.includes(bank), `Missing verbatim beneficiary ${bank}`);
  }
});

test('3. Ecosystem summary computes exact weighted readiness and threshold gap counts', () => {
  const s75 = computeEcosystemSummary(ECOSYSTEM_ENTITIES, 75);
  assert.equal(s75.count, 10);
  assert.equal(s75.readyCount + s75.gapCount, 10);
  assert.ok(s75.meanScore > 65 && s75.meanScore < 85);
  const s90 = computeEcosystemSummary(ECOSYSTEM_ENTITIES, 90);
  assert.ok(s90.readyCount <= s75.readyCount);
});

test('4. AI Fraud Typology simulator monotonically reduces residual risk with AI coverage and consumer controls', () => {
  assert.equal(FRAUD_TYPOLOGIES.length, 6);
  const noMit = evaluateFraudScenario('quishing', 0, false);
  const withAi = evaluateFraudScenario('quishing', 80, false);
  const withBoth = evaluateFraudScenario('quishing', 80, true);
  assert.ok(withAi.residualRisk < noMit.residualRisk);
  assert.ok(withBoth.residualRisk < withAi.residualRisk);
  assert.equal(withBoth.slaTier.startsWith('P1'), true);
});

test('5. RT4D 11-section Project Design template checker validates all 11 mandatory ToR p.6 sections', () => {
  assert.equal(RT4D_TEMPLATE_SECTIONS.length, 11);
  const allIds = RT4D_TEMPLATE_SECTIONS.map((s) => s.id);
  const full = evaluateDesignCompleteness(allIds);
  assert.equal(full.dfatReady, true);
  assert.equal(full.pct, 100);
  const partial = evaluateDesignCompleteness(allIds.slice(0, 9));
  assert.equal(partial.dfatReady, false);
  assert.equal(partial.missing.length, 2);
});

test('6. Wilson 95% CI suppresses small bank sub-cohorts (n < 5) and computes disclosable 95% intervals', () => {
  const sup = wilsonScoreInterval(3, 4, 5);
  assert.equal(sup.suppressed, true);
  assert.equal(sup.p, null);
  const ok = wilsonScoreInterval(11, 14, 5);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.low > 50 && ok.high < 96 && ok.low < ok.p && ok.p < ok.high);
});

test('7. Lao PDR Payment & Consumer PII scrubber redacts accounts, +856 20 phones, emails, QR terminals & IDs', () => {
  const sample = 'BCEL-0102948512 via LAOQR-TERM-88412 tel +856 20 5541 8820 mail a@b.la ID LAO-NID-44819203';
  const res = scrubLaoPaymentPii(sample);
  assert.equal(res.counts.account, 1);
  assert.equal(res.counts.qrTerminal, 1);
  assert.equal(res.counts.laoPhone, 1);
  assert.equal(res.counts.email, 1);
  assert.equal(res.counts.natId, 1);
  assert.equal(res.totalRedactions, 5);
  assert.ok(!res.scrubbed.includes('0102948512'));
  assert.ok(!res.scrubbed.includes('5541'));
});

test('8. OWASP CWE-1236 CSV neutralizer blocks leading triggers and multi-line CRLF formula injection', () => {
  assert.equal(sanitizeCsvCell('=HYPERLINK("http://evil")'), `"'=HYPERLINK(""http://evil"")"`);
  assert.equal(sanitizeCsvCell('+1+1'), `'+1+1`);
  assert.equal(sanitizeCsvCell('-2+3'), `'-2+3`);
  assert.equal(sanitizeCsvCell('@CMD'), `'@CMD`);
  assert.equal(sanitizeCsvCell('P1\r\n=INJECT'), `'P1 =INJECT`);
  const csv = buildSafeCsv(['A', 'B'], [['ok', '=SUM(A1)']]);
  assert.ok(csv.includes("'=SUM(A1)"));
});

test('9. RT4D Egnyte path-traversal guard rejects .., URL-encoded traversal, roots, backslashes & NUL', () => {
  assert.equal(isSafeEgnytePath('risp/bol-payment-design/v2_draft.docx'), true);
  assert.equal(isSafeEgnytePath('../secret.docx'), false);
  assert.equal(isSafeEgnytePath('risp/%2e%2e/secret.docx'), false);
  assert.equal(isSafeEgnytePath('/etc/passwd'), false);
  assert.equal(isSafeEgnytePath('C:/Windows/win.ini'), false);
  assert.equal(isSafeEgnytePath('risp\\bad.docx'), false);
  assert.equal(isSafeEgnytePath('risp/a\x00.docx'), false);
});

test('10. 8-Week RT4D/BOL/DFAT Milestone DAG validates Tasks 1.1 to 4.5 in strict topological order', () => {
  const res = validateWorkflowDag(RT4D_DESIGN_MILESTONES);
  assert.equal(res.valid, true);
  assert.equal(res.order.length, 10);
  assert.equal(res.order[0], 'T1_1_INCEPTION');
  assert.equal(res.order[9], 'T4_5_APPROVAL');
});

test('11. Workflow DAG blocks cycles, self-loops and missing dependencies', () => {
  assert.equal(validateWorkflowDag([{ id: 'A', deps: ['A'] }]).valid, false);
  assert.equal(validateWorkflowDag([{ id: 'A', deps: ['B'] }, { id: 'B', deps: ['A'] }]).valid, false);
  assert.equal(validateWorkflowDag([{ id: 'A', deps: ['MISSING'] }]).valid, false);
});

test('12. Workflow DAG blocks prototype-pollution keys and handles Object.prototype names safely', () => {
  assert.equal(validateWorkflowDag([{ id: '__proto__', deps: [] }]).valid, false);
  assert.equal(validateWorkflowDag([{ id: 'constructor', deps: [] }]).valid, false);
  assert.equal(validateWorkflowDag([{ id: 'prototype', deps: [] }]).valid, false);
  const safeBuiltins = validateWorkflowDag([{ id: 'toString', deps: [] }, { id: 'valueOf', deps: ['toString'] }]);
  assert.equal(safeBuiltins.valid, true);
});

test('13. Bounded DAG accepts exact 2,000-node chain and rejects 2,001-node DoS payload', () => {
  const exact = Array.from({ length: MAX_DAG_NODES }, (_, i) => ({
    id: `N${i}`,
    deps: i === 0 ? [] : [`N${i - 1}`]
  }));
  assert.equal(validateWorkflowDag(exact).valid, true);
  assert.equal(validateWorkflowDag([...exact, { id: 'N2000', deps: ['N1999'] }]).valid, false);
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
