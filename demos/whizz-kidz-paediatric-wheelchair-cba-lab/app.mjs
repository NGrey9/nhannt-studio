import {
  WK_PALETTE,
  MOBILITY_MATTERS_BASELINE,
  WK_CLINICS,
  THREE_NATION_MODELS,
  OUTCOME_DOMAINS,
  esc,
  wilsonInterval,
  stressTestWheelchairCba,
  planParticipantBudget,
  evaluateSafeguardingConsent,
  scrubPaediatricPii,
  exportOutcomesToCsv,
  sanitizeExportPath,
  validateEthicsDag,
} from './engine.mjs';

function fmtGbp(n) {
  return `£${Math.round(n).toLocaleString('en-GB')}`;
}

function renderCba() {
  const enhCost = Number(document.getElementById('slEnhCost').value);
  const bias = Number(document.getElementById('slBias').value);
  const attr = Number(document.getElementById('slAttr').value);
  const dr = Number(document.getElementById('slDr').value);
  const cohort = Number(document.getElementById('slCohort').value);

  document.getElementById('valEnhCost').textContent = `£${enhCost.toLocaleString('en-GB')} (+£${(enhCost - 300).toLocaleString('en-GB')})`;
  document.getElementById('valBias').textContent = `${bias}%`;
  document.getElementById('valAttr').textContent = `${attr}%`;
  document.getElementById('valDr').textContent = `${dr.toFixed(1)}%`;
  document.getElementById('valCohort').textContent = `${cohort.toLocaleString('en-GB')} CYP`;

  const res = stressTestWheelchairCba({
    baselineChairCostGbp: 300,
    enhancedChairCostGbp: enhCost,
    optimismBiasPct: bias,
    attributionPct: attr,
    discountRatePct: dr,
    annualCohortCyp: cohort,
  });

  document.getElementById('kpiRawBcr').textContent = `£${res.rawBcr.toFixed(1)} : £1`;
  document.getElementById('kpiStressedBcr').textContent = `£${res.stressedTotalBcr.toFixed(1)} : £1`;
  document.getElementById('kpiStressedNote').textContent = `${res.optimismBiasPct}% haircut • ${res.attributionPct}% attribution • ${res.discountRatePct}% DR`;
  document.getElementById('kpiFiscalBcr').textContent = `£${res.stressedFiscalBcr.toFixed(1)} : £1`;

  document.getElementById('cbaTiersBox').innerHTML = `
    <div class="tier-card nhs">
      <div class="top"><span>Tier 1 — Public Fiscal Savings (NHS, Social Care &amp; Maintenance)</span><span>${fmtGbp(res.tier1FiscalGbp)} / CYP (${res.stressedFiscalBcr.toFixed(1)}x)</span></div>
      <div class="sub">Direct statutory system savings — headline metric for NHS ICB &amp; local-authority finance directors.</div>
    </div>
    <div class="tier-card">
      <div class="top"><span>Tier 2 — Household &amp; Informal Carer Relief</span><span>${fmtGbp(res.tier2CarerGbp)} / CYP</span></div>
      <div class="sub">Reduced parent/carer physical strain &amp; improved family employment stability.</div>
    </div>
    <div class="tier-card amber">
      <div class="top"><span>Tier 3 — Wider Lifetime Education &amp; Employment Value</span><span>${fmtGbp(res.tier3WiderGbp)} / CYP</span></div>
      <div class="sub">HM Treasury societal value (${res.discountRatePct}% discount rate); total cohort stressed PV: <strong>${fmtGbp(res.cohortStressedTotalGbp)}</strong> on ${fmtGbp(res.cohortInvestmentGbp)} uplift.</div>
    </div>
  `;

  const maxCh = Math.max(...res.channels.map((c) => c.rawGbp), 1);
  const tierColors = { 1: WK_PALETTE.accentNhs, 2: WK_PALETTE.accentTeal, 3: WK_PALETTE.accentAmber };
  const shortLabels = {
    health: 'NHS Health Savings',
    socialCare: 'LA Social Care Savings',
    maintenance: 'Wheelchair Maintenance',
    informalCare: 'Family & Informal Carer',
    education: 'Lifetime Education Gains',
    employment: 'Lifetime Adult Employment',
  };
  const bars = res.channels.map((c, idx) => {
    const y = 26 + idx * 32;
    const wRaw = Math.max(8, Math.round((c.rawGbp / maxCh) * 260));
    const wStr = Math.max(6, Math.round((c.stressedGbp / maxCh) * 260));
    const shortName = shortLabels[c.id] || c.label.split('(')[0].trim();
    return `
      <text x="10" y="${y + 12}" font-size="11" font-weight="700" fill="${WK_PALETTE.inkPrimary}">${esc(shortName)}</text>
      <rect x="206" y="${y}" width="${wRaw}" height="16" rx="3" fill="${WK_PALETTE.bgTint}" stroke="${WK_PALETTE.borderSubtle}" />
      <rect x="206" y="${y}" width="${wStr}" height="16" rx="3" fill="${tierColors[c.tier]}" />
      <text x="476" y="${y + 12}" font-size="11" font-weight="700" font-family="Consolas, monospace" fill="${WK_PALETTE.inkPrimary}">${fmtGbp(c.stressedGbp)}</text>
    `;
  }).join('');

  document.getElementById('cbaChartBox').innerHTML = `
    <svg viewBox="0 0 560 226" role="img" aria-label="Six-channel Pro Bono Economics CBA stress-test breakdown chart">
      <rect x="0" y="0" width="560" height="226" fill="${WK_PALETTE.bgCanvas}" rx="6" />
      <text x="10" y="15" font-size="11" font-weight="700" fill="${WK_PALETTE.inkMuted}">STRESSED PV PER CYP (DARK BAR) VS. UNADJUSTED BASELINE (TINT)</text>
      ${bars}
    </svg>
  `;
  document.getElementById('cbaNote').textContent = res.auditNote;
}

function renderNhsAndOutcomes() {
  document.getElementById('mmGrid').innerHTML = MOBILITY_MATTERS_BASELINE.map((m) => `
    <div class="mm-card">
      <div class="pct">${m.pct}%</div>
      <div class="lbl">${esc(m.metric)}</div>
    </div>
  `).join('');

  document.getElementById('nationTbody').innerHTML = THREE_NATION_MODELS.map((n) => `
    <tr>
      <td><strong>${esc(n.nation)}</strong></td>
      <td>${n.clinicsCount}</td>
      <td>${esc(n.commissioningBody)}</td>
      <td>${esc(n.coreFriction)}</td>
      <td>${esc(n.wkTransferableLever)}</td>
    </tr>
  `).join('');

  document.getElementById('outcomeTbody').innerHTML = OUTCOME_DOMAINS.map((d) => {
    const w = wilsonInterval(d.illustrativeK, d.illustrativeN);
    const badgeCls = w.suppressed ? 'tag suppressed' : 'tag';
    return `
      <tr>
        <td><code>${esc(d.id)}</code></td>
        <td><strong>${esc(d.rq)}</strong></td>
        <td>${esc(d.domain)}</td>
        <td><span class="${badgeCls}">${esc(w.display)}</span></td>
        <td>${esc(d.tool)}</td>
      </tr>
    `;
  }).join('');
}

function renderClinicsAndVouchers() {
  document.getElementById('clinicGrid').innerHTML = WK_CLINICS.map((c) => {
    const cls = c.nation === 'Scotland' ? 'scot' : (c.nation === 'Wales' ? 'wales' : '');
    return `
      <div class="clinic-pill ${cls}">
        <strong>${esc(c.name)}</strong>
        <span>${esc(c.nation)} &bull; ${esc(c.region)}</span>
      </div>
    `;
  }).join('');

  const cyp = Number(document.getElementById('slCypInt').value);
  const par = Number(document.getElementById('slParent').value);
  const bsl = Number(document.getElementById('slBsl').value);
  document.getElementById('valCypInt').textContent = `${cyp} participants`;
  document.getElementById('valParent').textContent = `${par} participants`;
  document.getElementById('valBsl').textContent = `${bsl} hrs`;

  const plan = planParticipantBudget({
    youthBoardSessions: 12,
    cypInterviews: cyp,
    parentFocusParticipants: par,
    voucherUnitGbp: 30,
    bslCaptionHours: bsl,
    easyReadPrintGbp: 420,
    ringFencedCapGbp: 4800,
  });

  document.getElementById('voucherOut').textContent =
    `Total Engaged (incl. 12 Youth Board): ${plan.totalParticipants} participants\n` +
    `Vouchers / Gift Cards (£30 ea via WK expenses): ${fmtGbp(plan.vouchersGbp)}\n` +
    `BSL / Captions (${bsl}h @ £65) + Easy-Read Print: ${fmtGbp(plan.accessGbp)}\n` +
    `Projected Total: ${fmtGbp(plan.totalGbp)} / ${fmtGbp(plan.ringFencedCapGbp)} cap (${plan.withinCap ? 'WITHIN CAP — unused rebated 100%' : 'EXCEEDS CAP'})`;
}

function renderConsent() {
  const res = evaluateSafeguardingConsent({
    ageGroup: document.getElementById('ageSelect').value,
    parentGuardianConsent: document.getElementById('chkParent').checked,
    youthAssent: document.getElementById('chkYouth').checked,
    quotePublicationConsent: document.getElementById('chkQuote').checked,
    withdrawn: document.getElementById('chkWithdraw').checked,
  });
  document.getElementById('consentOut').textContent =
    `Status: ${res.status}\n` +
    `Clinical Wheelchair Support: ${res.allowClinicalSupport ? 'UNCONDITIONAL' : 'BLOCKED'}\n` +
    `Research Participation: ${res.allowResearchParticipation ? 'ALLOWED' : 'BLOCKED'}\n` +
    `Quote Publication: ${res.allowQuotePublication ? 'ALLOWED' : 'BLOCKED'}\n` +
    `Notice: ${res.notice}`;
}

function bindEvents() {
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

  for (const id of ['slEnhCost', 'slBias', 'slAttr', 'slDr', 'slCohort']) {
    document.getElementById(id).addEventListener('input', renderCba);
  }
  for (const id of ['slCypInt', 'slParent', 'slBsl']) {
    document.getElementById(id).addEventListener('input', renderClinicsAndVouchers);
  }
  for (const id of ['ageSelect', 'chkParent', 'chkYouth', 'chkQuote', 'chkWithdraw']) {
    document.getElementById(id).addEventListener('change', renderConsent);
  }

  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    const csv = exportOutcomesToCsv(OUTCOME_DOMAINS);
    document.getElementById('csvOut').textContent = `OWASP CWE-1236 Safe CSV (${OUTCOME_DOMAINS.length} domains):\n` + csv;
  });

  document.getElementById('checkPathBtn').addEventListener('click', () => {
    const res = sanitizeExportPath(document.getElementById('pathInput').value);
    document.getElementById('pathOut').textContent = res.ok
      ? `ALLOWED: ${res.safeName} (${res.reason})`
      : `BLOCKED: ${res.reason}`;
  });

  document.getElementById('runValidDagBtn').addEventListener('click', () => {
    const dag = validateEthicsDag([
      { from: 'HRA_NonNHS_Boundary_Check', to: 'WK_Clinical_Governance_SignOff' },
      { from: 'WK_Clinical_Governance_SignOff', to: 'YouthBoard_Tool_CoDesign' },
      { from: 'YouthBoard_Tool_CoDesign', to: 'Dual_Consent_Assent_Fieldwork' },
      { from: 'Dual_Consent_Assent_Fieldwork', to: 'Art9_PII_Scrub_And_Suppression' },
      { from: 'Art9_PII_Scrub_And_Suppression', to: 'APPG_And_ICB_Final_Report' },
    ]);
    document.getElementById('dagOut').textContent = `OK (${dag.nodeCount} nodes): ${dag.order.join(' -> ')}`;
  });

  document.getElementById('runAttackDagBtn').addEventListener('click', () => {
    const cyc = validateEthicsDag([{ from: 'A', to: 'B' }, { from: 'B', to: 'A' }]);
    const proto = validateEthicsDag([{ from: '__proto__', to: 'Report' }]);
    document.getElementById('dagOut').textContent = `Cycle Test -> ${cyc.reason}\nPrototype Test -> ${proto.reason}`;
  });

  const runPii = () => {
    const res = scrubPaediatricPii(document.getElementById('piiInput').value);
    document.getElementById('piiOut').textContent =
      `Redactions (${res.totalRedactions}): ${JSON.stringify(res.counts)}\nScrubbed:\n${res.scrubbed}`;
  };
  document.getElementById('runPiiBtn').addEventListener('click', runPii);
  runPii();
}

renderCba();
renderNhsAndOutcomes();
renderClinicsAndVouchers();
renderConsent();
bindEvents();
