import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPIRICAL_AUDIT_STREETWISE,
  BRAND_CONTRAST_AUDIT,
  computeWcagContrast,
  calculateEnthuseGift,
  filterArchive,
  sanitizeCsvCell,
  exportArchiveCsv,
  resolveStreetwiseRedirect,
  calculateStreetwiseBudget
} from '../engine.mjs';

test('01. Exact WCAG 2.1 contrast calculation verifies live Streetwise Opera palette ratios', () => {
  assert.equal(computeWcagContrast('#E60064', '#FFFFFF').ratio, 4.62);
  assert.equal(computeWcagContrast('#FFCB05', '#FFFFFF').ratio, 1.52);
  assert.equal(computeWcagContrast('#61A229', '#FFFFFF').ratio, 3.13);
  assert.equal(computeWcagContrast('#ABB8C3', '#FFFFFF').ratio, 2.02);
  assert.equal(computeWcagContrast('#4B0E38', '#FFFFFF').ratio, 14.8);
  assert.equal(computeWcagContrast('#FFCB05', '#4B0E38').ratio, 9.72);
});

test('02. All calibrated replacement brand tokens achieve >= 4.5:1 AA (and AAA where designed)', () => {
  for (const item of BRAND_CONTRAST_AUDIT) {
    const res = computeWcagContrast(item.replacementHex, item.replacementBg);
    assert.equal(res.valid, true);
    assert.equal(res.passAANormal, true, `${item.replacementName} failed AA: ${res.ratioText}`);
  }
  assert.equal(computeWcagContrast('#B80050', '#FFFFFF').ratio, 6.66);
  assert.equal(computeWcagContrast('#A30047', '#FFFFFF').ratio, 7.93);
  assert.equal(computeWcagContrast('#8A5300', '#FFFFFF').ratio, 6.33);
  assert.equal(computeWcagContrast('#2E6014', '#FFFFFF').ratio, 7.5);
  assert.equal(computeWcagContrast('#3E3342', '#FFFFFF').ratio, 11.95);
});

test('03. Invalid hex colors are safely rejected', () => {
  assert.equal(computeWcagContrast('#GGG111', '#FFFFFF').valid, false);
  assert.equal(computeWcagContrast(null, '#FFFFFF').valid, false);
});

test('04. Enthuse monthly Changemaker + UK Gift Aid (+25%) calculator computes exact annual impact', () => {
  const m = calculateEnthuseGift({ amountGbp: 25, frequency: 'monthly', ukGiftAid: true });
  assert.equal(m.giftAidBonus, 6.25);
  assert.equal(m.totalPerGift, 31.25);
  assert.equal(m.annualImpact, 375);
  assert.equal(m.enthuseUrl, 'https://streetwiseopera.enthuse.com/becomeachangemaker#!/');

  const s = calculateEnthuseGift({ amountGbp: 50, frequency: 'single', ukGiftAid: false });
  assert.equal(s.giftAidBonus, 0);
  assert.equal(s.totalPerGift, 50);
  assert.equal(s.annualImpact, 50);
  assert.equal(s.enthuseUrl, 'https://streetwiseopera.enthuse.com/donate#!/');
});

test('05. Archive & programme filtering works across track, city, and keyword', () => {
  assert.equal(filterArchive().length, 8);
  assert.equal(filterArchive({ city: 'Manchester' }).length, 2);
  assert.equal(filterArchive({ query: 'Streetsong' }).length, 1);
  assert.equal(filterArchive({ track: '25-Year Archive' }).length, 2);
});

test('06. OWASP CSV formula injection neutralization catches leading whitespace, CR/LF, and formula chars', () => {
  const vectors = [
    '=1+1', '+cmd|\' /C calc\'!A0', '-2+3', '@SUM(1+1)',
    ' =SUM(A1:A5)', '\n=HYPERLINK("http://evil")', '\r\n+1+1', '\t=1+1', '   @IMPORTXML()'
  ];
  for (const v of vectors) {
    const out = sanitizeCsvCell(v);
    assert.ok(out.startsWith('"\''), `Expected formula quote for ${JSON.stringify(v)}, got ${out}`);
    assert.equal(out.includes('\n'), false);
    assert.equal(out.includes('\r'), false);
  }
  const csv = exportArchiveCsv([{ id: '1', year: '2027', track: 'T', city: 'London', title: '\n=1+1', cptTarget: 'p', status: 'OK' }]);
  assert.ok(csv.includes('"\' =1+1"'));
});

test('07. Redirect resolver rescues all 9 verified live 404 paths plus /donate/ story-first funnel', () => {
  for (const p of EMPIRICAL_AUDIT_STREETWISE.missing404Paths) {
    const r = resolveStreetwiseRedirect(p);
    assert.equal(r.ok, true, `Failed to rescue ${p}`);
    assert.equal(r.code, 301);
    assert.ok(r.target.startsWith('/'));
  }
  const don = resolveStreetwiseRedirect('/donate/');
  assert.equal(don.ok, true);
  assert.equal(don.target, '/support-us/#enthuse-giving');
});

test('08. Adversarial redirect payloads are strictly blocked (open redirect, schemes, traversal, double encoding)', () => {
  const attacks = [
    'https://evil.example/donate',
    '//evil.example/donate',
    '/\\evil.example/donate',
    'javascript:alert(1)',
    'vbscript:msgbox(1)',
    'ftp://evil.example/a',
    '/%252f%252fevil.example',
    '/%25252f%25252fevil.example',
    '/archive/../../etc/passwd',
    '/foo:bar/',
    '/donate/%0d%0aSet-Cookie:x=1',
    '/%2f%2fevil.example'
  ];
  for (const atk of attacks) {
    const r = resolveStreetwiseRedirect(atk);
    assert.equal(r.ok, false, `Attack should be blocked: ${atk}`);
    assert.equal(r.code, 400);
  }
});

test('09. 5-Phase £18,000 GBP budget matches exact 30 days @ £600/day, £1,000 headroom & 0% UK VAT', () => {
  const b = calculateStreetwiseBudget({ includeAnnualCare: false });
  assert.equal(b.phases.length, 5);
  assert.equal(b.totalDays, 30);
  assert.equal(b.coreFeeGbp, 18000);
  assert.equal(b.headroomGbp, 1000);
  assert.equal(b.ukVatRatePct, 0);
  assert.equal(b.milestonesGbp.reduce((a, x) => a + x, 0), 18000);
  assert.equal(b.year1TotalGbp, 18000);

  const withCare = calculateStreetwiseBudget({ includeAnnualCare: true });
  assert.equal(withCare.optionalAnnualCareGbp, 2400);
  assert.equal(withCare.year1TotalGbp, 20400);
});

test('10. Empirical audit constants match verified Dec 27, 2026 live scan of streetwiseopera.org', () => {
  assert.equal(EMPIRICAL_AUDIT_STREETWISE.charityNumber, '1092931');
  assert.equal(EMPIRICAL_AUDIT_STREETWISE.wpInventory.jetEngineCpts.length, 19);
  assert.equal(EMPIRICAL_AUDIT_STREETWISE.missingAltAttr + EMPIRICAL_AUDIT_STREETWISE.emptyAltAttr, 72);
  assert.equal(EMPIRICAL_AUDIT_STREETWISE.wpInventory.pages, 230);
  assert.equal(EMPIRICAL_AUDIT_STREETWISE.wpInventory.posts, 222);
  assert.equal(EMPIRICAL_AUDIT_STREETWISE.wpInventory.media, 2444);
  assert.equal(EMPIRICAL_AUDIT_STREETWISE.securityHeadersPresent, 1);
  assert.equal(EMPIRICAL_AUDIT_STREETWISE.ga4Property, 'G-05K6HB4MYQ');
});

test('11. Safe canonical non-redirect paths resolve with HTTP 200', () => {
  const r = resolveStreetwiseRedirect('/whats-on/');
  assert.equal(r.ok, true);
  assert.equal(r.code, 200);
  assert.equal(r.target, '/whats-on/');
});

test('12. Enthuse calculator clamps extreme inputs safely without NaN/Infinity', () => {
  const hi = calculateEnthuseGift({ amountGbp: 999999, frequency: 'single', ukGiftAid: true });
  assert.equal(hi.amountGbp, 10000);
  assert.equal(hi.totalPerGift, 12500);
  const lo = calculateEnthuseGift({ amountGbp: -50, frequency: 'monthly', ukGiftAid: false });
  assert.equal(lo.amountGbp, 5);
  assert.equal(lo.annualImpact, 60);
});

test('13. Archive CSV export properly escapes embedded double quotes', () => {
  const csv = exportArchiveCsv([{ id: 'q1', year: '2027', track: 'Archive', city: 'London', title: 'Opera "25th" Gala', cptTarget: 'production', status: 'Live' }]);
  assert.ok(csv.includes('"Opera ""25th"" Gala"'));
});

test('14. Redirect resolver rejects non-string and overly long inputs cleanly', () => {
  assert.equal(resolveStreetwiseRedirect(null).ok, false);
  assert.equal(resolveStreetwiseRedirect('/' + 'a'.repeat(600)).ok, false);
});
