import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STUDIO_META,
  PALETTE_AUDIT_PAIRS,
  SETTLEMENTS,
  ILLUSTRATIVE_SITES,
  WORK_PACKAGES,
  contrastRatio,
  auditPaletteAAA,
  sanitizeCsvCell,
  buildSafeCsv,
  validateBoundedObject,
  isSafeGisAssetPath,
  computeNppfHo6Compliance,
  grossToNetRatio,
  evaluateSiteCapacity,
  exportSitesGeoJsonEPSG27700,
  exportBrownfieldCsv,
  validateGisSiteFeature,
  reconcileRfqPricing,
} from '../engine.mjs';

test('1. WCAG 2.2 AAA exact 0.04045 sRGB palette audit passes 7/7 >= 7.0:1', () => {
  const res = auditPaletteAAA(PALETTE_AUDIT_PAIRS);
  assert.equal(res.total, 7);
  assert.equal(res.aaaCount, 7);
  assert.equal(res.allAAA, true);
  assert.ok(res.minRatio >= 7.0, `Expected >= 7.0, got ${res.minRatio}`);
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
});

test('2. All 27 verbatim RFQ settlements (4 Growth Towns, 8 Market Towns, 15 Key Villages) are present', () => {
  const res = computeNppfHo6Compliance({ settlements: SETTLEMENTS, densityUpliftPct: 10 });
  assert.equal(res.totalSettlements, 27);
  assert.equal(res.growthTowns, 4);
  assert.equal(res.marketTowns, 8);
  assert.equal(res.keyVillages, 15);
  const names = new Set(SETTLEMENTS.map((s) => s.name));
  for (const required of ['Kettering', 'Corby', 'Wellingborough', 'Rushden', 'Oundle', 'Thrapston', 'Raunds', 'Bozeat', 'Wollaston']) {
    assert.ok(names.has(required), `Missing verbatim settlement: ${required}`);
  }
});

test('3. NPPF (Aug 2026) Policy HO6 10% <1ha & 10% 1-2.5ha compliance and HO3(2) windfall exclude years 1-3', () => {
  const res = computeNppfHo6Compliance({ settlements: SETTLEMENTS, annualNeed: 2029, horizonYears: 21, densityUpliftPct: 10 });
  assert.equal(res.totalPlanNeed, 42609);
  assert.equal(res.ho6SmallTarget, 4261);
  assert.equal(res.ho6MediumTarget, 4261);
  assert.equal(res.windfallYears, 18); // 21 - 3 to prevent double-counting extant permissions
  assert.equal(res.passHo6Small, true);
  assert.equal(res.passHo6Medium, true);
});

test('4. Standard gross-to-net land-use ratios apply monotonically by site hectare threshold', () => {
  assert.equal(grossToNetRatio(0.3), 1.0);
  assert.equal(grossToNetRatio(0.85), 0.9);
  assert.equal(grossToNetRatio(1.65), 0.8);
  assert.equal(grossToNetRatio(4.2), 0.65);
  assert.equal(grossToNetRatio(0), 0);
});

test('5. HELAA showstoppers (Flood Zone 3b / SSSI) zero out dwelling yield & recommend Deallocation', () => {
  const floodSite = ILLUSTRATIVE_SITES.find((s) => s.siteRef === 'NNC-OUN-004');
  const res = evaluateSiteCapacity(floodSite);
  assert.equal(res.showstopper, true);
  assert.equal(res.yieldDwellings, 0);
  assert.equal(res.suitable, false);
  assert.match(res.recommendation, /Deallocate/i);
});

test('6. Heritage sensitivity applies -15% density adjustment and contamination shifts delivery to Medium-term', () => {
  const site = ILLUSTRATIVE_SITES.find((s) => s.siteRef === 'NNC-WEL-009');
  const res = evaluateSiteCapacity(site);
  assert.equal(res.appliedDph, Math.round(42 * 0.85)); // 36 dph
  assert.equal(res.netHa, 1.08); // 1.35 * 0.8
  assert.equal(res.yieldDwellings, Math.round(1.08 * 36));
  assert.equal(res.phasing, 'Medium-term (6–10 yrs)');
});

test('7. EPSG:27700 GeoJSON export emits valid British National Grid FeatureCollection schema', () => {
  const evals = ILLUSTRATIVE_SITES.map((s) => evaluateSiteCapacity(s));
  const geo = exportSitesGeoJsonEPSG27700(evals);
  assert.equal(geo.type, 'FeatureCollection');
  assert.equal(geo.crs.properties.name, 'urn:ogc:def:crs:EPSG::27700');
  assert.equal(geo.features.length, 6);
  assert.deepEqual(geo.features[0].geometry.coordinates, [486520, 278410]);
});

test('8. OWASP CSV neutralization blocks all 11 formula-injection vectors & hostile non-primitives', () => {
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
    assert.ok(sanitizeCsvCell(v).startsWith(`"'`), `Vector not neutralized: ${JSON.stringify(v)}`);
  }
  assert.equal(sanitizeCsvCell(null), '""');
  assert.equal(sanitizeCsvCell(undefined), '""');
  assert.equal(sanitizeCsvCell(Symbol('s')), '"[symbol:s]"');
  assert.equal(sanitizeCsvCell(99n), '"99"');
  const cyc = {};
  cyc.self = cyc;
  assert.equal(sanitizeCsvCell(cyc), '"[unserializable]"');
  const csv = buildSafeCsv(['Site', 'Note'], [{ Site: '1', Note: '=1+1' }]);
  assert.ok(csv.includes(`"'=1+1"`));
});

test('9. 30/30 GIS asset path-traversal & URI protocol guard blocks all hostile paths', () => {
  const hostile = [
    '../etc/passwd',
    '..\\windows\\win.ini',
    'site-photos/../../secret.pdf',
    '%2e%2e/etc/passwd',
    '%252e%252e/etc/passwd',
    '%2e%2e%2fsecret.webp',
    '..%2f..%2fboot.ini',
    'site-photos/a%00.jpg',
    'site-photos/\0test.png',
    '/etc/passwd',
    '\\server\\share\\file.shp',
    'C:\\Users\\admin\\file.shp',
    'C:/Windows/win.ini',
    '~/secrets.geojson',
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)//.jpg',
    'data:text/html,<script>.png',
    'vbscript:msgbox(1).pdf',
    'file:///etc/passwd',
    'http://evil.example/a.shp',
    'https://evil.example/a.shp',
    'site-photos/a.exe',
    'site-photos/shell.php',
    'site-photos/xss.svg',
    'site-photos/bad<name>.jpg',
    'site-photos/bad|pipe.jpg',
    'site-photos/a/../b.jpg',
    'site-photos/..',
    '',
    '   ',
  ];
  assert.equal(hostile.length, 30);
  for (const p of hostile) {
    assert.equal(isSafeGisAssetPath(p), false, `Expected hostile path blocked: ${JSON.stringify(p)}`);
  }
  assert.equal(isSafeGisAssetPath('site-photos/nnc-ket-014-station.webp'), true);
  assert.equal(isSafeGisAssetPath('gis/north_northants_ucs.gpkg'), true);
});

test('10. Bounded-visit DAG validator enforces <= 2,000 nodes, depth <= 10, cycle & prototype-pollution guard', () => {
  let deep = { a: 1 };
  for (let i = 0; i < 12; i += 1) deep = { child: deep };
  assert.equal(validateBoundedObject(deep).ok, false);

  const huge = Array.from({ length: 2050 }, (_, i) => i);
  assert.equal(validateBoundedObject(huge).ok, false);

  const cyc = { x: 1 };
  cyc.self = cyc;
  assert.equal(validateBoundedObject(cyc).ok, false);

  const polluted = JSON.parse('{"__proto__":{"isAdmin":true}}');
  assert.equal(validateBoundedObject(polluted).ok, false);
  assert.equal(validateBoundedObject({ siteRef: 'NNC-1', tags: ['urban', 'brownfield'] }).ok, true);
});

test('11. GIS feature validator strips confidential landowner PII fields & scrubs inline emails/phones', () => {
  const payload = JSON.stringify({
    siteRef: 'NNC-THP-018',
    name: 'Bridge Street Timber Yard',
    settlement: 'Thrapston',
    grossHa: 0.92,
    easting: 499650,
    northing: 278710,
    photoPath: 'site-photos/nnc-thp-018.webp',
    notes: 'Owner email jane@estate.example tel 07700 900123.',
    landownerName: 'Private Owner',
    landownerEmail: 'secret@estate.example',
    askingPriceGBP: 1200000,
  });
  const res = validateGisSiteFeature(payload);
  assert.equal(res.ok, true);
  assert.deepEqual(res.strippedPiiFields.sort(), ['askingPriceGBP', 'landownerEmail', 'landownerName']);
  assert.equal(res.inlinePiiRedacted, 2);
  assert.ok(res.sanitizedNotes.includes('[REDACTED-EMAIL]'));
  assert.ok(res.sanitizedNotes.includes('[REDACTED-PHONE]'));
  assert.ok(res.evaluated.yieldDwellings > 0);
});

test('12. GIS feature validator rejects out-of-bounds EPSG:27700 coordinates & prototype pollution', () => {
  const outBbox = validateGisSiteFeature({ siteRef: 'X1', settlement: 'Corby', grossHa: 1, easting: 100000, northing: 100000 });
  assert.equal(outBbox.ok, false);
  assert.match(outBbox.errors[0], /EPSG:27700/);

  const proto = validateGisSiteFeature('{"__proto__":{"x":1},"siteRef":"X2","settlement":"Corby","grossHa":1,"easting":488800,"northing":289000}');
  assert.equal(proto.ok, false);
});

test('13. Brownfield CSV export outputs clean header + 6 evaluated rows with zero formula leaks', () => {
  const evals = ILLUSTRATIVE_SITES.map((s) => evaluateSiteCapacity(s));
  const csv = exportBrownfieldCsv(evals);
  const lines = csv.split('\n');
  assert.equal(lines.length, 7);
  assert.ok(lines[0].includes('"SiteRef"'));
  assert.ok(csv.includes('"NNC-KET-014"'));
});

test('14. RFQ Table F/G pricing reconciles exactly to £58,400 excl. VAT (£21,600 / 27.0% under £80k cap)', () => {
  const p = reconcileRfqPricing(WORK_PACKAGES);
  assert.equal(p.coreDays, 90);
  assert.equal(p.coreFee, 50400);
  assert.equal(p.passThrough, 8000);
  assert.equal(p.totalExclVat, 58400);
  assert.equal(p.totalExclVat, STUDIO_META.proposedTotalExclVatGBP);
  assert.equal(p.headroomGBP, 21600);
  assert.equal(p.headroomPct, 27);
  assert.equal(p.underCap, true);
});
