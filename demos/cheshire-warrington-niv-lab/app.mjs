import {
  DELIVERY_OPTIONS,
  LEGAL_STRUCTURES,
  PIPELINE_SCHEMES,
  DEMAND_TIERS,
  BUYER_SEGMENTS,
  STEERING_GROUP,
  ECW_PALETTE_TOKENS,
  appraiseDeliveryOptions,
  evaluatePipelinePortfolio,
  evaluateMarketDemand,
  validateNivArtifactPath,
  validateNivSubmissionPayload,
  exportPipelineToCsv,
  calculateEcwPricing,
  computeContrastRatio
} from './engine.mjs';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtGbp = (n) => `£${Math.round(n).toLocaleString('en-GB')}`;

const state = {
  optionId: 'opt_c',
  legalId: 'cic',
  haircutPct: 15,
  horizonYears: 10,
  selectedIds: PIPELINE_SCHEMES.filter((s) => s.defaultSelected).map((s) => s.id),
  allowCarbonStack: true,
  allowSocialValueStack: true,
  vatMode: 'outside_uk_scope'
};

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));
    document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('is-active', p.id === `panel-${t}`));
  });
});

function initAppraisalTab() {
  const optSel = $('selOption');
  Object.values(DELIVERY_OPTIONS).forEach((o) => {
    const el = document.createElement('option');
    el.value = o.id;
    el.textContent = `${o.code}: ${o.name}`;
    if (o.id === state.optionId) el.selected = true;
    optSel.appendChild(el);
  });

  const legSel = $('selLegal');
  Object.values(LEGAL_STRUCTURES).forEach((l) => {
    const el = document.createElement('option');
    el.value = l.id;
    el.textContent = l.name;
    if (l.id === state.legalId) el.selected = true;
    legSel.appendChild(el);
  });

  const list = $('schemeChecklist');
  list.innerHTML = PIPELINE_SCHEMES.map((s) => `
    <label class="scheme-toggle">
      <input type="checkbox" data-scheme="${esc(s.id)}" ${state.selectedIds.includes(s.id) ? 'checked' : ''} />
      <span>
        <span class="scheme-title">${esc(s.id)}: ${esc(s.name)}</span>
        <span class="scheme-meta">Capex ${fmtGbp(s.capexGbp)} &bull; ${esc(s.stage)}</span>
      </span>
    </label>
  `).join('');

  optSel.addEventListener('change', (e) => { state.optionId = e.target.value; renderAppraisal(); });
  legSel.addEventListener('change', (e) => { state.legalId = e.target.value; renderAppraisal(); });
  $('rngHaircut').addEventListener('input', (e) => {
    state.haircutPct = Number(e.target.value);
    $('lblHaircut').textContent = `${state.haircutPct}%`;
    renderAppraisal();
  });
  $('selHorizon').addEventListener('change', (e) => { state.horizonYears = Number(e.target.value); renderAppraisal(); });

  list.addEventListener('change', () => {
    state.selectedIds = [...list.querySelectorAll('input[type="checkbox"]:checked')].map((cb) => cb.dataset.scheme);
    renderAppraisal();
  });

  $('btnSelectCore6').addEventListener('click', () => {
    state.selectedIds = PIPELINE_SCHEMES.filter((s) => s.defaultSelected).map((s) => s.id);
    syncSchemeChecks();
    renderAppraisal();
  });
  $('btnSelectAll8').addEventListener('click', () => {
    state.selectedIds = PIPELINE_SCHEMES.map((s) => s.id);
    syncSchemeChecks();
    renderAppraisal();
  });
}

function syncSchemeChecks() {
  document.querySelectorAll('#schemeChecklist input[type="checkbox"]').forEach((cb) => {
    cb.checked = state.selectedIds.includes(cb.dataset.scheme);
  });
}

function renderCashflowSvg(yearly) {
  const svg = $('cashflowSvg');
  const W = 680;
  const H = 275;
  const padL = 64;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxVal = Math.max(500000, ...yearly.map((d) => Math.max(d.annualBenefit, d.annualCost)));
  const yMax = Math.ceil((maxVal * 1.15) / 500000) * 500000;
  const yOf = (v) => padT + plotH - (v / yMax) * plotH;
  const groupW = plotW / yearly.length;

  let grid = '';
  for (let i = 0; i <= 4; i++) {
    const val = (yMax * i) / 4;
    const y = yOf(val);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E2E8E6" stroke-dasharray="3,3" />`;
    grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#4A4B5C" font-size="10.5" font-family="sans-serif">£${(val / 1e6).toFixed(1)}m</text>`;
  }

  let bars = '';
  yearly.forEach((d, idx) => {
    const gx = padL + idx * groupW + groupW * 0.14;
    const bw = Math.max(6, groupW * 0.24);
    const revY = yOf(d.annualBenefit);
    const opexY = yOf(d.annualCost);
    const surY = yOf(d.communityRecycle);

    bars += `<rect x="${gx.toFixed(1)}" y="${revY.toFixed(1)}" width="${bw.toFixed(1)}" height="${(padT + plotH - revY).toFixed(1)}" rx="2" fill="#0C6E77" />`;
    bars += `<rect x="${(gx + bw + 2).toFixed(1)}" y="${opexY.toFixed(1)}" width="${bw.toFixed(1)}" height="${(padT + plotH - opexY).toFixed(1)}" rx="2" fill="#1B1B26" />`;
    bars += `<rect x="${(gx + (bw + 2) * 2).toFixed(1)}" y="${surY.toFixed(1)}" width="${bw.toFixed(1)}" height="${(padT + plotH - surY).toFixed(1)}" rx="2" fill="#245B26" />`;
    if (yearly.length <= 10 || idx % 2 === 0) {
      bars += `<text x="${(gx + bw * 1.5).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#4A4B5C" font-size="10.5" font-family="sans-serif">${d.year}</text>`;
    }
  });

  svg.innerHTML = `<rect x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF" />${grid}${bars}`;
}

function renderAppraisal() {
  const res = evaluatePipelinePortfolio({
    selectedIds: state.selectedIds,
    optionId: state.optionId,
    legalId: state.legalId,
    allowCarbonStack: state.allowCarbonStack,
    allowSocialValueStack: state.allowSocialValueStack,
    additionalityHaircutPct: state.haircutPct,
    horizonYears: state.horizonYears
  });

  $('kpiBcr').textContent = `${res.bcr.toFixed(2)} : 1`;
  $('kpiNpv').textContent = `NPV: ${res.npvGbp >= 0 ? '+' : '-'}${fmtGbp(Math.abs(res.npvGbp))}`;
  $('kpiYield').textContent = `${fmtGbp(res.stackableAnnualRevenueGbp)}/yr`;
  $('kpiOverlap').textContent = `${fmtGbp(res.doubleCountPreventedAnnualGbp)}/yr overlap adj.`;
  $('kpiViable').textContent = res.launchViable ? 'VIABLE — LAUNCH' : 'BELOW GATE';
  $('kpiMinDemand').textContent = `Min demand: ${fmtGbp(res.minViableDemandGbp)}/yr (${res.schemeCount} schemes)`;

  const yr3 = res.yearly[Math.min(2, res.yearly.length - 1)];
  $('kpiSurplus').textContent = `${fmtGbp(yr3.communityRecycle)}/yr`;
  $('kpiReserve').textContent = `Reserve (${res.legal.reservePct}%): ${fmtGbp(yr3.reserveAlloc)}/yr`;

  renderCashflowSvg(res.yearly);

  const appraisal = appraiseDeliveryOptions();
  $('optionsRankingBars').innerHTML = appraisal.ranked.map((o) => {
    const col = o.id === state.optionId ? '#0C6E77' : o.id === appraisal.recommended.id ? '#245B26' : '#6E5423';
    return `
      <div class="bar-row">
        <strong>${esc(o.code)}: ${esc(o.name.split(' (')[0])}</strong>
        <div class="bar-track"><div class="bar-fill" style="width:${o.score100}%;background:${col};"></div></div>
        <span class="num"><strong>${o.score100.toFixed(1)}/100</strong></span>
      </div>
    `;
  }).join('');

  $('legalSummaryBox').innerHTML = `
    <p><strong>${esc(res.legal.name)}</strong></p>
    <p><strong>Asset Lock:</strong> ${esc(res.legal.assetLock)} &bull; <strong>Surplus Policy:</strong> ${esc(res.legal.surplusRule)}</p>
    <p><strong>Selected Model (${esc(res.option.code)}):</strong> ${esc(res.option.summary)}</p>
    <p style="margin-bottom:0;"><strong>Governance Note:</strong> ${esc(res.legal.governanceNote)}</p>
  `;
}

function renderPipelineTable() {
  const q = ($('inpSchemeSearch').value || '').trim().toLowerCase();
  const stage = $('selStageFilter').value;
  const filtered = PIPELINE_SCHEMES.filter((s) => {
    if (stage === 'launch' && !s.defaultSelected) return false;
    if (stage === 'emerging' && s.defaultSelected) return false;
    if (q) {
      const hay = `${s.id} ${s.name} ${s.leadPartner} ${s.stage} ${s.enablesGrowth}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  $('pipelineTableBody').innerHTML = filtered.map((s) => `
    <tr>
      <td><strong>${esc(s.id)}</strong></td>
      <td><strong>${esc(s.name)}</strong><br><span class="muted">${esc(s.leadPartner)}</span></td>
      <td><span class="pill ${s.defaultSelected ? 'pill-green' : 'pill-ochre'}">${esc(s.stage)}</span></td>
      <td class="num">${fmtGbp(s.capexGbp)}</td>
      <td class="num">${fmtGbp(s.annualBngGbp)}</td>
      <td class="num">${fmtGbp(s.annualWaterNfmGbp)}</td>
      <td class="num">${fmtGbp(s.annualCarbonGbp + s.annualSocialValGbp)}</td>
      <td>${esc(s.enablesGrowth)}</td>
    </tr>
  `).join('') || '<tr><td colspan="8">No schemes match filters.</td></tr>';

  $('csvPreview').textContent = exportPipelineToCsv(filtered).split('\r\n').slice(0, 5).join('\n');
}

function initPipelineTab() {
  ['inpSchemeSearch', 'selStageFilter'].forEach((id) => {
    $(id).addEventListener('input', renderPipelineTable);
    $(id).addEventListener('change', renderPipelineTable);
  });
  $('chkStackCarbon').addEventListener('change', (e) => {
    state.allowCarbonStack = e.target.checked;
    state.allowSocialValueStack = e.target.checked;
    renderAppraisal();
  });
  $('btnExportCsv').addEventListener('click', () => {
    const csv = exportPipelineToCsv(PIPELINE_SCHEMES);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'cheshire_warrington_niv_pipeline_owasp_safe.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  renderPipelineTable();
}

function initMarketTab() {
  const m = evaluateMarketDemand(BUYER_SEGMENTS);
  $('marketStats').innerHTML = `
    <div class="stat-box"><span class="k">Gross 3-Yr Buyer Appetite</span><span class="v">${fmtGbp(m.totalGrossGbp)}</span><span class="s">Across 5 ITT Buyer Segments</span></div>
    <div class="stat-box"><span class="k">Risk-Weighted Launch Demand</span><span class="v">${fmtGbp(m.totalWeightedGbp)}</span><span class="s">Probability-adjusted (4 Tiers)</span></div>
    <div class="stat-box"><span class="k">Potential Contracted Tier</span><span class="v">${fmtGbp(m.byTier.potential_contracted)}</span><span class="s">90% Conversion Weight</span></div>
    <div class="stat-box"><span class="k">Indicative Commitment Tier</span><span class="v">${fmtGbp(m.byTier.indicative_commitment)}</span><span class="s">70% Conversion Weight</span></div>
  `;

  $('marketTableBody').innerHTML = BUYER_SEGMENTS.map((b) => {
    const t = DEMAND_TIERS[b.tier];
    const weighted = Math.round(b.grossDemandGbp * t.conversionProb);
    const cls = b.tier === 'potential_contracted' ? 'pill-navy' : b.tier === 'indicative_commitment' ? 'pill-green' : 'pill-teal';
    return `
      <tr>
        <td><strong>${esc(b.name)}</strong></td>
        <td><span class="pill ${cls}">${esc(t.label)}</span></td>
        <td class="num">${fmtGbp(b.grossDemandGbp)}</td>
        <td class="num">${Math.round(t.conversionProb * 100)}%</td>
        <td class="num"><strong>${fmtGbp(weighted)}</strong></td>
        <td>${esc(b.drivers)}</td>
      </tr>
    `;
  }).join('');

  $('steeringTableBody').innerHTML = STEERING_GROUP.map((s) => `
    <tr>
      <td><strong>${s.num}</strong></td>
      <td><strong>${esc(s.group)}</strong></td>
      <td>${esc(s.role)}</td>
      <td><span class="pill pill-teal">${esc(s.cadence)}</span></td>
    </tr>
  `).join('');
}

function initGovernanceTab() {
  const sample = {
    schema_version: 'cw-niv-v1',
    subregion: 'Cheshire & Warrington',
    schemes: [
      { scheme_id: 'P01', demand_tier: 'potential_contracted', est_capex_gbp: 2400000 },
      { scheme_id: 'P06', demand_tier: 'indicative_commitment', est_capex_gbp: 3600000 }
    ]
  };
  $('txtNivPayload').value = JSON.stringify(sample, null, 2);

  function checkNiv() {
    const out = $('nivPayloadResult');
    try {
      const parsed = JSON.parse($('txtNivPayload').value);
      const res = validateNivSubmissionPayload(parsed);
      out.className = `result-banner ${res.valid ? 'res-pass' : 'res-fail'}`;
      out.textContent = res.valid
        ? `PASS — Valid UK GDPR aggregate NIV payload (${parsed.schemes.length} schemes, 0 nested PII leaks).`
        : `BLOCKED — ${res.errors.join(' | ')}`;
    } catch (err) {
      out.className = 'result-banner res-fail';
      out.textContent = `JSON Parse Error: ${err.message}`;
    }
  }
  $('btnValidateNiv').addEventListener('click', checkNiv);
  $('btnTestNestedPii').addEventListener('click', () => {
    $('txtNivPayload').value = JSON.stringify({
      schema_version: 'cw-niv-v1',
      schemes: [{
        scheme_id: 'P01',
        demand_tier: 'indicative_commitment',
        est_capex_gbp: 2400000,
        contact: { landowner_name: 'J. Smith', email: 'farmer@example.co.uk' }
      }]
    }, null, 2);
    checkNiv();
  });

  function checkPath() {
    const res = validateNivArtifactPath($('inpNivPath').value);
    const out = $('nivPathResult');
    out.className = `result-banner ${res.allowed ? 'res-pass' : 'res-fail'}`;
    out.textContent = `${res.code}: ${res.reason}${res.normalized ? ` (${res.normalized})` : ''}`;
  }
  $('btnCheckPath').addEventListener('click', checkPath);
  $('btnTestDoubleEnc').addEventListener('click', () => {
    $('inpNivPath').value = 'niv_data/lnrs/%252e%252e/landowner_pii.csv';
    checkPath();
  });

  $('wcagTableBody').innerHTML = ECW_PALETTE_TOKENS.map((t) => {
    const r = computeContrastRatio(t.fg, t.bg);
    const ok = r >= t.minRatio;
    return `
      <tr>
        <td><strong>${esc(t.token)}</strong></td>
        <td><span class="swatch" style="background:${t.fg};"></span><code>${t.fg}</code> on <span class="swatch" style="background:${t.bg};"></span><code>${t.bg}</code></td>
        <td class="num"><strong>${r.toFixed(2)}:1</strong></td>
        <td><span class="pill ${ok ? 'pill-green' : 'pill-fail'}">${ok ? `PASS ${t.minLevel}` : 'FAIL'}</span></td>
      </tr>
    `;
  }).join('');
}

function renderCosting() {
  const c = calculateEcwPricing({ vatMode: state.vatMode });
  $('costTotalDisplay').textContent = fmtGbp(c.totalInvoiced);
  $('costCapDisplay').textContent = `${fmtGbp(c.headroomUnderCap)} (${c.headroomPct}%) below £80k cap (${c.vatRate === 0 ? '£0 supplier VAT' : '+20% comp.'})`;

  const rows = c.schedule.map((r) => `
    <tr>
      <td><strong>${esc(r.code)}</strong></td>
      <td>${esc(r.deliverables)}</td>
      <td>${esc(r.window)}</td>
      <td class="num">${r.days}d</td>
      <td class="num">${fmtGbp(r.costGbp)}</td>
      <td class="num">${r.pct.toFixed(2)}%</td>
    </tr>
  `);
  rows.push(`
    <tr class="tot-row">
      <td colspan="3">FIXED TOTAL (Valid ${c.validityDays}+ Days &bull; &pound;0 Upfront &bull; ${c.vatRate === 0 ? '£0 Supplier-Charged UK VAT — Outside UK VAT Scope' : `Excl. £${c.totalExclVat.toLocaleString('en-GB')} + 20% VAT £${c.supplierVat.toLocaleString('en-GB')}`})</td>
      <td class="num">${c.totalDays}d</td>
      <td class="num">${fmtGbp(c.totalInvoiced)}</td>
      <td class="num">100.00%</td>
    </tr>
  `);
  $('costTableBody').innerHTML = rows.join('');
}

function initCostTab() {
  $('selVatMode').addEventListener('change', (e) => { state.vatMode = e.target.value; renderCosting(); });
  renderCosting();
}

initAppraisalTab();
initPipelineTab();
initMarketTab();
initGovernanceTab();
initCostTab();
renderAppraisal();
