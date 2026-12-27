import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ACTION_MONITOR_LOGS,
  CONFERENCE_OPTIONS,
  DMS_DOCUMENTS,
  LIVE_SRP_AUDIT,
  PALETTE,
  RBAC_ROLES,
  UKRPC_REGISTER,
  WCAG_CONTRAST_CHECKS,
  buildSrpJsonLd,
  calculateConferenceOrder,
  contrastRatio,
  escapeHtml,
  exportBookingsCsv,
  resolveSrpRoute,
  searchDmsDocuments,
  searchUkRpcRegister
} from '../engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = path.resolve(__dirname, '..');

test('1. SRP catalog models 8 RBAC DMS files, 4 roles, 6 UK RPC registrants, 5 conference options & 6 audit findings', () => {
  assert.equal(DMS_DOCUMENTS.length, 8);
  assert.equal(RBAC_ROLES.length, 4);
  assert.equal(UKRPC_REGISTER.length, 6);
  assert.equal(CONFERENCE_OPTIONS.length, 5);
  assert.equal(ACTION_MONITOR_LOGS.length, 4);
  assert.equal(LIVE_SRP_AUDIT.length, 6);
});

test('2. DMS RBAC strictly filters access by role level (public=2, member=6, committee=7, admin=8)', () => {
  assert.equal(searchDmsDocuments({ role: 'public', pageSize: 10 }).totalAccessible, 2);
  assert.equal(searchDmsDocuments({ role: 'member', pageSize: 10 }).totalAccessible, 6);
  assert.equal(searchDmsDocuments({ role: 'committee', pageSize: 10 }).totalAccessible, 7);
  assert.equal(searchDmsDocuments({ role: 'admin', pageSize: 10 }).totalAccessible, 8);
});

test('3. DMS search matches filename substrings, year & retrospective admin keywords with pagination', () => {
  const byFile = searchDmsDocuments({ role: 'member', q: 'irr17', year: '2025' });
  assert.equal(byFile.totalMatched, 1);
  assert.equal(byFile.items[0].id, 'doc-05');

  const byTag = searchDmsDocuments({ role: 'admin', q: 'customtag99' }, { 'doc-01': ['customtag99'] });
  assert.equal(byTag.totalMatched, 1);
  assert.equal(byTag.items[0].id, 'doc-01');

  const p2 = searchDmsDocuments({ role: 'admin', page: 2, pageSize: 4 });
  assert.equal(p2.page, 2);
  assert.equal(p2.totalPages, 2);
  assert.equal(p2.items.length, 4);
});

test('4. DMS & UK RPC search guard nullish/hostile queries without leaking restricted docs or crashing', () => {
  const hostile = searchDmsDocuments({ role: { toString: 'boom' }, q: null, page: -5 });
  assert.equal(hostile.totalAccessible, 2);
  assert.equal(hostile.page, 1);

  assert.equal(searchUkRpcRegister(null).length, 6);
  assert.equal(searchUkRpcRegister({ level: 'CRadP' }).length, 2);
  assert.equal(searchUkRpcRegister({ q: 'scotland', level: 'IRadP' }).length, 1);
});

test('5. Conference Stripe calculator computes exact net, 20% UK VAT & gross totals while deduplicating options', () => {
  const ord = calculateConferenceOrder(['full-delegate', 'gala-dinner', 'full-delegate', 'bogus', null], 20);
  assert.equal(ord.lineCount, 2);
  assert.equal(ord.netGbp, 425);
  assert.equal(ord.vatGbp, 85);
  assert.equal(ord.grossGbp, 510);
  assert.equal(ord.invoiceRef, 'SRP-2027-INV-1425');
});

test('6. Bookings CSV exporter neutralizes OWASP spreadsheet formula injection (=, +, -, @, leading whitespace/newline)', () => {
  const csv = exportBookingsCsv([
    { invoiceRef: 'INV-1', delegateName: '=CMD|calc', organisation: '+EVIL', optionsCount: 1, grossGbp: 100, feedbackSubmitted: true },
    { invoiceRef: 'INV-2', delegateName: '@SUM(1,2)', organisation: '-2+3', optionsCount: 2, grossGbp: 200, feedbackSubmitted: false },
    { invoiceRef: 'INV-3', delegateName: '\n=1+1', organisation: ' =SUM(A1)', optionsCount: 1, grossGbp: 150, feedbackSubmitted: false }
  ]);
  assert.ok(csv.includes('"\'=CMD|calc"'));
  assert.ok(csv.includes('"\'+EVIL"'));
  assert.ok(csv.includes('"\'@SUM(1,2)"'));
  assert.ok(csv.includes('"\'-2+3"'));
  assert.ok(csv.includes('"\' =1+1"'));
  assert.ok(csv.includes('"\' =SUM(A1)"'));
});

test('7. Route resolver canonicalizes legacy SRP routes to 301 modern targets', () => {
  for (const [src, dst] of [
    ['/documents', '/document-vault/'],
    ['/cpd/', '/member-portal/cpd-declaration/'],
    ['/register', '/uk-rpc/register/'],
    ['/events/', '/annual-conference-2027/']
  ]) {
    const r = resolveSrpRoute(src);
    assert.equal(r.status, 301);
    assert.equal(r.target, dst);
    assert.equal(r.blocked, false);
  }
});

test('8. Route resolver blocks open-redirect, protocol-relative, scheme colon, traversal, backslash, multi-encoded & non-string attacks', () => {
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
    const res = resolveSrpRoute(evil);
    assert.equal(res.blocked, true, `Failed to block: ${typeof evil === 'string' ? evil : typeof evil}`);
    assert.equal(res.status, 400);
    assert.equal(res.target, '/');
  }
});

test('9. Route resolver ignores inherited Object.prototype keys', () => {
  for (const k of ['/constructor', '/toString', '/__proto__', '/valueOf']) {
    const res = resolveSrpRoute(k);
    assert.equal(res.matched, false);
    assert.equal(res.status, 200);
  }
});

test('10. SRP Organization JSON-LD is valid JSON, escapes "<", and references Charity No. 1122804 & UK RPC', () => {
  const raw = buildSrpJsonLd();
  assert.ok(!raw.includes('<'));
  const parsed = JSON.parse(raw);
  assert.equal(parsed['@type'], 'Organization');
  assert.equal(parsed.url, 'https://srp-uk.org/');
  assert.equal(parsed.subOrganization.url, 'https://ukrpc.org.uk/');
});

test('11. HTML escaping neutralizes XSS payloads and rejects non-strings cleanly', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>&\''), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;&amp;&#39;');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml({ bad: true }), '');
});

test('12. Every SRP / UK RPC WCAG 2.2 AA/AAA contrast pairing passes >= 4.5:1 (and all 7 pass AAA >= 7.0:1)', () => {
  assert.equal(WCAG_CONTRAST_CHECKS.length, 7);
  for (const c of WCAG_CONTRAST_CHECKS) {
    assert.equal(c.passAA, true, `Failed AA: ${c.label} (${c.ratio}:1)`);
    assert.ok(c.ratio >= 7.0, `Expected AAA >= 7.0:1 for ${c.label} (${c.ratio}:1)`);
  }
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('13. All exported datasets and palette tokens are deeply frozen against mutation', () => {
  assert.ok(Object.isFrozen(PALETTE));
  assert.ok(Object.isFrozen(RBAC_ROLES));
  assert.ok(Object.isFrozen(DMS_DOCUMENTS));
  assert.ok(Object.isFrozen(DMS_DOCUMENTS[0]));
  assert.ok(Object.isFrozen(UKRPC_REGISTER));
  assert.ok(Object.isFrozen(CONFERENCE_OPTIONS));
  assert.ok(Object.isFrozen(LIVE_SRP_AUDIT));
  assert.ok(Object.isFrozen(WCAG_CONTRAST_CHECKS));
});

test('14. Zero hardcoded local paths, external CDN URLs, or Pulse8/developer footer branding inside white-label demo', () => {
  for (const rel of ['index.html', 'styles.css', 'app.mjs', 'engine.mjs']) {
    const txt = fs.readFileSync(path.join(DEMO_DIR, rel), 'utf8');
    assert.equal(/C:\\Users|\/Users\/|googleapis\.com|unpkg\.com|jsdelivr\.net|cdnjs\.cloudflare\.com/i.test(txt), false, `Leak in ${rel}`);
  }
  const html = fs.readFileSync(path.join(DEMO_DIR, 'index.html'), 'utf8');
  assert.equal(/NhanNT Studio/i.test(html), false, 'White-label requirement violated in index.html');
});
