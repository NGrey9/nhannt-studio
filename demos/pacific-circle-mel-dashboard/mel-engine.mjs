// Pacific CIRCLE (Kiwa Initiative) MEL Dashboard — Deterministic Core Data & Safeguarding Engine
// Zero external dependencies (ES Module — runs identically in Browser & Node.js >= 20)
// NOTE: All seeded records below are clearly marked ILLUSTRATIVE PROTOTYPE FIXTURES for PoC demonstration only.

export const COUNTRIES = ['Vanuatu', 'Fiji', 'Tonga', 'Kiribati'];

export const NBS_CRITERIA = [
  { id: 'c1', short: 'Societal Challenges', full: 'C1: Addresses Climate & DRR Societal Challenges' },
  { id: 'c2', short: 'Design at Scale', full: 'C2: Landscape / Island-Scale Ecosystem Design' },
  { id: 'c3', short: 'Biodiversity Gain', full: 'C3: Measurable Biodiversity Net Gain' },
  { id: 'c4', short: 'Economic Viability', full: 'C4: Resilient Livelihoods & Economic Viability' },
  { id: 'c5', short: 'Inclusive Governance', full: 'C5: GEDSI & Locally-Led Governance (FPIC)' },
  { id: 'c6', short: 'Balance Trade-Offs', full: 'C6: Equitable Ecosystem & Land Trade-Offs' },
  { id: 'c7', short: 'Adaptive Mgmt', full: 'C7: Evidence-Based Adaptive Management' },
  { id: 'c8', short: 'Sustainability', full: 'C8: Mainstreaming & Post-2029 Sustainability' },
];

export const INITIAL_SITES = [
  {
    id: 'VU-NBS-01',
    country: 'Vanuatu',
    province: 'Shefa Province (Efate)',
    name: 'Eratap Coastal Mangrove & Fisheries Collective',
    partner: 'Vanuatu Local CSO Partner (Illustrative)',
    collective: 'Eratap Women & Youth Mangrove Guild',
    nbsType: 'Mangrove Regeneration & Coastal Buffer',
    hectares: 42.5,
    lat: -17.7814,
    lng: 168.3821,
    maskedRegion: 'Shefa Province · Masked ±15 km (FPIC)',
    fpicVerified: true,
    sensitiveSite: true,
    policyOutcomes: 2,
    radar: {
      baseline: [64, 52, 58, 49, 71, 55, 48, 44],
      midline:  [78, 69, 74, 67, 84, 70, 72, 65],
      endline:  [90, 84, 88, 82, 94, 83, 87, 85],
    },
  },
  {
    id: 'FJ-NBS-02',
    country: 'Fiji',
    province: 'Ba Province (Viti Levu)',
    name: 'Ba River Watershed & Climate-Smart Agroforestry',
    partner: 'Fiji Community Adaptation Network (Illustrative)',
    collective: 'Ba Women Farmers & Disability Inclusion Circle',
    nbsType: 'Watershed Restoration & Agroforestry',
    hectares: 68.0,
    lat: -17.5342,
    lng: 177.6741,
    maskedRegion: 'Ba Province · Masked ±15 km (FPIC)',
    fpicVerified: true,
    sensitiveSite: false,
    policyOutcomes: 3,
    radar: {
      baseline: [68, 59, 54, 56, 66, 58, 52, 49],
      midline:  [81, 74, 71, 73, 82, 72, 75, 68],
      endline:  [92, 86, 85, 86, 93, 84, 89, 86],
    },
  },
  {
    id: 'TO-NBS-03',
    country: 'Tonga',
    province: 'Tongatapu (Eastern Lagoon)',
    name: 'Fangaʻuta Lagoon Seagrass & Ridge-to-Reef Reserve',
    partner: 'Tonga Community Development Trust (Illustrative)',
    collective: 'Fangaʻuta Youth & Elder Coastal Stewards',
    nbsType: 'Coastal Lagoon & Seagrass Restoration',
    hectares: 31.2,
    lat: -21.1789,
    lng: -175.1583,
    maskedRegion: 'Tongatapu District · Masked ±15 km (FPIC)',
    fpicVerified: true,
    sensitiveSite: true,
    policyOutcomes: 2,
    radar: {
      baseline: [61, 48, 55, 46, 69, 51, 47, 42],
      midline:  [76, 66, 72, 64, 83, 68, 70, 63],
      endline:  [88, 82, 87, 80, 92, 81, 86, 84],
    },
  },
  {
    id: 'KI-NBS-04',
    country: 'Kiribati',
    province: 'South Tarawa & Abaiang Atoll',
    name: 'Atoll Salt-Tolerant Coastal Bio-Shield & Food Gardens',
    partner: 'FSP Kiribati Partner Collective (Illustrative)',
    collective: 'Tarawa Women & Youth Atoll Resilience Group',
    nbsType: 'Atoll Coastal Bio-Shield & Salt-Tolerant Crops',
    hectares: 19.8,
    lat: 1.3291,
    lng: 172.9790,
    maskedRegion: 'Gilbert Islands · Masked ±20 km (FPIC)',
    fpicVerified: true,
    sensitiveSite: true,
    policyOutcomes: 1,
    radar: {
      baseline: [70, 46, 49, 44, 65, 50, 45, 40],
      midline:  [83, 64, 67, 63, 80, 67, 69, 62],
      endline:  [91, 80, 82, 79, 91, 80, 85, 81],
    },
  },
];

// Raw attendance / activity rows intentionally containing repeat attendances across workshops to prove deduplication!
export const INITIAL_RAW_RECORDS = [
  { recordId: 'KOBO-1001', country: 'Vanuatu', siteId: 'VU-NBS-01', fullName: 'Mereani Kaltak', village: 'Eratap', birthYear: 1994, gender: 'Woman', ageGroup: 'Youth (15-29)', pwd: false, activity: 'Mangrove Nursery Training', fpic: true, phone: '+678-555-0141', grievanceNote: null, quarter: '2026-Q3' },
  { recordId: 'KOBO-1002', country: 'Vanuatu', siteId: 'VU-NBS-01', fullName: 'Mereani Kaltak', village: 'Eratap', birthYear: 1994, gender: 'Woman', ageGroup: 'Youth (15-29)', pwd: false, activity: 'Baseline NbS Radar Workshop', fpic: true, phone: '+678-555-0141', grievanceNote: null, quarter: '2026-Q4' },
  { recordId: 'KOBO-1003', country: 'Vanuatu', siteId: 'VU-NBS-01', fullName: 'Lina Tari', village: 'Eratap', birthYear: 1978, gender: 'Woman', ageGroup: 'Adult (30+)', pwd: true, activity: 'Inclusive Governance & FPIC', fpic: true, phone: '+678-555-0188', grievanceNote: 'Requested ramp & audio briefing for coastal field visit (Resolved)', quarter: '2026-Q4' },
  { recordId: 'KOBO-1004', country: 'Vanuatu', siteId: 'VU-NBS-01', fullName: 'Samuel Vira', village: 'Eratap', birthYear: 2001, gender: 'Man', ageGroup: 'Youth (15-29)', pwd: false, activity: 'GIS Transect Survey', fpic: true, phone: '+678-555-0192', grievanceNote: null, quarter: '2026-Q4' },
  { recordId: 'KOBO-2001', country: 'Fiji', siteId: 'FJ-NBS-02', fullName: 'Sereana Vuniwaqa', village: 'Nailaga', birthYear: 1986, gender: 'Woman', ageGroup: 'Adult (30+)', pwd: false, activity: 'Agroforestry Soil Monitoring', fpic: true, phone: '+679-555-0210', grievanceNote: null, quarter: '2026-Q3' },
  { recordId: 'KOBO-2002', country: 'Fiji', siteId: 'FJ-NBS-02', fullName: 'Sereana Vuniwaqa', village: 'Nailaga', birthYear: 1986, gender: 'Woman', ageGroup: 'Adult (30+)', pwd: false, activity: 'Provincial Policy Dialogue', fpic: true, phone: '+679-555-0210', grievanceNote: null, quarter: '2026-Q4' },
  { recordId: 'KOBO-2003', country: 'Fiji', siteId: 'FJ-NBS-02', fullName: 'Ratu Jone Waqa', village: 'Nailaga', birthYear: 1998, gender: 'Man', ageGroup: 'Youth (15-29)', pwd: true, activity: 'Watershed Mapping & Kobo', fpic: true, phone: '+679-555-0244', grievanceNote: null, quarter: '2026-Q4' },
  { recordId: 'KOBO-2004', country: 'Fiji', siteId: 'FJ-NBS-02', fullName: 'Anaseini Roko', village: 'Sorokoba', birthYear: 2000, gender: 'Woman', ageGroup: 'Youth (15-29)', pwd: true, activity: 'Women Collective Finance', fpic: true, phone: '+679-555-0299', grievanceNote: 'Safeguarding feedback logged & reviewed by PMU', quarter: '2026-Q4' },
  { recordId: 'KOBO-3001', country: 'Tonga', siteId: 'TO-NBS-03', fullName: 'Mele Tupou', village: 'Nukuhetulu', birthYear: 1989, gender: 'Woman', ageGroup: 'Adult (30+)', pwd: false, activity: 'Seagrass Baseline Transect', fpic: true, phone: '+676-555-0311', grievanceNote: null, quarter: '2026-Q3' },
  { recordId: 'KOBO-3002', country: 'Tonga', siteId: 'TO-NBS-03', fullName: 'Sione Finau', village: 'Pea', birthYear: 2002, gender: 'Man', ageGroup: 'Youth (15-29)', pwd: false, activity: 'Ridge-to-Reef Youth Camp', fpic: true, phone: '+676-555-0350', grievanceNote: null, quarter: '2026-Q4' },
  { recordId: 'KOBO-3003', country: 'Tonga', siteId: 'TO-NBS-03', fullName: 'Ana Latu', village: 'Nukuhetulu', birthYear: 1972, gender: 'Woman', ageGroup: 'Adult (30+)', pwd: true, activity: 'Traditional Knowledge FPIC', fpic: true, phone: '+676-555-0388', grievanceNote: null, quarter: '2026-Q4' },
  { recordId: 'KOBO-4001', country: 'Kiribati', siteId: 'KI-NBS-04', fullName: 'Nei Tearia Tebano', village: 'Bikenibeu', birthYear: 1996, gender: 'Woman', ageGroup: 'Youth (15-29)', pwd: false, activity: 'Coastal Bio-Shield Planting', fpic: true, phone: '+686-555-0412', grievanceNote: null, quarter: '2026-Q3' },
  { recordId: 'KOBO-4002', country: 'Kiribati', siteId: 'KI-NBS-04', fullName: 'Nei Tearia Tebano', village: 'Bikenibeu', birthYear: 1996, gender: 'Woman', ageGroup: 'Youth (15-29)', pwd: false, activity: 'Atoll Salt-Tolerant Garden', fpic: true, phone: '+686-555-0412', grievanceNote: null, quarter: '2026-Q4' },
  { recordId: 'KOBO-4003', country: 'Kiribati', siteId: 'KI-NBS-04', fullName: 'Bwebwe Ioteba', village: 'Abaiang', birthYear: 1981, gender: 'Man', ageGroup: 'Adult (30+)', pwd: true, activity: 'Community PRRP Reflection', fpic: true, phone: '+686-555-0477', grievanceNote: null, quarter: '2026-Q4' },
];

export const INITIAL_QUALITATIVE_EVIDENCE = [
  {
    id: 'EV-01',
    country: 'Vanuatu',
    siteId: 'VU-NBS-01',
    sourceType: 'PRRP Reflection',
    date: '2026-11-18',
    tags: ['Women Leadership', 'Mangroves', 'FPIC', 'Safeguarding'],
    title: 'Women-Led Mangrove Nursery Restores Tidal Crab Catch Near Eratap',
    summary: 'Community collective co-designed tidal buffer zones with elders; accessible boardwalk paths enabled older adults and PWDs to participate in seedling monitoring.',
    sensitive: false,
  },
  {
    id: 'EV-02',
    country: 'Fiji',
    siteId: 'FJ-NBS-02',
    sourceType: 'Policy Outcome Brief',
    date: '2026-12-02',
    tags: ['GEDSI', 'Watershed', 'Policy Influence'],
    title: 'Ba Provincial Council Adopts Inclusive NbS Criteria in District DRR Plan',
    summary: 'Following partner-facilitated KIIs and watershed flood modelling, district authorities integrated disability-inclusive evacuation signage and vetiver bank stabilization.',
    sensitive: false,
  },
  {
    id: 'EV-03',
    country: 'Tonga',
    siteId: 'TO-NBS-03',
    sourceType: 'FGD Synthesis',
    date: '2026-11-26',
    tags: ['Youth', 'Coastal Lagoon', 'Cultural Heritage'],
    title: 'Youth Stewards Map Seagrass Beds With Traditional Fishing Boundaries Masked',
    summary: 'FGD participants confirmed FPIC consent for public regional reporting only when sacred coastal harvesting coordinates remain masked at district centroid precision.',
    sensitive: true,
  },
  {
    id: 'EV-04',
    country: 'Kiribati',
    siteId: 'KI-NBS-04',
    sourceType: 'KII Case Study',
    date: '2026-12-09',
    tags: ['Atoll Resilience', 'PWDs', 'Livelihoods'],
    title: 'Raised Salt-Tolerant Kitchen Gardens Buffer King-Tide Salinity on South Tarawa',
    summary: 'Raised compost-bed prototypes built by youth and PWD collectives reduced freshwater irrigation demand during high-tide intrusion events.',
    sensitive: false,
  },
];

export const SAMPLE_KOBO_CSV = `record_id,country,site_id,full_name,village,birth_year,gender,age_group,pwd,activity,fpic_consent,phone
KOBO-5001,Vanuatu,VU-NBS-01,Mereani Kaltak,Eratap,1994,Woman,Youth (15-29),false,Mangrove Survival Audit,true,+678-555-0141
KOBO-5002,Fiji,FJ-NBS-02,Sereana Vuniwaqa,Nailaga,1986,Woman,Adult (30+),false,Climate Finance Clinic,true,+679-555-0210
KOBO-5003,Tonga,TO-NBS-03,Losa Vaea,Nukuhetulu,1999,Woman,Youth (15-29),true,Lagoon Seagrass Monitoring,true,+676-555-0391
KOBO-5004,Kiribati,KI-NBS-04,Tebau Rimon,Bikenibeu,1991,Woman,Adult (30+),false,Coastal Bio-Shield Review,false,+686-555-0498
KOBO-5005,Vanuatu,VU-NBS-01,Losa Vaea,Eratap,1999,Woman,Youth (15-29),true,Cross-Country Exchange,true,+678-555-0175`;

/** Deterministic composite participant key so multi-event attendees never double-count */
export function buildParticipantKey(rec) {
  const norm = (v) => String(v || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return `${norm(rec.country)}|${norm(rec.fullName)}|${norm(rec.village)}|${Number(rec.birthYear) || 0}`;
}

/**
 * Deduplicate raw attendance records into unique participants + mutually exclusive intersectional GEDSI buckets
 * (Guarantees sum of intersectional cells === exact unique participant count — zero overlap inflation!)
 */
export function deduplicateParticipants(rawRecords, countryFilter = 'All') {
  const filtered = countryFilter === 'All'
    ? rawRecords
    : rawRecords.filter((r) => r.country === countryFilter);

  const uniqueMap = new Map();
  let duplicateEventsMerged = 0;

  for (const r of filtered) {
    const key = buildParticipantKey(r);
    if (uniqueMap.has(key)) {
      duplicateEventsMerged++;
      const existing = uniqueMap.get(key);
      existing.touchpoints += 1;
      if (!existing.activities.includes(r.activity)) existing.activities.push(r.activity);
      if (r.pwd) existing.pwd = true;
      if (!r.fpic) existing.fpic = false;
      if (r.grievanceNote) existing.grievanceNotes.push(r.grievanceNote);
    } else {
      uniqueMap.set(key, {
        participantKey: key,
        country: r.country,
        siteId: r.siteId,
        fullName: r.fullName,
        village: r.village,
        birthYear: Number(r.birthYear) || 0,
        gender: r.gender,
        ageGroup: r.ageGroup,
        pwd: Boolean(r.pwd),
        fpic: Boolean(r.fpic),
        phone: r.phone || '',
        touchpoints: 1,
        activities: [r.activity],
        grievanceNotes: r.grievanceNote ? [r.grievanceNote] : [],
      });
    }
  }

  const unique = [...uniqueMap.values()];
  // Mutually exclusive 12-cell intersectional GEDSI matrix: Gender (Woman / Man / Other-Non-binary) x Age (Youth / Adult) x PWD (Yes / No)
  const cells = {
    woman_youth_pwd: 0,
    woman_youth_nonpwd: 0,
    woman_adult_pwd: 0,
    woman_adult_nonpwd: 0,
    man_youth_pwd: 0,
    man_youth_nonpwd: 0,
    man_adult_pwd: 0,
    man_adult_nonpwd: 0,
    other_youth_pwd: 0,
    other_youth_nonpwd: 0,
    other_adult_pwd: 0,
    other_adult_nonpwd: 0,
  };

  let womenTotal = 0, youthTotal = 0, pwdTotal = 0, fpicVerifiedCount = 0;
  for (const p of unique) {
    const gNorm = String(p.gender || '').trim().toLowerCase();
    const gKey = (gNorm === 'woman' || gNorm === 'female')
      ? 'woman'
      : (gNorm === 'man' || gNorm === 'male')
        ? 'man'
        : 'other';
    const isYouth = String(p.ageGroup || '').startsWith('Youth');
    if (gKey === 'woman') womenTotal++;
    if (isYouth) youthTotal++;
    if (p.pwd) pwdTotal++;
    if (p.fpic) fpicVerifiedCount++;

    const aKey = isYouth ? 'youth' : 'adult';
    const dKey = p.pwd ? 'pwd' : 'nonpwd';
    cells[`${gKey}_${aKey}_${dKey}`] += 1;
  }

  const cellSum = Object.values(cells).reduce((a, b) => a + b, 0);

  return {
    rawEventCount: filtered.length,
    uniqueCount: unique.length,
    duplicateEventsMerged,
    womenTotal,
    youthTotal,
    pwdTotal,
    fpicVerifiedCount,
    cells,
    cellSum,
    participants: unique,
  };
}

const ISO2 = { Vanuatu: 'VU', Fiji: 'FJ', Tonga: 'TO', Kiribati: 'KI' };

/** Role-based safeguarding view: Public Viewer strictly strips raw GPS, PII, village, keys & grievances */
export function applySafeguardingView(role, sites, participants) {
  const isAdmin = role === 'admin';
  const safeSites = sites.map((s) => {
    const displayCoords = isAdmin
      ? `${s.lat.toFixed(4)}, ${s.lng.toFixed(4)}`
      : s.sensitiveSite
        ? s.maskedRegion
        : `${s.lat.toFixed(1)}°, ${s.lng.toFixed(1)}° (Approx. District)`;
    const coordMasked = !isAdmin && s.sensitiveSite;
    if (isAdmin) {
      return { ...s, displayCoords, coordMasked };
    }
    // Strict Public Viewer allowlist — zero raw lat/lng leakage on returned objects!
    return {
      id: s.id,
      country: s.country,
      province: s.province,
      name: s.name,
      partner: s.partner,
      collective: s.collective,
      nbsType: s.nbsType,
      hectares: s.hectares,
      maskedRegion: s.maskedRegion,
      fpicVerified: s.fpicVerified,
      sensitiveSite: s.sensitiveSite,
      policyOutcomes: s.policyOutcomes,
      radar: s.radar,
      displayCoords,
      coordMasked,
    };
  });

  const safeParticipants = participants.map((p, i) => {
    const displayName = isAdmin ? p.fullName : `Participant #${String(i + 1).padStart(3, '0')} (${ISO2[p.country] || 'PC'})`;
    const displayVillage = isAdmin ? p.village : 'District Masked (FPIC)';
    const displayPhone = isAdmin ? p.phone : '[REDACTED — PMU ONLY]';
    const displayGrievance = isAdmin
      ? (p.grievanceNotes.length ? p.grievanceNotes.join('; ') : 'None')
      : (p.grievanceNotes.length ? '[SAFEGUARDING LOG LOCKED]' : 'None');
    if (isAdmin) {
      return { ...p, displayName, displayVillage, displayPhone, displayGrievance };
    }
    // Strict Public Viewer allowlist — zero raw fullName, village, birthYear, phone, participantKey, or grievanceNotes!
    return {
      country: p.country,
      siteId: p.siteId,
      gender: p.gender,
      ageGroup: p.ageGroup,
      pwd: p.pwd,
      fpic: p.fpic,
      touchpoints: p.touchpoints,
      activities: [...p.activities],
      displayName,
      displayVillage,
      displayPhone,
      displayGrievance,
    };
  });

  return { safeSites, safeParticipants };
}

/** Aggregate 8-criterion IUCN NbS Radar across selected country/sites */
export function aggregateNbSRadar(sites, countryFilter = 'All', siteId = 'All') {
  const subset = sites.filter((s) =>
    (countryFilter === 'All' || s.country === countryFilter) &&
    (siteId === 'All' || s.id === siteId)
  );
  if (subset.length === 0) {
    return { baseline: Array(8).fill(0), midline: Array(8).fill(0), endline: Array(8).fill(0), count: 0 };
  }
  const avg = (phase) =>
    Array.from({ length: 8 }, (_, idx) =>
      Math.round(subset.reduce((acc, s) => acc + s.radar[phase][idx], 0) / subset.length)
    );
  const baseline = avg('baseline');
  const midline = avg('midline');
  const endline = avg('endline');
  const mean = (arr) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
  return {
    baseline,
    midline,
    endline,
    baselineAvg: mean(baseline),
    midlineAvg: mean(midline),
    endlineAvg: mean(endline),
    count: subset.length,
  };
}

/** Strict RFC-4180 quote-aware single CSV row parser */
export function parseCsvRow(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

/** OWASP CSV formula-injection neutralization for Donor / PMU spreadsheet exports */
export function escapeCsvCell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  return `"${s.replace(/"/g, '""')}"`;
}

const parseStrictBool = (val) => /^(?:true|yes|1)$/i.test(String(val ?? '').trim());
const SITE_COUNTRY_MAP = new Map(INITIAL_SITES.map((s) => [s.id, s.country]));

/** Parse KoboToolbox / Excel CSV string with strict country/site schema validation, idempotency & FPIC gate */
export function parseAndValidateKoboCsv(csvText, existingRawRecords) {
  const lines = String(csvText || '').trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return { ok: false, accepted: [], warnings: ['CSV must contain a header row and at least one data row.'], duplicatesDetected: 0 };
  }
  const headers = parseCsvRow(lines[0]).map((h) => h.toLowerCase());
  const idx = (name) => headers.indexOf(name);
  const required = ['record_id', 'country', 'site_id', 'full_name', 'village', 'birth_year', 'gender', 'age_group', 'pwd', 'activity', 'fpic_consent'];
  const missing = required.filter((k) => idx(k) === -1);
  if (missing.length > 0) {
    return { ok: false, accepted: [], warnings: [`Missing required KoboToolbox columns: ${missing.join(', ')}`], duplicatesDetected: 0 };
  }

  const existingKeys = new Set(existingRawRecords.map(buildParticipantKey));
  const existingRecordIds = new Set(
    existingRawRecords.map((r) => String(r.recordId || '').trim().toUpperCase()).filter(Boolean)
  );
  const accepted = [];
  const warnings = [];
  let duplicatesDetected = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvRow(lines[i]);
    const rec = {
      recordId: cols[idx('record_id')] || `IMP-${i}`,
      country: cols[idx('country')] || '',
      siteId: cols[idx('site_id')] || '',
      fullName: cols[idx('full_name')] || '',
      village: cols[idx('village')] || '',
      birthYear: Number(cols[idx('birth_year')]),
      gender: cols[idx('gender')] || 'Woman',
      ageGroup: cols[idx('age_group')] || 'Adult (30+)',
      pwd: parseStrictBool(cols[idx('pwd')]),
      activity: cols[idx('activity')] || 'Field Activity',
      fpic: parseStrictBool(cols[idx('fpic_consent')]),
      phone: idx('phone') !== -1 ? (cols[idx('phone')] || '') : '',
      grievanceNote: null,
      quarter: '2026-Q4',
    };

    const normRecordId = rec.recordId.trim().toUpperCase();
    if (existingRecordIds.has(normRecordId)) {
      warnings.push(`Row ${i} (${rec.recordId}): Skipped — duplicate record_id already ingested (idempotent replay protection).`);
      continue;
    }
    if (!COUNTRIES.includes(rec.country)) {
      warnings.push(`Row ${i} (${rec.recordId}): Rejected — country "${rec.country}" outside Vanuatu/Fiji/Tonga/Kiribati.`);
      continue;
    }
    const expectedCountry = SITE_COUNTRY_MAP.get(rec.siteId);
    if (!expectedCountry || expectedCountry !== rec.country) {
      warnings.push(`Row ${i} (${rec.recordId}): Rejected — site_id "${rec.siteId}" does not match country "${rec.country}".`);
      continue;
    }
    if (!rec.fpic) {
      warnings.push(`Row ${i} (${rec.recordId}): Quarantined — FPIC consent is not explicitly verified (requires partner confirmation before publishing).`);
      continue;
    }
    const key = buildParticipantKey(rec);
    if (existingKeys.has(key)) {
      duplicatesDetected++;
      warnings.push(`Row ${i} (${rec.recordId}): Repeat attendee "${rec.fullName}" linked to existing unique participant key (0 double-count).`);
    } else {
      existingKeys.add(key);
    }
    existingRecordIds.add(normRecordId);
    accepted.push(rec);
  }

  return { ok: true, accepted, warnings, duplicatesDetected };
}

/** Deterministic SHA-256 batch audit hash (works identically in Browser Web Crypto & Node >= 20) */
export async function sha256BatchReceipt(payload) {
  const canonical = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(canonical);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
