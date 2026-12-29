import {
  FLEXFLATS_META,
  SERVICE_MODELS,
  BOROUGHS,
  COMB_DIAGNOSTICS,
  COMMERCIAL_LINE_ITEMS,
  RELONDON_PALETTE_AUDIT,
  computePilotBreakdown,
  evaluateIncentiveCompliance,
  computeCommercialSummary,
  validateDeliverablePath,
  validateResidentDataset,
  buildFlexFlatsCommercialCsv
} from './engine.mjs';

const state = {
  tab: 'pilot',
  borough: 'ALL',
  model: 'ALL',
  voucherGbp: 30,
  payoutType: 'generic_voucher'
};

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setTab(id) {
  state.tab = id;
  for (const t of ['pilot', 'comb', 'ai', 'budget']) {
    const active = t === id;
    document.getElementById(`tab-${t}`).setAttribute('aria-selected', String(active));
    document.getElementById(`panel-${t}`).classList.toggle('is-active', active);
  }
}

function renderStatic() {
  document.getElementById('contextList').innerHTML = FLEXFLATS_META.londonContext
    .map((c, idx) => `
      <div class="info-tile ${idx === 1 ? 'teal' : idx === 3 ? 'amber' : ''}">
        <strong>${esc(c.metric)}</strong>
        <p>${esc(c.label)}</p>
      </div>`)
    .join('');

  document.getElementById('boroughNotesList').innerHTML = BOROUGHS
    .map((b) => `
      <div class="info-tile teal">
        <strong>${esc(b.name)} &mdash; ${b.mappedFlats} flats (${b.blocks} blocks / ${b.sites} sites)</strong>
        <p>${esc(b.note)}</p>
      </div>`)
    .join('');

  document.getElementById('combMatrixList').innerHTML = COMB_DIAGNOSTICS
    .map((c, idx) => `
      <div class="info-tile ${idx === 1 ? 'teal' : idx === 3 ? 'amber' : ''}">
        <strong>${esc(c.cluster)} &nbsp; <span class="tag ${idx === 3 ? 'tag-amber' : 'tag-teal'}">${esc(c.combDomain)}</span></strong>
        <p>${esc(c.rqFocus)}<br/><em>Indicator:</em> ${esc(c.fieldIndicator)}</p>
      </div>`)
    .join('');

  document.getElementById('quotaTableBody').innerHTML = SERVICE_MODELS
    .map((m) => {
      const bal = m.id === 'M2' ? '0 / 4 / 5' : '3–4 / 2–3 / 3';
      return `<tr><td><strong>${esc(m.id)}</strong>: ${esc(m.inHome)} &rarr; ${esc(m.communal)}</td><td class="num"><strong>${m.illustrativeInterviewQuota}</strong></td><td><code>${bal}</code></td><td>${esc(m.keyCombFocus)}</td></tr>`;
    })
    .join('');

  const comm = computeCommercialSummary();
  document.getElementById('budgetCards').innerHTML = `
    <div class="m-card forest"><b>&pound;${comm.totalFixedGbp.toLocaleString()}</b><span>Total Fixed Fee (0% UK VAT)</span></div>
    <div class="m-card"><b>&pound;${comm.headroomGbp.toLocaleString()}</b><span>Under &pound;55k Cap (&minus;${comm.headroomPct}%)</span></div>
    <div class="m-card amber"><b>&pound;${comm.incentivesGbp.toLocaleString()}</b><span>Separate Vouchers (45 &times; &pound;30)</span></div>
  `;

  document.getElementById('commercialTableBody').innerHTML = COMMERCIAL_LINE_ITEMS
    .map((r) => `<tr><td><strong>${esc(r.code)}</strong>: ${esc(r.phase)}<br/><span style="font-size:11.6px;color:#3B4C45;">${esc(r.category)} &bull; ${esc(r.timing)}</span></td><td class="num">${r.days ? `${r.days}d` : '&mdash;'}</td><td class="num"><strong>&pound;${r.amountGbp.toLocaleString()}</strong></td></tr>`)
    .join('') +
    `<tr style="background:#E6F3EC;font-weight:700;"><td><strong>TOTAL ALL-INCLUSIVE FIXED PRICE (0% Supplier UK VAT vs. &pound;55,000 Cap)</strong></td><td class="num"><strong>${comm.professionalDays}d</strong></td><td class="num"><strong>&pound;${comm.totalFixedGbp.toLocaleString()}</strong></td></tr>`;

  document.getElementById('wcagAuditBody').innerHTML = RELONDON_PALETTE_AUDIT
    .map((p) => `<tr><td>${esc(p.token)}</td><td><span class="swatch" style="background:${esc(p.fg)}"></span><code>${esc(p.fg)}</code> on <span class="swatch" style="background:${esc(p.bg)}"></span><code>${esc(p.bg)}</code></td><td class="num"><strong>${p.ratio.toFixed(2)}:1</strong></td><td><span class="tag tag-forest">${esc(p.grade)}</span></td></tr>`)
    .join('');
}

function renderPilot() {
  const res = computePilotBreakdown(state.borough, state.model);
  const maxFlats = Math.max(100, ...res.rows.map((r) => r.flats));
  const rowH = 38;
  const topPad = 28;
  const w = 684;
  const labelW = 248;
  const barW = 328;
  const h = topPad + Math.max(1, res.rows.length) * rowH + 10;

  const shortLabel = (m) => `${m.id}: ${m.inHome.replace('Branded single-use sacks', 'Branded sacks').replace('Provided reusable bag', 'Reusable bag').replace('Loose / resident own bag', 'Loose/own bag')} -> ${m.communal.includes('240L') ? 'New 240L' : 'Exist. DMR'}`;

  const bars = res.rows.map((r, i) => {
    const y = topPad + i * rowH;
    const fw = r.flats > 0 ? Math.max(4, (r.flats / maxFlats) * barW) : 0;
    const rw = r.expectedResponses > 0 ? Math.max(4, (r.expectedResponses / maxFlats) * barW) : 0;
    const respLabel = r.flats === 0
      ? 'N/A in borough'
      : r.smallCellSuppressed
        ? `${r.expectedResponses} (n<10 masked)`
        : `${r.expectedResponses} target (${r.ci.p}%)`;
    return `
      <text x="6" y="${y + 13}" font-size="11.2" font-weight="700" fill="#141D1A">${esc(shortLabel(r))}</text>
      <text x="6" y="${y + 26}" font-size="10" fill="#3B4C45">P2 Quota: ${r.interviews} interviews &bull; ${r.flats} flats</text>
      <rect x="${labelW}" y="${y + 3}" width="${barW}" height="10" rx="3" fill="#E6ECE6"/>
      <rect x="${labelW}" y="${y + 3}" width="${fw.toFixed(1)}" height="10" rx="3" fill="#0F4359"/>
      <text x="${labelW + barW + 8}" y="${y + 12}" font-size="10.5" font-weight="700" fill="#0F4359">${r.flats} flats</text>
      <rect x="${labelW}" y="${y + 17}" width="${barW}" height="10" rx="3" fill="#E6ECE6"/>
      <rect x="${labelW}" y="${y + 17}" width="${rw.toFixed(1)}" height="10" rx="3" fill="#124E33"/>
      <text x="${labelW + barW + 8}" y="${y + 26}" font-size="10.5" font-weight="700" fill="#124E33">${esc(respLabel)}</text>
    `;
  }).join('');

  document.getElementById('pilotSvgBox').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <rect x="6" y="6" width="12" height="10" rx="2" fill="#0F4359"/>
      <text x="23" y="15" font-size="11.2" font-weight="700" fill="#0F4359">Verbatim ITT Table 1 Flats</text>
      <rect x="214" y="6" width="12" height="10" rx="2" fill="#124E33"/>
      <text x="231" y="15" font-size="11.2" font-weight="700" fill="#124E33">Illustrative Phase 1 2-Wave Survey Target (Pre-Fieldwork)</text>
      ${bars}
    </svg>`;

  const bName = state.borough === 'ALL' ? 'All 3 Partner Boroughs' : BOROUGHS.find((b) => b.id === state.borough)?.name || state.borough;
  document.getElementById('pilotCallout').innerHTML =
    `<strong>Selection (${esc(bName)}):</strong> <strong>${res.totalFlats.toLocaleString()}</strong> mapped flats &rarr; ` +
    `<strong>${res.totalExpectedResponses}</strong> illustrative P1 responses (<strong>${res.overallCi.p}%</strong>, Wilson 95% CI ` +
    `<code>${res.overallCi.low}%&ndash;${res.overallCi.high}%</code>) &bull; <strong>${res.totalInterviews}</strong> P2 online interviews.`;

  document.getElementById('pilotTableBody').innerHTML = res.rows
    .map((r) => {
      const ciTxt = r.flats === 0
        ? '&mdash;'
        : r.smallCellSuppressed
          ? '<span class="tag tag-amber">Masked (n &lt; 10)</span>'
          : `<code>${r.ci.low}%&ndash;${r.ci.high}%</code>`;
      return `<tr><td><strong>${esc(r.name)}</strong></td><td class="num">${r.flats}</td><td class="num">${r.flats ? `${r.expectedResponses} (${r.ci.p}%)` : '&mdash;'}</td><td class="num">${ciTxt}</td><td class="num"><strong>${r.interviews}</strong></td></tr>`;
    })
    .join('');
}

function renderIncentiveGuard() {
  const res = evaluateIncentiveCompliance({
    voucherGbp: state.voucherGbp,
    payoutType: state.payoutType,
    interviews: 45
  });
  const el = document.getElementById('incentiveBanner');
  el.className = `callout ${res.compliant ? 'forest' : 'amber'}`;
  if (res.compliant) {
    el.innerHTML = `<strong>COMPLIANT (MRS &amp; ITT Sec. 6/8):</strong> <strong>45</strong> completed online interviews &times; <strong>&pound;${res.voucherGbp.toFixed(2)}</strong> generic voucher = <strong>&pound;${res.totalCostGbp.toLocaleString()}</strong> total (strictly <code>&le;&pound;35</code> cap, <code>&pound;0</code> cash, post-completion issue).`;
  } else {
    el.innerHTML = `<strong>FAIL-CLOSED GUARD TRIGGERED:</strong> ${res.reasons.map(esc).join(' ')}`;
  }
}

function runProbe() {
  const mode = document.getElementById('gdprProbeSelect').value;
  let result;
  if (mode === 'clean') {
    result = { probe: 'Clean Tokenised Survey Row', verdict: validateResidentDataset({ ref: 'FF-LEW-M4-042', borough: 'Lewisham', model: 'M4', combTheme: 'Opportunity-BinDistance' }) };
  } else if (mode === 'postcode') {
    result = { probe: 'Full UK Postcode in Export', verdict: validateResidentDataset({ ref: 'FF-19', note: 'Delivered to SE13 6AA lobby' }) };
  } else if (mode === 'flat') {
    result = { probe: 'Identifiable Flat Address', verdict: validateResidentDataset({ ref: 'FF-27', quote: 'Lives at Flat 14B high-rise' }) };
  } else if (mode === 'mobile') {
    result = { probe: 'UK Mobile in Transcript', verdict: validateResidentDataset({ ref: 'FF-31', note: 'Callback 07700 900123' }) };
  } else if (mode === 'proto') {
    result = { probe: 'Prototype Pollution Payload', verdict: validateResidentDataset(JSON.parse('{"__proto__":{"admin":true},"ref":"FF-1"}')) };
  } else {
    result = { probe: 'Deliverable Path Traversal', verdict: validateDeliverablePath('reports/%2e%2e%2fraw.csv') };
  }
  document.getElementById('gdprQaOut').textContent = JSON.stringify(result, null, 2);
}

function downloadCsv() {
  const csv = buildFlexFlatsCommercialCsv();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'relondon_flexflats_2026-27_03_commercial_breakdown.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function init() {
  renderStatic();
  renderPilot();
  renderIncentiveGuard();
  runProbe();

  for (const id of ['pilot', 'comb', 'ai', 'budget']) {
    document.getElementById(`tab-${id}`).addEventListener('click', () => setTab(id));
  }
  document.getElementById('boroughSelect').addEventListener('change', (e) => { state.borough = e.target.value; renderPilot(); });
  document.getElementById('modelSelect').addEventListener('change', (e) => { state.model = e.target.value; renderPilot(); });
  document.getElementById('voucherValSelect').addEventListener('change', (e) => { state.voucherGbp = Number(e.target.value); renderIncentiveGuard(); });
  document.getElementById('payoutTypeSelect').addEventListener('change', (e) => { state.payoutType = e.target.value; renderIncentiveGuard(); });
  document.getElementById('gdprProbeSelect').addEventListener('change', runProbe);
  document.getElementById('runGdprProbeBtn').addEventListener('click', runProbe);
  document.getElementById('exportCommercialCsvBtn').addEventListener('click', downloadCsv);
}

init();
