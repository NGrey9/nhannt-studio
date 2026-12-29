import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  WGM_CITATION,
  PRIORITY_GEOGRAPHIES,
  TOPIC_CUTS,
  WELLCOME_LIVE_AUDIT,
  WELLCOME_PALETTE_AUDIT,
  filterCutsByVisibility,
  computeDesignEffectInterval,
  compareGeographies,
  buildAccessibleChartAlt,
  buildSpokespersonBrief,
  relativeLuminance,
  contrastRatio,
  validateCutPath,
  validateResearchPayload,
  neutralizeCsvCell,
  exportGeographiesToCsv
} from '../engine.mjs';

const demoDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('1. Covers Global + all 6 Wellcome Section 3.2 priority geographies with verbatim WGM 2026 baselines', () => {
  const ids = PRIORITY_GEOGRAPHIES.map(g => g.id);
  assert.deepEqual(ids, ['global', 'uk', 'us', 'eu', 'kenya', 'malawi', 'south_africa']);
  assert.equal(WGM_CITATION.totalCountries2025, 140);
  assert.equal(WGM_CITATION.totalRespondents2025, 143620);
  assert.equal(WGM_CITATION.trendCountriesAll3Waves, 108);
  const global = PRIORITY_GEOGRAPHIES.find(g => g.id === 'global');
  assert.equal(global.q3_trend.y2025.aLot + global.q3_trend.y2025.some, 72);
  assert.equal(global.q3_trend.y2020.aLot + global.q3_trend.y2020.some, 80);
  assert.equal(global.q3_trend.y2018.aLot + global.q3_trend.y2018.some, 77);
});

test('2. Correctly enforces Malawi 2025-only exclusion from 108-country 3-wave trends & mode-change flags', () => {
  const malawi = PRIORITY_GEOGRAPHIES.find(g => g.id === 'malawi');
  const uk = PRIORITY_GEOGRAPHIES.find(g => g.id === 'uk');
  const kenya = PRIORITY_GEOGRAPHIES.find(g => g.id === 'kenya');
  assert.equal(malawi.inAll3Waves, false);
  assert.equal(malawi.q3_trend, null);
  assert.equal(uk.modeChangeFlag, false);
  assert.equal(kenya.modeChangeFlag, true);
  assert.match(buildAccessibleChartAlt(malawi, 'q3_trend'), /not surveyed in all three waves/i);
});

test('3. Captures the verbatim 2026 Digital Health Trust Paradox (Malawi 54% vs. US/EU 9%, UK 10%)', () => {
  const malawi = PRIORITY_GEOGRAPHIES.find(g => g.id === 'malawi');
  const us = PRIORITY_GEOGRAPHIES.find(g => g.id === 'us');
  const uk = PRIORITY_GEOGRAPHIES.find(g => g.id === 'uk');
  const sa = PRIORITY_GEOGRAPHIES.find(g => g.id === 'south_africa');
  const ke = PRIORITY_GEOGRAPHIES.find(g => g.id === 'kenya');
  assert.equal(malawi.digitalHealth2025.recommendTreatment.aLot, 54);
  assert.equal(malawi.digitalHealth2025.nUsers, 403);
  assert.equal(us.digitalHealth2025.recommendTreatment.aLot, 9);
  assert.equal(uk.digitalHealth2025.recommendTreatment.aLot, 10);
  assert.equal(sa.digitalHealth2025.recommendTreatment.aLot, 30);
  assert.equal(ke.digitalHealth2025.recommendTreatment.aLot, 25);
});

test('4. DEFF-adjusted Wilson 95% CI & two-geography significance guard validate math & bounds', () => {
  const ci = computeDesignEffectInterval(54, 403, 1.55);
  assert.equal(ci.nEff, 260);
  assert.ok(ci.lowPct < 54 && ci.highPct > 54 && ci.moePp > 5.0 && ci.moePp < 7.0);
  const malawi = PRIORITY_GEOGRAPHIES.find(g => g.id === 'malawi');
  const us = PRIORITY_GEOGRAPHIES.find(g => g.id === 'us');
  const uk = PRIORITY_GEOGRAPHIES.find(g => g.id === 'uk');
  const bigGap = compareGeographies(malawi, us, 54, 9, 403, 957, 1.55, 1.50);
  assert.equal(bigGap.significant95, true);
  assert.equal(bigGap.diffPp, 45);
  const smallGap = compareGeographies(us, uk, 53, 51, 1000, 1007, 1.50, 1.45);
  assert.equal(smallGap.significant95, false);
  assert.throws(() => computeDesignEffectInterval(NaN, 1000, 1.5), RangeError);
  assert.throws(() => computeDesignEffectInterval(50, 0, 1.5), RangeError);
  assert.throws(() => computeDesignEffectInterval(50, 1000, 0.5), RangeError);
  assert.throws(() => computeDesignEffectInterval(105, 1000, 1.5), RangeError);
});

test('5. Fail-closed visibility filter blocks embargoed draft cuts & search side-channels in public mode', () => {
  const pubAll = filterCutsByVisibility(TOPIC_CUTS, 'public_web');
  assert.equal(pubAll.length, 4);
  assert.ok(pubAll.every(c => c.visibility === 'published_verified'));
  assert.equal(filterCutsByVisibility(TOPIC_CUTS, 'public_web', 'embargoed').length, 0);
  assert.equal(filterCutsByVisibility(TOPIC_CUTS, 'public_web', 'DRAFT-99').length, 0);
  assert.equal(filterCutsByVisibility(TOPIC_CUTS, 'unknown_role', 'DRAFT-99').length, 0);
  assert.equal(filterCutsByVisibility(TOPIC_CUTS, 'internal_qa', 'DRAFT-99').length, 1);
});

test('6. Enforces strict Section 3.4 separation between WGM published evidence and complementary external context', () => {
  const pubCuts = filterCutsByVisibility(TOPIC_CUTS, 'public_web');
  for (const cut of pubCuts) {
    assert.ok(cut.complementaryExternal);
    assert.match(cut.complementaryExternal.badge, /EXTERNAL CONTEXT.*NOT WGM ESTIMATE/i);
    assert.ok(cut.limitation.length > 40);
  }
});

test('7. Spokesperson briefing & WCAG chart alt-text generator embed CC BY citation & methodological caveats', () => {
  const brief = buildSpokespersonBrief('malawi', 'decision_maker');
  assert.match(brief.citation, /10\.21955\/wellcomeopenres\.1115455\.1/);
  assert.match(brief.citation, /CC BY/);
  assert.equal(brief.points.length, 4);
  assert.match(brief.points[3], /2025 CROSS-SECTION ONLY/i);
  assert.match(brief.outOfScopeNotice, /Section 3\.4/);
});

test('8. Exact WCAG 2.1/2.2 contrast (0.04045 sRGB threshold) verifies Wellcome palette & flags raw yellow on white', () => {
  assert.equal(relativeLuminance('#000000'), 0);
  assert.equal(relativeLuminance('#FFFFFF'), 1);
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
  // Boundary verification around 0.04045 (sRGB channel 10/255 = 0.039215 <= 0.04045, 11/255 = 0.043137 > 0.04045)
  assert.ok(relativeLuminance('#0A0A0A') < relativeLuminance('#0B0B0B'));
  const allowed = WELLCOME_PALETTE_AUDIT.filter(r => !r.status.startsWith('FAIL'));
  assert.ok(allowed.every(r => r.ratio >= 7.0));
  const blocked = WELLCOME_PALETTE_AUDIT.find(r => r.status.startsWith('FAIL'));
  assert.ok(blocked && blocked.ratio === 1.2);
});

test('9. Cut-artifact path validator blocks 30/30 path-traversal, double-encoding, null-byte & scheme attacks', () => {
  const attacks = [
    '', ' ', '../secret.json', '..\\secret.json', 'cuts/../../etc/passwd', '/etc/passwd',
    '\\windows\\system32\\cmd.exe', '//evil.example/a.json', 'https://evil.example/a.json',
    'javascript:alert(1)', 'file:///c:/secret.csv', 'cuts/a%2fb.json', 'cuts/a%5cb.json',
    'cuts/%2e%2e%2fsecret.json', 'cuts/%252e%252e/secret.json', 'cuts/%252f/a.json',
    'cuts/a%00.json', 'cuts/a\x00.json', 'cuts/a\n.json', 'cuts/./a.json', 'cuts//a.json',
    'cuts/script.html', 'cuts/script.js', 'cuts/archive.zip', 'cuts/a;rm.json',
    'cuts/a b.json', 'cuts/a?x=1.json', 'cuts/a#frag.json', 'C:cuts/a.json', 'a'.repeat(185) + '.json'
  ];
  assert.equal(attacks.length, 30);
  for (const a of attacks) {
    assert.equal(validateCutPath(a).safe, false, `Expected path attack blocked: ${JSON.stringify(a)}`);
  }
  assert.equal(validateCutPath('cuts/kenya_q12_2025.json').safe, true);
  assert.equal(validateCutPath('exports/wgm_2026_eu.csv').safe, true);
});

test('10. Bounded-visit DAG-safe validator accepts shared DAG nodes, blocks cycles, PII & prototype pollution', () => {
  // Shared acyclic DAG node MUST pass (proves active-stack vs. naive visited Set)
  const sharedMeta = { source: 'WGM 2026', doi: WGM_CITATION.doi };
  const dag = { cuts: [sharedMeta, sharedMeta, { ref: sharedMeta }] };
  assert.equal(validateResearchPayload(dag).valid, true);

  // Direct cycle MUST be blocked
  const cyc = { name: 'loop' };
  cyc.self = cyc;
  assert.equal(validateResearchPayload(cyc).valid, false);
  assert.ok(validateResearchPayload(cyc).issues.some(i => i.code === 'CIRCULAR_REFERENCE_BLOCKED'));

  // Prototype pollution key MUST be blocked via own property names
  const protoPayload = JSON.parse('{"__proto__":{"polluted":true}}');
  assert.equal(validateResearchPayload(protoPayload).valid, false);
  assert.ok(validateResearchPayload(protoPayload).issues.some(i => i.code === 'PROTOTYPE_POLLUTION_KEY'));

  // PII key & value MUST be blocked
  assert.equal(validateResearchPayload({ email: 'a@b.org' }).valid, false);
  assert.equal(validateResearchPayload({ note: 'Contact jane.doe@example.org for raw interview' }).valid, false);
  assert.equal(validateResearchPayload({ note: 'Phone +44 20 7611 8888' }).valid, false);
});

test('11. Bounded-visit validator enforces <= 2,000 node cap and depth <= 10 against DoS payloads', () => {
  const big = { rows: Array.from({ length: 2500 }, (_, i) => i) };
  const rBig = validateResearchPayload(big);
  assert.equal(rBig.valid, false);
  assert.ok(rBig.issues.some(i => i.code === 'NODE_BUDGET_EXCEEDED'));

  let deep = { ok: 1 };
  for (let i = 0; i < 14; i++) deep = { child: deep };
  const rDeep = validateResearchPayload(deep);
  assert.equal(rDeep.valid, false);
  assert.ok(rDeep.issues.some(i => i.code === 'MAX_DEPTH_EXCEEDED'));
});

test('12. OWASP CSV neutralizer sanitizes 11/11 formula-injection vectors and exports valid CC BY CSV', () => {
  const vectors = [
    '=1+1', '+cmd|/C calc!A0', '-2+3', '@SUM(A1:A5)', '\t=1+1', '\r=1+1', '\n=1+1',
    '  =HYPERLINK("https://evil.example")', '\u00a0+1+1', '\ufeff=IMPORTXML("x")', '\u202e@SUM(1,2)'
  ];
  assert.equal(vectors.length, 11);
  for (const v of vectors) {
    const out = neutralizeCsvCell(v);
    assert.ok(out.startsWith('"\''), `Expected formula neutralization for ${JSON.stringify(v)}, got ${out}`);
  }
  const csv = exportGeographiesToCsv();
  const lines = csv.split('\n');
  assert.equal(lines.length, 8); // 1 header + 7 geographies
  assert.match(csv, /10\.21955\/wellcomeopenres\.1115455\.1/);
});

test('13. Empirical live audit metadata matches verified Dec 29, 2026 measurements & low-bandwidth claim', () => {
  assert.equal(WELLCOME_LIVE_AUDIT.reportImagesMissingAlt, 6);
  assert.equal(WELLCOME_LIVE_AUDIT.reportImages, 7);
  assert.equal(WELLCOME_LIVE_AUDIT.publicDatasetZipMb, 114.2);
  assert.ok(WELLCOME_LIVE_AUDIT.bandwidthSavingVsRawZipPct >= 99.9);
  assert.match(WELLCOME_LIVE_AUDIT.kenyaFactsheetQaFinding, /48%/);
});

test('14. Zero external CDN dependencies, zero Wellcome trademark logo, and clean UTF-8 no-BOM static files', () => {
  const files = ['index.html', 'styles.css', 'app.mjs', 'engine.mjs'];
  let totalBytes = 0;
  for (const f of files) {
    const buf = fs.readFileSync(path.join(demoDir, f));
    totalBytes += buf.length;
    assert.ok(!(buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF), `Unexpected UTF-8 BOM in ${f}`);
    const txt = buf.toString('utf8');
    assert.doesNotMatch(txt, /https?:\/\/(?:cdn|fonts\.googleapis|unpkg|jsdelivr)/i, `External CDN found in ${f}`);
  }
  assert.ok(totalBytes < 115 * 1024, `Expected low-bandwidth bundle < 115 KB, got ${totalBytes} B`);
});
