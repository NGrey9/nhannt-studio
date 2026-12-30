import {
  AN_PALETTE,
  AN_REGIONS,
  ASSET_CATEGORIES,
  GGI_OBJECTIVES,
  MEMBER_FIRST_NATIONS,
  UOI_OFFICES,
  INITIAL_ASSETS,
  FN_BY_ID,
  esc,
  canViewAsset,
  analyzeRegionalGaps,
  modelGgiInvestmentScenario,
  createFarmerSubmission,
  scrubSensitiveIndigenousData,
  exportAssetsToCsv,
  exportAssetsToGeoJson,
  sanitizeExportPath,
  validateGovernanceDag,
} from './engine.mjs';

const state = {
  assets: INITIAL_ASSETS.map((a) => ({ ...a })),
  region: 'ALL',
  category: 'ALL',
  selectedFnId: null,
  role: 'AN_ADMIN',
  memberFnId: 'FN08',
  withdrawnBands: new Set(),
};

const REGION_COLOR = Object.fromEntries(AN_REGIONS.map((r) => [r.id, r.color]));
const CAT_SHORT = Object.fromEntries(ASSET_CATEGORIES.map((c) => [c.id, c.short]));

function initSelects() {
  const catFilter = document.getElementById('catFilter');
  const subCategory = document.getElementById('subCategory');
  const subFn = document.getElementById('subFn');

  for (const c of ASSET_CATEGORIES) {
    const o1 = document.createElement('option');
    o1.value = c.id;
    o1.textContent = c.label;
    catFilter.appendChild(o1);

    const o2 = document.createElement('option');
    o2.value = c.id;
    o2.textContent = c.label;
    subCategory.appendChild(o2);
  }

  for (const reg of AN_REGIONS) {
    const grp = document.createElement('optgroup');
    grp.label = `${reg.label} (${reg.count})`;
    for (const fn of MEMBER_FIRST_NATIONS.filter((f) => f.region === reg.id)) {
      const opt = document.createElement('option');
      opt.value = fn.id;
      opt.textContent = fn.name;
      grp.appendChild(opt);
    }
    subFn.appendChild(grp);
  }

  const officeGrid = document.getElementById('officeGrid');
  if (officeGrid) {
    officeGrid.innerHTML = UOI_OFFICES.map((o) => `
      <div class="office-item">
        <strong>${esc(o.name)}</strong>
        <span>${esc(o.role)} &bull; ${esc(o.region)} Region</span>
      </div>
    `).join('');
  }
}

function getAccessOpts() {
  return {
    role: state.role,
    memberFnId: state.memberFnId,
    withdrawnBands: state.withdrawnBands,
  };
}

function updateKpis() {
  const approved = state.assets.filter((a) => a.status === 'APPROVED').length;
  const pending = state.assets.filter((a) => a.status === 'PENDING_REVIEW').length;
  const visible = state.assets.filter((a) => canViewAsset(a, getAccessOpts())).length;

  document.getElementById('kpiApproved').textContent = `${approved} Assets`;
  document.getElementById('kpiPendingNote').textContent = `${pending} pending community review`;
  document.getElementById('kpiVisible').textContent = `${visible} Visible`;

  const roleLabels = {
    AN_ADMIN: 'Role: Anishinabek Nation Staff (Admin)',
    MEMBER_FN_EDO: 'Role: Member EDO (Curve Lake FN08)',
    FUNDER_AGGREGATE: 'Role: External Funder / GGI Auditor',
    PUBLIC: 'Role: Public Directory Visitor',
  };
  document.getElementById('kpiRoleNote').textContent = roleLabels[state.role] || state.role;
  document.getElementById('kpiOcap').textContent = state.withdrawnBands.size > 0
    ? `${state.withdrawnBands.size} Band Locked`
    : 'Fail-Closed';
}

function renderTerritoryMap() {
  const box = document.getElementById('territoryMapBox');
  const accessOpts = getAccessOpts();
  const visibleAssets = state.assets.filter((a) => canViewAsset(a, accessOpts));
  const countsByFn = {};
  for (const a of visibleAssets) {
    countsByFn[a.fnId] = (countsByFn[a.fnId] || 0) + 1;
  }

  // Stylized schematic Ontario & Great Lakes outline (zero external map tiles, 100% offline-capable)
  const regionZones = [
    { id: 'Northern Superior', x: 90, y: 45, w: 280, h: 205, label: 'Northern Superior (9 Nations)' },
    { id: 'Lake Huron', x: 332, y: 256, w: 256, h: 112, label: 'Lake Huron (18 Nations)' },
    { id: 'Southeast', x: 545, y: 325, w: 215, h: 120, label: 'Southeast (8 Nations)' },
    { id: 'Southwest', x: 382, y: 425, w: 145, h: 78, label: 'Southwest (4 Nations)' },
  ];

  const zoneSvg = regionZones.map((z) => {
    const active = state.region === 'ALL' || state.region === z.id;
    const fill = REGION_COLOR[z.id];
    const opacity = active ? '0.09' : '0.02';
    const strokeOpacity = active ? '0.45' : '0.15';
    return `
      <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="12"
            fill="${fill}" fill-opacity="${opacity}"
            stroke="${fill}" stroke-opacity="${strokeOpacity}" stroke-width="1.5" stroke-dasharray="5 4" />
      <text x="${z.x + 10}" y="${z.y + 18}" fill="${fill}" font-size="11.5" font-weight="700" font-family="Georgia, serif">${esc(z.label)}</text>
    `;
  }).join('');

  const fnDots = MEMBER_FIRST_NATIONS.map((fn) => {
    const inRegion = state.region === 'ALL' || fn.region === state.region;
    const count = countsByFn[fn.id] || 0;
    const isSel = state.selectedFnId === fn.id;
    const fill = count > 0 ? REGION_COLOR[fn.region] : '#FFFFFF';
    const stroke = REGION_COLOR[fn.region];
    const r = isSel ? 9 : (count > 0 ? 6.5 : 4.8);
    const op = inRegion ? '1' : '0.25';
    const labelTxt = `${fn.name} (${fn.region}) — ${count} visible agrifood asset(s)`;
    return `
      <g class="map-node" tabindex="0" role="button" data-fn="${esc(fn.id)}" aria-label="${esc(labelTxt)}" opacity="${op}">
        <title>${esc(labelTxt)}</title>
        <circle cx="${fn.x}" cy="${fn.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isSel ? 3 : 1.8}" />
        ${isSel ? `<circle cx="${fn.x}" cy="${fn.y}" r="13" fill="none" stroke="${AN_PALETTE.accentCedar}" stroke-width="1.5" stroke-dasharray="3 2" />` : ''}
      </g>
    `;
  }).join('');

  const hq = UOI_OFFICES[0];
  const hqSvg = `
    <g pointer-events="none" aria-hidden="true">
      <rect x="${hq.x + 8}" y="${hq.y - 16}" width="9" height="9" transform="rotate(45 ${hq.x + 12.5} ${hq.y - 11.5})" fill="${AN_PALETTE.accentCedar}" stroke="#FFFFFF" stroke-width="1.5" />
      <text x="${hq.x + 22}" y="${hq.y - 8}" font-size="10.5" font-weight="700" fill="${AN_PALETTE.inkPrimary}">UOI HQ (Nipissing FN)</text>
    </g>
  `;

  box.innerHTML = `
    <svg viewBox="0 0 800 520" role="img" aria-label="Schematic territory map of 39 Anishinabek Member First Nations across 4 Ontario regions">
      <rect x="0" y="0" width="800" height="520" fill="${AN_PALETTE.bgCanvas}" rx="8" />
      <!-- Schematic Great Lakes water basins -->
      <path d="M 110 215 Q 210 175 330 225 Q 315 268 185 262 Z" fill="#0F3D66" fill-opacity="0.11" />
      <text x="195" y="232" font-size="11" font-style="italic" fill="#0F3D66" font-family="Georgia, serif">Lake Superior</text>
      <path d="M 390 345 Q 470 328 530 385 Q 485 440 420 422 Z" fill="#0F3D66" fill-opacity="0.11" />
      <text x="442" y="388" font-size="11" font-style="italic" fill="#0F3D66" font-family="Georgia, serif">Lake Huron</text>
      <path d="M 595 452 Q 675 430 745 435 Q 725 466 610 472 Z" fill="#0F3D66" fill-opacity="0.11" />
      <text x="645" y="457" font-size="10.5" font-style="italic" fill="#0F3D66" font-family="Georgia, serif">Lake Ontario</text>
      <path d="M 415 504 Q 495 485 575 496 Q 530 516 425 516 Z" fill="#0F3D66" fill-opacity="0.10" />
      <text x="478" y="508" font-size="10" font-style="italic" fill="#0F3D66" font-family="Georgia, serif">Lake Erie</text>

      ${zoneSvg}
      ${fnDots}
      ${hqSvg}

      <!-- Legend -->
      <g transform="translate(18, 456)">
        <rect x="0" y="0" width="338" height="48" rx="6" fill="#FFFFFF" stroke="${AN_PALETTE.borderSubtle}" />
        <circle cx="18" cy="17" r="5.5" fill="${AN_PALETTE.accentPine}" stroke="${AN_PALETTE.accentPine}" stroke-width="1.5" />
        <text x="30" y="21" font-size="11" fill="${AN_PALETTE.inkPrimary}">Nation w/ Mapped Asset</text>
        <circle cx="180" cy="17" r="4.8" fill="#FFFFFF" stroke="${AN_PALETTE.accentWater}" stroke-width="1.8" />
        <text x="192" y="21" font-size="11" fill="${AN_PALETTE.inkPrimary}">Gap / Unmapped Nation</text>
        <rect x="13" y="30" width="9" height="9" transform="rotate(45 17.5 34.5)" fill="${AN_PALETTE.accentCedar}" />
        <text x="30" y="39" font-size="11" fill="${AN_PALETTE.inkPrimary}">UOI Head Office &bull; Schematic Ontario Territory View</text>
      </g>
    </svg>
  `;

  for (const node of box.querySelectorAll('.map-node')) {
    const selectFn = () => {
      const fnId = node.getAttribute('data-fn');
      state.selectedFnId = state.selectedFnId === fnId ? null : fnId;
      renderAll();
    };
    node.addEventListener('click', selectFn);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectFn();
      }
    });
  }

  const banner = document.getElementById('selectedFnBanner');
  if (state.selectedFnId && FN_BY_ID[state.selectedFnId]) {
    const fn = FN_BY_ID[state.selectedFnId];
    const fnAssets = visibleAssets.filter((a) => a.fnId === fn.id);
    const withdrawnFlag = state.withdrawnBands.has(fn.id) ? ' | BAND CONSENT WITHDRAWN (FAIL-CLOSED)' : '';
    banner.textContent = `Selected: ${fn.name} (${fn.region} Region) — ${fnAssets.length} visible asset(s) under role [${state.role}]${withdrawnFlag}.`;
  } else {
    banner.textContent = `Showing ${state.region === 'ALL' ? 'all 4 regions (39 Member First Nations)' : state.region + ' Region'}. Click or Enter any marker to drill down.`;
  }
}

function renderAssetTable() {
  const tbody = document.getElementById('assetTbody');
  const accessOpts = getAccessOpts();
  const filtered = state.assets.filter((a) => {
    if (!canViewAsset(a, accessOpts)) return false;
    const fn = FN_BY_ID[a.fnId];
    if (state.region !== 'ALL' && fn && fn.region !== state.region) return false;
    if (state.category !== 'ALL' && a.category !== state.category) return false;
    if (state.selectedFnId && a.fnId !== state.selectedFnId) return false;
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4">No agrifood records match the active filter and OCAP access role.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map((a) => {
    const fn = FN_BY_ID[a.fnId] || { name: 'Unknown', region: '' };
    const tierClass = a.ocapTier === 'PUBLIC' ? 'public' : (a.ocapTier === 'MEMBER_FN' ? 'member' : 'restricted');
    const statusBadge = a.status === 'PENDING_REVIEW' ? ' <span class="tag pending">PENDING</span>' : '';
    return `
      <tr>
        <td><code>${esc(a.id)}</code></td>
        <td><strong>${esc(fn.name)}</strong><br /><span style="font-size:11.5px; color:var(--ink-muted);">${esc(fn.region)}</span></td>
        <td>${esc(a.title)}${statusBadge}<br /><span style="font-size:11.5px; color:var(--ink-muted);">${esc(CAT_SHORT[a.category] || a.category)} &bull; ${esc(a.seasonality)}${a.youthProgram ? ' &bull; Youth/GGI' : ''}</span></td>
        <td><span class="tag ${tierClass}">${esc(a.ocapTier)}</span></td>
      </tr>
    `;
  }).join('');
}

function renderRegionalGaps() {
  const ggiGrid = document.getElementById('ggiGrid');
  ggiGrid.innerHTML = GGI_OBJECTIVES.map((g) => `
    <div class="ggi-card">
      <strong>${esc(g.id)} &bull; ${esc(g.title)}</strong>
      <span>${esc(g.detail)}</span>
    </div>
  `).join('');

  const gaps = analyzeRegionalGaps(state.assets);
  const tbody = document.getElementById('gapTbody');
  tbody.innerHTML = gaps.map((g) => `
    <tr>
      <td><strong>${esc(g.region)}</strong></td>
      <td>${g.mappedFirstNations} / ${g.totalFirstNations} (${g.fnCoveragePct}%)</td>
      <td>${g.approvedAssets}</td>
      <td>${g.youthAssets} youth-linked</td>
      <td><strong>${g.readinessScore}/100</strong></td>
      <td>${esc(g.priorityGap)}</td>
    </tr>
  `).join('');
}

function renderScenario() {
  const grantEnvelopeCad = Number(document.getElementById('slBudget').value);
  const coldChainSharePct = Number(document.getElementById('slCold').value);
  const youthLeadershipSharePct = Number(document.getElementById('slYouth').value);
  const northernFocusMultiplier = Number(document.getElementById('slNorth').value);

  document.getElementById('valBudget').textContent = `$${grantEnvelopeCad.toLocaleString('en-CA')} CAD`;
  document.getElementById('valCold').textContent = `${coldChainSharePct}%`;
  document.getElementById('valYouth').textContent = `${youthLeadershipSharePct}%`;
  document.getElementById('valNorth').textContent = `${northernFocusMultiplier.toFixed(2)}x`;

  const res = modelGgiInvestmentScenario({
    grantEnvelopeCad,
    coldChainSharePct,
    youthLeadershipSharePct,
    northernFocusMultiplier,
  });

  document.getElementById('scenarioMetrics').innerHTML = `
    <div class="mini-stat"><div class="k">Cold-Chain Hubs</div><div class="v">${res.coldChainHubs} Hubs</div></div>
    <div class="mini-stat"><div class="k">Youth Agri-Fellows</div><div class="v">${res.youthFellows} Seats</div></div>
    <div class="mini-stat"><div class="k">Nations Reached</div><div class="v">${res.communitiesExpanded} / 39</div></div>
  `;

  const maxAmt = Math.max(...res.regionalAllocations.map((r) => r.amountCad), 1);
  const bars = res.regionalAllocations.map((r, idx) => {
    const y = 26 + idx * 46;
    const barW = Math.max(18, Math.round((r.amountCad / maxAmt) * 290));
    const fill = REGION_COLOR[r.region] || AN_PALETTE.accentCedar;
    return `
      <text x="12" y="${y + 13}" font-size="12" font-weight="700" fill="${AN_PALETTE.inkPrimary}">${esc(r.region)}</text>
      <rect x="148" y="${y}" width="290" height="20" rx="4" fill="${AN_PALETTE.bgTint}" />
      <rect x="148" y="${y}" width="${barW}" height="20" rx="4" fill="${fill}" />
      <text x="448" y="${y + 14}" font-size="12" font-weight="700" font-family="Consolas, monospace" fill="${AN_PALETTE.inkPrimary}">$${r.amountCad.toLocaleString('en-CA')} (${r.sharePct}%)</text>
    `;
  }).join('');

  document.getElementById('scenarioChartBox').innerHTML = `
    <svg viewBox="0 0 580 212" role="img" aria-label="Projected regional GGI funding allocation bar chart">
      <rect x="0" y="0" width="580" height="212" fill="${AN_PALETTE.bgCanvas}" rx="6" />
      <text x="12" y="16" font-size="11.5" font-weight="700" fill="${AN_PALETTE.inkMuted}">ESTIMATED REGIONAL INVESTMENT DISTRIBUTION (CAD)</text>
      ${bars}
    </svg>
  `;
  const noteEl = document.getElementById('scenarioNote');
  if (noteEl) noteEl.textContent = res.planningNote;
}

function renderModerationQueue() {
  const tbody = document.getElementById('moderationTbody');
  const pending = state.assets.filter((a) => a.status === 'PENDING_REVIEW');
  if (pending.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4">All community submissions have been reviewed and processed into the Asset Inventory.</td></tr>';
    return;
  }
  tbody.innerHTML = pending.map((a) => {
    const fn = FN_BY_ID[a.fnId] || { name: 'Unknown' };
    return `
      <tr>
        <td><code>${esc(a.id)}</code></td>
        <td><strong>${esc(a.title)}</strong><br /><span style="font-size:11.5px; color:var(--ink-muted);">${esc(fn.name)} &bull; ${esc(a.note)}</span></td>
        <td><span class="tag pending">${esc(a.ocapTier)}</span></td>
        <td><button type="button" class="btn pine sm approve-btn" data-id="${esc(a.id)}">Approve</button></td>
      </tr>
    `;
  }).join('');

  for (const btn of tbody.querySelectorAll('.approve-btn')) {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const target = state.assets.find((x) => x.id === id);
      if (target) {
        target.status = 'APPROVED';
        document.getElementById('intakeStatus').textContent = `Approved ${target.id} (${target.title}) — live territory map & regional gap metrics updated.`;
        renderAll();
      }
    });
  }
}

function renderOcapSummary() {
  const roles = ['PUBLIC', 'FUNDER_AGGREGATE', 'MEMBER_FN_EDO', 'AN_ADMIN'];
  const lines = roles.map((r) => {
    const count = state.assets.filter((a) => canViewAsset(a, {
      role: r,
      memberFnId: state.memberFnId,
      withdrawnBands: state.withdrawnBands,
    })).length;
    return `${r.padEnd(18, ' ')} -> ${count} / ${state.assets.length} records visible`;
  });
  const withdrawnList = state.withdrawnBands.size > 0
    ? Array.from(state.withdrawnBands).map((id) => FN_BY_ID[id]?.name || id).join(', ')
    : 'None (all participating bands active)';
  document.getElementById('ocapSummaryOut').textContent =
    `Active Band Withdrawals: ${withdrawnList}\n` + lines.join('\n');
}

function renderAll() {
  updateKpis();
  renderTerritoryMap();
  renderAssetTable();
  renderRegionalGaps();
  renderScenario();
  renderModerationQueue();
  renderOcapSummary();
}

function bindEvents() {
  // Accessible ARIA tabs
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      for (const t of tabs) t.setAttribute('aria-selected', 'false');
      for (const p of panels) p.classList.remove('is-active');
      tab.setAttribute('aria-selected', 'true');
      const target = document.getElementById(tab.getAttribute('aria-controls'));
      if (target) target.classList.add('is-active');
    });
  }

  // Region chips
  for (const chip of document.querySelectorAll('#regionChips .chip-btn')) {
    chip.addEventListener('click', () => {
      for (const c of document.querySelectorAll('#regionChips .chip-btn')) c.classList.remove('is-active');
      chip.classList.add('is-active');
      state.region = chip.getAttribute('data-region');
      state.selectedFnId = null;
      renderAll();
    });
  }

  document.getElementById('roleSelect').addEventListener('change', (e) => {
    state.role = e.target.value;
    renderAll();
  });
  document.getElementById('catFilter').addEventListener('change', (e) => {
    state.category = e.target.value;
    renderAll();
  });
  document.getElementById('clearFnBtn').addEventListener('click', () => {
    state.selectedFnId = null;
    renderAll();
  });

  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    const out = exportAssetsToCsv(state.assets, getAccessOpts());
    document.getElementById('exportPreview').textContent =
      `OWASP CWE-1236 Safe CSV (${out.rowCount} OCAP-permitted rows for ${state.role}):\n` + out.csv.split('\n').slice(0, 6).join('\n');
  });

  document.getElementById('exportGeoBtn').addEventListener('click', () => {
    const gj = exportAssetsToGeoJson(state.assets, getAccessOpts());
    document.getElementById('exportPreview').textContent =
      `RFC 7946 GeoJSON (${gj.features.length} features — ArcGIS/QGIS ready):\n` +
      JSON.stringify({ type: gj.type, sampleFeature: gj.features[0] || null }, null, 2);
  });

  // Scenario sliders
  for (const id of ['slBudget', 'slCold', 'slYouth', 'slNorth']) {
    document.getElementById(id).addEventListener('input', renderScenario);
  }

  // Community & Farmer Submission Intake
  document.getElementById('intakeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const res = createFarmerSubmission({
      fnId: document.getElementById('subFn').value,
      title: document.getElementById('subTitle').value,
      category: document.getElementById('subCategory').value,
      ocapTier: document.getElementById('subOcap').value,
      seasonality: document.getElementById('subSeason').value,
      youthProgram: document.getElementById('subYouthChk').checked,
      note: document.getElementById('subNote').value,
    }, state.assets.length);

    if (!res.ok) {
      document.getElementById('intakeStatus').textContent = `Validation blocked: ${res.reason}`;
      return;
    }
    state.assets.unshift(res.record);
    document.getElementById('subTitle').value = '';
    document.getElementById('subNote').value = '';
    document.getElementById('intakeStatus').textContent =
      `Queued ${res.record.id} (${res.record.title}) as PENDING_REVIEW. Auto-redactions: ${res.record.piiAutoRedacted}.`;
    renderAll();
  });

  // Path-traversal validator
  document.getElementById('checkPathBtn').addEventListener('click', () => {
    const val = document.getElementById('exportPathInput').value;
    const res = sanitizeExportPath(val);
    document.getElementById('pathCheckOut').textContent = res.ok
      ? `ALLOWED: ${res.safeName} (${res.reason})`
      : `BLOCKED: ${res.reason}`;
  });

  // Band Consent Withdrawal toggles
  const syncWithdraw = () => {
    state.withdrawnBands = new Set();
    if (document.getElementById('chkWithdrawCurve').checked) state.withdrawnBands.add('FN08');
    if (document.getElementById('chkWithdrawNipissing').checked) state.withdrawnBands.add('FN21');
    renderAll();
  };
  document.getElementById('chkWithdrawCurve').addEventListener('change', syncWithdraw);
  document.getElementById('chkWithdrawNipissing').addEventListener('change', syncWithdraw);

  // DAG tests
  document.getElementById('runValidDagBtn').addEventListener('click', () => {
    const dag = validateGovernanceDag([
      { from: 'Farmer_Community_Intake', to: 'PII_HarvestGPS_Scrub' },
      { from: 'PII_HarvestGPS_Scrub', to: 'Band_EDO_Consent_Check' },
      { from: 'Band_EDO_Consent_Check', to: 'AN_AgLead_QA' },
      { from: 'AN_AgLead_QA', to: 'OCAP_Tiered_Map_Publish' },
      { from: 'OCAP_Tiered_Map_Publish', to: 'GGI_Regional_Gap_Analytics' },
    ]);
    document.getElementById('dagOut').textContent = `OK (${dag.nodeCount} nodes): ${dag.order.join(' -> ')}`;
  });
  document.getElementById('runCycleDagBtn').addEventListener('click', () => {
    const cyc = validateGovernanceDag([
      { from: 'Band_EDO_Consent_Check', to: 'AN_AgLead_QA' },
      { from: 'AN_AgLead_QA', to: 'Band_EDO_Consent_Check' },
    ]);
    const proto = validateGovernanceDag([{ from: '__proto__', to: 'Publish' }]);
    document.getElementById('dagOut').textContent = `Cycle Test -> ${cyc.reason}\nPrototype Test -> ${proto.reason}`;
  });

  // PII & Harvest GPS scrubber
  const runPii = () => {
    const txt = document.getElementById('piiInput').value;
    const res = scrubSensitiveIndigenousData(txt);
    document.getElementById('piiOut').textContent =
      `Redactions (${res.totalRedactions}): ${JSON.stringify(res.counts)}\nScrubbed Output:\n${res.scrubbed}`;
  };
  document.getElementById('runPiiBtn').addEventListener('click', runPii);
  runPii();
}

initSelects();
bindEvents();
renderAll();
