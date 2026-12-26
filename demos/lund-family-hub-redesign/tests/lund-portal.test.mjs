import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUDIENCE_PATHWAYS,
  LUND_DIVISIONS,
  LEGACY_REDIRECT_MAP,
  WCAG_CONTRAST_CHECKS,
  escapeHtml,
  searchLundCorpus,
  highlightSafeExcerpt,
  isSensitiveRoute,
  enforcePrivacyBoundary,
  resolveLegacyRedirect,
  buildLundGeoJsonLd,
  contrastRatio
} from '../engine.mjs';

test('1. Audience pathways and Lund 3 core divisions match RFP verbatim structure', () => {
  assert.equal(AUDIENCE_PATHWAYS.length, 4);
  assert.deepEqual(LUND_DIVISIONS.map((d) => d.name), [
    'Adoption Services',
    'Clinical Treatment Services',
    'Parent Child Center Services'
  ]);
  for (const d of LUND_DIVISIONS) {
    assert.equal(d.privacyLevel, 'SENSITIVE_ISOLATED');
  }
});

test('2. Full-text search indexes Pages, Blog posts, and PDFs accurately with relevance ordering', () => {
  const pdfHit = searchLundCorpus('HIPAA privacy notice', { type: 'PDF' });
  assert.ok(pdfHit.total >= 1);
  assert.equal(pdfHit.results[0].id, 'pdf-privacy-handbook');
  assert.equal(pdfHit.results[0].type, 'PDF');

  const fy26 = searchLundCorpus('FY26 financial statements');
  assert.equal(fy26.results[0].id, 'pdf-fy26-financials');
});

test('3. Full-text search handles division filter, empty queries, non-strings, and prototype-pollution tokens safely', () => {
  const allAdoption = searchLundCorpus('', { division: 'Adoption' });
  assert.ok(allAdoption.total >= 3);
  assert.ok(allAdoption.results.every((r) => r.division === 'Adoption'));

  const proto = searchLundCorpus('__proto__ constructor toString valueOf');
  assert.equal(proto.total, 0);

  const nonStr = searchLundCorpus({ toString: 'boom' });
  assert.ok(nonStr.total >= 10);

  const nullOpts = searchLundCorpus('adoption', null);
  assert.ok(nullOpts.total >= 1);
});

test('4. HTML escaping & highlightSafeExcerpt neutralize XSS payloads without corrupting HTML entities', () => {
  const xss = '<img src=x onerror="alert(1)"> adoption <script>evil()</script>';
  const out = highlightSafeExcerpt(xss, ['adoption', '<script>']);
  assert.ok(!out.includes('<img'));
  assert.ok(!out.includes('<script>'));
  assert.ok(out.includes('<mark>adoption</mark>'));
  assert.equal(escapeHtml({ bad: true }), '');

  const entityCheck = highlightSafeExcerpt('AT&T <script>alert(1)</script> amp', ['amp', 'script']);
  assert.ok(entityCheck.startsWith('AT&amp;T '), `Entity corrupted: ${entityCheck}`);
  assert.ok(!entityCheck.includes('<script>'));
  assert.ok(entityCheck.includes('<mark>amp</mark>'));
});

test('5. Privacy boundary HARD BLOCKS analytics, pixels & session replay on ALL 3 Lund divisions & referral routes', () => {
  for (const d of LUND_DIVISIONS) {
    assert.equal(isSensitiveRoute(d.route), true, `Division route must be sensitive: ${d.route}`);
  }
  for (const r of [
    '/referrals/confidential/',
    '/services/clinical-treatment/',
    '/services/adoption/',
    '/services/parent-child-center/',
    '/intake/new',
    '/./referrals/confidential/',
    '/public/../referrals/confidential/',
    '/%72eferrals/confidential/',
    '/services/%63linical-treatment/',
    '/services//clinical-treatment/',
    '/referrals_intake/',
    '/give/\r\n/referrals/'
  ]) {
    assert.equal(isSensitiveRoute(r), true, `Expected sensitive/fail-closed: ${JSON.stringify(r)}`);
    const d = enforcePrivacyBoundary(r, 'form_submit', {
      clientName: 'Jane Doe',
      dob: '1990-01-01',
      phone: '802-555-0100',
      diagnosis: 'Sensitive'
    });
    assert.equal(d.sensitiveZone, true);
    assert.equal(d.analyticsAllowed, false);
    assert.equal(d.thirdPartyPixelsBlocked, true);
    assert.equal(d.sessionReplayBlocked, true);
    assert.equal(d.dispatchedPayload, null);
    assert.equal(d.strippedFields.length, 4);
  }
});

test('6. Privacy boundary fails CLOSED on malformed, empty, non-string, or protocol-relative routes', () => {
  for (const bad of ['', null, undefined, '//evil.com/steal', 'https://evil.com', Object.create(null)]) {
    const d = enforcePrivacyBoundary(bad, 'click', { foo: 'bar' });
    assert.equal(d.analyticsAllowed, false);
    assert.equal(d.dispatchedPayload, null);
  }
});

test('7. Public /give/ route allows aggregate event while stripping explicit PII keys AND regex-detected email/phone/SSN/DOB values', () => {
  const d = enforcePrivacyBoundary('/give/', 'donation_cta_click', {
    campaign: 'JOY Drive',
    amountTier: '$100',
    email: 'donor@example.org',
    freeNote: 'Call me at 802-555-1234',
    hiddenSsn: '123-45-6789',
    nestedObj: { secret: true },
    __proto__: 'pollute'
  });
  assert.equal(d.sensitiveZone, false);
  assert.equal(d.analyticsAllowed, true);
  assert.equal(d.thirdPartyPixelsBlocked, true);
  assert.deepEqual(d.dispatchedPayload.meta, { campaign: 'JOY Drive', amountTier: '$100' });
  assert.ok(d.strippedFields.includes('email'));
  assert.ok(d.strippedFields.includes('freeNote'));
  assert.ok(d.strippedFields.includes('hiddenSsn'));
  assert.ok(d.strippedFields.includes('nestedObj'));
});

test('8. Privacy boundary handles null-prototype and hostile toString payloads without throwing', () => {
  const nullProto = Object.create(null);
  nullProto.campaign = 'Annual Fund';
  nullProto.badObj = { toString: 'not-a-fn' };
  const d = enforcePrivacyBoundary('/give/', 'donation_cta_click', nullProto);
  assert.equal(d.analyticsAllowed, true);
  assert.equal(d.dispatchedPayload.meta.campaign, 'Annual Fund');
  assert.ok(d.strippedFields.includes('badObj'));
});

test('9. 301 Redirect resolver maps live broken lundvt.org 404 paths (/programs/, /donate/) & legacy -2/2021 slugs', () => {
  const p = resolveLegacyRedirect('/programs/');
  assert.equal(p.status, 301);
  assert.equal(p.target, '/services/');

  const d = resolveLegacyRedirect('/donate');
  assert.equal(d.status, 301);
  assert.equal(d.target, '/give/');

  const s = resolveLegacyRedirect('/homepage-slider-test/');
  assert.equal(s.status, 301);
  assert.equal(s.target, '/');

  assert.ok(LEGACY_REDIRECT_MAP.length >= 10);
});

test('10. 301 Redirect resolver blocks open-redirect, encoded-slash, double-encoding, traversal, CRLF, null-byte & tab vectors', () => {
  const attacks = [
    '//evil.com/phish',
    '/\\evil.com',
    'https://evil.com/give',
    'javascript:alert(1)',
    '/%2e%2e/etc/passwd',
    '/give/\r\nSet-Cookie: evil=1',
    '/%E0%A4%A',
    '/%2fevil.example',
    '/%2f%2fevil.example',
    '/%0d%0aSet-Cookie:evil=1',
    '/%00/programs/',
    '/programs/%0aLocation:https://evil.example',
    '/\t/evil.example',
    '/%252f%252fevil.example',
    null,
    12345
  ];
  for (const a of attacks) {
    const r = resolveLegacyRedirect(a);
    assert.equal(r.ok, false, `Expected attack rejected: ${JSON.stringify(a)}`);
    assert.equal(r.status, 400);
    assert.equal(r.target, null);
  }
});

test('11. GEO JSON-LD schema is valid JSON, includes NGO + SearchAction + FAQPage, and safely escapes "<"', () => {
  const raw = buildLundGeoJsonLd();
  assert.ok(!raw.includes('<'));
  const parsed = JSON.parse(raw);
  assert.equal(parsed['@context'], 'https://schema.org');
  const types = parsed['@graph'].map((n) => n['@type']);
  assert.deepEqual(types, ['NGO', 'WebSite', 'FAQPage']);
  assert.equal(parsed['@graph'][0].address.postalCode, '05403');
});

test('12. Every WCAG 2.2 AA contrast check passes >= 4.5:1 mathematically', () => {
  assert.ok(WCAG_CONTRAST_CHECKS.length >= 6);
  for (const c of WCAG_CONTRAST_CHECKS) {
    assert.equal(c.passAA, true, `Failed AA contrast: ${c.label} (${c.ratio}:1)`);
    assert.ok(c.ratio >= 4.5);
  }
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('13. Every search corpus item has clean relative route and zero hardcoded local paths or real client PII', () => {
  const all = searchLundCorpus('').results;
  assert.ok(all.length >= 10);
  for (const doc of all) {
    assert.ok(doc.url.startsWith('/'));
    assert.ok(!/C:\\Users|127\.0\.0\.1|localhost/i.test(JSON.stringify(doc)));
  }
});

test('14. Canonical non-legacy paths resolve with HTTP 200 and zero redirect loops', () => {
  for (const entry of LEGACY_REDIRECT_MAP) {
    const hop2 = resolveLegacyRedirect(entry.to);
    assert.equal(hop2.status, 200, `Redirect loop detected on ${entry.to}`);
  }
});
