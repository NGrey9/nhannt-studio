const PATHWAYS = [
  {
    id: 'pw-1',
    title: 'Solar Microgrid & Commercial PV Technician',
    provider: 'Regional Clean Energy Training Center',
    sector: 'clean-energy',
    sectorLabel: 'Clean Energy & Grid Resilience',
    weeks: 12,
    medianWage: 62500,
    fundingCovered: true,
    eveningHybrid: true,
    bilingual: true,
    placementRate: 91,
    credential: 'NABCEP PV Associate + OSHA-30',
    keywords: ['solar', 'electrical', 'grid', 'energy', 'wiring', 'clean', 'construction'],
  },
  {
    id: 'pw-2',
    title: 'Clinical Medical Assistant & EHR Operations',
    provider: 'Metro Allied Health Consortium',
    sector: 'healthcare',
    sectorLabel: 'Healthcare & Allied Clinical',
    weeks: 16,
    medianWage: 51200,
    fundingCovered: true,
    eveningHybrid: true,
    bilingual: true,
    placementRate: 94,
    credential: 'CCMA National Certification',
    keywords: ['nursing', 'medical', 'clinical', 'health', 'patient', 'ehr', 'hospital'],
  },
  {
    id: 'pw-3',
    title: 'Industrial Robotics & PLC Automation Specialist',
    provider: 'Piedmont Advanced Manufacturing Institute',
    sector: 'advanced-mfg',
    sectorLabel: 'Advanced Manufacturing & Robotics',
    weeks: 20,
    medianWage: 74000,
    fundingCovered: true,
    eveningHybrid: false,
    bilingual: false,
    placementRate: 89,
    credential: 'PMMI Mechatronics & PLC Level II',
    keywords: ['robotics', 'plc', 'manufacturing', 'welding', 'automation', 'cnc', 'mechanical'],
  },
  {
    id: 'pw-4',
    title: 'Cloud Infrastructure & Civic Cybersecurity Analyst',
    provider: 'Community Digital Careers Academy',
    sector: 'digital-ai',
    sectorLabel: 'Digital Infrastructure, Cloud & AI',
    weeks: 18,
    medianWage: 78500,
    fundingCovered: true,
    eveningHybrid: true,
    bilingual: false,
    placementRate: 87,
    credential: 'CompTIA Security+ & Cloud Practitioner',
    keywords: ['cloud', 'cyber', 'security', 'network', 'it', 'linux', 'data', 'software'],
  },
  {
    id: 'pw-5',
    title: 'Applied AI Data Steward & Operations Analyst',
    provider: 'Workforce Innovation Lab',
    sector: 'digital-ai',
    sectorLabel: 'Digital Infrastructure, Cloud & AI',
    weeks: 14,
    medianWage: 72000,
    fundingCovered: true,
    eveningHybrid: true,
    bilingual: true,
    placementRate: 86,
    credential: 'Applied Data Analytics & AI Governance Certificate',
    keywords: ['ai', 'data', 'python', 'sql', 'analytics', 'excel', 'automation', 'software'],
  },
  {
    id: 'pw-6',
    title: 'Licensed Practical Nursing Bridge (LPN)',
    provider: 'Regional Health Sciences College',
    sector: 'healthcare',
    sectorLabel: 'Healthcare & Allied Clinical',
    weeks: 40,
    medianWage: 66800,
    fundingCovered: true,
    eveningHybrid: false,
    bilingual: true,
    placementRate: 96,
    credential: 'State Board LPN Licensure Prep',
    keywords: ['nursing', 'nurse', 'lpn', 'healthcare', 'clinical', 'hospital', 'care'],
  },
  {
    id: 'pw-7',
    title: 'Grid Battery Storage & EV Fleet Diagnostics',
    provider: 'Regional Clean Energy Training Center',
    sector: 'clean-energy',
    sectorLabel: 'Clean Energy & Grid Resilience',
    weeks: 10,
    medianWage: 59400,
    fundingCovered: true,
    eveningHybrid: true,
    bilingual: false,
    placementRate: 90,
    credential: 'ASE High-Voltage EV Safety Certificate',
    keywords: ['ev', 'battery', 'automotive', 'electrical', 'grid', 'energy', 'mechanic'],
  },
  {
    id: 'pw-8',
    title: 'Precision CNC Machining & Quality Metrology',
    provider: 'Piedmont Advanced Manufacturing Institute',
    sector: 'advanced-mfg',
    sectorLabel: 'Advanced Manufacturing & Robotics',
    weeks: 16,
    medianWage: 61500,
    fundingCovered: false,
    eveningHybrid: true,
    bilingual: true,
    placementRate: 92,
    credential: 'NIMS CNC Turning & Milling Level I',
    keywords: ['cnc', 'machining', 'welding', 'manufacturing', 'cad', 'metal', 'quality'],
  },
];

const RESILIENCE_PROJECTS = [
  {
    id: 'res-1',
    name: 'Riverbend Stormwater Park & Culvert Upgrade',
    pillar: 'climate',
    pillarLabel: 'Climate & Flood',
    corridor: 'North Watershed',
    capitalM: 11.4,
    jobs: 145,
    residents: 38000,
    readiness: 86,
    summary: 'Eliminates 100-year floodplain bottlenecks across 4 municipal culverts while adding 14 acres of accessible retention trails.',
  },
  {
    id: 'res-2',
    name: 'Community Microgrid & Emergency Shelter Solar',
    pillar: 'grid',
    pillarLabel: 'Clean Grid',
    corridor: 'East Metro Hub',
    capitalM: 8.8,
    jobs: 118,
    residents: 42000,
    readiness: 79,
    summary: 'Pairs 3.2 MW rooftop PV with 48-hour battery islanding across 6 regional shelters and critical water-pumping stations.',
  },
  {
    id: 'res-3',
    name: 'Zero-Emission Commuter Bus & ADA Station Retrofit',
    pillar: 'mobility',
    pillarLabel: 'Mobility & Civic',
    corridor: 'Central Transit Spine',
    capitalM: 9.2,
    jobs: 164,
    residents: 31000,
    readiness: 72,
    summary: 'Upgrades 18 commuter stops to full ADA boarding standards with real-time bilingual arrival signage and e-bus fast chargers.',
  },
  {
    id: 'res-4',
    name: 'Urban Heat-Island Canopy & Cool Pavement Network',
    pillar: 'climate',
    pillarLabel: 'Climate & Flood',
    corridor: 'South Industrial Belt',
    capitalM: 4.1,
    jobs: 76,
    residents: 19500,
    readiness: 91,
    summary: 'Deploys reflective cool-seal corridors and 2,400 native shade trees lowering peak street temperatures by up to 6.5°F.',
  },
  {
    id: 'res-5',
    name: 'Municipal Substation Flood-Hardening & SCADA',
    pillar: 'grid',
    pillarLabel: 'Clean Grid',
    corridor: 'West River Valley',
    capitalM: 6.3,
    jobs: 110,
    residents: 11500,
    readiness: 64,
    summary: 'Elevates switchgear above FEMA +3ft elevation guidelines with automated fault-isolation telemetry.',
  },
  {
    id: 'res-6',
    name: 'Accessible Civic Digital Portal & Multilingual Alerts',
    pillar: 'mobility',
    pillarLabel: 'Mobility & Civic',
    corridor: 'Region-Wide',
    capitalM: 2.8,
    jobs: 72,
    residents: 6000,
    readiness: 88,
    summary: 'Unifies municipal emergency notifications, grant portals, and workforce sign-ups under WCAG 2.1 AA/AAA web architecture.',
  },
];

const $ = (sel) => document.querySelector(sel);

const state = {
  activeTab: 'workforce',
  pillar: 'all',
  lastMatches: [],
};

function formatCurrency(val) {
  return `$${Number(val).toLocaleString('en-US')}`;
}

function scorePathway(pw, prefs) {
  const wageRatio = Math.min(1, pw.medianWage / Math.max(1, prefs.minWage));
  const wagePts = Math.round(wageRatio * 35);

  const durRatio = pw.weeks <= prefs.maxWeeks ? 1 : Math.max(0.2, prefs.maxWeeks / pw.weeks);
  const durPts = Math.round(durRatio * 25);

  let supportHits = 0;
  let supportChecks = 0;
  if (prefs.funding) {
    supportChecks += 1;
    if (pw.fundingCovered) supportHits += 1;
  }
  if (prefs.evening) {
    supportChecks += 1;
    if (pw.eveningHybrid) supportHits += 1;
  }
  if (prefs.bilingual) {
    supportChecks += 1;
    if (pw.bilingual) supportHits += 1;
  }
  const supportPts = supportChecks === 0 ? 25 : Math.round((supportHits / supportChecks) * 25);

  let kwPts = 12;
  const matchedTerms = [];
  if (prefs.terms.length > 0) {
    for (const term of prefs.terms) {
      if (
        pw.keywords.some((k) => k.includes(term) || term.includes(k)) ||
        pw.title.toLowerCase().includes(term) ||
        pw.credential.toLowerCase().includes(term)
      ) {
        matchedTerms.push(term);
      }
    }
    kwPts = matchedTerms.length > 0 ? Math.min(15, 7 + matchedTerms.length * 4) : 3;
  }

  const total = Math.min(99, wagePts + durPts + supportPts + kwPts);
  const reasons = [
    `Wage alignment ${wagePts}/35`,
    `Duration ${durPts}/25 (${pw.weeks} wks)`,
    `Support fit ${supportPts}/25`,
    matchedTerms.length > 0 ? `Keyword hits: ${matchedTerms.join(', ')}` : `Placement rate ${pw.placementRate}%`,
  ];
  return { total, reasons };
}

function getPrefs() {
  const rawGoal = ($('#goalInput').value || '').trim().toLowerCase();
  const terms = rawGoal
    ? rawGoal.split(/[\s,;]+/).filter((t) => t.length >= 2)
    : [];
  return {
    sector: $('#sectorSelect').value,
    maxWeeks: Number($('#maxWeeksRange').value),
    minWage: Number($('#minWageRange').value),
    funding: $('#filterFunding').checked,
    evening: $('#filterEvening').checked,
    bilingual: $('#filterBilingual').checked,
    sortBy: $('#sortSelect').value,
    terms,
  };
}

function renderPathways() {
  const prefs = getPrefs();
  $('#maxWeeksOut').textContent = `${prefs.maxWeeks} weeks`;
  $('#minWageOut').textContent = formatCurrency(prefs.minWage);

  const filtered = PATHWAYS.filter((pw) => {
    if (prefs.sector !== 'all' && pw.sector !== prefs.sector) return false;
    if (pw.weeks > prefs.maxWeeks) return false;
    if (pw.medianWage < prefs.minWage) return false;
    if (prefs.funding && !pw.fundingCovered) return false;
    if (prefs.evening && !pw.eveningHybrid) return false;
    if (prefs.bilingual && !pw.bilingual) return false;
    return true;
  }).map((pw) => ({
    ...pw,
    match: scorePathway(pw, prefs),
  }));

  filtered.sort((a, b) => {
    if (prefs.sortBy === 'wage') return b.medianWage - a.medianWage || b.match.total - a.match.total;
    if (prefs.sortBy === 'weeks') return a.weeks - b.weeks || b.match.total - a.match.total;
    return b.match.total - a.match.total || b.medianWage - a.medianWage;
  });

  state.lastMatches = filtered;
  $('#kpiPathways').textContent = String(filtered.length);
  if (filtered.length > 0) {
    const avgWage = Math.round(filtered.reduce((s, p) => s + p.medianWage, 0) / filtered.length);
    $('#kpiWage').textContent = formatCurrency(avgWage);
  } else {
    $('#kpiWage').textContent = '—';
  }

  const countMsg = `Showing ${filtered.length} of ${PATHWAYS.length} verified ecosystem pathways`;
  $('#resultsCount').textContent = countMsg;
  $('#liveAnnouncer').textContent = countMsg;

  const list = $('#pathwayList');
  list.replaceChildren();

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-box';
    empty.textContent = 'No pathways match all strict filters. Try increasing Max Training Duration or lowering Minimum Target Salary.';
    list.appendChild(empty);
    return;
  }

  for (const pw of filtered) {
    const card = document.createElement('article');
    card.className = 'pathway-card';

    const top = document.createElement('div');
    top.className = 'pw-top';

    const titleWrap = document.createElement('div');
    const h3 = document.createElement('h3');
    h3.className = 'pw-title';
    h3.textContent = pw.title;
    const prov = document.createElement('p');
    prov.className = 'pw-provider';
    prov.textContent = `${pw.provider} • ${pw.sectorLabel}`;
    titleWrap.append(h3, prov);

    const score = document.createElement('span');
    score.className = 'score-pill mono';
    score.textContent = `${pw.match.total}% AI Match`;
    top.append(titleWrap, score);

    const metrics = document.createElement('div');
    metrics.className = 'pw-metrics';
    const items = [
      ['Median Wage', formatCurrency(pw.medianWage)],
      ['Duration', `${pw.weeks} weeks`],
      ['Placement Rate', `${pw.placementRate}%`],
      ['Credential', pw.credential],
    ];
    for (const [label, val] of items) {
      const cell = document.createElement('div');
      const l = document.createElement('span');
      l.className = 'pw-metric-label';
      l.textContent = label;
      const v = document.createElement('span');
      v.className = 'pw-metric-val mono';
      v.textContent = val;
      cell.append(l, v);
      metrics.appendChild(cell);
    }

    const tags = document.createElement('div');
    tags.className = 'pw-tags';
    if (pw.fundingCovered) {
      const t = document.createElement('span');
      t.className = 'tag-chip tag-chip--grant';
      t.textContent = 'WIOA / Grant Eligible';
      tags.appendChild(t);
    }
    if (pw.eveningHybrid) {
      const t = document.createElement('span');
      t.className = 'tag-chip';
      t.textContent = 'Evening / Hybrid';
      tags.appendChild(t);
    }
    if (pw.bilingual) {
      const t = document.createElement('span');
      t.className = 'tag-chip';
      t.textContent = 'Multilingual Coaching';
      tags.appendChild(t);
    }

    const explain = document.createElement('p');
    explain.className = 'pw-explain';
    explain.textContent = `Match evidence: ${pw.match.reasons.join(' · ')}`;

    card.append(top, metrics, tags, explain);
    list.appendChild(card);
  }
}

function renderResilience() {
  const rows =
    state.pillar === 'all'
      ? RESILIENCE_PROJECTS
      : RESILIENCE_PROJECTS.filter((p) => p.pillar === state.pillar);

  const cap = rows.reduce((s, r) => s + r.capitalM, 0);
  const jobs = rows.reduce((s, r) => s + r.jobs, 0);
  const residents = rows.reduce((s, r) => s + r.residents, 0);
  const avgComp = rows.length ? Math.round(rows.reduce((s, r) => s + r.readiness, 0) / rows.length) : 0;

  $('#resCapital').textContent = `$${cap.toFixed(1)}M`;
  $('#resJobs').textContent = jobs.toLocaleString('en-US');
  $('#resResidents').textContent = residents.toLocaleString('en-US');
  $('#resCompletion').textContent = `${avgComp}%`;

  // Accessible SVG horizontal bar chart
  const svg = $('#resilienceChart');
  const ns = 'http://www.w3.org/2000/svg';
  svg.replaceChildren();
  const rowH = 36;
  const height = Math.max(120, rows.length * rowH + 24);
  svg.setAttribute('viewBox', `0 0 640 ${height}`);

  rows.forEach((proj, idx) => {
    const y = 14 + idx * rowH;
    const label = document.createElementNS(ns, 'text');
    label.setAttribute('x', '0');
    label.setAttribute('y', String(y + 16));
    label.setAttribute('font-size', '12');
    label.setAttribute('font-weight', '600');
    label.setAttribute('fill', 'currentColor');
    label.textContent = proj.name.length > 34 ? `${proj.name.slice(0, 33)}…` : proj.name;

    const track = document.createElementNS(ns, 'rect');
    track.setAttribute('x', '255');
    track.setAttribute('y', String(y + 4));
    track.setAttribute('width', '320');
    track.setAttribute('height', '16');
    track.setAttribute('rx', '5');
    track.setAttribute('fill', 'var(--surface-alt)');
    track.setAttribute('stroke', 'var(--border)');

    const bar = document.createElementNS(ns, 'rect');
    bar.setAttribute('x', '255');
    bar.setAttribute('y', String(y + 4));
    bar.setAttribute('width', String(Math.round((proj.readiness / 100) * 320)));
    bar.setAttribute('height', '16');
    bar.setAttribute('rx', '5');
    bar.setAttribute('fill', 'var(--accent)');

    const val = document.createElementNS(ns, 'text');
    val.setAttribute('x', '586');
    val.setAttribute('y', String(y + 16));
    val.setAttribute('font-size', '12');
    val.setAttribute('font-weight', '700');
    val.setAttribute('font-family', 'IBM Plex Mono, monospace');
    val.setAttribute('fill', 'currentColor');
    val.textContent = `${proj.readiness}%`;

    svg.append(label, track, bar, val);
  });

  const grid = $('#resilienceCards');
  grid.replaceChildren();
  for (const proj of rows) {
    const card = document.createElement('article');
    card.className = 'res-card';

    const top = document.createElement('div');
    top.className = 'pw-top';
    const h3 = document.createElement('h3');
    h3.className = 'pw-title';
    h3.textContent = proj.name;
    const badge = document.createElement('span');
    badge.className = 'tag-chip tag-chip--grant';
    badge.textContent = proj.pillarLabel;
    top.append(h3, badge);

    const p = document.createElement('p');
    p.className = 'pw-provider';
    p.textContent = proj.summary;

    const track = document.createElement('div');
    track.className = 'progress-track';
    const bar = document.createElement('div');
    bar.className = 'progress-bar';
    bar.style.width = `${proj.readiness}%`;
    track.appendChild(bar);

    const meta = document.createElement('p');
    meta.className = 'results-meta mono';
    meta.textContent = `${proj.corridor} · $${proj.capitalM.toFixed(1)}M · ${proj.jobs} jobs · ${proj.readiness}% ready`;

    card.append(top, p, track, meta);
    grid.appendChild(card);
  }
}

function switchTab(target) {
  state.activeTab = target;
  const isWorkforce = target === 'workforce';
  $('#tab-workforce').classList.toggle('is-active', isWorkforce);
  $('#tab-workforce').setAttribute('aria-selected', String(isWorkforce));
  $('#panel-workforce').hidden = !isWorkforce;

  $('#tab-resilience').classList.toggle('is-active', !isWorkforce);
  $('#tab-resilience').setAttribute('aria-selected', String(!isWorkforce));
  $('#panel-resilience').hidden = isWorkforce;
  if (!isWorkforce) renderResilience();
}

function buildExecutiveBrief() {
  const prefs = getPrefs();
  const lines = [
    'CIVICPULSE EXECUTIVE BRIEF — GENERATED LIVE',
    '============================================================',
    `Filters: Sector=${prefs.sector} | Max Duration=${prefs.maxWeeks} wks | Min Salary=${formatCurrency(prefs.minWage)}`,
    `Supports: Grant=${prefs.funding ? 'Required' : 'Any'} | Evening=${prefs.evening ? 'Yes' : 'Any'} | Multilingual=${prefs.bilingual ? 'Yes' : 'Any'}`,
    '',
    `TOP MATCHED WORKFORCE PATHWAYS (${state.lastMatches.length} matches):`,
  ];
  state.lastMatches.slice(0, 5).forEach((pw, i) => {
    lines.push(
      `${i + 1}. ${pw.title} (${pw.match.total}% match) — ${formatCurrency(pw.medianWage)}/yr, ${pw.weeks} wks, ${pw.credential}`
    );
  });
  lines.push('', 'ACTIVE REGIONAL RESILIENCE PORTFOLIO (6 Initiatives):');
  RESILIENCE_PROJECTS.forEach((r) => {
    lines.push(`- [${r.pillarLabel}] ${r.name}: $${r.capitalM.toFixed(1)}M | ${r.jobs} jobs | ${r.readiness}% ready`);
  });
  lines.push('', 'Prototype engineered by Thanh Nhan Nguyen (NhanNT Studio) — WCAG 2.1 AA/AAA.');
  return lines.join('\n');
}

// Wire controls
['#sectorSelect', '#maxWeeksRange', '#minWageRange', '#filterFunding', '#filterEvening', '#filterBilingual', '#sortSelect'].forEach((id) => {
  $(id).addEventListener('input', renderPathways);
  $(id).addEventListener('change', renderPathways);
});
$('#goalInput').addEventListener('input', renderPathways);

$('#resetFiltersBtn').addEventListener('click', () => {
  $('#sectorSelect').value = 'all';
  $('#maxWeeksRange').value = '24';
  $('#minWageRange').value = '48000';
  $('#filterFunding').checked = true;
  $('#filterEvening').checked = false;
  $('#filterBilingual').checked = false;
  $('#goalInput').value = '';
  $('#sortSelect').value = 'score';
  renderPathways();
});

$('#tab-workforce').addEventListener('click', () => switchTab('workforce'));
$('#tab-resilience').addEventListener('click', () => switchTab('resilience'));

document.querySelectorAll('.pill-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.pillar = btn.dataset.pillar || 'all';
    document.querySelectorAll('.pill-btn').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderResilience();
  });
});

$('#contrastToggle').addEventListener('click', (e) => {
  const pressed = document.documentElement.classList.toggle('high-contrast');
  e.currentTarget.setAttribute('aria-pressed', String(pressed));
  $('#liveAnnouncer').textContent = pressed ? 'High contrast AAA mode enabled' : 'Standard AA contrast mode enabled';
});

const dialog = $('#briefDialog');
$('#exportBriefBtn').addEventListener('click', () => {
  $('#briefContent').textContent = buildExecutiveBrief();
  $('#copyStatus').textContent = '';
  dialog.showModal();
});
$('#closeBriefBtn').addEventListener('click', () => dialog.close());
$('#copyBriefBtn').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('#briefContent').textContent || '');
    $('#copyStatus').textContent = 'Copied to clipboard.';
  } catch {
    $('#copyStatus').textContent = 'Ready to copy manually (Ctrl+C).';
  }
});

// Initial render
renderPathways();
renderResilience();
