import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STAKEHOLDER_JOURNEYS,
  HULO_SERVICE_BRICKS,
  NARRATIVE_MODES,
  HULO_REDIRECT_MAP,
  HULO_LIVE_AUDIT_METRICS,
  WCAG_CONTRAST_CHECKS,
  escapeHtml,
  searchHuloCatalog,
  highlightSafeExcerpt,
  evaluateValueModel,
  resolveHuloRedirect,
  buildHuloJsonLd,
  contrastRatio
} from '../engine.mjs';

test('1. Four stakeholder journeys and all 6 live Hulo service bricks map cleanly to /solutions/ or /cooperative/', () => {
  assert.equal(STAKEHOLDER_JOURNEYS.length, 4);
  assert.equal(HULO_SERVICE_BRICKS.length, 6);
  for (const b of HULO_SERVICE_BRICKS) {
    assert.ok(b.legacyUrl.startsWith('/advocate-for-change/'));
    assert.ok(b.canonicalUrl.startsWith('/solutions/') || b.canonicalUrl.startsWith('/cooperative/'));
    assert.ok(b.canonicalUrl.endsWith('/'));
  }
});

test('2. Dual Workstream B narratives include both Institutional Member and Fundraising Donor versions', () => {
  assert.ok(NARRATIVE_MODES.institutional);
  assert.ok(NARRATIVE_MODES.fundraising);
  assert.equal(NARRATIVE_MODES.institutional.pillars.length, 3);
  assert.equal(NARRATIVE_MODES.fundraising.pillars.length, 3);
});

test('3. Roadmap full-text search filters by workstream and ranks LINK/BAR/301 terms accurately', () => {
  const linkHit = searchHuloCatalog('LINK software');
  assert.ok(linkHit.total >= 1);
  assert.equal(linkHit.results[0].id, 'rm-03');

  const wsC = searchHuloCatalog('', { workstream: 'Workstream C' });
  assert.equal(wsC.total, 2);
  assert.ok(wsC.results.every((r) => r.workstream === 'Workstream C'));
});

test('4. Roadmap search handles null options, non-string queries, and prototype-pollution tokens safely', () => {
  const nullOpts = searchHuloCatalog('narrative', null);
  assert.ok(nullOpts.total >= 1);

  const proto = searchHuloCatalog('__proto__ constructor prototype toString valueOf');
  assert.equal(proto.total, 0);

  const nonStr = searchHuloCatalog({ toString: 'boom' });
  assert.equal(nonStr.total, 6);
});

test('5. highlightSafeExcerpt neutralizes XSS payloads without corrupting HTML entities (&amp;, &lt;)', () => {
  const xss = '<img src=x onerror="alert(1)"> LINK <script>evil()</script>';
  const out = highlightSafeExcerpt(xss, ['LINK', '<script>']);
  assert.ok(!out.includes('<img'));
  assert.ok(!out.includes('<script>'));
  assert.ok(out.includes('<mark>LINK</mark>'));
  assert.equal(escapeHtml({ bad: true }), '');

  const ent = highlightSafeExcerpt('AT&T <script>alert(1)</script> amp', ['amp', 'script']);
  assert.ok(ent.startsWith('AT&amp;T '), `Corrupted entity: ${ent}`);
  assert.ok(!ent.includes('<script>'));
  assert.ok(ent.includes('<mark>amp</mark>'));
});

test('6. Value-creation parametric model outputs bounded positive KPIs and marks itself clearly as illustrative', () => {
  const base = evaluateValueModel({
    ngoCount: 12,
    pooledProcurementEur: 4500000,
    consolidatedShipments: 28,
    sharedWarehouses: 16
  });
  assert.equal(base.isIllustrativeModel, true);
  assert.ok(base.savingsRatePct >= 6 && base.savingsRatePct <= 14);
  assert.ok(base.estimatedSavingsEur > 0);
  assert.equal(base.totalEconomicLeverageEur, base.estimatedSavingsEur + base.sharedAssetValueEur);
  assert.equal(base.co2TonnesAvoided, 50.4);
});

test('7. Value-creation model clamps extreme, negative, NaN, null, and hostile toString/null-proto inputs without throwing', () => {
  const nullProto = Object.create(null);
  nullProto.ngoCount = 10;
  nullProto.sharedWarehouses = Object.create(null);
  for (const hostile of [
    null,
    undefined,
    nullProto,
    { ngoCount: -999, pooledProcurementEur: Infinity },
    { ngoCount: 'NaN', sharedWarehouses: 999999 },
    { sharedWarehouses: { toString: 'boom' }, ngoCount: { valueOf: () => { throw new Error('boom'); } } }
  ]) {
    const res = evaluateValueModel(hostile);
    assert.ok(Number.isFinite(res.totalEconomicLeverageEur));
    assert.ok(res.inputs.ngoCount >= 2 && res.inputs.ngoCount <= 120);
    assert.ok(res.inputs.sharedWarehouses >= 1 && res.inputs.sharedWarehouses <= 200);
  }
  const base = evaluateValueModel();
  assert.equal(base.savingsRatePct, 12.45);
});

test('8. 301 Redirect resolver fixes critical live hulo.coop /procurement/ bug and all 404 routes', () => {
  const proc = resolveHuloRedirect('/procurement/');
  assert.equal(proc.ok, true);
  assert.equal(proc.status, 301);
  assert.equal(proc.target, '/solutions/joint-initiatives/');

  const link = resolveHuloRedirect('/link');
  assert.equal(link.status, 301);
  assert.equal(link.target, '/solutions/link/');

  const en = resolveHuloRedirect('/en/');
  assert.equal(en.status, 301);
  assert.equal(en.target, '/');

  const legacyLink = resolveHuloRedirect('/advocate-for-change/supply-chain-management-software-link/');
  assert.equal(legacyLink.status, 301);
  assert.equal(legacyLink.target, '/solutions/link/');
});

test('9. 301 Redirect resolver rejects open-redirect, encoded-slash, double-encoding, CRLF, null-byte, tab & traversal attacks', () => {
  const attacks = [
    '//evil.example/phish',
    '/\\evil.example',
    'https://evil.example/solutions',
    'javascript:alert(1)',
    '/%2e%2e/etc/passwd',
    '/%2fevil.example',
    '/%2f%2fevil.example',
    '/%0d%0aSet-Cookie:evil=1',
    '/%00/link/',
    '/link/%0aLocation:https://evil.example',
    '/\t/evil.example',
    '/%252f%252fevil.example',
    '/%E0%A4%A',
    '/services//link/',
    '',
    null,
    42
  ];
  for (const a of attacks) {
    const r = resolveHuloRedirect(a);
    assert.equal(r.ok, false, `Expected attack rejected: ${JSON.stringify(a)}`);
    assert.equal(r.status, 400);
    assert.equal(r.target, null);
  }
});

test('10. Canonical targets resolve with HTTP 200 and zero redirect loops', () => {
  for (const entry of HULO_REDIRECT_MAP) {
    const hop2 = resolveHuloRedirect(entry.to);
    assert.equal(hop2.ok, true);
    assert.equal(hop2.status, 200, `Redirect loop detected on ${entry.to}`);
  }
});

test('11. Bilingual EN/FR JSON-LD schema is valid JSON, includes Organization + WebSite + LINK SoftwareApplication, and escapes "<"', () => {
  const raw = buildHuloJsonLd();
  assert.ok(!raw.includes('<'));
  const parsed = JSON.parse(raw);
  assert.equal(parsed['@context'], 'https://schema.org');
  const types = parsed['@graph'].map((n) => n['@type']);
  assert.deepEqual(types, ['Organization', 'WebSite', 'SoftwareApplication']);
  assert.deepEqual(parsed['@graph'][0].inLanguage, ['en', 'fr']);
});

test('12. Every WCAG 2.2 AA contrast check passes >= 4.5:1 mathematically (including Hulo Yellow + Obsidian AAA)', () => {
  assert.ok(WCAG_CONTRAST_CHECKS.length >= 7);
  for (const c of WCAG_CONTRAST_CHECKS) {
    assert.equal(c.passAA, true, `Failed AA: ${c.label} (${c.ratio}:1)`);
    assert.ok(c.ratio >= 4.5);
  }
  assert.ok(contrastRatio('#0F1419', '#FDE157') >= 14.0);
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('13. Live empirical audit dataset matches verified Dec 26, 2026 hulo.coop baseline with zero local leaks', () => {
  assert.ok(HULO_LIVE_AUDIT_METRICS.length >= 7);
  const blob = JSON.stringify({ HULO_SERVICE_BRICKS, HULO_LIVE_AUDIT_METRICS });
  assert.ok(!/C:\\Users|127\.0\.0\.1|localhost/i.test(blob));
  assert.ok(blob.includes('59 scripts'));
  assert.ok(blob.includes('98.1%'));
  assert.ok(blob.includes('procurement-of-enriched-flour'));
});

test('14. Benign query strings on public routes preserve clean path routing without false blocks', () => {
  const r = resolveHuloRedirect('/solutions/link/?utm_source=rfp#demo');
  assert.equal(r.ok, true);
  assert.equal(r.status, 200);
  assert.equal(r.target, '/solutions/link/');
});
