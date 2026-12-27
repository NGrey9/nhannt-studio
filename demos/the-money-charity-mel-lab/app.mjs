import {
  VERBATIM_2025_QUARTERLY,
  VERBATIM_2025_STRANDS,
  FLAGSHIP_PROGRAMMES,
  TMC_PALETTE_TOKENS,
  computeContrastRatio,
  computeWilsonCi95,
  evaluateMelOperations,
  validateMelDatasetPath,
  validateMelBatchPayload,
  exportProgrammesToCsv,
  calculateTmcBudget
} from './engine.mjs';

const state = {
  ypTargetHours: 3000,
  communityTargetHours: 1000,
  digitalSharePct: 60,
  captureRatePct: 22,
  hitlThresholdPct: 95,
  enableHybridAutomation: true,
  progSearch: '',
  levelFilter: 'all',
  budgetTierId: 'tier2_recommended',
  supplierMode: 'outside_uk_scope'
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function fmtInt(n) { return Math.round(n).toLocaleString('en-GB'); }
function fmtGbp(n) { return `£${Math.round(n).toLocaleString('en-GB')}`; }

// Tab switching
const tabs = [...document.querySelectorAll('.tab-btn')];
const panels = [...document.querySelectorAll('.panel')];
for (const btn of tabs) {
  btn.addEventListener('click', () => {
    for (const b of tabs) b.setAttribute('aria-selected', String(b === btn));
    const target = btn.dataset.tab;
    for (const p of panels) p.classList.toggle('is-active', p.id === `panel-${target}`);
  });
}

function renderImpactSvg() {
  const svg = document.getElementById('impactSvg');
  const W = 680, H = 265;
  const padL = 44, padR = 14, padT = 20, padB = 40;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const maxVal = 5.0;

  let out = '';
  for (let i = 0; i <= 5; i++) {
    const y = padT + chartH - (i / maxVal) * chartH;
    out += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E3E8F4" stroke-width="1" />`;
    out += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#4A5368">${i}.0</text>`;
  }

  const shortLabels = {
    secondary: 'Secondary',
    primary: 'Primary',
    community: 'Community',
    workplace: 'Workplace',
    refugee: 'Refugee',
    teachers: 'Teachers (CYP)'
  };

  const step = chartW / VERBATIM_2025_STRANDS.length;
  const barW = Math.min(30, step * 0.30);

  VERBATIM_2025_STRANDS.forEach((s, idx) => {
    const cx = padL + idx * step + step / 2;
    const hBefore = (s.beforeManage / maxVal) * chartH;
    const hAfter = (s.afterManage / maxVal) * chartH;
    const yBefore = padT + chartH - hBefore;
    const yAfter = padT + chartH - hAfter;
    const gainPct = Math.round(((s.afterManage - s.beforeManage) / s.beforeManage) * 100);

    out += `<rect x="${(cx - barW - 2).toFixed(1)}" y="${yBefore.toFixed(1)}" width="${barW.toFixed(1)}" height="${hBefore.toFixed(1)}" rx="3" fill="#8E9BC4" />`;
    out += `<rect x="${(cx + 2).toFixed(1)}" y="${yAfter.toFixed(1)}" width="${barW.toFixed(1)}" height="${hAfter.toFixed(1)}" rx="3" fill="#1642D6" />`;
    out += `<text x="${(cx - barW / 2 - 2).toFixed(1)}" y="${(yBefore - 4).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#4A5368">${s.beforeManage.toFixed(2)}</text>`;
    out += `<text x="${(cx + barW / 2 + 2).toFixed(1)}" y="${(yAfter - 4).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1B2759">${s.afterManage.toFixed(2)}</text>`;
    out += `<text x="${cx.toFixed(1)}" y="${(padT + chartH + 15).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1B2759">${shortLabels[s.id]}</text>`;
    out += `<text x="${cx.toFixed(1)}" y="${(padT + chartH + 29).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0B6B5E">+${gainPct}% lift</text>`;
  });

  svg.innerHTML = out;
}

function renderQuarterlyAudit() {
  const tbody = document.getElementById('quarterlyTableBody');
  const rows = VERBATIM_2025_QUARTERLY.map((q) => {
    const ciQ3 = computeWilsonCi95(70, q.q3);
    const badge = ciQ3.lowSampleFlag
      ? `<span class="pill pill-crimson">Low Q3 n (&plusmn;${ciQ3.marginPp}pp)</span>`
      : `<span class="pill pill-teal">Robust (&plusmn;${ciQ3.marginPp}pp)</span>`;
    return `<tr>
      <td><strong>${esc(q.strand)}</strong></td>
      <td class="num">${fmtInt(q.q3)}</td>
      <td class="num"><strong>${fmtInt(q.surveys)}</strong></td>
      <td class="num">${q.samplePct}%</td>
      <td>${badge}</td>
    </tr>`;
  });
  rows.push(`<tr class="tot-row">
    <td>2025 Total (39,717 Attend.)</td>
    <td class="num">897</td>
    <td class="num">7,589</td>
    <td class="num">19.1%</td>
    <td><span class="pill pill-cobalt">Verbatim p.5</span></td>
  </tr>`);
  tbody.innerHTML = rows.join('');
}

function renderOperations() {
  const res = evaluateMelOperations(state);

  document.getElementById('lblYpHrs').textContent = `${fmtInt(state.ypTargetHours)} hrs`;
  document.getElementById('lblCommHrs').textContent = `${fmtInt(state.communityTargetHours)} hrs`;
  document.getElementById('lblDigPct').textContent = `${state.digitalSharePct}%`;
  document.getElementById('lblHitlThresh').textContent = `${state.hitlThresholdPct}%`;

  document.getElementById('kpiSurveys').textContent = fmtInt(res.totalSurveys);
  document.getElementById('kpiSplit').textContent = `${fmtInt(res.digitalSurveys)} QR (${state.digitalSharePct}%) · ${fmtInt(res.paperSurveys)} Paper (${100 - state.digitalSharePct}%)`;
  document.getElementById('kpiProcShare').textContent = `${res.manualProcessingTimeSharePct}%`;
  document.getElementById('kpiStratShare').textContent = `${res.strategicLearningTimeSharePct}% freed for reporting & learning`;
  document.getElementById('kpiHrsSaved').textContent = `${fmtInt(res.hoursSavedPerYear)} hrs`;
  document.getElementById('kpiAccuracy').textContent = `Verified Accuracy: ${res.verifiedDataAccuracyPct}%`;
  document.getElementById('kpiHitlQueue').textContent = `${fmtInt(res.paperRoutedToHitl)} cards`;

  // Tab 2 sync
  document.getElementById('qaAutoPaper').textContent = fmtInt(res.paperAutoVerified);
  document.getElementById('qaHitlPaper').textContent = `${fmtInt(res.paperRoutedToHitl)} (${res.hitlReviewSharePct}%)`;
  document.getElementById('qaAcc').textContent = `${res.verifiedDataAccuracyPct}%`;

  // Effort bars
  const bars = [
    { label: '1. Data Processing & Entry', pct: res.manualProcessingTimeSharePct, sub: `${res.hybridHoursPerYear} hrs/yr`, color: '#BA0F3A' },
    { label: '2. Reporting, Themes & Learning', pct: res.strategicLearningTimeSharePct, sub: `${res.strategicLearningTimeSharePct}% partner focus`, color: '#0B6B5E' },
    { label: '3. Verified Pipeline QA Accuracy', pct: res.verifiedDataAccuracyPct, sub: `${res.verifiedDataAccuracyPct}% (${state.hitlThresholdPct}% gate)`, color: '#1642D6' }
  ];
  document.getElementById('effortBars').innerHTML = bars.map((b) => `
    <div class="bar-row">
      <span><strong>${esc(b.label)}</strong></span>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, b.pct).toFixed(1)}%;background:${b.color};"></div></div>
      <span class="num"><strong>${esc(b.sub)}</strong></span>
    </div>
  `).join('');
}

function renderProgrammes() {
  const q = state.progSearch.trim().toLowerCase();
  const filtered = FLAGSHIP_PROGRAMMES.filter((p) => {
    const matchLevel = state.levelFilter === 'all' || p.level.includes(state.levelFilter);
    const matchText = !q || `${p.id} ${p.name} ${p.funder} ${p.tocOutcome} ${p.method}`.toLowerCase().includes(q);
    return matchLevel && matchText;
  });

  document.getElementById('progTableBody').innerHTML = filtered.map((p) => `
    <tr>
      <td><code>${esc(p.id)}</code></td>
      <td><strong>${esc(p.name)}</strong><br><span class="muted">${esc(p.funder)}</span></td>
      <td><span class="pill ${p.level.includes('Organisational') ? 'pill-violet' : 'pill-cobalt'}">${esc(p.level)}</span></td>
      <td>${esc(p.tocOutcome)}</td>
      <td>${esc(p.method)}<br><span class="pill pill-teal" style="margin-top:3px;">${esc(p.tierInclusion)}</span></td>
    </tr>
  `).join('');

  document.getElementById('csvPreview').textContent = exportProgrammesToCsv(filtered);
}

function renderWcag() {
  document.getElementById('wcagTableBody').innerHTML = TMC_PALETTE_TOKENS.map((t) => {
    const ratio = computeContrastRatio(t.fg, t.bg);
    const pass = ratio >= t.minRatio;
    return `<tr>
      <td><strong>${esc(t.token)}</strong></td>
      <td><span class="swatch" style="background:${t.fg};"></span><code>${t.fg}</code> on <span class="swatch" style="background:${t.bg};"></span><code>${t.bg}</code></td>
      <td class="num"><strong>${ratio.toFixed(2)} : 1</strong></td>
      <td><span class="pill ${pass ? 'pill-teal' : 'pill-crimson'}">${pass ? `PASS ${t.minLevel}` : 'FAIL'}</span></td>
    </tr>`;
  }).join('');
}

function renderBudget() {
  const calc = calculateTmcBudget({ tierId: state.budgetTierId, supplierMode: state.supplierMode });
  document.getElementById('kpiAnnualFee').textContent = `${fmtGbp(calc.annualFeeGbp)} / yr`;
  document.getElementById('kpiTwoYrFee').textContent = `2-Yr: ${fmtGbp(calc.twoYearFeeGbp)} (${fmtGbp(calc.headroomAnnualGbp)}/yr under cap)`;
  document.getElementById('kpiEffDays').textContent = `${calc.effectiveSeniorDaysAnnual.toFixed(1)} days`;
  document.getElementById('kpiVatDelta').textContent = state.supplierMode === 'outside_uk_scope'
    ? `+${calc.extraDaysVsUkVatAgency.toFixed(1)} extra senior days vs. 20% UK VAT agency`
    : `20% UK VAT absorbs ${fmtGbp(calc.vatPortionAnnual)}/yr inside inclusive cap`;
  document.getElementById('tierSummaryText').textContent = `${calc.summary} Year 1 allocation: ${calc.yr1Days}d (setup & methodology); Year 2: ${calc.yr2Days}d (steady-state & deeper evaluation).`;

  const rows = calc.schedule.map((w) => `<tr>
    <td><strong>${esc(w.area)}</strong></td>
    <td class="num">${w.days}d</td>
    <td class="num"><strong>${fmtGbp(w.costGbp)}</strong></td>
    <td class="num">${w.pct.toFixed(2)}%</td>
  </tr>`);
  rows.push(`<tr class="tot-row">
    <td>ANNUAL TOTAL (${esc(calc.tierName)} &bull; 2-Yr: ${fmtGbp(calc.twoYearFeeGbp)} &bull; &pound;0 Supplier UK VAT)</td>
    <td class="num">${calc.annualDays}d</td>
    <td class="num">${fmtGbp(calc.annualFeeGbp)}</td>
    <td class="num">100.00%</td>
  </tr>`);
  rows.push(`<tr>
    <td><strong>Embedded MEL Workbench (Demo #47 Architecture, MIT Open Source)</strong></td>
    <td class="num">Included</td>
    <td class="num"><strong>&pound;0</strong></td>
    <td class="num">Gift</td>
  </tr>`);
  document.getElementById('budgetTableBody').innerHTML = rows.join('');
}

// Event bindings
document.getElementById('rngYpHrs').addEventListener('input', (e) => { state.ypTargetHours = Number(e.target.value); renderOperations(); });
document.getElementById('rngCommHrs').addEventListener('input', (e) => { state.communityTargetHours = Number(e.target.value); renderOperations(); });
document.getElementById('rngDigPct').addEventListener('input', (e) => { state.digitalSharePct = Number(e.target.value); renderOperations(); });
document.getElementById('selHitlMode').addEventListener('change', (e) => { state.enableHybridAutomation = e.target.value === 'hybrid'; renderOperations(); });
document.getElementById('rngHitlThresh').addEventListener('input', (e) => { state.hitlThresholdPct = Number(e.target.value); renderOperations(); });

document.getElementById('btnStrategy2028').addEventListener('click', () => {
  state.ypTargetHours = 3000;
  state.communityTargetHours = 1000;
  state.digitalSharePct = 60;
  state.enableHybridAutomation = true;
  document.getElementById('rngYpHrs').value = '3000';
  document.getElementById('rngCommHrs').value = '1000';
  document.getElementById('rngDigPct').value = '60';
  document.getElementById('selHitlMode').value = 'hybrid';
  renderOperations();
});

document.getElementById('btnLegacyToggle').addEventListener('click', () => {
  state.enableHybridAutomation = !state.enableHybridAutomation;
  document.getElementById('selHitlMode').value = state.enableHybridAutomation ? 'hybrid' : 'legacy';
  renderOperations();
});

document.getElementById('inpProgSearch').addEventListener('input', (e) => { state.progSearch = e.target.value; renderProgrammes(); });
document.getElementById('selLevelFilter').addEventListener('change', (e) => { state.levelFilter = e.target.value; renderProgrammes(); });
document.getElementById('btnExportCsv').addEventListener('click', () => {
  const csv = document.getElementById('csvPreview').textContent;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'the_money_charity_mel_programmes.csv';
  a.click();
});

const SAMPLE_MEL_JSON = {
  schema_version: 'tmc-mel-v1',
  data_residency: 'UK_LONDON',
  sessions: [
    { session_id: 'TMC-2027-Q1-041', strand_id: 'secondary', attendees: 32, surveys_returned: 28, mean_before: 3.10, mean_after: 3.84 },
    { session_id: 'TMC-2027-Q1-042', strand_id: 'workplace', attendees: 24, surveys_returned: 19, mean_before: 3.29, mean_after: 3.91 }
  ]
};
document.getElementById('txtMelJson').value = JSON.stringify(SAMPLE_MEL_JSON, null, 2);

function runJsonCheck() {
  const el = document.getElementById('jsonResult');
  try {
    const parsed = JSON.parse(document.getElementById('txtMelJson').value);
    const r = validateMelBatchPayload(parsed);
    el.className = `result-banner ${r.valid ? 'res-pass' : 'res-fail'}`;
    el.textContent = r.valid ? 'PASS — Zero participant/pupil PII detected; UK_LONDON residency & CRM attendance parity verified.' : `BLOCKED — ${r.errors.join(' | ')}`;
  } catch (err) {
    el.className = 'result-banner res-fail';
    el.textContent = `INVALID JSON — ${err.message}`;
  }
}
document.getElementById('btnValJson').addEventListener('click', runJsonCheck);
document.getElementById('btnTestPii').addEventListener('click', () => {
  const bad = structuredClone(SAMPLE_MEL_JSON);
  bad.sessions[0].nested_meta = { school_form: { pupil_name: 'Redacted Test', email: 'student@school.uk' } };
  document.getElementById('txtMelJson').value = JSON.stringify(bad, null, 2);
  runJsonCheck();
});

function runPathCheck() {
  const r = validateMelDatasetPath(document.getElementById('inpMelPath').value);
  const el = document.getElementById('pathResult');
  el.className = `result-banner ${r.allowed ? 'res-pass' : 'res-fail'}`;
  el.textContent = `${r.code}: ${r.allowed ? r.normalized : r.reason}`;
}
document.getElementById('btnValPath').addEventListener('click', runPathCheck);
document.getElementById('btnTestDouble').addEventListener('click', () => {
  document.getElementById('inpMelPath').value = 'tmc_uk_vault/surveys/%252e%252e/pupil_names.csv';
  runPathCheck();
});

document.getElementById('selBudgetTier').addEventListener('change', (e) => { state.budgetTierId = e.target.value; renderBudget(); });
document.getElementById('selVatCompare').addEventListener('change', (e) => { state.supplierMode = e.target.value; renderBudget(); });

// Initial render
renderImpactSvg();
renderQuarterlyAudit();
renderOperations();
renderProgrammes();
renderWcag();
renderBudget();
