import {
  REGIONS,
  SUBGROUPS,
  ECONOMIC_SCENARIOS,
  POLICY_LEVERS,
  MSA_NOWCAST_PILOTS,
  YFF_PALETTE_TOKENS,
  OPTIONAL_SCENARIO_UI,
  simulateNeetProjection,
  solveTargetNeetRate,
  validateLeoArtifactPath,
  validateSimPathsOrLeoPayload,
  exportLeversToCsv,
  calculateYffPricing,
  computeContrastRatio
} from './engine.mjs';

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const state = {
  regionId: 'england',
  subgroupId: 'all_16_24',
  scenarioId: 'central',
  vacancyShiftPct: 0,
  activeLevers: POLICY_LEVERS.filter((l) => l.defaultActive).map((l) => l.id),
  includeOptionalUi: false,
  vatStatus: 'zero_export'
};

// --- Tabs ---
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
    });
    document.querySelectorAll('.panel').forEach((p) => {
      p.classList.toggle('is-active', p.id === `panel-${target}`);
    });
  });
});

// --- Populate Selects & Lever Checklist ---
function initControls() {
  const regSel = $('selRegion');
  Object.values(REGIONS).forEach((r) => {
    const opt = document.createElement('option');
    opt.value = r.id;
    opt.textContent = r.name;
    regSel.appendChild(opt);
  });

  const subSel = $('selSubgroup');
  Object.values(SUBGROUPS).forEach((s) => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.label;
    subSel.appendChild(opt);
  });

  const scenSel = $('selScenario');
  Object.values(ECONOMIC_SCENARIOS).forEach((sc) => {
    const opt = document.createElement('option');
    opt.value = sc.id;
    opt.textContent = sc.name;
    scenSel.appendChild(opt);
  });

  const list = $('leverChecklist');
  list.innerHTML = POLICY_LEVERS.map((l) => `
    <label class="lever-toggle">
      <input type="checkbox" data-lever="${esc(l.id)}" ${state.activeLevers.includes(l.id) ? 'checked' : ''} />
      <span>
        <span class="lever-title">${esc(l.name)}</span>
        <span class="lever-meta">${esc(l.evidenceStrength)} &bull; Reach ${Math.round(l.defaultReach * 100)}%</span>
      </span>
    </label>
  `).join('');

  regSel.addEventListener('change', (e) => { state.regionId = e.target.value; renderSimulation(); });
  subSel.addEventListener('change', (e) => { state.subgroupId = e.target.value; renderSimulation(); });
  scenSel.addEventListener('change', (e) => { state.scenarioId = e.target.value; renderSimulation(); });
  $('rngVacancy').addEventListener('input', (e) => {
    state.vacancyShiftPct = Number(e.target.value);
    $('lblVacancy').textContent = `${state.vacancyShiftPct > 0 ? '+' : ''}${state.vacancyShiftPct}%`;
    renderSimulation();
  });

  list.addEventListener('change', () => {
    state.activeLevers = [...list.querySelectorAll('input[type="checkbox"]:checked')].map((el) => el.dataset.lever);
    renderSimulation();
  });

  $('btnPresetMilburn').addEventListener('click', () => {
    state.activeLevers = POLICY_LEVERS.filter((l) => l.priorityMilburn).map((l) => l.id);
    syncCheckboxes();
    renderSimulation();
  });

  $('btnResetLevers').addEventListener('click', () => {
    state.activeLevers = [];
    syncCheckboxes();
    renderSimulation();
  });

  $('btnGoalSeek').addEventListener('click', runGoalSeek);
}

function syncCheckboxes() {
  document.querySelectorAll('#leverChecklist input[type="checkbox"]').forEach((cb) => {
    cb.checked = state.activeLevers.includes(cb.dataset.lever);
  });
}

function renderSvgChart(baseSeries, polSeries) {
  const svg = $('projectionSvg');
  const W = 680;
  const H = 285;
  const padL = 50;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const allVals = [
    ...baseSeries.map((d) => d.neetRatePct),
    ...polSeries.map((d) => d.ciLowPct),
    ...polSeries.map((d) => d.ciHighPct)
  ];
  const minY = Math.max(0, Math.floor(Math.min(...allVals) - 1.5));
  const maxY = Math.ceil(Math.max(...allVals) + 1.5);
  const spanY = Math.max(4, maxY - minY);

  const xOf = (i) => padL + (i / (polSeries.length - 1)) * plotW;
  const yOf = (v) => padT + plotH - ((v - minY) / spanY) * plotH;

  let grid = '';
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const val = minY + (spanY * i) / steps;
    const y = yOf(val);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E6DCE2" stroke-dasharray="3,3" />`;
    grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#4E4352" font-size="11" font-family="sans-serif">${val.toFixed(1)}%</text>`;
  }

  let xLabels = '';
  polSeries.forEach((d, i) => {
    const x = xOf(i);
    if (i % 2 === 0 || i === polSeries.length - 1) {
      xLabels += `<text x="${x.toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#4E4352" font-size="11" font-family="sans-serif">${d.year}</text>`;
    }
  });

  const ciUpper = polSeries.map((d, i) => `${xOf(i).toFixed(1)},${yOf(d.ciHighPct).toFixed(1)}`).join(' ');
  const ciLower = [...polSeries].reverse().map((d, ri) => {
    const idx = polSeries.length - 1 - ri;
    return `${xOf(idx).toFixed(1)},${yOf(d.ciLowPct).toFixed(1)}`;
  }).join(' ');

  const basePath = baseSeries.map((d, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yOf(d.neetRatePct).toFixed(1)}`).join(' ');
  const polPath = polSeries.map((d, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yOf(d.neetRatePct).toFixed(1)}`).join(' ');

  const endB = baseSeries[baseSeries.length - 1];
  const endP = polSeries[polSeries.length - 1];

  svg.innerHTML = `
    <rect x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF" />
    ${grid}
    ${xLabels}
    <polygon points="${ciUpper} ${ciLower}" fill="rgba(2,105,122,0.18)" />
    <path d="${basePath}" fill="none" stroke="#5B1237" stroke-width="2.6" stroke-dasharray="6,4" />
    <path d="${polPath}" fill="none" stroke="#02697A" stroke-width="3" />
    ${polSeries.map((d, i) => `<circle cx="${xOf(i).toFixed(1)}" cy="${yOf(d.neetRatePct).toFixed(1)}" r="3.4" fill="#02697A" stroke="#FFFFFF" stroke-width="1.2" />`).join('')}
    <text x="${(xOf(polSeries.length - 1) - 6).toFixed(1)}" y="${(yOf(endB.neetRatePct) - 8).toFixed(1)}" text-anchor="end" fill="#5B1237" font-size="11.5" font-weight="700">Baseline ${endB.neetRatePct.toFixed(2)}%</text>
    <text x="${(xOf(polSeries.length - 1) - 6).toFixed(1)}" y="${(yOf(endP.neetRatePct) + 16).toFixed(1)}" text-anchor="end" fill="#02697A" font-size="11.5" font-weight="700">Policy ${endP.neetRatePct.toFixed(2)}%</text>
  `;
}

function renderSimulation() {
  const res = simulateNeetProjection({
    regionId: state.regionId,
    subgroupId: state.subgroupId,
    scenarioId: state.scenarioId,
    horizonYears: 9,
    vacancyShiftPct: state.vacancyShiftPct,
    activeLevers: state.activeLevers
  });

  const s = res.summary;
  const endP = res.policySeries[res.policySeries.length - 1];
  const dec = s.decomposition;

  $('kpiBaseRate').textContent = `${s.baselineEndRatePct.toFixed(2)}%`;
  $('kpiBaseCount').textContent = `${s.baselineEndCount.toLocaleString('en-GB')} young people`;
  $('kpiPolRate').textContent = `${s.policyEndRatePct.toFixed(2)}%`;
  $('kpiPolCi').textContent = `90% CI: ${s.ciLowPct.toFixed(2)}% – ${s.ciHighPct.toFixed(2)}%`;

  const netHeads = s.policyEndCount - s.baselineEndCount;
  const netPp = Math.round((s.policyEndRatePct - s.baselineEndRatePct) * 100) / 100;
  $('kpiNetDiff').textContent = `${netPp > 0 ? '+' : ''}${netPp.toFixed(2)} pp`;
  $('kpiDoubleCount').textContent = `${netHeads > 0 ? '+' : ''}${netHeads.toLocaleString('en-GB')} NEETs (${dec.doubleCountPreventedHeads.toLocaleString('en-GB')} overlap adj.)`;

  $('kpiExits').textContent = `${endP.sustainedExitCount.toLocaleString('en-GB')}/yr`;
  $('kpiReturnRisk').textContent = `Return ${endP.returnRiskPct}% • Cum. ${s.cumSpellYears.toFixed(2)} NEET-yrs`;

  renderSvgChart(res.baselineSeries, res.policySeries);

  const maxAbs = Math.max(1000, Math.abs(dec.popAndBaselineDriftHeads), Math.abs(dec.economyHeads), Math.abs(dec.policyHeads), Math.abs(dec.totalHeadDelta));
  const bars = [
    { label: 'Population & Drift', val: dec.popAndBaselineDriftHeads, color: '#8A5B00' },
    { label: 'Economy & Vacancies', val: dec.economyHeads, color: '#B23E12' },
    { label: 'Policy Package (Net)', val: dec.policyHeads, color: '#02697A' },
    { label: 'Total 2027→2036 Net', val: dec.totalHeadDelta, color: '#5B1237' }
  ];

  $('decompContainer').innerHTML = bars.map((b) => {
    const pct = Math.max(4, Math.min(100, Math.round((Math.abs(b.val) / maxAbs) * 100)));
    const sign = b.val > 0 ? '+' : '';
    return `
      <div class="decomp-bar-row">
        <strong>${esc(b.label)}</strong>
        <div class="decomp-track"><div class="decomp-fill" style="width:${pct}%;background:${b.color};"></div></div>
        <span class="num"><strong>${sign}${b.val.toLocaleString('en-GB')}</strong></span>
      </div>
    `;
  }).join('');

  $('uncertaintyBreakdown').innerHTML =
    `<strong>4-Source Uncertainty (ITT p.10):</strong> Sampling &plusmn;${endP.uncertainty.samplingPp}pp &bull; Policy Effect Size &plusmn;${endP.uncertainty.policyPp}pp &bull; Economic Scenario &plusmn;${endP.uncertainty.scenarioPp}pp &bull; Combined 90% Half-Width &plusmn;${endP.uncertainty.totalHalfPp}pp (non-quantifiable GE/behavioural limits logged separately).`;

  runGoalSeek();
}

function runGoalSeek() {
  const target = Number($('inpGoalRate').value);
  const res = solveTargetNeetRate({
    targetRatePct: target,
    regionId: state.regionId,
    subgroupId: state.subgroupId,
    scenarioId: state.scenarioId,
    horizonYears: 9,
    vacancyShiftPct: state.vacancyShiftPct,
    activeLevers: state.activeLevers
  });
  const el = $('goalSeekResult');
  el.textContent = res.message;
  el.className = `goal-output ${res.achievable ? 'goal-pass' : 'goal-warn'}`;
}

// --- Tab 2: Evidence Library & SimPaths ---
function renderLeverTable() {
  const q = ($('inpLeverSearch').value || '').trim().toLowerCase();
  const str = $('selStrength').value;
  const prio = $('selPriority').value;

  const filtered = POLICY_LEVERS.filter((l) => {
    if (str !== 'all' && l.evidenceStrength !== str) return false;
    if (prio === 'priority' && !l.priorityMilburn) return false;
    if (prio === 'secondary' && l.priorityMilburn) return false;
    if (q) {
      const hay = `${l.id} ${l.name} ${l.whatItChanges} ${l.examples} ${l.evidenceSource} ${l.evidenceStrength}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const pillClass = (s) =>
    s === 'UK Experimental' ? 'pill-pass' :
    s === 'cNMA Toolkit' || s === 'Quasi-Experimental' ? 'pill-teal' :
    s === 'SimPaths External Hook' ? 'pill-berry' : 'pill-warn';

  $('leverTableBody').innerHTML = filtered.map((l) => `
    <tr>
      <td><strong>${esc(l.id)}</strong>${l.priorityMilburn ? '<br><span class="pill pill-berry">Milburn</span>' : ''}</td>
      <td><strong>${esc(l.name)}</strong><br><span class="muted">${esc(l.examples)}</span></td>
      <td>${esc(l.whatItChanges)}</td>
      <td>${esc(l.evidenceSource)}</td>
      <td><span class="pill ${pillClass(l.evidenceStrength)}">${esc(l.evidenceStrength)}</span></td>
      <td class="num"><strong>${l.effectSizeCentral > 0 ? '+' : ''}${(l.effectSizeCentral * 100).toFixed(1)}%</strong><br><span class="muted">&plusmn;${(l.effectSizeCiHalf * 100).toFixed(1)}%</span></td>
    </tr>
  `).join('') || '<tr><td colspan="6">No levers match current filters.</td></tr>';

  $('csvPreview').textContent = exportLeversToCsv(filtered).split('\r\n').slice(0, 6).join('\n');
}

function initLeverTab() {
  ['inpLeverSearch', 'selStrength', 'selPriority'].forEach((id) => {
    $(id).addEventListener('input', renderLeverTable);
    $(id).addEventListener('change', renderLeverTable);
  });

  const sampleSimPaths = {
    schema_version: 'yff-simpaths-v1',
    source: 'University of Essex SimPaths / UKMOD',
    min_cell_count: 25,
    transition_deltas: [
      { subgroup: 'uc_claimants', lever: 'L10', delta_pp: -1.4, se_pp: 0.35 },
      { subgroup: 'age_18_20', lever: 'L10', delta_pp: -0.9, se_pp: 0.28 }
    ]
  };
  $('txtSimPaths').value = JSON.stringify(sampleSimPaths, null, 2);

  function checkSimPaths() {
    const out = $('simPathsResult');
    try {
      const parsed = JSON.parse($('txtSimPaths').value);
      const res = validateSimPathsOrLeoPayload(parsed);
      if (res.valid) {
        out.className = 'goal-output goal-pass';
        out.textContent = `PASS — Valid SimPaths exchange contract (${parsed.transition_deltas.length} subgroup delta rows, min_cell_count=${parsed.min_cell_count}, 0 PII fields).`;
      } else {
        out.className = 'goal-output goal-fail';
        out.textContent = `BLOCKED — ${res.errors.join(' | ')}`;
      }
    } catch (err) {
      out.className = 'goal-output goal-fail';
      out.textContent = `JSON Parse Error: ${err.message}`;
    }
  }

  $('btnValidateSimPaths').addEventListener('click', checkSimPaths);
  $('btnTestPiiBreach').addEventListener('click', () => {
    $('txtSimPaths').value = JSON.stringify({
      schema_version: 'yff-simpaths-v1',
      nino: 'QQ123456C',
      min_cell_count: 4,
      transition_deltas: [{ subgroup: 'uc_claimants', delta_pp: -1.2, se_pp: 0.3 }]
    }, null, 2);
    checkSimPaths();
  });

  $('btnExportCsv').addEventListener('click', () => {
    const csv = exportLeversToCsv(POLICY_LEVERS);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'yff_10_policy_levers_owasp_safe.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  renderLeverTable();
}

// --- Tab 3: MSA Nowcast & LEO Path Guard ---
function initGeographyTab() {
  $('msaTableBody').innerHTML = MSA_NOWCAST_PILOTS.map((m) => `
    <tr>
      <td><code>${esc(m.code)}</code></td>
      <td><strong>${esc(m.authority)}</strong><br><span class="muted">${esc(m.type)}</span></td>
      <td class="num">${m.leoLagged2024.toFixed(1)}%</td>
      <td class="num"><strong>${m.nowcast2026.toFixed(1)}%</strong></td>
      <td class="num">${m.ciLow.toFixed(1)}% – ${m.ciHigh.toFixed(1)}%</td>
      <td class="num">${m.inflowShare}% / ${m.durationShare}%</td>
      <td class="num">${m.dfeNotKnownPct.toFixed(1)}%</td>
      <td><span class="pill ${m.reliability.startsWith('PASS') ? 'pill-pass' : 'pill-warn'}">${esc(m.reliability)}</span></td>
    </tr>
  `).join('');

  function checkPath() {
    const res = validateLeoArtifactPath($('inpLeoPath').value);
    const out = $('leoPathResult');
    out.className = `goal-output ${res.allowed ? 'goal-pass' : 'goal-fail'}`;
    out.textContent = `${res.code}: ${res.reason}${res.normalized ? ` (${res.normalized})` : ''}`;
  }
  $('btnCheckLeoPath').addEventListener('click', checkPath);
  $('btnTestDoubleEnc').addEventListener('click', () => {
    $('inpLeoPath').value = 'leo_exports/stage2/%252e%252e/secrets.csv';
    checkPath();
  });
}

// --- Tab 4: WCAG Palette Table ---
function initQaTab() {
  $('wcagTableBody').innerHTML = YFF_PALETTE_TOKENS.map((t) => {
    const ratio = computeContrastRatio(t.fg, t.bg);
    const pass = ratio >= t.minRatio;
    return `
      <tr>
        <td><strong>${esc(t.token)}</strong></td>
        <td><span class="swatch" style="background:${t.fg};"></span><code>${t.fg}</code> on <span class="swatch" style="background:${t.bg};"></span><code>${t.bg}</code></td>
        <td class="num"><strong>${ratio.toFixed(2)}:1</strong></td>
        <td><span class="pill ${pass ? 'pill-pass' : 'pill-fail'}">${pass ? `PASS ${t.minLevel}` : 'FAIL'}</span></td>
      </tr>
    `;
  }).join('');
}

// --- Tab 5: Costing ---
function renderCosting() {
  const calc = calculateYffPricing({
    includeOptionalUi: state.includeOptionalUi,
    vatStatus: state.vatStatus
  });

  $('costTotalDisplay').textContent = `£${calc.totalInclVat.toLocaleString('en-GB')}`;
  const diffCap = calc.ittCapGbp - calc.totalExclVat;
  $('costHeadroomDisplay').textContent = `£${diffCap.toLocaleString('en-GB')} below £241k ITT cap (${calc.vatRate === 0 ? '0% UK VAT' : '20% VAT comp.'})`;

  const rows = calc.schedule.map((r) => `
    <tr>
      <td><strong>${esc(r.gate)}</strong></td>
      <td>${esc(r.window)}</td>
      <td class="num">${r.days}d</td>
      <td class="num">&pound;${r.amountGbp.toLocaleString('en-GB')}</td>
      <td class="num">${r.pctOfCore.toFixed(2)}%</td>
    </tr>
  `);

  rows.push(`
    <tr class="tot-row">
      <td>Core Contract Subtotal (Incl. Separate &pound;12,000 SARIMAX Line)</td>
      <td>Feb 2027 – Mar 2028</td>
      <td class="num">${calc.coreDays}d</td>
      <td class="num">&pound;${calc.coreTotalGbp.toLocaleString('en-GB')}</td>
      <td class="num">100.00%</td>
    </tr>
  `);

  if (calc.optionalUiIncluded) {
    rows.push(`
      <tr>
        <td><strong>${esc(OPTIONAL_SCENARIO_UI.name)}</strong></td>
        <td>Optional Add-On</td>
        <td class="num">${calc.optionalUiDays}d</td>
        <td class="num">&pound;${calc.optionalUiGbp.toLocaleString('en-GB')}</td>
        <td class="num">Separate</td>
      </tr>
    `);
  }

  rows.push(`
    <tr class="tot-row">
      <td>Total Payable (${calc.vatRate === 0 ? 'Excl. & Incl. VAT at 0% Cross-Border Export' : `Excl. £${calc.totalExclVat.toLocaleString('en-GB')} + 20% VAT £${calc.vatAmount.toLocaleString('en-GB')}`})</td>
      <td>&pound;0 Upfront</td>
      <td class="num">${calc.totalDays}d</td>
      <td class="num">&pound;${calc.totalInclVat.toLocaleString('en-GB')}</td>
      <td class="num">${calc.vatRate === 0 ? '0% VAT' : '+20% VAT'}</td>
    </tr>
  `);

  $('costTableBody').innerHTML = rows.join('');
}

function initCostTab() {
  $('chkOptUi').addEventListener('change', (e) => { state.includeOptionalUi = e.target.checked; renderCosting(); });
  $('selVat').addEventListener('change', (e) => { state.vatStatus = e.target.value; renderCosting(); });
  renderCosting();
}

initControls();
initLeverTab();
initGeographyTab();
initQaTab();
initCostTab();
renderSimulation();
