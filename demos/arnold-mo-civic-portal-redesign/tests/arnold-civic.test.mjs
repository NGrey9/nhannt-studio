import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CMS_ROLES,
  CMS_WORKFLOW_QUEUE,
  LIVE_ARNOLD_AUDIT,
  MUNICIPAL_SERVICES,
  PALETTE,
  PUBLIC_RECORDS,
  WCAG_CONTRAST_CHECKS,
  buildMunicipalJsonLd,
  calculateArnoldThreeYearTco,
  contrastRatio,
  escapeHtml,
  filterMunicipalServices,
  filterPublicRecords,
  getCmsRoleSummary,
  resolveArnoldRedirect
} from '../engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = path.resolve(__dirname, '..');

test('1. Municipal catalog covers 9 core Arnold services, 6 public records, 4 CMS roles & 6 live audit findings', () => {
  assert.equal(MUNICIPAL_SERVICES.length, 9);
  assert.equal(PUBLIC_RECORDS.length, 6);
  assert.equal(CMS_ROLES.length, 4);
  assert.equal(CMS_WORKFLOW_QUEUE.length, 4);
  assert.equal(LIVE_ARNOLD_AUDIT.length, 6);
});

test('2. Service filter accurately filters by resident keyword and task category', () => {
  const pay = filterMunicipalServices({ q: 'tyler' });
  assert.equal(pay.length, 1);
  assert.equal(pay[0].id, 'pay-utility-permits');

  const permits = filterMunicipalServices({ category: 'Pay & Permits' });
  assert.equal(permits.length, 3);

  const parks = filterMunicipalServices({ q: 'pool', category: 'Parks & Rec' });
  assert.equal(parks.length, 1);
});

test('3. Service & public records filters guard nullish/hostile queries without false "undefined" matches', () => {
  assert.equal(filterMunicipalServices(null).length, 9);
  assert.equal(filterMunicipalServices({ q: { toString: 'boom' }, category: 42 }).length, 9);
  assert.equal(filterPublicRecords(null).length, 6);
  assert.equal(filterPublicRecords({ q: 'undefined' }).length, 0);
  assert.equal(filterPublicRecords({ body: 'City Council', type: 'Agenda' }).length, 1);
});

test('4. CMS governance simulator enforces central PIO oversight vs departmental scoped queues', () => {
  const pio = getCmsRoleSummary('pio-admin');
  assert.equal(pio.role.mfaEnforced, true);
  assert.equal(pio.queueCount, 4);

  const parks = getCmsRoleSummary('parks-editor');
  assert.equal(parks.role.id, 'parks-editor');
  assert.ok(parks.queueCount < pio.queueCount);

  const fallback = getCmsRoleSummary({ bad: true });
  assert.equal(fallback.role.id, 'pio-admin');
});

test('5. 301 Redirect resolver rescues all 7 live arnoldmo.org 404 paths and upgrades /pay/', () => {
  const cases = [
    ['/online-payments/', '/services/online-payments/'],
    ['/pay', '/services/online-payments/'],
    ['/agendas/', '/government/agendas-minutes/'],
    ['/minutes/', '/government/agendas-minutes/'],
    ['/permits/', '/services/permits-zoning/'],
    ['/jobs/', '/careers/'],
    ['/calendar/', '/events/'],
    ['/residents/', '/services/']
  ];
  for (const [src, dst] of cases) {
    const res = resolveArnoldRedirect(src);
    assert.equal(res.status, 301, `Expected 301 for ${src}`);
    assert.equal(res.target, dst);
    assert.equal(res.blocked, false);
  }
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
    '',
    null,
    { toString: 'boom' }
  ]) {
    const res = resolveArnoldRedirect(evil);
    assert.equal(res.blocked, true, `Failed to block: ${typeof evil === 'string' ? evil : typeof evil}`);
    assert.equal(res.status, 400);
    assert.equal(res.target, '/');
  }
});

test('7. Sec. 5.D 3-Year TCO calculator computes exact municipal base totals and savings vs Gov SaaS', () => {
  const t = calculateArnoldThreeYearTco();
  assert.equal(t.oneTimeImplementationUsd, 32400);
  assert.equal(t.annualRecurringUsd, 3020);
  assert.equal(t.year1RecurringUsd, 3020);
  assert.equal(t.year2RecurringUsd, 3020);
  assert.equal(t.year3RecurringUsd, 3020);
  assert.equal(t.totalThreeYearCostUsd, 41460);
  assert.equal(t.threeYearSavingsVsSaasUsd, 50540);
  assert.equal(t.proprietaryLicenseUsd, 0);
});

test('8. 3-Year TCO calculator clamps NaN, Infinity, empty strings, symbols, null-proto & hostile objects safely', () => {
  const np = Object.create(null);
  np.oneTimeImplementationUsd = '   ';
  for (const bad of [
    null,
    undefined,
    np,
    { oneTimeImplementationUsd: Infinity, annualHostingUsd: Symbol('x') },
    { oneTimeImplementationUsd: { toString: 'boom' }, annualMaintenanceUsd: { valueOf: () => { throw new Error('boom'); } } }
  ]) {
    const t = calculateArnoldThreeYearTco(bad);
    assert.ok(Number.isFinite(t.totalThreeYearCostUsd));
    assert.ok(t.oneTimeImplementationUsd >= 15000 && t.oneTimeImplementationUsd <= 120000);
  }
});

test('9. Municipal JSON-LD is valid JSON, escapes "<", and contains City of Arnold GovernmentOrganization schema', () => {
  const raw = buildMunicipalJsonLd();
  assert.ok(!raw.includes('<'));
  const parsed = JSON.parse(raw);
  assert.equal(parsed['@type'], 'GovernmentOrganization');
  assert.equal(parsed.url, 'https://www.arnoldmo.org/');
  assert.equal(parsed.address.postalCode, '63010');
});

test('10. HTML escaping neutralizes XSS payloads and rejects non-strings cleanly', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>&\''), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;&amp;&#39;');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml({ evil: true }), '');
});

test('11. Every DOJ ADA Title II / WCAG 2.2 AA palette pairing passes >= 4.5:1 mathematically', () => {
  assert.equal(WCAG_CONTRAST_CHECKS.length, 7);
  for (const c of WCAG_CONTRAST_CHECKS) {
    assert.equal(c.passAA, true, `Failed AA: ${c.label} (${c.ratio}:1)`);
    assert.ok(c.ratio >= 4.5);
  }
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('12. All exported municipal datasets and palette objects are deeply frozen against mutation', () => {
  assert.ok(Object.isFrozen(PALETTE));
  assert.ok(Object.isFrozen(MUNICIPAL_SERVICES));
  assert.ok(Object.isFrozen(MUNICIPAL_SERVICES[0]));
  assert.ok(Object.isFrozen(PUBLIC_RECORDS));
  assert.ok(Object.isFrozen(CMS_ROLES));
  assert.ok(Object.isFrozen(LIVE_ARNOLD_AUDIT));
  assert.ok(Object.isFrozen(WCAG_CONTRAST_CHECKS));
});

test('13. Redirect map ignores inherited Object.prototype keys like constructor and __proto__', () => {
  for (const protoKey of ['/constructor', '/toString', '/__proto__', '/valueOf']) {
    const res = resolveArnoldRedirect(protoKey);
    assert.equal(res.matched, false);
    assert.equal(res.status, 200);
  }
});

test('14. Zero hardcoded local paths or external CDN URLs inside demo corpus', () => {
  for (const rel of ['index.html', 'styles.css', 'app.mjs', 'engine.mjs']) {
    const txt = fs.readFileSync(path.join(DEMO_DIR, rel), 'utf8');
    assert.equal(/C:\\Users|\/Users\/|googleapis\.com|unpkg\.com|jsdelivr\.net|cdnjs\.cloudflare\.com/i.test(txt), false, `Leak in ${rel}`);
  }
});
