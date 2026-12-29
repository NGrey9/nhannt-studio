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
  validateCutPath,
  validateResearchPayload,
  neutralizeCsvCell,
  exportGeographiesToCsv
} from './engine.mjs';

const state = {
  tab: 'geo',
  geoId: 'uk',
  compareGeoId: 'malawi',
  lens: 'q3_trend',
  showTable: false,
  deff: 1.50,
  compareMetric: 'digitalTreatment',
  cutRole: 'public_web',
  cutSearch: '',
  selectedCutId: 'ai_digital_health',
  showExternal: true,
  briefGeoId: 'malawi',
  briefAudience: 'decision_maker'
};

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function getGeo(id) {
  return PRIORITY_GEOGRAPHIES.find(g => g.id === id) || PRIORITY_GEOGRAPHIES[1];
}

function getMetricValueAndBase(geo, metricKey) {
  if (metricKey === 'q3_aLot') return { pct: geo.q3_2025.aLot, n: geo.n2025, label: 'Trust Science "A lot" (Q3)' };
  if (metricKey === 'scientists') return { pct: geo.institutional2025_aLot.scientists, n: geo.n2025, label: 'Trust Scientists "A lot" (Q2C)' };
  if (metricKey === 'doctors') return { pct: geo.institutional2025_aLot.doctorsNurses, n: geo.n2025, label: 'Trust Doctors/Nurses "A lot" (Q2E)' };
  if (metricKey === 'digitalTreatment') {
    if (!geo.digitalHealth2025) return null;
    return { pct: geo.digitalHealth2025.recommendTreatment.aLot, n: geo.digitalHealth2025.nUsers, label: 'Trust Digital/App Treatment "A lot" (Q12C)' };
  }
  return null;
}

function switchTab(nextTab) {
  state.tab = nextTab;
  document.querySelectorAll('.tab-btn').forEach(btn => {
    const active = btn.dataset.tab === nextTab;
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.panel').forEach(p => {
    p.hidden = p.id !== `panel-${nextTab}`;
  });
}

function renderGeoChartSvg(geo, lens) {
  if (lens === 'q3_trend') {
    const waves = geo.inAll3Waves && geo.q3_trend
      ? [
          { yr: '2018', d: geo.q3_trend.y2018 },
          { yr: '2020', d: geo.q3_trend.y2020 },
          { yr: '2025', d: geo.q3_trend.y2025 }
        ]
      : [{ yr: '2025 (Cross-Section)', d: geo.q3_2025 }];
    const W = 620, H = 228, padL = 42, padB = 34, chartH = 152, topY = 26;
    const colW = (W - padL - 20) / waves.length;
    const series = [
      { key: 'aLot', label: 'A lot', color: '#242B7D' },
      { key: 'some', label: 'Some', color: '#549FE9' },
      { key: 'notMuch', label: 'Not much', color: '#A35229' },
      { key: 'notAtAll', label: 'Not at all', color: '#860956' }
    ];
    let bars = '';
    for (let g = 0; g <= 80; g += 20) {
      const y = topY + chartH - (g / 80) * chartH;
      bars += `<line x1="${padL}" y1="${y}" x2="${W - 14}" y2="${y}" stroke="#D2D6D0" stroke-dasharray="3 3" />`;
      bars += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#445254" font-family="monospace">${g}%</text>`;
    }
    waves.forEach((w, wi) => {
      const groupX = padL + wi * colW + colW * 0.14;
      const bw = Math.min(30, (colW * 0.72) / series.length - 5);
      series.forEach((s, si) => {
        const val = w.d[s.key] ?? 0;
        const bh = Math.max(2, (Math.min(val, 80) / 80) * chartH);
        const x = groupX + si * (bw + 6);
        const y = topY + chartH - bh;
        bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${s.color}" />`;
        bars += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#012927">${val}%</text>`;
      });
      const cx = groupX + (series.length * (bw + 6) - 6) / 2;
      bars += `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="12" font-weight="700" fill="#012927">${esc(w.yr)}</text>`;
    });
    const legend = series.map((s, i) => `<g transform="translate(${padL + i * 116}, 12)"><rect width="10" height="10" rx="2" fill="${s.color}"/><text x="15" y="9" font-size="11" fill="#223438">${s.label}</text></g>`).join('');
    return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(buildAccessibleChartAlt(geo, 'q3_trend'))}">${legend}${bars}</svg>`;
  }

  if (lens === 'institutional') {
    const inst = geo.institutional2025_aLot;
    const rows = [
      { label: 'Doctors & nurses (Q2E)', val: inst.doctorsNurses, color: '#153B39' },
      { label: 'Scientists in country (Q2C)', val: inst.scientists, color: '#242B7D' },
      { label: 'Science in general (Q3)', val: inst.science, color: '#2672BE' },
      { label: 'National government (Q2B)', val: inst.nationalGovt, color: '#860956' }
    ];
    const W = 620, H = 205;
    let svg = '';
    rows.forEach((r, idx) => {
      const y = 26 + idx * 44;
      const barW = (r.val / 100) * 340;
      svg += `<text x="6" y="${y + 16}" font-size="12.5" font-weight="600" fill="#012927">${esc(r.label)}</text>`;
      svg += `<rect x="210" y="${y + 2}" width="340" height="20" rx="4" fill="#F5F6EE" stroke="#D2D6D0" />`;
      svg += `<rect x="210" y="${y + 2}" width="${barW.toFixed(1)}" height="20" rx="4" fill="${r.color}" />`;
      svg += `<text x="${(218 + barW).toFixed(1)}" y="${y + 17}" font-size="12.5" font-weight="700" fill="#012927">${r.val}%</text>`;
    });
    return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(buildAccessibleChartAlt(geo, 'institutional'))}">${svg}</svg>`;
  }

  // Digital health Q12 lens
  if (!geo.digitalHealth2025) {
    return `<p style="margin:8px 0;font-size:13.5px;color:var(--muted);">Country-specific Q12 digital health breakdowns are published for UK, US, EU, Kenya, Malawi and South Africa. Switch geography above to inspect Q12A–C responses.</p>`;
  }
  const d = geo.digitalHealth2025;
  const rows = [
    { label: 'Accurate advice (Q12A)', v: d.accurateAdvice },
    { label: 'Identify illness (Q12B)', v: d.identifyIllness },
    { label: 'Best treatment (Q12C)', v: d.recommendTreatment }
  ];
  const W = 620, H = 192;
  const segs = [
    { k: 'aLot', label: 'A lot', c: '#242B7D' },
    { k: 'some', label: 'Some', c: '#549FE9' },
    { k: 'notMuch', label: 'Not much', c: '#A35229' },
    { k: 'notAtAll', label: 'Not at all', c: '#860956' }
  ];
  let svg = segs.map((s, i) => `<g transform="translate(${190 + i * 102}, 10)"><rect width="10" height="10" rx="2" fill="${s.c}"/><text x="15" y="9" font-size="11" fill="#223438">${s.label}</text></g>`).join('');
  rows.forEach((r, idx) => {
    const y = 38 + idx * 48;
    svg += `<text x="6" y="${y + 18}" font-size="12.5" font-weight="600" fill="#012927">${esc(r.label)}</text>`;
    let x = 190;
    const totalW = 410;
    segs.forEach(s => {
      const val = r.v[s.k] ?? 0;
      const w = (val / 100) * totalW;
      svg += `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="26" fill="${s.c}" />`;
      if (val >= 9) {
        const textFill = s.k === 'some' ? '#012927' : '#FFFFFF';
        svg += `<text x="${(x + w / 2).toFixed(1)}" y="${y + 17}" text-anchor="middle" font-size="11" font-weight="700" fill="${textFill}">${val}%</text>`;
      }
      x += w;
    });
  });
  return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(buildAccessibleChartAlt(geo, 'digital_health'))}">${svg}</svg>`;
}

function renderGeoTable(geo, lens) {
  if (lens === 'q3_trend') {
    const waves = geo.inAll3Waves && geo.q3_trend
      ? [['2018', geo.q3_trend.y2018, geo.nTrend.y2018], ['2020', geo.q3_trend.y2020, geo.nTrend.y2020], ['2025', geo.q3_trend.y2025, geo.nTrend.y2025]]
      : [['2025 (Cross-Section Only)', geo.q3_2025, geo.n2025]];
    return `<table><thead><tr><th>Wave</th><th class="num">Base n</th><th class="num">A lot</th><th class="num">Some</th><th class="num">Not much</th><th class="num">Not at all</th><th class="num">DK/Ref</th></tr></thead><tbody>${waves.map(([yr, d, n]) => `<tr><td>${esc(yr)}</td><td class="num">${n.toLocaleString('en-GB')}</td><td class="num"><strong>${d.aLot}%</strong></td><td class="num">${d.some}%</td><td class="num">${d.notMuch}%</td><td class="num">${d.notAtAll}%</td><td class="num">${d.dk}%</td></tr>`).join('')}</tbody></table>`;
  }
  if (lens === 'institutional') {
    const i = geo.institutional2025_aLot;
    return `<table><thead><tr><th>Institution / Group (2025, n=${geo.n2025.toLocaleString('en-GB')})</th><th class="num">% Trust "A lot"</th></tr></thead><tbody><tr><td>Doctors &amp; nurses (Q2E)</td><td class="num"><strong>${i.doctorsNurses}%</strong></td></tr><tr><td>Scientists in country (Q2C)</td><td class="num"><strong>${i.scientists}%</strong></td></tr><tr><td>Science in general (Q3)</td><td class="num"><strong>${i.science}%</strong></td></tr><tr><td>National government (Q2B)</td><td class="num"><strong>${i.nationalGovt}%</strong></td></tr></tbody></table>`;
  }
  if (!geo.digitalHealth2025) return `<p style="font-size:13px;color:var(--muted);">Select UK, US, EU, Kenya, Malawi or South Africa for Q12 digital health tables.</p>`;
  const d = geo.digitalHealth2025;
  const rows = [
    ['Q12A: Accurate healthy-life advice', d.accurateAdvice],
    ['Q12B: Identify illness from symptoms', d.identifyIllness],
    ['Q12C: Recommend best treatment', d.recommendTreatment]
  ];
  return `<table><thead><tr><th>Q12 Item (n=${d.nUsers.toLocaleString('en-GB')} users, ${d.userSharePct}%)</th><th class="num">A lot</th><th class="num">Some</th><th class="num">Not much</th><th class="num">Not at all</th></tr></thead><tbody>${rows.map(([lbl, v]) => `<tr><td>${esc(lbl)}</td><td class="num"><strong>${v.aLot}%</strong></td><td class="num">${v.some}%</td><td class="num">${v.notMuch}%</td><td class="num">${v.notAtAll}%</td></tr>`).join('')}</tbody></table>`;
}

function renderGeographiesTab() {
  const geo = getGeo(state.geoId);
  const cmpGeo = getGeo(state.compareGeoId);
  const guardEl = document.getElementById('geoModeGuard');
  guardEl.className = `guard-banner${(!geo.inAll3Waves || geo.modeChangeFlag) ? ' warn' : ''}`;
  guardEl.innerHTML = `<strong>Methodological &amp; Mode Guard (${esc(geo.shortName)}):</strong> ${esc(geo.modeNote)}`;

  const lensNames = {
    q3_trend: 'Trust in Science (Q3) — Longitudinal & 2025 Distribution',
    institutional: 'Institutional Trust Ladder (% "A lot", 2025)',
    digital_health: 'Digital Health Information Trust (Q12A–C, Internet/App Users)'
  };
  document.getElementById('geoChartTitle').textContent = `${geo.shortName}: ${lensNames[state.lens]}`;
  document.getElementById('geoChartSub').textContent = `${geo.regionLabel} · Fieldwork: ${geo.fieldwork2025} · Base n = ${geo.n2025.toLocaleString('en-GB')}`;
  const waveBadge = document.getElementById('geoWaveBadge');
  waveBadge.textContent = geo.inAll3Waves ? (geo.modeChangeFlag ? '3/3 Waves · Mode Shift' : '3/3 Waves · Stable Mode') : '2025 Only · No Trend';
  waveBadge.className = `tag ${!geo.inAll3Waves ? 'berry' : geo.modeChangeFlag ? 'terra' : 'green'}`;

  document.getElementById('geoChartContainer').innerHTML = renderGeoChartSvg(geo, state.lens);
  document.getElementById('geoTableContainer').innerHTML = renderGeoTable(geo, state.lens);
  document.getElementById('geoChartContainer').hidden = state.showTable;
  document.getElementById('geoTableContainer').hidden = !state.showTable;
  document.getElementById('geoAltText').textContent = buildAccessibleChartAlt(geo, state.lens);
  const v = geo.vaccines2025;
  const vacCell = v ? `Right away: <strong>${v.rightAway}%</strong> · Prefer to think: ${v.preferThink}% · Do not get: ${v.doNotGet}%` : `Healthcare access conf. (Global): <strong>28%</strong> very · 47% somewhat · 24% low`;
  document.getElementById('geoSummaryStrip').innerHTML = `
    <div class="table-wrap">
      <table>
        <thead><tr><th>Survey Mode Audit (Technical Report Table 1.1)</th><th>2025 Vaccines (Q14) / Healthcare Context</th></tr></thead>
        <tbody>
          <tr>
            <td class="mono" style="font-size:11.5px;">2018: ${esc(geo.modes.y2018)} &rarr; 2020: ${esc(geo.modes.y2020)} &rarr; 2025: ${esc(geo.modes.y2025)}</td>
            <td style="font-size:12.5px;">${vacCell}</td>
          </tr>
        </tbody>
      </table>
    </div>`;

  // DEFF-adjusted comparison
  const mA = getMetricValueAndBase(geo, state.compareMetric);
  const mB = getMetricValueAndBase(cmpGeo, state.compareMetric);
  const outEl = document.getElementById('ciComparisonOut');
  if (!mA || !mB) {
    outEl.innerHTML = `<div class="guard-banner external">Select two country/EU geographies (not Global) to compare Q12C digital health treatment trust.</div>`;
  } else {
    const res = compareGeographies(geo, cmpGeo, mA.pct, mB.pct, mA.n, mB.n, state.deff, state.deff);
    outEl.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Geography</th><th class="num">Est.</th><th class="num">Base n</th><th class="num">n_eff</th><th class="num">95% CI</th></tr></thead>
          <tbody>
            <tr><td><strong>${esc(res.geoA)}</strong></td><td class="num"><strong>${res.ciA.pct}%</strong></td><td class="num">${res.ciA.n.toLocaleString('en-GB')}</td><td class="num">${res.ciA.nEff}</td><td class="num">${res.ciA.lowPct}%–${res.ciA.highPct}%</td></tr>
            <tr><td><strong>${esc(res.geoB)}</strong></td><td class="num"><strong>${res.ciB.pct}%</strong></td><td class="num">${res.ciB.n.toLocaleString('en-GB')}</td><td class="num">${res.ciB.nEff}</td><td class="num">${res.ciB.lowPct}%–${res.ciB.highPct}%</td></tr>
          </tbody>
        </table>
      </div>
      <div class="guard-banner ${res.significant95 ? '' : 'warn'}" style="margin-top:10px;margin-bottom:0;">
        <strong>${res.significant95 ? 'Significant Difference' : 'Not Statistically Significant'} (${res.diffPp >= 0 ? '+' : ''}${res.diffPp} pp):</strong> ${esc(res.interpretation)}
        ${(res.ciA.smallBaseWarning || res.ciB.smallBaseWarning) ? ' <span class="tag berry">Small Effective Sub-Sample (&lt;250)</span>' : ''}
      </div>`;
  }

  // Demographic bars
  const demoEl = document.getElementById('geoDemoBars');
  const demoSub = document.getElementById('geoDemoSub');
  if (geo.ageShareOfALot && geo.incomeQuintileShareOfALot) {
    demoSub.textContent = `Age composition of adults trusting science "a lot" (base n = ${geo.ageShareOfALot.baseN.toLocaleString('en-GB')}) + income gradient`;
    const a = geo.ageShareOfALot;
    const rows = [
      ['Ages 15 to 24' + (a.qaLabelClipped ? ' *' : ''), a.a15_24, 'indigo'],
      ['Ages 25 to 34', a.a25_34, 'teal'],
      ['Ages 35 to 49', a.a35_49, 'teal'],
      ['Ages 50 to 64', a.a50_64, 'teal'],
      ['Ages 65 and over', a.a65p, 'teal'],
      ['Richest 20% share', geo.incomeQuintileShareOfALot.richest, 'berry'],
      ['Poorest 20% share', geo.incomeQuintileShareOfALot.poorest, 'berry']
    ];
    demoEl.innerHTML = rows.map(([lbl, val, cls]) => `<div class="bar-row"><span>${esc(lbl)}</span><div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.min(100, val * 1.8)}%"></div></div><span class="bar-val">${val}%</span></div>`).join('');
  } else {
    demoSub.textContent = 'Global 2025 healthcare-access confidence gradient (n = 143,620, 140 countries)';
    const rows = [
      ['High healthcare conf.', 43, 'indigo'],
      ['Some healthcare conf.', 21, 'teal'],
      ['Not much conf.', 15, 'berry'],
      ['No confidence at all', 13, 'berry']
    ];
    demoEl.innerHTML = rows.map(([lbl, val, cls]) => `<div class="bar-row"><span>${esc(lbl)}</span><div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.min(100, val * 2)}%"></div></div><span class="bar-val">${val}%</span></div>`).join('');
  }
  document.getElementById('geoQaNote').textContent = geo.qaNote;
}

function renderTopicCutsTab() {
  const visible = filterCutsByVisibility(TOPIC_CUTS, state.cutRole, state.cutSearch);
  const grid = document.getElementById('cutSelectorGrid');
  if (visible.length === 0) {
    grid.innerHTML = `<div class="guard-banner warn">No topic cuts match your filter in <strong>${esc(state.cutRole)}</strong> mode.</div>`;
    document.getElementById('cutDetailPanel').hidden = true;
    return;
  }
  document.getElementById('cutDetailPanel').hidden = false;
  if (!visible.some(c => c.id === state.selectedCutId)) {
    state.selectedCutId = visible[0].id;
  }
  grid.innerHTML = visible.map(c => {
    const active = c.id === state.selectedCutId;
    const visTag = c.visibility === 'draft_internal' ? '<span class="tag berry">INTERNAL DRAFT</span>' : `<span class="tag indigo">${esc(c.code)}</span>`;
    return `<button type="button" class="cut-pill" data-cut="${esc(c.id)}" aria-pressed="${active}">
      <div>${visTag} <span class="tag">${esc(c.wgmItems.slice(0, 4).join(', '))}</span></div>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.waveScope)}</p>
    </button>`;
  }).join('');

  grid.querySelectorAll('.cut-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedCutId = btn.dataset.cut;
      renderTopicCutsTab();
    });
  });

  const cut = visible.find(c => c.id === state.selectedCutId) || visible[0];
  document.getElementById('cutCodeTag').textContent = cut.code;
  document.getElementById('cutTitle').textContent = cut.title;
  document.getElementById('cutWaveScope').textContent = cut.waveScope;
  document.getElementById('cutItemsTag').textContent = cut.wgmItems.join(' · ');
  document.getElementById('cutHeadline').textContent = cut.headlineFinding;
  document.getElementById('cutMethodText').textContent = cut.secondaryAnalysisPlan;
  document.getElementById('cutLimitationText').textContent = cut.limitation;

  const svgBox = document.getElementById('cutSvgBox');
  const tblBox = document.getElementById('cutEvidenceTable');
  if (cut.wgmEvidenceRows.length > 0) {
    const W = 660, rowH = 40, H = 40 + cut.wgmEvidenceRows.length * rowH;
    let svg = `<g transform="translate(8, 12)"><rect width="10" height="10" rx="2" fill="#242B7D"/><text x="15" y="9" font-size="11" font-weight="600" fill="#012927">${esc(cut.metricALabel)}</text></g>` +
      `<g transform="translate(268, 12)"><rect width="10" height="10" rx="2" fill="#860956"/><text x="15" y="9" font-size="11" font-weight="600" fill="#012927">${esc(cut.metricBLabel)}</text></g>`;
    cut.wgmEvidenceRows.forEach((r, idx) => {
      const y = 36 + idx * rowH;
      const wA = (r.metricA / 100) * 380;
      const wB = (r.metricB / 100) * 380;
      const shortLbl = r.label.replace(/ users,\s*[0-9.]+%\)/, ')').replace('United Kingdom', 'UK').replace('United States', 'USA').replace('European Union', 'EU-27');
      svg += `<text x="6" y="${y + 17}" font-size="11.5" font-weight="600" fill="#012927">${esc(shortLbl.slice(0, 30))}</text>`;
      svg += `<rect x="220" y="${y}" width="${wA.toFixed(1)}" height="12" rx="2" fill="#242B7D"/>`;
      svg += `<text x="${(226 + wA).toFixed(1)}" y="${y + 10}" font-size="10.5" font-weight="700" fill="#242B7D">${r.metricA}%</text>`;
      svg += `<rect x="220" y="${y + 15}" width="${wB.toFixed(1)}" height="12" rx="2" fill="#860956"/>`;
      svg += `<text x="${(226 + wB).toFixed(1)}" y="${y + 25}" font-size="10.5" font-weight="700" fill="#860956">${r.metricB}%</text>`;
    });
    svgBox.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(cut.title)} comparison chart">${svg}</svg>`;
    tblBox.innerHTML = `<table><thead><tr><th>Published WGM 2026 Segment</th><th class="num">${esc(cut.metricALabel)}</th><th class="num">${esc(cut.metricBLabel)}</th><th>Evidence Note</th></tr></thead><tbody>${cut.wgmEvidenceRows.map(r => `<tr><td><strong>${esc(r.label)}</strong></td><td class="num">${r.metricA}%</td><td class="num">${r.metricB}%</td><td>${esc(r.note)}</td></tr>`).join('')}</tbody></table>`;
  } else {
    svgBox.innerHTML = `<p style="margin:6px 0;font-size:13px;color:var(--berry);">Internal draft cut — blocked from public visualisation until Wellcome factual-accuracy sign-off.</p>`;
    tblBox.innerHTML = '';
  }

  const extCard = document.getElementById('cutExternalCard');
  if (state.showExternal && cut.complementaryExternal) {
    extCard.hidden = false;
    document.getElementById('cutExternalBadge').textContent = cut.complementaryExternal.badge;
    document.getElementById('cutExternalSources').textContent = cut.complementaryExternal.sources;
    document.getElementById('cutExternalNote').textContent = cut.complementaryExternal.note;
  } else {
    extCard.hidden = true;
  }
}

function renderBriefingTab() {
  const brief = buildSpokespersonBrief(state.briefGeoId, state.briefAudience);
  document.getElementById('briefTitle').textContent = `${brief.geography} — ${brief.audience}`;
  document.getElementById('briefSub').textContent = brief.audienceFocus;
  document.getElementById('briefPointsList').innerHTML = brief.points.map(p => `<li style="margin-bottom:8px;">${esc(p)}</li>`).join('');
  document.getElementById('briefOutOfScope').textContent = brief.outOfScopeNotice;
  document.getElementById('briefExportPreview').textContent = JSON.stringify({
    manifestVersion: 'wgm-2026-cut-handover.v1',
    citation: WGM_CITATION,
    briefing: {
      geography: brief.geography,
      audience: brief.audience,
      chartAltText: brief.chartAltText,
      talkingPoints: brief.points
    }
  }, null, 2);
}

function renderQaTab() {
  const a = WELLCOME_LIVE_AUDIT;
  const rows = [
    ['Target WGM 2026 Report URL', a.targetUrl],
    ['Report HTML / Scripts', `${(a.reportHtmlBytes / 1024).toFixed(1)} KB HTML · ${a.reportScripts} script tags`],
    ['Report Images Missing Alt', `${a.reportImagesMissingAlt} / ${a.reportImages} images missing/empty alt`],
    ['Published Raw Downloads', `Public Dataset ${a.publicDatasetZipMb} MB ZIP · Cross Tabs ${a.crossTabsZipMb} MB ZIP · Report ${a.fullReportPdfMb} MB PDF`],
    ['This Cut Workbench Payload', `~${a.cutWorkbenchKb.toFixed(0)} KB total (-${a.bandwidthSavingVsRawZipPct}% vs. 114.2 MB raw ZIP for low-bandwidth users)`],
    ['Factsheet Visual QA Catch', a.kenyaFactsheetQaFinding],
    ['OWASP Headers Present / Missing', `Present: ${a.owaspHeadersPresent.join(', ')} | Missing: ${a.owaspHeadersMissing.join(', ')}`]
  ];
  document.getElementById('liveAuditTable').innerHTML = `<table><thead><tr><th>Audit Dimension</th><th>Measured Finding (2026-12-29)</th></tr></thead><tbody>${rows.map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`;

  document.getElementById('wcagTable').innerHTML = `<table><thead><tr><th>Wellcome WDS Token</th><th>Pair</th><th class="num">Ratio</th><th>Status</th></tr></thead><tbody>${WELLCOME_PALETTE_AUDIT.map(p => `<tr><td class="mono" style="font-size:11.5px;">${esc(p.token)}</td><td><span class="swatch-chip" style="background:${p.fg}"></span>${p.fg} on <span class="swatch-chip" style="background:${p.bg}"></span>${p.bg}</td><td class="num"><strong>${p.ratio}:1</strong></td><td><span class="tag ${p.ratio >= 4.5 ? 'green' : 'berry'}">${esc(p.status)}</span></td></tr>`).join('')}</tbody></table>`;
}

function triggerDownload(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function init() {
  const geoSelect = document.getElementById('geoSelect');
  const compareGeoSelect = document.getElementById('compareGeoSelect');
  const briefGeoSelect = document.getElementById('briefGeoSelect');
  PRIORITY_GEOGRAPHIES.forEach(g => {
    [geoSelect, compareGeoSelect, briefGeoSelect].forEach(sel => {
      const opt = document.createElement('option');
      opt.value = g.id;
      opt.textContent = g.name;
      sel.appendChild(opt);
    });
  });
  geoSelect.value = state.geoId;
  compareGeoSelect.value = state.compareGeoId;
  briefGeoSelect.value = state.briefGeoId;
  document.getElementById('compareMetricSelect').value = state.compareMetric;

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  geoSelect.addEventListener('change', e => { state.geoId = e.target.value; renderGeographiesTab(); });
  compareGeoSelect.addEventListener('change', e => { state.compareGeoId = e.target.value; renderGeographiesTab(); });
  document.getElementById('compareMetricSelect').addEventListener('change', e => { state.compareMetric = e.target.value; renderGeographiesTab(); });
  document.getElementById('deffInput').addEventListener('input', e => {
    const v = Number(e.target.value);
    if (Number.isFinite(v) && v >= 1.0 && v <= 3.0) { state.deff = v; renderGeographiesTab(); }
  });
  document.querySelectorAll('[data-lens]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.lens = btn.dataset.lens;
      document.querySelectorAll('[data-lens]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      renderGeographiesTab();
    });
  });
  document.getElementById('toggleViewMode').addEventListener('click', e => {
    state.showTable = !state.showTable;
    e.currentTarget.setAttribute('aria-pressed', String(state.showTable));
    e.currentTarget.textContent = state.showTable ? 'Show SVG Chart' : 'Show Data Table';
    renderGeographiesTab();
  });
  document.getElementById('copyAltBtn').addEventListener('click', async () => {
    const txt = document.getElementById('geoAltText').textContent;
    try { await navigator.clipboard.writeText(txt); } catch {}
    document.getElementById('copyAltStatus').textContent = 'Copied WCAG 2.2 AA chart alt-text to clipboard.';
  });

  document.getElementById('cutRoleSelect').addEventListener('change', e => { state.cutRole = e.target.value; renderTopicCutsTab(); });
  document.getElementById('cutSearchInput').addEventListener('input', e => { state.cutSearch = e.target.value; renderTopicCutsTab(); });
  document.getElementById('toggleExternalBtn').addEventListener('click', e => {
    state.showExternal = !state.showExternal;
    e.currentTarget.setAttribute('aria-pressed', String(state.showExternal));
    renderTopicCutsTab();
  });

  briefGeoSelect.addEventListener('change', e => { state.briefGeoId = e.target.value; renderBriefingTab(); });
  document.getElementById('briefAudienceSelect').addEventListener('change', e => { state.briefAudience = e.target.value; renderBriefingTab(); });
  document.getElementById('downloadCsvBtn').addEventListener('click', () => {
    triggerDownload('wgm_2026_priority_geographies_cc_by.csv', exportGeographiesToCsv(), 'text/csv;charset=utf-8');
    document.getElementById('exportStatus').textContent = 'Exported OWASP-neutralized CSV (7 geographies, CC BY DOI attached).';
  });
  document.getElementById('downloadJsonBtn').addEventListener('click', () => {
    const txt = document.getElementById('briefExportPreview').textContent;
    triggerDownload(`wgm_2026_handover_${state.briefGeoId}.json`, txt, 'application/json;charset=utf-8');
    document.getElementById('exportStatus').textContent = `Exported reproducible JSON handover manifest for ${state.briefGeoId}.`;
  });

  document.getElementById('testPathBtn').addEventListener('click', () => {
    const res = validateCutPath(document.getElementById('pathProbeInput').value);
    document.getElementById('securityOut').textContent = JSON.stringify({ check: 'validateCutPath', result: res }, null, 2);
  });
  document.getElementById('testCsvBtn').addEventListener('click', () => {
    const raw = document.getElementById('csvProbeInput').value;
    document.getElementById('securityOut').textContent = JSON.stringify({ check: 'neutralizeCsvCell', raw, neutralized: neutralizeCsvCell(raw) }, null, 2);
  });
  document.getElementById('runSecuritySuiteBtn').addEventListener('click', () => {
    const cyc = { topic: 'wgm' }; cyc.self = cyc;
    const pii = { cut: 'kenya', email: 'respondent@example.org', gps: '1.29,36.82' };
    const clean = { cut: 'kenya', n: 1000, doi: WGM_CITATION.doi };
    const out = {
      pathTraversalBlocked: !validateCutPath('..%2fsecret.csv').safe && !validateCutPath('cuts/%252e%252e/p.json').safe,
      validCutPathAllowed: validateCutPath('cuts/malawi_q12_2025.json').safe,
      cycleBlocked: !validateResearchPayload(cyc).valid,
      piiBlocked: !validateResearchPayload(pii).valid,
      cleanMetadataAllowed: validateResearchPayload(clean).valid,
      formulaNeutralized: neutralizeCsvCell('  =SUM(A1:A2)').startsWith('"\''),
      publicDraftLeakBlocked: filterCutsByVisibility(TOPIC_CUTS, 'public_web', 'embargoed').length === 0
    };
    document.getElementById('securityOut').textContent = JSON.stringify(out, null, 2);
  });

  renderGeographiesTab();
  renderTopicCutsTab();
  renderBriefingTab();
  renderQaTab();
}

init();
