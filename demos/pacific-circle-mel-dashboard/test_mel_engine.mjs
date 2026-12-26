import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COUNTRIES,
  INITIAL_SITES,
  INITIAL_RAW_RECORDS,
  SAMPLE_KOBO_CSV,
  buildParticipantKey,
  deduplicateParticipants,
  applySafeguardingView,
  aggregateNbSRadar,
  parseCsvRow,
  escapeCsvCell,
  parseAndValidateKoboCsv,
  sha256BatchReceipt,
} from './mel-engine.mjs';

test('1. Four Pacific CIRCLE countries match GNDR Kiwa ToR verbatim', () => {
  assert.deepEqual(COUNTRIES, ['Vanuatu', 'Fiji', 'Tonga', 'Kiribati']);
  assert.equal(INITIAL_SITES.length, 4);
});

test('2. Unique participant deduplication merges repeat event attendees accurately', () => {
  const res = deduplicateParticipants(INITIAL_RAW_RECORDS, 'All');
  assert.equal(res.rawEventCount, 14);
  assert.equal(res.uniqueCount, 11); // 3 repeat attendances merged (Mereani, Sereana, Nei Tearia)
  assert.equal(res.duplicateEventsMerged, 3);
});

test('3. Intersectional GEDSI cells are mutually exclusive and sum strictly to uniqueCount', () => {
  for (const country of ['All', ...COUNTRIES]) {
    const res = deduplicateParticipants(INITIAL_RAW_RECORDS, country);
    assert.equal(res.cellSum, res.uniqueCount, `GEDSI cell sum mismatch for ${country}`);
  }
});

test('4. Public Viewer safeguarding masks sensitive GPS coordinates, PII names, phones & grievances', () => {
  const dedup = deduplicateParticipants(INITIAL_RAW_RECORDS, 'All');
  const pub = applySafeguardingView('public', INITIAL_SITES, dedup.participants);
  const sensitiveSites = pub.safeSites.filter((s) => s.sensitiveSite);
  assert.ok(sensitiveSites.length >= 3);
  for (const s of sensitiveSites) {
    assert.equal(s.coordMasked, true);
    assert.match(s.displayCoords, /Masked/i);
    assert.doesNotMatch(s.displayCoords, /-17\.7814/);
  }
  for (const p of pub.safeParticipants) {
    assert.match(p.displayName, /^Participant #\d{3}/);
    assert.equal(p.displayPhone, '[REDACTED — PMU ONLY]');
    assert.doesNotMatch(p.displayGrievance, /ramp|briefing|logged/i);
  }
});

test('5. PMU Administrator view retains full coordinates and grievance tracking', () => {
  const dedup = deduplicateParticipants(INITIAL_RAW_RECORDS, 'All');
  const adm = applySafeguardingView('admin', INITIAL_SITES, dedup.participants);
  assert.equal(adm.safeSites[0].coordMasked, false);
  assert.match(adm.safeSites[0].displayCoords, /-17\.7814/);
  assert.equal(adm.safeParticipants[0].displayName, 'Mereani Kaltak');
});

test('6. IUCN 8-criterion NbS Radar computes monotonic baseline < midline < endline progression', () => {
  const allRadar = aggregateNbSRadar(INITIAL_SITES, 'All', 'All');
  assert.equal(allRadar.baseline.length, 8);
  assert.equal(allRadar.midline.length, 8);
  assert.equal(allRadar.endline.length, 8);
  assert.ok(allRadar.baselineAvg < allRadar.midlineAvg && allRadar.midlineAvg < allRadar.endlineAvg);
});

test('7. KoboToolbox CSV ingestion quarantines unverified FPIC rows & flags repeat attendees', () => {
  const parsed = parseAndValidateKoboCsv(SAMPLE_KOBO_CSV, INITIAL_RAW_RECORDS);
  assert.equal(parsed.ok, true);
  // 5 rows in sample: 1 quarantined (fpic=false), 4 accepted (2 repeat attendees + 2 new)
  assert.equal(parsed.accepted.length, 4);
  assert.equal(parsed.duplicatesDetected, 2);
  assert.ok(parsed.warnings.some((w) => /Quarantined.*FPIC/i.test(w)));
});

test('8. KoboToolbox CSV ingestion rejects out-of-scope countries and malformed headers', () => {
  const badCountry = 'record_id,country,site_id,full_name,village,birth_year,gender,age_group,pwd,activity,fpic_consent\nK-9,Samoa,WS-1,Test User,Apia,1990,Woman,Adult (30+),false,Test,true';
  const r1 = parseAndValidateKoboCsv(badCountry, []);
  assert.equal(r1.accepted.length, 0);
  assert.match(r1.warnings[0], /outside Vanuatu\/Fiji\/Tonga\/Kiribati/);

  const badHdr = 'id,name\n1,Alice';
  const r2 = parseAndValidateKoboCsv(badHdr, []);
  assert.equal(r2.ok, false);
});

test('9. Composite participant key normalizes whitespace and casing deterministically', () => {
  const k1 = buildParticipantKey({ country: 'Vanuatu ', fullName: '  Mereani   Kaltak', village: 'ERATAP', birthYear: 1994 });
  const k2 = buildParticipantKey({ country: 'vanuatu', fullName: 'mereani kaltak', village: 'eratap', birthYear: '1994' });
  assert.equal(k1, k2);
});

test('10. Web Crypto SHA-256 batch receipt produces exact 64-hex deterministic digest', async () => {
  const h1 = await sha256BatchReceipt({ batch: 'KOBO-Q4', count: 4 });
  const h2 = await sha256BatchReceipt({ batch: 'KOBO-Q4', count: 4 });
  const h3 = await sha256BatchReceipt({ batch: 'KOBO-Q4', count: 5 });
  assert.match(h1, /^[0-9a-f]{64}$/);
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test('11. Strict boolean parsing blocks FPIC and PWD regex bypass strings', () => {
  const bypassCsv = [
    'record_id,country,site_id,full_name,village,birth_year,gender,age_group,pwd,activity,fpic_consent,phone',
    'BYP-1,Vanuatu,VU-NBS-01,Test One,Eratap,1992,Woman,Adult (30+),true_pending,Audit,no_yes_pending,+678-555-0001',
    'BYP-2,Fiji,FJ-NBS-02,Test Two,Nailaga,1995,Woman,Youth (15-29),not_1,Audit,true_pending,+679-555-0002',
    'BYP-3,Tonga,TO-NBS-03,Test Three,Pea,1990,Man,Adult (30+),no_yes_pending,Audit,not_1,+676-555-0003',
    'BYP-4,Kiribati,KI-NBS-04,Test Four,Bikenibeu,1993,Woman,Adult (30+),not_1,Audit,YES,+686-555-0004',
  ].join('\n');
  const res = parseAndValidateKoboCsv(bypassCsv, []);
  assert.equal(res.accepted.length, 1);
  assert.equal(res.accepted[0].recordId, 'BYP-4');
  assert.equal(res.accepted[0].pwd, false);
  assert.equal(res.accepted[0].fpic, true);
  assert.equal(res.warnings.filter((w) => /Quarantined/i.test(w)).length, 3);
});

test('12. OWASP CSV formula-injection neutralization prefixes leading =, +, -, @, tab and CR', () => {
  assert.equal(escapeCsvCell('=cmd|\' /C calc\'!A0'), `"'=cmd|' /C calc'!A0"`);
  assert.equal(escapeCsvCell('+678-555-0141'), `"'` + `+678-555-0141"`);
  assert.equal(escapeCsvCell('-2+3'), `"'` + `-2+3"`);
  assert.equal(escapeCsvCell('@SUM(A1:A5)'), `"'@SUM(A1:A5)"`);
  assert.equal(escapeCsvCell('\t=1+1'), `"'\t=1+1"`);
  assert.equal(escapeCsvCell('\r=1+1'), `"'\r=1+1"`);
  assert.equal(escapeCsvCell('Safe "Quoted" Value'), `"Safe ""Quoted"" Value"`);
});

test('13. RFC-4180 quoted CSV handles embedded commas, blocks duplicate record_id replay & site-country mismatch', () => {
  assert.deepEqual(parseCsvRow('K-1,"Kaltak, Mereani","Mangrove, ""Reef"" Audit",true'), ['K-1', 'Kaltak, Mereani', 'Mangrove, "Reef" Audit', 'true']);
  const csv = [
    'record_id,country,site_id,full_name,village,birth_year,gender,age_group,pwd,activity,fpic_consent,phone',
    'KOBO-6001,Vanuatu,VU-NBS-01,"Kaltak, Mereani",Eratap,1994,Woman,Youth (15-29),false,"Mangrove, Reef Audit",true,+678-555-0141',
    'KOBO-6001,Vanuatu,VU-NBS-01,"Kaltak, Mereani",Eratap,1994,Woman,Youth (15-29),false,"Duplicate Replay",true,+678-555-0141',
    'KOBO-6002,Vanuatu,FJ-NBS-02,Mismatch User,Eratap,1990,Man,Adult (30+),false,Survey,true,+678-555-0199',
  ].join('\n');
  const first = parseAndValidateKoboCsv(csv, INITIAL_RAW_RECORDS);
  assert.equal(first.accepted.length, 1);
  assert.equal(first.accepted[0].fullName, 'Kaltak, Mereani');
  assert.equal(first.accepted[0].activity, 'Mangrove, Reef Audit');
  assert.ok(first.warnings.some((w) => /duplicate record_id/i.test(w)));
  assert.ok(first.warnings.some((w) => /does not match country/i.test(w)));

  // Re-committing already-ingested batch must accept 0 rows (idempotent)
  const replay = parseAndValidateKoboCsv(SAMPLE_KOBO_CSV, [...INITIAL_RAW_RECORDS, ...parseAndValidateKoboCsv(SAMPLE_KOBO_CSV, INITIAL_RAW_RECORDS).accepted]);
  assert.equal(replay.accepted.length, 0);
});

test('14. Intersectional 12-cell GEDSI matrix classifies Other / Non-binary without folding into Men', () => {
  const custom = [
    ...INITIAL_RAW_RECORDS,
    { recordId: 'KOBO-9001', country: 'Fiji', siteId: 'FJ-NBS-02', fullName: 'Tala Samuela', village: 'Nailaga', birthYear: 1999, gender: 'Non-binary', ageGroup: 'Youth (15-29)', pwd: false, activity: 'Youth Inclusion Forum', fpic: true, phone: '+679-555-0999', grievanceNote: null, quarter: '2026-Q4' },
    { recordId: 'KOBO-9002', country: 'Tonga', siteId: 'TO-NBS-03', fullName: 'Hina Moala', village: 'Pea', birthYear: 1982, gender: 'Other', ageGroup: 'Adult (30+)', pwd: true, activity: 'Governance Dialogue', fpic: true, phone: '+676-555-0998', grievanceNote: null, quarter: '2026-Q4' },
  ];
  const base = deduplicateParticipants(INITIAL_RAW_RECORDS, 'All');
  const res = deduplicateParticipants(custom, 'All');
  assert.equal(res.uniqueCount, base.uniqueCount + 2);
  assert.equal(res.cellSum, res.uniqueCount);
  assert.equal(res.cells.other_youth_nonpwd, 1);
  assert.equal(res.cells.other_adult_pwd, 1);
  assert.equal(res.cells.man_youth_nonpwd, base.cells.man_youth_nonpwd);
  assert.equal(res.cells.man_adult_pwd, base.cells.man_adult_pwd);
});

test('15. Public Viewer strict allowlist strips raw GPS, fullName, village, phone, participantKey and grievanceNotes', () => {
  const dedup = deduplicateParticipants(INITIAL_RAW_RECORDS, 'All');
  const pub = applySafeguardingView('public', INITIAL_SITES, dedup.participants);
  for (const s of pub.safeSites) {
    assert.equal('lat' in s, false, 'Public site must not expose raw lat');
    assert.equal('lng' in s, false, 'Public site must not expose raw lng');
  }
  for (const p of pub.safeParticipants) {
    assert.equal('fullName' in p, false, 'Public participant must not expose fullName');
    assert.equal('village' in p, false, 'Public participant must not expose raw village');
    assert.equal('birthYear' in p, false, 'Public participant must not expose birthYear');
    assert.equal('phone' in p, false, 'Public participant must not expose raw phone');
    assert.equal('participantKey' in p, false, 'Public participant must not expose participantKey');
    assert.equal('grievanceNotes' in p, false, 'Public participant must not expose grievanceNotes');
    assert.equal(p.displayVillage, 'District Masked (FPIC)');
  }
});
