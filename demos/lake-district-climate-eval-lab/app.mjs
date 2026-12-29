import {
  LDF_PROGRAMME_META,
  PARTICIPATION_COHORTS,
  DECISION_TRACER_ITEMS,
  ATTRIBUTION_MATRIX,
  CONSENT_RECORDS,
  LDF_PALETTE_AUDIT,
  computeParticipationAnalysis,
  computeDecisionMetrics,
  filterConsentedOutputs,
  computeBudgetComparison,
  validateHandoverPath,
  validateUkGdprPayload,
  buildLdfBudgetCsv
} from './engine.mjs';

const state = {
  tab: 'equity',
  corridor: 'ALL',
  includeSmallGroups: false,
  decisionCorridor: 'ALL',
  horizon: 'ALL',
  consentPurpose: 'story',
  optionalCoFacDays: 0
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
  for (const t of ['equity', 'influence', 'attribution', 'consent']) {
    const active = t === id;
    document.getElementById(`tab-${t}`).setAttribute('aria-selected', String(active));
    document.getElementById(`panel-${t}`).classList.toggle('is-active', active);
  }
}

function renderStatic() {
  document.getElementById('partnerGrid').innerHTML = LDF_PROGRAMME_META.partners
    .map((p) => `<div class="partner-tile"><strong>${esc(p.name)}</strong><p>${esc(p.role)} &bull; <em>${esc(p.hubFocus)}</em></p></div>`)
    .join('');

  document.getElementById('wcagBody').innerHTML = LDF_PALETTE_AUDIT
    .map((p) => `<tr><td>${esc(p.token)}</td><td><span class="swatch" style="background:${esc(p.fg)}"></span><code>${esc(p.fg)}</code> on <span class="swatch" style="background:${esc(p.bg)}"></span><code>${esc(p.bg)}</code></td><td class="num"><strong>${p.ratio.toFixed(2)}:1</strong></td><td><span class="tag tag-moss">${esc(p.grade)}</span></td></tr>`)
    .join('');
}

function renderEquity() {
  const res = computeParticipationAnalysis(PARTICIPATION_COHORTS, state.corridor, state.includeSmallGroups);
  const visibleChartRows = res.rows.filter((r) => !r.suppressed);

  const rowH = 38;
  const topPad = 30;
  const w = 684;
  const labelW = 246;
  const barW = 342;
  const h = topPad + Math.max(1, visibleChartRows.length) * rowH + 12;

  const shortPartner = (name) => name
    .replace('Lake District National Park Authority', 'LDNPA')
    .replace('Lake District Foundation (Lead)', 'LDF (Lead)')
    .replace('West Cumbria Rivers Trust', 'West Cumbria RT')
    .replace('Creative Communities CIC', 'Creative Comm.');
  const shortCorridor = (c) => c.replace('Morecambe & North Lancashire', 'Morecambe & N. Lancs');

  const bars = visibleChartRows.map((r, i) => {
    const y = topPad + i * rowH;
    const rw = Math.min(barW, (r.returnPct / 100) * barW);
    const vw = Math.min(barW, (r.volPct / 100) * barW);
    const fillMain = r.transportOffered ? '#1E5631' : '#853D10';
    return `
      <text x="6" y="${y + 13}" font-size="11.2" font-weight="700" fill="#17252E">${esc(shortCorridor(r.corridor))} (${esc(r.id)})</text>
      <text x="6" y="${y + 27}" font-size="10.2" fill="#425460">${esc(shortPartner(r.partner))} &bull; ${r.transportOffered ? 'Transport' : 'No Transport'}</text>
      <rect x="${labelW}" y="${y + 2}" width="${barW}" height="12" rx="3" fill="#EAE5DC"/>
      <rect x="${labelW}" y="${y + 2}" width="${rw.toFixed(1)}" height="12" rx="3" fill="${fillMain}"/>
      <text x="${labelW + barW + 8}" y="${y + 12}" font-size="11" font-weight="700" fill="${fillMain}">${r.returnPct}% Return</text>
      <rect x="${labelW}" y="${y + 17}" width="${barW}" height="10" rx="3" fill="#EAE5DC"/>
      <rect x="${labelW}" y="${y + 17}" width="${vw.toFixed(1)}" height="10" rx="3" fill="#16384C"/>
      <text x="${labelW + barW + 8}" y="${y + 26}" font-size="10.5" fill="#16384C">${r.volPct}% Vol.</text>
    `;
  }).join('');

  document.getElementById('equitySvgBox').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <rect x="6" y="7" width="12" height="10" rx="2" fill="#1E5631"/>
      <text x="23" y="16" font-size="11.2" font-weight="700" fill="#1E5631">Return % (Transport Offered)</text>
      <rect x="208" y="7" width="12" height="10" rx="2" fill="#853D10"/>
      <text x="225" y="16" font-size="11.2" font-weight="700" fill="#853D10">Return % (No Transport)</text>
      <rect x="392" y="7" width="12" height="10" rx="2" fill="#16384C"/>
      <text x="409" y="16" font-size="11.2" font-weight="700" fill="#16384C">Progressed to Volunteering %</text>
      ${bars}
    </svg>`;

  const liftText = res.transportLiftPp > 0
    ? `<strong>Illustrative Q1 Transport Lift:</strong> Sessions with community transport show <strong>${res.busReturnPct}%</strong> repeat attendance vs. <strong>${res.noBusReturnPct}%</strong> without transport (<strong>+${res.transportLiftPp} pp</strong> lift).`
    : `<strong>Corridor View:</strong> Tracking <strong>${res.totalFirst}</strong> first-time participants, <strong>${res.totalVol}</strong> active volunteers, and <strong>${res.totalTrainees}</strong> paid traineeship placements.`;
  const suppNote = res.suppressedCount > 0
    ? ` <strong>UK GDPR n &lt; 10 Guard:</strong> ${res.suppressedCount} micro-cohort suppressed in public view.`
    : '';
  document.getElementById('equityCallout').innerHTML = liftText + suppNote;

  document.getElementById('equityTableBody').innerHTML = res.rows.map((r) => `
    <tr>
      <td><strong>${esc(r.group)}</strong><br/><span style="font-size:11.8px;color:#425460;">${esc(r.corridor)} &bull; ${esc(r.partner)}</span></td>
      <td>${r.transportOffered ? '<span class="tag tag-moss">Offered</span>' : '<span class="tag tag-ochre">None</span>'}</td>
      <td class="num"><strong>${esc(r.displayFirst)}</strong></td>
      <td class="num">${esc(r.displayReturnPct)}</td>
      <td class="num">${esc(r.displayVolPct)}</td>
      <td>${esc(r.missingSignal)}</td>
    </tr>`).join('');
}

function renderInfluence() {
  const res = computeDecisionMetrics(DECISION_TRACER_ITEMS, state.decisionCorridor);
  document.getElementById('decisionMetricsGrid').innerHTML = `
    <div class="m-card"><b>${res.total}</b><span>Traced Resident &amp; Youth Ideas</span></div>
    <div class="m-card moss"><b>${res.closedLoopPct}%</b><span>Closed-Loop Explained Back (${res.closedLoopCount}/${res.total})</span></div>
    <div class="m-card ochre"><b>${res.youthLedPct}%</b><span>Young-Adult Initiated Decisions (${res.youthLedCount}/${res.total})</span></div>
  `;

  document.getElementById('decisionTableBody').innerHTML = res.rows.map((d) => {
    const cls = d.stage.startsWith('Adopted') ? 'tag-moss' : d.stage.startsWith('Adapted') ? 'tag-slate' : d.stage.startsWith('Declined') ? 'tag-ochre' : 'tag-danger';
    return `
      <tr>
        <td><code>${esc(d.id)}</code></td>
        <td><strong>${esc(d.originator)}</strong><br/><span style="font-size:11.8px;color:#425460;">${esc(d.corridor)}</span></td>
        <td>${esc(d.suggestion)}</td>
        <td><span class="tag ${cls}">${esc(d.stage)}</span></td>
        <td><strong>Action (${esc(d.partnerOwner)}):</strong> ${esc(d.partnershipAction)}<br/><span style="font-size:11.8px;color:#425460;"><strong>Feedback:</strong> ${esc(d.explanationChannel)}</span></td>
      </tr>`;
  }).join('');
}

function renderAttribution() {
  const rows = ATTRIBUTION_MATRIX.filter((a) => state.horizon === 'ALL' || a.horizon === state.horizon);
  document.getElementById('attributionTableBody').innerHTML = rows.map((a) => {
    const cls = a.horizon.startsWith('Direct') ? 'tag-moss' : a.horizon.startsWith('Early') ? 'tag-slate' : 'tag-ochre';
    return `
      <tr>
        <td><strong>${esc(a.domain)}</strong><br/><span style="font-size:11.8px;color:#425460;">${esc(a.partner)}</span></td>
        <td><span class="tag ${cls}">${esc(a.horizon)}</span></td>
        <td>${esc(a.observableIndicator)}</td>
        <td><strong>Yrs 1&ndash;2 Scope:</strong> ${esc(a.attributionClaim)}<br/><span style="font-size:11.8px;color:#853D10;"><strong>Lag Boundary:</strong> ${esc(a.lagCaveat)}</span></td>
      </tr>`;
  }).join('');
}

function renderConsentLedger() {
  const visible = filterConsentedOutputs(CONSENT_RECORDS, state.consentPurpose);
  const blocked = CONSENT_RECORDS.length - visible.length;
  const label = state.consentPurpose === 'aggregate'
    ? 'Aggregate Monitoring Counts'
    : state.consentPurpose === 'story'
      ? 'Public Case Study / Plain-English Story'
      : 'Named Photograph + Public Story';

  document.getElementById('consentBanner').innerHTML =
    `<strong>Channel: ${esc(label)}</strong> &bull; Cleared <strong>${visible.length}</strong> record(s); ` +
    `<strong>${blocked}</strong> record(s) fail-closed blocked (withdrawn or missing separate story/image permission).`;

  document.getElementById('consentTableBody').innerHTML = visible.length
    ? visible.map((r) => `<tr><td><code>${esc(r.ref)}</code></td><td>${esc(r.channel)}</td><td>${esc(r.publicSummary)}</td></tr>`).join('')
    : '<tr><td colspan="3"><em>No records hold explicit permission for this channel.</em></td></tr>';
}

function renderBudget() {
  const b = computeBudgetComparison(undefined, state.optionalCoFacDays);
  document.getElementById('coFacVal').textContent = String(state.optionalCoFacDays);

  document.getElementById('budgetSummaryGrid').innerHTML = `
    <div class="m-card moss"><b>&pound;${b.ourConfiguredTotalGbp.toLocaleString()}</b><span>NhanNT Studio Total (&pound;${b.yr1TotalGbp.toLocaleString()} Yr1 + &pound;${b.yr2TotalGbp.toLocaleString()} Yr2 + &pound;${b.optionalLocalCoFacGbp.toLocaleString()} opt.)</span></div>
    <div class="m-card"><b>&pound;${b.savingsVsCapGbp.toLocaleString()}</b><span>Direct Budget Headroom Below &pound;20,000 Cap</span></div>
    <div class="m-card ochre"><b>+&pound;${b.netExtraDeliveryGbp.toLocaleString()}</b><span>More Net Delivery vs. 20% VAT Agency at &pound;20k Cap</span></div>
  `;

  const maxV = 20000;
  const w1 = (b.ourConfiguredTotalGbp / maxV) * 355;
  const w2Net = (b.vatAgencyNetDeliveryGbp / maxV) * 355;
  const w2Vat = (b.vatLostToHmrcGbp / maxV) * 355;

  document.getElementById('budgetSvgBox').innerHTML = `
    <svg viewBox="0 0 600 108" aria-hidden="true">
      <text x="6" y="24" font-size="11.8" font-weight="700" fill="#1E5631">NhanNT Studio (0% UK VAT)</text>
      <text x="6" y="39" font-size="10.2" fill="#425460">100% goes to eval + access</text>
      <rect x="176" y="13" width="${w1.toFixed(1)}" height="24" rx="4" fill="#1E5631"/>
      <text x="${(182 + w1).toFixed(1)}" y="30" font-size="11.8" font-weight="800" fill="#1E5631">&pound;${b.ourConfiguredTotalGbp.toLocaleString()}</text>

      <text x="6" y="72" font-size="11.8" font-weight="700" fill="#16384C">20% VAT UK Consultancy</text>
      <text x="6" y="87" font-size="10.2" fill="#425460">&pound;16,667 net + &pound;3,333 VAT</text>
      <rect x="176" y="61" width="${w2Net.toFixed(1)}" height="24" rx="4" fill="#16384C"/>
      <rect x="${(176 + w2Net).toFixed(1)}" y="61" width="${w2Vat.toFixed(1)}" height="24" rx="4" fill="#853D10"/>
      <text x="${(182 + w2Net + w2Vat).toFixed(1)}" y="78" font-size="11.8" font-weight="800" fill="#853D10">&pound;20,000</text>
    </svg>`;
}

function runQaProbe() {
  const mode = document.getElementById('qaProbeSelect').value;
  let result;
  if (mode === 'clean') {
    result = { probe: 'Clean Anonymised Record', verdict: validateUkGdprPayload({ ref: 'LDF-PART-101', corridor: 'Barrow-in-Furness', returned: true }) };
  } else if (mode === 'postcode') {
    result = { probe: 'UK Postcode Leak', verdict: validateUkGdprPayload({ ref: 'LDF-PART-109', note: 'Lives near LA9 7RL' }) };
  } else if (mode === 'mobile') {
    result = { probe: 'UK Mobile Number Leak', verdict: validateUkGdprPayload({ ref: 'LDF-PART-110', note: 'Call 07497 816091' }) };
  } else if (mode === 'proto') {
    const evil = JSON.parse('{"__proto__":{"admin":true},"ref":"LDF-1"}');
    result = { probe: 'Prototype Pollution Payload', verdict: validateUkGdprPayload(evil) };
  } else {
    result = { probe: 'Handover Path Traversal', verdict: validateHandoverPath('reports/%2e%2e%2fsecret.csv') };
  }
  document.getElementById('qaOutput').textContent = JSON.stringify(result, null, 2);
}

function downloadBudgetCsv() {
  const csv = buildLdfBudgetCsv();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'lake_district_evaluation_2yr_budget.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function init() {
  document.getElementById('consentPurposeSelect').value = state.consentPurpose;
  renderStatic();
  renderEquity();
  renderInfluence();
  renderAttribution();
  renderConsentLedger();
  renderBudget();
  runQaProbe();

  for (const id of ['equity', 'influence', 'attribution', 'consent']) {
    document.getElementById(`tab-${id}`).addEventListener('click', () => setTab(id));
  }
  document.getElementById('corridorSelect').addEventListener('change', (e) => { state.corridor = e.target.value; renderEquity(); });
  document.getElementById('disclosureMode').addEventListener('change', (e) => { state.includeSmallGroups = e.target.value === 'internal'; renderEquity(); });
  document.getElementById('decisionCorridorSelect').addEventListener('change', (e) => { state.decisionCorridor = e.target.value; renderInfluence(); });
  document.getElementById('horizonSelect').addEventListener('change', (e) => { state.horizon = e.target.value; renderAttribution(); });
  document.getElementById('consentPurposeSelect').addEventListener('change', (e) => { state.consentPurpose = e.target.value; renderConsentLedger(); });
  document.getElementById('coFacRange').addEventListener('input', (e) => { state.optionalCoFacDays = Number(e.target.value); renderBudget(); });
  document.getElementById('qaProbeSelect').addEventListener('change', runQaProbe);
  document.getElementById('runProbeBtn').addEventListener('click', runQaProbe);
  document.getElementById('exportBudgetCsvBtn').addEventListener('click', downloadBudgetCsv);
}

init();
