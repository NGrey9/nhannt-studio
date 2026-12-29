import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  ESO_PALETTE,
  ESO_STRANDS,
  ESO_INDICATORS,
  COMMISSIONING_PRIORITIES,
  OXFORDSHIRE_SITES,
  contrastRatio,
  esc,
  wilsonInterval,
  modelMidwifeWorkloadAndValue,
  scoreReplicationSite,
  evaluateConsentRecord,
  scrubSpecialCategoryPii,
  escapeCsvCell,
  exportIndicatorsToCsv,
  sanitizeExportPath,
  validateTheoryOfChangeDag,
} from '../engine.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = dirname(HERE);

test('1. Exact 7 ESO delivery strands and 24 verbatim 4-level ITT indicators present', () => {
  assert.equal(ESO_STRANDS.length, 7);
  assert.equal(ESO_INDICATORS.length, 24);
  const byLevel = { A: 0, B: 0, C: 0, D: 0 };
  for (const ind of ESO_INDICATORS) byLevel[ind.level]++;
  assert.deepEqual(byLevel, { A: 6, B: 7, C: 5, D: 6 });
});

test('2. All 7 public sector commissioning priorities & 4 Oxfordshire localities modelled', () => {
  assert.equal(COMMISSIONING_PRIORITIES.length, 7);
  assert.equal(OXFORDSHIRE_SITES.length, 4);
  const scored = OXFORDSHIRE_SITES.map(scoreReplicationSite);
  assert.equal(scored[0].id, 'ox4');
  assert.ok(scored[0].readinessPct >= 88);
  assert.ok(scored[0].costPerFamily > 0);
});

test('3. Exact 0.04045 sRGB WCAG 2.1 AAA palette verification (7/7 pairs >= 7.0:1)', () => {
  const pairs = [
    ['inkPrimary on bgCanvas', ESO_PALETTE.inkPrimary, ESO_PALETTE.bgCanvas],
    ['inkMuted on bgCanvas', ESO_PALETTE.inkMuted, ESO_PALETTE.bgCanvas],
    ['accentForest on bgCanvas', ESO_PALETTE.accentForest, ESO_PALETTE.bgCanvas],
    ['accentNhs on bgCanvas', ESO_PALETTE.accentNhs, ESO_PALETTE.bgCanvas],
    ['accentClay on bgCanvas', ESO_PALETTE.accentClay, ESO_PALETTE.bgCanvas],
    ['white on accentForest', '#FFFFFF', ESO_PALETTE.accentForest],
    ['white on accentNhs', '#FFFFFF', ESO_PALETTE.accentNhs],
  ];
  for (const [label, fg, bg] of pairs) {
    const cr = contrastRatio(fg, bg);
    assert.ok(cr >= 7.0, `${label} contrast ${cr} < 7.0 AAA`);
  }
});

test('4. Wilson 95% CI computes bounded intervals and suppresses n < 10 under UK GDPR Art. 9', () => {
  const ok = wilsonInterval(76, 92);
  assert.equal(ok.valid, true);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.low < ok.rate && ok.rate < ok.high);
  assert.equal(ok.rate, 82.6);

  const small = wilsonInterval(7, 8);
  assert.equal(small.valid, true);
  assert.equal(small.suppressed, true);
  assert.equal(small.rate, null);
  assert.match(small.display, /Suppressed/);
});

test('5. Midwife workload & commissioning model separates Tier 1 non-cashable vs Tier 2 and applies optimism bias', () => {
  const base = modelMidwifeWorkloadAndValue({ familiesPerYear: 120, socialMinsDivertedPerFamily: 150, avoidedDnaPerFamily: 1.4, optimismBiasPct: 25 });
  const zeroBias = modelMidwifeWorkloadAndValue({ familiesPerYear: 120, socialMinsDivertedPerFamily: 150, avoidedDnaPerFamily: 1.4, optimismBiasPct: 0 });
  assert.equal(base.grossMidwifeHours, 300);
  assert.equal(base.conservativeMidwifeHours, 225);
  assert.ok(base.tier1NonCashableGbp < zeroBias.tier1NonCashableGbp);
  assert.match(base.tier1Label, /Non-cashable/i);
  assert.equal(base.tier3Unmonetised.length, 3);
});

test('6. Three-layer consent fails closed on withdrawal while preserving unconditional ESO service access', () => {
  const active = evaluateConsentRecord({ serviceSupport: true, pseudonymisedMel: true, livedExperienceStory: true, withdrawn: false, preferredLanguage: 'Tetum' });
  assert.equal(active.allowServiceDelivery, true);
  assert.equal(active.allowMelAggregation, true);
  assert.equal(active.allowStoryPublication, true);

  const withdrawn = evaluateConsentRecord({ serviceSupport: true, pseudonymisedMel: true, livedExperienceStory: true, withdrawn: true, preferredLanguage: 'Tetum' });
  assert.equal(withdrawn.allowServiceDelivery, true);
  assert.equal(withdrawn.allowMelAggregation, false);
  assert.equal(withdrawn.allowStoryPublication, false);
  assert.equal(withdrawn.status, 'WITHDRAWN_FAIL_CLOSED');
});

test('7. Story publication cannot activate without pseudonymised MEL consent layer', () => {
  const res = evaluateConsentRecord({ serviceSupport: true, pseudonymisedMel: false, livedExperienceStory: true, withdrawn: false });
  assert.equal(res.allowMelAggregation, false);
  assert.equal(res.allowStoryPublication, false);
});

test('8. UK GDPR Art. 9 PII scrubber redacts NHS numbers, UK postcodes, mobiles, emails, BRP & refuge terms', () => {
  const sample = 'Patient OX4 3JZ NHS 485 777 3456 tel 07700 900123 email jane@test.org BRP-XY998877 safe house refuge';
  const res = scrubSpecialCategoryPii(sample);
  assert.equal(res.counts.nhsNumbers, 1);
  assert.equal(res.counts.ukPostcodes, 1);
  assert.equal(res.counts.ukPhones, 1);
  assert.equal(res.counts.emails, 1);
  assert.equal(res.counts.immigrationRefs, 1);
  assert.equal(res.counts.safeHouseTerms, 2);
  assert.doesNotMatch(res.scrubbed, /485 777 3456|OX4 3JZ|07700|jane@test\.org|XY998877|refuge/i);
});

test('9. HTML escaping prevents XSS payloads across dynamic strings', () => {
  const xss = `<img src=x onerror="alert('xss')">&`;
  assert.equal(esc(xss), '&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt;&amp;');
});

test('10. OWASP CWE-1236 CSV neutralisation prefixes formula triggers including leading whitespace', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(escapeCsvCell(' +SUM(A1:A2)'), `' +SUM(A1:A2)`);
  assert.equal(escapeCsvCell('-1+1'), `'-1+1`);
  assert.equal(escapeCsvCell('@HYPERLINK("http://evil")'), `"'@HYPERLINK(""http://evil"")"`);
  const csv = exportIndicatorsToCsv(ESO_INDICATORS);
  assert.equal(csv.split('\n').length, 25);
});

test('11. Path-traversal guard blocks ../, encoded %2e%2e, backslashes, protocols and bad extensions', () => {
  assert.equal(sanitizeExportPath('eso_q2_mel_summary.csv').ok, true);
  assert.equal(sanitizeExportPath('../secrets.csv').ok, false);
  assert.equal(sanitizeExportPath('%2e%2e%2fpasswd.csv').ok, false);
  assert.equal(sanitizeExportPath('C:\\Windows\\win.ini').ok, false);
  assert.equal(sanitizeExportPath('file:///etc/passwd').ok, false);
  assert.equal(sanitizeExportPath('report.exe').ok, false);
});

test('12. Bounded <=2,000-node Theory-of-Change DAG validator blocks cycles, overflow & prototype pollution', () => {
  const good = validateTheoryOfChangeDag([
    { from: 'S1_Antenatal', to: 'A1_RightsKnowledge' },
    { from: 'A1_RightsKnowledge', to: 'D2_MaternityEngagement' },
  ]);
  assert.equal(good.ok, true);
  assert.deepEqual(good.order, ['S1_Antenatal', 'A1_RightsKnowledge', 'D2_MaternityEngagement']);

  const cyclic = validateTheoryOfChangeDag([
    { from: 'A', to: 'B' },
    { from: 'B', to: 'A' },
  ]);
  assert.equal(cyclic.ok, false);
  assert.match(cyclic.reason, /Cycle/);

  const proto = validateTheoryOfChangeDag([{ from: '__proto__', to: 'A' }]);
  assert.equal(proto.ok, false);
  assert.match(proto.reason, /Prototype-pollution/);

  const hugeEdges = [];
  for (let i = 0; i < 2005; i++) hugeEdges.push({ from: `N${i}`, to: `N${i + 1}` });
  const over = validateTheoryOfChangeDag(hugeEdges, 2000);
  assert.equal(over.ok, false);
  assert.match(over.reason, /Node budget/);
});

test('13. Zero external CDNs, zero BOMs, and zero local filesystem leaks across all demo source files', () => {
  for (const rel of ['index.html', 'styles.css', 'engine.mjs', 'app.mjs']) {
    const buf = readFileSync(join(DEMO_DIR, rel));
    assert.ok(!(buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF), `${rel} has UTF-8 BOM`);
    const txt = buf.toString('utf8');
    assert.doesNotMatch(txt, /https?:\/\/(?:cdn|fonts\.googleapis|unpkg|cdnjs|jsdelivr)/i, `${rel} references external CDN`);
    assert.doesNotMatch(txt, /C:\\Users\\|\/Users\/|nguyennhanqng123/i, `${rel} leaks local path or personal email`);
  }
});

test('14. HTML accessibility landmarks, skip link, ARIA tabs and semantic form labels present', () => {
  const html = readFileSync(join(DEMO_DIR, 'index.html'), 'utf8');
  assert.match(html, /<a href="#main" class="skip-link">/);
  assert.match(html, /role="tablist"/);
  assert.equal((html.match(/role="tab"/g) || []).length, 4);
  assert.equal((html.match(/role="tabpanel"/g) || []).length, 4);
  assert.match(html, /<main id="main"/);
});
