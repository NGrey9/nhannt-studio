import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPIRICAL_AUDIT_FAYETTEVILLE,
  LEGACY_BRAND_AUDIT,
  computeWcagContrast,
  filterServices,
  filterRecords,
  sanitizeCsvCell,
  exportRecordsCsv,
  validateServiceSubmission,
  evaluateCmsDraft,
  resolveFayettevilleRedirect,
  calculateFayettevilleTco
} from '../engine.mjs';

test('01. Exact WCAG 2.1 contrast calculation verifies all 6 failing live Fayetteville style.css tokens', () => {
  const checks = [
    ['#0CC13D', '#FFFFFF', 2.41, false],
    ['#219653', '#FFFFFF', 3.78, false],
    ['#1C8D3B', '#FFFFFF', 4.27, false],
    ['#EBBD48', '#FFFFFF', 1.76, false],
    ['#828282', '#FFFFFF', 3.84, false],
    ['#678FA8', '#FFFFFF', 3.46, false]
  ];
  for (const [fg, bg, expected, passAA] of checks) {
    const res = computeWcagContrast(fg, bg);
    assert.equal(res.valid, true);
    assert.equal(res.ratio, expected, `Expected ${fg} on ${bg} to be ${expected}, got ${res.ratio}`);
    assert.equal(res.passAANormal, passAA);
  }
});

test('02. All calibrated replacement brand tokens achieve >= 4.5:1 AA (and AAA for primary surfaces)', () => {
  for (const item of LEGACY_BRAND_AUDIT) {
    const res = computeWcagContrast(item.replacementHex, item.replacementBg);
    assert.equal(res.valid, true);
    assert.equal(res.passAANormal, true, `${item.replacementName} failed AA: ${res.ratioText}`);
  }
  const goldDark = computeWcagContrast('#EBBD48', '#0F2E22');
  assert.equal(goldDark.ratio, 8.3);
  assert.equal(goldDark.passAAA, true);
});

test('03. Invalid hex inputs are safely rejected by computeWcagContrast', () => {
  assert.equal(computeWcagContrast('#ZZZZZZ', '#FFFFFF').valid, false);
  assert.equal(computeWcagContrast('rgb(0,0,0)', '#FFFFFF').valid, false);
  assert.equal(computeWcagContrast(null, '#FFFFFF').valid, false);
});

test('04. Audience & query filtering locates Xpress-pay, ordinances, and Bridge Day within <= 2 clicks', () => {
  const all = filterServices();
  assert.equal(all.length, 8);
  assert.ok(all.every((s) => s.clicks <= 2));
  const biz = filterServices({ audience: 'businesses' });
  assert.ok(biz.length >= 3);
  const pay = filterServices({ query: 'xpress-pay' });
  assert.equal(pay.length, 1);
  assert.equal(pay[0].destination, 'https://pay.xpress-pay.com/org/2A7ACB4816844EA');
});

test('05. Public records filtering supports category and keyword search', () => {
  assert.equal(filterRecords().length, 8);
  const bridge = filterRecords({ query: 'Bridge Day' });
  assert.equal(bridge.length, 1);
  const rfp = filterRecords({ category: 'Procurement / RFP' });
  assert.equal(rfp.length, 1);
});

test('06. OWASP CSV formula injection neutralization catches leading whitespace, CR/LF, and formula chars', () => {
  const malicious = [
    '=1+1',
    '+cmd|\' /C calc\'!A0',
    '-2+3',
    '@SUM(1+1)',
    ' =SUM(A1:A5)',
    '\n=HYPERLINK("http://evil")',
    '\r\n+1+1',
    '\t=1+1',
    '   @IMPORTXML()'
  ];
  for (const payload of malicious) {
    const out = sanitizeCsvCell(payload);
    assert.ok(out.startsWith('"\''), `Expected formula prefix quote for ${JSON.stringify(payload)}, got ${out}`);
    assert.equal(out.includes('\n'), false);
    assert.equal(out.includes('\r'), false);
  }
  const csv = exportRecordsCsv([{ id: '1', category: 'Cat', date: '2027-01-21', title: '\n=1+1', department: 'Town', format: 'HTML', status: 'OK' }]);
  assert.ok(csv.includes('"\' =1+1"'));
});

test('07. Accessible service & barrier report form enforces strict validation and generates receipts', () => {
  const bad = validateServiceSubmission({ name: 'A', email: 'not-an-email', pageUrl: 'javascript:alert(1)', details: 'short' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name && bad.errors.email && bad.errors.pageUrl && bad.errors.details);

  const ok = validateServiceSubmission({
    name: 'Jordan Ellis',
    email: 'jordan@example.org',
    type: 'barrier',
    pageUrl: '/departments/parks/',
    details: 'Screen reader could not announce the shelter reservation link.'
  });
  assert.equal(ok.valid, true);
  assert.match(ok.receiptId, /^ADA-2027-\d{4}$/);
});

test('08. Staff CMS pre-publish guardrail blocks skipped headings, generic alt text, HTTP & WP Engine leaks', () => {
  const blocked = evaluateCmsDraft({
    title: 'Parks Update',
    headingOrder: 'H1 -> H3',
    altText: 'Logo',
    linkText: 'Click here',
    bodyUrl: 'http://fayettestage.wpengine.com/wp-content/uploads/2020/08/FPD-employment-application.pdf'
  });
  assert.equal(blocked.canPublish, false);
  assert.equal(blocked.status, 'BLOCKED_PRE_PUBLISH');
  assert.equal(blocked.blockingCount, 4);
  assert.equal(blocked.warningCount, 1);

  const clean = evaluateCmsDraft({
    title: 'Town Council Regular Meeting Notice',
    headingOrder: 'H1 -> H2 -> H3',
    altText: 'Fayetteville Town Hall exterior on North Court Street',
    linkText: 'View December 17 Council Minutes',
    bodyUrl: 'https://fayettevillewv.gov/news/public-notices/'
  });
  assert.equal(clean.canPublish, true);
  assert.equal(clean.status, 'READY_TO_PUBLISH');
  assert.equal(clean.issues.length, 0);
});

test('09. Redirect resolver rescues all 14 resident 404 paths and live homepage staging link', () => {
  for (const p of EMPIRICAL_AUDIT_FAYETTEVILLE.resident404Paths) {
    const res = resolveFayettevilleRedirect(p);
    assert.equal(res.ok, true, `Failed to rescue ${p}`);
    assert.equal(res.code, 301);
    assert.ok(res.target.startsWith('/'));
  }
  const stage = resolveFayettevilleRedirect('https://fayettestage.wpengine.com/tourism-information/');
  assert.equal(stage.ok, true);
  assert.equal(stage.code, 301);
  assert.equal(stage.rescuedFromWpe, true);
  assert.equal(stage.target, '/visit-fayetteville/');
});

test('10. Redirect resolver rewrites legacy HTTP fayettevillewv.wpengine.com asset links to canonical HTTPS paths', () => {
  const res = resolveFayettevilleRedirect('http://fayettevillewv.wpengine.com/departments/parks/town-park/');
  assert.equal(res.ok, true);
  assert.equal(res.code, 301);
  assert.equal(res.rescuedFromWpe, true);
  assert.equal(res.target, '/departments/parks/town-park/');
});

test('11. Adversarial redirect tests reject open redirects, protocol schemes, backslashes, traversal, and double encoding', () => {
  const attacks = [
    'https://evil.example/phish',
    '//evil.example/pay',
    '/\\evil.example/pay',
    'javascript:alert(1)',
    'vbscript:msgbox(1)',
    'ftp://evil.example/a',
    '/%252f%252fevil.example',
    '/%25252f%25252fevil.example',
    '/departments/../../etc/passwd',
    '/foo:bar/',
    'https://fayettestage.wpengine.com.evil.example/tourism-information/',
    '/pay/%0d%0aSet-Cookie:a=1',
    '/%2f%2fevil.example'
  ];
  for (const atk of attacks) {
    const res = resolveFayettevilleRedirect(atk);
    assert.equal(res.ok, false, `Attack should be blocked: ${atk} -> ${JSON.stringify(res)}`);
    assert.equal(res.code, 400);
  }
});

test('12. 3-Year TCO calculator math matches proposal pricing exactly with $0 vendor hosting markup', () => {
  const base = calculateFayettevilleTco({
    includePdfRemediation: false,
    includeBridgeDayMap: false,
    includeSpanishToggle: false,
    includeAnnualSupport: true,
    directAnnualHostUsd: 0
  });
  assert.equal(base.baseBuild, 31200);
  assert.equal(base.oneTimeTotal, 31200);
  assert.equal(base.supportPerYear, 2880);
  assert.equal(base.vendorHostingMarkupUsd, 0);
  assert.equal(base.threeYearTotal, 39840);

  const full = calculateFayettevilleTco({
    includePdfRemediation: true,
    includeBridgeDayMap: true,
    includeSpanishToggle: true,
    includeAnnualSupport: true,
    directAnnualHostUsd: 480
  });
  assert.equal(full.wishListTotal, 5550);
  assert.equal(full.oneTimeTotal, 36750);
  assert.equal(full.recurringPerYear, 3360);
  assert.equal(full.threeYearTotal, 46830);
  assert.ok(full.savingsVsSaas > 20000);
});

test('13. Empirical live audit constants match verified Dec 27, 2026 scan', () => {
  assert.equal(EMPIRICAL_AUDIT_FAYETTEVILLE.wpEngineHostLeaksTotal, 36);
  assert.equal(EMPIRICAL_AUDIT_FAYETTEVILLE.fayettestageLeaks + EMPIRICAL_AUDIT_FAYETTEVILLE.fayettevilleWvWpeLeaks, 36);
  assert.equal(EMPIRICAL_AUDIT_FAYETTEVILLE.missingAltAttr + EMPIRICAL_AUDIT_FAYETTEVILLE.emptyAltAttr, 43);
  assert.equal(EMPIRICAL_AUDIT_FAYETTEVILLE.wpInventory.pages, 50);
  assert.equal(EMPIRICAL_AUDIT_FAYETTEVILLE.wpInventory.posts, 57);
  assert.equal(EMPIRICAL_AUDIT_FAYETTEVILLE.wpInventory.media, 800);
  assert.equal(EMPIRICAL_AUDIT_FAYETTEVILLE.gtmContainer, 'GTM-TGBMWPD');
});

test('14. Safe canonical non-redirect paths resolve with HTTP 200 without mangling', () => {
  const res = resolveFayettevilleRedirect('/departments/parks/');
  assert.equal(res.ok, true);
  assert.equal(res.code, 200);
  assert.equal(res.target, '/departments/parks/');
});
