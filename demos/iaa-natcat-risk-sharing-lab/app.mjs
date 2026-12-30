import {
  CASE_STUDIES,
  NON_DUPLICATION_MAP,
  SUPERVISOR_CHECKLIST,
  DEFAULT_IAA_GOVERNANCE_DAG,
  esc,
  evaluateRiskSharing,
  wilsonScoreInterval,
  checkScopeControl,
  buildTriggerCsv,
  validateSafeFilename,
  scrubConfidentialPii,
  validateGovernanceDag,
} from './engine.mjs';

const state = {
  caseId: 'mature_flood',
  severityMult: 1.0,
  uncertaintyUpliftPct: 15,
  deductiblePct: 8,
  poolCapScalePct: 100,
  reHaircutPct: 10,
  checked: new Set(SUPERVISOR_CHECKLIST.map((c) => c.id)),
};

function fmtM(v) {
  return `$${Number(v).toLocaleString('en-US', { maximumFractionDigits: 1 })}M`;
}

function renderWaterfallSvg(res) {
  const rows = [
    { label: '1. Households & Firms Retention', val: res.layers.householdRetention, color: '#334457' },
    { label: '2. Primary Insurers', val: res.layers.primaryInsurers, color: '#01447D' },
    { label: '3. Public-Private Pool & Reinsurers', val: res.layers.poolAndReinsurers, color: '#004A59' },
    { label: '4. Capital Markets / Parametric', val: res.layers.capitalMarkets, color: '#245880' },
    { label: '5. Explicit Sovereign Backstop', val: res.layers.sovereignBackstop, color: '#6B3B00' },
    { label: '6. Uninsured / Post-Event Aid Gap', val: res.layers.uninsuredAndResidualGap, color: '#8A1525' },
  ];
  const maxVal = Math.max(1, res.grossLoss);
  const barX = 250;
  const maxBarW = 340;
  const rowH = 30;
  const h = 44 + rows.length * rowH + 14;

  const bars = rows
    .map((r, i) => {
      const y = 34 + i * rowH;
      const w = Math.max(2, Math.round((r.val / maxVal) * maxBarW));
      const pct = ((r.val / maxVal) * 100).toFixed(1);
      return `
        <text x="10" y="${y + 15}" font-size="11.5" font-weight="700" fill="#0F1A2A">${esc(r.label)}</text>
        <rect x="${barX}" y="${y + 2}" width="${maxBarW}" height="18" rx="4" fill="#DFE7F0" />
        <rect x="${barX}" y="${y + 2}" width="${w}" height="18" rx="4" fill="${esc(r.color)}" />
        <text x="${barX + maxBarW + 10}" y="${y + 15}" font-size="11.5" font-weight="700" font-family="Consolas, monospace" fill="#0F1A2A">${esc(fmtM(r.val))} (${esc(pct)}%)</text>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 740 ${h}" role="img" aria-label="Six-stakeholder natural catastrophe loss allocation waterfall chart">
      <rect x="0" y="0" width="740" height="${h}" fill="#EFF4F9" rx="6" />
      <text x="10" y="19" font-size="11.5" font-weight="700" font-family="Consolas, monospace" fill="#01447D">LOSS ALLOCATION WATERFALL — STRESSED GROSS LOSS: ${esc(fmtM(res.grossLoss))} (${esc(res.caseStudy.peril)})</text>
      ${bars}
    </svg>
  `;
}

function renderCaseSelector() {
  const wrap = document.getElementById('caseSelector');
  wrap.innerHTML = Object.values(CASE_STUDIES)
    .map(
      (cs) => `
      <button type="button" class="case-btn" data-case="${esc(cs.id)}" aria-pressed="${state.caseId === cs.id ? 'true' : 'false'}">
        <strong>${esc(cs.archetype)}</strong>
        <span>${esc(cs.title)} &bull; Take-up ${esc(cs.takeUpPct)}%</span>
      </button>`
    )
    .join('');
}

function renderAll() {
  const res = evaluateRiskSharing(state);

  // Top KPIs
  document.getElementById('kpiGrossLoss').textContent = fmtM(res.grossLoss);
  document.getElementById('kpiGrossSub').textContent = `${res.inputs.severityMult.toFixed(2)}x severity, ${res.inputs.uncertaintyUpliftPct >= 0 ? '+' : ''}${res.inputs.uncertaintyUpliftPct}% uplift`;
  document.getElementById('kpiGapPct').textContent = `${res.metrics.protectionGapPct}%`;
  document.getElementById('kpiGapSub').textContent = `${fmtM(res.layers.uninsuredAndResidualGap)} unfunded / residual`;
  document.getElementById('kpiSovPct').textContent = `${res.metrics.sovereignBudgetPct}%`;
  document.getElementById('kpiSovSub').textContent = `${fmtM(res.metrics.totalSovereignExposure)} total public fiscal hit`;
  document.getElementById('kpiStatus').textContent = res.breachCount >= 3 ? 'RECALIBRATE' : res.breachCount >= 1 ? 'REVIEW' : 'SUSTAINABLE';
  document.getElementById('kpiStatusSub').textContent = `${res.breachCount} breach, ${res.watchCount} watch across 7 triggers`;

  // Slider readouts
  document.getElementById('valSeverity').textContent = `${res.inputs.severityMult.toFixed(2)}x`;
  document.getElementById('valUncertainty').textContent = `${res.inputs.uncertaintyUpliftPct >= 0 ? '+' : ''}${res.inputs.uncertaintyUpliftPct}%`;
  document.getElementById('valDeductible').textContent = `${res.inputs.deductiblePct}%`;
  document.getElementById('valPoolScale').textContent = `${res.inputs.poolCapScalePct}%`;
  document.getElementById('valReHaircut').textContent = `${res.inputs.reHaircutPct}%`;

  // Case selector + metadata bar
  renderCaseSelector();
  document.getElementById('caseMetaBar').innerHTML = `
    <span><strong>Peril:</strong> ${esc(res.caseStudy.peril)}</span>
    <span><strong>Basis Risk:</strong> ${esc(res.caseStudy.basisRiskLevel)}</span>
    <span><strong>Calibration:</strong> ${esc(res.caseStudy.currency)}</span>
  `;

  // Waterfall SVG & reconciliation
  document.getElementById('waterfallWrap').innerHTML = renderWaterfallSvg(res);
  document.getElementById('reconBar').innerHTML = `
    <span>Excel Parity Check: SUM(Layers) = ${esc(fmtM(res.reconciliation.layerSum))} vs Gross ${esc(fmtM(res.grossLoss))}</span>
    <span>Diff: ${esc(res.reconciliation.diff.toFixed(4))} (${res.reconciliation.balanced ? 'BALANCED' : 'CHECK'})</span>
  `;

  // Sustainability metrics table
  const m = res.metrics;
  const rows = [
    ['Protection Gap Share', `${m.protectionGapPct}%`, m.protectionGapPct > 35 ? 'High uninsured household & public-aid exposure' : 'Manageable residual gap under stress'],
    ['Pool Capital Adequacy Ratio', `${m.capitalAdequacyRatio}x`, m.capitalAdequacyRatio < 1.0 ? 'Reserve shortfall — capital/levy review needed' : 'Reserve absorbs modelled stress share'],
    ['Reinsurance Dependency', `${m.reinsuranceDependencyPct}%`, m.reinsuranceDependencyPct > 55 ? 'Sensitive to global hard-market capacity cycles' : 'Balanced private/pool/backstop mix'],
    ['Total Sovereign Contingent Hit', `${fmtM(m.totalSovereignExposure)} (${m.sovereignBudgetPct}% budget)`, `Explicit backstop ${fmtM(res.layers.sovereignBackstop)} + implicit aid ${fmtM(m.implicitPostEventAid)}`],
    ['Subsidised Premium Burden', `${m.effectiveSubsidyPct}%`, 'Monitors affordability vs. cross-subsidy fatigue'],
    ['Active Policyholder Take-Up', `${m.effectiveTakeUpPct}%`, res.caseStudy.notes],
  ];
  document.getElementById('metricsBody').innerHTML = rows
    .map(
      ([k, v, d]) => `
      <tr>
        <td><strong>${esc(k)}</strong></td>
        <td class="num">${esc(v)}</td>
        <td>${esc(d)}</td>
      </tr>`
    )
    .join('');

  // Tab 2 triggers
  document.getElementById('triggersBody').innerHTML = res.triggers
    .map((t) => {
      const cls = t.status === 'BREACH' ? 'badge-breach' : t.status === 'WATCH' ? 'badge-watch' : 'badge-ok';
      return `
        <tr>
          <td class="num"><strong>${esc(t.id)}</strong></td>
          <td><strong>${esc(t.name)}</strong></td>
          <td>${esc(t.metric)}</td>
          <td class="num">${esc(t.value)}</td>
          <td class="num">${esc(t.threshold)}</td>
          <td><span class="badge ${cls}">${esc(t.status)}</span></td>
          <td>${esc(t.action)}</td>
        </tr>`;
    })
    .join('');

  document.getElementById('phaseOutBox').innerHTML = `
    <span><strong>Phase-Out / Eligibility Rule (Sec. 3.1.4):</strong> ${esc(res.caseStudy.phaseOutRule)}</span>
  `;
}

function renderStaticModules() {
  // Tab 3 Non-Duplication
  document.getElementById('nonDupBody').innerHTML = NON_DUPLICATION_MAP.map(
    (r) => `
    <tr>
      <td><strong>${esc(r.body)}</strong></td>
      <td>${esc(r.existingFocus)}</td>
      <td>${esc(r.iaaDistinctValue)}</td>
    </tr>`
  ).join('');

  // Tab 3 Checklist
  const renderChecklist = () => {
    const wrap = document.getElementById('checklistWrap');
    wrap.innerHTML = SUPERVISOR_CHECKLIST.map(
      (c) => `
      <label class="chk-item">
        <input type="checkbox" data-chk="${esc(c.id)}" ${state.checked.has(c.id) ? 'checked' : ''} />
        <span><strong>${esc(c.id)} (${esc(c.domain)}):</strong> ${esc(c.question)}</span>
      </label>`
    ).join('');
    document.getElementById('chkScoreBadge').textContent = `${state.checked.size} / ${SUPERVISOR_CHECKLIST.length} Verified`;
  };
  renderChecklist();
  document.getElementById('checklistWrap').addEventListener('change', (e) => {
    const id = e.target?.getAttribute?.('data-chk');
    if (!id) return;
    if (e.target.checked) state.checked.add(id);
    else state.checked.delete(id);
    document.getElementById('chkScoreBadge').textContent = `${state.checked.size} / ${SUPERVISOR_CHECKLIST.length} Verified`;
  });

  // Tab 3 Wilson CI
  const updateWilson = () => {
    const k = Number(document.getElementById('wilsonK').value);
    const n = Number(document.getElementById('wilsonN').value);
    const w = wilsonScoreInterval(k, n);
    document.getElementById('wilsonOut').textContent = w.suppressed
      ? `SUPPRESSED (${w.reason}) — k=${k}, n=${n}`
      : `Take-up Estimate: ${w.rate}% (Wilson 95% CI: ${w.low}% to ${w.high}%, n=${w.n}) — Uncertainty range reported without false precision.`;
  };
  document.getElementById('wilsonK').addEventListener('input', updateWilson);
  document.getElementById('wilsonN').addEventListener('input', updateWilson);
  document.getElementById('btnThinSample').addEventListener('click', () => {
    document.getElementById('wilsonK').value = '2';
    document.getElementById('wilsonN').value = '7';
    updateWilson();
  });
  updateWilson();

  // Tab 4 Scope control
  const runScope = () => {
    const q = document.getElementById('scopeInput').value;
    const r = checkScopeControl(q);
    document.getElementById('scopeOut').textContent =
      `${r.disposition}\n` +
      (r.blockedExclusions.length
        ? `Matched RFP Sec. 3.2 Out-of-Scope Boundaries:\n- ${r.blockedExclusions.join('\n- ')}`
        : 'Cleared: Treats hazard/loss estimates as external inputs inside the actuarial risk-sharing framework.');
  };
  document.getElementById('btnCheckScope').addEventListener('click', runScope);
  document.getElementById('btnValidScope').addEventListener('click', () => {
    document.getElementById('scopeInput').value = 'Stress-test Flood Re attachment points and sovereign contingent liability under +25% hazard uplift';
    runScope();
  });
  runScope();

  // Tab 4 PII scrubber
  const runPii = () => {
    const raw = document.getElementById('piiInput').value;
    const r = scrubConfidentialPii(raw);
    document.getElementById('piiOut').textContent = `Redacted ${r.redactedCount} sensitive tokens:\n${r.scrubbed}`;
  };
  document.getElementById('btnScrubPii').addEventListener('click', runPii);
  runPii();

  // Tab 4 IAA Governance DAG
  const dagRes = validateGovernanceDag(DEFAULT_IAA_GOVERNANCE_DAG.nodes, DEFAULT_IAA_GOVERNANCE_DAG.edges);
  document.getElementById('dagBadge').textContent = dagRes.valid
    ? `${dagRes.nodeCount} Nodes · Acyclic · Verified`
    : 'DAG Error';
  document.getElementById('dagOut').textContent = dagRes.valid
    ? `Valid Acyclic Peer-Review Topology (${dagRes.nodeCount} nodes, ${dagRes.edgeCount} edges, <= 2,000 bound):\n${dagRes.order.join(' -> ')}`
    : `Blocked: ${dagRes.reason}`;
}

function wireEvents() {
  // Tabs
  const tabs = Array.from(document.querySelectorAll('.tab-btn'));
  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      tabs.forEach((b) => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));
      document.querySelectorAll('.tab-panel').forEach((p) => {
        p.hidden = p.id !== `panel-${target}`;
      });
    });
  });

  // Case selector
  document.getElementById('caseSelector').addEventListener('click', (e) => {
    const btn = e.target.closest('.case-btn');
    if (!btn) return;
    state.caseId = btn.getAttribute('data-case');
    renderAll();
  });

  // Sliders
  const bindSlider = (id, key) => {
    document.getElementById(id).addEventListener('input', (e) => {
      state[key] = Number(e.target.value);
      renderAll();
    });
  };
  bindSlider('slSeverity', 'severityMult');
  bindSlider('slUncertainty', 'uncertaintyUpliftPct');
  bindSlider('slDeductible', 'deductiblePct');
  bindSlider('slPoolScale', 'poolCapScalePct');
  bindSlider('slReHaircut', 'reHaircutPct');

  // Safe CSV Export & Filename validation
  document.getElementById('btnExportCsv').addEventListener('click', () => {
    const fname = document.getElementById('exportFilename').value;
    const check = validateSafeFilename(fname);
    const stEl = document.getElementById('filenameStatus');
    if (!check.ok) {
      stEl.textContent = `BLOCKED: ${check.reason}`;
      stEl.style.color = '#8A1525';
      document.getElementById('csvPreview').textContent = `Export blocked by path-traversal guard: ${check.reason}`;
      return;
    }
    stEl.textContent = `SAFE: ${check.safeName}`;
    stEl.style.color = '#004A59';
    const res = evaluateRiskSharing(state);
    document.getElementById('csvPreview').textContent = buildTriggerCsv(res);
  });
}

renderAll();
renderStaticModules();
wireEvents();
