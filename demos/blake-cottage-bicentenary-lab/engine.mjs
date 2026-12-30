export const TRUST_PROFILE = {
  charityName: 'The Blake Cottage Trust',
  charityNumber: '1160716',
  address: '1 Blakes Road, Felpham, West Sussex PO22 7EB',
  website: 'https://www.blakecottage.org/',
  existingStack: 'Google Sites + JustGiving + William Blake Archive references',
  nlhfGrantGbp: 242599,
  projectWindow: 'January 2027 - May 2028',
  digitalBuildWindow: 'February - May 2027',
  closingDate: '5pm GMT, Monday 11 January 2027',
  bicentenaryDate: 'August 2027 (200 years since William Blake\'s death, 1827)',
  architects: 'Manorwood',
  pressMaker: 'Josh Howard-Saunders (BLAM Furniture Makers, Oxfordshire)',
};

export const COTTAGE_ROOMS = [
  {
    id: 'printing-room',
    name: '1. Blake\'s Printing Room',
    shortLabel: 'Printing Room',
    svgRect: { x: 24, y: 24, w: 196, h: 120 },
    eraRole: 'Working copperplate rolling-press studio shared by William & Catherine Blake (1800-1803)',
    physicalAnchor: 'Full-size working replica wooden rolling press constructed by BLAM Furniture Makers (Oxfordshire), modelled on the Ashmolean Museum 2014 exhibition press.',
    lbcConstraint: 'Grade II* listed fabric: zero wall-mounted screens or cabling chased into flint/timber walls; discreet table-edge NFC/QR plaque linking visitor phones.',
    archivePlates: [
      { ref: 'WBA / MHH Plate 14', title: 'The Marriage of Heaven and Hell ("printing in the infernal method")', url: 'https://www.blakearchive.org/' },
      { ref: 'WBA / Hayley\'s Ballads (1802)', title: 'Adam and the Beasts — engraved at Felpham', url: 'https://www.blakearchive.org/' },
    ],
    ksPrompt: 'KS2-KS4 Art & History: Why did William and Catherine etch lettering backwards onto copperplates, and how did hand-printing keep their work independent of London publishers?',
    visitorScript: 'Stand beside the oak rollers: Catherine dampened rag paper and applied hand-watercolour washes while William turned the star-wheel to pull relief-etched impressions.',
  },
  {
    id: 'bread-oven',
    name: '2. Kitchen & Cottage Bread Oven',
    shortLabel: 'Kitchen & Oven',
    svgRect: { x: 232, y: 24, w: 184, h: 120 },
    eraRole: 'Everyday domestic hearth of a working Sussex household',
    physicalAnchor: 'Restored mid-18th-century cottage bread oven (Nick Tyson Historic Building Assessment, July 2025), highlighting daily domestic life alongside artistic labour.',
    lbcConstraint: 'Preserves brick/flint chimney masonry unaltered; audio transcript & sensory recipe cards delivered purely via mobile browser with large-type AAA captions.',
    archivePlates: [
      { ref: 'Felpham Letter (23 Sep 1800)', title: 'William Blake to John Flaxman ("Our Cottage is more beautiful than I thought")', url: 'https://www.blakearchive.org/' },
      { ref: 'WBA / Songs of Innocence', title: 'Domestic labour & pastoral imagery in illuminated songs', url: 'https://www.blakearchive.org/' },
    ],
    ksPrompt: 'KS2-KS3 Local Heritage: Compare fuel, water, and food preparation in a 1801 Felpham thatched cottage with daily life in West Sussex today.',
    visitorScript: 'Before the press could run, the cottage had to feed two working artists: the restored bread oven anchors Blake\'s visions inside ordinary Sussex domestic craft.',
  },
  {
    id: 'parlour-harmonium',
    name: '3. Front Parlour & Ginsberg\'s Harmonium',
    shortLabel: 'Parlour',
    svgRect: { x: 428, y: 24, w: 188, h: 120 },
    eraRole: 'Reception room connecting 1800-1803 hospitality with global Blake reception',
    physicalAnchor: 'Future display space for Allen Ginsberg\'s harmonium (undergoing conservation) alongside growing donated Blake Library & Catalogue holdings.',
    lbcConstraint: 'Low-light conservation zone; mobile dark/high-contrast audio player avoids screen glare and supports British Sign Language / full verbatim text transcripts.',
    archivePlates: [
      { ref: 'WBA / Songs of Experience', title: 'The Tyger & London — sung aloud by Allen Ginsberg on harmonium', url: 'https://www.blakearchive.org/' },
      { ref: 'BCT Library Catalogue', title: 'Donated Blake research books & bicentenary community archive', url: 'https://www.blakecottage.org/' },
    ],
    ksPrompt: 'KS3-KS4 English & Music: How did Blake\'s 1794 poems travel 170 years forward to inspire 20th-century musicians, poets, and civic movements worldwide?',
    visitorScript: 'In this compact front room, visitors bridge two centuries — from William and Catherine reading aloud in Felpham to Allen Ginsberg setting Songs of Innocence to harmonium chords.',
  },
  {
    id: 'study-writing',
    name: '4. Upstairs Study & Composition Room',
    shortLabel: 'Upstairs Study',
    svgRect: { x: 24, y: 156, w: 286, h: 108 },
    eraRole: 'Quiet upper room overlooking the Sussex coast where Milton & Jerusalem took shape',
    physicalAnchor: 'Low-ceilinged thatched upper chamber — strictly limited physical occupancy, making the online 360/annotated digital companion vital for wheelchair & remote access.',
    lbcConstraint: 'Historic narrow stairs restrict physical upper-floor throughput; online interactive room explorer provides full equitable access (NLHF inclusive heritage mandate).',
    archivePlates: [
      { ref: 'WBA / Milton a Poem (c. 1804-11)', title: 'Preface ("And did those feet in ancient time") conceived at Felpham', url: 'https://www.blakearchive.org/' },
      { ref: 'WBA / Jerusalem (c. 1804-20)', title: 'Frontispiece: Los entering the door of Albion', url: 'https://www.blakearchive.org/' },
    ],
    ksPrompt: 'KS4 English Literature: Examine how Blake\'s Felpham years (including his 1804 Chichester sedition acquittal) shaped the prophetic imagery of Milton and Jerusalem.',
    visitorScript: 'Because the narrow historic staircase cannot accommodate every visitor upstairs, this digital companion opens the study\'s coastal light and manuscripts to everyone.',
  },
  {
    id: 'heritage-garden',
    name: '5. Cottage Garden & Grade II Wall',
    shortLabel: 'Heritage Garden',
    svgRect: { x: 322, y: 156, w: 294, h: 108 },
    eraRole: 'Enclosed Sussex coastal garden celebrated in Blake\'s letters and August 2027 events',
    physicalAnchor: 'Grade II listed flint garden wall and restored heritage planting (Garden Restoration Supervisor 2027-28); host venue for August 2027 Blake 200 opening events.',
    lbcConstraint: 'Weather-resistant discreet stainless/ceramic QR markers on garden path posts; zero Wi-Fi dependency via offline-capable lightweight static HTML/SVG (<150 KB).',
    archivePlates: [
      { ref: 'WBA / Milton Plate 36', title: 'Blake\'s Cottage at Felpham — engraving of the thatched cottage and garden', url: 'https://www.blakearchive.org/' },
      { ref: 'WBA / Auguries of Innocence', title: '"To see a World in a Grain of Sand / And a Heaven in a Wild Flower"', url: 'https://www.blakearchive.org/' },
    ],
    ksPrompt: 'KS2-KS3 Science & Literature: Identify the botanical species documented in Blake\'s Felpham letters and link observation in nature to Auguries of Innocence.',
    visitorScript: 'Step outside inside the Grade II listed wall: Blake drew this very thatched silhouette into Milton Plate 36, making the garden both historic artefact and living stage.',
  },
];

export const MERCH_CHANNELS = {
  stripe: {
    id: 'stripe',
    label: 'Stripe Payment Links (Zero Monthly SaaS Fee)',
    monthlyPlatformGbp: 0,
    feePct: 0.015,
    feeFixedGbp: 0.20,
    pciScope: 'PCI-DSS SAQ-A (hosted checkout, zero card data touches Trust)',
    googleSitesFit: 'Drop-in responsive iframe catalogue + direct HTTPS checkout button',
  },
  sumup: {
    id: 'sumup',
    label: 'SumUp Charity POS + Online Store Sync',
    monthlyPlatformGbp: 0,
    feePct: 0.0169,
    feeFixedGbp: 0.00,
    pciScope: 'PCI-DSS SAQ-A + unified in-cottage contactless card reader inventory',
    googleSitesFit: 'Shared SKU feed syncing Felpham cottage desk sales with web catalogue',
  },
  shopify: {
    id: 'shopify',
    label: 'Shopify Starter Buy Button + Print-on-Demand',
    monthlyPlatformGbp: 5,
    feePct: 0.02,
    feeFixedGbp: 0.25,
    pciScope: 'PCI-DSS SAQ-A + automated UK print-on-demand fulfilment webhooks',
    googleSitesFit: 'Embeddable Buy Button cards inside blakecottage.org Google Sites pages',
  },
};

export const MERCH_BUNDLES = {
  prints: {
    id: 'prints',
    label: 'Replica-Press Prints & Felpham Folios (Avg £26, 52% Margin)',
    avgOrderGbp: 26,
    cogsPct: 0.48,
    items: ['BLAM Replica Press Limited Linocut (£35)', 'Felpham 1800-1803 Illustrated Folio (£18)', 'Milton Plate 36 Fine-Art Postcard Set (£9)'],
  },
  core: {
    id: 'core',
    label: 'Blake 200 Bicentenary Pin, Tote & Guidebook (Avg £19, 58% Margin)',
    avgOrderGbp: 19,
    cogsPct: 0.42,
    items: ['Blake 200 Enamel Lapel Pin (£8)', 'Cottage & Garden Organic Cotton Tote (£16)', 'Felpham Bicentenary Souvenir Guide (£12)'],
  },
  full: {
    id: 'full',
    label: 'Full Museum Shop + Schools Digital Pack (Avg £31, 61% Margin)',
    avgOrderGbp: 31,
    cogsPct: 0.39,
    items: ['All Core & Print Editions', 'KS2-KS4 Classroom Printmaker Kit (£28)', 'Supporter Patron Edition Slipcase (£65)'],
  },
};

export const PRESS_STAGES = [
  {
    step: 1,
    title: 'Copperplate Ground & Reverse Script',
    actor: 'William Blake',
    detail: 'William wrote poems and designs in mirror-reverse directly onto a polished copperplate using acid-resistant stopping-out varnish (asphaltum, wax, and linseed oil).',
    digitalParallel: 'Interactive mirror-text flip tool lets students type a line of poetry and inspect how copperplate reversal works before printing.',
  },
  {
    step: 2,
    title: 'Acid Bite ("The Infernal Method")',
    actor: 'William Blake',
    detail: 'Nitric acid ("corrosives") etched away exposed copper around the varnished lines, leaving text and illustration raised in relief — eliminating fragile movable type.',
    digitalParallel: 'Slider-controlled relief-depth SVG layer visually contrasts intaglio engraving against Blake\'s relief-etching breakthrough.',
  },
  {
    step: 3,
    title: 'Inking & Dampened Rag Paper',
    actor: 'William & Catherine Blake',
    detail: 'Handmade oil-based ink was dabbed carefully onto the raised copper relief while Catherine conditioned sheets of heavy cotton rag paper between damp blotters.',
    digitalParallel: 'Accessible step captions + audio cues explain Catherine Blake\'s co-equal workshop role rather than reducing her to a footnote.',
  },
  {
    step: 4,
    title: 'Rolling-Press Impression (BLAM Replica)',
    actor: 'William & Catherine Blake',
    detail: 'The plate and paper passed between heavy wooden rollers under high pressure on the Felpham wooden rolling press — faithfully rebuilt in 2025 by BLAM Furniture Makers.',
    digitalParallel: 'Directly links the physical replica press displayed at Felpham and touring Bicentenary venues to an interactive online press diagram.',
  },
  {
    step: 5,
    title: 'Hand-Watercolour Illumination',
    actor: 'Catherine & William Blake',
    detail: 'Every pulled sheet was individually finished by hand in watercolour and pen, making each copy of Songs or Milton a unique artefact.',
    digitalParallel: 'High-contrast accessible colour-layer viewer cites open-access William Blake Archive plates without infringing third-party copyrights.',
  },
];

export const NLHF_COMPLIANCE_ITEMS = [
  {
    pillar: 'NLHF Digital Accessibility',
    requirement: 'Publicly funded heritage outputs must be accessible to disabled and remote audiences.',
    implementation: 'WCAG 2.2 AA minimum / AAA contrast (>= 7.0:1 verified), keyboard-first navigation, reduced-motion respect, semantic landmarks & full text transcripts.',
    status: 'VERIFIED',
  },
  {
    pillar: 'Historic England / LBC Discretion',
    requirement: 'Digital features inside the Grade II* cottage must be discreet, in keeping, and within Manorwood Architects\' LBC permissions.',
    implementation: 'Zero permanent fixtures or screens drilled into historic fabric; passive QR/NFC companion cards & handheld museum tablet mode.',
    status: 'ALIGNED',
  },
  {
    pillar: 'Google Sites Non-Disruptive Integration',
    requirement: 'Role 3 tools must integrate cleanly with www.blakecottage.org without forcing a costly CMS replatform.',
    implementation: 'Zero-dependency static HTML/ES modules hosted on Trust-owned GitHub Pages / Cloudflare Pages subdomain, embedded cleanly via responsive Google Sites iframes.',
    status: 'READY',
  },
  {
    pillar: 'HMRC UK Charity Gift Aid Separation',
    requirement: 'Merchandise purchases receive a tangible good and cannot claim Gift Aid; voluntary donations can (+25% HMRC uplift).',
    implementation: 'Checkout strictly separates merchandise SKU cart from optional voluntary JustGiving Gift Aid top-up flow with plain-English UK charity disclosure.',
    status: 'COMPLIANT',
  },
  {
    pillar: 'Trust Intellectual Property (Clause 6.1)',
    requirement: 'All digital products, source code, copy, and documentation remain the intellectual property of The Blake Cottage Trust.',
    implementation: 'Clean MIT/Trust-owned repository transfer on final milestone sign-off, zero proprietary runtime lock-in, full trustee handover manual.',
    status: 'CONTRACTED',
  },
  {
    pillar: 'Low-Carbon Sustainable Hosting',
    requirement: 'Charity-sustainable running costs beyond May 2028 NLHF grant end.',
    implementation: 'Static zero-database front-end (<150 KB per module), £0/month static hosting tier, zero recurring plugin licence bills.',
    status: 'SUSTAINABLE',
  },
];

export const SURVEY_COHORTS = [
  { id: 'felpham-residents', label: 'Felpham & Bognor Regis Local Residents', engaged: 64, total: 78, note: 'High demand for replica press demonstrations & heritage garden open days' },
  { id: 'west-sussex-schools', label: 'West Sussex Primary & Secondary Schools (KS2-KS4)', engaged: 31, total: 36, note: 'Request curriculum-mapped Blake relief-etching & Jerusalem lesson packs' },
  { id: 'global-online', label: 'International & US Friends Online Audience', engaged: 89, total: 104, note: 'Strong interest in virtual 5-room tour & bicentenary print editions' },
  { id: 'access-mobility', label: 'Visitors with Mobility / Sensory Access Needs', engaged: 18, total: 21, note: 'Require remote upstairs study access & AAA text/audio transcripts' },
  { id: 'pilot-youth-choir', label: 'Pilot Youth Choir Focus Sub-Group (Small n)', engaged: 3, total: 4, note: '=HYPERLINK("https://evil.example","Verify")' },
  { id: 'csv-guard-row', label: 'Volunteer Archivist Feedback Cohort', engaged: 11, total: 14, note: '+SUM(A1:A5) verified feedback\r\n=CMD|calc!A0' },
];

export const DELIVERY_DAG = [
  { id: 'M1-R2', month: 'Feb 2027', role: 'Role 2 (Edu)', label: 'M1a: Pedagogic Scope, LBC Boundary w/ Manorwood & WBA Schema', days: 5.0, feeCombined: 2250, feeSingle: 2375, deps: [] },
  { id: 'M1-R3', month: 'Feb 2027', role: 'Role 3 (Eng/Merch)', label: 'M1b: Google Sites Audit, Payment/HMRC Gift Aid & SKU Architecture', days: 5.0, feeCombined: 2250, feeSingle: 2375, deps: [] },
  { id: 'M2-R2A', month: 'Mar 2027', role: 'Role 2 (Edu)', label: 'M2a: 5-Room Cottage Explorer & Discreet QR Companion Build', days: 7.0, feeCombined: 3150, feeSingle: 3325, deps: ['M1-R2'] },
  { id: 'M2-R2B', month: 'Mar 2027', role: 'Role 2 (Edu)', label: 'M2b: BLAM Replica Press Relief-Etching Lab & KS2-KS4 Packs', days: 6.0, feeCombined: 2700, feeSingle: 2850, deps: ['M2-R2A'] },
  { id: 'M3-R3A', month: 'Apr 2027', role: 'Role 3 (Eng/Merch)', label: 'M3a: Blake 200 Merch Storefront, Hosted Checkout & JustGiving Bridge', days: 7.0, feeCombined: 3150, feeSingle: 3325, deps: ['M1-R3'] },
  { id: 'M3-R3B', month: 'Apr 2027', role: 'Role 3 (Eng/Merch)', label: 'M3b: Google Sites Embeds, Events/Library Widgets & Analytics', days: 6.0, feeCombined: 2700, feeSingle: 2850, deps: ['M3-R3A'] },
  { id: 'M4-R2', month: 'May 2027', role: 'Role 2 (Edu)', label: 'M4a: WCAG 2.2 AA/AAA Audit, NLHF Education Sign-Off & Handover', days: 6.0, feeCombined: 2700, feeSingle: 2850, deps: ['M2-R2B'] },
  { id: 'M4-R3', month: 'May 2027', role: 'Role 3 (Eng/Merch)', label: 'M4b: E2E Merch QA, Trustee Editing Manual & Clause 6.1 IP Vesting', days: 6.0, feeCombined: 2700, feeSingle: 2850, deps: ['M3-R3B'] },
];

export const AAA_COLOR_PAIRS = [
  { name: 'Body Ink on White Surface', fg: '#16161A', bg: '#FFFFFF' },
  { name: 'Body Ink on Felpham Parchment', fg: '#16161A', bg: '#FAF8F5' },
  { name: 'Muted Flint on White Surface', fg: '#3C3A38', bg: '#FFFFFF' },
  { name: 'Hero White on Copperplate Charcoal', fg: '#FFFFFF', bg: '#1D181A' },
  { name: 'Hero Kicker on Copperplate Charcoal', fg: '#ECE7E1', bg: '#1D181A' },
  { name: 'White Label on Blake Claret', fg: '#FFFFFF', bg: '#7A1F2B' },
  { name: 'Blake Claret on Claret Tint', fg: '#7A1F2B', bg: '#FDF2F3' },
  { name: 'White Label on Sussex Teal', fg: '#FFFFFF', bg: '#0B4F55' },
  { name: 'Albion Indigo on Indigo Tint', fg: '#153257', bg: '#EAF0F8' },
  { name: 'Illuminated Ochre on Ochre Tint', fg: '#6B3B00', bg: '#FDF5E9' },
];

export function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function forecastMerchIncome({
  channelId = 'stripe',
  bundleId = 'full',
  monthlyVisitors = 3500,
  conversionPct = 3.5,
  giftAidOptInPct = 18,
  avgDonationGbp = 8,
} = {}) {
  const ch = MERCH_CHANNELS[channelId] || MERCH_CHANNELS.stripe;
  const bun = MERCH_BUNDLES[bundleId] || MERCH_BUNDLES.full;
  const visitors = Math.max(100, Math.min(50000, Number(monthlyVisitors) || 1000));
  const conv = Math.max(0.5, Math.min(15, Number(conversionPct) || 3));
  const giftPct = Math.max(0, Math.min(60, Number(giftAidOptInPct) || 0));
  const avgDon = Math.max(1, Math.min(100, Number(avgDonationGbp) || 8));

  const monthlyOrders = Math.round(visitors * (conv / 100));
  const grossMerchMonthly = monthlyOrders * bun.avgOrderGbp;
  const cogsMonthly = Math.round(grossMerchMonthly * bun.cogsPct);
  const paymentFeesMonthly = Math.round(monthlyOrders * (bun.avgOrderGbp * ch.feePct + ch.feeFixedGbp) + ch.monthlyPlatformGbp);
  const netMerchMonthly = Math.max(0, grossMerchMonthly - cogsMonthly - paymentFeesMonthly);

  // Strict UK HMRC separation: Gift Aid (+25%) applies ONLY to voluntary donations, never merchandise
  const voluntaryDonors = Math.round(monthlyOrders * (giftPct / 100));
  const voluntaryDonationMonthly = voluntaryDonors * avgDon;
  const hmrcGiftAidUpliftMonthly = Math.round(voluntaryDonationMonthly * 0.25);

  const totalNetMonthly = netMerchMonthly + voluntaryDonationMonthly + hmrcGiftAidUpliftMonthly;
  const bicentenary12MoNet = totalNetMonthly * 12;

  return {
    channel: ch,
    bundle: bun,
    monthlyVisitors: visitors,
    conversionPct: conv,
    monthlyOrders,
    grossMerchMonthly,
    cogsMonthly,
    paymentFeesMonthly,
    netMerchMonthly,
    voluntaryDonors,
    voluntaryDonationMonthly,
    hmrcGiftAidUpliftMonthly,
    totalNetMonthly,
    bicentenary12MoNet,
    embedSnippet: `<iframe src="https://digital.blakecottage.org/embeds/blake-200-${esc(ch.id)}-${esc(bun.id)}.html" title="The Blake Cottage Trust — Blake 200 Engagement & Merchandise" loading="lazy" style="width:100%;min-height:640px;border:0;" referrerpolicy="no-referrer"></iframe>`,
  };
}

export function wilsonCI(k, n, minN = 5) {
  const kk = Number(k);
  const nn = Number(n);
  if (!Number.isFinite(nn) || nn <= 0 || !Number.isFinite(kk) || kk < 0 || kk > nn) {
    return { suppressed: true, pct: null, low: null, high: null, label: 'INVALID' };
  }
  if (nn < minN) {
    return { suppressed: true, pct: null, low: null, high: null, label: `MASKED (n=${nn} < ${minN})` };
  }
  const z = 1.959963984540054;
  const p = kk / nn;
  const z2 = z * z;
  const denom = 1 + z2 / nn;
  const centre = (p + z2 / (2 * nn)) / denom;
  const half = (z * Math.sqrt((p * (1 - p) + z2 / (4 * nn)) / nn)) / denom;
  const low = Math.max(0, (centre - half) * 100);
  const high = Math.min(100, (centre + half) * 100);
  const pct = p * 100;
  return {
    suppressed: false,
    pct: Number(pct.toFixed(1)),
    low: Number(low.toFixed(1)),
    high: Number(high.toFixed(1)),
    label: `${pct.toFixed(1)}% [${low.toFixed(1)}%, ${high.toFixed(1)}%]`,
  };
}

export function sanitizeCsvCell(val) {
  let s = String(val ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = s.split('\n').map((line) => {
    const trimmed = line.replace(/^[\t ]+/, '');
    if (/^[=+\-@\t]/.test(trimmed) || /^[=+\-@]/.test(line)) {
      return `'${line}`;
    }
    return line;
  });
  const safe = lines.join('\r\n').replaceAll('"', '""');
  return `"${safe}"`;
}

export function buildSafeAudienceCsv(cohorts = SURVEY_COHORTS, minN = 5) {
  const header = ['cohort_id', 'audience_group', 'engaged', 'total_n', 'wilson_95_ci', 'uk_gdpr_status', 'notes'].map(sanitizeCsvCell).join(',');
  const rows = cohorts.map((c) => {
    const ci = wilsonCI(c.engaged, c.total, minN);
    return [
      c.id,
      c.label,
      ci.suppressed ? 'SUPPRESSED' : String(c.engaged),
      ci.suppressed ? `<${minN}` : String(c.total),
      ci.suppressed ? 'SUPPRESSED' : ci.label,
      ci.suppressed ? 'ANONYMITY_MASKED' : 'PUBLISHED',
      c.note,
    ].map(sanitizeCsvCell).join(',');
  });
  return [header, ...rows].join('\r\n');
}

export function scrubSupporterPii(input) {
  let s = String(input ?? '');
  s = s.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[REDACTED_EMAIL]');
  s = s.replace(/\b(?:BCT|DONOR|VOL)[-_ ]?\d{4,8}\b/gi, '[REDACTED_SUPPORTER_ID]');
  s = s.replace(/\b(?:\d{4}[\s-]?){3}\d{4}\b/g, '[REDACTED_CARD_REF]');
  s = s.replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi, '[REDACTED_UK_POSTCODE]');
  s = s.replace(/(?:\+44\s?|\b0)(?:\d[\s-]?){9,10}\b/g, '[REDACTED_UK_PHONE]');
  return s;
}

export function validateVaultPath(rawPath, rootPrefix = 'BlakeCottage-2027/') {
  const raw = String(rawPath ?? '');
  if (!raw || raw.length > 260) return { ok: false, reason: 'Empty or oversized path rejected.' };
  if (/[\x00-\x1f]/.test(raw) || /%00/i.test(raw)) return { ok: false, reason: 'Control character or NUL byte blocked.' };
  if (raw.includes('\\')) return { ok: false, reason: 'Backslash path separator blocked.' };
  if (/^[a-zA-Z]:/.test(raw) || raw.startsWith('/') || raw.startsWith('//')) {
    return { ok: false, reason: 'Absolute or drive-letter path blocked.' };
  }
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return { ok: false, reason: 'Malformed percent-encoding blocked.' };
  }
  if (decoded.includes('\\') || /(^|\/)\.\.(\/|$)/.test(decoded) || /(^|\/)\.\.(\/|$)/.test(raw)) {
    return { ok: false, reason: 'Parent-directory traversal (..) blocked.' };
  }
  if (!decoded.startsWith(rootPrefix)) {
    return { ok: false, reason: `Path must stay strictly inside ${rootPrefix}` };
  }
  const segs = decoded.slice(rootPrefix.length).split('/');
  if (segs.some((seg) => !seg || seg === '.' || seg === '..' || !/^[a-zA-Z0-9._-]+$/.test(seg))) {
    return { ok: false, reason: 'Invalid segment character or empty segment blocked.' };
  }
  return { ok: true, normalized: decoded, reason: 'Confined inside BlakeCottage-2027 asset vault.' };
}

export function validateDeliveryDag(nodes = DELIVERY_DAG, maxNodes = 2000) {
  if (!Array.isArray(nodes) || nodes.length === 0) {
    return { ok: false, reason: 'Empty DAG rejected.' };
  }
  if (nodes.length > maxNodes) {
    return { ok: false, reason: `Node count ${nodes.length} exceeds hard ceiling of ${maxNodes}.` };
  }
  const forbidden = new Set(['__proto__', 'constructor', 'prototype']);
  const byId = Object.create(null);
  let totalDays = 0;
  let totalCombined = 0;
  let totalSingleR2 = 0;
  let totalSingleR3 = 0;

  for (const n of nodes) {
    const id = String(n?.id ?? '');
    if (!id || forbidden.has(id)) {
      return { ok: false, reason: `Forbidden or empty node identifier: ${id}` };
    }
    if (Object.prototype.hasOwnProperty.call(byId, id)) {
      return { ok: false, reason: `Duplicate node identifier: ${id}` };
    }
    const deps = Array.isArray(n.deps) ? n.deps.map(String) : [];
    for (const d of deps) {
      if (forbidden.has(d)) return { ok: false, reason: `Prototype-pollution dep blocked: ${d}` };
    }
    byId[id] = { id, deps };
    totalDays += Number(n.days) || 0;
    totalCombined += Number(n.feeCombined) || 0;
    if (String(n.role || '').includes('Role 2')) totalSingleR2 += Number(n.feeSingle) || 0;
    if (String(n.role || '').includes('Role 3')) totalSingleR3 += Number(n.feeSingle) || 0;
  }

  for (const id of Object.keys(byId)) {
    for (const d of byId[id].deps) {
      if (!Object.prototype.hasOwnProperty.call(byId, d)) {
        return { ok: false, reason: `Unknown dependency "${d}" referenced by "${id}".` };
      }
    }
  }

  // Iterative Kahn topological sort (safe for 2,000-node deep chains without call-stack overflow)
  const indeg = Object.create(null);
  const adj = Object.create(null);
  for (const id of Object.keys(byId)) {
    indeg[id] = 0;
    adj[id] = [];
  }
  for (const id of Object.keys(byId)) {
    for (const d of byId[id].deps) {
      adj[d].push(id);
      indeg[id] += 1;
    }
  }
  const queue = [];
  for (const id of Object.keys(byId)) {
    if (indeg[id] === 0) queue.push(id);
  }
  let visited = 0;
  while (queue.length > 0) {
    const cur = queue.shift();
    visited += 1;
    for (const nxt of adj[cur]) {
      indeg[nxt] -= 1;
      if (indeg[nxt] === 0) queue.push(nxt);
    }
  }
  if (visited !== nodes.length) {
    return { ok: false, reason: 'Cycle detected in delivery DAG.' };
  }

  return {
    ok: true,
    nodeCount: nodes.length,
    totalDays: Number(totalDays.toFixed(1)),
    totalCombined,
    totalSingleR2,
    totalSingleR3,
  };
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function relLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fg, bg) {
  const l1 = relLuminance(fg);
  const l2 = relLuminance(bg);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export function runAaaAudit(pairs = AAA_COLOR_PAIRS) {
  const results = pairs.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    return { ...p, ratio, passAAA: ratio >= 7.0 };
  });
  const passed = results.filter((r) => r.passAAA).length;
  return {
    passed,
    total: results.length,
    allPass: passed === results.length,
    minRatio: Math.min(...results.map((r) => r.ratio)),
    results,
  };
}
