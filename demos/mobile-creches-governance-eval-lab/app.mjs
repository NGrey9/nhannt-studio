import {
  MC_PALETTE,
  MC_GOVERNANCE_TIERS,
  SELF_EVAL_DOMAINS,
  GOVERNANCE_BENCHMARKS,
  esc,
  wilsonInterval,
  diagnoseGovernanceBalance,
  evaluateConfidentialConsent,
  scrubGovernancePii,
  exportGovernanceDomainsToCsv,
  sanitizeExportPath,
  validateGovernanceDag,
} from './engine.mjs';

function renderTiers() {
  const clsMap = { GB: '', GC: 'forest', AC: 'ochre', EXEC: 'indigo' };
  document.getElementById('tierGrid').innerHTML = MC_GOVERNANCE_TIERS.map((t) => `
    <div class="tier-box ${clsMap[t.id] || ''}">
      <strong>${esc(t.tier)}</strong>
      <div class="meta">${esc(t.size)}</div>
      <p>${esc(t.coreMandate)}</p>
    </div>
  `).join('');
}

function renderDiagnostic() {
  const comms = Number(document.getElementById('slComms').value);
  const layers = Number(document.getElementById('slLayers').value);
  const clarity = Number(document.getElementById('slClarity').value);
  const comp = Number(document.getElementById('slComp').value);
  const stag = Number(document.getElementById('slStag').value);

  document.getElementById('valComms').textContent = `${comms} committee${comms === 1 ? '' : 's'}`;
  document.getElementById('valLayers').textContent = `${layers} layer${layers === 1 ? '' : 's'}`;
  document.getElementById('valClarity').textContent = `${clarity}%`;
  document.getElementById('valComp').textContent = `${comp}%`;
  document.getElementById('valStag').textContent = `${stag}%`;

  const res = diagnoseGovernanceBalance({
    committeeCount: comms,
    approvalLayers: layers,
    delegationClarity: clarity,
    statutoryCompliance: comp,
    staggeredTransition: stag,
  });

  const sign = res.balanceIndex > 0 ? `+${res.balanceIndex}` : `${res.balanceIndex}`;
  document.getElementById('kpiBalance').textContent = sign;
  document.getElementById('kpiBalanceNote').textContent = res.diagnosis === 'BALANCED_OPTIMAL'
    ? 'Optimal Balance Zone'
    : (res.diagnosis === 'OVER_GOVERNED_FRICTION' ? 'Over-Governed Risk' : 'Under-Governed Risk');
  document.getElementById('kpiOpt').textContent = `${res.optimizationScore} / 100`;

  // Gauge position: map -100..+100 onto x=40..520 (center=280)
  const markerX = Math.round(280 + (res.balanceIndex / 100) * 240);
  const markerColor = res.diagnosis === 'BALANCED_OPTIMAL'
    ? MC_PALETTE.accentForest
    : (res.diagnosis === 'OVER_GOVERNED_FRICTION' ? MC_PALETTE.accentCrimson : MC_PALETTE.accentIndigo);

  document.getElementById('gaugeSvgBox').innerHTML = `
    <svg viewBox="0 0 560 116" role="img" aria-label="Over-governed versus under-governed diagnostic gauge">
      <rect x="0" y="0" width="560" height="116" fill="${MC_PALETTE.bgCanvas}" rx="6" />
      <text x="16" y="18" font-size="11" font-weight="700" fill="${MC_PALETTE.inkMuted}">RFP SEC. 6 DIAGNOSTIC: UNDER-GOVERNED (-100) &larr; OPTIMAL (0) &rarr; OVER-GOVERNED (+100)</text>
      <rect x="40" y="34" width="204" height="22" rx="4" fill="#E3EAF2" stroke="${MC_PALETTE.borderSubtle}" />
      <rect x="244" y="34" width="72" height="22" fill="#DCEBE8" stroke="${MC_PALETTE.accentForest}" stroke-width="1.5" />
      <rect x="316" y="34" width="204" height="22" rx="4" fill="#F4E2E3" stroke="${MC_PALETTE.borderSubtle}" />
      <text x="46" y="49" font-size="10.5" font-weight="700" fill="${MC_PALETTE.accentIndigo}">UNDER-GOVERNED</text>
      <text x="255" y="49" font-size="10.5" font-weight="700" fill="${MC_PALETTE.accentForest}">OPTIMAL</text>
      <text x="418" y="49" font-size="10.5" font-weight="700" fill="${MC_PALETTE.accentCrimson}">OVER-GOVERNED</text>
      <line x1="${markerX}" y1="26" x2="${markerX}" y2="66" stroke="${markerColor}" stroke-width="3.5" />
      <circle cx="${markerX}" cy="45" r="7" fill="${markerColor}" stroke="#FFFFFF" stroke-width="2" />
      <text x="40" y="84" font-size="11" font-weight="700" fill="${MC_PALETTE.inkPrimary}">Score: ${esc(sign)} (${esc(res.diagnosisLabel)})</text>
      <text x="40" y="102" font-size="10.5" font-family="Consolas, monospace" fill="${MC_PALETTE.inkMuted}">Over-Governance Friction: ${res.overPressure} | Under-Governance Exposure: ${res.underPressure}</text>
    </svg>
  `;

  document.getElementById('gaugeSummary').textContent =
    `Tier Optimisation Score: ${res.optimizationScore}/100. Adjust sliders on the left to test how consolidating committees or staggering 3-year terms resolves governance bottlenecks.`;

  document.getElementById('actionsBox').innerHTML = res.actions.map((a) => `
    <div class="action-card">
      <span class="action-verb ${a.verb.toLowerCase()}">${esc(a.verb)}</span>
      <span>${esc(a.recommendation)}</span>
    </div>
  `).join('');
}

function renderSelfEvalAndBench() {
  document.getElementById('evalTbody').innerHTML = SELF_EVAL_DOMAINS.map((d) => {
    const w = wilsonInterval(d.illustrativeK, d.illustrativeN, d.threshold);
    const cls = w.suppressed ? 'tag suppressed' : 'tag';
    return `
      <tr>
        <td><code>${esc(d.id)}</code></td>
        <td><strong>${esc(d.rfpRef)}</strong></td>
        <td>${esc(d.domain)}</td>
        <td>${esc(d.group)}</td>
        <td><span class="${cls}">${esc(w.display)}</span></td>
      </tr>
    `;
  }).join('');

  document.getElementById('benchTbody').innerHTML = GOVERNANCE_BENCHMARKS.map((b) => `
    <tr>
      <td><strong>${esc(b.jurisdiction)}</strong></td>
      <td>${esc(b.framework)}</td>
      <td>${esc(b.keyStandard)}</td>
      <td>${esc(b.mcRelevance)}</td>
    </tr>
  `).join('');
}

function renderConsent() {
  const res = evaluateConfidentialConsent({
    stakeholderRole: document.getElementById('roleSelect').value,
    informedConsent: document.getElementById('chkInformed').checked,
    anonymisedSynthesisConsent: document.getElementById('chkSynth').checked,
    namedQuoteConsent: document.getElementById('chkNamed').checked,
    withdrawn: document.getElementById('chkWithdraw').checked,
  });
  document.getElementById('consentOut').textContent =
    `Status: ${res.status}\n` +
    `Confidential Participation: ${res.allowSurveyOrInterview ? 'ALLOWED' : 'BLOCKED'}\n` +
    `Anonymised Synthesis (n >= 5): ${res.allowAnonymisedSynthesis ? 'ALLOWED' : 'BLOCKED'}\n` +
    `Named Attribution: ${res.allowNamedAttribution ? 'ALLOWED' : 'OFF (CHATHAM HOUSE)'}\n` +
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

  for (const id of ['slComms', 'slLayers', 'slClarity', 'slComp', 'slStag']) {
    document.getElementById(id).addEventListener('input', renderDiagnostic);
  }
  for (const id of ['roleSelect', 'chkInformed', 'chkSynth', 'chkNamed', 'chkWithdraw']) {
    document.getElementById(id).addEventListener('change', renderConsent);
  }

  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    const csv = exportGovernanceDomainsToCsv(SELF_EVAL_DOMAINS);
    document.getElementById('csvOut').textContent = `OWASP CWE-1236 Safe CSV (${SELF_EVAL_DOMAINS.length} domains):\n` + csv;
  });

  document.getElementById('checkPathBtn').addEventListener('click', () => {
    const res = sanitizeExportPath(document.getElementById('pathInput').value);
    document.getElementById('pathOut').textContent = res.ok
      ? `ALLOWED: ${res.safeName} (${res.reason})`
      : `BLOCKED: ${res.reason}`;
  });

  document.getElementById('runValidDagBtn').addEventListener('click', () => {
    const dag = validateGovernanceDag([
      { from: 'D1_Methodology_And_GDC_SignOff', to: 'D2_Confidential_Board_SelfEval' },
      { from: 'D2_Confidential_Board_SelfEval', to: 'D2_Sector_Leader_4to5_KIIs' },
      { from: 'D2_Sector_Leader_4to5_KIIs', to: 'DPDP_PII_Scrub_And_Anonymity_Check' },
      { from: 'DPDP_PII_Scrub_And_Anonymity_Check', to: 'D3_Findings_And_5Action_Roadmap' },
      { from: 'D3_Findings_And_5Action_Roadmap', to: 'D4_GDC_And_GoverningCouncil_Presentation' },
    ]);
    document.getElementById('dagOut').textContent = `OK (${dag.nodeCount} nodes): ${dag.order.join(' -> ')}`;
  });

  document.getElementById('runAttackDagBtn').addEventListener('click', () => {
    const cyc = validateGovernanceDag([{ from: 'D1', to: 'D2' }, { from: 'D2', to: 'D1' }]);
    const proto = validateGovernanceDag([{ from: '__proto__', to: 'D4' }]);
    document.getElementById('dagOut').textContent = `Cycle Test -> ${cyc.reason}\nPrototype Test -> ${proto.reason}`;
  });

  const runPii = () => {
    const res = scrubGovernancePii(document.getElementById('piiInput').value);
    document.getElementById('piiOut').textContent =
      `Redactions (${res.totalRedactions}): ${JSON.stringify(res.counts)}\nScrubbed:\n${res.scrubbed}`;
  };
  document.getElementById('runPiiBtn').addEventListener('click', runPii);
  runPii();
}

renderTiers();
renderDiagnostic();
renderSelfEvalAndBench();
renderConsent();
bindEvents();
