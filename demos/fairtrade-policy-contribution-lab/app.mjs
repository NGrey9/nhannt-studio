import {
  POLICY_CASES,
  PT_TEST_CATALOG,
  EC_FFPA_MILESTONES,
  auditPaletteAAA,
  computeQcaMetrics,
  evaluateProcessTracing,
  computePolicyFeedbackCost,
  wilsonScoreInterval,
  evaluateFairtradeAiGate,
  scrubFairtradePii,
  buildSafeCsv,
  isSafeArchivePath,
  validateWorkflowDag
} from './engine.mjs';

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let activeLevel = 'ALL';

function getSelectedConditions() {
  const checked = Array.from(document.querySelectorAll('#qcaConditions input[type="checkbox"]:checked')).map((el) => el.value);
  return checked.length > 0 ? checked : ['producerVoice'];
}

function getFilteredCases() {
  return activeLevel === 'ALL' ? POLICY_CASES : POLICY_CASES.filter((c) => c.level === activeLevel);
}

function renderQcaSvg(cases, metrics) {
  const w = 560;
  const rowH = 30;
  const topPad = 30;
  const h = topPad + cases.length * rowH + 26;
  const matchedSet = new Set(metrics.matchedIds);
  const bars = cases
    .map((c, idx) => {
      const y = topPad + idx * rowH;
      const condSum = Object.values(c.conditions).reduce((a, b) => a + b, 0);
      const barW = Math.round((condSum / 5) * 215);
      const isMatched = matchedSet.has(c.id);
      const fill = c.outcomeScore === 1 ? (isMatched ? '#024D66' : '#354709') : '#881427';
      const statusTxt = c.outcomeScore === 1 ? (isMatched ? 'MATCH+POS' : 'POS') : 'CONSTR.';
      return `
        <text x="8" y="${y + 18}" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#0E1B24">${esc(c.shortLabel)}</text>
        <rect x="132" y="${y + 5}" width="215" height="18" rx="4" fill="#EAF2F5" stroke="#B8CAD4" stroke-width="1" />
        <rect x="132" y="${y + 5}" width="${barW}" height="18" rx="4" fill="${fill}" />
        <text x="356" y="${y + 18}" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#0E1B24">${condSum}/5 conds</text>
        <text x="454" y="${y + 18}" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="${fill}">${statusTxt}</text>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Multi-level Fairtrade policy contribution QCA condition profile chart">
      <rect width="${w}" height="${h}" fill="#FFFFFF" />
      <text x="8" y="18" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#024D66">CASE SHORT NAME</text>
      <text x="132" y="18" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#024D66">CAUSAL CONDITIONS PRESENT (0-5)</text>
      <text x="454" y="18" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#024D66">QCA STATUS</text>
      ${bars}
      <text x="8" y="${h - 8}" font-family="Consolas, monospace" font-size="9.5" fill="#2B4250">Blue: Recipe Match + Positive | Green: Positive (Other Path) | Crimson: Constrained</text>
    </svg>
  `;
}

function renderTab1() {
  const cases = getFilteredCases();
  const conds = getSelectedConditions();
  const metrics = computeQcaMetrics(cases, conds);
  const matchedSet = new Set(metrics.matchedIds);

  document.getElementById('kpiCases').textContent = `${cases.length} Cases`;
  const euCount = cases.filter((c) => c.level === 'EU').length;
  const pnCount = cases.filter((c) => c.level === 'PN').length;
  const nfoCount = cases.filter((c) => c.level === 'NFO').length;
  document.getElementById('kpiCasesSub').textContent = `${euCount} EU · ${pnCount} Producer Network · ${nfoCount} NFO`;
  document.getElementById('kpiConsistency').textContent = metrics.consistency.toFixed(3);
  document.getElementById('kpiConsSub').textContent = metrics.sufficient
    ? `Sufficient recipe (${metrics.matchAndPositive}/${metrics.matchCount} matched >= 0.80)`
    : `Below 0.80 sufficiency (${metrics.matchAndPositive}/${metrics.matchCount} matched)`;
  document.getElementById('kpiCoverage').textContent = metrics.rawCoverage.toFixed(3);
  document.getElementById('kpiCovSub').textContent = `${metrics.matchAndPositive} of ${metrics.totalPositive} conducive cases covered`;

  document.getElementById('qcaSvgWrap').innerHTML = renderQcaSvg(cases, metrics);
  document.getElementById('qcaSummaryBar').innerHTML = `
    <strong>QCA Recipe Result (${esc(conds.join(' * '))}):</strong>
    Consistency <strong>${metrics.consistency.toFixed(3)}</strong> |
    Raw Coverage <strong>${metrics.rawCoverage.toFixed(3)}</strong> |
    Matched Cases: <strong>${metrics.matchCount}</strong> (${metrics.sufficient ? 'Meets >= 0.80 Sufficiency Bar' : 'Refine Conditions'}).
  `;

  document.getElementById('qcaCasesBody').innerHTML = cases
    .map((c) => {
      const hit = matchedSet.has(c.id);
      const badgeCls = c.outcomeScore === 1 ? (hit ? 'strong' : 'pass') : 'block';
      return `
        <tr>
          <td>
            <strong>${esc(c.shortLabel)}</strong><br />
            <span style="font-size:11.5px;color:var(--muted);">${esc(c.sourceTag)} &bull; ${esc(c.date)}</span>
          </td>
          <td><span class="badge">${esc(c.level)}</span></td>
          <td>${esc(c.outcomeType)}</td>
          <td><span class="badge ${badgeCls}">${esc(c.ptTest)}</span></td>
          <td class="num">${hit ? 'YES' : 'NO'}</td>
        </tr>
      `;
    })
    .join('');
}

function renderTab2() {
  const prior = Number(document.getElementById('ptPrior').value);
  const testType = document.getElementById('ptTestSelect').value;
  const passed = document.getElementById('ptOutcomeSelect').value === 'pass';
  const pt = evaluateProcessTracing(prior, testType, passed);
  const meta = PT_TEST_CATALOG[testType];

  document.getElementById('ptResultBar').innerHTML = `
    <strong>${esc(pt.testType)} (${pt.testPassed ? 'PASSED' : 'FAILED'}):</strong>
    Prior <strong>${(pt.prior * 100).toFixed(1)}%</strong> &rarr; Posterior <strong>${(pt.posterior * 100).toFixed(1)}%</strong>
    (${pt.deltaPp >= 0 ? '+' : ''}${pt.deltaPp} pp) &bull;
    <span class="badge ${pt.posterior >= 0.8 ? 'pass' : pt.posterior >= 0.55 ? 'warn' : 'block'}">${esc(pt.verdict)}</span><br />
    <span style="font-size:12px;color:var(--muted);">Fairtrade application: ${esc(meta.fairtradeUse)}</span>
  `;

  const k = Number(document.getElementById('wilsonK').value);
  const n = Number(document.getElementById('wilsonN').value);
  const w = wilsonScoreInterval(k, n, 5);
  document.getElementById('wilsonOut').innerHTML = w.suppressed
    ? `<span class="badge block">SUPPRESSED</span> ${esc(w.reason)}`
    : `<span class="badge pass">DISCLOSABLE</span> <strong>${w.p}%</strong> (${w.k}/${w.n}) &bull; Wilson 95% CI: <strong>[${w.low}%, ${w.high}%]</strong>`;

  document.getElementById('rivalBody').innerHTML = POLICY_CASES.slice(0, 7)
    .map(
      (c) => `
      <tr>
        <td><strong>${esc(c.shortLabel)}</strong><br /><span style="font-size:11.5px;color:var(--muted);">${esc(c.actor)}</span></td>
        <td>${esc(c.fairtradeRole)}</td>
        <td>${esc(c.altExplanation)}</td>
      </tr>
    `
    )
    .join('');

  const headers = ['CaseID', 'Level', 'ShortLabel', 'OutcomeStage', 'PT_Test', 'ContributionClass', 'RivalCheck'];
  const rows = POLICY_CASES.map((c) => [
    c.id,
    c.level,
    c.shortLabel,
    c.outcomeType,
    c.ptTest,
    c.contributionClass,
    c.altExplanation
  ]);
  // Include a live formula-injection demonstration row in preview to verify neutralization visibly
  rows.push(['=SUM(A1:A5)', 'TEST', '+CWE1236', 'Formula\r\n=INJECT', '@CMD', 'Neutralized', 'Leading single-quote applied']);
  document.getElementById('csvPreviewBox').textContent = buildSafeCsv(headers, rows);
}

function renderTab3() {
  const scId = document.getElementById('fbScenario').value;
  const orgType = document.getElementById('fbOrgType').value;
  const coops = Number(document.getElementById('fbCoops').value);
  const shift = Number(document.getElementById('fbShift').value);
  const fb = computePolicyFeedbackCost(scId, orgType, coops, shift);

  document.getElementById('fbOutBar').innerHTML = `
    <strong>${esc(fb.scenarioName)} (${esc(fb.orgType)} &times; ${fb.coopsCount} POs)</strong><br />
    Stance: <span class="badge strong">${esc(fb.stance)}</span> &bull;
    Gross Cost: <strong>&euro;${fb.totalGrossEur.toLocaleString('en-US')}</strong> (&euro;${fb.grossPerCoop.toLocaleString('en-US')}/PO) &bull;
    Fairtrade Buffer (${fb.effectiveBufferPct}%): <strong>&minus;&euro;${fb.totalBufferedEur.toLocaleString('en-US')}</strong> &bull;
    Residual Burden: <strong>&euro;${fb.totalNetResidualEur.toLocaleString('en-US')}</strong><br />
    <span style="font-size:12px;color:var(--muted);"><strong>Adaptation:</strong> ${esc(fb.standardAdaptation)} &bull; <strong>Risk:</strong> ${esc(fb.residualRisk)}</span>
  `;

  const maxVal = Math.max(fb.grossPerCoop, 1);
  const grossW = 300;
  const bufW = Math.round((fb.bufferedPerCoop / maxVal) * grossW);
  const netW = Math.round((fb.netResidualPerCoop / maxVal) * grossW);
  document.getElementById('fbSvgWrap').innerHTML = `
    <svg viewBox="0 0 540 185" role="img" aria-label="Per-cooperative regulatory compliance cost breakdown chart">
      <rect width="540" height="185" fill="#FFFFFF" />
      <text x="12" y="22" font-family="Consolas, monospace" font-size="11.5" font-weight="700" fill="#024D66">PER-COOPERATIVE COMPLIANCE COST DECOMPOSITION (EUR)</text>
      <text x="12" y="56" font-family="Segoe UI, Arial" font-size="12" font-weight="700" fill="#0E1B24">Gross Reg. Cost</text>
      <rect x="148" y="42" width="${grossW}" height="22" rx="4" fill="#001B6E" />
      <text x="456" y="57" font-family="Consolas, monospace" font-size="12" font-weight="700" fill="#001B6E">EUR ${fb.grossPerCoop.toLocaleString('en-US')}</text>

      <text x="12" y="96" font-family="Segoe UI, Arial" font-size="12" font-weight="700" fill="#0E1B24">Fairtrade Buffer</text>
      <rect x="148" y="82" width="${bufW}" height="22" rx="4" fill="#354709" />
      <text x="456" y="97" font-family="Consolas, monospace" font-size="12" font-weight="700" fill="#354709">EUR ${fb.bufferedPerCoop.toLocaleString('en-US')}</text>

      <text x="12" y="136" font-family="Segoe UI, Arial" font-size="12" font-weight="700" fill="#0E1B24">Residual Burden</text>
      <rect x="148" y="122" width="${netW}" height="22" rx="4" fill="#6E3600" />
      <text x="456" y="137" font-family="Consolas, monospace" font-size="12" font-weight="700" fill="#6E3600">EUR ${fb.netResidualPerCoop.toLocaleString('en-US')}</text>

      <text x="12" y="170" font-family="Consolas, monospace" font-size="10.5" fill="#2B4250">Illustrative policy-feedback sensitivity model answering ToR p.5 regulatory cost RQ.</text>
    </svg>
  `;

  const gate = evaluateFairtradeAiGate({
    proposalDisclosed: document.getElementById('chkPropDisc').checked,
    priorFairtradeConsent: document.getElementById('chkConsent').checked,
    usesPublicTrainingLlm: !document.getElementById('chkNoPublic').checked,
    rawKiiPiiUploaded: !document.getElementById('chkNoPii').checked,
    humanAuditCompleted: document.getElementById('chkHuman').checked
  });

  document.getElementById('aiGateResult').innerHTML = gate.allowed
    ? `<span class="badge pass">${esc(gate.status)}</span> All 5 Fairtrade ToR p.9 AI transparency, prior-consent, zero-training, and human-verification gates satisfied.`
    : `<span class="badge block">${esc(gate.status)}</span><ul style="margin:6px 0 0 18px;padding:0;">${gate.violations
        .map((v) => `<li>${esc(v)}</li>`)
        .join('')}</ul>`;
}

function renderTab4() {
  const raw = document.getElementById('piiInput').value;
  const res = scrubFairtradePii(raw);
  document.getElementById('piiOutput').textContent =
    `Redacted (${res.totalRedactions} items: FLO-ID=${res.counts.floId}, Email=${res.counts.email}, Phone=${res.counts.phone}, GPS=${res.counts.gps}, ID=${res.counts.ibanOrId}):\n` +
    res.scrubbed;

  const pVal = document.getElementById('pathInput').value;
  const safe = isSafeArchivePath(pVal);
  document.getElementById('pathResult').innerHTML = safe
    ? `<span class="badge pass">SAFE ARCHIVE PATH</span> Accepted relative path: <code>${esc(pVal)}</code>`
    : `<span class="badge block">BLOCKED TRAVERSAL / UNSAFE</span> Rejected path: <code>${esc(pVal)}</code>`;

  const dag = validateWorkflowDag(EC_FFPA_MILESTONES);
  document.getElementById('dagStatusBar').innerHTML = dag.valid
    ? `<span class="badge pass">DAG VALID (${dag.nodeCount} / 2,000 LIMIT)</span> Prototype-pollution-safe topological order verified through 01 Nov 2027 closure.`
    : `<span class="badge block">DAG INVALID</span> ${esc(dag.error)}`;

  const labelById = Object.fromEntries(EC_FFPA_MILESTONES.map((m) => [m.id, m.label]));
  document.getElementById('dagBody').innerHTML = dag.order
    .map((id, i) => `<tr><td class="num">${i + 1}</td><td><code>${esc(id)}</code></td><td>${esc(labelById[id])}</td></tr>`)
    .join('');

  const audit = auditPaletteAAA();
  document.getElementById('wcagBody').innerHTML = audit.rows
    .map(
      (r) => `
      <tr>
        <td>${esc(r.label)}</td>
        <td><code>${esc(r.fg)} / ${esc(r.bg)}</code></td>
        <td class="num">${r.ratio.toFixed(2)}:1</td>
        <td><span class="badge ${r.passAAA ? 'pass' : 'block'}">${r.passAAA ? 'AAA PASS' : 'FAIL'}</span></td>
      </tr>
    `
    )
    .join('');
}

function wireEvents() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      document.querySelectorAll('.tab-panel').forEach((p) => {
        p.hidden = p.id !== `panel-${target}`;
      });
    });
  });

  document.querySelectorAll('#levelFilters .filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeLevel = btn.getAttribute('data-level') || 'ALL';
      document.querySelectorAll('#levelFilters .filter-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderTab1();
    });
  });

  document.querySelectorAll('#qcaConditions input[type="checkbox"]').forEach((chk) => {
    chk.addEventListener('change', renderTab1);
  });

  ['ptPrior', 'ptTestSelect', 'ptOutcomeSelect', 'wilsonK', 'wilsonN'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderTab2);
    document.getElementById(id).addEventListener('change', renderTab2);
  });
  document.getElementById('runPtBtn').addEventListener('click', renderTab2);
  document.getElementById('genCsvBtn').addEventListener('click', renderTab2);

  ['fbScenario', 'fbOrgType', 'fbCoops', 'fbShift', 'chkPropDisc', 'chkConsent', 'chkNoPublic', 'chkNoPii', 'chkHuman'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderTab3);
    document.getElementById(id).addEventListener('change', renderTab3);
  });

  document.getElementById('runPiiBtn').addEventListener('click', renderTab4);
  document.getElementById('runPathBtn').addEventListener('click', renderTab4);
}

wireEvents();
renderTab1();
renderTab2();
renderTab3();
renderTab4();
