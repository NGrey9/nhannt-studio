import {
  READY_MODULES,
  MEKONG_COUNTRIES,
  EMPLOYER_SIZES,
  COMPETENCY_TASKS,
  READY_PALETTE_TOKENS,
  computeContrastRatio,
  computeSampleMarginPct,
  evaluateLmnaPriorities,
  validateLmnaDatasetPath,
  validateLmnaD5Payload,
  exportTasksToCsv,
  calculateMkcfBudget
} from './engine.mjs';

const state = {
  countryId: 'all_mekong',
  employerSize: 'all',
  gapWeightPct: 45,
  taskSearch: '',
  levelFilter: 'all',
  dayRateUsd: 450
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function fmtUsd(n) { return `$${Math.round(n).toLocaleString('en-US')}`; }

// Populate selects
const selCountry = document.getElementById('selCountry');
for (const c of Object.values(MEKONG_COUNTRIES)) {
  const opt = document.createElement('option');
  opt.value = c.id;
  opt.textContent = c.name;
  selCountry.appendChild(opt);
}
const selEmpSize = document.getElementById('selEmpSize');
for (const s of Object.values(EMPLOYER_SIZES)) {
  const opt = document.createElement('option');
  opt.value = s.id;
  opt.textContent = s.label;
  selEmpSize.appendChild(opt);
}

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

function renderGaps() {
  const res = evaluateLmnaPriorities(state);
  document.getElementById('lblGapWeight').textContent = `${state.gapWeightPct}%`;

  document.getElementById('kpiTopMod').textContent = `${res.topPriority.code}: ${res.topPriority.shortName}`;
  document.getElementById('kpiTopScore').textContent = `Priority Index: ${res.topPriority.priorityScore.toFixed(1)} / 100 (Gap Δ ${res.topPriority.gap.toFixed(2)})`;
  document.getElementById('kpiAvgImp').textContent = `${res.avgImportance.toFixed(2)} / 5.0`;
  document.getElementById('kpiAvgPrep').textContent = `${res.avgPreparedness.toFixed(2)} / 5.0`;
  document.getElementById('kpiAvgGap').textContent = `Mean Perceived Gap: Δ ${res.avgGap.toFixed(2)} pts`;
  document.getElementById('kpiSample').textContent = `${res.country.surveyTarget} + ${res.country.kiiTarget} KIIs`;
  document.getElementById('kpiSampleNote').textContent = res.country.tier;

  // Grouped SVG Bar Chart
  const svg = document.getElementById('lmnaSvg');
  const W = 680, H = 265;
  const padL = 44, padR = 14, padT = 20, padB = 40;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const maxVal = 5.0;

  let out = '';
  for (let i = 0; i <= 5; i++) {
    const y = padT + chartH - (i / maxVal) * chartH;
    out += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#DFEAEE" stroke-width="1" />`;
    out += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#465866">${i}.0</text>`;
  }

  const step = chartW / res.modules.length;
  const barW = Math.min(34, step * 0.28);

  res.modules.forEach((m, idx) => {
    const cx = padL + idx * step + step / 2;
    const hImp = (m.importance / maxVal) * chartH;
    const hPrep = (m.preparedness / maxVal) * chartH;
    const yImp = padT + chartH - hImp;
    const yPrep = padT + chartH - hPrep;

    out += `<rect x="${(cx - barW - 2).toFixed(1)}" y="${yImp.toFixed(1)}" width="${barW.toFixed(1)}" height="${hImp.toFixed(1)}" rx="3" fill="#0F354C" />`;
    out += `<rect x="${(cx + 2).toFixed(1)}" y="${yPrep.toFixed(1)}" width="${barW.toFixed(1)}" height="${hPrep.toFixed(1)}" rx="3" fill="#00687A" />`;
    out += `<text x="${(cx - barW / 2 - 2).toFixed(1)}" y="${(yImp - 4).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0F354C">${m.importance.toFixed(2)}</text>`;
    out += `<text x="${(cx + barW / 2 + 2).toFixed(1)}" y="${(yPrep - 4).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#00687A">${m.preparedness.toFixed(2)}</text>`;
    out += `<text x="${cx.toFixed(1)}" y="${(padT + chartH + 15).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0F354C">${m.code}: ${m.shortName}</text>`;
    out += `<text x="${cx.toFixed(1)}" y="${(padT + chartH + 29).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#9A4D00">Gap Δ ${m.gap.toFixed(2)}</text>`;
  });
  svg.innerHTML = out;

  // Priority bars
  const colors = ['#0F354C', '#00687A', '#2F6E1A', '#9A4D00', '#1B4965'];
  document.getElementById('priorityBars').innerHTML = res.ranked.map((m, idx) => `
    <div class="bar-row">
      <span><strong>#${idx + 1} ${esc(m.code)}: ${esc(m.shortName)}</strong></span>
      <div class="bar-track"><div class="bar-fill" style="width:${m.priorityScore.toFixed(1)}%;background:${colors[idx]};"></div></div>
      <span class="num"><strong>${m.priorityScore.toFixed(1)} / 100</strong></span>
    </div>
  `).join('');

  // Q2 Classification table
  document.getElementById('classTableBody').innerHTML = READY_MODULES.map((m) => `
    <tr>
      <td><strong>${esc(m.code)}</strong><br><span class="muted">${esc(m.shortName)}</span></td>
      <td>${esc(m.entryTasks)}</td>
      <td class="muted">${esc(m.specialistOutOfScope)}</td>
    </tr>
  `).join('');
}

function renderCountries() {
  const list = Object.values(MEKONG_COUNTRIES).filter((c) => c.id !== 'all_mekong');
  const rows = list.map((c) => {
    const moe = computeSampleMarginPct(c.surveyTarget);
    const pill = moe.directionalOnly
      ? `<span class="pill pill-ochre">Directional (&plusmn;${moe.marginPp}pp)</span>`
      : `<span class="pill pill-green">Deep-Dive (&plusmn;${moe.marginPp}pp)</span>`;
    return `<tr>
      <td><strong>${esc(c.name.split(' (')[0])}</strong><br><span class="muted">${esc(c.languages)}</span></td>
      <td><span class="pill ${c.id === 'viet_nam' ? 'pill-green' : c.surveyTarget >= 30 ? 'pill-teal' : 'pill-ochre'}">${esc(c.tier)}</span></td>
      <td class="num"><strong>${c.surveyTarget}</strong></td>
      <td class="num">${c.kiiTarget}</td>
      <td class="num">${pill}</td>
      <td>${esc(c.accessStatus)}<br><span class="muted">${esc(c.representativenessNote)}</span></td>
    </tr>`;
  });
  const totS = list.reduce((a, c) => a + c.surveyTarget, 0);
  const totK = list.reduce((a, c) => a + c.kiiTarget, 0);
  const totMoe = computeSampleMarginPct(totS);
  rows.push(`<tr class="tot-row">
    <td colspan="2">REGIONAL POOLED TOTAL (5 Mekong Countries &bull; Purposive Multi-Tier Design)</td>
    <td class="num">${totS}</td>
    <td class="num">${totK}</td>
    <td class="num">&plusmn;${totMoe.marginPp}pp</td>
    <td>Regional cross-country triangulation; no national representativeness claimed without probability frame.</td>
  </tr>`);
  document.getElementById('countryTableBody').innerHTML = rows.join('');
}

function renderTasks() {
  const q = state.taskSearch.trim().toLowerCase();
  const filtered = COMPETENCY_TASKS.filter((t) => {
    const matchLevel = state.levelFilter === 'all' || t.level.includes(state.levelFilter);
    const matchText = !q || `${t.id} ${t.moduleId} ${t.level} ${t.task} ${t.transferability}`.toLowerCase().includes(q);
    return matchLevel && matchText;
  });

  document.getElementById('taskTableBody').innerHTML = filtered.map((t) => {
    const pillCls = t.level.includes('Entry') ? 'pill-green' : t.level.includes('Workplace') ? 'pill-teal' : 'pill-ochre';
    return `<tr>
      <td><code>${esc(t.id)}</code></td>
      <td><strong>${esc(t.moduleId)}</strong></td>
      <td><span class="pill ${pillCls}">${esc(t.level)}</span></td>
      <td>${esc(t.task)}</td>
      <td class="muted">${esc(t.transferability)}</td>
    </tr>`;
  }).join('');

  document.getElementById('csvPreview').textContent = exportTasksToCsv(filtered);
}

function renderWcag() {
  document.getElementById('wcagTableBody').innerHTML = READY_PALETTE_TOKENS.map((t) => {
    const ratio = computeContrastRatio(t.fg, t.bg);
    const pass = ratio >= t.minRatio;
    return `<tr>
      <td><strong>${esc(t.token)}</strong></td>
      <td><span class="swatch" style="background:${t.fg};"></span><code>${t.fg}</code> on <span class="swatch" style="background:${t.bg};"></span><code>${t.bg}</code></td>
      <td class="num"><strong>${ratio.toFixed(2)} : 1</strong></td>
      <td><span class="pill ${pass ? 'pill-green' : 'pill-fail'}">${pass ? `PASS ${t.minLevel}` : 'FAIL'}</span></td>
    </tr>`;
  }).join('');
}

function renderBudget() {
  const calc = calculateMkcfBudget({ dayRateUsd: state.dayRateUsd });
  document.getElementById('lblDayRate').textContent = `${fmtUsd(calc.dayRateUsd)} / day`;
  document.getElementById('kpiTotalUsd').textContent = fmtUsd(calc.totalQuotedUsd);
  document.getElementById('kpiHeadroomUsd').textContent = `${fmtUsd(calc.totalHeadroomUsd)} (${calc.headroomPct}%) under $40k cap`;
  document.getElementById('kpiY1Usd').textContent = fmtUsd(calc.schedule[0].quotedUsd);

  const rows = calc.schedule.map((p) => `<tr>
    <td><strong>${esc(p.code)}</strong></td>
    <td>${esc(p.title)}</td>
    <td class="num">${p.quotedDays}d</td>
    <td class="num">${fmtUsd(p.maxUsd)}</td>
    <td class="num"><strong>${fmtUsd(p.quotedUsd)}</strong></td>
    <td class="num"><span class="pill pill-green">${fmtUsd(p.headroomUsd)} under</span></td>
  </tr>`);
  rows.push(`<tr class="tot-row">
    <td colspan="2">3-YEAR POTENTIAL TOTAL (MKCF Timesheet Compliant &bull; $0 Travel Overhead)</td>
    <td class="num">${calc.totalDays}d</td>
    <td class="num">${fmtUsd(calc.totalMaxUsd)}</td>
    <td class="num">${fmtUsd(calc.totalQuotedUsd)}</td>
    <td class="num">${fmtUsd(calc.totalHeadroomUsd)} (${calc.headroomPct}%)</td>
  </tr>`);
  rows.push(`<tr>
    <td><strong>Gift</strong></td>
    <td>Open-Source READY LMNA Baseline Explorer (Demo #48 Architecture, MIT Licence)</td>
    <td class="num">Included</td>
    <td class="num">&mdash;</td>
    <td class="num"><strong>$0</strong></td>
    <td class="num"><span class="pill pill-teal">Included</span></td>
  </tr>`);
  document.getElementById('budgetTableBody').innerHTML = rows.join('');
}

// Event bindings
selCountry.addEventListener('change', (e) => { state.countryId = e.target.value; renderGaps(); });
selEmpSize.addEventListener('change', (e) => { state.employerSize = e.target.value; renderGaps(); });
document.getElementById('rngGapWeight').addEventListener('input', (e) => { state.gapWeightPct = Number(e.target.value); renderGaps(); });
document.getElementById('btnAllMekong').addEventListener('click', () => { state.countryId = 'all_mekong'; selCountry.value = 'all_mekong'; renderGaps(); });
document.getElementById('btnVietNam').addEventListener('click', () => { state.countryId = 'viet_nam'; selCountry.value = 'viet_nam'; renderGaps(); });

document.getElementById('inpTaskSearch').addEventListener('input', (e) => { state.taskSearch = e.target.value; renderTasks(); });
document.getElementById('selLevelFilter').addEventListener('change', (e) => { state.levelFilter = e.target.value; renderTasks(); });
document.getElementById('btnExportCsv').addEventListener('click', () => {
  const csv = document.getElementById('csvPreview').textContent;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'viethope_ready_lmna_competency_tasks.csv';
  a.click();
});

const SAMPLE_D5 = {
  schema_version: 'ready-lmna-d5-v1',
  separate_future_contact_consent: true,
  responses: [
    { anon_id: 'VN-EMP-001', country_id: 'viet_nam', module_id: 'M4', importance_1_5: 4.6, preparedness_1_5: 2.6 },
    { anon_id: 'KH-EMP-004', country_id: 'cambodia', module_id: 'M3', importance_1_5: 4.4, preparedness_1_5: 2.5 }
  ]
};
document.getElementById('txtD5Json').value = JSON.stringify(SAMPLE_D5, null, 2);

function runJsonCheck() {
  const el = document.getElementById('jsonResult');
  try {
    const parsed = JSON.parse(document.getElementById('txtD5Json').value);
    const r = validateLmnaD5Payload(parsed);
    el.className = `result-banner ${r.valid ? 'res-pass' : 'res-fail'}`;
    el.textContent = r.valid ? 'PASS — Zero respondent/enterprise PII; separate Year-3 consent table & valid Mekong codes confirmed.' : `BLOCKED — ${r.errors.join(' | ')}`;
  } catch (err) {
    el.className = `result-banner res-fail`;
    el.textContent = `INVALID JSON — ${err.message}`;
  }
}
document.getElementById('btnValJson').addEventListener('click', runJsonCheck);
document.getElementById('btnTestPii').addEventListener('click', () => {
  const bad = structuredClone(SAMPLE_D5);
  bad.responses[0].raw_hr = { interview: { hr_name: 'Redacted HR Lead', work_email: 'hr@employer.vn' } };
  document.getElementById('txtD5Json').value = JSON.stringify(bad, null, 2);
  runJsonCheck();
});

function runPathCheck() {
  const r = validateLmnaDatasetPath(document.getElementById('inpD5Path').value);
  const el = document.getElementById('pathResult');
  el.className = `result-banner ${r.allowed ? 'res-pass' : 'res-fail'}`;
  el.textContent = `${r.code}: ${r.allowed ? r.normalized : r.reason}`;
}
document.getElementById('btnValPath').addEventListener('click', runPathCheck);
document.getElementById('btnTestDouble').addEventListener('click', () => {
  document.getElementById('inpD5Path').value = 'ready_lmna_d5/baseline/%252e%252e/hr_contacts.csv';
  runPathCheck();
});

document.getElementById('rngDayRate').addEventListener('input', (e) => { state.dayRateUsd = Number(e.target.value); renderBudget(); });

// Initial render
renderGaps();
renderCountries();
renderTasks();
renderWcag();
renderBudget();
