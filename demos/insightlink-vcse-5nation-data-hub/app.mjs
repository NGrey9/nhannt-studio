import {
  PEACEPLUS_EUR_RATE,
  SISTER_COUNCILS,
  ASSOCIATE_PARTNERS,
  COMMON_METRICS,
  DIVERGENT_NATIONAL_INDICATORS,
  ILLUSTRATIVE_ALL_ISLAND_SUBSECTORS,
  DELIVERY_PHASES,
  RISK_REGISTER,
  convertGbpToEur,
  convertEurToGbp,
  evaluateCostScore,
  computeCrossBorderVatAdvantage,
  evaluateSurveyCell,
  computeHarmonisationSummary,
  validateDatasetPath,
  buildAllIslandCsv,
  escapeXml
} from './engine.mjs';

let selectedNationId = 'ni';

function formatMoney(amount, currency) {
  const sym = currency === 'EUR' ? '€' : '£';
  return `${sym}${Math.round(amount).toLocaleString('en-GB')}`;
}

function tierBadgeHtml(tier) {
  if (tier === 'HARMONISED') return '<span class="badge badge-harmonised">Direct Harmonised</span>';
  if (tier === 'BRIDGEABLE_WITH_CROSSWALK') return '<span class="badge badge-bridgeable">Bridgeable Crosswalk</span>';
  return '<span class="badge badge-divergent">Divergent / Unique</span>';
}

function renderNationCards() {
  const wrap = document.getElementById('nationCards');
  wrap.innerHTML = '';
  for (const n of SISTER_COUNCILS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `nation-card${n.id === selectedNationId ? ' is-selected' : ''}`;
    btn.setAttribute('aria-pressed', String(n.id === selectedNationId));
    btn.dataset.nation = n.id;
    btn.innerHTML = `
      <span class="nation-code"><span>${escapeXml(n.id.toUpperCase())}</span><span>${escapeXml(n.currency)}</span></span>
      <h3 class="nation-name">${escapeXml(n.nation)}</h3>
      <div class="nation-council">${escapeXml(n.council)}</div>
      <div class="readiness-bar" aria-hidden="true"><div class="readiness-fill" style="width:${n.comparableReadiness}%"></div></div>
      <div class="nation-score">Readiness: <strong>${n.comparableReadiness}/100</strong></div>
    `;
    btn.addEventListener('click', () => {
      selectedNationId = n.id;
      renderNationCards();
      renderSelectedNation();
      renderInfraChart();
    });
    wrap.appendChild(btn);
  }
}

function renderSelectedNation() {
  const n = SISTER_COUNCILS.find(c => c.id === selectedNationId) || SISTER_COUNCILS[0];
  document.getElementById('selectedNationTitle').textContent = `${n.nation} — ${n.council}`;
  document.getElementById('selectedNationMeta').textContent = n.role.toUpperCase();
  const dl = document.getElementById('nationDetailList');
  const fields = [
    ['Umbrella Body', n.fullName],
    ['Flagship Output', n.flagshipOutput],
    ['Charity Regulator', n.regulator],
    ['Official Statistics Agency', n.statsAgency],
    ['Registration Threshold & Rule', n.regThreshold],
    ['Legal Forms Covered', n.legalForms.join(', ')],
    ['Research Staffing & Capacity', n.researchCapacity],
    ['Open Data & ETL Access', n.openDataAccess]
  ];
  dl.innerHTML = fields
    .map(([k, v]) => `<div class="detail-item"><dt>${escapeXml(k)}</dt><dd>${escapeXml(v)}</dd></div>`)
    .join('');
}

function renderInfraChart() {
  const w = 540;
  const h = 225;
  const padL = 132;
  const padR = 54;
  const rowH = 34;
  const topY = 26;
  const chartW = w - padL - padR;

  let bars = '';
  for (let i = 0; i < SISTER_COUNCILS.length; i += 1) {
    const n = SISTER_COUNCILS[i];
    const y = topY + i * rowH;
    const bw = Math.round((n.comparableReadiness / 100) * chartW);
    const active = n.id === selectedNationId;
    const fill = active ? '#0A5F6B' : '#42368D';
    bars += `
      <text x="${padL - 10}" y="${y + 16}" text-anchor="end" font-size="12" font-weight="${active ? '700' : '600'}" fill="#1A1528">${escapeXml(n.council)} (${escapeXml(n.id.toUpperCase())})</text>
      <rect x="${padL}" y="${y + 3}" width="${chartW}" height="18" rx="4" fill="#E8ECF4" />
      <rect x="${padL}" y="${y + 3}" width="${bw}" height="18" rx="4" fill="${fill}" />
      <text x="${padL + bw + 8}" y="${y + 16}" font-size="12" font-weight="700" fill="${fill}">${n.comparableReadiness}%</text>
    `;
  }

  document.getElementById('infraChartBox').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="5-Nation VCSE data infrastructure readiness scores">
      <text x="${padL}" y="14" font-size="11" font-weight="700" fill="#58526E">DATA INFRASTRUCTURE READINESS INDEX (0–100)</text>
      ${bars}
      <line x1="${padL}" y1="${topY + 5 * rowH + 6}" x2="${w - padR}" y2="${topY + 5 * rowH + 6}" stroke="#B7BFD2" stroke-width="1" />
      <text x="${padL}" y="${h - 4}" font-size="10.5" fill="#58526E">0%</text>
      <text x="${padL + chartW / 2}" y="${h - 4}" text-anchor="middle" font-size="10.5" fill="#58526E">50%</text>
      <text x="${w - padR}" y="${h - 4}" text-anchor="end" font-size="10.5" fill="#58526E">100%</text>
    </svg>
  `;
}

function renderAssociatePartners() {
  const el = document.getElementById('associatePartnerList');
  el.innerHTML = ASSOCIATE_PARTNERS.map(
    p => `<div class="partner-chip"><strong>${escapeXml(p.name)}</strong> &mdash; ${escapeXml(p.role)}</div>`
  ).join('');
}

function renderMetrics() {
  const domain = document.getElementById('domainFilter').value;
  const tier = document.getElementById('tierFilter').value;
  const rows = COMMON_METRICS.filter(m =>
    (domain === 'ALL' || m.domain === domain) && (tier === 'ALL' || m.tier === tier)
  );
  document.getElementById('metricsCountBadge').textContent = `${rows.length} OF ${COMMON_METRICS.length} INDICATORS`;

  document.getElementById('metricsTableBody').innerHTML = rows.map(m => `
    <tr>
      <td><code>${escapeXml(m.id)}</code></td>
      <td><span class="badge badge-plum">${escapeXml(m.domain)}</span></td>
      <td><strong>${escapeXml(m.name)}</strong><br /><span style="font-size:12px;color:#58526E;">Unit: ${escapeXml(m.unit)}</span></td>
      <td>${tierBadgeHtml(m.tier)}</td>
      <td class="num">${m.nationsCovered}/5</td>
      <td>${escapeXml(m.harmonisationRule)}<br /><span style="font-size:12px;color:#58526E;"><em>Caveat:</em> ${escapeXml(m.divergentNote)}</span></td>
    </tr>
  `).join('');

  document.getElementById('divergentTableBody').innerHTML = DIVERGENT_NATIONAL_INDICATORS.map(d => `
    <tr>
      <td><strong>${escapeXml(d.nation)}</strong></td>
      <td>${escapeXml(d.indicator)}</td>
      <td>${escapeXml(d.reason)}</td>
    </tr>
  `).join('');

  const summary = computeHarmonisationSummary(COMMON_METRICS);
  document.getElementById('kpiAligned').textContent = `${summary.alignmentPct.toFixed(1)}%`;

  const tiers = [
    { label: 'Direct Harmonised', count: summary.HARMONISED, fill: '#246816' },
    { label: 'Bridgeable w/ Crosswalk', count: summary.BRIDGEABLE_WITH_CROSSWALK, fill: '#0A5F6B' },
    { label: 'Divergent / National-Unique', count: summary.DIVERGENT_NATIONAL, fill: '#A61B47' }
  ];
  const w = 520;
  const h = 150;
  const padL = 175;
  const chartW = 285;
  let svgRows = '';
  tiers.forEach((t, idx) => {
    const y = 26 + idx * 38;
    const bw = Math.round((t.count / COMMON_METRICS.length) * chartW);
    svgRows += `
      <text x="${padL - 10}" y="${y + 16}" text-anchor="end" font-size="12" font-weight="700" fill="#1A1528">${escapeXml(t.label)}</text>
      <rect x="${padL}" y="${y + 2}" width="${chartW}" height="20" rx="4" fill="#E8ECF4" />
      <rect x="${padL}" y="${y + 2}" width="${bw}" height="20" rx="4" fill="${t.fill}" />
      <text x="${padL + bw + 8}" y="${y + 16}" font-size="12" font-weight="700" fill="${t.fill}">${t.count}/${COMMON_METRICS.length}</text>
    `;
  });
  document.getElementById('tierChartBox').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Harmonisation tier distribution across 10 proposed metrics">
      <text x="${padL}" y="14" font-size="11" font-weight="700" fill="#58526E">5-NATION METRICS BY COMPARABILITY TIER</text>
      ${svgRows}
    </svg>
  `;
}

function renderSurvey() {
  const cur = document.getElementById('currencyToggle').value;
  const floor = parseInt(document.getElementById('disclosureFloor').value, 10);
  document.getElementById('kpiDisclosure').textContent = `n < ${floor}`;

  document.getElementById('surveyTableBody').innerHTML = ILLUSTRATIVE_ALL_ISLAND_SUBSECTORS.map(r => {
    const niEval = evaluateSurveyCell(r.niRespondents, r.niPublicReliancePct, floor);
    const roiEval = evaluateSurveyCell(r.roiRespondents, r.roiPublicReliancePct, floor);
    const niInc = cur === 'EUR' ? convertGbpToEur(r.niMedianIncomeGbp) : r.niMedianIncomeGbp;
    const roiInc = cur === 'GBP' ? convertEurToGbp(r.roiMedianIncomeEur) : r.roiMedianIncomeEur;
    return `
      <tr>
        <td><strong>${escapeXml(r.label)}</strong></td>
        <td class="num">${r.niRespondents}</td>
        <td>${niEval.suppressed ? `<span class="badge badge-divergent">${escapeXml(niEval.displayValue)}</span>` : escapeXml(niEval.displayValue)}</td>
        <td class="num">${r.roiRespondents}</td>
        <td>${roiEval.suppressed ? `<span class="badge badge-divergent">${escapeXml(roiEval.displayValue)}</span>` : escapeXml(roiEval.displayValue)}</td>
        <td class="num">${niEval.suppressed ? 'Suppressed' : formatMoney(niInc, cur)}</td>
        <td class="num">${roiEval.suppressed ? 'Suppressed' : formatMoney(roiInc, cur)}</td>
      </tr>
    `;
  }).join('');

  // Render grouped horizontal SVG chart comparing NI vs ROI Cost Pressure (%)
  const w = 960;
  const rowH = 38;
  const topY = 34;
  const h = topY + ILLUSTRATIVE_ALL_ISLAND_SUBSECTORS.length * rowH + 22;
  const padL = 290;
  const chartW = 580;
  let bars = '';
  ILLUSTRATIVE_ALL_ISLAND_SUBSECTORS.forEach((r, idx) => {
    const y = topY + idx * rowH;
    const niSup = r.niRespondents < floor;
    const roiSup = r.roiRespondents < floor;
    const niW = niSup ? 0 : Math.round((r.niCostPressurePct / 100) * chartW);
    const roiW = roiSup ? 0 : Math.round((r.roiCostPressurePct / 100) * chartW);
    bars += `
      <text x="${padL - 12}" y="${y + 18}" text-anchor="end" font-size="12" font-weight="600" fill="#1A1528">${escapeXml(r.label)}</text>
      <rect x="${padL}" y="${y + 2}" width="${chartW}" height="12" rx="3" fill="#ECEEF5" />
      <rect x="${padL}" y="${y + 16}" width="${chartW}" height="12" rx="3" fill="#ECEEF5" />
      ${niSup
        ? `<text x="${padL + 6}" y="${y + 12}" font-size="10.5" font-weight="700" fill="#A61B47">NI Suppressed (n=${r.niRespondents} &lt; ${floor})</text>`
        : `<rect x="${padL}" y="${y + 2}" width="${niW}" height="12" rx="3" fill="#2D2048" /><text x="${padL + niW + 6}" y="${y + 12}" font-size="10.5" font-weight="700" fill="#2D2048">NI ${r.niCostPressurePct}%</text>`}
      ${roiSup
        ? `<text x="${padL + 6}" y="${y + 26}" font-size="10.5" font-weight="700" fill="#A61B47">ROI Suppressed (n=${r.roiRespondents} &lt; ${floor})</text>`
        : `<rect x="${padL}" y="${y + 16}" width="${roiW}" height="12" rx="3" fill="#0A5F6B" /><text x="${padL + roiW + 6}" y="${y + 26}" font-size="10.5" font-weight="700" fill="#0A5F6B">ROI ${r.roiCostPressurePct}%</text>`}
    `;
  });
  document.getElementById('surveyChartBox').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Illustrative NI versus Ireland operational cost pressure percentage by sub-sector">
      <rect x="${padL}" y="6" width="12" height="12" rx="2" fill="#2D2048" />
      <text x="${padL + 18}" y="16" font-size="11.5" font-weight="700" fill="#2D2048">Northern Ireland (NICVA)</text>
      <rect x="${padL + 195}" y="6" width="12" height="12" rx="2" fill="#0A5F6B" />
      <text x="${padL + 213}" y="16" font-size="11.5" font-weight="700" fill="#0A5F6B">Ireland (The Wheel)</text>
      <text x="${w - 10}" y="16" text-anchor="end" font-size="11" fill="#58526E">Illustrative Pre-Fieldwork Calibration</text>
      ${bars}
    </svg>
  `;
}

function renderGovernanceAndPricing() {
  const bid = Number(document.getElementById('studioBidInput').value) || 60000;
  const comp = Number(document.getElementById('compBidInput').value) || 75000;
  const out = document.getElementById('pricingCalcOutput');

  try {
    const lowest = Math.min(bid, comp);
    const studioScore = evaluateCostScore(lowest, bid);
    const compScore = evaluateCostScore(lowest, comp);
    const vat = computeCrossBorderVatAdvantage(bid);
    out.className = 'guard-result is-ok';
    out.innerHTML = [
      `<strong>Commercial Score (Sec. 8):</strong> NhanNT Studio <strong>${studioScore.toFixed(2)} / 20.00</strong> vs. Comparator <strong>${compScore.toFixed(2)} / 20.00</strong>`,
      `<strong>PEACEPLUS FX (£1 = €${PEACEPLUS_EUR_RATE}):</strong> £${bid.toLocaleString('en-GB')} GBP = €${vat.bidEurPeaceplus.toLocaleString('en-GB')} EUR (${vat.vatStatusLabel})`,
      `<strong>vs. £75,000 Cap:</strong> Saves £${vat.savingsVsCapGbp.toLocaleString('en-GB')} (${vat.savingsVsCapPct.toFixed(1)}%) | <strong>vs. UK 20% VAT Agency Net Cap (£62,500):</strong> ${vat.deltaVsUkNetCeilingGbp <= 0 ? `£${Math.abs(vat.deltaVsUkNetCeilingGbp).toLocaleString('en-GB')} (${Math.abs(vat.deltaVsUkNetCeilingPct).toFixed(1)}%) below net ceiling` : `+£${vat.deltaVsUkNetCeilingGbp.toLocaleString('en-GB')} (+${vat.deltaVsUkNetCeilingPct.toFixed(1)}%) above net ceiling`}`
    ].join('<br />');
  } catch (err) {
    out.className = 'guard-result is-err';
    out.textContent = `Input error: ${err.message}`;
  }

  document.getElementById('phaseTableBody').innerHTML = DELIVERY_PHASES.map(p => `
    <tr>
      <td><strong>${escapeXml(p.phase)}</strong><br /><span style="font-size:12px;color:#58526E;">${escapeXml(p.title)}</span></td>
      <td>${escapeXml(p.window)}</td>
      <td class="num">${p.days}d</td>
      <td class="num">£${p.feeGbp.toLocaleString('en-GB')}</td>
      <td class="num">€${convertGbpToEur(p.feeGbp).toLocaleString('en-GB')}</td>
      <td><strong>${escapeXml(p.paymentMilestone)}</strong><br />${p.deliverables.map(d => `&bull; ${escapeXml(d)}`).join('<br />')}</td>
    </tr>
  `).join('');

  document.getElementById('riskTableBody').innerHTML = RISK_REGISTER.map(r => `
    <tr>
      <td><code>${escapeXml(r.id)}</code></td>
      <td><strong>${escapeXml(r.risk)}</strong></td>
      <td><span class="badge ${r.likelihood === 'High' ? 'badge-divergent' : 'badge-amber'}">${escapeXml(r.likelihood)} / ${escapeXml(r.impact)}</span></td>
      <td>${escapeXml(r.mitigation)}</td>
    </tr>
  `).join('');
}

function runPathGuardCheck() {
  const raw = document.getElementById('pathTestInput').value;
  const res = validateDatasetPath(raw);
  const el = document.getElementById('pathGuardOutput');
  el.className = `guard-result ${res.valid ? 'is-ok' : 'is-err'}`;
  el.textContent = res.valid
    ? `PASS [${res.code}] — Safe relative dataset path: ${res.normalized} (${res.extension})`
    : `BLOCKED [${res.code}] — Input rejected before filesystem/ETL access.`;
}

function bindTabs() {
  const btns = [...document.querySelectorAll('.tab-btn')];
  const panels = [...document.querySelectorAll('.tab-panel')];
  for (const btn of btns) {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      for (const b of btns) {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      }
      for (const p of panels) {
        p.classList.toggle('is-active', p.id === `panel-${target}`);
      }
    });
  }
}

function init() {
  bindTabs();
  renderNationCards();
  renderSelectedNation();
  renderInfraChart();
  renderAssociatePartners();
  renderMetrics();
  renderSurvey();
  renderGovernanceAndPricing();
  runPathGuardCheck();

  document.getElementById('domainFilter').addEventListener('change', renderMetrics);
  document.getElementById('tierFilter').addEventListener('change', renderMetrics);
  document.getElementById('currencyToggle').addEventListener('change', renderSurvey);
  document.getElementById('disclosureFloor').addEventListener('change', renderSurvey);
  document.getElementById('studioBidInput').addEventListener('input', renderGovernanceAndPricing);
  document.getElementById('compBidInput').addEventListener('input', renderGovernanceAndPricing);
  document.getElementById('runPathTestBtn').addEventListener('click', runPathGuardCheck);

  document.querySelectorAll('[data-sample-path]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('pathTestInput').value = btn.dataset.samplePath;
      runPathGuardCheck();
    });
  });

  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    const csv = buildAllIslandCsv();
    const status = document.getElementById('csvExportStatus');
    status.style.display = 'block';
    status.className = 'guard-result is-ok';
    status.textContent = `Generated OWASP-safe RFC-4180 CSV (${csv.split('\r\n').length} rows, ${csv.length} bytes, n < 10 cells suppressed).`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'insightlink_all_island_vcse_illustrative_calibration.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  });
}

init();
