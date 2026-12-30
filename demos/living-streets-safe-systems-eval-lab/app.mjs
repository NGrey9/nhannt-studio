import {
  INTERNATIONAL_BENCHMARKS,
  SCOTTISH_FRICTION_POINTS,
  EVALUATION_LENSES,
  SCOPE_PILLARS,
  EVIDENCE_SOURCES,
  QUARTERLY_SESSIONS,
  STAKEHOLDER_COHORTS,
  EVALUATION_DAG,
  esc,
  filterBenchmarks,
  simulateSystemsLeadership,
  wilsonCI,
  buildSafeCsv,
  scrubUkStakeholderPii,
  validateVaultPath,
  validateMilestoneDag,
  auditContrastPalette,
} from './engine.mjs';

function renderBenchmarkSvg(items) {
  const rowH = 50;
  const topPad = 14;
  const chartH = Math.max(140, topPad + items.length * rowH + 34);
  const labelW = 136;
  const maxBarW = 354;

  const rows = items
    .map((b, i) => {
      const y = topPad + i * rowH;
      const wKsi = Math.max(12, Math.round((b.ksiImpact / 100) * maxBarW));
      const wFit = Math.max(12, Math.round((b.scotlandFit / 100) * maxBarW));
      return `
        <text x="${labelW - 8}" y="${y + 23}" text-anchor="end" fill="#181A1F" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700">${esc(b.city)}</text>
        <rect x="${labelW}" y="${y + 3}" width="${maxBarW}" height="15" rx="3" fill="#ECEAE3" />
        <rect x="${labelW}" y="${y + 3}" width="${wKsi}" height="15" rx="3" fill="#1C355E" />
        <text x="${labelW + wKsi + 6}" y="${y + 15}" fill="#181A1F" font-family="Consolas, monospace" font-size="10.5" font-weight="700">${esc(b.ksiImpact)}</text>

        <rect x="${labelW}" y="${y + 22}" width="${maxBarW}" height="15" rx="3" fill="#ECEAE3" />
        <rect x="${labelW}" y="${y + 22}" width="${wFit}" height="15" rx="3" fill="#154D32" />
        <text x="${labelW + wFit + 6}" y="${y + 34}" fill="#154D32" font-family="Consolas, monospace" font-size="10.5" font-weight="700">${esc(b.scotlandFit)}</text>
      `;
    })
    .join('');

  const legendY = chartH - 12;
  return `
    <svg viewBox="0 0 560 ${chartH}" role="img" aria-label="Grouped bar chart comparing international pedestrian KSI safety impact and Scottish transferability index">
      ${rows}
      <g font-family="Segoe UI, Arial, sans-serif" font-size="9.5" fill="#3A3F4A" font-weight="700">
        <rect x="20" y="${legendY - 8}" width="10" height="8" rx="2" fill="#1C355E" />
        <text x="35" y="${legendY}">Pedestrian KSI Safety Impact (0-100)</text>
        <rect x="278" y="${legendY - 8}" width="10" height="8" rx="2" fill="#154D32" />
        <text x="293" y="${legendY}">Scottish RSF Transferability Index (0-100)</text>
      </g>
    </svg>
  `;
}

function renderBenchmarks() {
  const pillar = document.getElementById('pillarFilter').value;
  const transfer = document.getElementById('transferFilter').value;
  const list = filterBenchmarks(pillar, transfer);

  document.getElementById('kpiBenchmarks').textContent = `${list.length} / ${INTERNATIONAL_BENCHMARKS.length} Cities`;
  document.getElementById('benchmarkSvgWrap').innerHTML = renderBenchmarkSvg(list);

  const avgFit = list.length
    ? (list.reduce((a, b) => a + b.scotlandFit, 0) / list.length).toFixed(1)
    : '0.0';
  document.getElementById('benchmarkSummary').textContent =
    `Showing ${list.length} of ${INTERNATIONAL_BENCHMARKS.length} exemplars | Mean Scottish Transferability: ${avgFit} / 100 | Benchmarks inform Road Safety Framework to 2030 uptake.`;

  document.getElementById('benchmarkTableBody').innerHTML = list
    .map(
      (b) => `
      <tr>
        <td><strong>${esc(b.city)}</strong></td>
        <td>${esc(b.intervention)}</td>
        <td>${esc(b.outcome)}</td>
        <td>${esc(b.ukContrast)}</td>
        <td><span class="badge ${b.transferability === 'High' ? 'badge-pine' : 'badge-terracotta'}">${esc(b.transferability)}</span></td>
        <td><strong>${esc(b.scotlandFit)}</strong></td>
      </tr>
    `
    )
    .join('');

  document.getElementById('frictionCards').innerHTML = SCOTTISH_FRICTION_POINTS.map(
    (f) => `
      <div class="card-mini">
        <strong>${esc(f.title)}</strong>
        <p>${esc(f.detail)}</p>
        <div class="mini-meta"><span class="badge ${esc(f.badgeClass)}">${esc(f.badge)}</span></div>
      </div>
    `
  ).join('');

  document.getElementById('scotlandCallout').innerHTML =
    '<strong>Systems Leadership Synthesis:</strong> Highest immediate Scottish RSF transferability clusters around <strong>junction daylighting (Hoboken)</strong>, <strong>self-enforcing 20mph/30km/h raised crossings (Helsinki)</strong>, and <strong>trial-to-permanent School Streets (Paris/Oslo)</strong> &mdash; giving Transport Scotland rapid, low-friction policy levers.';
}

function renderEvaluationLenses() {
  document.getElementById('evaluationLensesGrid').innerHTML = EVALUATION_LENSES.map(
    (l) => `
      <article class="card-mini ${esc(l.accent)}">
        <strong>${esc(l.title)}</strong>
        <p>${esc(l.detail)}</p>
        <div class="mini-meta">${esc(l.meta)}</div>
      </article>
    `
  ).join('');
}

function renderSystemsModeller() {
  const ev = Number(document.getElementById('slEvidence').value);
  const co = Number(document.getElementById('slCodesign').value);
  const po = Number(document.getElementById('slPolicy').value);
  const cv = Number(document.getElementById('slConvening').value);
  document.getElementById('valEvidence').textContent = String(ev);
  document.getElementById('valCodesign').textContent = String(co);
  document.getElementById('valPolicy').textContent = String(po);
  document.getElementById('valConvening').textContent = String(cv);

  const res = simulateSystemsLeadership({
    evidence: ev,
    codesign: co,
    policy: po,
    convening: cv,
    criticalFriend: document.getElementById('chkCriticalFriend').checked,
    wheelingAudit: document.getElementById('chkWheelingAudit').checked,
  });

  document.getElementById('systemsMetrics').innerHTML = `
    <div class="metric-box">
      <span>Systems Leadership Index</span>
      <strong>${esc(res.composite)} / 100</strong>
    </div>
    <div class="metric-box">
      <span>Structural Change (Policy / Res.)</span>
      <strong>${esc(res.structural)} / 100</strong>
    </div>
    <div class="metric-box">
      <span>Relational Change (TS / SCOTS)</span>
      <strong>${esc(res.relational)} / 100</strong>
    </div>
    <div class="metric-box">
      <span>Transformative Mental Models</span>
      <strong>${esc(res.mentalModels)} / 100</strong>
    </div>
  `;

  document.getElementById('systemsGuidance').innerHTML =
    `<strong>Contribution Verdict:</strong> ${esc(res.confidence)}.<br /><strong>Critical-Friend Action:</strong> ${esc(res.prompt)}`;
}

function renderWilsonAndCsv() {
  const tbody = document.getElementById('wilsonTableBody');
  const rows = [
    ['Stakeholder_Cohort', 'Sample_n', 'Shifted_Count', 'Rate_Pct', 'Wilson_95_Low', 'Wilson_95_High', 'UK_GDPR_Guard', 'Audit_Note'],
  ];

  tbody.innerHTML = STAKEHOLDER_COHORTS.map((c, idx) => {
    const w = wilsonCI(c.shifted, c.n);
    const rateTxt = w.suppressed ? 'MASKED (n < 5)' : `${w.rate}% (${w.low}% - ${w.high}%)`;
    const badgeCls = w.suppressed ? 'badge-crimson' : 'badge-pine';
    const note = idx === 0
      ? '=SUM(B2:B6) formula test'
      : idx === 1
        ? 'Engineering feedback\r\n+CMD|calc!A0 injected line'
        : 'Chatham House verified note';

    rows.push([
      c.cohort,
      c.n,
      w.suppressed ? 'SUPPRESSED' : c.shifted,
      w.suppressed ? 'SUPPRESSED' : w.rate,
      w.suppressed ? 'SUPPRESSED' : w.low,
      w.suppressed ? 'SUPPRESSED' : w.high,
      w.reason,
      note,
    ]);

    return `
      <tr>
        <td><strong>${esc(c.cohort)}</strong></td>
        <td>${esc(c.n)}</td>
        <td>${w.suppressed ? '<em>Suppressed</em>' : esc(c.shifted)}</td>
        <td><code>${esc(rateTxt)}</code></td>
        <td><span class="badge ${badgeCls}">${esc(w.reason)}</span></td>
      </tr>
    `;
  }).join('');

  document.getElementById('csvPreview').value = buildSafeCsv(rows);
}

function renderMatrixTab() {
  document.getElementById('scopePillarsGrid').innerHTML = SCOPE_PILLARS.map(
    (p) => `
      <article class="card-mini">
        <strong>${esc(p.num)}: ${esc(p.title)}</strong>
        <p>${esc(p.detail)}</p>
      </article>
    `
  ).join('');

  document.getElementById('sourcesTableBody').innerHTML = EVIDENCE_SOURCES.map(
    (s) => `
      <tr>
        <td><strong>${esc(s.source)}</strong></td>
        <td>${esc(s.method)}</td>
      </tr>
    `
  ).join('');

  document.getElementById('quarterlyCards').innerHTML = QUARTERLY_SESSIONS.map(
    (q) => `
      <div class="card-mini pine">
        <strong>${esc(q.q)}</strong>
        <p>${esc(q.note)}</p>
      </div>
    `
  ).join('');
}

function renderSecurityTab() {
  const runScrub = () => {
    const res = scrubUkStakeholderPii(document.getElementById('piiInput').value);
    document.getElementById('piiOutput').textContent = `Redactions Applied: ${res.redactions}\n${res.scrubbed}`;
  };
  runScrub();
  document.getElementById('btnScrubPii').addEventListener('click', runScrub);

  const runPath = () => {
    const res = validateVaultPath(document.getElementById('pathInput').value);
    document.getElementById('pathOutput').textContent = res.valid
      ? `PASS — ${res.reason}\nNormalized: ${res.normalized}`
      : `FAIL CLOSED — ${res.reason}`;
  };
  runPath();
  document.getElementById('btnCheckPath').addEventListener('click', runPath);
  document.getElementById('btnAttackPath').addEventListener('click', () => {
    document.getElementById('pathInput').value = 'LivingStreets-SafeSystems-Eval/../../Finance/payroll.xlsx';
    runPath();
  });

  const dag = validateMilestoneDag(EVALUATION_DAG);
  document.getElementById('dagSummary').innerHTML =
    `<strong>DAG Status:</strong> ${esc(dag.reason)} &bull; Strictly finishes on or before 15 October 2027.`;

  document.getElementById('dagTableBody').innerHTML = EVALUATION_DAG.map(
    (m) => `
      <tr>
        <td><strong>${esc(m.id)}</strong>: ${esc(m.label)}</td>
        <td><span class="badge badge-navy">${esc(m.timing)}</span></td>
        <td>${esc(m.days.toFixed(1))}</td>
        <td><code>${esc(m.deps.length ? m.deps.join(', ') : 'START')}</code></td>
      </tr>
    `
  ).join('');

  const audit = auditContrastPalette();
  const passing = audit.filter((a) => a.aaa).length;
  document.getElementById('kpiAudit').textContent = `${passing}/${audit.length} AAA`;

  document.getElementById('contrastTableBody').innerHTML = audit
    .map(
      (a) => `
      <tr>
        <td>${esc(a.label)}</td>
        <td><span class="swatch" style="color:${esc(a.fg)};background:${esc(a.bg)};">Aa 7:1</span></td>
        <td><strong>${esc(a.ratio)}:1</strong></td>
        <td><span class="badge ${a.aaa ? 'badge-pine' : 'badge-crimson'}">${a.aaa ? 'AAA PASS' : 'FAIL'}</span></td>
      </tr>
    `
    )
    .join('');
}

function setupTabs() {
  const buttons = [...document.querySelectorAll('.tab-btn')];
  const panels = {
    benchmarks: document.getElementById('panelBenchmarks'),
    systems: document.getElementById('panelSystems'),
    matrix: document.getElementById('panelMatrix'),
    security: document.getElementById('panelSecurity'),
  };
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      Object.entries(panels).forEach(([k, el]) => {
        el.classList.toggle('is-active', k === target);
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  renderBenchmarks();
  renderEvaluationLenses();
  renderSystemsModeller();
  renderWilsonAndCsv();
  renderMatrixTab();
  renderSecurityTab();

  document.getElementById('pillarFilter').addEventListener('change', renderBenchmarks);
  document.getElementById('transferFilter').addEventListener('change', renderBenchmarks);

  ['slEvidence', 'slCodesign', 'slPolicy', 'slConvening', 'chkCriticalFriend', 'chkWheelingAudit'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderSystemsModeller);
    document.getElementById(id).addEventListener('change', renderSystemsModeller);
  });

  document.getElementById('btnRefreshCsv').addEventListener('click', renderWilsonAndCsv);
});
