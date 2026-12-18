/**
 * Meridian Crisis Observatory — Interactive Atlas & Publication Controller
 * Strictly safe DOM manipulation (zero innerHTML). Full ARIA keyboard support,
 * Escape tooltip dismissal (WCAG 2.2 SC 1.4.13), RFC 4180 formula-safe CSV export,
 * and responsive mobile/desktop SVG chart orchestration.
 */

'use strict';

(function () {
  const { AtlasData, AtlasCharts } = window;
  const { formatUSD } = AtlasCharts;

  const mobileMql = window.matchMedia('(max-width: 640px)');

  const state = {
    region: 'all',
    hazard: 'multi',
    sharePct: 38,
    activeHubId: 'luzon',
    activeTab: 'panel-atlas',
    tableOpen: false,
    cvdMode: 'normal',
    isMobile: mobileMql.matches,
    tooltipAnchor: null,
    scenario: null
  };

  const els = {};

  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function clearEl(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  /**
   * RFC 4180 + Spreadsheet Formula-Injection Neutralizing CSV Cell Escaper
   */
  function escapeCsvCell(val) {
    let str = val === null || val === undefined ? '' : String(val);
    if (/^[=+\-@\t\r]/.test(str)) {
      str = "'" + str;
    }
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function cacheElements() {
    els.tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    els.panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

    els.selectRegion = document.getElementById('select-region');
    els.selectHazard = document.getElementById('select-hazard');
    els.sliderShare = document.getElementById('slider-share');
    els.sliderReadout = document.getElementById('slider-share-readout');
    els.btnReset = document.getElementById('btn-reset-scenario');

    els.kpiPool = document.getElementById('kpi-pool');
    els.kpiPoolSub = document.getElementById('kpi-pool-sub');
    els.kpiLead = document.getElementById('kpi-lead');
    els.kpiLeadSub = document.getElementById('kpi-lead-sub');
    els.kpiGap = document.getElementById('kpi-gap');
    els.kpiGapSub = document.getElementById('kpi-gap-sub');
    els.kpiPop = document.getElementById('kpi-pop');
    els.kpiPopSub = document.getElementById('kpi-pop-sub');

    els.fig2Subtitle = document.getElementById('fig2-subtitle');

    els.chartRisk = document.getElementById('chart-risk-layering');
    els.chartSpeed = document.getElementById('chart-speed-welfare');
    els.chartMap = document.getElementById('chart-regional-map');

    els.btnToggleTable = document.getElementById('btn-toggle-table');
    els.tableDrawer = document.getElementById('fig1-table-drawer');
    els.tableCaption = document.getElementById('fig1-table-caption');
    els.tableBody = document.getElementById('fig1-table-body');
    els.btnExportCsv = document.getElementById('btn-export-csv');
    els.btnExportJson = document.getElementById('btn-export-json');
    els.exportStatus = document.getElementById('export-status');

    els.hubRegion = document.getElementById('hub-detail-region');
    els.hubName = document.getElementById('hub-detail-name');
    els.hubHazard = document.getElementById('hub-detail-hazard');
    els.hubRatioBar = document.getElementById('hub-ratio-bar');
    els.hubRatioPre = document.getElementById('hub-ratio-pre');
    els.hubMPre = document.getElementById('hub-m-pre');
    els.hubMGap = document.getElementById('hub-m-gap');
    els.hubMLead = document.getElementById('hub-m-lead');
    els.hubMPop = document.getElementById('hub-m-pop');
    els.hubSummary = document.getElementById('hub-detail-summary');
    els.hubChipList = document.getElementById('hub-chip-list');

    // Tab 2 A4 Brief
    els.briefSyncLabel = document.getElementById('brief-sync-label');
    els.btnJumpAtlas = document.getElementById('btn-jump-atlas');
    els.btnPrintBrief = document.getElementById('btn-print-brief');
    els.a4ScopeKicker = document.getElementById('a4-scope-kicker');
    els.a4Deck = document.getElementById('a4-deck');
    els.a4ExecText = document.getElementById('a4-exec-text');
    els.a4KpiPool = document.getElementById('a4-kpi-pool');
    els.a4KpiLead = document.getElementById('a4-kpi-lead');
    els.a4KpiGap = document.getElementById('a4-kpi-gap');
    els.a4KpiPop = document.getElementById('a4-kpi-pop');
    els.a4ChartRisk = document.getElementById('a4-chart-risk');
    els.a4ChartSpeed = document.getElementById('a4-chart-speed');
    els.a4LayerRetVal = document.getElementById('a4-layer-ret-val');
    els.a4LayerRetNote = document.getElementById('a4-layer-ret-note');
    els.a4LayerConVal = document.getElementById('a4-layer-con-val');
    els.a4LayerConNote = document.getElementById('a4-layer-con-note');
    els.a4LayerParVal = document.getElementById('a4-layer-par-val');
    els.a4LayerParNote = document.getElementById('a4-layer-par-note');
    els.a4P2Scope = document.getElementById('a4-p2-scope');
    els.a4P2Narr2 = document.getElementById('a4-p2-narrative2');
    els.a4FindingsList = document.getElementById('a4-findings-list');
    els.a4TierBody = document.getElementById('a4-tier-body');
    els.a4CorridorGrid = document.getElementById('a4-corridor-grid');

    // Tab 3 Design System
    els.cvdButtons = Array.from(document.querySelectorAll('[data-cvd-mode]'));
    els.cvdStage = document.getElementById('cvd-stage');
    els.cvdSpecimenChart = document.getElementById('cvd-specimen-chart');
    els.wcagAuditBody = document.getElementById('wcag-audit-body');
    els.chartMatrixGrid = document.getElementById('chart-matrix-grid');

    els.tooltip = document.getElementById('atlas-tooltip');
  }

  /**
   * Floating Accessible Tooltip Manager (viewport-safe clamping + Escape dismiss)
   */
  function showTooltip(title, rows, evt, anchorEl) {
    const tt = els.tooltip;
    clearEl(tt);
    tt.appendChild(createEl('div', 'tt-title', title));
    rows.forEach(([label, val]) => {
      const row = createEl('div', 'tt-row');
      row.appendChild(createEl('span', null, label));
      row.appendChild(createEl('span', 'tt-val', val));
      tt.appendChild(row);
    });

    state.tooltipAnchor = anchorEl || null;
    tt.classList.add('is-visible');
    tt.setAttribute('aria-hidden', 'false');

    let px = 0;
    let py = 0;
    if (evt && typeof evt.clientX === 'number' && evt.clientX > 0) {
      px = evt.clientX + 16;
      py = evt.clientY - 12;
    } else if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
      const rect = anchorEl.getBoundingClientRect();
      px = rect.left + rect.width / 2 + 12;
      py = rect.top - 10;
    }

    const ttRect = tt.getBoundingClientRect();
    const maxLeft = window.innerWidth - ttRect.width - 14;
    const maxTop = window.innerHeight - ttRect.height - 14;
    const clampedX = Math.max(12, Math.min(maxLeft, px));
    const clampedY = Math.max(12, Math.min(maxTop, py));
    tt.style.left = `${clampedX}px`;
    tt.style.top = `${clampedY}px`;
  }

  function hideTooltip() {
    state.tooltipAnchor = null;
    els.tooltip.classList.remove('is-visible');
    els.tooltip.setAttribute('aria-hidden', 'true');
  }

  function clearActiveSvgTargets() {
    document.querySelectorAll('.interactive-target.is-active').forEach((n) => {
      n.classList.remove('is-active');
    });
  }

  function toggleTooltipFor(title, rows, evt, anchorEl) {
    const isSameOpen = els.tooltip.classList.contains('is-visible') && state.tooltipAnchor === anchorEl;
    if (isSameOpen) {
      hideTooltip();
      if (anchorEl) anchorEl.classList.remove('is-active');
    } else {
      clearActiveSvgTargets();
      if (anchorEl) anchorEl.classList.add('is-active');
      showTooltip(title, rows, evt, anchorEl);
    }
  }

  /**
   * ARIA Tablist Controller (click + ArrowLeft/ArrowRight/Home/End)
   */
  function activateTab(tabBtn, focusPanel) {
    const targetPanelId = tabBtn.getAttribute('aria-controls');
    state.activeTab = targetPanelId;

    els.tabs.forEach((btn) => {
      const selected = btn === tabBtn;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.setAttribute('tabindex', selected ? '0' : '-1');
    });

    els.panels.forEach((panel) => {
      const match = panel.id === targetPanelId;
      panel.hidden = !match;
    });

    hideTooltip();
    clearActiveSvgTargets();

    if (focusPanel) {
      const activePanel = document.getElementById(targetPanelId);
      if (activePanel) activePanel.focus({ preventScroll: true });
    }
  }

  function initTabs() {
    els.tabs.forEach((btn, index) => {
      btn.addEventListener('click', () => activateTab(btn, false));
      btn.addEventListener('keydown', (e) => {
        let nextIndex = null;
        if (e.key === 'ArrowRight') nextIndex = (index + 1) % els.tabs.length;
        else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + els.tabs.length) % els.tabs.length;
        else if (e.key === 'Home') nextIndex = 0;
        else if (e.key === 'End') nextIndex = els.tabs.length - 1;

        if (nextIndex !== null) {
          e.preventDefault();
          els.tabs[nextIndex].focus();
          activateTab(els.tabs[nextIndex], false);
        }
      });
    });

    els.btnJumpAtlas.addEventListener('click', () => {
      const atlasTab = document.getElementById('tab-atlas');
      activateTab(atlasTab, false);
      els.selectRegion.focus();
    });

    els.btnPrintBrief.addEventListener('click', () => {
      window.print();
    });
  }

  /**
   * Update Hub Detail Card & Numbered Quick-Select Chips (Figure 3)
   */
  function renderHubDetail(scenario) {
    const focusedHubs = scenario.hubs.filter((h) => h.isFocused);
    let hub = scenario.hubs.find((h) => h.id === state.activeHubId && h.isFocused);
    if (!hub) {
      hub = focusedHubs[0] || scenario.hubs[0];
      state.activeHubId = hub.id;
    }

    els.hubRegion.textContent = `${hub.regionName} · Hub #${hub.num}`;
    els.hubName.textContent = hub.name;
    els.hubHazard.textContent = `Dominant hazard: ${hub.dominantHazard}`;
    els.hubRatioPre.style.width = `${hub.coveragePct}%`;
    els.hubRatioBar.setAttribute(
      'aria-label',
      `${hub.coveragePct}% pre-arranged funding versus ${(100 - hub.coveragePct).toFixed(1)}% unfunded gap`
    );

    els.hubMPre.textContent = `${formatUSD(hub.preArrangedM)} (${hub.coveragePct.toFixed(0)}%)`;
    els.hubMGap.textContent = formatUSD(hub.gapM);
    els.hubMLead.textContent = `${hub.leadDays} days`;
    els.hubMPop.textContent = `${hub.exposedM.toFixed(1)}M`;
    els.hubSummary.textContent = hub.summary;

    clearEl(els.hubChipList);
    focusedHubs.forEach((item) => {
      const chip = createEl('button', 'hub-chip');
      chip.type = 'button';
      chip.setAttribute('aria-pressed', item.id === hub.id ? 'true' : 'false');
      chip.appendChild(createEl('span', 'hub-chip-num', `${item.num}.`));
      chip.appendChild(document.createTextNode(item.shortLabel));
      chip.addEventListener('click', () => {
        state.activeHubId = item.id;
        renderHubDetail(state.scenario);
        renderMapChart(state.scenario, false);
      });
      els.hubChipList.appendChild(chip);
    });
  }

  function renderMapChart(scenario, restoreFocus) {
    const hadMapFocus = restoreFocus || (els.chartMap && els.chartMap.contains(document.activeElement));

    AtlasCharts.renderRegionalMap(els.chartMap, scenario, {
      mobile: state.isMobile,
      activeHubId: state.activeHubId,
      onHoverHub: (hub, evt, node) => {
        showTooltip(
          `#${hub.num} ${hub.name}`,
          [
            ['Region', hub.regionName],
            ['1-in-100 yr Stress', formatUSD(hub.stressNeedM)],
            ['Pre-Arranged Pool', `${formatUSD(hub.preArrangedM)} (${hub.coveragePct.toFixed(1)}%)`],
            ['Unfunded Gap', formatUSD(hub.gapM)],
            ['Median Lead Time', `${hub.leadDays} days`]
          ],
          evt,
          node
        );
      },
      onLeaveHub: hideTooltip,
      onSelectHub: (hub) => {
        const focusedInsideMap = els.chartMap.contains(document.activeElement);
        state.activeHubId = hub.id;
        renderHubDetail(state.scenario);
        renderMapChart(state.scenario, focusedInsideMap);
      }
    });

    // Preserve keyboard focus when activating a hub inside the map SVG
    if (hadMapFocus) {
      const targetHubEl = els.chartMap.querySelector(`.map-hub[data-hub-id="${state.activeHubId}"]`);
      if (targetHubEl && typeof targetHubEl.focus === 'function') {
        targetHubEl.focus({ preventScroll: true });
      }
    }
  }

  /**
   * Populate Accessible Data Table (Figure 1)
   */
  function renderAccessibleTable(scenario) {
    els.tableCaption.textContent =
      `Risk-Layering Financing Schedule — ${scenario.region.name} · ${scenario.hazard.name} · ${scenario.sharePct}% Pre-Arranged Share (USD, Illustrative Synthetic Model)`;

    clearEl(els.tableBody);
    scenario.tiers.forEach((tier) => {
      const tr = createEl('tr');
      tr.appendChild(createEl('td', null, tier.label));
      tr.appendChild(createEl('td', null, formatUSD(tier.totalNeed, true)));
      tr.appendChild(createEl('td', null, formatUSD(tier.retention, true)));
      tr.appendChild(createEl('td', null, formatUSD(tier.contingent, true)));
      tr.appendChild(createEl('td', null, formatUSD(tier.parametric, true)));
      tr.appendChild(createEl('td', 'col-pre', formatUSD(tier.preArranged, true)));
      tr.appendChild(createEl('td', 'col-gap', formatUSD(tier.gap, true)));
      tr.appendChild(createEl('td', null, `${tier.coveragePct.toFixed(1)}%`));
      els.tableBody.appendChild(tr);
    });
  }

  /**
   * Sync Tab 2 — 2-Page A4 Policy Brief Print Master
   */
  function renderPolicyBrief(scenario) {
    const { region, hazard, sharePct, kpis, caps, curves, corridorSummaries } = scenario;
    const [pWin0, pWin1] = curves.parametricWindow;

    els.briefSyncLabel.textContent =
      `Live synced with Atlas: ${region.name} · ${hazard.name} · ${sharePct}% Pre-Arranged`;

    els.a4ScopeKicker.textContent =
      `REGIONAL BRIEFING · ${region.name.toUpperCase()} · ${hazard.name.toUpperCase()}`;

    els.a4Deck.textContent =
      `Modeling sovereign risk layering across 1-in-2 yr to 1-in-100 yr shocks in ${region.name} under a ${sharePct}% pre-arranged crisis financing allocation.`;

    els.a4ExecText.textContent =
      `Under the modeled ${hazard.name} scenario for ${region.name}, pre-arranging ${sharePct}% of peak 1-in-100 yr stress needs (${formatUSD(kpis.stressNeed100, true)}) builds a ${formatUSD(kpis.preArrangedPoolM, true)} liquidity pool across national reserves (${formatUSD(caps.retention, true)}), contingent credit (${formatUSD(caps.contingent, true)}), and parametric insurance (${formatUSD(caps.parametric, true)}). Median disbursement lead time improves to ${kpis.medianLeadDays} days—saving ${kpis.daysSavedVsAppeal} days versus discretionary appeals—while extending coverage to ${kpis.protectedPopM.toFixed(1)}M vulnerable residents (${kpis.protectedPopPct.toFixed(1)}%).`;

    els.a4KpiPool.textContent = formatUSD(kpis.preArrangedPoolM, true);
    els.a4KpiLead.textContent = `${kpis.medianLeadDays} days`;
    els.a4KpiGap.textContent = formatUSD(kpis.gap100M, true);
    els.a4KpiPop.textContent = `${kpis.protectedPopM.toFixed(1)}M`;

    // Page 1 3-Column Sovereign Risk-Layering Instrument Strip
    els.a4LayerRetVal.textContent = `${formatUSD(caps.retention, true)} (${caps.retentionPct}%)`;
    els.a4LayerRetNote.textContent = `Absorbs recurring 1-in-2 to 1-in-5 yr shocks; ~${kpis.retentionDays}d treasury release.`;
    els.a4LayerConVal.textContent = `${formatUSD(caps.contingent, true)} (${caps.contingentPct}%)`;
    els.a4LayerConNote.textContent = `Bridges mid-severity 1-in-10 to 1-in-25 yr surges; ~${kpis.contingentDays}d drawdown.`;
    els.a4LayerParVal.textContent = `${formatUSD(caps.parametric, true)} (${caps.parametricPct}%)`;
    els.a4LayerParNote.textContent = `Transfers extreme tail risk via index triggers; ${pWin0}–${pWin1}d payout.`;

    els.a4P2Scope.textContent = `${region.shortName.toUpperCase()} · ${sharePct}% PRE-ARRANGED`;

    els.a4P2Narr2.textContent =
      `In this ${region.name} configuration, sequencing retention reserves below contingent credit and index-triggered parametric facilities preserves an estimated ${kpis.scenarioWelfarePct}% of household welfare per dollar mobilized at the ${kpis.medianLeadDays}-day blended disbursement horizon.`;

    // Print-optimized Vector SVG Figures (live synced!)
    AtlasCharts.renderRiskLayeringChart(els.a4ChartRisk, scenario, {
      idSuffix: 'print',
      compact: true,
      interactive: false
    });
    AtlasCharts.renderSpeedWelfareChart(els.a4ChartSpeed, scenario, {
      compact: true,
      interactive: false
    });

    // Key Findings Callout Rail
    clearEl(els.a4FindingsList);
    const findings = [
      `Pre-arranged liquidity (${formatUSD(kpis.preArrangedPoolM, true)}) covers ${kpis.tier25CoveragePct.toFixed(1)}% of a severe 1-in-25 yr shock, leaving a ${formatUSD(kpis.gap25M, true)} post-shock residual deficit.`,
      `Parametric triggers disburse within ${pWin0}–${pWin1} days compared with ${kpis.baselineAppealDays} days for traditional post-disaster appeals.`,
      `Blended disbursement compresses delivery lag by ${kpis.daysSavedVsAppeal} days, preserving ${kpis.scenarioWelfarePct}% of household welfare per dollar.`,
      `Modeled annual expected financing requirement across focus corridors averages ${formatUSD(kpis.annualExpectedNeedM, true)} per year.`
    ];
    findings.forEach((text) => {
      els.a4FindingsList.appendChild(createEl('li', null, text));
    });

    // Page 2 Compact 6-Tier Schedule Table
    clearEl(els.a4TierBody);
    scenario.tiers.forEach((tier) => {
      const tr = createEl('tr');
      tr.appendChild(createEl('td', null, tier.shortLabel));
      tr.appendChild(createEl('td', null, formatUSD(tier.totalNeed, true)));
      tr.appendChild(createEl('td', null, formatUSD(tier.preArranged, true)));
      tr.appendChild(createEl('td', null, formatUSD(tier.gap, true)));
      tr.appendChild(createEl('td', null, `${Math.round(tier.coveragePct)}%`));
      els.a4TierBody.appendChild(tr);
    });

    // Page 2 3-Region Corridor Coverage Spotlight Strip
    clearEl(els.a4CorridorGrid);
    corridorSummaries.forEach((c) => {
      const cell = createEl('div', 'a4-corridor-cell' + (c.isSelected ? ' is-focus' : ''));
      cell.appendChild(createEl('span', 'a4-corridor-name', c.name));
      cell.appendChild(createEl('span', 'a4-corridor-stat', `${c.coveragePct}% · ${c.leadDays}d`));
      els.a4CorridorGrid.appendChild(cell);
    });
  }

  /**
   * Full Scenario Render Pipeline
   */
  function updateScenario() {
    hideTooltip();
    clearActiveSvgTargets();
    const scenario = AtlasData.computeScenario(state.region, state.hazard, state.sharePct);
    state.scenario = scenario;

    // Slider accessibility + live teal progress fill sync
    const pctFill = ((scenario.sharePct - 10) / 65) * 100;
    els.sliderShare.style.setProperty('--slider-pct', `${pctFill.toFixed(2)}%`);
    els.sliderReadout.textContent = `${scenario.sharePct}%`;
    els.sliderShare.setAttribute('aria-valuenow', String(scenario.sharePct));
    els.sliderShare.setAttribute('aria-valuetext', `${scenario.sharePct} percent pre-arranged crisis financing`);

    // Sync Figure 2 subtitle dynamically with active parametric trigger window
    const [pWin0, pWin1] = scenario.curves.parametricWindow;
    els.fig2Subtitle.textContent =
      `Comparing retained household consumption and productive assets per $1 mobilized under pre-arranged parametric triggers (${pWin0}–${pWin1} days) against post-shock discretionary appeals (90–180 days).`;

    // Update 4 Live KPI Readouts
    const { kpis } = scenario;
    els.kpiPool.textContent = formatUSD(kpis.preArrangedPoolM, true);
    els.kpiPoolSub.textContent = `${scenario.sharePct}% of 1-in-100 yr stress need (${formatUSD(kpis.stressNeed100, true)})`;

    els.kpiLead.textContent = `${kpis.medianLeadDays} days`;
    els.kpiLeadSub.textContent = `${kpis.daysSavedVsAppeal} days faster than ${kpis.baselineAppealDays}d discretionary appeal`;

    els.kpiGap.textContent = formatUSD(kpis.gap100M, true);
    els.kpiGapSub.textContent = `1-in-100 yr deficit · 1-in-25 yr gap ${formatUSD(kpis.gap25M, true)}`;

    els.kpiPop.textContent = `${kpis.protectedPopM.toFixed(1)}M`;
    els.kpiPopSub.textContent = `${kpis.protectedPopPct.toFixed(1)}% of ${kpis.exposedPopM.toFixed(1)}M exposed residents`;

    // Figure 1 — Risk-Layering Stacked Column Chart
    const tierRows = (tier) => [
      ['Total Financing Need', formatUSD(tier.totalNeed, true)],
      ['Retention Reserve', formatUSD(tier.retention, true)],
      ['Contingent Credit', formatUSD(tier.contingent, true)],
      ['Parametric Cover', formatUSD(tier.parametric, true)],
      ['Unfunded Gap', formatUSD(tier.gap, true)],
      ['Pre-Arranged Coverage', `${tier.coveragePct.toFixed(1)}%`]
    ];

    AtlasCharts.renderRiskLayeringChart(els.chartRisk, scenario, {
      idSuffix: 'web',
      compact: false,
      mobile: state.isMobile,
      interactive: true,
      onHover: (tier, evt, node) => showTooltip(`${tier.label} Shock (${scenario.region.shortName})`, tierRows(tier), evt, node),
      onLeave: hideTooltip,
      onToggle: (tier, evt, node) => toggleTooltipFor(`${tier.label} Shock (${scenario.region.shortName})`, tierRows(tier), evt, node)
    });

    // Figure 2 — Disbursement Speed vs. Welfare Preservation Curve
    const curveRows = (pt) => [
      ['Pre-Arranged Trigger', `${pt.parametricWelfare}% welfare`],
      ['Discretionary Appeal', `${pt.appealWelfare}% welfare`],
      ['Early-Action Dividend', `+${pt.dividend} pts`]
    ];

    AtlasCharts.renderSpeedWelfareChart(els.chartSpeed, scenario, {
      compact: false,
      mobile: state.isMobile,
      interactive: true,
      onHover: (pt, evt, node) => showTooltip(`Day ${pt.day} Post-Shock`, curveRows(pt), evt, node),
      onLeave: hideTooltip,
      onToggle: (pt, evt, node) => toggleTooltipFor(`Day ${pt.day} Post-Shock`, curveRows(pt), evt, node)
    });

    // Figure 3 — Regional Cartography + Hub Detail Card
    renderHubDetail(scenario);
    renderMapChart(scenario, false);

    // Accessible Data Table + Tab 2 A4 Print Master
    renderAccessibleTable(scenario);
    renderPolicyBrief(scenario);
  }

  /**
   * Real Blob File Export (CSV & JSON) + Live Accessible Status Announcement
   */
  function triggerBlobDownload(content, filename, mimeType, statusMessage) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    els.exportStatus.textContent = statusMessage;
  }

  function exportCSV() {
    const s = state.scenario;
    const headerRow = [
      'Return_Period',
      'Annual_Probability',
      'Total_Need_USD_M',
      'Retention_Reserve_USD_M',
      'Contingent_Credit_USD_M',
      'Parametric_Insurance_USD_M',
      'Pre_Arranged_Total_USD_M',
      'Unfunded_Gap_USD_M',
      'Coverage_Pct'
    ].map(escapeCsvCell).join(',');

    const lines = [
      '# Meridian Crisis Observatory - Atlas of Pre-Arranged Crisis Finance (2027 Illustrative Specimen)',
      '# Disclosure: Illustrative synthetic dataset - methodology demonstration',
      `# Scenario: Region=${s.region.name} | Hazard=${s.hazard.name} | Pre-Arranged Share=${s.sharePct}%`,
      headerRow
    ];

    s.tiers.forEach((t) => {
      lines.push([
        t.label,
        t.annualProb.toFixed(2),
        t.totalNeed,
        t.retention,
        t.contingent,
        t.parametric,
        t.preArranged,
        t.gap,
        t.coveragePct.toFixed(1)
      ].map(escapeCsvCell).join(','));
    });

    const slug = `meridian-atlas-${s.region.id}-${s.hazard.id}-${s.sharePct}pct.csv`;
    triggerBlobDownload(
      lines.join('\r\n'),
      slug,
      'text/csv;charset=utf-8;',
      `Exported ${slug} (${s.tiers.length} return-period tiers).`
    );
  }

  function exportJSON() {
    const s = state.scenario;
    const payload = {
      imprint: 'Meridian Crisis Observatory',
      specimen: 'Atlas of Pre-Arranged Crisis Finance — 2027 Policy Specimen',
      disclosure: 'Illustrative synthetic dataset — methodology demonstration',
      scenario: {
        region: s.region.name,
        hazard: s.hazard.name,
        preArrangedSharePct: s.sharePct
      },
      kpis: s.kpis,
      instrumentCapsUSDm: s.caps,
      returnPeriodTiers: s.tiers,
      regionalHubs: s.hubs.filter((h) => h.isFocused).map((h) => ({
        number: h.num,
        name: h.name,
        region: h.regionName,
        dominantHazard: h.dominantHazard,
        stressNeedUSDm: h.stressNeedM,
        preArrangedUSDm: h.preArrangedM,
        unfundedGapUSDm: h.gapM,
        coveragePct: h.coveragePct,
        medianLeadDays: h.leadDays
      }))
    };

    const slug = `meridian-atlas-${s.region.id}-${s.hazard.id}-${s.sharePct}pct.json`;
    triggerBlobDownload(
      JSON.stringify(payload, null, 2),
      slug,
      'application/json;charset=utf-8;',
      `Exported ${slug} (complete scenario JSON).`
    );
  }

  /**
   * Initialize Tab 3 — Accessible Data-Viz & Brand Token System
   */
  function initDesignSystemTab() {
    AtlasCharts.renderSpecimenPreview(els.cvdSpecimenChart, { mobile: state.isMobile });
    els.cvdButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-cvd-mode');
        state.cvdMode = mode;
        els.cvdStage.setAttribute('data-cvd', mode);
        els.cvdButtons.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      });
    });

    clearEl(els.wcagAuditBody);
    AtlasData.DESIGN_TOKENS.forEach((t) => {
      const crBg = AtlasData.contrastRatio(t.hex, '#FAFAF7');
      const crWhite = AtlasData.contrastRatio(t.hex, '#FFFFFF');
      const tr = createEl('tr');

      const tdToken = createEl('td');
      const wrap = createEl('span', 'token-swatch-cell');
      const dot = createEl('span', 'token-dot');
      dot.style.backgroundColor = t.hex;
      wrap.appendChild(dot);
      const nameWrap = createEl('span', 'token-name-stack');
      nameWrap.appendChild(createEl('strong', null, t.name));
      nameWrap.appendChild(createEl('code', 'token-var', t.token));
      wrap.appendChild(nameWrap);
      tdToken.appendChild(wrap);
      tr.appendChild(tdToken);

      tr.appendChild(createEl('td', null, t.hex));
      tr.appendChild(createEl('td', null, `${crBg.toFixed(2)}:1`));
      tr.appendChild(createEl('td', null, `${crWhite.toFixed(2)}:1`));

      const tdBadge = createEl('td');
      const badgeClass = crBg >= 7 ? 'wcag-pill wcag-aaa' : 'wcag-pill wcag-aa';
      const badgeLabel = crBg >= 7 ? 'WCAG AAA' : (crBg >= 4.5 ? 'WCAG AA' : 'UI 1.4.11 AA');
      tdBadge.appendChild(createEl('span', badgeClass, badgeLabel));
      tr.appendChild(tdBadge);

      tr.appendChild(createEl('td', null, `${t.role}. ${t.cvdNote}`));
      els.wcagAuditBody.appendChild(tr);
    });

    clearEl(els.chartMatrixGrid);
    AtlasData.CHART_MATRIX.forEach((item) => {
      const card = createEl('article', 'matrix-card');
      const head = createEl('div', 'matrix-card-head');
      head.appendChild(createEl('h3', null, item.name));
      head.appendChild(AtlasCharts.createMatrixGlyph(item.glyph));
      card.appendChild(head);

      const pBest = createEl('p', 'matrix-meta');
      pBest.appendChild(createEl('strong', null, 'Best for: '));
      pBest.appendChild(document.createTextNode(item.bestFor));
      card.appendChild(pBest);

      const pAvoid = createEl('p', 'matrix-meta');
      pAvoid.appendChild(createEl('strong', null, 'Avoid when: '));
      pAvoid.appendChild(document.createTextNode(item.avoidWhen));
      card.appendChild(pAvoid);

      const pA11y = createEl('p', 'matrix-meta');
      pA11y.appendChild(createEl('strong', null, 'Accessibility redundancy: '));
      pA11y.appendChild(document.createTextNode(item.redundancy));
      card.appendChild(pA11y);

      els.chartMatrixGrid.appendChild(card);
    });
  }

  function initControls() {
    els.selectRegion.addEventListener('change', (e) => {
      state.region = e.target.value;
      updateScenario();
    });

    els.selectHazard.addEventListener('change', (e) => {
      state.hazard = e.target.value;
      updateScenario();
    });

    els.sliderShare.addEventListener('input', (e) => {
      state.sharePct = Number(e.target.value);
      updateScenario();
    });

    els.btnReset.addEventListener('click', () => {
      state.region = 'all';
      state.hazard = 'multi';
      state.sharePct = 38;
      state.activeHubId = 'luzon';
      els.selectRegion.value = state.region;
      els.selectHazard.value = state.hazard;
      els.sliderShare.value = String(state.sharePct);
      els.exportStatus.textContent = 'Scenario restored to default baseline (All Focus Regions · Multi-Hazard · 38%).';
      updateScenario();
    });

    els.btnToggleTable.addEventListener('click', () => {
      state.tableOpen = !state.tableOpen;
      els.tableDrawer.hidden = !state.tableOpen;
      els.btnToggleTable.setAttribute('aria-expanded', state.tableOpen ? 'true' : 'false');
      els.btnToggleTable.textContent = state.tableOpen
        ? 'Hide Accessible Data Table'
        : 'View Accessible Data Table';
    });

    els.btnExportCsv.addEventListener('click', exportCSV);
    els.btnExportJson.addEventListener('click', exportJSON);

    // WCAG 2.2 SC 1.4.13: Escape key dismisses active hover/focus tooltips
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        hideTooltip();
        clearActiveSvgTargets();
      }
    });

    // Re-render responsive SVG viewBoxes on <= 640px breakpoint transitions
    const onBreakpointChange = (e) => {
      state.isMobile = e.matches;
      AtlasCharts.renderSpecimenPreview(els.cvdSpecimenChart, { mobile: state.isMobile });
      updateScenario();
    };
    if (typeof mobileMql.addEventListener === 'function') {
      mobileMql.addEventListener('change', onBreakpointChange);
    } else if (typeof mobileMql.addListener === 'function') {
      mobileMql.addListener(onBreakpointChange);
    }
  }

  function init() {
    cacheElements();
    initTabs();
    initControls();
    initDesignSystemTab();
    updateScenario();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
