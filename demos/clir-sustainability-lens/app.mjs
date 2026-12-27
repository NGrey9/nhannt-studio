import {
  RESEARCH_QUESTIONS,
  FORM990_FILINGS,
  CONSTITUENT_SEGMENTS,
  REVENUE_STREAMS,
  SCENARIOS,
  computeFilingMetrics,
  summarizeFilings,
  herfindahlIndex,
  classifyConcentration,
  stressTestMix,
  evaluateSurveyCell,
  computeFeeSchedule,
  validateDatasetPath,
  buildSegmentCsv,
  escapeXml
} from './engine.mjs';

const usd = n => (n < 0 ? '(' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US') + (n < 0 ? ')' : '');
const usdM = n => '$' + (n / 1e6).toFixed(1) + 'M';

function renderBaseline() {
  const s = summarizeFilings();
  document.getElementById('kpiContrib').textContent = `${s.contributionSharePct.toFixed(1)}%`;
  document.getElementById('kpiCv').textContent = `${s.revenueCvPct.toFixed(1)}%`;
  document.getElementById('kpiDeficit').textContent = `${s.deficitYears.length} of ${s.years}`;

  const stats = [
    [usdM(s.totalRevenue), 'Total revenue, 8 fiscal years'],
    [usdM(s.totalExpenses), 'Total expenses, 8 fiscal years'],
    [`${s.programServiceSharePct.toFixed(1)}%`, 'Program service revenue share'],
    [`${s.expenseCvPct.toFixed(1)}%`, 'Expense coefficient of variation']
  ];
  document.getElementById('statCards').innerHTML = stats
    .map(([v, l]) => `<div class="card stat-card"><span class="stat-val">${escapeXml(v)}</span><span class="stat-lbl">${escapeXml(l)}</span></div>`)
    .join('');

  document.getElementById('rqList').innerHTML = RESEARCH_QUESTIONS.map(q => `<li><strong>${escapeXml(q.id)}.</strong> ${escapeXml(q.text)}</li>`).join('');

  document.getElementById('filingTable').innerHTML = FORM990_FILINGS.map(f => {
    const m = computeFilingMetrics(f);
    const badge = m.surplus < 0 ? 'badge-burgundy' : 'badge-teal';
    return `<tr>
      <td><strong>FY${f.fy}</strong> <span style="color:#4A4F57;font-size:12px;">(Jul ${f.fy - 1}&ndash;Jun ${f.fy})</span></td>
      <td class="num">${usd(f.revenue)}</td>
      <td class="num">${usd(f.expenses)}</td>
      <td class="num"><span class="badge ${badge}">${usd(m.surplus)}</span></td>
      <td class="num">${m.contributionSharePct.toFixed(1)}%</td>
      <td class="num">${m.programServiceSharePct.toFixed(1)}%</td>
      <td class="num">${usd(m.netAssets)} (${m.netAssetMonths.toFixed(1)} mo)</td>
    </tr>`;
  }).join('');

  const w = 560, h = 250, padL = 50, padB = 30, padT = 24, chartH = h - padT - padB;
  const maxV = 20e6;
  const step = (w - padL - 10) / FORM990_FILINGS.length;
  let bars = '';
  FORM990_FILINGS.forEach((f, i) => {
    const x = padL + i * step + 6;
    const bw = (step - 14) / 2;
    const rh = (f.revenue / maxV) * chartH;
    const eh = (f.expenses / maxV) * chartH;
    bars += `<rect x="${x}" y="${padT + chartH - rh}" width="${bw}" height="${rh}" rx="2" fill="#9A1C46"><title>FY${f.fy} revenue ${usd(f.revenue)}</title></rect>`;
    bars += `<rect x="${x + bw + 2}" y="${padT + chartH - eh}" width="${bw}" height="${eh}" rx="2" fill="#0B6E69"><title>FY${f.fy} expenses ${usd(f.expenses)}</title></rect>`;
    bars += `<text x="${x + bw + 1}" y="${h - 10}" text-anchor="middle" font-size="11" fill="#3A4350">FY${String(f.fy).slice(2)}</text>`;
  });
  let grid = '';
  for (let v = 0; v <= maxV; v += 5e6) {
    const y = padT + chartH - (v / maxV) * chartH;
    grid += `<line x1="${padL}" y1="${y}" x2="${w - 6}" y2="${y}" stroke="#E5DED5" /><text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#4A4F57">$${v / 1e6}M</text>`;
  }
  document.getElementById('revExpChart').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Form 990 revenue and expenses by fiscal year, 2017 to 2024">
      ${grid}${bars}
      <rect x="${padL}" y="4" width="11" height="11" rx="2" fill="#9A1C46" /><text x="${padL + 16}" y="14" font-size="11.5" font-weight="700" fill="#800D33">Revenue</text>
      <rect x="${padL + 90}" y="4" width="11" height="11" rx="2" fill="#0B6E69" /><text x="${padL + 106}" y="14" font-size="11.5" font-weight="700" fill="#0B6E69">Expenses</text>
    </svg>`;
}

function renderModels() {
  const sev = Number(document.getElementById('severity').value) / 100;
  document.getElementById('severityVal').textContent = `${Math.round(sev * 100)}%`;
  const labels = Object.fromEntries(REVENUE_STREAMS.map(s => [s.id, s.label]));
  const rows = SCENARIOS.map(sc => {
    const hhi = herfindahlIndex(sc.mix);
    return { sc, hhi, cls: classifyConcentration(hhi), retained: stressTestMix(sc.mix, sev) };
  });
  document.getElementById('scenarioTable').innerHTML = rows.map(r => `<tr>
    <td><strong>${escapeXml(r.sc.label)}</strong></td>
    <td style="font-size:12.5px;">${Object.entries(r.sc.mix).filter(([, v]) => v > 0).map(([k, v]) => `${escapeXml(labels[k])} ${(v * 100).toFixed(1)}%`).join('<br />')}</td>
    <td class="num">${r.hhi.toLocaleString('en-US')}</td>
    <td><span class="badge ${r.hhi >= 5000 ? 'badge-burgundy' : r.hhi >= 2500 ? 'badge-amber' : 'badge-teal'}">${escapeXml(r.cls)}</span></td>
    <td class="num">${r.retained.toFixed(1)}%</td>
  </tr>`).join('');

  const w = 720, rowH = 40, padL = 300, chartW = 360, h = 30 + rows.length * rowH;
  let svg = '';
  rows.forEach((r, i) => {
    const y = 20 + i * rowH;
    const bw = (r.retained / 100) * chartW;
    const fill = r.sc.id === 'baseline' ? '#9A1C46' : '#0B6E69';
    svg += `<text x="${padL - 10}" y="${y + 15}" text-anchor="end" font-size="12" font-weight="600" fill="#1F2A36">${escapeXml(r.sc.label)}</text>
      <rect x="${padL}" y="${y + 2}" width="${chartW}" height="18" rx="4" fill="#EFE9E2" />
      <rect x="${padL}" y="${y + 2}" width="${bw}" height="18" rx="4" fill="${fill}" />
      <text x="${padL + bw + 6}" y="${y + 15}" font-size="12" font-weight="700" fill="${fill}">${r.retained.toFixed(1)}%</text>`;
  });
  document.getElementById('stressChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Share of revenue retained under the selected downturn severity">${svg}</svg>`;
}

function renderSurvey() {
  const floor = Number(document.getElementById('floor').value);
  document.getElementById('surveyTable').innerHTML = CONSTITUENT_SEGMENTS.map(s => {
    const cell = v => {
      const e = evaluateSurveyCell(s.respondents, v, floor);
      return e.suppressed ? `<span class="badge badge-burgundy">${escapeXml(e.displayValue)}</span>` : escapeXml(e.displayValue);
    };
    return `<tr><td><strong>${escapeXml(s.label)}</strong></td><td class="num">${s.respondents}</td><td>${cell(s.financialStrainPct)}</td><td>${cell(s.valueCLIRPct)}</td><td>${cell(s.willingnessToPayPct)}</td></tr>`;
  }).join('');
}

function renderPlan() {
  const fee = computeFeeSchedule();
  document.getElementById('phaseTable').innerHTML = fee.rows.map(r => `<tr><td><strong>${escapeXml(r.phase)}</strong><br /><span style="font-size:12px;color:#4A4F57;">${escapeXml(r.title)}</span></td><td>${escapeXml(r.window)}</td><td class="num">${r.days}</td><td class="num">${usd(r.feeUsd)}</td></tr>`).join('')
    + `<tr><td colspan="2"><strong>Total (cap $50,000)</strong></td><td class="num"><strong>${fee.totalDays}</strong></td><td class="num"><strong>${usd(fee.totalUsd)}</strong></td></tr>`;
}

function runPath() {
  const res = validateDatasetPath(document.getElementById('pathInput').value);
  const out = document.getElementById('pathOut');
  out.className = `guard-result ${res.valid ? 'is-ok' : 'is-err'}`;
  out.textContent = res.valid ? `PASS [${res.code}] ${res.normalized}` : `BLOCKED [${res.code}] Rejected before any file access.`;
}

function bindTabs() {
  const btns = [...document.querySelectorAll('.tab-btn')];
  btns.forEach(btn => btn.addEventListener('click', () => {
    btns.forEach(b => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', String(on)); });
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('is-active', p.id === `panel-${btn.dataset.tab}`));
  }));
}

bindTabs();
renderBaseline();
renderModels();
renderSurvey();
renderPlan();
runPath();
document.getElementById('severity').addEventListener('input', renderModels);
document.getElementById('floor').addEventListener('change', renderSurvey);
document.getElementById('pathBtn').addEventListener('click', runPath);
document.querySelectorAll('[data-sample]').forEach(b => b.addEventListener('click', () => { document.getElementById('pathInput').value = b.dataset.sample; runPath(); }));
document.getElementById('csvBtn').addEventListener('click', () => {
  const csv = buildSegmentCsv(CONSTITUENT_SEGMENTS, Number(document.getElementById('floor').value));
  const st = document.getElementById('csvStatus');
  st.style.display = 'block';
  st.className = 'guard-result is-ok';
  st.textContent = `Generated OWASP-safe CSV: ${csv.split('\r\n').length} rows, ${csv.length} bytes, small cells suppressed.`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'clir_constituent_survey_illustrative.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
});
