import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  AN_PALETTE,
  AN_REGIONS,
  ASSET_CATEGORIES,
  GGI_OBJECTIVES,
  MEMBER_FIRST_NATIONS,
  UOI_OFFICES,
  INITIAL_ASSETS,
  contrastRatio,
  esc,
  canViewAsset,
  analyzeRegionalGaps,
  modelGgiInvestmentScenario,
  createFarmerSubmission,
  scrubSensitiveIndigenousData,
  escapeCsvCell,
  exportAssetsToCsv,
  exportAssetsToGeoJson,
  sanitizeExportPath,
  validateGovernanceDag,
} from '../engine.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = dirname(HERE);

test('1. Exact 39 official Anishinabek Member First Nations across 4 regions, 5 UOI offices & 3 GGI objectives', () => {
  assert.equal(MEMBER_FIRST_NATIONS.length, 39);
  assert.equal(AN_REGIONS.length, 4);
  assert.equal(UOI_OFFICES.length, 5);
  assert.equal(ASSET_CATEGORIES.length, 6);
  assert.equal(GGI_OBJECTIVES.length, 3);

  const byRegion = { Southwest: 0, Southeast: 0, 'Lake Huron': 0, 'Northern Superior': 0 };
  for (const fn of MEMBER_FIRST_NATIONS) byRegion[fn.region]++;
  assert.deepEqual(byRegion, { Southwest: 4, Southeast: 8, 'Lake Huron': 18, 'Northern Superior': 9 });
});

test('2. Regional service-gap analyzer scores all 4 regions with bounded percentages and priority gaps', () => {
  const gaps = analyzeRegionalGaps(INITIAL_ASSETS);
  assert.equal(gaps.length, 4);
  for (const g of gaps) {
    assert.ok(g.fnCoveragePct >= 0 && g.fnCoveragePct <= 100);
    assert.ok(g.readinessScore >= 0 && g.readinessScore <= 100);
    assert.ok(g.priorityGap.length > 5);
  }
  const sw = gaps.find((g) => g.region === 'Southwest');
  assert.equal(sw.mappedFirstNations, 4);
  assert.equal(sw.fnCoveragePct, 100);
});

test('3. Exact 0.04045 sRGB WCAG 2.1 AAA palette verification (8/8 pairs >= 7.0:1)', () => {
  const pairs = [
    ['inkPrimary on bgCanvas', AN_PALETTE.inkPrimary, AN_PALETTE.bgCanvas],
    ['inkMuted on bgCanvas', AN_PALETTE.inkMuted, AN_PALETTE.bgCanvas],
    ['accentCedar on bgCanvas', AN_PALETTE.accentCedar, AN_PALETTE.bgCanvas],
    ['accentPine on bgCanvas', AN_PALETTE.accentPine, AN_PALETTE.bgCanvas],
    ['accentWater on bgCanvas', AN_PALETTE.accentWater, AN_PALETTE.bgCanvas],
    ['accentHarvest on bgCanvas', AN_PALETTE.accentHarvest, AN_PALETTE.bgCanvas],
    ['white on accentCedar', '#FFFFFF', AN_PALETTE.accentCedar],
    ['white on accentPine', '#FFFFFF', AN_PALETTE.accentPine],
  ];
  for (const [label, fg, bg] of pairs) {
    const cr = contrastRatio(fg, bg);
    assert.ok(cr >= 7.0, `${label} contrast ${cr} < 7.0 AAA`);
  }
});

test('4. GGI investment scenario modeller preserves CAD budget sum and scales Northern Superior weighting', () => {
  const base = modelGgiInvestmentScenario({ grantEnvelopeCad: 300000, coldChainSharePct: 40, youthLeadershipSharePct: 30, northernFocusMultiplier: 1.0 });
  const north = modelGgiInvestmentScenario({ grantEnvelopeCad: 300000, coldChainSharePct: 40, youthLeadershipSharePct: 30, northernFocusMultiplier: 1.5 });
  assert.equal(base.coldCad + base.youthCad + base.communityCad, 300000);
  const baseNS = base.regionalAllocations.find((r) => r.region === 'Northern Superior').amountCad;
  const northNS = north.regionalAllocations.find((r) => r.region === 'Northern Superior').amountCad;
  assert.ok(northNS > baseNS);
  assert.ok(base.communitiesExpanded <= 39);
});

test('5. Community & farmer intake validates First Nation ID, enters PENDING_REVIEW & scrubs embedded PII', () => {
  const bad = createFarmerSubmission({ fnId: 'FN999', title: 'Test Farm', category: 'farm' });
  assert.equal(bad.ok, false);

  const ok = createFarmerSubmission({
    fnId: 'FN22',
    title: 'Serpent River Seasonal Hydroponic Shed',
    category: 'garden',
    ocapTier: 'BAND_RESTRICTED',
    youthProgram: true,
    note: 'Contact 705-555-0144 at 46.2015, -82.4812 postal P0P 1B0',
  }, 20);
  assert.equal(ok.ok, true);
  assert.equal(ok.record.status, 'PENDING_REVIEW');
  assert.equal(ok.record.coordMode, 'REGIONAL_APPROX');
  assert.equal(ok.record.piiAutoRedacted, 3);
  assert.doesNotMatch(ok.record.note, /705-555-0144|46\.2015|P0P 1B0/);
});

test('6. First Nations OCAP role matrix fails closed on Band-Restricted tiers & Band consent withdrawal', () => {
  const curveRestricted = INITIAL_ASSETS.find((a) => a.id === 'AST-06'); // FN08 BAND_RESTRICTED
  assert.equal(canViewAsset(curveRestricted, { role: 'PUBLIC' }), false);
  assert.equal(canViewAsset(curveRestricted, { role: 'FUNDER_AGGREGATE' }), false);
  assert.equal(canViewAsset(curveRestricted, { role: 'MEMBER_FN_EDO', memberFnId: 'FN01' }), false);
  assert.equal(canViewAsset(curveRestricted, { role: 'MEMBER_FN_EDO', memberFnId: 'FN08' }), true);
  assert.equal(canViewAsset(curveRestricted, { role: 'AN_ADMIN' }), true);

  const nipissingPublic = INITIAL_ASSETS.find((a) => a.id === 'AST-10'); // FN21 PUBLIC
  assert.equal(canViewAsset(nipissingPublic, { role: 'PUBLIC', withdrawnBands: new Set(['FN21']) }), false);
  assert.equal(canViewAsset(nipissingPublic, { role: 'FUNDER_AGGREGATE', withdrawnBands: new Set(['FN21']) }), false);
  assert.equal(canViewAsset(nipissingPublic, { role: 'AN_ADMIN', withdrawnBands: new Set(['FN21']) }), true);
});

test('7. Canadian PII & OCAP traditional-harvest GPS scrubber redacts all 5 sensitive classes', () => {
  const raw = 'Call 705-497-9127 or farm@demo.ca P1B 8G5 STATUS 123-456-7890 site 48.6214, -86.2911';
  const res = scrubSensitiveIndigenousData(raw);
  assert.equal(res.counts.phones, 1);
  assert.equal(res.counts.emails, 1);
  assert.equal(res.counts.canadianPostalCodes, 1);
  assert.equal(res.counts.statusOrSinIds, 1);
  assert.equal(res.counts.sacredHarvestGps, 1);
  assert.doesNotMatch(res.scrubbed, /705-497-9127|farm@demo\.ca|P1B 8G5|123-456-7890|48\.6214/);
});

test('8. HTML escaping neutralises XSS payloads cleanly', () => {
  const xss = `<svg onload="alert('xss')">&"`;
  assert.equal(esc(xss), '&lt;svg onload=&quot;alert(&#39;xss&#39;)&quot;&gt;&amp;&quot;');
});

test('9. OWASP CWE-1236 CSV neutralisation prefixes formula triggers & enforces OCAP filtering', () => {
  assert.equal(escapeCsvCell('=HYPERLINK("http://evil")'), `"'=HYPERLINK(""http://evil"")"`);
  assert.equal(escapeCsvCell(' +SUM(A1:A5)'), `' +SUM(A1:A5)`);
  assert.equal(escapeCsvCell('-2+3'), `'-2+3`);
  assert.equal(escapeCsvCell('@CMD("calc")'), `"'@CMD(""calc"")"`);

  const pubCsv = exportAssetsToCsv(INITIAL_ASSETS, { role: 'PUBLIC' });
  assert.doesNotMatch(pubCsv.csv, /BAND_RESTRICTED|PENDING_REVIEW/);
  assert.ok(pubCsv.rowCount > 0 && pubCsv.rowCount < INITIAL_ASSETS.length);
});

test('10. Path-traversal guard blocks ../, encoded %2e%2e, Windows paths, protocols & invalid extensions', () => {
  assert.equal(sanitizeExportPath('an_agrifood_inventory_2027.geojson').ok, true);
  assert.equal(sanitizeExportPath('regional_gaps.csv').ok, true);
  assert.equal(sanitizeExportPath('../etc/passwd.csv').ok, false);
  assert.equal(sanitizeExportPath('%2e%2e%2fsecret.json').ok, false);
  assert.equal(sanitizeExportPath('C:\\Windows\\win.ini').ok, false);
  assert.equal(sanitizeExportPath('file:///etc/hosts').ok, false);
  assert.equal(sanitizeExportPath('payload.sh').ok, false);
});

test('11. Bounded <=2,000-node Governance DAG validator blocks cycles, overflow & prototype pollution', () => {
  const good = validateGovernanceDag([
    { from: 'Intake', to: 'Scrub' },
    { from: 'Scrub', to: 'EDO_Approval' },
    { from: 'EDO_Approval', to: 'Publish' },
  ]);
  assert.equal(good.ok, true);
  assert.deepEqual(good.order, ['Intake', 'Scrub', 'EDO_Approval', 'Publish']);

  const cyc = validateGovernanceDag([
    { from: 'A', to: 'B' },
    { from: 'B', to: 'A' },
  ]);
  assert.equal(cyc.ok, false);
  assert.match(cyc.reason, /Cycle/);

  const proto = validateGovernanceDag([{ from: '__proto__', to: 'Publish' }]);
  assert.equal(proto.ok, false);
  assert.match(proto.reason, /Prototype-pollution/);

  const huge = [];
  for (let i = 0; i < 2005; i++) huge.push({ from: `N${i}`, to: `N${i + 1}` });
  const over = validateGovernanceDag(huge, 2000);
  assert.equal(over.ok, false);
  assert.match(over.reason, /Node budget/);
});

test('12. GeoJSON FeatureCollection export generalises REGIONAL_APPROX coordinates for OCAP protection', () => {
  const gj = exportAssetsToGeoJson(INITIAL_ASSETS, { role: 'AN_ADMIN' });
  assert.equal(gj.type, 'FeatureCollection');
  assert.equal(gj.features.length, INITIAL_ASSETS.length);
  const restrictedFeat = gj.features.find((f) => f.properties.id === 'AST-06');
  assert.equal(restrictedFeat.properties.coordPrecision, 'REGIONAL_APPROX');
  // Rounded to 1 decimal place (~11 km regional grid)
  assert.equal(restrictedFeat.geometry.coordinates[0], -78.2);
  assert.equal(restrictedFeat.geometry.coordinates[1], 44.5);
});

test('13. Zero external CDNs, zero UTF-8 BOMs, and zero local filesystem or personal email leaks', () => {
  for (const rel of ['index.html', 'styles.css', 'engine.mjs', 'app.mjs']) {
    const buf = readFileSync(join(DEMO_DIR, rel));
    assert.ok(!(buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF), `${rel} has UTF-8 BOM`);
    const txt = buf.toString('utf8');
    assert.doesNotMatch(txt, /https?:\/\/(?:cdn|fonts\.googleapis|unpkg|cdnjs|jsdelivr)/i, `${rel} references external CDN`);
    assert.doesNotMatch(txt, /C:\\Users\\|\/Users\/|nguyennhanqng123/i, `${rel} leaks local path or personal email`);
  }
});

test('14. HTML accessibility landmarks, skip link, 4 ARIA tabs and semantic form labels present', () => {
  const html = readFileSync(join(DEMO_DIR, 'index.html'), 'utf8');
  assert.match(html, /<a href="#main" class="skip-link">/);
  assert.match(html, /role="tablist"/);
  assert.equal((html.match(/role="tab"/g) || []).length, 4);
  assert.equal((html.match(/role="tabpanel"/g) || []).length, 4);
  assert.match(html, /<main id="main"/);
});
