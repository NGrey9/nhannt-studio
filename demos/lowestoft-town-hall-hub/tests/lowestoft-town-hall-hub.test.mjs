import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STUDIO_META,
  PALETTE_AUDIT_PAIRS,
  TOWN_HALL_SPACES,
  HERITAGE_DESTINATIONS,
  DELIVERY_STAGES,
  MODES_SAMPLE_ARCHIVE,
  contrastRatio,
  auditPaletteAAA,
  sanitizeCsvCell,
  buildSafeCsv,
  validateBoundedObject,
  isSafeArchivePath,
  isSafeExternalHttpsUrl,
  calculateRoomBooking,
  ingestModesRecord,
  filterModesArchive,
  summarizeLinkHealth,
  planHeritageTrail,
  verifyNlhfDigitalCompliance,
  reconcileTenderBudget,
} from '../engine.mjs';

test('1. WCAG 2.2 AAA exact 0.04045 sRGB palette audit passes 7/7 >= 7.0:1', () => {
  const res = auditPaletteAAA(PALETTE_AUDIT_PAIRS);
  assert.equal(res.total, 7);
  assert.equal(res.aaaCount, 7);
  assert.equal(res.allAAA, true);
  assert.ok(res.minRatio >= 7.0, `Expected minRatio >= 7.0, got ${res.minRatio}`);
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('2. Differential room & catering pricing accurately applies Customer Tier & Time Slot multipliers', () => {
  const commercial = calculateRoomBooking({
    spaceId: 'council-chamber',
    customerTierId: 'commercial',
    timeSlotId: 'full-day',
    cateringId: 'none',
    attendees: 60,
  });
  const charity = calculateRoomBooking({
    spaceId: 'council-chamber',
    customerTierId: 'charity',
    timeSlotId: 'full-day',
    cateringId: 'working-lunch',
    attendees: 20,
  });
  assert.equal(commercial.roomNetGBP, 420); // 240 * 1.75 * 1.0
  assert.equal(charity.roomNetGBP, 210); // 240 * 1.75 * 0.5
  assert.equal(charity.cateringNetGBP, 280); // 14 * 20
  assert.equal(charity.cateringVatGBP, 56); // 20% VAT on catering
  assert.equal(charity.totalGrossGBP, 546);
  assert.equal(charity.rialtasJournalRows.length, 2);
});

test('3. Co-working hot desk clamps attendees to capacity=1 and applies standard VAT code S', () => {
  const desk = calculateRoomBooking({
    spaceId: 'coworking-desk',
    customerTierId: 'commercial',
    timeSlotId: 'half-day',
    cateringId: 'none',
    attendees: 99,
  });
  assert.equal(desk.attendees, 1);
  assert.equal(desk.roomNetGBP, 14);
  assert.equal(desk.roomVatGBP, 2.8);
  assert.equal(desk.rialtasJournalRows[0].NominalCode, '1120');
  assert.equal(desk.rialtasJournalRows[0].VatCode, 'S');
});

test('4. OWASP CSV neutralization blocks all 11 formula-injection vectors & hostile non-primitives', () => {
  const vectors = [
    '=CMD("calc")',
    '+SUM(A1:A2)',
    '-1+1',
    '@SUM(1,2)',
    '\t=1+1',
    '\r=1+1',
    '\n=1+1',
    '   =HYPERLINK("http://evil")',
    '  +2+2',
    ' \t -3',
    '\u0000@evil',
  ];
  assert.equal(vectors.length, 11);
  for (const v of vectors) {
    const out = sanitizeCsvCell(v);
    assert.ok(out.startsWith(`"'`), `Expected leading single-quote neutralization for ${JSON.stringify(v)}, got ${out}`);
  }
  // Hostile non-primitives must never throw
  assert.equal(sanitizeCsvCell(null), '""');
  assert.equal(sanitizeCsvCell(undefined), '""');
  assert.equal(sanitizeCsvCell(Symbol('x')), '"[symbol:x]"');
  assert.equal(sanitizeCsvCell(42n), '"42"');
  const circ = {};
  circ.self = circ;
  assert.equal(sanitizeCsvCell(circ), '"[unserializable]"');
  const csv = buildSafeCsv(['Ref', 'Note'], [{ Ref: '1', Note: '=2+2' }]);
  assert.ok(csv.includes(`"'=2+2"`));
});

test('5. 30/30 path-traversal & URI protocol guard blocks all hostile paths and accepts safe relative paths', () => {
  const hostilePaths = [
    '../etc/passwd',
    '..\\windows\\win.ini',
    'archive/../../secret.pdf',
    '%2e%2e/etc/passwd',
    '%252e%252e/etc/passwd',
    '%2e%2e%2fsecret.webp',
    '..%2f..%2fboot.ini',
    'archive/foo%00.jpg',
    'archive/\0test.png',
    '/etc/passwd',
    '\\server\\share\\file.pdf',
    'C:\\Users\\admin\\file.pdf',
    'C:/Windows/win.ini',
    '~/secrets.pdf',
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)//.jpg',
    'data:text/html,<script>.png',
    'vbscript:msgbox(1).pdf',
    'file:///etc/passwd',
    'http://evil.example/a.jpg',
    'https://evil.example/a.jpg',
    'archive/file.exe',
    'archive/shell.php',
    'archive/script.svg',
    'archive/bad<name>.jpg',
    'archive/bad|pipe.jpg',
    'archive/a/../b.jpg',
    'archive/..',
    '',
    '   ',
  ];
  assert.equal(hostilePaths.length, 30);
  for (const p of hostilePaths) {
    assert.equal(isSafeArchivePath(p), false, `Expected hostile path blocked: ${JSON.stringify(p)}`);
  }
  assert.equal(isSafeArchivePath('archive/lth-1860-001-facade.webp'), true);
  assert.equal(isSafeArchivePath('archive/oral-history.mp3'), true);
  assert.equal(isSafeExternalHttpsUrl('https://www.youtube.com/@LowestoftTownCouncil'), true);
  assert.equal(isSafeExternalHttpsUrl('http://insecure.example/video'), false);
  assert.equal(isSafeExternalHttpsUrl('https://localhost/admin'), false);
});

test('6. Bounded-visit object validator enforces <= 2,000 nodes, depth <= 10, DAG cycle & prototype-pollution defense', () => {
  // Deep nesting > 10 blocked
  let deep = { v: 1 };
  for (let i = 0; i < 12; i += 1) deep = { child: deep };
  assert.equal(validateBoundedObject(deep).ok, false);

  // Oversized > 2000 nodes blocked
  const huge = Array.from({ length: 2050 }, (_, i) => i);
  assert.equal(validateBoundedObject(huge).ok, false);

  // Circular reference blocked
  const cyc = { a: 1 };
  cyc.self = cyc;
  assert.equal(validateBoundedObject(cyc).ok, false);

  // Prototype pollution key blocked (via JSON.parse)
  const polluted = JSON.parse('{"__proto__":{"polluted":true}}');
  assert.equal(validateBoundedObject(polluted).ok, false);

  // Clean small payload accepted
  assert.equal(validateBoundedObject({ id: 'LTH.1', tags: ['maritime', '1860'] }).ok, true);
});

test('7. Modes Spectrum 5.1 XML ingestion strips sensitive internal fields & scrubs inline donor PII', () => {
  const xml = `<Object>
    <ObjectIdentity>LTH.1924.112</ObjectIdentity>
    <Title>Trawl Basin Postcard</Title>
    <Description>Donated by jane@example.org tel 07700 900123 at NR33 8AB near Town Hall NR32 1HS.</Description>
    <CreditLine>Lowestoft Maritime Archive</CreditLine>
    <Rights>CC BY-NC 4.0</Rights>
    <MediaPath>archive/lth-1924-112.webp</MediaPath>
    <DonorEmail>secret@example.org</DonorEmail>
    <ValuationGBP>950</ValuationGBP>
    <StorageBay>Vault-A</StorageBay>
  </Object>`;
  const res = ingestModesRecord(xml);
  assert.equal(res.ok, true);
  assert.deepEqual(res.strippedFields.sort(), ['DonorEmail', 'StorageBay', 'ValuationGBP']);
  assert.equal(res.piiRedactions, 3);
  assert.ok(res.record.description.includes('[REDACTED-EMAIL]'));
  assert.ok(res.record.description.includes('[REDACTED-PHONE]'));
  assert.ok(res.record.description.includes('[REDACTED-POSTCODE]'));
  assert.ok(res.record.description.includes('NR32 1HS'), 'Public civic Town Hall postcode preserved');
});

test('8. Modes XML ingestion fails closed on XXE DOCTYPE/ENTITY attacks and missing mandatory Spectrum fields', () => {
  const xxe = '<!DOCTYPE x [<!ENTITY e SYSTEM "file:///etc/passwd">]><Object><ObjectIdentity>1</ObjectIdentity></Object>';
  const resXxe = ingestModesRecord(xxe);
  assert.equal(resXxe.ok, false);
  assert.match(resXxe.errors[0], /XXE/i);

  const missing = ingestModesRecord({ ObjectIdentity: 'LTH.99' });
  assert.equal(missing.ok, false);
  assert.ok(missing.errors.length >= 3);
});

test('9. Modes archive search & faceted filtering isolates zero-duplication external contemporary records', () => {
  const yt = filterModesArchive(MODES_SAMPLE_ARCHIVE, { mediaType: 'External Link / YouTube' });
  assert.equal(yt.length, 1);
  assert.equal(yt[0].accessionId, 'LTH.2026.301');
  assert.equal(yt[0].replicatedMedia, false);
  assert.equal(isSafeExternalHttpsUrl(yt[0].externalUrl), true);

  const queryHit = filterModesArchive(MODES_SAMPLE_ARCHIVE, { query: 'herring' });
  assert.equal(queryHit.length, 1);
  assert.equal(queryHit[0].accessionId, 'LTH.1912.044');
});

test('10. Empirical Heritage Directory link-health monitor accurately reports 29 Dec 2026 audit findings', () => {
  const summary = summarizeLinkHealth(HERITAGE_DESTINATIONS);
  assert.equal(summary.total, 6);
  assert.equal(summary.healthy, 4);
  assert.equal(summary.warnings, 1); // RNPS HTTP-only redirect
  assert.equal(summary.broken, 1); // Lowestoft Museum HTTP 503 expired domain
});

test('11. Heritage trail planner computes multi-stop duration and flags partner link warnings', () => {
  const cleanTrail = planHeritageTrail(['town-hall', 'maritime-museum', 'war-memorial']);
  assert.equal(cleanTrail.stopCount, 3);
  assert.equal(cleanTrail.hasLinkAlert, false);
  assert.ok(cleanTrail.estimatedTotalDurationMins > 100);

  const alertTrail = planHeritageTrail(['town-hall', 'lowestoft-museum']);
  assert.equal(alertTrail.hasLinkAlert, true);
});

test('12. NLHF Digital Acknowledgement Inspector enforces Teal/White/Black, >=198px stamp & >=0.5x clear space', () => {
  const pass = verifyNlhfDigitalCompliance({
    stampColour: 'Teal',
    stampDiameterPx: 204,
    partnerWidthPx: 148,
    exclusionZoneRatio: 0.6,
    includesThankYouCopy: true,
    wcagLevel: 'WCAG 2.2 AA',
  });
  assert.equal(pass.allPass, true);
  assert.equal(pass.passCount, 6);

  const fail = verifyNlhfDigitalCompliance({
    stampColour: 'Gold',
    stampDiameterPx: 120,
    partnerWidthPx: 80,
    exclusionZoneRatio: 0.25,
    includesThankYouCopy: false,
    wcagLevel: 'WCAG 1.0',
  });
  assert.equal(fail.allPass, false);
  assert.equal(fail.passCount, 0);
});

test('13. 7-Stage delivery budget reconciles exactly to £14,800 net (£5,200 / 26.0% under £20k cap, £0 upfront)', () => {
  const b = reconcileTenderBudget(DELIVERY_STAGES);
  assert.equal(b.buildTotal, 12000);
  assert.equal(b.hostingTotal, 2800);
  assert.equal(b.grandTotal, 14800);
  assert.equal(b.grandTotal, STUDIO_META.proposedTotalNetGBP);
  assert.equal(b.headroomGBP, 5200);
  assert.equal(b.headroomPct, 26);
  assert.equal(b.underCap, true);
  assert.equal(b.upfrontGBP, 0);
});

test('14. All 5 Town Hall spaces expose accessibility statements and valid Rialtas Cost Centre / Nominal Codes', () => {
  assert.equal(TOWN_HALL_SPACES.length, 5);
  for (const s of TOWN_HALL_SPACES) {
    assert.ok(s.accessibility.length > 20);
    assert.match(s.rialtasNominalCode, /^\d{4}$/);
    assert.match(s.rialtasCostCentre, /^\d{3}$/);
    assert.ok(['E', 'S'].includes(s.rialtasVatCode));
  }
});
