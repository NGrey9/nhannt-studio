import {
  AAA_COLOR_PAIRS,
  CALLOFF_ASSIGNMENTS,
  CDP_STRATEGIC_GOALS,
  COHORT_EVIDENCE,
  PORTFOLIO_EXAMPLES,
  TOR_FIT_ROWS,
  VIZ_SCENARIOS,
  buildSafeFlourishCsv,
  esc,
  evaluateVisualSpec,
  runAaaAudit,
  scrubBeneficiaryPii,
  validateCalloffDag,
  validateVaultPath,
  wilsonCI,
} from './engine.mjs';

const $ = (sel) => document.querySelector(sel);

function setupTabs() {
  const btns = [...document.querySelectorAll('.tab-btn')];
  const panels = [...document.querySelectorAll('.tab-panel')];
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      btns.forEach((b) => {
        const active = b.dataset.tab === target;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      panels.forEach((p) => {
        p.classList.toggle('is-active', p.id === `panel-${target}`);
      });
    });
  });
}

function renderBarSvg(scenario, mode) {
  const isDraft = mode === 'draft';
  const width = 520;
  const rowH = 34;
  const topPad = 24;
  const height = topPad + scenario.metrics.length * rowH + 30;
  const labelW = 166;
  const barX = labelW + 10;
  const barMaxW = 232;
  const minDomain = isDraft ? 20 : 0;
  const span = scenario.maxVal - minDomain;

  const rowsSvg = scenario.metrics
    .map((m, idx) => {
      const y = topPad + idx * rowH;
      const clampedVal = Math.max(minDomain, m.score);
      const clampedRef = Math.max(minDomain, m.ref);
      const wVal = Math.max(8, Math.round(((clampedVal - minDomain) / span) * barMaxW));
      const wRef = Math.max(8, Math.round(((clampedRef - minDomain) / span) * barMaxW));
      const barColor = isDraft ? '#8F1D14' : m.score >= 70 ? '#0B525B' : '#143356';
      const valTxt = `${m.score}${scenario.unit === '%' ? '%' : '/100'}`;
      const refTxt = `Ref ${m.ref}${scenario.unit === '%' ? '%' : '/100'}`;
      return `
        <text x="${labelW}" y="${y + 11}" text-anchor="end" fill="#111827" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700">${esc(m.name)}</text>
        <rect x="${barX}" y="${y + 1}" width="${wVal}" height="12" rx="3" fill="${barColor}" />
        <text x="${barX + wVal + 6}" y="${y + 11}" fill="#111827" font-family="Consolas, monospace" font-size="11" font-weight="700">${esc(valTxt)}</text>
        <rect x="${barX}" y="${y + 16}" width="${wRef}" height="7" rx="2" fill="#8F1D14" opacity="0.72" />
        <text x="${barX + wRef + 6}" y="${y + 23}" fill="#374151" font-family="Consolas, monospace" font-size="9.8">${esc(refTxt)}</text>
      `;
    })
    .join('');

  const axisBanner = isDraft
    ? `<text x="${barX}" y="13" fill="#8F1D14" font-family="Consolas, monospace" font-size="10.2" font-weight="700">WARNING: Truncated axis starts at ${minDomain} (distorts proportions!)</text>`
    : `<text x="${barX}" y="13" fill="#0B525B" font-family="Consolas, monospace" font-size="10.2" font-weight="700">Zero-Baseline (0 to 100) • Direct Labels • CVD-Safe Contrast</text>`;

  const legendY = height - 10;
  return `
    <svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(scenario.label)} comparison bar chart">
      <line x1="${barX}" y1="${topPad - 4}" x2="${barX}" y2="${height - 26}" stroke="#374151" stroke-width="1.2" />
      ${axisBanner}
      ${rowsSvg}
      <rect x="14" y="${legendY - 8}" width="10" height="8" rx="2" fill="#143356" />
      <text x="28" y="${legendY}" fill="#374151" font-family="Segoe UI, Arial, sans-serif" font-size="10">Primary Metric</text>
      <rect x="130" y="${legendY - 8}" width="10" height="8" rx="2" fill="#0B525B" />
      <text x="144" y="${legendY}" fill="#374151" font-family="Segoe UI, Arial, sans-serif" font-size="10">Strong (&ge; 70)</text>
      <rect x="242" y="${legendY - 8}" width="10" height="8" rx="2" fill="#8F1D14" opacity="0.72" />
      <text x="256" y="${legendY}" fill="#374151" font-family="Segoe UI, Arial, sans-serif" font-size="10">Comparator / Benchmark</text>
    </svg>
  `;
}

function renderScenario() {
  const scenId = $('#scenario-select').value;
  const mode = $('#mode-select').value;
  const sc = VIZ_SCENARIOS.find((s) => s.id === scenId) || VIZ_SCENARIOS[0];

  $('#chart-title').textContent = `${sc.label} — ${mode === 'draft' ? 'Flawed Draft Audit' : 'Accurate Redesign'}`;
  $('#chart-wrap').innerHTML = renderBarSvg(sc, mode);
  $('#chart-caption').textContent = sc.caption;

  $('#critique-grid').innerHTML = sc.critiques
    .map(
      (c) => `
      <div class="mini-card ${esc(c.tone)}">
        <strong>${esc(c.title)}</strong>
        <span>${esc(c.body)}</span>
      </div>`
    )
    .join('');

  const takeaway = $('#editorial-takeaway');
  takeaway.className = `takeaway-box ${mode === 'draft' ? 'warn' : 'ok'}`;
  takeaway.innerHTML = `<strong>${mode === 'draft' ? 'Brief Challenge Alert:' : 'Editorial Standard:'}</strong> ${esc(mode === 'draft' ? sc.draftWarning : sc.accurateTakeaway)}`;

  $('#scenario-table-body').innerHTML = sc.metrics
    .map((m) => {
      const delta = m.score - m.ref;
      const sign = delta >= 0 ? `+${delta}` : `${delta}`;
      const cls = delta >= 0 ? 'b-ok' : 'b-warn';
      const suffix = sc.unit === '%' ? ' pp' : ' pts';
      return `
        <tr>
          <td><strong>${esc(m.name)}</strong></td>
          <td><strong>${esc(m.score)}</strong> ${esc(sc.unit)}</td>
          <td>${esc(m.ref)} ${esc(sc.unit)}</td>
          <td><span class="badge ${cls}">${esc(sign + suffix)}</span></td>
          <td>${esc(m.rule)}</td>
        </tr>`;
    })
    .join('');
}

function renderGoals() {
  $('#goals-grid').innerHTML = CDP_STRATEGIC_GOALS.map(
    (g) => `
    <article class="goal-card ${esc(g.tone)}">
      <h3>${esc(g.title)}</h3>
      <p>${esc(g.body)}</p>
      <span class="badge b-info">${esc(g.tag)}</span>
    </article>`
  ).join('');
}

function renderPipeline() {
  const channel = $('#channel-select').value;
  const instrument = $('#instrument-select').value;
  const seriesCount = Number($('#series-slider').value);
  const minN = Number($('#sample-slider').value);
  const showCi = $('#ci-toggle').checked;
  const cvdSafe = $('#cvd-toggle').checked;

  $('#series-val').textContent = `${seriesCount} series`;
  $('#sample-val').textContent = `n >= ${minN}`;

  const res = evaluateVisualSpec({ channel, instrument, seriesCount, minN, showCi, cvdSafe });

  $('#pipeline-metrics').innerHTML = `
    <div class="m-tile"><span>Editorial Integrity</span><strong>${esc(res.integrityScore)} / 100</strong></div>
    <div class="m-tile"><span>Accessibility Grade</span><strong>${esc(res.a11yGrade)}</strong></div>
    <div class="m-tile"><span>Recommended Form</span><strong>${esc(res.channelChart)}</strong></div>
    <div class="m-tile"><span>Flourish Schema</span><strong>${esc(res.flourishCols.split(',').length)} Tidy Cols</strong></div>
  `;

  const box = $('#pipeline-verdict');
  box.className = `takeaway-box ${esc(res.status)}`;
  box.innerHTML = `<strong>Specification Verdict:</strong> ${esc(res.verdict)}<br><small><strong>Flourish Binding:</strong> <code>${esc(res.flourishCols)}</code></small>`;

  $('#evidence-body').innerHTML = COHORT_EVIDENCE.map((row) => {
    const ci = wilsonCI(row.timely, row.n, minN);
    const guardCls = ci.suppressed ? 'b-warn' : 'b-ok';
    return `
      <tr>
        <td><strong>${esc(row.cohort)}</strong></td>
        <td>${esc(row.n)}</td>
        <td>${ci.suppressed ? '<em>Suppressed</em>' : esc(row.timely)}</td>
        <td><span class="badge b-info">${esc(ci.label)}</span></td>
        <td><span class="badge ${guardCls}">${ci.suppressed ? esc(`Suppressed (n < ${minN})`) : esc(`Published (n >= ${minN})`)}</span></td>
      </tr>`;
  }).join('');
}

function renderPortfolioAndCalloff() {
  $('#portfolio-grid').innerHTML = PORTFOLIO_EXAMPLES.map(
    (p) => `
    <article class="port-card ${esc(p.tone)}">
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.relevance)}</p>
      <span class="badge b-ok">${esc(p.proof)}</span>
      <a class="port-link" href="../${esc(p.slug)}/">Inspect Live Build: ${esc(p.slug)} &rarr;</a>
    </article>`
  ).join('');

  $('#tor-fit-body').innerHTML = TOR_FIT_ROWS.map(
    (r) => `
    <tr>
      <td><strong>${esc(r.req)}</strong></td>
      <td>${esc(r.proof)}</td>
    </tr>`
  ).join('');

  const rate = 480;
  let sumDays = 0;
  const rows = CALLOFF_ASSIGNMENTS.map((a) => {
    sumDays += a.days;
    return `
      <tr>
        <td><span class="badge b-info">${esc(a.id)}</span> ${esc(a.name)}</td>
        <td>${esc(a.quarter)}</td>
        <td>${esc(a.days.toFixed(1))}d</td>
        <td>&pound;${esc((a.days * rate).toLocaleString('en-GB'))}</td>
      </tr>`;
  }).join('');

  $('#calloff-body').innerHTML =
    rows +
    `
    <tr>
      <td><strong>Illustrative 12-Mo Call-Off Ceiling (&pound;0 UK VAT)</strong></td>
      <td><strong>Jan 2027&ndash;Jan 2028</strong></td>
      <td><strong>${esc(sumDays.toFixed(1))}d</strong></td>
      <td><strong>&pound;${esc((sumDays * rate).toLocaleString('en-GB'))}</strong></td>
    </tr>`;
}

function renderGovernance() {
  $('#pii-output').value = scrubBeneficiaryPii($('#pii-input').value);
  $('#scrub-btn').addEventListener('click', () => {
    $('#pii-output').value = scrubBeneficiaryPii($('#pii-input').value);
  });

  const runVault = () => {
    const r = validateVaultPath($('#vault-input').value);
    const box = $('#vault-result');
    box.className = `takeaway-box ${r.ok ? 'ok' : 'warn'}`;
    box.innerHTML = r.ok
      ? `<strong>ALLOWED:</strong> ${esc(r.reason)} (<code>${esc(r.canonical)}</code>)`
      : `<strong>FAIL CLOSED &mdash; Blocked:</strong> ${esc(r.reason)}`;
  };
  runVault();
  $('#vault-check-btn').addEventListener('click', runVault);
  $('#vault-attack-btn').addEventListener('click', () => {
    $('#vault-input').value = 'CDP-DataViz-2027/../../secrets.csv%00.png';
    runVault();
  });

  const dag = validateCalloffDag(CALLOFF_ASSIGNMENTS);
  $('#dag-summary').className = `takeaway-box ${dag.ok ? 'ok' : 'warn'}`;
  $('#dag-summary').innerHTML = dag.ok
    ? `<strong>PASS (Acyclic &amp; Bounded &le; 2,000 Nodes):</strong> ${esc(dag.nodeCount)} call-off assignments verified in topological order (<code>${esc(dag.order.join(' -> '))}</code>) summing to exact <strong>${esc(dag.totalDays.toFixed(1))} days</strong> (&pound;${esc((dag.totalDays * 480).toLocaleString('en-GB'))} max @ &pound;480/d gross, &pound;0 UK VAT). Prototype-pollution &amp; cycle checks active.`
    : `<strong>FAIL:</strong> ${esc(dag.reason)}`;

  const audit = runAaaAudit(AAA_COLOR_PAIRS);
  $('#aaa-body').innerHTML = audit.results
    .map(
      (r) => `
      <tr>
        <td><strong>${esc(r.pair)}</strong></td>
        <td><code>${esc(r.fg)}</code> / <code>${esc(r.bg)}</code></td>
        <td><strong>${esc(r.ratio.toFixed(2))}:1</strong></td>
        <td><span class="badge ${r.pass ? 'b-ok' : 'b-warn'}">${r.pass ? 'AAA PASS' : 'FAIL'}</span></td>
      </tr>`
    )
    .join('');
}

function init() {
  setupTabs();

  $('#scenario-select').innerHTML = VIZ_SCENARIOS.map(
    (s) => `<option value="${esc(s.id)}">${esc(s.label)}</option>`
  ).join('');
  $('#scenario-select').addEventListener('change', renderScenario);
  $('#mode-select').addEventListener('change', renderScenario);
  renderScenario();
  renderGoals();

  ['#channel-select', '#instrument-select', '#series-slider', '#sample-slider', '#ci-toggle', '#cvd-toggle'].forEach((id) => {
    $(id).addEventListener('input', renderPipeline);
    $(id).addEventListener('change', renderPipeline);
  });
  renderPipeline();

  const updateCsv = () => {
    const minN = Number($('#sample-slider').value);
    const csv = buildSafeFlourishCsv(COHORT_EVIDENCE, minN);
    $('#csv-output').value = csv;
    $('#csv-status').textContent = `Generated ${csv.split('\n').length - 1} Flourish-ready rows with OWASP CWE-1236 CRLF-safe formula neutralisation.`;
  };
  $('#export-csv-btn').addEventListener('click', updateCsv);
  updateCsv();

  renderPortfolioAndCalloff();
  renderGovernance();
}

init();
