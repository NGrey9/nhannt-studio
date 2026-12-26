import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AVON_EXPERIENCES,
  AVON_EVENTS,
  LIVE_AVON_AUDIT,
  WCAG_CONTRAST_CHECKS,
  escapeHtml,
  filterExperiences,
  buildItinerarySummary,
  resolveAvonRedirect,
  calculateThreeYearTco,
  buildDestinationJsonLd,
  contrastRatio
} from '../engine.mjs';

test('1. Avon experience catalog covers 9 real landmarks, 6 seasonal events & 6 live audit findings', () => {
  assert.equal(AVON_EXPERIENCES.length, 9);
  assert.equal(AVON_EVENTS.length, 6);
  assert.equal(LIVE_AVON_AUDIT.length, 6);
});

test('2. Experience filter accurately filters by keyword, season (winter/summer/shoulder) & category', () => {
  const winter = filterExperiences(AVON_EXPERIENCES, { season: 'winter' });
  assert.ok(winter.total >= 6);
  const gondola = filterExperiences(AVON_EXPERIENCES, { q: 'gondola beaver creek' });
  assert.equal(gondola.total, 1);
  assert.equal(gondola.results[0].id, 'beaver-creek-gondola');
  const dining = filterExperiences(AVON_EXPERIENCES, { category: 'Dining' });
  assert.equal(dining.total, 1);
});

test('3. Experience filter guards nullish fields and hostile query objects without false "undefined" matches', () => {
  const noUndef = filterExperiences([{ id: 'x1', seasons: ['winter'] }], { q: 'undefined' });
  assert.equal(noUndef.total, 0);
  const bad = filterExperiences(null, { q: { toString: 'boom' }, season: '__proto__', category: 'evil' });
  assert.equal(bad.total, 0);
  assert.equal(bad.filters.season, 'all');
  assert.equal(bad.filters.category, 'all');
});

test('4. Trip Itinerary builder deduplicates valid landmarks, ignores hostile IDs, and builds shareable URL', () => {
  const sum = buildItinerarySummary(['nottingham-park', 'village-dining', 'nottingham-park', 'fake', null, { toString: 'boom' }]);
  assert.equal(sum.count, 2);
  assert.equal(sum.walkableCount, 2);
  assert.equal(sum.carFreeScorePct, 100);
  assert.equal(sum.estimatedDays, 1);
  assert.equal(sum.shareUrl, 'https://discoveravon.org/itinerary/?stops=nottingham-park,village-dining');
});

test('5. 301 Redirect resolver rescues live 404 paths (/lodging/, /dining/) and canonicalizes /events/', () => {
  const lodg = resolveAvonRedirect('/lodging/');
  assert.equal(lodg.status, 301);
  assert.equal(lodg.target, '/places-to-stay/hotels/');
  assert.equal(lodg.blocked, false);

  const dine = resolveAvonRedirect('/dining');
  assert.equal(dine.status, 301);
  assert.equal(dine.target, '/things-to-do/food-drink/');

  const ev = resolveAvonRedirect('/events/');
  assert.equal(ev.status, 301);
  assert.equal(ev.target, '/things-to-do/events-festivals/');
});

test('6. 301 Redirect resolver blocks open-redirect, protocol-relative, scheme colon, traversal, backslash, multi-encoded & non-string attacks', () => {
  for (const evil of [
    '//evil.example/phish',
    'https://evil.example',
    'ftp://evil.example/x',
    'javascript:alert(1)',
    'vbscript:msgbox(1)',
    '/foo:bar/',
    '/..\\etc\\passwd',
    '/%2e%2e/secret',
    '/%252e%252e/admin',
    '/%25252f%25252fevil.example',
    '%2f%2fevil.com',
    '/a//b/',
    '/%E0%A4%A',
    null,
    { toString: 'boom' }
  ]) {
    const res = resolveAvonRedirect(evil);
    assert.equal(res.blocked, true, `Failed to block: ${typeof evil === 'string' ? evil : typeof evil}`);
    assert.equal(res.status, 400);
    assert.equal(res.target, '/');
  }
});

test('7. 3-Year TCO calculator computes exact municipal operating projections and savings vs DMO SaaS', () => {
  const withSla = calculateThreeYearTco({ annualHostingUsd: 480, annualDomainDnsUsd: 20, includeOptionalSla: true, legacyDmoSaasAnnualUsd: 14000 });
  assert.equal(withSla.annualRecurringUsd, 2900);
  assert.equal(withSla.threeYearRecurringUsd, 8700);
  assert.equal(withSla.threeYearSaasUsd, 42000);
  assert.equal(withSla.threeYearSavingsUsd, 33300);
  assert.equal(withSla.proprietaryLicenseUsd, 0);

  const baseOnly = calculateThreeYearTco({ annualHostingUsd: 480, annualDomainDnsUsd: 20, includeOptionalSla: false });
  assert.equal(baseOnly.threeYearRecurringUsd, 1500);
});

test('8. 3-Year TCO calculator clamps NaN, Infinity, empty strings, null-proto & hostile objects safely', () => {
  const np = Object.create(null);
  np.annualHostingUsd = '   ';
  for (const bad of [null, undefined, np, { annualHostingUsd: Infinity }, { annualHostingUsd: { toString: 'boom' }, legacyDmoSaasAnnualUsd: { valueOf: () => { throw new Error('boom'); } } }]) {
    const r = calculateThreeYearTco(bad);
    assert.ok(Number.isFinite(r.threeYearRecurringUsd));
    assert.ok(r.inputs.annualHostingUsd >= 240 && r.inputs.annualHostingUsd <= 6000);
  }
});

test('9. Destination JSON-LD is valid JSON, escapes "<", and contains TouristDestination schema', () => {
  const raw = buildDestinationJsonLd();
  assert.ok(!raw.includes('<'));
  const parsed = JSON.parse(raw);
  assert.equal(parsed['@type'], 'TouristDestination');
  assert.equal(parsed.url, 'https://discoveravon.org/');
  assert.equal(parsed.includesAttraction.length, 4);
});

test('10. HTML escaping neutralizes XSS and rejects non-strings cleanly', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>&\''), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;&amp;&#39;');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml({ bad: true }), '');
});

test('11. Every Colorado HB21-1110 / WCAG 2.2 AA contrast pairing passes >= 4.5:1 mathematically', () => {
  assert.equal(WCAG_CONTRAST_CHECKS.length, 7);
  for (const c of WCAG_CONTRAST_CHECKS) {
    assert.equal(c.passAA, true, `Failed AA: ${c.label} (${c.ratio}:1)`);
    assert.ok(c.ratio >= 4.5);
  }
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('12. All exported datasets and palette objects are frozen against mutation', () => {
  assert.equal(Object.isFrozen(AVON_EXPERIENCES), true);
  assert.equal(Object.isFrozen(AVON_EVENTS), true);
  assert.equal(Object.isFrozen(LIVE_AVON_AUDIT), true);
  assert.equal(Object.isFrozen(WCAG_CONTRAST_CHECKS), true);
});

test('13. Map coordinates for every Avon landmark sit cleanly inside the 640x310 SVG viewport', () => {
  for (const e of AVON_EXPERIENCES) {
    assert.ok(e.mapCoords.x >= 40 && e.mapCoords.x <= 600);
    assert.ok(e.mapCoords.y >= 40 && e.mapCoords.y <= 280);
  }
});

test('14. Zero hardcoded local paths or external CDN URLs inside demo corpus', () => {
  const blob = JSON.stringify({ AVON_EXPERIENCES, AVON_EVENTS, LIVE_AVON_AUDIT });
  assert.ok(!/C:\\Users|127\.0\.0\.1|localhost|cdn\.|unpkg\./i.test(blob));
});
