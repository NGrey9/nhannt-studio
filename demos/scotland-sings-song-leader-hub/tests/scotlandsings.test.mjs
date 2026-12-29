import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BRAND_PALETTE_AUDIT,
  DELIVERY_STAGES,
  ILLUSTRATIVE_SONG_LEADERS,
  INITIAL_EVENTS,
  LIVE_SITE_AUDIT,
  MAX_VISITED_NODES,
  buildDirectoryCsv,
  calculateProposalBudget,
  calculateStripeBookingTotals,
  calculateSwdV4Carbon,
  contrastRatio,
  extractScottishOutcode,
  filterSongLeaders,
  neutralizeCsvCell,
  projectMemberProfile,
  transitionModerationState,
  validateMigrationPath,
  validateSubmissionPayload
} from '../engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(__dirname, '..');

test('1. Empirical live-site audit baseline captures sing.lovemusic.org.uk & scotlandsings.org.uk facts', () => {
  assert.equal(LIVE_SITE_AUDIT.contentInventory.pages, 71);
  assert.equal(LIVE_SITE_AUDIT.contentInventory.posts, 12);
  assert.equal(LIVE_SITE_AUDIT.contentInventory.mediaAttachments, 204);
  assert.equal(LIVE_SITE_AUDIT.accessibilityAndSeo.homepageH1Count, 0);
  assert.equal(LIVE_SITE_AUDIT.securityHeaders.presentCount, 0);
  assert.equal(LIVE_SITE_AUDIT.currentDomainRedirect.status, 301);
  assert.equal(LIVE_SITE_AUDIT.homepagePayloadBytes.cssTotal, 496500);
});

test('2. Scottish postcode outcode geocoder strips inward street codes & blocks non-Scottish prefixes', () => {
  const full = extractScottishOutcode('eh1 3dg');
  assert.equal(full.ok, true);
  assert.equal(full.outcode, 'EH1');
  assert.equal(full.region, 'Edinburgh & Lothians');
  assert.equal(full.privacyStripped, true);
  assert.equal(full.fullPostcodeStored, false);

  const outOnly = extractScottishOutcode('HS1');
  assert.equal(outOnly.ok, true);
  assert.equal(outOnly.outcode, 'HS1');
  assert.equal(outOnly.privacyStripped, false);

  const shetland = extractScottishOutcode('ZE1 0AA');
  assert.equal(shetland.ok, true);
  assert.equal(shetland.area, 'ZE');

  const london = extractScottishOutcode('SW1A 1AA');
  assert.equal(london.ok, false);
  assert.equal(london.code, 'NON_SCOTTISH_POSTCODE');

  const invalid = extractScottishOutcode('NOT A CODE!!');
  assert.equal(invalid.ok, false);
  assert.equal(invalid.code, 'INVALID_SCOTTISH_POSTCODE');
});

test('3. Fail-closed Public vs. Member RBAC hides deputising & contact fields and blocks filter side-channels', () => {
  const pub = projectMemberProfile(ILLUSTRATIVE_SONG_LEADERS[0], 'public');
  assert.equal(pub.visibilityTier, 'public');
  assert.equal('deputisingStatus' in pub, false);
  assert.equal('memberContact' in pub, false);
  assert.equal('mailingTopics' in pub, false);

  // Unknown role fails closed to public
  const unknown = projectMemberProfile(ILLUSTRATIVE_SONG_LEADERS[0], 'superadmin');
  assert.equal(unknown.visibilityTier, 'public');
  assert.equal('deputisingStatus' in unknown, false);

  const mem = projectMemberProfile(ILLUSTRATIVE_SONG_LEADERS[0], 'member');
  assert.equal(mem.visibilityTier, 'member');
  assert.equal(mem.deputisingStatus, 'Available for cover');

  // Side-channel test: deputisingOnly MUST NOT filter results in public mode
  const pubFiltered = filterSongLeaders(ILLUSTRATIVE_SONG_LEADERS, { deputisingOnly: true }, 'public');
  const memFiltered = filterSongLeaders(ILLUSTRATIVE_SONG_LEADERS, { deputisingOnly: true }, 'member');
  assert.equal(pubFiltered.length, ILLUSTRATIVE_SONG_LEADERS.length);
  assert.ok(memFiltered.length < ILLUSTRATIVE_SONG_LEADERS.length);
  assert.ok(memFiltered.every((m) => m.deputisingStatus === 'Available for cover'));
});

test('4. Multi-criteria Song Leader directory filtering narrows by region, experience, genre & keyword', () => {
  const gaelic = filterSongLeaders(ILLUSTRATIVE_SONG_LEADERS, { genre: 'Scots & Gaelic Trad', query: 'Inverness' }, 'public');
  assert.equal(gaelic.length, 1);
  assert.equal(gaelic[0].outcode, 'IV1');

  const emerging = filterSongLeaders(ILLUSTRATIVE_SONG_LEADERS, { experience: 'Emerging' }, 'member');
  assert.equal(emerging.length, 2);
});

test('5. Events moderation state machine & Stripe UK charity payment totals', () => {
  const pending = INITIAL_EVENTS.find((e) => e.moderationState === 'pending');
  assert.ok(pending);
  const approved = transitionModerationState(pending, 'approve');
  assert.equal(approved.moderationState, 'published');
  assert.throws(() => transitionModerationState(pending, 'delete_all'), /Unsupported moderation action/);

  const freeMem = calculateStripeBookingTotals({ unitPriceGbp: 35, quantity: 2, isScotlandSingsMember: true });
  assert.equal(freeMem.grossGbp, 0);
  assert.equal(freeMem.stripeFeeGbp, 0);

  const paid = calculateStripeBookingTotals({ unitPriceGbp: 35, quantity: 2, isScotlandSingsMember: false, stripeCharityRate: true });
  assert.equal(paid.grossGbp, 70);
  assert.equal(paid.stripeFeeGbp, 1.04); // 70 * 0.012 + 0.20
  assert.equal(paid.netToLoveMusicGbp, 68.96);

  assert.throws(() => calculateStripeBookingTotals({ unitPriceGbp: -5, quantity: 1 }), RangeError);
  assert.throws(() => calculateStripeBookingTotals({ unitPriceGbp: 20, quantity: 1.5 }), RangeError);
});

test('6. Sustainable Web Design v4 (SWD v4) carbon model proves >75% reduction on custom WP Block Theme', () => {
  const current = calculateSwdV4Carbon({
    bytesPerPage: LIVE_SITE_AUDIT.homepagePayloadBytes.estimatedTotalBytes,
    monthlyPageviews: 6000,
    greenHosted: true
  });
  const proposed = calculateSwdV4Carbon({
    bytesPerPage: LIVE_SITE_AUDIT.proposedTargetBytes.totalBytes,
    monthlyPageviews: 6000,
    greenHosted: true
  });

  assert.ok(proposed.gramsPerFirstView < current.gramsPerFirstView * 0.25);
  assert.equal(proposed.rating, 'A+');
  assert.ok(proposed.annualKgCo2 < current.annualKgCo2);

  // Bounds validation
  assert.throws(() => calculateSwdV4Carbon({ bytesPerPage: 0 }), RangeError);
  assert.throws(() => calculateSwdV4Carbon({ bytesPerPage: 1000, returnVisitorRatio: 1.5 }), RangeError);
  assert.throws(() => calculateSwdV4Carbon({ bytesPerPage: NaN }), RangeError);
});

test('7. Exact WCAG 2.1 (0.04045 threshold) confirms live brand failures and AA/AAA calibrated tokens', () => {
  const liveAmber = contrastRatio('#d67711', '#ffffff');
  const liveGold = contrastRatio('#f2c912', '#ffffff');
  const liveMagenta = contrastRatio('#e2148d', '#ffffff');
  assert.ok(liveAmber < 4.5, `Expected #d67711 to fail AA, got ${liveAmber}`);
  assert.ok(liveGold < 3.0, `Expected #f2c912 to fail even large AA, got ${liveGold}`);
  assert.ok(liveMagenta < 4.5, `Expected #e2148d to fail AA, got ${liveMagenta}`);

  for (const row of BRAND_PALETTE_AUDIT) {
    assert.ok(row.calibratedRatio >= 4.5, `${row.token} calibrated ratio too low: ${row.calibratedRatio}`);
  }
  assert.ok(contrastRatio('#015472', '#ffffff') >= 7.0);
  assert.ok(contrastRatio('#990c5e', '#ffffff') >= 7.0);
});

test('8. Budget & non-VAT-registered charity economics stay within £10k-£15k cap and sum to 100%', () => {
  const core = calculateProposalBudget();
  assert.equal(core.coreFixedGbp, 12000);
  assert.equal(core.withinBudget, true);
  assert.equal(core.headroomBelowCapGbp, 3000);
  assert.equal(core.supplierChargedUkVatGbp, 0);
  assert.equal(core.ukAgencyNetAtCap, 12500);

  const schedSum = core.paymentSchedule.reduce((acc, m) => acc + m.amountGbp, 0);
  assert.equal(schedSum, core.oneTimeTotalGbp);

  const fullOpt = calculateProposalBudget({ includePhase2GroupsFinder: true, includeGaelicUiPack: true, slaTier: 'priority' });
  assert.equal(fullOpt.oneTimeTotalGbp, 14400);
  assert.equal(fullOpt.withinBudget, true);
  assert.equal(fullOpt.slaAnnualGbp, 1800);
  assert.equal(DELIVERY_STAGES.length, 10);
});

test('9. Migration 301 path guard blocks 30/30 adversarial attacks including pre-decode %2f/%5c and pass-1 %25', () => {
  const attacks = [
    '',
    ' ',
    '/events/\x00admin',
    '\n/events/',
    '/events/\r\nSet-Cookie:a=1',
    '/events/\tbad',
    '/events\\..\\wp-config.php',
    '\\etc\\passwd',
    '/%2fetc/passwd',
    '/%2F..%2Fwp-config.php',
    '/events/%5csecret',
    '/events/%5C..%5Cdb',
    '/%252e%252e/etc/passwd',
    '/%252fadmin',
    '/%255cwin.ini',
    '/%E0%A4%A',
    '/..',
    '/../wp-config.php',
    '/events/../../etc/passwd',
    '/./hidden',
    '//evil.example/phish',
    'https://evil.example/a',
    'javascript:alert(1)',
    'file:///etc/passwd',
    'C:/Windows/System32',
    'events/no-leading-slash',
    '/events/?redirect=https://evil.example',
    '/events/#fragment',
    '/events/<script>alert(1)</script>',
    '/events/space in slug'
  ];
  assert.equal(attacks.length, 30);
  for (const atk of attacks) {
    const res = validateMigrationPath(atk);
    assert.equal(res.ok, false, `Attack should be blocked: ${JSON.stringify(atk)}`);
  }

  const valid = validateMigrationPath('/resources/songbook-2026/');
  assert.equal(valid.ok, true);
  assert.equal(valid.targetUrl, 'https://scotlandsings.org.uk/resources/songbook-2026/');
});

test('10. Bounded-visit (<=2,000) active-stack DAG-safe PII validator catches cycles, depth >16, __proto__ & UK PII', () => {
  // Clean DAG with shared object reference MUST pass (no false cycle)
  const sharedTag = { label: 'Gaelic Trad' };
  const cleanDag = { a: sharedTag, b: sharedTag, outcode: 'EH1' };
  assert.equal(validateSubmissionPayload(cleanDag, { mode: 'public' }).ok, true);

  // True cycle MUST fail
  const cyclic = { name: 'Loop' };
  cyclic.self = cyclic;
  const cycRes = validateSubmissionPayload(cyclic, { mode: 'public' });
  assert.equal(cycRes.ok, false);
  assert.ok(cycRes.findings.some((f) => f.code === 'CIRCULAR_REFERENCE'));

  // Depth > 16 MUST fail
  let deep = { leaf: 'ok' };
  for (let i = 0; i < 18; i += 1) deep = { child: deep };
  const deepRes = validateSubmissionPayload(deep, { mode: 'public' });
  assert.equal(deepRes.ok, false);
  assert.ok(deepRes.findings.some((f) => f.code === 'DEPTH_LIMIT_EXCEEDED'));

  // Prototype pollution via JSON.parse MUST fail
  const protoPayload = JSON.parse('{"__proto__":{"polluted":true},"name":"Test"}');
  const protoRes = validateSubmissionPayload(protoPayload, { mode: 'public' });
  assert.equal(protoRes.ok, false);
  assert.ok(protoRes.findings.some((f) => f.code === 'PROTOTYPE_POLLUTION'));

  // Public PII leaks: email, UK phone, full inward postcode
  const piiRes = validateSubmissionPayload(
    { bio: 'Email singer@example.org or 07700 900123 at EH1 3DG' },
    { mode: 'public' }
  );
  assert.equal(piiRes.ok, false);
  const codes = piiRes.findings.map((f) => f.code);
  assert.ok(codes.includes('PII_EMAIL_IN_PUBLIC_VIEW'));
  assert.ok(codes.includes('PII_UK_PHONE_IN_PUBLIC_VIEW'));
  assert.ok(codes.includes('PII_FULL_POSTCODE_IN_PUBLIC_VIEW'));
});

test('11. Payload validator enforces MAX_VISITED_NODES=2000 DoS cap on wide DAG/fan-out graphs', () => {
  let node = { v: 1 };
  for (let i = 0; i < 13; i += 1) {
    node = { left: node, right: node }; // 2^13 = 8,192 reachable nodes at depth 13
  }
  const res = validateSubmissionPayload(node, { mode: 'public' });
  assert.equal(res.ok, false);
  assert.ok(res.findings.some((f) => f.code === 'NODE_BUDGET_EXCEEDED'));
  assert.ok(res.visitedNodes <= MAX_VISITED_NODES + 5);
});

test('12. OWASP CSV neutralizer sanitizes 11/11 formula-injection vectors and respects RBAC columns', () => {
  const vectors = [
    '=cmd|\' /C calc\'!A0',
    '+1+1',
    '-2+3',
    '@SUM(A1:A10)',
    '\t=1+1',
    '\r=1+1',
    '  =HYPERLINK("http://evil")',
    ' +2*3',
    ' -10',
    ' @A1',
    '=IMPORTXML("http://evil","/")'
  ];
  assert.equal(vectors.length, 11);
  for (const v of vectors) {
    const out = neutralizeCsvCell(v);
    assert.ok(out.startsWith('"\''), `Expected leading apostrophe quote for ${JSON.stringify(v)}, got ${out}`);
  }

  const pubCsv = buildDirectoryCsv(ILLUSTRATIVE_SONG_LEADERS.slice(0, 2), 'public');
  assert.equal(pubCsv.includes('Deputising Status'), false);
  const memCsv = buildDirectoryCsv(ILLUSTRATIVE_SONG_LEADERS.slice(0, 2), 'member');
  assert.equal(memCsv.includes('Deputising Status'), true);
});

test('13. Zero external CDN dependencies, zero fonts.googleapis, and clean en-GB semantic HTML', () => {
  const html = fs.readFileSync(path.join(demoDir, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(demoDir, 'styles.css'), 'utf8');
  assert.equal(/https?:\/\/(cdn|unpkg|jsdelivr|fonts\.googleapis|fonts\.gstatic)/i.test(html), false);
  assert.equal(/https?:\/\/(cdn|unpkg|jsdelivr|fonts\.googleapis|fonts\.gstatic)/i.test(css), false);
  assert.equal(/<html[^>]+lang="en-GB"/.test(html), true);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.equal(/class="skip-link"/.test(html), true);
  assert.equal(/\.rail-sep\s*\{\s*display:\s*none;/.test(css), true);
});

test('14. Every illustrative song leader maps cleanly to a valid Scottish outcode centroid', () => {
  for (const leader of ILLUSTRATIVE_SONG_LEADERS) {
    const geo = extractScottishOutcode(leader.outcode);
    assert.equal(geo.ok, true, `Leader ${leader.id} outcode ${leader.outcode} failed`);
    assert.equal(geo.fullPostcodeStored, false);
    assert.equal(geo.privacyStripped, false);
  }
});
