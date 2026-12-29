// Lowestoft Town Hall Digital Hub & Modes/Rialtas Architecture Engine
// Zero external dependencies — deterministic ESM for browser & Node.js tests.
// Scope: Lowestoft Town Council ITT (UK Find a Tender 114179-2026 / ocds-h6vhtk-07c92d).

export const STUDIO_META = Object.freeze({
  demoNumber: 58,
  slug: 'lowestoft-town-hall-hub',
  tenderRef: 'UK FTS 114179-2026 / ocds-h6vhtk-07c92d',
  buyer: 'Lowestoft Town Council',
  deadline: '4 January 2027 (23:59 GMT)',
  budgetCapNetGBP: 20000,
  proposedBuildNetGBP: 12000,
  proposedHosting2YrNetGBP: 2800,
  proposedTotalNetGBP: 14800,
  vatSupplierRatePct: 0,
  illustrativeNotice:
    'Illustrative sample figures, bookings, and catalogue entries shown for technical architecture preview; official Town Hall branding, rates, Rialtas nominal codes, and Modes records will be loaded following Stage 1 written sign-off.',
});

// ---------------------------------------------------------------------------
// 1. WCAG 2.2 AAA Exact sRGB Contrast Calculator (0.04045 threshold)
// ---------------------------------------------------------------------------
export const PALETTE_AUDIT_PAIRS = Object.freeze([
  { id: 'body-on-canvas', label: 'Maritime Navy Ink on Limestone Parchment', fg: '#0E2433', bg: '#F7F5F0', role: 'Primary body copy' },
  { id: 'body-on-card', label: 'Maritime Navy Ink on Pure White Card', fg: '#0E2433', bg: '#FFFFFF', role: 'Cards & data tables' },
  { id: 'muted-on-card', label: 'Muted Harbour Slate on Pure White', fg: '#394D5C', bg: '#FFFFFF', role: 'Secondary metadata' },
  { id: 'white-on-navy', label: 'White Text on Maritime Navy Header', fg: '#FFFFFF', bg: '#0E2433', role: 'Hero banner & primary CTA' },
  { id: 'white-on-teal', label: 'White Text on Heritage Slate-Teal', fg: '#FFFFFF', bg: '#15475C', role: 'Active tab & civic badges' },
  { id: 'white-on-brick', label: 'White Text on Victorian Brick', fg: '#FFFFFF', bg: '#7E3110', role: 'Heritage trail & alerts' },
  { id: 'white-on-pine', label: 'White Text on Suffolk Coastal Pine', fg: '#FFFFFF', bg: '#144D39', role: 'Verified / sign-off status' },
]);

export function hexToRgb(hex) {
  if (typeof hex !== 'string') throw new TypeError('hex must be a string');
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new RangeError(`Invalid 6-digit hex: ${hex}`);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const chan = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * chan[0] + 0.7152 * chan[1] + 0.0722 * chan[2];
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function auditPaletteAAA(pairs = PALETTE_AUDIT_PAIRS) {
  const rows = pairs.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, passAA: ratio >= 4.5, passAAA: ratio >= 7.0 };
  });
  return {
    total: rows.length,
    aaaCount: rows.filter((r) => r.passAAA).length,
    minRatio: Math.min(...rows.map((r) => r.ratio)),
    maxRatio: Math.max(...rows.map((r) => r.ratio)),
    allAAA: rows.every((r) => r.passAAA),
    rows,
  };
}

// ---------------------------------------------------------------------------
// 2. Security Guards: OWASP CSV, 30/30 Path Traversal & URI, Bounded DAG Validator
// ---------------------------------------------------------------------------
const FORMULA_PREFIX_RE = /^[\s\u0000-\u001f]*[=+\-@\t\r\n]/;

export function sanitizeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  let str;
  if (typeof value === 'string') {
    str = value;
  } else if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    str = String(value);
  } else if (typeof value === 'symbol') {
    str = value.description ? `[symbol:${value.description}]` : '[symbol]';
  } else {
    try {
      str = JSON.stringify(value);
      if (typeof str !== 'string') str = '[object]';
    } catch {
      str = '[unserializable]';
    }
  }
  const normalized = str.replace(/\r\n/g, ' ').replace(/[\r\n]/g, ' ');
  const safe = FORMULA_PREFIX_RE.test(normalized) ? `'${normalized}` : normalized;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildSafeCsv(headers, rows) {
  const headerLine = headers.map((h) => sanitizeCsvCell(h)).join(',');
  const bodyLines = rows.map((row) => headers.map((h) => sanitizeCsvCell(row[h])).join(','));
  return [headerLine, ...bodyLines].join('\n');
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function validateBoundedObject(input, { maxNodes = 2000, maxDepth = 10 } = {}) {
  let visited = 0;
  const activeStack = new Set();

  function walk(node, depth) {
    if (depth > maxDepth) {
      return { ok: false, reason: `Max nesting depth (${maxDepth}) exceeded`, visited };
    }
    if (node === null || typeof node !== 'object') {
      visited += 1;
      if (visited > maxNodes) return { ok: false, reason: `Max node limit (${maxNodes}) exceeded`, visited };
      return { ok: true, visited };
    }
    if (activeStack.has(node)) {
      return { ok: false, reason: 'Circular reference detected', visited };
    }
    visited += 1;
    if (visited > maxNodes) {
      return { ok: false, reason: `Max node limit (${maxNodes}) exceeded`, visited };
    }
    activeStack.add(node);
    const keys = Array.isArray(node) ? node.keys() : Object.keys(node);
    for (const k of keys) {
      if (typeof k === 'string' && FORBIDDEN_KEYS.has(k)) {
        activeStack.delete(node);
        return { ok: false, reason: `Prototype pollution key blocked: ${k}`, visited };
      }
      // Also check own property descriptors for __proto__ literals created via JSON.parse
      const res = walk(node[k], depth + 1);
      if (!res.ok) {
        activeStack.delete(node);
        return res;
      }
    }
    activeStack.delete(node);
    return { ok: true, visited };
  }

  return walk(input, 0);
}

export function isSafeArchivePath(rawPath) {
  if (typeof rawPath !== 'string') return false;
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > 240) return false;
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return false;
  // Decode iteratively up to 3 rounds to defeat single/double/triple percent encoding
  let decoded = trimmed;
  for (let i = 0; i < 3; i += 1) {
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch {
      return false;
    }
  }
  const lower = decoded.toLowerCase();
  if (/[\u0000-\u001f\u007f]/.test(decoded)) return false;
  if (decoded.includes('\\') || trimmed.includes('\\')) return false;
  if (/(^|\/)\.\.(\/|$)/.test(decoded) || decoded.includes('..')) return false;
  if (/^[a-z]:/i.test(decoded) || decoded.startsWith('/') || decoded.startsWith('~')) return false;
  if (/^(javascript|data|vbscript|file|blob|ftp|http|https):/i.test(lower)) return false;
  if (/[<>:"|?*]/.test(decoded)) return false;
  return /^[a-zA-Z0-9][a-zA-Z0-9._/-]*\.(?:jpg|jpeg|png|webp|pdf|mp3|wav|xml|csv)$/i.test(decoded);
}

export function isSafeExternalHttpsUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 300 || /[\u0000-\u001f\s]/.test(trimmed)) return false;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'https:') return false;
    if (!u.hostname || u.hostname === 'localhost' || /^127\.|^10\.|^192\.168\.|^0\./.test(u.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// 3. Town Hall Spaces, Differential Pricing, Catering & Rialtas Ledger Engine
// ---------------------------------------------------------------------------
export const TOWN_HALL_SPACES = Object.freeze([
  {
    id: 'council-chamber',
    name: '1860 Victorian Council Chamber',
    category: 'Civic, Civil Ceremonies & Events',
    capacity: 110,
    accessibility: 'Step-free lift access, hearing loop (T-coil), accessible WC on same floor',
    baseHalfDayGBP: 240,
    rialtasNominalCode: '1100',
    rialtasCostCentre: '401',
    rialtasVatCode: 'E', // Exempt land/room hire (confirm with LTC RFO at Stage 1)
  },
  {
    id: 'heritage-gallery',
    name: 'Heritage Gallery & Exhibition Hall',
    category: 'Exhibitions, Talks & Community Launches',
    capacity: 80,
    accessibility: 'Ground-floor level entry, tactile wayfinding, seating alcoves',
    baseHalfDayGBP: 190,
    rialtasNominalCode: '1105',
    rialtasCostCentre: '402',
    rialtasVatCode: 'E',
  },
  {
    id: 'high-street-suite',
    name: 'High Street Business Meeting Room',
    category: 'Business Meetings & Training',
    capacity: 24,
    accessibility: 'Lift access, 4K hybrid conferencing screen, captions-ready audio',
    baseHalfDayGBP: 95,
    rialtasNominalCode: '1110',
    rialtasCostCentre: '403',
    rialtasVatCode: 'E',
  },
  {
    id: 'courtyard-room',
    name: 'Courtyard Garden Room',
    category: 'Community Workshops & Small Hire',
    capacity: 16,
    accessibility: 'Step-free garden terrace access, natural daylight, acoustic panels',
    baseHalfDayGBP: 75,
    rialtasNominalCode: '1110',
    rialtasCostCentre: '403',
    rialtasVatCode: 'E',
  },
  {
    id: 'coworking-desk',
    name: 'Co-Working Hot Desk (Per Seat)',
    category: 'Sole Traders & Local Enterprise',
    capacity: 1,
    accessibility: 'Height-adjustable desk options, superfast fibre, quiet booths',
    baseHalfDayGBP: 14,
    rialtasNominalCode: '1120',
    rialtasCostCentre: '404',
    rialtasVatCode: 'S', // Standard-rated workspace service (indicative, confirm with RFO)
  },
]);

export const CUSTOMER_TIERS = Object.freeze([
  { id: 'commercial', label: 'Commercial / External Organisation', multiplier: 1.0, badge: 'Standard 100%' },
  { id: 'community', label: 'Lowestoft Community / Voluntary Group', multiplier: 0.65, badge: 'Community -35%' },
  { id: 'charity', label: 'Registered Charity / Heritage Partner', multiplier: 0.5, badge: 'Charity -50%' },
]);

export const TIME_SLOTS = Object.freeze([
  { id: 'half-day', label: 'Half-Day (09:00–13:00 or 13:30–17:30)', multiplier: 1.0 },
  { id: 'full-day', label: 'Full Day (09:00–17:30)', multiplier: 1.75 },
  { id: 'evening-weekend', label: 'Evening / Weekend (18:00–22:00)', multiplier: 1.25 },
]);

export const CATERING_OPTIONS = Object.freeze([
  { id: 'none', label: 'No Catering Required', perHeadGBP: 0, nominalCode: '1130', costCentre: '405', vatCode: 'S' },
  { id: 'tea-pastries', label: 'Courtyard Café Tea, Coffee & Suffolk Pastries', perHeadGBP: 6.5, nominalCode: '1130', costCentre: '405', vatCode: 'S' },
  { id: 'working-lunch', label: 'Working Buffet Lunch (Local Produce + Veg/GF)', perHeadGBP: 14.0, nominalCode: '1130', costCentre: '405', vatCode: 'S' },
  { id: 'civic-reception', label: 'Evening Civic Reception Canapés & Refreshments', perHeadGBP: 18.5, nominalCode: '1130', costCentre: '405', vatCode: 'S' },
]);

export const SAMPLE_EVENTS = Object.freeze([
  {
    id: 'evt-reopen-2027',
    title: 'Spring 2027 Grand Reopening: 1860–2027 Heritage Showcase',
    date: '2027-05-15',
    time: '10:00–16:00',
    spaceId: 'heritage-gallery',
    ticketPriceGBP: 0,
    capacity: 250,
    booked: 184,
    nominalCode: '1140',
    costCentre: '402',
    category: 'Exhibition',
  },
  {
    id: 'evt-drifter-talk',
    title: 'Silver Darlings: Lowestoft Herring Drifters Archive Evening',
    date: '2027-05-22',
    time: '19:00–21:00',
    spaceId: 'council-chamber',
    ticketPriceGBP: 8.5,
    capacity: 100,
    booked: 67,
    nominalCode: '1140',
    costCentre: '401',
    category: 'Heritage Talk',
  },
  {
    id: 'evt-modes-workshop',
    title: 'Community Digitisation & Modes Archive Volunteer Drop-In',
    date: '2027-05-29',
    time: '13:30–16:00',
    spaceId: 'courtyard-room',
    ticketPriceGBP: 0,
    capacity: 16,
    booked: 12,
    nominalCode: '1140',
    costCentre: '403',
    category: 'Volunteer Session',
  },
]);

export function calculateRoomBooking({
  spaceId = 'high-street-suite',
  customerTierId = 'community',
  timeSlotId = 'full-day',
  cateringId = 'tea-pastries',
  attendees = 16,
  bookingRef = 'LTH-2027-0518',
  bookingDate = '2027-05-18',
  dietaryNotes = '2 Vegetarian, 1 Gluten-Free',
} = {}) {
  const space = TOWN_HALL_SPACES.find((s) => s.id === spaceId) || TOWN_HALL_SPACES[0];
  const tier = CUSTOMER_TIERS.find((t) => t.id === customerTierId) || CUSTOMER_TIERS[0];
  const slot = TIME_SLOTS.find((s) => s.id === timeSlotId) || TIME_SLOTS[0];
  const catering = CATERING_OPTIONS.find((c) => c.id === cateringId) || CATERING_OPTIONS[0];

  const safeAttendees = Math.max(1, Math.min(space.capacity, Math.floor(Number(attendees) || 1)));
  const roomNetGBP = Number((space.baseHalfDayGBP * slot.multiplier * tier.multiplier).toFixed(2));
  const roomVatGBP = space.rialtasVatCode === 'S' ? Number((roomNetGBP * 0.2).toFixed(2)) : 0;

  const cateringNetGBP = Number((catering.perHeadGBP * safeAttendees).toFixed(2));
  const cateringVatGBP = cateringNetGBP > 0 ? Number((cateringNetGBP * 0.2).toFixed(2)) : 0;

  const totalNetGBP = Number((roomNetGBP + cateringNetGBP).toFixed(2));
  const totalVatGBP = Number((roomVatGBP + cateringVatGBP).toFixed(2));
  const totalGrossGBP = Number((totalNetGBP + totalVatGBP).toFixed(2));

  // Illustrative Rialtas RBS Omega/Alpha nominal-code journal rows (confirm exact codes w/ LTC RFO at Stage 1)
  const rialtasJournalRows = [
    {
      BookingRef: bookingRef,
      TransDate: bookingDate,
      CostCentre: space.rialtasCostCentre,
      NominalCode: space.rialtasNominalCode,
      VatCode: space.rialtasVatCode,
      Description: `${space.name} (${slot.id}, ${tier.id})`,
      NetGBP: roomNetGBP.toFixed(2),
      VatGBP: roomVatGBP.toFixed(2),
      GrossGBP: (roomNetGBP + roomVatGBP).toFixed(2),
      PaymentSource: 'Stripe-UK-Direct',
    },
  ];
  if (cateringNetGBP > 0) {
    rialtasJournalRows.push({
      BookingRef: bookingRef,
      TransDate: bookingDate,
      CostCentre: catering.costCentre,
      NominalCode: catering.nominalCode,
      VatCode: catering.vatCode,
      Description: `${catering.label} x ${safeAttendees} heads`,
      NetGBP: cateringNetGBP.toFixed(2),
      VatGBP: cateringVatGBP.toFixed(2),
      GrossGBP: (cateringNetGBP + cateringVatGBP).toFixed(2),
      PaymentSource: 'Stripe-UK-Direct',
    });
  }

  const cateringDispatchRow = {
    BookingRef: bookingRef,
    ServiceDate: bookingDate,
    Space: space.name,
    Slot: slot.label,
    Package: catering.label,
    Headcount: cateringNetGBP > 0 ? safeAttendees : 0,
    DietaryNotes: cateringNetGBP > 0 ? String(dietaryNotes || 'None specified').slice(0, 140) : 'N/A',
    CateringNetGBP: cateringNetGBP.toFixed(2),
  };

  return {
    space,
    tier,
    slot,
    catering,
    attendees: safeAttendees,
    roomNetGBP,
    roomVatGBP,
    cateringNetGBP,
    cateringVatGBP,
    totalNetGBP,
    totalVatGBP,
    totalGrossGBP,
    rialtasJournalRows,
    cateringDispatchRow,
    rialtasCsv: buildSafeCsv(
      ['BookingRef', 'TransDate', 'CostCentre', 'NominalCode', 'VatCode', 'Description', 'NetGBP', 'VatGBP', 'GrossGBP', 'PaymentSource'],
      rialtasJournalRows
    ),
    cateringCsv: buildSafeCsv(
      ['BookingRef', 'ServiceDate', 'Space', 'Slot', 'Package', 'Headcount', 'DietaryNotes', 'CateringNetGBP'],
      [cateringDispatchRow]
    ),
  };
}

// ---------------------------------------------------------------------------
// 4. Modes Collection Management Software (Spectrum 5.1) Archive & Redactor
// ---------------------------------------------------------------------------
export const MODES_SAMPLE_ARCHIVE = Object.freeze([
  {
    accessionId: 'LTH.1860.001',
    title: 'Lowestoft Town Hall Opening Elevation & Stained Glass Study (1860)',
    theme: 'Civic & 1860 Town Hall',
    mediaType: 'Photograph',
    dateCreated: '1860',
    creator: 'J.L. Clemence, Architect (Illustrative Specimen)',
    description:
      'Digitised archival plate depicting the High Street Victorian façade and original civic chamber glazing of Lowestoft Town Hall.',
    creditLine: 'Lowestoft Town Hall Civic Collection (Modes Specimen)',
    rights: 'Public Domain',
    mediaPath: 'archive/lth-1860-001-facade.webp',
    externalUrl: null,
    replicatedMedia: false,
  },
  {
    accessionId: 'LTH.1912.044',
    title: 'Steam Drifter "Morning Star" LT 214 Catch & Crew Logbook',
    theme: 'Maritime & Fishing',
    mediaType: 'Document',
    dateCreated: '1912–1914',
    creator: 'Skipper H. Catchpole (Illustrative Specimen)',
    description:
      'Autumn herring voyage entries recording East Anglian fishing grounds, landings at Trawl Basin, and winter refit notes.',
    creditLine: 'Donated to Lowestoft Maritime Heritage Archive (Modes Specimen)',
    rights: 'CC BY-NC 4.0',
    mediaPath: 'archive/lth-1912-044-logbook.pdf',
    externalUrl: null,
    replicatedMedia: false,
  },
  {
    accessionId: 'LTH.1778.019',
    title: 'Lowestoft Soft-Paste Porcelain Underglaze Blue Tea Bowl',
    theme: 'Civic & 1860 Town Hall',
    mediaType: 'Photograph',
    dateCreated: 'c. 1778',
    creator: 'Lowestoft Porcelain Factory (Crown Street)',
    description:
      'Hand-painted coastal chinoiserie vessel produced at the Crown Street kilns, highlighting 18th-century local craftsmanship.',
    creditLine: 'Lowestoft Civic Heritage Trust Loan (Modes Specimen)',
    rights: 'CC BY-NC 4.0',
    mediaPath: 'archive/lth-1778-019-porcelain.webp',
    externalUrl: null,
    replicatedMedia: false,
  },
  {
    accessionId: 'LTH.1943.088',
    title: 'Oral History: HMS Europa & Royal Naval Patrol Service at Sparrows Nest',
    theme: 'Wartime & RNPS',
    mediaType: 'Audio',
    dateCreated: '1994 (Recollections of 1941–1945)',
    creator: 'Lowestoft Community Oral History Project (Illustrative Specimen)',
    description:
      'Recorded recollection of minesweeper crews trained at HMS Europa ("Harry Tate\'s Navy") with synchronised WCAG transcript.',
    creditLine: 'Lowestoft Oral History Collection — Permission Cleared',
    rights: 'In Copyright — Permission Cleared',
    mediaPath: 'archive/lth-1943-088-oral-history.mp3',
    externalUrl: null,
    replicatedMedia: false,
  },
  {
    accessionId: 'LTH.2026.301',
    title: 'Contemporary Record: High Street Restoration & Community Hard-Hat Tour',
    theme: 'Contemporary Engagement',
    mediaType: 'External Link / YouTube',
    dateCreated: '2026',
    creator: 'Lowestoft Town Hall Revitalisation Engagement Team',
    description:
      'Permanent archive pointer linking directly to the official project video hosted on YouTube—avoiding media duplication while preserving metadata & transcript summary.',
    creditLine: 'Lowestoft Town Council Engagement Archive (Linked External Record)',
    rights: 'CC BY-NC 4.0',
    mediaPath: null,
    externalUrl: 'https://www.youtube.com/@LowestoftTownCouncil',
    replicatedMedia: false,
  },
  {
    accessionId: 'LTH.2027.305',
    title: 'Contemporary Record: Lowestoft High Street Scores Community Walk Pack',
    theme: 'Contemporary Engagement',
    mediaType: 'Document',
    dateCreated: '2027',
    creator: 'Town Hall Volunteers & Local Schools Partnership',
    description:
      'Archived temporary engagement event page preserved as a lightweight permanent web record with accessible PDF trail guide.',
    creditLine: 'Lowestoft Town Hall Volunteer Archive',
    rights: 'CC BY-NC 4.0',
    mediaPath: 'archive/lth-2027-305-scores-walk.pdf',
    externalUrl: null,
    replicatedMedia: false,
  },
]);

const SENSITIVE_MODES_FIELDS = new Set([
  'donoremail',
  'donorphone',
  'donoraddress',
  'donorcontact',
  'valuationgbp',
  'insurancevalue',
  'storagebay',
  'storagelocation',
  'acquisitionprice',
  'currentlocationinternal',
]);

const EMAIL_PII_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const UK_PHONE_PII_RE = /(?:\+44\s?|0)(?:7\d{3}|\d{3,4})[\s-]?\d{3}[\s-]?\d{3,4}\b/g;
const UK_POSTCODE_PII_RE = /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi;

export function scrubPiiText(text) {
  if (typeof text !== 'string') return '';
  let redactedCount = 0;
  let out = text.replace(EMAIL_PII_RE, () => {
    redactedCount += 1;
    return '[REDACTED-EMAIL]';
  });
  out = out.replace(UK_PHONE_PII_RE, () => {
    redactedCount += 1;
    return '[REDACTED-PHONE]';
  });
  out = out.replace(UK_POSTCODE_PII_RE, (match) => {
    // Preserve Lowestoft Town Hall public civic postcode NR32 1DE / NR32 1HS only if explicitly civic; scrub personal postcodes
    if (/^NR32\s*1(DE|HS)$/i.test(match)) return match;
    redactedCount += 1;
    return '[REDACTED-POSTCODE]';
  });
  return { text: out, redactedCount };
}

export function ingestModesRecord(rawInput) {
  let parsed;
  if (typeof rawInput === 'string') {
    const trimmed = rawInput.trim();
    if (!trimmed) return { ok: false, errors: ['Empty Modes payload'] };
    if (trimmed.startsWith('<')) {
      // Lightweight safe XML tag extractor for Modes Spectrum 5.1 <Object> fragments (no external XML parser / zero XXE!)
      if (/<!DOCTYPE|<!ENTITY/i.test(trimmed)) {
        return { ok: false, errors: ['XML DOCTYPE/ENTITY declarations blocked (XXE fail-closed guard)'] };
      }
      parsed = Object.create(null);
      const tagRe = /<([A-Za-z][A-Za-z0-9_-]{0,40})>([^<]{0,2000})<\/\1>/g;
      let match;
      let fields = 0;
      while ((match = tagRe.exec(trimmed)) !== null) {
        fields += 1;
        if (fields > 200) return { ok: false, errors: ['Modes XML field limit (200) exceeded'] };
        const key = match[1];
        if (FORBIDDEN_KEYS.has(key)) return { ok: false, errors: [`Blocked key: ${key}`] };
        parsed[key] = match[2].trim();
      }
    } else {
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        return { ok: false, errors: ['Invalid JSON or Modes XML fragment'] };
      }
    }
  } else if (rawInput && typeof rawInput === 'object') {
    parsed = rawInput;
  } else {
    return { ok: false, errors: ['Unsupported Modes input type'] };
  }

  const guard = validateBoundedObject(parsed, { maxNodes: 2000, maxDepth: 10 });
  if (!guard.ok) return { ok: false, errors: [guard.reason] };

  const strippedFields = [];
  const cleanMap = Object.create(null);
  for (const [k, v] of Object.entries(parsed)) {
    const lk = k.toLowerCase();
    if (SENSITIVE_MODES_FIELDS.has(lk)) {
      strippedFields.push(k);
      continue;
    }
    cleanMap[lk] = typeof v === 'string' ? v.trim() : String(v ?? '');
  }

  const accessionId = cleanMap.accessionid || cleanMap.objectidentity || cleanMap.objectnumber || '';
  const title = cleanMap.title || cleanMap.objectname || '';
  const creditLine = cleanMap.creditline || cleanMap.credit || '';
  const rights = cleanMap.rights || cleanMap.licence || '';
  const rawDesc = cleanMap.description || '';
  const mediaPath = cleanMap.mediapath || '';
  const externalUrl = cleanMap.externalurl || '';

  const errors = [];
  if (!accessionId) errors.push('Missing mandatory Spectrum 5.1 field: ObjectIdentity / AccessionId');
  if (!title) errors.push('Missing mandatory field: Title');
  if (!creditLine) errors.push('Missing mandatory field: CreditLine');
  if (!rights) errors.push('Missing mandatory field: Rights');

  if (mediaPath && !isSafeArchivePath(mediaPath)) {
    errors.push(`Blocked unsafe mediaPath (path traversal / protocol guard): ${mediaPath}`);
  }
  if (externalUrl && !isSafeExternalHttpsUrl(externalUrl)) {
    errors.push(`Blocked unsafe externalUrl (strict public HTTPS required): ${externalUrl}`);
  }

  if (errors.length > 0) {
    return { ok: false, errors, strippedFields };
  }

  const descClean = scrubPiiText(rawDesc);
  const creditClean = scrubPiiText(creditLine);

  return {
    ok: true,
    errors: [],
    strippedFields,
    piiRedactions: descClean.redactedCount + creditClean.redactedCount,
    record: {
      accessionId,
      title,
      theme: cleanMap.theme || 'Civic & 1860 Town Hall',
      mediaType: externalUrl ? 'External Link / YouTube' : cleanMap.mediatype || 'Photograph',
      dateCreated: cleanMap.datecreated || cleanMap.date || 'Undated',
      creator: cleanMap.creator || 'Lowestoft Heritage Collection',
      description: descClean.text || 'Catalogue record imported from Modes Spectrum 5.1 export.',
      creditLine: creditClean.text,
      rights,
      mediaPath: mediaPath || null,
      externalUrl: externalUrl || null,
      replicatedMedia: false,
    },
  };
}

export function filterModesArchive(records, { query = '', theme = 'ALL', mediaType = 'ALL', rights = 'ALL' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return records.filter((item) => {
    if (theme !== 'ALL' && item.theme !== theme) return false;
    if (mediaType !== 'ALL' && item.mediaType !== mediaType) return false;
    if (rights !== 'ALL' && item.rights !== rights) return false;
    if (!q) return true;
    const hay = `${item.accessionId} ${item.title} ${item.description} ${item.creator} ${item.creditLine}`.toLowerCase();
    return hay.includes(q);
  });
}

// ---------------------------------------------------------------------------
// 5. Lowestoft Heritage Directory, Map Coordinates & Empirical Link Health (29 Dec 2026)
// ---------------------------------------------------------------------------
export const HERITAGE_DESTINATIONS = Object.freeze([
  {
    id: 'town-hall',
    name: 'Lowestoft Town Hall (1860 Heritage Hub)',
    shortLabel: 'Town Hall (Hub)',
    area: 'High Street, NR32 1HS',
    x: 215,
    y: 178,
    labelDx: 0,
    labelDy: -16,
    walkMinsFromHub: 0,
    url: 'https://www.lowestofttowncouncil.gov.uk/',
    auditDate: '2026-12-29',
    httpStatus: 200,
    linkHealth: 'Hub Anchor',
    linkNote: 'New dedicated Spring 2027 website & gateway to Lowestoft heritage journeys.',
    highlights: 'Grade II listed 1860 civic landmark, Heritage Gallery, Courtyard Café, Modes Digital Archive & Registrar.',
    accessibility: 'Step-free entrance, lift to Council Chamber, accessible toilets & hearing loop.',
  },
  {
    id: 'maritime-museum',
    name: 'Lowestoft Maritime Museum',
    shortLabel: 'Maritime Museum',
    area: 'Sparrows Nest Gardens, Whapload Rd',
    x: 318,
    y: 78,
    labelDx: 0,
    labelDy: -15,
    walkMinsFromHub: 10,
    url: 'https://lowestoftmaritimemuseum.co.uk/',
    auditDate: '2026-12-29',
    httpStatus: 200,
    linkHealth: 'Healthy (HTTPS 200)',
    linkNote: 'Verified HTTP 200 live on 29 Dec 2026; Suffolk Museum of the Year 2012 heritage collection.',
    highlights: 'Historic trawler models, herring fishing gear, Lowestoft drifter heritage & volunteer-led galleries.',
    accessibility: 'Ground-floor access in Sparrows Nest Gardens; nearby park seating.',
  },
  {
    id: 'war-memorial',
    name: 'Lowestoft War Memorial Museum',
    shortLabel: 'War Memorial Museum',
    area: 'Sparrows Nest Gardens (WW2 RNPS HQ)',
    x: 368,
    y: 122,
    labelDx: 6,
    labelDy: 22,
    walkMinsFromHub: 11,
    url: 'https://www.lowestoftwarmemorialmuseum.co.uk/',
    auditDate: '2026-12-29',
    httpStatus: 200,
    linkHealth: 'Healthy (HTTPS 200)',
    linkNote: 'Verified HTTP 200 live on 29 Dec 2026 (note: canonical domain is .co.uk).',
    highlights: 'Housed in the WW2 headquarters of the Royal Naval Patrol Service; Lowestoft civic & wartime memorabilia.',
    accessibility: 'Park-level entry via Sparrows Nest Gardens; volunteer assistance available.',
  },
  {
    id: 'rnps-museum',
    name: 'Royal Naval Patrol Service Museum',
    shortLabel: 'RNPS Museum',
    area: 'Sparrows Nest Gardens (HMS Europa)',
    x: 266,
    y: 116,
    labelDx: -36,
    labelDy: -14,
    walkMinsFromHub: 11,
    url: 'http://www.rnpsa.co.uk/cms/',
    auditDate: '2026-12-29',
    httpStatus: 200,
    linkHealth: 'Warn: HTTP-Only Redirect',
    linkNote: 'Live audit 29 Dec 2026: rnps.lowestoft.org.uk redirects to unencrypted http://www.rnpsa.co.uk/cms/ — CMS alerts editors to verify HTTPS.',
    highlights: 'Dedicated to "Harry Tate\'s Navy" — the 66,000+ minesweeper and anti-submarine crews trained at Lowestoft.',
    accessibility: 'Located inside Sparrows Nest Gardens alongside Maritime & War Memorial museums.',
  },
  {
    id: 'lowestoft-museum',
    name: 'Lowestoft Museum (Broad House)',
    shortLabel: 'Lowestoft Museum',
    area: 'Nicholas Everitt Park, Oulton Broad',
    x: 86,
    y: 224,
    labelDx: 0,
    labelDy: -15,
    walkMinsFromHub: 35,
    url: 'https://www.lowestoftmuseum.org/',
    auditDate: '2026-12-29',
    httpStatus: 503,
    linkHealth: 'Alert: HTTP 503 Expired Domain',
    linkNote: 'Live audit 29 Dec 2026: lowestoftmuseum.org returned HTTP 503 ("DOMAIN_PLACEHOLDER has expired") — automated weekly link monitor protects visitors from dead links!',
    highlights: 'Lowestoft Porcelain collection, Ice Age Pakefield archaeology & Oulton Broad local social history.',
    accessibility: 'Situated inside Nicholas Everitt Park; 10-min bus/car ride from Town Hall.',
  },
  {
    id: 'ness-point',
    name: 'Ness Point (Euroscope — UK Most Easterly Point)',
    shortLabel: 'Ness Point',
    area: 'Gas Works Rd / Seafront',
    x: 416,
    y: 186,
    labelDx: -10,
    labelDy: 22,
    walkMinsFromHub: 15,
    url: 'https://www.lowestofttowncouncil.gov.uk/',
    auditDate: '2026-12-29',
    httpStatus: 200,
    linkHealth: 'Civic Landmark',
    linkNote: 'First place in the UK to see the sunrise — iconic coastal anchor for Town Hall heritage walks.',
    highlights: 'Compass plaque pointing to global capitals, seafront promenade & North Sea maritime panorama.',
    accessibility: 'Paved coastal promenade with level seafront viewing area.',
  },
]);

export function summarizeLinkHealth(destinations = HERITAGE_DESTINATIONS) {
  const healthy = destinations.filter((d) => d.httpStatus === 200 && !d.linkHealth.startsWith('Warn')).length;
  const warnings = destinations.filter((d) => d.linkHealth.startsWith('Warn')).length;
  const broken = destinations.filter((d) => d.httpStatus >= 400).length;
  return { total: destinations.length, healthy, warnings, broken };
}

export function planHeritageTrail(selectedIds = ['town-hall', 'maritime-museum', 'war-memorial']) {
  const stops = HERITAGE_DESTINATIONS.filter((d) => selectedIds.includes(d.id));
  const walkTotalMins = stops.reduce((acc, s) => acc + s.walkMinsFromHub, 0);
  const visitMins = stops.length * 45;
  return {
    stopCount: stops.length,
    stops,
    estimatedWalkMins: Math.round(walkTotalMins * 0.7),
    estimatedTotalDurationMins: Math.round(walkTotalMins * 0.7) + visitMins,
    hasLinkAlert: stops.some((s) => s.httpStatus >= 400 || s.linkHealth.startsWith('Warn')),
  };
}

// ---------------------------------------------------------------------------
// 6. 7-Stage Written Sign-Off, Budget Reconciliation & NLHF Compliance Rules
// ---------------------------------------------------------------------------
export const DELIVERY_STAGES = Object.freeze([
  {
    stage: 1,
    title: 'Appointment, Start-Up Meeting & Branding Review',
    timing: 'January 2027',
    feeNetGBP: 0,
    paymentTrigger: '£0 upfront — written Start-Up Scope & Brand Alignment Note',
    writtenSignOffRequired: true,
    deliverables: 'Confirm aims, audiences, Rialtas codes, Modes export schema, NLHF guidance & milestones.',
  },
  {
    stage: 2,
    title: 'Consultation, Site Map, Wireframes & Design Concepts',
    timing: 'February 2027',
    feeNetGBP: 3600,
    paymentTrigger: '30% Build (£3,600) strictly in arrears on written Design Sign-Off',
    writtenSignOffRequired: true,
    deliverables: 'Remote consultation with Council, partners & volunteers; dual-voice wireframes & NLHF-compliant concepts.',
  },
  {
    stage: 3,
    title: 'Development, Modes Importer, Bookings & Accessibility QA',
    timing: 'March–April 2027 (Jointly Agreed)',
    feeNetGBP: 4800,
    paymentTrigger: '40% Build (£4,800) strictly in arrears on written Staging & WCAG 2.2 AA Sign-Off',
    writtenSignOffRequired: true,
    deliverables: 'WordPress 6.7+ Custom Block Theme, differential room/event bookings + Rialtas/catering CSV, Modes archive & Heritage Map.',
  },
  {
    stage: 4,
    title: 'Final Sign-Off, Staff/Volunteer Training & Launch',
    timing: 'May 2027 (Spring Reopening)',
    feeNetGBP: 2400,
    paymentTrigger: '20% Build (£2,400) strictly in arrears on written Go-Live Sign-Off',
    writtenSignOffRequired: true,
    deliverables: 'Recorded remote training, plain-English Volunteer CMS Guide, DNS/TLS/domain launch & analytics setup.',
  },
  {
    stage: 5,
    title: 'Post-Launch Support, Maintenance & Refinement',
    timing: 'Launch to September 2027',
    feeNetGBP: 600,
    paymentTrigger: '5% Build (£600) in arrears on Stage 5 Review',
    writtenSignOffRequired: true,
    deliverables: 'Funder visitor analytics reporting, security updates, bug resolution & content polish.',
  },
  {
    stage: 6,
    title: 'Final Handover & Long-Term Sustainability Plan',
    timing: 'October 2027',
    feeNetGBP: 600,
    paymentTrigger: '5% Build (£600) in arrears on written Handover Sign-Off',
    writtenSignOffRequired: true,
    deliverables: 'Complete code/IP handover, zero-lock-in sustainability manual, backup/restore drill & admin credentials.',
  },
  {
    stage: 7,
    title: '24-Month Managed UK Hosting, Backups & Support',
    timing: 'October 2027 – October 2029',
    feeNetGBP: 2800,
    paymentTrigger: '£1,400/yr invoiced annually in arrears (£700/6m option available)',
    writtenSignOffRequired: false,
    deliverables: 'UK London ISO 27001 hosting, daily encrypted backups, TLS renewal, core/plug-in security patching & editor helpdesk.',
  },
]);

export function verifyNlhfDigitalCompliance({
  stampColour = 'Teal',
  stampDiameterPx = 204,
  partnerWidthPx = 148,
  exclusionZoneRatio = 0.6,
  includesThankYouCopy = true,
  wcagLevel = 'WCAG 2.2 AA',
} = {}) {
  const allowedColours = new Set(['Teal', 'White', 'Black']);
  const checks = [
    {
      id: 'colour',
      label: 'Approved Stamp Colour (Teal, White, or Black only)',
      pass: allowedColours.has(stampColour),
      detail: `Selected: ${stampColour}`,
    },
    {
      id: 'stamp-size',
      label: 'Digital Stamp Minimum Diameter (>= 198px)',
      pass: Number(stampDiameterPx) >= 198,
      detail: `${stampDiameterPx}px`,
    },
    {
      id: 'partner-width',
      label: 'Standard Logo Minimum Width (>= 125px)',
      pass: Number(partnerWidthPx) >= 125,
      detail: `${partnerWidthPx}px`,
    },
    {
      id: 'exclusion',
      label: 'Clear-Space Exclusion Zone (>= 0.5x crossed-fingers height)',
      pass: Number(exclusionZoneRatio) >= 0.5,
      detail: `${exclusionZoneRatio}x`,
    },
    {
      id: 'wording',
      label: 'Mandatory Acknowledgement ("Thanks to National Lottery players")',
      pass: Boolean(includesThankYouCopy),
      detail: includesThankYouCopy ? 'Present in footer & heritage hub' : 'Missing',
    },
    {
      id: 'wcag',
      label: 'NLHF Digital Accessibility Mandate (WCAG 2.2 AA+)',
      pass: /^WCAG 2\.2 (AA|AAA)$/i.test(String(wcagLevel)),
      detail: String(wcagLevel),
    },
  ];
  return {
    allPass: checks.every((c) => c.pass),
    passCount: checks.filter((c) => c.pass).length,
    total: checks.length,
    checks,
  };
}

export function reconcileTenderBudget(stages = DELIVERY_STAGES) {
  const buildTotal = stages.filter((s) => s.stage <= 6).reduce((a, b) => a + b.feeNetGBP, 0);
  const hostingTotal = stages.filter((s) => s.stage === 7).reduce((a, b) => a + b.feeNetGBP, 0);
  const grandTotal = buildTotal + hostingTotal;
  const headroomGBP = STUDIO_META.budgetCapNetGBP - grandTotal;
  const headroomPct = Number(((headroomGBP / STUDIO_META.budgetCapNetGBP) * 100).toFixed(1));
  return {
    buildTotal,
    hostingTotal,
    grandTotal,
    capNetGBP: STUDIO_META.budgetCapNetGBP,
    headroomGBP,
    headroomPct,
    underCap: grandTotal <= STUDIO_META.budgetCapNetGBP,
    upfrontGBP: stages[0].feeNetGBP,
  };
}
