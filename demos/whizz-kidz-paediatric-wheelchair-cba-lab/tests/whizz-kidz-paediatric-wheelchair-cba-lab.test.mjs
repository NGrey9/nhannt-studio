import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  WK_PALETTE,
  MOBILITY_MATTERS_BASELINE,
  WK_CLINICS,
  THREE_NATION_MODELS,
  OUTCOME_DOMAINS,
  PBE_CBA_CHANNELS,
  contrastRatio,
  esc,
  wilsonInterval,
  stressTestWheelchairCba,
  planParticipantBudget,
  evaluateSafeguardingConsent,
  scrubPaediatricPii,
  escapeCsvCell,
  exportOutcomesToCsv,
  sanitizeExportPath,
  validateEthicsDag,
} from '../engine.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = dirname(HERE);

test('1. Exact 16 Whizz Kidz clinic locations across England (14), Scotland (1) & Wales (1), 4 Mobility Matters metrics & 6 PBE channels', () => {
  assert.equal(WK_CLINICS.length, 16);
  assert.equal(THREE_NATION_MODELS.length, 3);
  assert.equal(MOBILITY_MATTERS_BASELINE.length, 4);
  assert.equal(PBE_CBA_CHANNELS.length, 6);
  const byNation = { England: 0, Scotland: 0, Wales: 0 };
  for (const c of WK_CLINICS) byNation[c.nation]++;
  assert.deepEqual(byNation, { England: 14, Scotland: 1, Wales: 1 });
});

test('2. Pro Bono Economics £300 -> £1,300 baseline reproduces exact £54.0:£1 anchor & applies HM Treasury stress tests cleanly', () => {
  const raw = stressTestWheelchairCba({ baselineChairCostGbp: 300, enhancedChairCostGbp: 1300, optimismBiasPct: 0, attributionPct: 100, discountRatePct: 3.5 });
  assert.equal(raw.incrementalCostGbp, 1000);
  assert.equal(raw.rawTotalGbp, 54000);
  assert.equal(raw.rawBcr, 54.0);
  assert.equal(raw.stressedTotalBcr, 54.0);

  const stressed = stressTestWheelchairCba({ baselineChairCostGbp: 300, enhancedChairCostGbp: 1300, optimismBiasPct: 25, attributionPct: 80, discountRatePct: 3.5 });
  assert.equal(stressed.tier1FiscalGbp + stressed.tier2CarerGbp + stressed.tier3WiderGbp, stressed.stressedTotalGbp);
  assert.ok(stressed.stressedFiscalBcr < stressed.stressedTotalBcr);
  assert.ok(stressed.stressedTotalBcr < raw.rawBcr);
});

test('3. Exact 0.04045 sRGB WCAG 2.1 AAA palette verification (10/10 pairs >= 7.0:1)', () => {
  const pairs = [
    ['inkPrimary on bgCanvas', WK_PALETTE.inkPrimary, WK_PALETTE.bgCanvas],
    ['inkMuted on bgCanvas', WK_PALETTE.inkMuted, WK_PALETTE.bgCanvas],
    ['accentTeal on bgCanvas', WK_PALETTE.accentTeal, WK_PALETTE.bgCanvas],
    ['accentNhs on bgCanvas', WK_PALETTE.accentNhs, WK_PALETTE.bgCanvas],
    ['accentAmber on bgCanvas', WK_PALETTE.accentAmber, WK_PALETTE.bgCanvas],
    ['accentCoral on bgCanvas', WK_PALETTE.accentCoral, WK_PALETTE.bgCanvas],
    ['white on accentTeal', '#FFFFFF', WK_PALETTE.accentTeal],
    ['white on accentNhs', '#FFFFFF', WK_PALETTE.accentNhs],
    ['white on accentAmber', '#FFFFFF', WK_PALETTE.accentAmber],
    ['white on accentCoral', '#FFFFFF', WK_PALETTE.accentCoral],
  ];
  for (const [label, fg, bg] of pairs) {
    const cr = contrastRatio(fg, bg);
    assert.ok(cr >= 7.0, `${label} contrast ${cr} < 7.0 AAA`);
  }
});

test('4. Wilson 95% CI computes bounded intervals and suppresses n < 10 under UK GDPR Art. 9', () => {
  const ok = wilsonInterval(138, 160);
  assert.equal(ok.valid, true);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.low < ok.rate && ok.rate < ok.high);
  assert.equal(ok.rate, 86.3);

  const small = wilsonInterval(7, 8);
  assert.equal(small.valid, true);
  assert.equal(small.suppressed, true);
  assert.equal(small.rate, null);
  assert.match(small.display, /Suppressed/);
});

test('5. Participant vouchers & accessibility budget planner accurately checks £4,800 ring-fenced cap', () => {
  const base = planParticipantBudget({ youthBoardSessions: 12, cypInterviews: 30, parentFocusParticipants: 24, voucherUnitGbp: 30, bslCaptionHours: 24, easyReadPrintGbp: 420, ringFencedCapGbp: 4800 });
  assert.equal(base.totalParticipants, 66);
  assert.equal(base.vouchersGbp, 1980);
  assert.equal(base.accessGbp, 1980);
  assert.equal(base.totalGbp, 3960);
  assert.equal(base.withinCap, true);

  const over = planParticipantBudget({ youthBoardSessions: 20, cypInterviews: 80, parentFocusParticipants: 60, voucherUnitGbp: 40, bslCaptionHours: 40, ringFencedCapGbp: 4800 });
  assert.equal(over.withinCap, false);
});

test('6. Safeguarding dual consent blocks under-16 participation without BOTH parent consent & youth assent, and fails closed on withdrawal', () => {
  const missingAssent = evaluateSafeguardingConsent({ ageGroup: 'UNDER_16', parentGuardianConsent: true, youthAssent: false, quotePublicationConsent: true });
  assert.equal(missingAssent.allowClinicalSupport, true);
  assert.equal(missingAssent.allowResearchParticipation, false);
  assert.equal(missingAssent.allowQuotePublication, false);

  const both = evaluateSafeguardingConsent({ ageGroup: 'UNDER_16', parentGuardianConsent: true, youthAssent: true, quotePublicationConsent: true });
  assert.equal(both.allowResearchParticipation, true);
  assert.equal(both.allowQuotePublication, true);

  const withdrawn = evaluateSafeguardingConsent({ ageGroup: 'AGE_16_25', youthAssent: true, quotePublicationConsent: true, withdrawn: true });
  assert.equal(withdrawn.allowClinicalSupport, true);
  assert.equal(withdrawn.allowResearchParticipation, false);
  assert.equal(withdrawn.allowQuotePublication, false);
  assert.equal(withdrawn.status, 'WITHDRAWN_FAIL_CLOSED');
});

test('7. UK GDPR Art. 9 paediatric PII scrubber redacts NHS numbers, postcodes, mobiles, emails & EHCP/clinic IDs', () => {
  const sample = 'SE1 9EQ NHS 485 777 3456 EHCP-992841 tel 07700 900123 email family@test.org.uk';
  const res = scrubPaediatricPii(sample);
  assert.equal(res.counts.ukPostcodes, 1);
  assert.equal(res.counts.nhsNumbers, 1);
  assert.equal(res.counts.ehcpOrClinicRefs, 1);
  assert.equal(res.counts.ukPhones, 1);
  assert.equal(res.counts.emails, 1);
  assert.doesNotMatch(res.scrubbed, /485 777 3456|SE1 9EQ|EHCP-992841|07700|family@test/i);
});

test('8. HTML escaping neutralises XSS payloads cleanly', () => {
  const xss = `<img src=x onerror="alert('xss')">&`;
  assert.equal(esc(xss), '&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt;&amp;');
});

test('9. OWASP CWE-1236 CSV neutralisation prefixes formula triggers including leading whitespace', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(escapeCsvCell(' +SUM(A1:A2)'), `' +SUM(A1:A2)`);
  assert.equal(escapeCsvCell('-1+1'), `'-1+1`);
  assert.equal(escapeCsvCell('@HYPERLINK("http://evil")'), `"'@HYPERLINK(""http://evil"")"`);
  const csv = exportOutcomesToCsv(OUTCOME_DOMAINS);
  assert.equal(csv.split('\n').length, OUTCOME_DOMAINS.length + 1);
  assert.match(csv, /Suppressed/);
});

test('10. Path-traversal guard blocks ../, encoded %2e%2e, Windows paths, protocols & invalid extensions', () => {
  assert.equal(sanitizeExportPath('whizz_kidz_cba_whom_2027.csv').ok, true);
  assert.equal(sanitizeExportPath('../secrets.csv').ok, false);
  assert.equal(sanitizeExportPath('%2e%2e%2fpasswd.csv').ok, false);
  assert.equal(sanitizeExportPath('C:\\Windows\\win.ini').ok, false);
  assert.equal(sanitizeExportPath('file:///etc/passwd').ok, false);
  assert.equal(sanitizeExportPath('script.exe').ok, false);
});

test('11. Bounded <=2,000-node Clinical Governance DAG validator blocks cycles, overflow & prototype pollution', () => {
  const good = validateEthicsDag([
    { from: 'HRA_Boundary', to: 'Clinical_Governance' },
    { from: 'Clinical_Governance', to: 'Fieldwork' },
  ]);
  assert.equal(good.ok, true);
  assert.deepEqual(good.order, ['HRA_Boundary', 'Clinical_Governance', 'Fieldwork']);

  const cyc = validateEthicsDag([{ from: 'A', to: 'B' }, { from: 'B', to: 'A' }]);
  assert.equal(cyc.ok, false);
  assert.match(cyc.reason, /Cycle/);

  const proto = validateEthicsDag([{ from: '__proto__', to: 'Report' }]);
  assert.equal(proto.ok, false);
  assert.match(proto.reason, /Prototype-pollution/);

  const huge = [];
  for (let i = 0; i < 2005; i++) huge.push({ from: `N${i}`, to: `N${i + 1}` });
  const over = validateEthicsDag(huge, 2000);
  assert.equal(over.ok, false);
  assert.match(over.reason, /Node budget/);
});

test('12. Discount rate sensitivity monotonically lowers distant Tier 3 lifetime PV as rate rises', () => {
  const lowDr = stressTestWheelchairCba({ discountRatePct: 1.5 });
  const highDr = stressTestWheelchairCba({ discountRatePct: 4.5 });
  assert.ok(lowDr.tier3WiderGbp > highDr.tier3WiderGbp);
  assert.ok(lowDr.stressedTotalBcr > highDr.stressedTotalBcr);
});

test('13. Zero external CDNs, zero UTF-8 BOMs, and zero local filesystem or personal email leaks', () => {
  for (const rel of ['index.html', 'styles.css', 'engine.mjs', 'app.mjs']) {
    const buf = readFileSync(join(DEMO_DIR, rel));
    assert.ok(!(buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF), `${rel} has UTF-8 BOM`);
    const txt = buf.toString('utf8');
    assert.doesNotMatch(txt, /https?:\/\/(?:cdn|fonts\.googleapis|unpkg|cdnjs|jsdelivr)/i, `${rel} references external CDN`);
    assert.doesNotMatch(txt, /C:\\Users\\|\/Users\/|nguyennhanqng123/i, `${rel} leaks local path or personal email`);
  }
});

test('14. HTML accessibility landmarks, skip link, 4 ARIA tabs and semantic form labels present', () => {
  const html = readFileSync(join(DEMO_DIR, 'index.html'), 'utf8');
  assert.match(html, /<a href="#main" class="skip-link">/);
  assert.match(html, /role="tablist"/);
  assert.equal((html.match(/role="tab"/g) || []).length, 4);
  assert.equal((html.match(/role="tabpanel"/g) || []).length, 4);
  assert.match(html, /<main id="main"/);
});
