import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTRIBUTOR_MUSEUMS,
  CATALOG_RECORDS,
  LIVE_MNCOLLECTIONS_AUDIT,
  WCAG_CONTRAST_CHECKS,
  escapeHtml,
  escapeXml,
  sanitizeSearchState,
  serializeSearchState,
  parseSearchState,
  searchCatalog,
  auditMvhmCompliance,
  planForceResync,
  evaluateBotFilterRule,
  generateSitemapXmlPreview,
  contrastRatio
} from '../engine.mjs';

test('1. Representative museum dataset covers 8 MALHM partners (incl. MVHM 1,224/7,200) and 10 objects + entities', () => {
  assert.equal(CONTRIBUTOR_MUSEUMS.length, 8);
  assert.equal(CATALOG_RECORDS.length, 10);
  const mvhm = CONTRIBUTOR_MUSEUMS.find((m) => m.id === 'mvhm');
  assert.equal(mvhm.sharedRecords, 1224);
  assert.equal(mvhm.providenceTotal, 7200);
  assert.equal(LIVE_MNCOLLECTIONS_AUDIT.length, 6);
});

test('2. Unified Object & Entity search filters accurately by keyword, recordType, institution, and era', () => {
  const mvhmAll = searchCatalog(CATALOG_RECORDS, { institution: 'mvhm' });
  assert.equal(mvhmAll.total, 3);
  assert.equal(mvhmAll.objectCount, 2);
  assert.equal(mvhmAll.entityCount, 1);

  const entitiesOnly = searchCatalog(CATALOG_RECORDS, { recordType: 'entity' });
  assert.equal(entitiesOnly.total, 3);
  assert.equal(entitiesOnly.objectCount, 0);

  const kw = searchCatalog(CATALOG_RECORDS, { q: 'suffrage pennant' });
  assert.equal(kw.total, 1);
  assert.equal(kw.results[0].id, 'HHM-1919-2044');
});

test('3. URL Back-Button state serialization & parsing round-trips cleanly without losing filters', () => {
  const original = { q: 'veterinary brass', recordType: 'object', institution: 'mvhm', era: '1900–1949', view: 'list' };
  const qs = serializeSearchState(original);
  assert.ok(qs.includes('q=veterinary+brass') || qs.includes('q=veterinary%20brass'));
  const parsed = parseSearchState(qs);
  assert.deepEqual(parsed, original);
});

test('4. URL state parser & sanitizer reject hostile objects, prototype keys, invalid enums, and overlong strings', () => {
  const np = Object.create(null);
  np.q = { toString: 'boom' };
  np.recordType = '__proto__';
  for (const bad of [null, undefined, 42, np, { recordType: 'evil', institution: '../etc', era: 'bad', view: 'xss' }]) {
    const s = sanitizeSearchState(bad);
    assert.equal(s.recordType, 'all');
    assert.equal(s.institution, 'all');
    assert.equal(s.era, 'all');
    assert.equal(s.view, 'grid');
  }
  const longParsed = parseSearchState(`?q=${'a'.repeat(500)}&type=constructor&inst=evil`);
  assert.equal(longParsed.q.length, 120);
  assert.equal(longParsed.recordType, 'all');
  assert.equal(longParsed.institution, 'all');
});

test('5. searchCatalog handles non-array records and hostile state inputs gracefully without throwing', () => {
  const res = searchCatalog(null, { q: { bad: true } });
  assert.equal(res.total, 0);
  assert.deepEqual(res.results, []);
  const noUndefMatch = searchCatalog([{ id: 'X-1', recordType: 'object' }], { q: 'undefined' });
  assert.equal(noUndefMatch.total, 0);
});

test('6. MVHM WCAG 2.2 AA exemplar compliance audit verifies 100% alt-text, long description & rights coverage', () => {
  const report = auditMvhmCompliance(CATALOG_RECORDS);
  assert.equal(report.sampleCount, 3);
  assert.equal(report.sharedOnPortal, 1224);
  assert.equal(report.providenceTotal, 7200);
  assert.equal(report.scorePct, 100);
  assert.equal(report.wcag22Ready, true);
});

test('7. CollectiveAccess Force Re-Sync planner deduplicates valid sites, ignores hostile IDs, and builds safe CLI receipt', () => {
  const plan = planForceResync(CONTRIBUTOR_MUSEUMS, ['anoka', 'goodhue', 'anoka', 'fake_site', null, { toString: 'boom' }]);
  assert.equal(plan.siteCount, 2);
  assert.equal(plan.recordsQueued, 17 + 43);
  assert.ok(plan.estimatedSeconds >= 4);
  assert.ok(plan.command.includes('--sites=anoka,goodhue'));

  const empty = planForceResync(CONTRIBUTOR_MUSEUMS, []);
  assert.equal(empty.siteCount, 0);
  assert.equal(empty.recordsQueued, 0);
  assert.equal(empty.jobReceiptId, 'NONE');
});

test('8. Smart Bot-Filter allows verified search crawlers (fixing live robot-wall SEO blocker) and throttles abusive scrapers', () => {
  const gbot = evaluateBotFilterRule('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 20);
  assert.equal(gbot.action, 'ALLOW_VERIFIED_CRAWLER');
  assert.equal(gbot.seoIndexable, true);

  const scraper = evaluateBotFilterRule('Mozilla/5.0 (compatible; By\u200Btespider)', 10);
  assert.equal(scraper.action, 'RATE_LIMIT_429_EDGE');
  assert.equal(scraper.seoIndexable, false);

  const spoofed = evaluateBotFilterRule('Googlebot / Bytespider', 10);
  assert.equal(spoofed.action, 'RATE_LIMIT_429_EDGE');
  assert.equal(spoofed.seoIndexable, false);

  const flood = evaluateBotFilterRule('Mozilla/5.0 Chrome/131.0', 250);
  assert.equal(flood.action, 'RATE_LIMIT_429_EDGE');
  assert.equal(flood.seoIndexable, false);

  const human = evaluateBotFilterRule('Mozilla/5.0 (Windows NT 10.0) Chrome/131.0', 12);
  assert.equal(human.action, 'ALLOW_HUMAN_BROWSER');
  assert.equal(human.seoIndexable, true);
});

test('9. Smart Bot-Filter safely handles empty UA, null, NaN, Infinity & hostile objects without throwing', () => {
  const emptyUa = evaluateBotFilterRule('', 10);
  assert.equal(emptyUa.action, 'CHALLENGE_403_EMPTY_UA');
  assert.equal(emptyUa.seoIndexable, false);

  for (const hostileRpm of [null, undefined, '   ', NaN, Infinity, { toString: 'boom' }, Object.create(null)]) {
    const v = evaluateBotFilterRule('Mozilla/5.0 Chrome/131.0', hostileRpm);
    assert.equal(v.action, 'ALLOW_HUMAN_BROWSER');
    assert.ok(Number.isFinite(v.rpm));
  }
});

test('10. XML sitemap generator emits well-formed <urlset> with encoded object/entity URLs and escapes XML entities', () => {
  const xml = generateSitemapXmlPreview(CATALOG_RECORDS);
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes('https://mncollections.org/index.php/Detail/objects/MVHM-1908-0041'));
  assert.ok(xml.includes('https://mncollections.org/index.php/Detail/entities/MVHM-ENT-0009'));
  assert.equal(escapeXml('<tag attr="a&b">\'c\'</tag>'), '&lt;tag attr=&quot;a&amp;b&quot;&gt;&apos;c&apos;&lt;/tag&gt;');
  assert.equal(escapeXml({ bad: true }), '');
});

test('11. HTML escaping neutralizes XSS payloads and rejects non-strings cleanly', () => {
  assert.equal(escapeHtml('<img src=x onerror=alert(1)>&"\''), '&lt;img src=x onerror=alert(1)&gt;&amp;&quot;&#39;');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml({ toString: 'boom' }), '');
});

test('12. Every WCAG 2.2 AA contrast check passes >= 4.5:1 mathematically', () => {
  assert.equal(WCAG_CONTRAST_CHECKS.length, 7);
  for (const c of WCAG_CONTRAST_CHECKS) {
    assert.equal(c.passAA, true, `Failed AA: ${c.label} (${c.ratio}:1)`);
    assert.ok(c.ratio >= 4.5);
  }
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('13. All exported arrays and palette objects are frozen against accidental mutation', () => {
  assert.equal(Object.isFrozen(CONTRIBUTOR_MUSEUMS), true);
  assert.equal(Object.isFrozen(CATALOG_RECORDS), true);
  assert.equal(Object.isFrozen(LIVE_MNCOLLECTIONS_AUDIT), true);
  assert.equal(Object.isFrozen(WCAG_CONTRAST_CHECKS), true);
});

test('14. Zero hardcoded local paths, credentials, or external CDN URLs in demo corpus', () => {
  const blob = JSON.stringify({ CONTRIBUTOR_MUSEUMS, CATALOG_RECORDS, LIVE_MNCOLLECTIONS_AUDIT });
  assert.ok(!/C:\\Users|127\.0\.0\.1|localhost|cdn\.|unpkg\./i.test(blob));
});
