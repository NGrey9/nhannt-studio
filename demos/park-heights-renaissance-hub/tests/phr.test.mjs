import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHR_AUDIT_BASELINE,
  PHR_I18N,
  PHR_IMPACT_PILLARS,
  PHR_EVENTS_MEDIA,
  PHR_PALETTE_AUDIT,
  PHR_SITEMAP_TEMPLATES,
  PHR_REDIRECT_RULES,
  computeContrastRatio,
  evaluateWcag,
  resolvePhrRedirect,
  filterEventsMedia,
  sanitizeCsvCell,
  exportEventsCsv,
  validateIntakeSubmission,
  calculatePhrPricing,
  buildPhrJsonLd
} from '../engine.mjs';

test('1. Live boldnewheights.org empirical audit baseline invariants match verified Dec 27, 2026 scan', () => {
  assert.equal(PHR_AUDIT_BASELINE.livePagesCount, 63);
  assert.equal(PHR_AUDIT_BASELINE.livePostsCount, 89);
  assert.equal(PHR_AUDIT_BASELINE.liveMediaCount, 1132);
  assert.equal(PHR_AUDIT_BASELINE.homepageH1Count, 0);
  assert.equal(PHR_AUDIT_BASELINE.owaspHeadersPresent, 1);
  assert.equal(PHR_AUDIT_BASELINE.owaspHeadersTotal, 6);
  assert.equal(PHR_AUDIT_BASELINE.ga4TagsDetected, 0);
  assert.equal(PHR_AUDIT_BASELINE.auditedImagesTotal, 106);
  assert.equal(PHR_AUDIT_BASELINE.auditedImagesEmptyAlt, 61);
});

test('2. Multilingual architecture store covers EN, ES, and FR cleanly (RFP Sec. F)', () => {
  for (const code of ['en', 'es', 'fr']) {
    assert.equal(PHR_I18N[code].langCode, code);
    assert.ok(PHR_I18N[code].heroTitle.length > 15);
    assert.ok(PHR_I18N[code].ctaDonate.length > 10);
    assert.equal(Object.keys(PHR_I18N[code].tabs).length, 5);
  }
});

test('3. Exact WCAG 2.1 (0.04045 threshold) contrast math catches all 4 failing live Elementor colors', () => {
  assert.equal(computeContrastRatio('#498B3B', '#FFFFFF'), 4.17);
  assert.equal(computeContrastRatio('#039FBE', '#FFFFFF'), 3.13);
  assert.equal(computeContrastRatio('#FFB100', '#FFFFFF'), 1.82);
  assert.equal(computeContrastRatio('#CBFF8C', '#FFFFFF'), 1.15);
  assert.equal(computeContrastRatio('#231F20', '#FFFFFF'), 16.30);

  // Calibrated tokens all pass WCAG 2.2 AA normal (>= 4.5:1) or AAA (>= 7.0:1)
  assert.equal(computeContrastRatio('#2E6B24', '#FFFFFF'), 6.47);
  assert.equal(computeContrastRatio('#02687D', '#FFFFFF'), 6.40);
  assert.equal(computeContrastRatio('#8A5400', '#FFFFFF'), 6.27);
  assert.equal(computeContrastRatio('#CBFF8C', '#0B4B44'), 8.66);
  assert.equal(computeContrastRatio('#0B4B44', '#FFFFFF'), 9.98);
  assert.equal(computeContrastRatio('#681D78', '#FFFFFF'), 10.32);
  assert.equal(computeContrastRatio('#B3430B', '#FFFFFF'), 5.64);
});

test('4. Palette calibration table guarantees every calibrated token passes AA Normal', () => {
  assert.equal(PHR_PALETTE_AUDIT.length, 7);
  for (const row of PHR_PALETTE_AUDIT) {
    assert.equal(row.calibratedEval.aaNormal, true, `${row.token} failed calibrated AA`);
  }
  const failingLive = PHR_PALETTE_AUDIT.filter(r => !r.liveEval.aaNormal);
  assert.equal(failingLive.length, 5); // 4 live Elementor post-9.css tokens + RFP Cover Orange #E8641B
});

test('5. Sitemap consolidation explicitly models 10 reusable WordPress templates summing exactly to 28–36 pages', () => {
  assert.equal(PHR_SITEMAP_TEMPLATES.length, 10);
  assert.equal(PHR_IMPACT_PILLARS.length, 6);
  let minSum = 0;
  let maxSum = 0;
  for (const row of PHR_SITEMAP_TEMPLATES) {
    const clean = row.pages.split('+')[0].trim();
    const parts = clean.split('–').map(Number);
    minSum += parts[0];
    maxSum += parts[parts.length - 1];
  }
  assert.equal(minSum, 28);
  assert.equal(maxSum, 36);
});

test('6. Hardened 301 redirect resolver rescues all 3 live canonical-guess misdirects', () => {
  const rHousing = resolvePhrRedirect('/housing/');
  assert.equal(rHousing.allowed, true);
  assert.equal(rHousing.status, 301);
  assert.equal(rHousing.target, '/housing-development/');

  const rAbout = resolvePhrRedirect('/about/');
  assert.equal(rAbout.target, '/about-us/');

  const rFr = resolvePhrRedirect('/fr/');
  assert.equal(rFr.target, '/fr/accueil/');
});

test('7. Hardened 301 redirect resolver rescues all 16 live 404 routes + typo slug', () => {
  const routes = [
    ['/privacy-policy/', '/legal/privacy-policy/'],
    ['/terms/', '/legal/terms-and-conditions/'],
    ['/accessibility/', '/legal/accessibility-statement/'],
    ['/accessibility-statement/', '/legal/accessibility-statement/'],
    ['/volunteer/', '/support-phr/volunteer/'],
    ['/partner/', '/support-phr/partnerships/'],
    ['/support-phr/', '/support-our-organization/'],
    ['/grants/', '/gemgrant/'],
    ['/fellowship/', '/gemgrant/'],
    ['/spider-anderson-fest/', '/events/spider-anderson-fest/'],
    ['/our-team/', '/about-us/leadership/'],
    ['/leadership/', '/about-us/leadership/'],
    ['/initiatives/', '/impact-initiatives/'],
    ['/press/', '/media-room/'],
    ['/contact-us/', '/contact/'],
    ['/es/', '/es/inicio/'],
    ['/2026-impact-gala/2026-impact-gala-souvenir-journal-ad-request-from/', '/2026-impact-gala/souvenir-journal-ad-request-form/']
  ];
  for (const [src, dst] of routes) {
    const res = resolvePhrRedirect(src);
    assert.equal(res.allowed, true, `Failed rescue for ${src}`);
    assert.equal(res.status, 301);
    assert.equal(res.target, dst);
  }
  assert.equal(Object.keys(PHR_REDIRECT_RULES).length, 20);
});

test('8. Adversarial redirect vectors (open redirects, double-encoding, smuggling, traversal) all fail closed', () => {
  const attacks = [
    'https://evil.com/phish',
    'http://evil.com',
    '//evil.com/path',
    '/\\evil.com',
    '\\evil.com',
    'javascript:alert(1)',
    '/housing/../../etc/passwd',
    '/%252f%252fevil.com',
    '/%252e%252e/admin',
    '/%2e%2e/wp-config.php',
    '/housing%0d%0aSet-Cookie:pwn=1',
    '/housing\x00.png',
    '/%2f%2fevil.com',
    '/https://evil.com',
    '   ',
    ''
  ];
  for (const payload of attacks) {
    const res = resolvePhrRedirect(payload);
    assert.equal(res.allowed, false, `Attack payload was NOT blocked: ${JSON.stringify(payload)}`);
    assert.equal(res.status, 400);
  }
  assert.equal(resolvePhrRedirect('/%252f%252fevil.com').code, 'REJECTED_DOUBLE_ENCODING');
  assert.equal(resolvePhrRedirect('/toString').code, 'PASSTHROUGH_INTERNAL');
  assert.equal(resolvePhrRedirect('/constructor').code, 'PASSTHROUGH_INTERNAL');
});

test('9. Events & Media filter returns exact subset for query, type, and pillar', () => {
  const summit = filterEventsMedia(PHR_EVENTS_MEDIA, { query: 'Summit', type: 'Event' });
  assert.equal(summit.length, 1);
  assert.equal(summit[0].date, '2027-01-28');

  const housing = filterEventsMedia(PHR_EVENTS_MEDIA, { pillar: 'Housing Development' });
  assert.equal(housing.length, 2);
});

test('10. OWASP CSV formula injection guard neutralizes leading =, +, -, @, tab, CR, and whitespace-prefixed formulas', () => {
  const dangerous = [
    '=CMD|"/C calc"!A0',
    '+1+1',
    '-2+3',
    '@SUM(1+1)',
    '\t=1+1',
    '\r=1+1',
    '   =HYPERLINK("http://evil")',
    '  +cmd',
    '  -1',
    '  @evil'
  ];
  for (const cell of dangerous) {
    const out = sanitizeCsvCell(cell);
    assert.ok(out.startsWith(`"'`), `Formula payload not neutralized: ${out}`);
  }
  const csv = exportEventsCsv(PHR_EVENTS_MEDIA);
  assert.ok(csv.includes('Impact Summit'));
  assert.equal(csv.split('\r\n').length, PHR_EVENTS_MEDIA.length + 1);
});

test('11. Accessible intake validator enforces required fields and consent', () => {
  const bad = validateIntakeSubmission({ name: 'A', email: 'not-an-email', message: 'short', consentChecked: false });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.message);
  assert.ok(bad.errors.consent);

  const good = validateIntakeSubmission({
    name: 'Jordan Brooks',
    email: 'jbrooks@baltimorepartner.org',
    inquiryType: 'Grant / Sponsorship Proposal',
    department: 'Community Partnerships',
    message: 'Interested in sponsoring the 2027 Park Heights Impact Summit.',
    attachmentName: 'sponsorship_deck.pdf',
    attachmentBytes: 512000,
    consentChecked: true
  });
  assert.equal(good.valid, true);
  assert.equal(good.retentionPolicy.retentionWindowDays, 365);
});

test('12. Secure file upload validator blocks executables, double extensions, SVG/HTML XSS, path traversal & >10MB', () => {
  const base = {
    name: 'Jordan Brooks',
    email: 'jbrooks@baltimorepartner.org',
    message: 'Submitting community partnership documentation for review.',
    consentChecked: true
  };
  const blockedFiles = [
    ['shell.php', 1024],
    ['payload.php.pdf', 1024],
    ['xss.svg', 1024],
    ['page.html', 1024],
    ['../etc/passwd.pdf', 1024],
    ['script.js.png', 1024],
    ['huge.pdf', 11 * 1024 * 1024]
  ];
  for (const [attachmentName, attachmentBytes] of blockedFiles) {
    const res = validateIntakeSubmission({ ...base, attachmentName, attachmentBytes });
    assert.equal(res.valid, false, `Dangerous upload was allowed: ${attachmentName}`);
    assert.ok(res.errors.attachment);
  }
});

test('13. Exact RFP Page 9 3-category pricing math (Base + Enhancements + Ongoing Maintenance)', () => {
  const baseOnly = calculatePhrPricing({ selectedEnhancements: [], carePlan: 'none', hosting: 'existing', years: 3 });
  assert.equal(baseOnly.baseDays, 48);
  assert.equal(baseOnly.baseFee, 28800);
  assert.equal(baseOnly.enhancementsTotal, 0);
  assert.equal(baseOnly.annualOngoing, 0);
  assert.equal(baseOnly.multiYearTotal, 28800);

  const recommended = calculatePhrPricing({ selectedEnhancements: ['e5_support60'], carePlan: 'annual', hosting: 'existing', years: 3 });
  assert.equal(recommended.enhancementsTotal, 1500);
  assert.equal(recommended.annualOngoing, 2700);
  assert.equal(recommended.year1Total, 33000);
  assert.equal(recommended.multiYearTotal, 38400);

  const fullStack = calculatePhrPricing({
    selectedEnhancements: ['e1_motion', 'e2_copy', 'e3_i18n', 'e4_media', 'e5_support60'],
    carePlan: 'monthly',
    hosting: 'managed',
    years: 3
  });
  assert.equal(fullStack.enhancementsTotal, 12300);
  assert.equal(fullStack.annualOngoing, 3480);
  assert.equal(fullStack.multiYearTotal, 28800 + 12300 + 3480 * 3);

  // Prototype-key injection defense (Object.hasOwn guard)
  const protoProbe = calculatePhrPricing({ carePlan: 'toString', hosting: 'constructor', years: 3 });
  assert.equal(Number.isFinite(protoProbe.annualOngoing), true);
  assert.equal(protoProbe.annualOngoing, 0);
  assert.equal(protoProbe.year1Total, 28800);
  assert.equal(protoProbe.multiYearTotal, 28800);
});

test('14. Structured NGO JSON-LD carries verified PHR identity, Baltimore address, EN/ES/FR languages & Network for Good', () => {
  const ld = buildPhrJsonLd();
  assert.equal(ld['@type'], 'NGO');
  assert.equal(ld.url, 'https://boldnewheights.org');
  assert.equal(ld.address.postalCode, '21215');
  assert.deepEqual(ld.availableLanguage, ['English', 'Spanish', 'French']);
  assert.ok(ld.sameAs[0].includes('30977-phr-website'));
});
