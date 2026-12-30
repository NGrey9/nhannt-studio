import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  AAA_COLOR_PAIRS,
  BRIEF_CRITERIA,
  DELIVERY_DAG,
  PARTNER_TEMPLATES,
  PILOT_COHORTS,
  RISK_REGISTER,
  SCENARIO_PRESETS,
  SRS_PROFILE,
  buildSafeCentralDbCsv,
  esc,
  modelThreeYearPlan,
  runAaaAudit,
  sanitizeCsvCell,
  scrubCongregationPii,
  validateDeliveryDag,
  validateVaultPath,
  wilsonCI,
} from '../engine.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = path.resolve(HERE, '..');
const DEMO_FILES = ['index.html', 'styles.css', 'engine.mjs', 'app.mjs'];

test('01. Verified FJH/SRS profile, 3 scenario presets, 4 partner templates, 6 risks & 6 criteria exist', () => {
  assert.equal(SRS_PROFILE.fjhCharityNo, '1162111');
  assert.equal(SRS_PROFILE.srsCharityNo, '1136453');
  assert.equal(SRS_PROFILE.fixedFeeGbp, 10000);
  assert.equal(Object.keys(SCENARIO_PRESETS).length, 3);
  assert.equal(Object.keys(PARTNER_TEMPLATES).length, 4);
  assert.equal(RISK_REGISTER.length, 6);
  assert.equal(BRIEF_CRITERIA.length, 6);
});

test('02. 3-Year I&E modeller computes phased Y1-Y3 totals and flags volunteer/worship strain', () => {
  const ok = modelThreeYearPlan(SCENARIO_PRESETS.balanced);
  assert.equal(ok.years.length, 3);
  assert.equal(ok.worshipProtected, true);
  assert.ok(ok.years[2].totalIncome > ok.years[0].totalIncome);

  const strained = modelThreeYearPlan({ eventsPerMonth: 10, toursPerMonth: 20, partnerAgreements: 5, volunteerHoursPerWeek: 6, maintenanceReserveGbp: 18000 });
  assert.equal(strained.worshipProtected, false);
  assert.ok(strained.worshipStatus.includes('STRAINED'));
});

test('03. Every risk register entry reduces risk score after mitigation (residual < inherent)', () => {
  for (const r of RISK_REGISTER) {
    assert.ok(r.residualL * r.residualI < r.likelihood * r.impact, `Risk ${r.id} not reduced`);
  }
});

test('04. Wilson 95% CI computes valid bounds and masks small cohorts (n < 5)', () => {
  const ok = wilsonCI(24, 28, 5);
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

  const csv = buildSafeCentralDbCsv(PILOT_COHORTS, 5);
  assert.ok(csv.includes("'=HYPERLINK"));
  assert.ok(csv.includes("'+SUM(A1:A5)"));
  assert.ok(csv.includes("\r\n'=CMD|calc!A0"));
  assert.ok(csv.includes('"SUPPRESSED"'));
});

test('06. UK GDPR congregation PII scrubber redacts emails, member IDs, UK postcodes, phones & card refs', () => {
  const raw = 'Member SRS-202719 E1 7HW volunteer@example.org +44 20 7946 0192 card 4532-1100-2200-3300';
  const clean = scrubCongregationPii(raw);
  assert.ok(!clean.includes('SRS-202719'));
  assert.ok(!clean.includes('E1 7HW'));
  assert.ok(!clean.includes('volunteer@example.org'));
  assert.ok(!clean.includes('7946'));
  assert.ok(!clean.includes('4532-1100'));
  assert.ok(clean.includes('[REDACTED_MEMBER_ID]'));
  assert.ok(clean.includes('[REDACTED_UK_POSTCODE]'));
  assert.ok(clean.includes('[REDACTED_EMAIL]'));
  assert.ok(clean.includes('[REDACTED_UK_PHONE]'));
  assert.ok(clean.includes('[REDACTED_CARD_REF]'));
});

test('07. Project vault path guard confines paths inside SandysRow-NLHF-P1/ and blocks traversal attacks', () => {
  assert.equal(validateVaultPath('SandysRow-NLHF-P1/business-plan/3yr-ie-model.csv').ok, true);
  assert.equal(validateVaultPath('SandysRow-NLHF-P1/../secret.csv').ok, false);
  assert.equal(validateVaultPath('SandysRow-NLHF-P1/%2e%2e/secret.csv').ok, false);
  assert.equal(validateVaultPath('SandysRow-NLHF-P1/a\\b.csv').ok, false);
  assert.equal(validateVaultPath('C:/Windows/win.ini').ok, false);
  assert.equal(validateVaultPath('SandysRow-NLHF-P1/file.csv%00.png').ok, false);
  assert.equal(validateVaultPath('OtherRoot/file.csv').ok, false);
});

test('08. 6-7 month delivery DAG is acyclic with exact 20.0d / £10,000 fixed-fee parity', () => {
  const res = validateDeliveryDag(DELIVERY_DAG);
  assert.equal(res.ok, true);
  assert.equal(res.nodeCount, 8);
  assert.equal(res.totalDays, 20.0);
  assert.equal(res.totalFeeGbp, 10000);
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
