import {
  VCF_PROGRAMME_META,
  SHAREPOINT_ARCHITECTURE,
  RBAC_ROLES,
  SAMPLE_REPOSITORY_RECORDS,
  COMPLIANCE_MODULES,
  REUSABLE_WORKFLOWS,
  AWP_INDICATORS,
  ORGANISATIONAL_ASSETS,
  PROGRAMMATIC_ASSETS,
  VCF_PALETTE_AUDIT,
  filterRecordsByRole,
  computeAwpRollup,
  computeThreeYearTco,
  validateSharePointPath,
  validateDpdpPayload,
  buildVcfWorkstreamCsv
} from './engine.mjs';

const state = {
  tab: 'hub',
  role: 'cpm',
  rbacSearch: '',
  ragFilter: 'ALL',
  complianceSearch: '',
  themeFilter: 'ALL',
  assetRegister: 'org',
  staffCount: 65,
  powerBiProViewers: 0,
  includeOptionalAmc: false
};

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function ragTag(rag) {
  if (rag === 'Green') return '<span class="tag tag-sage">Green</span>';
  if (rag === 'Amber') return '<span class="tag tag-amber">Amber</span>';
  return '<span class="tag tag-danger">Red</span>';
}

function sensTag(sens) {
  if (sens === 'Public') return '<span class="tag tag-sage">Public</span>';
  if (sens === 'Internal') return '<span class="tag tag-teal">Internal</span>';
  if (sens === 'Confidential') return '<span class="tag tag-amber">Confidential</span>';
  return '<span class="tag tag-danger">Restricted</span>';
}

function setTab(tabId) {
  state.tab = tabId;
  for (const id of ['hub', 'compliance', 'awp', 'tco']) {
    const btn = document.getElementById(`tab-${id}`);
    const panel = document.getElementById(`panel-${id}`);
    const active = id === tabId;
    btn.setAttribute('aria-selected', String(active));
    panel.classList.toggle('is-active', active);
  }
}

function renderStaticArchitecture() {
  document.getElementById('deptSiteGrid').innerHTML = SHAREPOINT_ARCHITECTURE.departmentalSites
    .map((s) => `<div class="site-tile"><strong>${esc(s.name)}</strong><p>${esc(s.items)}</p></div>`)
    .join('');

  document.getElementById('themeSiteGrid').innerHTML = SHAREPOINT_ARCHITECTURE.programmeThemes
    .map((t) => `<div class="site-tile theme"><strong>${esc(t.name)}</strong><p>${esc(t.exampleFocus)} &bull; <em>${esc(t.region)}</em></p></div>`)
    .join('');

  document.getElementById('progLibChips').innerHTML = SHAREPOINT_ARCHITECTURE.mandatoryProgrammeLibraries
    .map((l) => `<span class="lib-chip">${esc(l)}</span>`)
    .join('');

  document.getElementById('stackBridgeBody').innerHTML = VCF_PROGRAMME_META.complementarySystems
    .map((sys) => `<tr><td><strong>${esc(sys.system)}</strong></td><td>${esc(sys.domain)}</td><td>${esc(sys.m365Bridge)}</td></tr>`)
    .join('');

  const roleSelect = document.getElementById('rbacRoleSelect');
  roleSelect.innerHTML = Object.values(RBAC_ROLES)
    .map((r) => `<option value="${esc(r.id)}">${esc(r.label)}</option>`)
    .join('');
  roleSelect.value = state.role;

  document.getElementById('workflowTableBody').innerHTML = REUSABLE_WORKFLOWS
    .map((w) => `<tr><td><strong>${esc(w.id)}</strong></td><td>${esc(w.pattern)}</td><td>${esc(w.triggers)}</td><td><span class="tag tag-sage">${esc(w.connector)}</span></td></tr>`)
    .join('');

  document.getElementById('wcagTableBody').innerHTML = VCF_PALETTE_AUDIT
    .map((p) => `<tr><td>${esc(p.token)}</td><td><span class="swatch" style="background:${esc(p.fg)}"></span><code>${esc(p.fg)}</code> on <span class="swatch" style="background:${esc(p.bg)}"></span><code>${esc(p.bg)}</code></td><td class="num"><strong>${p.ratio.toFixed(2)}:1</strong></td><td><span class="tag tag-sage">${esc(p.grade)}</span></td></tr>`)
    .join('');
}

function renderRbac() {
  const role = RBAC_ROLES[state.role];
  const visible = filterRecordsByRole(SAMPLE_REPOSITORY_RECORDS, state.role, state.rbacSearch);
  const totalRolePool = filterRecordsByRole(SAMPLE_REPOSITORY_RECORDS, state.role, '');
  const hiddenCount = SAMPLE_REPOSITORY_RECORDS.length - totalRolePool.length;

  document.getElementById('rbacSummaryBanner').innerHTML =
    `<strong>${esc(role.label)}:</strong> Clearance = <strong>${esc(role.allowedSensitivities.join(', '))}</strong> &bull; ` +
    `Sites = <code>${role.sites.length}/8</code> &bull; Showing <strong>${visible.length}</strong> record(s) ` +
    `(<strong>${hiddenCount}</strong> higher-sensitivity / out-of-scope record(s) fail-closed blocked pre-search).`;

  document.getElementById('rbacTableBody').innerHTML = visible.length
    ? visible.map((r) => `<tr><td><code>${esc(r.id)}</code></td><td><strong>${esc(r.title)}</strong><br/><span style="font-size:11.8px;color:#475A61;">${esc(r.owner)} &bull; ${esc(r.retention)}</span></td><td>${sensTag(r.sensitivity)}</td><td>${esc(r.status)}</td></tr>`).join('')
    : '<tr><td colspan="4"><em>No accessible records match this query under the selected least-privilege role.</em></td></tr>';
}

function renderCompliance() {
  const q = state.complianceSearch.trim().toLowerCase();
  const rows = COMPLIANCE_MODULES.filter((m) => {
    if (state.ragFilter !== 'ALL' && m.rag !== state.ragFilter) return false;
    if (!q) return true;
    return `${m.id} ${m.module} ${m.coverage} ${m.maker} ${m.checker} ${m.status}`.toLowerCase().includes(q);
  });

  document.getElementById('complianceTableBody').innerHTML = rows.length
    ? rows.map((m) => `<tr><td><code>${esc(m.id)}</code></td><td><strong>${esc(m.module)}</strong><br/><span style="font-size:11.8px;color:#475A61;">${esc(m.cadence)}</span></td><td>${esc(m.coverage)}</td><td>${esc(m.maker)} &rarr; <strong>${esc(m.checker)}</strong></td><td class="num">T&minus;${m.dueInDays}d</td><td>${ragTag(m.rag)}<br/><span style="font-size:11.5px;">${esc(m.status)}</span></td></tr>`).join('')
    : '<tr><td colspan="6"><em>No compliance modules match the current filter.</em></td></tr>';
}

function renderAwp() {
  const rollup = computeAwpRollup(AWP_INDICATORS, state.themeFilter);

  // Render crisp SVG horizontal Plan vs Actual % bar chart
  const rowH = 38;
  const topPad = 32;
  const h = topPad + rollup.rows.length * rowH + 14;
  const w = 668;
  const labelW = 224;
  const barMaxW = 352;

  const bars = rollup.rows.map((r, i) => {
    const y = topPad + i * rowH;
    const pw = Math.min(barMaxW, (r.physPct / 100) * barMaxW);
    const fw = Math.min(barMaxW, (r.finPct / 100) * barMaxW);
    const shortLbl = `${r.bli} (${r.lakshyamCode})`;
    return `
      <text x="6" y="${y + 13}" font-size="11.5" font-weight="700" fill="#13262E">${esc(shortLbl)}</text>
      <text x="6" y="${y + 27}" font-size="10.2" fill="#475A61">${esc(r.type)} &bull; ${esc(r.donor)}</text>
      <rect x="${labelW}" y="${y + 2}" width="${barMaxW}" height="12" rx="3" fill="#EAE5DC"/>
      <rect x="${labelW}" y="${y + 2}" width="${pw.toFixed(1)}" height="12" rx="3" fill="#0E3A47"/>
      <text x="${labelW + barMaxW + 8}" y="${y + 12}" font-size="11" font-weight="700" fill="#0E3A47">${r.physPct}% Phys</text>
      <rect x="${labelW}" y="${y + 17}" width="${barMaxW}" height="10" rx="3" fill="#EAE5DC"/>
      <rect x="${labelW}" y="${y + 17}" width="${fw.toFixed(1)}" height="10" rx="3" fill="#8C3419"/>
      <text x="${labelW + barMaxW + 8}" y="${y + 26}" font-size="10.5" fill="#8C3419">${r.finPct}% Fin</text>
    `;
  }).join('');

  document.getElementById('awpSvgBox').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <rect x="6" y="7" width="12" height="10" rx="2" fill="#0E3A47"/>
      <text x="23" y="16" font-size="11.5" font-weight="700" fill="#0E3A47">Physical Achievement % (Plan = 100%)</text>
      <rect x="275" y="7" width="12" height="10" rx="2" fill="#8C3419"/>
      <text x="292" y="16" font-size="11.5" font-weight="700" fill="#8C3419">Financial Utilisation % (Tally BLI Import)</text>
      ${bars}
    </svg>`;

  const liv = rollup.lakshyamRollups.find((x) => x.code === 'L31-LIV-01');
  const overlapMsg = liv && liv.overlapDeducted > 0
    ? `<strong>Lakshyam 2031 Anti-Double-Counting Active (<code>L31-LIV-01</code>):</strong> Gross grant sum = <strong>${liv.grossActual.toLocaleString()}</strong> households &minus; <strong>${liv.overlapDeducted.toLocaleString()}</strong> co-funded FPO overlap = <strong>${liv.netActual.toLocaleString()} unique net households</strong> reported to CEO/Board.`
    : `<strong>Portfolio Summary:</strong> Consolidated Plan Budget <strong>$${rollup.totalPlanBudget.toLocaleString()}</strong> vs. Tally Actuals <strong>$${rollup.totalActualBudget.toLocaleString()}</strong> (<strong>${rollup.overallBudgetUtilisationPct}%</strong> utilisation; zero cross-grant double counting).`;
  document.getElementById('lakshyamCallout').innerHTML = overlapMsg;

  document.getElementById('awpTableBody').innerHTML = rollup.rows
    .map((r) => `<tr><td><strong>${esc(r.bli)}</strong><br/><span style="font-size:11.5px;color:#475A61;">${esc(r.grant)}</span></td><td>${esc(r.indicator)}<br/><span class="tag tag-teal">${esc(r.type)}</span></td><td><code>${esc(r.lakshyamCode)}</code></td><td class="num"><strong>${r.actualPhysical.toLocaleString()}</strong> / ${r.planPhysical.toLocaleString()} ${esc(r.unit)}<br/><span style="font-size:11.5px;">(${r.physPct}%)</span></td><td class="num">$${r.actualBudgetUsd.toLocaleString()}<br/><span style="font-size:11.5px;">(${r.finPct}%)</span></td><td>${ragTag(r.rag)}</td></tr>`)
    .join('');
}

function renderAssets() {
  const isOrg = state.assetRegister === 'org';
  const head = document.getElementById('assetTableHead');
  const body = document.getElementById('assetTableBody');
  const banner = document.getElementById('assetPolicyBanner');

  if (isOrg) {
    banner.innerHTML = '<strong>Sec. 3.5 Organisational Assets (VCF-Owned / Controlled):</strong> Reconciles directly with Finance fixed-asset schedules in Tally, tracks custodian handover &amp; GreytHR return-on-separation, and supports zero-cost QR code labelling.';
    head.innerHTML = '<tr><th>Asset ID / QR</th><th>Item &amp; Serial</th><th>Custodian</th><th class="num">Value</th><th>Status / Tally</th></tr>';
    body.innerHTML = ORGANISATIONAL_ASSETS.map((a) => `<tr><td><code>${esc(a.assetId)}</code><br/><span class="tag tag-teal">${esc(a.qrTag)}</span></td><td><strong>${esc(a.description)}</strong><br/><span style="font-size:11.5px;color:#475A61;">${esc(a.category)} &bull; S/N ${esc(a.serial)}</span></td><td>${esc(a.custodian)}</td><td class="num">$${a.valueUsd.toLocaleString()}</td><td><strong>${esc(a.status)}</strong><br/><span style="font-size:11.5px;color:#1A5336;">Tally Reconciled &bull; Exp ${esc(a.warrantyExpiry)}</span></td></tr>`).join('');
  } else {
    banner.innerHTML = '<strong>Sec. 3.6 Programmatic Assets (FPOs / SHGs / Community — STRICTLY SEPARATED):</strong> Never commingled with VCF fixed-asset ledger; tracks Pending Distribution &rarr; Installed &rarr; Transferred using anonymised DPDP recipient tokens (zero beneficiary Aadhaar/phone PII stored).';
    head.innerHTML = '<tr><th>Asset ID</th><th>Equipment &amp; Geography</th><th>Recipient Ref (DPDP)</th><th class="num">Value</th><th>Stage / Ownership</th></tr>';
    body.innerHTML = PROGRAMMATIC_ASSETS.map((a) => `<tr><td><code>${esc(a.assetId)}</code></td><td><strong>${esc(a.description)}</strong><br/><span style="font-size:11.5px;color:#475A61;">${esc(a.geography)} &bull; ${esc(a.bli)}</span></td><td><code>${esc(a.recipientRef)}</code><br/><span style="font-size:11.5px;">${esc(a.recipientType)} (PII Minimised)</span></td><td class="num">$${a.valueUsd.toLocaleString()}</td><td><span class="tag ${a.stage === 'Transferred' ? 'tag-sage' : 'tag-amber'}">${esc(a.stage)}</span><br/><span style="font-size:11.5px;">${esc(a.ownership)}</span></td></tr>`).join('');
  }
}

function renderTco() {
  const tco = computeThreeYearTco({
    staffCount: state.staffCount,
    powerBiProViewers: state.powerBiProViewers,
    includeOptionalAmc: state.includeOptionalAmc
  });

  document.getElementById('staffVal').textContent = String(tco.staffCount);
  document.getElementById('pbiVal').textContent = String(tco.powerBiProViewers);

  document.getElementById('tcoSummaryGrid').innerHTML = `
    <div class="tco-card"><b>$${tco.ourConfigured3YrTcoUsd.toLocaleString()}</b><span>NhanNT Studio 3-Yr TCO ($${tco.oneTimeFeeUsd.toLocaleString()} fixed + $${(tco.optionalPowerBiYearUsd * 3 + tco.optionalAmcTwoYearsUsd).toLocaleString()} opt.)</span></div>
    <div class="tco-card terra"><b>$${tco.premiumAgency3YrTcoUsd.toLocaleString()}</b><span>Typical Dataverse / Premium Agency 3-Yr TCO (${tco.staffCount} users)</span></div>
    <div class="tco-card sage"><b>$${tco.threeYearSavingsUsd.toLocaleString()}</b><span>Net 3-Year Savings Using Standard M365 Connectors</span></div>
  `;

  const maxV = Math.max(tco.premiumAgency3YrTcoUsd, tco.ourConfigured3YrTcoUsd, 1);
  const w1 = (tco.ourConfigured3YrTcoUsd / maxV) * 380;
  const w2 = (tco.premiumAgency3YrTcoUsd / maxV) * 380;

  document.getElementById('tcoSvgBox').innerHTML = `
    <svg viewBox="0 0 600 108" aria-hidden="true">
      <text x="6" y="24" font-size="12" font-weight="700" fill="#1A5336">Standard M365 Blueprint</text>
      <text x="6" y="39" font-size="10.5" fill="#475A61">$0/yr mandatory extra licences</text>
      <rect x="172" y="13" width="${w1.toFixed(1)}" height="24" rx="4" fill="#1A5336"/>
      <text x="${(178 + w1).toFixed(1)}" y="30" font-size="12" font-weight="800" fill="#1A5336">$${tco.ourConfigured3YrTcoUsd.toLocaleString()}</text>

      <text x="6" y="72" font-size="12" font-weight="700" fill="#8C3419">Premium Dataverse Agency</text>
      <text x="6" y="87" font-size="10.5" fill="#475A61">$15/user/mo + mandatory AMC</text>
      <rect x="172" y="61" width="${w2.toFixed(1)}" height="24" rx="4" fill="#8C3419"/>
      <text x="${Math.min(525, 178 + w2).toFixed(1)}" y="78" font-size="12" font-weight="800" fill="#8C3419">$${tco.premiumAgency3YrTcoUsd.toLocaleString()}</text>
    </svg>`;
}

function runQaProbe() {
  const mode = document.getElementById('dpdpTestSelect').value;
  let result;
  if (mode === 'clean') {
    result = {
      probe: 'DPDP Programmatic Handover Record',
      verdict: validateDpdpPayload({ assetId: 'VCF-PRG-1042', recipientRef: 'FPO-AP-PRK-014', district: 'Prakasam', qty: 4 })
    };
  } else if (mode === 'aadhaar') {
    result = {
      probe: 'Beneficiary Record With 12-Digit Aadhaar',
      verdict: validateDpdpPayload({ recipientRef: 'SHG-01', note: 'Beneficiary ID 4829 7310 9245' })
    };
  } else if (mode === 'pan') {
    result = {
      probe: 'Vendor Record With Indian PAN',
      verdict: validateDpdpPayload({ vendorCode: 'V-09', taxRef: 'ABCDE1234F' })
    };
  } else if (mode === 'proto') {
    const evil = JSON.parse('{"__proto__":{"isAdmin":true},"assetId":"VCF-ORG-01"}');
    result = {
      probe: 'Prototype Pollution Payload',
      verdict: validateDpdpPayload(evil)
    };
  } else {
    result = {
      probe: 'SharePoint Export Path Traversal',
      verdict: validateSharePointPath('reports/%2e%2e%2fsecret/payroll.csv')
    };
  }
  document.getElementById('qaProbeOutput').textContent = JSON.stringify(result, null, 2);
}

function downloadCsv() {
  const csv = buildVcfWorkstreamCsv();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'vcf_m365_workstreams_tco.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function init() {
  renderStaticArchitecture();
  renderRbac();
  renderCompliance();
  renderAwp();
  renderAssets();
  renderTco();
  runQaProbe();

  for (const id of ['hub', 'compliance', 'awp', 'tco']) {
    document.getElementById(`tab-${id}`).addEventListener('click', () => setTab(id));
  }
  document.getElementById('rbacRoleSelect').addEventListener('change', (e) => { state.role = e.target.value; renderRbac(); });
  document.getElementById('rbacSearchInput').addEventListener('input', (e) => { state.rbacSearch = e.target.value; renderRbac(); });
  document.getElementById('ragFilterSelect').addEventListener('change', (e) => { state.ragFilter = e.target.value; renderCompliance(); });
  document.getElementById('complianceSearch').addEventListener('input', (e) => { state.complianceSearch = e.target.value; renderCompliance(); });
  document.getElementById('themeFilterSelect').addEventListener('change', (e) => { state.themeFilter = e.target.value; renderAwp(); });
  document.getElementById('assetRegisterSelect').addEventListener('change', (e) => { state.assetRegister = e.target.value; renderAssets(); });
  document.getElementById('staffRange').addEventListener('input', (e) => { state.staffCount = Number(e.target.value); renderTco(); });
  document.getElementById('pbiRange').addEventListener('input', (e) => { state.powerBiProViewers = Number(e.target.value); renderTco(); });
  document.getElementById('amcSelect').addEventListener('change', (e) => { state.includeOptionalAmc = e.target.value === 'yes'; renderTco(); });
  document.getElementById('runQaProbeBtn').addEventListener('click', runQaProbe);
  document.getElementById('dpdpTestSelect').addEventListener('change', runQaProbe);
  document.getElementById('exportCsvBtn').addEventListener('click', downloadCsv);
}

init();
