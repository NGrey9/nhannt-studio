import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  AAA_COLOR_PAIRS,
  COTTAGE_ROOMS,
  DELIVERY_DAG,
  MERCH_BUNDLES,
  MERCH_CHANNELS,
  NLHF_COMPLIANCE_ITEMS,
  PRESS_STAGES,
  SURVEY_COHORTS,
  TRUST_PROFILE,
  buildSafeAudienceCsv,
  esc,
  forecastMerchIncome,
  runAaaAudit,
  sanitizeCsvCell,
  scrubSupporterPii,
  validateDeliveryDag,
  validateVaultPath,
  wilsonCI,
} from '../engine.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = path.resolve(HERE, '..');
const DEMO_FILES = ['index.html', 'styles.css', 'engine.mjs', 'app.mjs'];

test('01. Verified Blake Cottage Trust profile, 5 cottage rooms & 5 replica press stages exist', () => {
  assert.equal(TRUST_PROFILE.charityNumber, '1160716');
  assert.equal(TRUST_PROFILE.nlhfGrantGbp, 242599);
  assert.equal(COTTAGE_ROOMS.length, 5);
  assert.equal(PRESS_STAGES.length, 5);
  assert.equal(NLHF_COMPLIANCE_ITEMS.length, 6);
  for (const r of COTTAGE_ROOMS) {
    assert.ok(r.archivePlates.length >= 2);
    assert.ok(r.lbcConstraint.length > 20);
  }
});

test('02. Merchandising forecaster separates merchandise revenue from UK HMRC Gift Aid (+25%)', () => {
  const res = forecastMerchIncome({
    channelId: 'stripe',
    bundleId: 'full',
    monthlyVisitors: 4000,
    conversionPct: 4.0,
    giftAidOptInPct: 25,
    avgDonationGbp: 8,
  });
  assert.equal(res.monthlyOrders, 160);
  assert.equal(res.grossMerchMonthly, 160 * 31);
  assert.equal(res.voluntaryDonors, 40);
  assert.equal(res.voluntaryDonationMonthly, 320);
  assert.equal(res.hmrcGiftAidUpliftMonthly, 80); // 25% of voluntary donation ONLY, never merchandise
  assert.ok(res.embedSnippet.includes('<iframe'));
  assert.ok(res.embedSnippet.includes('digital.blakecottage.org'));
});

test('03. All 3 hosted checkout stacks & 3 catalogue bundles compute positive net charity revenue', () => {
  for (const ch of Object.keys(MERCH_CHANNELS)) {
    for (const bun of Object.keys(MERCH_BUNDLES)) {
      const f = forecastMerchIncome({ channelId: ch, bundleId: bun, monthlyVisitors: 2500, conversionPct: 3.0 });
      assert.ok(f.netMerchMonthly > 0);
      assert.ok(f.bicentenary12MoNet === f.totalNetMonthly * 12);
    }
  }
});

test('04. Wilson 95% CI computes valid bounds and masks small cohorts (n < 5)', () => {
  const ok = wilsonCI(64, 78, 5);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.low > 0 && ok.low < ok.pct && ok.pct < ok.high && ok.high <= 100);

  const masked = wilsonCI(3, 4, 5);
  assert.equal(masked.suppressed, true);
  assert.equal(masked.pct, null);
  assert.ok(masked.label.includes('MASKED'));
});

test('05. OWASP CWE-1236 CRLF-safe CSV neutralises leading and post-newline formula payloads', () => {
  assert.equal(sanitizeCsvCell('=SUM(A1:A5)'), `"'=SUM(A1:A5)"`);
  assert.equal(sanitizeCsvCell('+CMD|calc'), `"'+CMD|calc"`);
  assert.equal(sanitizeCsvCell('-1+1'), `"'-1+1"`);
  assert.equal(sanitizeCsvCell('@evil'), `"'@evil"`);
  const multi = sanitizeCsvCell('safe line\r\n=CMD|calc!A0');
  assert.ok(multi.includes("\r\n'=CMD|calc!A0"));

  const csv = buildSafeAudienceCsv(SURVEY_COHORTS, 5);
  assert.ok(csv.includes("'=HYPERLINK"));
  assert.ok(csv.includes("'+SUM(A1:A5)"));
  assert.ok(csv.includes("\r\n'=CMD|calc!A0"));
  assert.ok(csv.includes('"SUPPRESSED"'));
});

test('06. UK GDPR supporter PII scrubber redacts emails, supporter IDs, UK postcodes, phones & card refs', () => {
  const raw = 'Volunteer BCT-202741 PO22 7EB jane@example.org +44 7700 900123 card 4532-1100-2200-3300';
  const clean = scrubSupporterPii(raw);
  assert.ok(!clean.includes('BCT-202741'));
  assert.ok(!clean.includes('PO22 7EB'));
  assert.ok(!clean.includes('jane@example.org'));
  assert.ok(!clean.includes('900123'));
  assert.ok(!clean.includes('4532-1100'));
  assert.ok(clean.includes('[REDACTED_SUPPORTER_ID]'));
  assert.ok(clean.includes('[REDACTED_UK_POSTCODE]'));
  assert.ok(clean.includes('[REDACTED_EMAIL]'));
  assert.ok(clean.includes('[REDACTED_UK_PHONE]'));
  assert.ok(clean.includes('[REDACTED_CARD_REF]'));
});

test('07. Asset vault path guard confines paths inside BlakeCottage-2027/ and blocks traversal attacks', () => {
  assert.equal(validateVaultPath('BlakeCottage-2027/role2-explorer/printing-room.svg').ok, true);
  assert.equal(validateVaultPath('BlakeCottage-2027/../secret.csv').ok, false);
  assert.equal(validateVaultPath('BlakeCottage-2027/%2e%2e/secret.csv').ok, false);
  assert.equal(validateVaultPath('BlakeCottage-2027/a\\b.svg').ok, false);
  assert.equal(validateVaultPath('C:/Windows/win.ini').ok, false);
  assert.equal(validateVaultPath('BlakeCottage-2027/file.svg%00.png').ok, false);
  assert.equal(validateVaultPath('OtherRoot/file.svg').ok, false);
});

test('08. Feb-May 2027 delivery DAG is acyclic with exact 48.0d / £21,600 combined & £11,400 single parity', () => {
  const res = validateDeliveryDag(DELIVERY_DAG);
  assert.equal(res.ok, true);
  assert.equal(res.nodeCount, 8);
  assert.equal(res.totalDays, 48.0);
  assert.equal(res.totalCombined, 21600);
  assert.equal(res.totalSingleR2, 11400);
  assert.equal(res.totalSingleR3, 11400);
});

test('09. Delivery DAG enforces <= 2,000 node ceiling (2,000 OK / 2,001 blocked), blocks cycles & prototype pollution', () => {
  const ok2000 = Array.from({ length: 2000 }, (_, i) => ({ id: `N${i}`, deps: i === 0 ? [] : [`N${i - 1}`], days: 0.01 }));
  assert.equal(validateDeliveryDag(ok2000).ok, true);

  const tooBig = Array.from({ length: 2001 }, (_, i) => ({ id: `N${i}`, deps: [], days: 0.01 }));
  assert.equal(validateDeliveryDag(tooBig).ok, false);

  const cycle = [
    { id: 'A', deps: ['B'], days: 1 },
    { id: 'B', deps: ['A'], days: 1 },
  ];
  assert.equal(validateDeliveryDag(cycle).ok, false);

  const proto = [{ id: '__proto__', deps: [], days: 1 }];
  assert.equal(validateDeliveryDag(proto).ok, false);

  const ctorDep = [{ id: 'A', deps: ['constructor'], days: 1 }];
  assert.equal(validateDeliveryDag(ctorDep).ok, false);
});

test('10. WCAG 2.1 AAA contrast audit passes 10/10 pairs >= 7.0:1 using exact 0.04045 sRGB threshold', () => {
  const audit = runAaaAudit(AAA_COLOR_PAIRS);
  assert.equal(audit.total, 10);
  assert.equal(audit.passed, 10);
  assert.equal(audit.allPass, true);
  assert.ok(audit.minRatio >= 7.0, `Expected minRatio >= 7.0, got ${audit.minRatio}`);
});

test('11. esc() neutralises all 5 HTML/XSS metacharacters', () => {
  assert.equal(esc(`<img src="x" onerror='alert(1)&'>`), '&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&amp;&#39;&gt;');
});

test('12. Zero external CDN dependencies across all demo files', () => {
  for (const f of DEMO_FILES) {
    const txt = fs.readFileSync(path.join(DEMO_DIR, f), 'utf8');
    assert.ok(!/cdn\.jsdelivr|unpkg\.com|cdnjs\.cloudflare|fonts\.googleapis|fonts\.gstatic/i.test(txt), `External CDN in ${f}`);
  }
});

test('13. Zero UTF-8 BOMs and zero local workspace path leaks across all demo files', () => {
  for (const f of DEMO_FILES) {
    const buf = fs.readFileSync(path.join(DEMO_DIR, f));
    assert.ok(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `BOM found in ${f}`);
    const txt = buf.toString('utf8');
    assert.ok(!/C:\\Users\\|C:\/Users\/|\.gemini|antigravity/i.test(txt), `Local path leak in ${f}`);
  }
});

test('14. HTML landmarks, skip-link, tabs & accessible labels exist in index.html', () => {
  const html = fs.readFileSync(path.join(DEMO_DIR, 'index.html'), 'utf8');
  assert.ok(html.includes('class="skip-link"'));
  assert.ok(html.includes('role="tablist"'));
  assert.ok(html.includes('id="main-content"'));
  assert.ok(html.includes('type="module" src="app.mjs"'));
});
