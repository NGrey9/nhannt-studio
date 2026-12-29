import {
  BREAKTHROUGH_META,
  DPDP_GAP_DOMAINS,
  ADOLESCENT_CONSENT_RECORDS,
  ROPA_INVENTORY,
  BREAKTHROUGH_PALETTE_AUDIT,
  computeReadinessSummary,
  filterDpdpConsentedRecords,
  computeCommercialSummary,
  validateRopaExportPath,
  validateDpdpRecord,
  buildDpdpRoadmapCsv
} from './engine.mjs';

const state = {
  tab: 'gaps',
  severityFilter: 'ALL',
  consentChannel: 'story',
  trackingEnabled: false
};

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sevTag(s) {
  if (s === 'Critical') return '<span class="tag tag-crimson">Critical</span>';
  if (s === 'High') return '<span class="tag tag-amber">High</span>';
  return '<span class="tag tag-indigo">Medium</span>';
}

function setTab(id) {
  state.tab = id;
  for (const t of ['gaps', 'minors', 'ropa', 'qa']) {
    const active = t === id;
    document.getElementById(`tab-${t}`).setAttribute('aria-selected', String(active));
    document.getElementById(`panel-${t}`).classList.toggle('is-active', active);
  }
}

function renderStatic() {
  document.getElementById('liveAuditList').innerHTML = BREAKTHROUGH_META.liveWebsiteAuditDec29
    .map((a) => `
      <div class="audit-tile ${a.severity === 'Medium' ? 'amber' : ''}">
        <strong>${esc(a.page)} &nbsp; ${sevTag(a.severity)} &nbsp; <code>${esc(a.dpdpRef)}</code></strong>
        <p>${esc(a.finding)}</p>
      </div>`)
    .join('');

  document.getElementById('ropaTableBody').innerHTML = ROPA_INVENTORY
    .map((r) => `<tr><td><code>${esc(r.id)}</code></td><td><strong>${esc(r.functionName)}</strong></td><td>${esc(r.dataSubjects)}<br/><span style="font-size:11.8px;color:#43515E;">${esc(r.sourceFormat)}</span></td><td>${esc(r.lawfulBasis)}</td><td>${esc(r.role)}</td><td>${esc(r.retention)}</td></tr>`)
    .join('');

  const comm = computeCommercialSummary();
  document.getElementById('budgetCards').innerHTML = `
    <div class="m-card crimson"><b>$${comm.totalUsd.toLocaleString()}</b><span>Fixed 10-Week Fee (${comm.totalDays}d @ $450)</span></div>
    <div class="m-card"><b>~&#8377;${comm.indicativeInrLakh}L</b><span>Indicative INR (@ &#8377;85/$ &bull; 0% GST)</span></div>
    <div class="m-card forest"><b>9 Deliverables</b><span>Digital + Bound Hard Copies Included</span></div>
  `;
  document.getElementById('milestoneTableBody').innerHTML = comm.milestones
    .map((m) => `<tr><td><strong>${esc(m.id)}:</strong> ${esc(m.label)}</td><td class="num">${m.pct}%</td><td class="num"><strong>$${m.amountUsd.toLocaleString()}</strong></td></tr>`)
    .join('');

  document.getElementById('wcagAuditBody').innerHTML = BREAKTHROUGH_PALETTE_AUDIT
    .map((p) => `<tr><td>${esc(p.token)}</td><td><span class="swatch" style="background:${esc(p.fg)}"></span><code>${esc(p.fg)}</code> on <span class="swatch" style="background:${esc(p.bg)}"></span><code>${esc(p.bg)}</code></td><td class="num"><strong>${p.ratio.toFixed(2)}:1</strong></td><td><span class="tag tag-forest">${esc(p.grade)}</span></td></tr>`)
    .join('');
}

function renderGaps() {
  const res = computeReadinessSummary(DPDP_GAP_DOMAINS, state.severityFilter);
  const rowH = 34;
  const topPad = 28;
  const w = 684;
  const labelW = 248;
  const barW = 340;
  const h = topPad + Math.max(1, res.rows.length) * rowH + 10;

  const shortFn = (name) => name
    .replace('Adolescent Programmes (Taaron Ki Toli 11–18)', 'Adolescent Prog. (11–18)')
    .replace('Media, Stories of Change & Photographs', 'Media, Stories & Photos')
    .replace('Website, Privacy Notice & Fundraising (/donate/)', 'Website & /donate/ Notice')
    .replace('Critical Function RoPA & Digitised Paper Records', 'RoPA & Digitised Paper')
    .replace('Field Partners & Tech Vendors (Fiduciary vs. Processor)', 'Partners & Vendor DPAs')
    .replace('Data Principal Rights & Grievance Redressal', 'Principal Rights & Redress')
    .replace('Security Safeguards, RBAC & 72h Breach Response', 'Security, CSP & 72h Breach')
    .replace('HR, Staff, Donors & Retention / Erasure', 'HR, Donors & Retention');

  const bars = res.rows.map((d, i) => {
    const y = topPad + i * rowH;
    const cw = Math.min(barW, (d.currentPct / 100) * barW);
    const tw = Math.min(barW, (d.targetPct / 100) * barW);
    return `
      <text x="6" y="${y + 12}" font-size="11.2" font-weight="700" fill="#181F26">${esc(d.id)}: ${esc(shortFn(d.functionArea))}</text>
      <text x="6" y="${y + 24}" font-size="10" fill="#43515E">${esc(d.clause)}</text>
      <rect x="${labelW}" y="${y + 2}" width="${barW}" height="10" rx="3" fill="#EAE5DE"/>
      <rect x="${labelW}" y="${y + 2}" width="${cw.toFixed(1)}" height="10" rx="3" fill="#8C1628"/>
      <text x="${labelW + barW + 8}" y="${y + 11}" font-size="10.5" font-weight="700" fill="#8C1628">${d.currentPct}% Base</text>
      <rect x="${labelW}" y="${y + 15}" width="${barW}" height="10" rx="3" fill="#EAE5DE"/>
      <rect x="${labelW}" y="${y + 15}" width="${tw.toFixed(1)}" height="10" rx="3" fill="#1B5636"/>
      <text x="${labelW + barW + 8}" y="${y + 24}" font-size="10.5" font-weight="700" fill="#1B5636">${d.targetPct}% Wk10</text>
    `;
  }).join('');

  document.getElementById('gapSvgBox').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <rect x="6" y="6" width="12" height="10" rx="2" fill="#8C1628"/>
      <text x="23" y="15" font-size="11.2" font-weight="700" fill="#8C1628">Illustrative Baseline Readiness %</text>
      <rect x="248" y="6" width="12" height="10" rx="2" fill="#1B5636"/>
      <text x="265" y="15" font-size="11.2" font-weight="700" fill="#1B5636">Week-10 Post-Remediation Target %</text>
      ${bars}
    </svg>`;

  document.getElementById('gapCallout').innerHTML =
    `<strong>Portfolio Readiness Summary:</strong> Mean baseline <strong>${res.avgCurrent}%</strong> &rarr; Week-10 target <strong>${res.avgTarget}%</strong> ` +
    `(<strong>+${res.upliftPp} pp</strong> uplift; <strong>${res.criticalCount}</strong> Critical child/story consent priorities flagged first).`;

  document.getElementById('gapTableBody').innerHTML = res.rows
    .map((d) => `<tr><td><strong>${esc(d.functionArea)}</strong><br/><span style="font-size:11.8px;color:#43515E;"><code>${esc(d.clause)}</code></span></td><td>${sevTag(d.severity)}</td><td class="num">${d.currentPct}%</td><td class="num"><strong>${d.targetPct}%</strong></td><td>${esc(d.gapSummary)}</td></tr>`)
    .join('');
}

function renderMinors() {
  const cleared = filterDpdpConsentedRecords(ADOLESCENT_CONSENT_RECORDS, state.consentChannel, state.trackingEnabled);
  const blocked = ADOLESCENT_CONSENT_RECORDS.length - cleared.length;
  const chLabel = state.consentChannel === 'programme' ? 'Internal Programme Delivery' : state.consentChannel === 'story' ? 'Public Impact Story / Quote' : 'Public Photograph / Video';

  document.getElementById('minorConsentBanner').innerHTML =
    `<strong>Channel: ${esc(chLabel)}</strong> &bull; Tracking Tag: <strong>${state.trackingEnabled ? 'ON (Sec. 9(3) blocks all ages &lt;18!)' : 'OFF (Compliant)'}</strong> &bull; ` +
    `Cleared <strong>${cleared.length}</strong> record(s); <strong>${blocked}</strong> fail-closed blocked.`;

  document.getElementById('minorTableBody').innerHTML = cleared.length
    ? cleared.map((r) => `<tr><td><code>${esc(r.id)}</code><br/><span style="font-size:11.8px;color:#43515E;">${esc(r.cohort)}</span></td><td class="num">${r.age}</td><td>${r.isMinor ? '<span class="tag tag-forest">Verified Guardian</span>' : '<span class="tag tag-indigo">Adult 18+</span>'}</td><td>${esc(r.note)}</td></tr>`).join('')
    : '<tr><td colspan="4"><em>Zero records cleared under current DPDP Sec. 9 &amp; tracking settings.</em></td></tr>';
}

function runProbe() {
  const mode = document.getElementById('dpdpProbeSelect').value;
  let result;
  if (mode === 'clean') {
    result = { probe: 'Tokenised Youth Record', verdict: validateDpdpRecord({ ref: 'BT-REC-201', district: 'Panipat', guardianToken: 'VERIFIED-2026' }) };
  } else if (mode === 'aadhaar') {
    result = { probe: 'Field Sheet 12-Digit Aadhaar', verdict: validateDpdpRecord({ ref: 'BT-9', note: 'ID 4829 7310 9245' }) };
  } else if (mode === 'pan') {
    result = { probe: 'Donor 80G PAN Export', verdict: validateDpdpRecord({ donorRef: 'D-44', taxRef: 'ABCDE1234F' }) };
  } else if (mode === 'minor') {
    result = { probe: 'Minor Disallowed Key', verdict: validateDpdpRecord({ ref: 'BT-12', child_name: 'Redacted' }) };
  } else if (mode === 'proto') {
    result = { probe: 'Prototype Pollution Payload', verdict: validateDpdpRecord(JSON.parse('{"__proto__":{"admin":true},"ref":"BT-1"}')) };
  } else {
    result = { probe: 'RoPA Export Traversal', verdict: validateRopaExportPath('ropa/%2e%2e%2fsecret.csv') };
  }
  document.getElementById('dpdpQaOut').textContent = JSON.stringify(result, null, 2);
}

function downloadCsv() {
  const csv = buildDpdpRoadmapCsv();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'breakthrough_dpdp_10wk_budget.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function init() {
  document.getElementById('consentChannelSelect').value = state.consentChannel;
  document.getElementById('trackingToggleSelect').value = state.trackingEnabled ? 'on' : 'off';
  renderStatic();
  renderGaps();
  renderMinors();
  runProbe();

  for (const id of ['gaps', 'minors', 'ropa', 'qa']) {
    document.getElementById(`tab-${id}`).addEventListener('click', () => setTab(id));
  }
  document.getElementById('sevFilterSelect').addEventListener('change', (e) => { state.severityFilter = e.target.value; renderGaps(); });
  document.getElementById('consentChannelSelect').addEventListener('change', (e) => { state.consentChannel = e.target.value; renderMinors(); });
  document.getElementById('trackingToggleSelect').addEventListener('change', (e) => { state.trackingEnabled = e.target.value === 'on'; renderMinors(); });
  document.getElementById('dpdpProbeSelect').addEventListener('change', runProbe);
  document.getElementById('runDpdpProbeBtn').addEventListener('click', runProbe);
  document.getElementById('exportRoadmapCsvBtn').addEventListener('click', downloadCsv);
}

init();
