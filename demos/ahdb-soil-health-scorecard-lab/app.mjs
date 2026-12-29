import {
  REGIONS, LAND_USES, TEXTURES, PRESET_FIELDS,
  AHDB_EVIDENCE_STUDIES, V13_FORENSIC_AUDIT,
  evaluateScorecard, computeRotationalDelta, wilsonCI95,
  calculateEconomicBenefit, scrubFarmPII, exportScorecardCsv, auditPaletteAAA
} from './engine.mjs';

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function statusBadge(status, deadZoneFixed = false) {
  const map = {
    Monitor: { sym: '&#9679;', cls: 'Monitor' },
    Review: { sym: '&#9670;', cls: 'Review' },
    Investigate: { sym: '&#9650;', cls: 'Investigate' },
    'Scope Guard': { sym: '&#9632;', cls: 'ScopeGuard' },
  };
  const info = map[status] || map.Review;
  const dz = deadZoneFixed ? '<span class="badge Fixed" title="Closed legacy AHDB v1.3 Excel dead-zone">v1.3 Gap Fixed</span>' : '';
  return `<span class="badge ${esc(info.cls)}">${info.sym} ${esc(status)}</span>${dz}`;
}

const state = {
  presetId: PRESET_FIELDS[0].id,
  activeTab: 'scorecard',
  hectares: 120,
  sample: { ...PRESET_FIELDS[0] },
};

const els = {
  kpiStrip: document.getElementById('kpi-strip'),
  presetRow: document.getElementById('preset-row'),
  nationBadge: document.getElementById('nation-badge'),
  region: document.getElementById('in-region'),
  landuse: document.getElementById('in-landuse'),
  texture: document.getElementById('in-texture'),
  spade: document.getElementById('in-spade'),
  spadeMode: document.getElementById('in-spademode'),
  vess: document.getElementById('in-vess'),
  ph: document.getElementById('in-ph'),
  p: document.getElementById('in-p'),
  k: document.getElementById('in-k'),
  mg: document.getElementById('in-mg'),
  lblP: document.getElementById('lbl-p'),
  lblK: document.getElementById('lbl-k'),
  lblMg: document.getElementById('lbl-mg'),
  worms: document.getElementById('in-worms'),
  som: document.getElementById('in-som'),
  pmn: document.getElementById('in-pmn'),
  scotLq: document.getElementById('in-scot-lq'),
  scotMed: document.getElementById('in-scot-med'),
  wrapScotLq: document.getElementById('wrap-scot-lq'),
  wrapScotMed: document.getElementById('wrap-scot-med'),
  agg: document.getElementById('in-agg'),
  poxc: document.getElementById('in-poxc'),
  co2: document.getElementById('in-co2'),
  calc: document.getElementById('in-calc'),
  scopeAlerts: document.getElementById('scope-alerts'),
  scorecardTbody: document.getElementById('scorecard-tbody'),
  rotationalSvg: document.getElementById('rotational-svg'),
  evidenceTbody: document.getElementById('evidence-tbody'),
  ciSvg: document.getElementById('ci-svg'),
  hectares: document.getElementById('in-hectares'),
  econHeadline: document.getElementById('econ-headline'),
  econSvg: document.getElementById('econ-svg'),
  econTbody: document.getElementById('econ-tbody'),
  auditTbody: document.getElementById('audit-tbody'),
  wcagTbody: document.getElementById('wcag-tbody'),
  piiInput: document.getElementById('in-pii-sample'),
  csvPreview: document.getElementById('csv-preview'),
};

function populateSelects() {
  els.region.innerHTML = REGIONS.map(r => `<option value="${esc(r.id)}">${esc(r.label)}</option>`).join('');
  els.landuse.innerHTML = LAND_USES.map(l => `<option value="${esc(l.id)}">${esc(l.label)}</option>`).join('');
  els.texture.innerHTML = TEXTURES.map(t => `<option value="${esc(t.id)}">${esc(t.label)}</option>`).join('');
  els.presetRow.innerHTML = PRESET_FIELDS.map(p =>
    `<button type="button" class="preset-btn" data-preset="${esc(p.id)}">${esc(p.name)}</button>`
  ).join('');
}

function loadPreset(id) {
  const p = PRESET_FIELDS.find(x => x.id === id) || PRESET_FIELDS[0];
  state.presetId = p.id;
  state.sample = { ...p, vessReps: [...p.vessReps], earthwormReps: [...p.earthwormReps], revisit: { ...p.revisit } };
  syncInputsFromState();
  renderAll();
}

function syncInputsFromState() {
  const s = state.sample;
  els.region.value = s.regionId;
  els.landuse.value = s.landUseId;
  els.texture.value = s.texture;
  els.spade.value = s.spadeWidthCm;
  els.spadeMode.value = s.spadeMode;
  const vMean = s.vessReps.reduce((a, b) => a + b, 0) / s.vessReps.length;
  els.vess.value = vMean.toFixed(1);
  els.ph.value = s.pH;
  els.p.value = s.pVal;
  els.k.value = s.kVal;
  els.mg.value = s.mgVal;
  const wMean = s.earthwormReps.reduce((a, b) => a + b, 0) / s.earthwormReps.length;
  els.worms.value = Math.round(wMean);
  els.som.value = s.somPct;
  els.pmn.value = s.pmn;
  els.scotLq.value = s.scotSomLq;
  els.scotMed.value = s.scotSomMed;
  els.agg.value = s.aggStabilityPct;
  els.poxc.value = s.poxcMgKg;
  els.co2.value = s.co2c;
  els.calc.checked = Boolean(s.calcareous);
  for (const btn of els.presetRow.querySelectorAll('.preset-btn')) {
    btn.classList.toggle('active', btn.dataset.preset === state.presetId);
  }
}

function readInputsToState() {
  const s = state.sample;
  s.regionId = els.region.value;
  s.landUseId = els.landuse.value;
  s.texture = els.texture.value;
  s.spadeWidthCm = Number(els.spade.value) || 20;
  s.spadeMode = els.spadeMode.value;
  const vm = Math.max(1, Math.min(5, Number(els.vess.value) || 2));
  s.vessReps = [vm, vm, vm];
  s.pH = Number(els.ph.value) || 6.5;
  s.pVal = Number(els.p.value) || 0;
  s.kVal = Number(els.k.value) || 0;
  s.mgVal = Number(els.mg.value) || 0;
  const wm = Math.max(0, Number(els.worms.value) || 0);
  s.earthwormReps = [wm, wm, wm];
  s.somPct = Number(els.som.value) || 0;
  s.pmn = Number(els.pmn.value) || 0;
  s.scotSomLq = Number(els.scotLq.value) || 4.5;
  s.scotSomMed = Number(els.scotMed.value) || 6.5;
  s.aggStabilityPct = Number(els.agg.value) || 0;
  s.poxcMgKg = Number(els.poxc.value) || 0;
  s.co2c = Number(els.co2.value) || 0;
  s.calcareous = els.calc.checked;
  state.hectares = Math.max(1, Number(els.hectares.value) || 120);
}

function renderRotationalSvg(deltas) {
  const w = 740, rowH = 34, topPad = 32, h = topPad + deltas.length * rowH + 18;
  const barX = 180, barW = 360;
  const rows = deltas.map((d, idx) => {
    const y = topPad + idx * rowH;
    const bPct = Math.min(1, Math.max(0.03, d.base / d.max));
    const nPct = Math.min(1, Math.max(0.03, d.next / d.max));
    const bW = +(bPct * barW).toFixed(1);
    const nW = +(nPct * barW).toFixed(1);
    const col = d.improved ? '#14532D' : '#713700';
    const sign = d.delta > 0 ? '+' : '';
    return `
      <text x="8" y="${y + 16}" font-size="11.5" font-weight="700" fill="#12262E">${esc(d.label)}</text>
      <rect x="${barX}" y="${y + 3}" width="${barW}" height="10" rx="3" fill="#E6EEF2" />
      <rect x="${barX}" y="${y + 3}" width="${bW}" height="10" rx="3" fill="#6F8F9D" />
      <rect x="${barX}" y="${y + 15}" width="${barW}" height="10" rx="3" fill="#E6EEF2" />
      <rect x="${barX}" y="${y + 15}" width="${nW}" height="10" rx="3" fill="${col}" />
      <text x="${barX + barW + 10}" y="${y + 13}" font-size="10.5" fill="#2C444F">Yr1: ${esc(d.base)} &#8594; Yr5: ${esc(d.next)}</text>
      <text x="${barX + barW + 10}" y="${y + 25}" font-size="10.5" font-weight="800" fill="${col}">${esc(sign + d.delta)} (${d.improved ? 'Improved' : 'Watch'})</text>
    `;
  }).join('');

  els.rotationalSvg.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Rotational Year 1 versus Year 5 soil indicator comparison chart">
      <text x="8" y="18" font-size="11" font-weight="800" fill="#122B35">INDICATOR</text>
      <rect x="${barX}" y="9" width="12" height="9" rx="2" fill="#6F8F9D" />
      <text x="${barX + 16}" y="17" font-size="10.5" font-weight="700" fill="#2C444F">Year 1 Baseline</text>
      <rect x="${barX + 118}" y="9" width="12" height="9" rx="2" fill="#14532D" />
      <text x="${barX + 134}" y="17" font-size="10.5" font-weight="700" fill="#14532D">Year 5 Revisit (Improved)</text>
      <text x="${barX + barW + 10}" y="18" font-size="11" font-weight="800" fill="#122B35">ROTATIONAL DELTA</text>
      ${rows}
    </svg>
  `;
}

function renderCiSvg() {
  const w = 560, rowH = 38, topPad = 28, h = topPad + AHDB_EVIDENCE_STUDIES.length * rowH + 14;
  const x0 = 150, trackW = 290;
  const lines = AHDB_EVIDENCE_STUDIES.map((st, idx) => {
    const ci = wilsonCI95(st.positiveOutcomes, st.nObs);
    const y = topPad + idx * rowH;
    const xLow = x0 + (ci.low / 100) * trackW;
    const xHigh = x0 + (ci.high / 100) * trackW;
    const xMid = x0 + (ci.p / 100) * trackW;
    const stroke = ci.smallSampleGap ? '#8B1A1A' : '#00527D';
    return `
      <text x="8" y="${y + 16}" font-size="11" font-weight="700" fill="#12262E">${esc(st.code)} (n=${esc(st.nObs)})</text>
      <line x1="${x0}" y1="${y + 12}" x2="${x0 + trackW}" y2="${y + 12}" stroke="#D6E4EB" stroke-width="4" stroke-linecap="round" />
      <line x1="${xLow.toFixed(1)}" y1="${y + 12}" x2="${xHigh.toFixed(1)}" y2="${y + 12}" stroke="${stroke}" stroke-width="6" stroke-linecap="round" />
      <circle cx="${xMid.toFixed(1)}" cy="${y + 12}" r="4.5" fill="#122B35" />
      <text x="${x0 + trackW + 10}" y="${y + 16}" font-size="10.5" font-weight="700" fill="${stroke}">${esc(ci.p)}% [${esc(ci.low)}–${esc(ci.high)}%]</text>
    `;
  }).join('');
  els.ciSvg.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Wilson 95 percent confidence intervals across AHDB soil studies">
      <text x="8" y="16" font-size="10.5" font-weight="800" fill="#122B35">AHDB STUDY / STRATUM</text>
      <text x="${x0}" y="16" font-size="10.5" font-weight="800" fill="#122B35">0% — EVIDENCE CONSISTENCY (95% WILSON CI) — 100%</text>
      ${lines}
    </svg>
  `;
}

function renderEconSvg(econ) {
  const active = econ.rows.filter(r => r.midHa > 0);
  const items = active.length ? active : econ.rows.slice(0, 3);
  const w = 560, rowH = 34, topPad = 26, h = topPad + items.length * rowH + 14;
  const x0 = 190, trackW = 240, maxVal = 160;
  const bars = items.map((r, idx) => {
    const y = topPad + idx * rowH;
    const xLow = x0 + (r.lowHa / maxVal) * trackW;
    const xHigh = x0 + Math.min(1, r.highHa / maxVal) * trackW;
    const xMid = x0 + Math.min(1, r.midHa / maxVal) * trackW;
    const col = r.status === 'Investigate' ? '#8B1A1A' : r.status === 'Review' ? '#713700' : '#14532D';
    return `
      <text x="8" y="${y + 15}" font-size="10.5" font-weight="700" fill="#12262E">${esc(r.key.toUpperCase())} (${esc(r.status)})</text>
      <rect x="${x0}" y="${y + 6}" width="${trackW}" height="10" rx="3" fill="#E6EEF2" />
      <rect x="${xLow.toFixed(1)}" y="${y + 6}" width="${Math.max(4, xHigh - xLow).toFixed(1)}" height="10" rx="3" fill="${col}" opacity="0.35" />
      <circle cx="${xMid.toFixed(1)}" cy="${y + 11}" r="4.5" fill="${col}" />
      <text x="${x0 + trackW + 10}" y="${y + 15}" font-size="10.5" font-weight="800" fill="${col}">£${esc(r.lowHa)}–£${esc(r.highHa)}/ha (mid £${esc(r.midHa)})</text>
    `;
  }).join('');
  els.econSvg.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Indicative on-farm economic uplift ranges per hectare per year">
      <text x="8" y="15" font-size="10.5" font-weight="800" fill="#122B35">INDICATOR PATHWAY</text>
      <text x="${x0}" y="15" font-size="10.5" font-weight="800" fill="#122B35">LOW–MID–HIGH UPLIFT (£/HA/YR)</text>
      ${bars}
    </svg>
  `;
}

function renderAll() {
  const ev = evaluateScorecard(state.sample);
  const isScot = ev.nation === 'SCOT';
  els.nationBadge.textContent = isScot ? 'Scotland (Mod. Morgan + SoilFinder)' : 'England & Wales (RB209)';
  els.lblP.textContent = isScot ? 'Extractable P (Mod. Morgan mg/L)' : 'Extractable P (Olsen mg/L)';
  els.lblK.textContent = isScot ? 'Extractable K (Mod. Morgan mg/L)' : 'Extractable K (Amm. Nitrate mg/L)';
  els.lblMg.textContent = isScot ? 'Extractable Mg (Mod. Morgan mg/L)' : 'Extractable Mg (Amm. Nitrate mg/L)';
  els.wrapScotLq.classList.toggle('hidden', !isScot);
  els.wrapScotMed.classList.toggle('hidden', !isScot);

  const econ = calculateEconomicBenefit(ev, state.hectares);
  const wcag = auditPaletteAAA();

  els.kpiStrip.innerHTML = `
    <div class="kpi-card red">
      <div class="kpi-label">Core Investigate Flags</div>
      <div class="kpi-val">${esc(ev.counts.Investigate)} / 7</div>
      <div class="kpi-sub">High-risk soil actions (${esc(ev.counts.ScopeGuard)} scope guard)</div>
    </div>
    <div class="kpi-card amber">
      <div class="kpi-label">Core Review / Monitor</div>
      <div class="kpi-val">${esc(ev.counts.Review)} Rev &bull; ${esc(ev.counts.Monitor)} Mon</div>
      <div class="kpi-sub">${esc(ev.deadZoneCount)} legacy v1.3 dead-zone(s) closed</div>
    </div>
    <div class="kpi-card green">
      <div class="kpi-label">Indicative Uplift (${esc(econ.hectares)} ha)</div>
      <div class="kpi-val">£${esc(econ.farmMid.toLocaleString('en-GB'))}/yr</div>
      <div class="kpi-sub">Range £${esc(econ.farmLow.toLocaleString('en-GB'))}–£${esc(econ.farmHigh.toLocaleString('en-GB'))}/yr (mid £${esc(econ.totalMidHa)}/ha)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">WCAG 2.1 AAA Compliance</div>
      <div class="kpi-val">${esc(wcag.passed)} / ${esc(wcag.total)} Pass</div>
      <div class="kpi-sub">All pairings &ge; 7.0:1 + shape symbols</div>
    </div>
  `;

  els.scopeAlerts.innerHTML = ev.scopeAlerts.map(a =>
    `<div class="alert-box ${a.severity === 'Review' ? 'warn' : ''}"><strong>${esc(a.code)}:</strong> ${esc(a.message)}</div>`
  ).join('');

  els.scorecardTbody.innerHTML = ev.indicators.map(ind => `
    <tr>
      <td><strong>${esc(ind.label)}</strong><br><span class="muted">${esc(ind.category)}</span></td>
      <td><strong>${esc(ind.valueDisplay)}</strong></td>
      <td>${statusBadge(ind.status, ind.deadZoneFixed)}</td>
      <td>${esc(ind.note)}</td>
    </tr>
  `).join('');

  const deltas = computeRotationalDelta(ev, state.sample.revisit);
  renderRotationalSvg(deltas);

  els.evidenceTbody.innerHTML = AHDB_EVIDENCE_STUDIES.map(st => {
    const ci = wilsonCI95(st.positiveOutcomes, st.nObs);
    return `
      <tr>
        <td><strong>${esc(st.code)}</strong> — ${esc(st.title)} (${esc(st.year)})<br><span class="muted">${esc(st.keyFinding)}</span></td>
        <td><strong>${esc(st.nObs)}</strong></td>
        <td>${esc(ci.p)}%<br><span class="muted">95% CI [${esc(ci.low)}–${esc(ci.high)}%]</span></td>
        <td>${statusBadge(ci.smallSampleGap ? 'Investigate' : st.grade === 'High' ? 'Monitor' : 'Review')}<br><span class="muted">${ci.smallSampleGap ? 'Gap: n<30' : esc(st.grade)}</span></td>
      </tr>
    `;
  }).join('');
  renderCiSvg();

  els.econHeadline.textContent = `£${econ.farmMid.toLocaleString('en-GB')} / yr (mid)`;
  renderEconSvg(econ);
  els.econTbody.innerHTML = econ.rows.map(r => `
    <tr>
      <td><strong>${esc(r.label)}</strong><br><span class="muted">${esc(r.mechanism)}</span></td>
      <td>${statusBadge(r.status)}</td>
      <td>£${esc(r.lowHa)} / <strong>£${esc(r.midHa)}</strong> / £${esc(r.highHa)}</td>
      <td><strong>£${esc(r.farmMid.toLocaleString('en-GB'))}</strong><br><span class="muted">${esc(r.evidence)}</span></td>
    </tr>
  `).join('');

  els.auditTbody.innerHTML = V13_FORENSIC_AUDIT.map(a => `
    <tr>
      <td><strong>${esc(a.id)}</strong></td>
      <td><strong>${esc(a.workbook)}</strong><br><span class="muted">${esc(a.cellRef)}</span></td>
      <td>${esc(a.issue)}</td>
      <td><code>${esc(a.triggerSample)}</code></td>
      <td>${esc(a.fix)}</td>
    </tr>
  `).join('');

  els.wcagTbody.innerHTML = wcag.results.map(r => `
    <tr>
      <td><strong>${esc(r.name)}</strong></td>
      <td><code>${esc(r.fg)}</code> on <code>${esc(r.bg)}</code></td>
      <td><strong>${esc(r.ratio)}:1</strong></td>
      <td>${statusBadge(r.pass ? 'Monitor' : 'Investigate')}</td>
    </tr>
  `).join('');

  updateCsvPreview(true);
}

function updateCsvPreview(anonymise) {
  const ev = evaluateScorecard(state.sample);
  const scrubbedNote = scrubFarmPII(els.piiInput.value);
  const csv = exportScorecardCsv(ev, state.sample, anonymise);
  els.csvPreview.textContent = `# Redacted Field Note Preview:\n${scrubbedNote}\n\n# ${anonymise ? 'Anonymised Research' : 'On-Farm'} OWASP-Safe CSV (first 5 rows):\n${csv.split('\n').slice(0, 6).join('\n')}`;
}

function switchTab(tabId) {
  state.activeTab = tabId;
  for (const btn of document.querySelectorAll('.tab-btn')) {
    const active = btn.dataset.tab === tabId;
    btn.setAttribute('aria-selected', String(active));
  }
  for (const panelId of ['scorecard', 'evidence', 'audit', 'governance']) {
    document.getElementById(`panel-${panelId}`).classList.toggle('hidden', panelId !== tabId);
  }
}

populateSelects();
loadPreset(PRESET_FIELDS[0].id);

for (const btn of document.querySelectorAll('.tab-btn')) {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
}
els.presetRow.addEventListener('click', e => {
  const btn = e.target.closest('.preset-btn');
  if (btn) loadPreset(btn.dataset.preset);
});
for (const ctrl of [els.region, els.landuse, els.texture, els.spade, els.spadeMode, els.vess, els.ph, els.p, els.k, els.mg, els.worms, els.som, els.pmn, els.scotLq, els.scotMed, els.agg, els.poxc, els.co2, els.calc, els.hectares]) {
  ctrl.addEventListener('input', () => { readInputsToState(); renderAll(); });
  ctrl.addEventListener('change', () => { readInputsToState(); renderAll(); });
}
els.piiInput.addEventListener('input', () => updateCsvPreview(true));
document.getElementById('btn-export-anon').addEventListener('click', () => updateCsvPreview(true));
document.getElementById('btn-export-farm').addEventListener('click', () => updateCsvPreview(false));
