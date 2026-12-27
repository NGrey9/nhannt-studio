import {
  URBAN_ARCHETYPES,
  INTERVENTIONS,
  EVIDENCE_DOMAINS,
  NT_PALETTE_TOKENS,
  evaluatePreventionEconomics,
  validatePreventionPath,
  validatePreventionPayload,
  exportDomainsToCsv,
  calculateNtPricing,
  computeContrastRatio
} from './engine.mjs';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtGbp = (n) => `£${Math.round(n).toLocaleString('en-GB')}`;

const state = {
  archetypeId: 'northern_town',
  activeIds: INTERVENTIONS.map((i) => i.id),
  horizonYears: 10,
  optimismBiasPct: 15,
  includeWellbeing: true,
  vatMode: 'outside_uk_scope'
};

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));
    document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('is-active', p.id === `panel-${t}`));
  });
});

function initSimulator() {
  const archSel = $('selArchetype');
  Object.values(URBAN_ARCHETYPES).forEach((a) => {
    const opt = document.createElement('option');
    opt.value = a.id;
    opt.textContent = a.name;
    if (a.id === state.archetypeId) opt.selected = true;
    archSel.appendChild(opt);
  });

  const list = $('interventionList');
  list.innerHTML = INTERVENTIONS.map((i) => `
    <label class="item-toggle">
      <input type="checkbox" data-int="${esc(i.id)}" ${state.activeIds.includes(i.id) ? 'checked' : ''} />
      <span>
        <span class="item-title">${esc(i.id)}: ${esc(i.name)}</span>
        <span class="item-meta">${esc(i.domain)} &bull; ${esc(i.evidenceTier)}</span>
      </span>
    </label>
  `).join('');

  archSel.addEventListener('change', (e) => { state.archetypeId = e.target.value; renderAll(); });
  $('selHorizon').addEventListener('change', (e) => { state.horizonYears = Number(e.target.value); renderAll(); });
  $('rngBias').addEventListener('input', (e) => {
    state.optimismBiasPct = Number(e.target.value);
    $('lblBias').textContent = `${state.optimismBiasPct}%`;
    renderAll();
  });
  $('selWellbeing').addEventListener('change', (e) => {
    state.includeWellbeing = e.target.value === 'yes';
    renderAll();
  });

  list.addEventListener('change', () => {
    state.activeIds = [...list.querySelectorAll('input[type="checkbox"]:checked')].map((cb) => cb.dataset.int);
    renderAll();
  });

  $('btnAll4').addEventListener('click', () => {
    state.activeIds = INTERVENTIONS.map((i) => i.id);
    list.querySelectorAll('input[type="checkbox"]').forEach((cb) => { cb.checked = true; });
    renderAll();
  });
  $('btnFiscalOnly').addEventListener('click', () => {
    state.includeWellbeing = !state.includeWellbeing;
    $('selWellbeing').value = state.includeWellbeing ? 'yes' : 'no';
    renderAll();
  });
}

function renderSvg(yearly) {
  const svg = $('preventionSvg');
  const W = 680;
  const H = 275;
  const padL = 62;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxV = Math.max(500000, ...yearly.map((d) => Math.max(d.cashable + d.nonCashable + d.wellbeing, d.inactionDamage)));
  const yMax = Math.ceil((maxV * 1.15) / 500000) * 500000;
  const yOf = (v) => padT + plotH - (v / yMax) * plotH;
  const stepW = plotW / yearly.length;

  let grid = '';
  for (let i = 0; i <= 4; i++) {
    const val = (yMax * i) / 4;
    const y = yOf(val);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E1EAE7" stroke-dasharray="3,3" />`;
    grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#4A555C" font-size="10.5" font-family="sans-serif">£${(val / 1e6).toFixed(1)}m</text>`;
  }

  let bars = '';
  const linePts = [];
  yearly.forEach((d, idx) => {
    const bx = padL + idx * stepW + stepW * 0.18;
    const bw = Math.max(10, stepW * 0.62);
    const cx = bx + bw / 2;

    const y0 = yOf(0);
    const y1 = yOf(d.cashable);
    const y2 = yOf(d.cashable + d.nonCashable);
    const y3 = yOf(d.cashable + d.nonCashable + d.wellbeing);

    bars += `<rect x="${bx.toFixed(1)}" y="${y1.toFixed(1)}" width="${bw.toFixed(1)}" height="${(y0 - y1).toFixed(1)}" fill="#00293E" />`;
    bars += `<rect x="${bx.toFixed(1)}" y="${y2.toFixed(1)}" width="${bw.toFixed(1)}" height="${(y1 - y2).toFixed(1)}" fill="#04667B" />`;
    if (d.wellbeing > 0) {
      bars += `<rect x="${bx.toFixed(1)}" y="${y3.toFixed(1)}" width="${bw.toFixed(1)}" height="${(y2 - y3).toFixed(1)}" rx="2" fill="#00612F" />`;
    }
    linePts.push(`${cx.toFixed(1)},${yOf(d.inactionDamage).toFixed(1)}`);
    if (yearly.length <= 10 || idx % 2 === 0) {
      bars += `<text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#4A555C" font-size="10.5" font-family="sans-serif">${d.year}</text>`;
    }
  });

  const inactionPath = linePts.length ? `<polyline points="${linePts.join(' ')}" fill="none" stroke="#7A5600" stroke-width="2.6" stroke-dasharray="6,4" />` : '';
  const dots = linePts.map((pt) => {
    const [x, y] = pt.split(',');
    return `<circle cx="${x}" cy="${y}" r="3.2" fill="#7A5600" stroke="#FFFFFF" stroke-width="1.2" />`;
  }).join('');

  svg.innerHTML = `<rect x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF" />${grid}${bars}${inactionPath}${dots}`;
}

function renderAll() {
  const res = evaluatePreventionEconomics({
    archetypeId: state.archetypeId,
    activeIds: state.activeIds,
    horizonYears: state.horizonYears,
    includeWellbeing: state.includeWellbeing,
    optimismBiasPct: state.optimismBiasPct
  });

  $('kpiTotalBcr').textContent = `${res.totalBcr.toFixed(2)} : 1`;
  $('kpiFiscalBcr').textContent = `Fiscal-only BCR: ${res.fiscalBcr.toFixed(2)} : 1`;
  $('kpiTotalBen').textContent = fmtGbp(res.pvTotalBenefitsGbp);
  $('kpiNpv').textContent = `NPV: ${res.npvGbp >= 0 ? '+' : '-'}${fmtGbp(Math.abs(res.npvGbp))}`;
  $('kpiInaction').textContent = fmtGbp(res.pvInactionCostGbp);
  $('kpiMismatch').textContent = `${res.wrongPocketIndex.toFixed(1)} pts`;

  renderSvg(res.yearly);

  const tot = Math.max(1, res.pvTotalBenefitsGbp);
  const tiers = [
    { label: '1. Cashable Fiscal Savings', val: res.pvCashableGbp, color: '#00293E' },
    { label: '2. Non-Cashable Capacity', val: res.pvNonCashableGbp, color: '#04667B' },
    { label: '3. Wider Economic & WELLBY', val: res.pvWellbeingGbp, color: '#00612F' }
  ];
  $('tierBars').innerHTML = tiers.map((t) => {
    const pct = Math.round((t.val / tot) * 1000) / 10;
    return `
      <div class="bar-row">
        <strong>${esc(t.label)}</strong>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, pct)}%;background:${t.color};"></div></div>
        <span class="num"><strong>${fmtGbp(t.val)}</strong> (${pct}%)</span>
      </div>
    `;
  }).join('');

  // Tab 2 Distribution Table
  $('distTableBody').innerHTML = res.distribution.map((d) => {
    const pill = d.wrongPocketGapPp < -10
      ? `<span class="pill pill-fail">Net Payer (${d.wrongPocketGapPp} pp)</span>`
      : d.wrongPocketGapPp > 10
        ? `<span class="pill pill-oak">Net Beneficiary (+${d.wrongPocketGapPp} pp)</span>`
        : `<span class="pill pill-teal">Balanced (${d.wrongPocketGapPp > 0 ? '+' : ''}${d.wrongPocketGapPp} pp)</span>`;
    return `
      <tr>
        <td><strong>${esc(d.label)}</strong></td>
        <td class="num">${fmtGbp(d.pvCostGbp)}</td>
        <td class="num">${d.costSharePct.toFixed(1)}%</td>
        <td class="num"><strong>${fmtGbp(d.pvBenefitGbp)}</strong></td>
        <td class="num">${d.benefitSharePct.toFixed(1)}%</td>
        <td class="num">${d.netFiscalPositionGbp >= 0 ? '+' : '-'}${fmtGbp(Math.abs(d.netFiscalPositionGbp))}</td>
        <td>${pill}</td>
      </tr>
    `;
  }).join('');
}

function renderEvidence() {
  const q = ($('inpDomainSearch').value || '').trim().toLowerCase();
  const str = $('selStrength').value;
  const rows = EVIDENCE_DOMAINS.filter((d) => {
    if (str !== 'all' && !d.strength.startsWith(str)) return false;
    if (q && !`${d.id} ${d.domain} ${d.pathway} ${d.cashableMetric} ${d.widerMetric} ${d.limitations}`.toLowerCase().includes(q)) return false;
    return true;
  });

  $('evidenceTableBody').innerHTML = rows.map((d) => `
    <tr>
      <td><strong>${esc(d.id)}</strong></td>
      <td><strong>${esc(d.domain)}</strong></td>
      <td>${esc(d.pathway)}</td>
      <td><strong>Cashable:</strong> ${esc(d.cashableMetric)}<br><span class="muted"><strong>Wider:</strong> ${esc(d.widerMetric)}</span></td>
      <td><span class="pill ${d.strength.startsWith('High') ? 'pill-oak' : 'pill-ochre'}">${esc(d.strength)}</span><br><span class="muted">${esc(d.limitations)}</span></td>
    </tr>
  `).join('') || '<tr><td colspan="5">No matching domains.</td></tr>';

  $('csvPreview').textContent = exportDomainsToCsv(rows).split('\r\n').slice(0, 5).join('\n');
}

function initEvidenceTab() {
  $('inpDomainSearch').addEventListener('input', renderEvidence);
  $('selStrength').addEventListener('change', renderEvidence);
  $('btnExportCsv').addEventListener('click', () => {
    const blob = new Blob([exportDomainsToCsv(EVIDENCE_DOMAINS)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'nature_towns_cities_6_domains_owasp_safe.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  renderEvidence();
}

function initGovTab() {
  $('txtEvidenceJson').value = JSON.stringify({
    schema_version: 'ntc-prevention-v1',
    case_studies: [
      { intervention_id: 'I01', archetype_id: 'northern_town', annual_cashable_gbp: 265000 },
      { intervention_id: 'I03', archetype_id: 'inner_city_borough', annual_cashable_gbp: 320000 }
    ]
  }, null, 2);

  function checkJson() {
    const out = $('jsonResult');
    try {
      const parsed = JSON.parse($('txtEvidenceJson').value);
      const res = validatePreventionPayload(parsed);
      out.className = `result-banner ${res.valid ? 'res-pass' : 'res-fail'}`;
      out.textContent = res.valid
        ? `PASS — Valid aggregate evidence JSON (${parsed.case_studies.length} case studies, 0 nested PII leaks, depth <= 16).`
        : `BLOCKED — ${res.errors.join(' | ')}`;
    } catch (e) {
      out.className = 'result-banner res-fail';
      out.textContent = `JSON Parse Error: ${e.message}`;
    }
  }
  $('btnValJson').addEventListener('click', checkJson);
  $('btnTestPii').addEventListener('click', () => {
    $('txtEvidenceJson').value = JSON.stringify({
      schema_version: 'ntc-prevention-v1',
      case_studies: [{
        intervention_id: 'I03',
        archetype_id: 'northern_town',
        annual_cashable_gbp: 320000,
        cohort: { referral: { nhs_number: '999-123-4567', patient_name: 'Redacted' } }
      }]
    }, null, 2);
    checkJson();
  });

  function checkPath() {
    const res = validatePreventionPath($('inpEvPath').value);
    const out = $('pathResult');
    out.className = `result-banner ${res.allowed ? 'res-pass' : 'res-fail'}`;
    out.textContent = `${res.code}: ${res.reason}${res.normalized ? ` (${res.normalized})` : ''}`;
  }
  $('btnValPath').addEventListener('click', checkPath);
  $('btnTestDouble').addEventListener('click', () => {
    $('inpEvPath').value = 'ntc_evidence/nhs/%252e%252e/patients.csv';
    checkPath();
  });

  $('wcagTableBody').innerHTML = NT_PALETTE_TOKENS.map((t) => {
    const r = computeContrastRatio(t.fg, t.bg);
    const ok = r >= t.minRatio;
    return `
      <tr>
        <td><strong>${esc(t.token)}</strong></td>
        <td><span class="swatch" style="background:${t.fg};"></span><code>${t.fg}</code> on <span class="swatch" style="background:${t.bg};"></span><code>${t.bg}</code></td>
        <td class="num"><strong>${r.toFixed(2)}:1</strong></td>
        <td><span class="pill ${ok ? 'pill-oak' : 'pill-fail'}">${ok ? `PASS ${t.minLevel}` : 'FAIL'}</span></td>
      </tr>
    `;
  }).join('');
}

function renderCosting() {
  const c = calculateNtPricing({ vatMode: state.vatMode });
  $('costTotalDisplay').textContent = fmtGbp(c.totalInvoiced);
  $('costCapDisplay').textContent = `${fmtGbp(c.headroomUnderCap)} (${c.headroomPct}%) below £30k cap (${c.vatRate === 0 ? '£0 supplier VAT' : '+20% comp.'})`;

  const rows = c.schedule.map((r) => `
    <tr>
      <td><strong>${esc(r.code)}</strong></td>
      <td>${esc(r.title)}</td>
      <td>${esc(r.window)}</td>
      <td><span class="pill pill-teal">${esc(r.milestone)}</span></td>
      <td class="num">${r.days}d</td>
      <td class="num">${fmtGbp(r.costGbp)}</td>
      <td class="num">${r.pct.toFixed(2)}%</td>
    </tr>
  `);
  rows.push(`
    <tr class="tot-row">
      <td colspan="4">FIXED TOTAL (8-Week Study &bull; &pound;0 Upfront &bull; ${c.vatRate === 0 ? '£0 Supplier-Charged UK VAT — Outside UK VAT Scope' : `Excl. £${c.totalExclVat.toLocaleString('en-GB')} + 20% VAT £${c.supplierVat.toLocaleString('en-GB')}`})</td>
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

initSimulator();
initEvidenceTab();
initGovTab();
initCostTab();
renderAll();
