import {
  ECOSYSTEM_ENTITIES,
  FRAUD_TYPOLOGIES,
  RT4D_TEMPLATE_SECTIONS,
  RT4D_MEL_INDICATORS,
  RT4D_DESIGN_MILESTONES,
  auditPaletteAAA,
  computeEcosystemSummary,
  evaluateFraudScenario,
  evaluateDesignCompleteness,
  wilsonScoreInterval,
  scrubLaoPaymentPii,
  buildSafeCsv,
  isSafeEgnytePath,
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

let activeCohort = 'ALL';

function getFilteredEntities() {
  return activeCohort === 'ALL'
    ? ECOSYSTEM_ENTITIES
    : ECOSYSTEM_ENTITIES.filter((e) => e.cohort === activeCohort);
}

function renderReadinessSvg(summary) {
  const w = 560;
  const rowH = 29;
  const topPad = 30;
  const h = topPad + summary.rows.length * rowH + 26;
  const targetX = 148 + Math.round((summary.target / 100) * 260);

  const bars = summary.rows
    .map((r, idx) => {
      const y = topPad + idx * rowH;
      const barW = Math.round((r.composite / 100) * 260);
      const fill = r.meetsTarget ? '#17492A' : r.gapPoints <= 10 ? '#6F3700' : '#881427';
      const label = r.meetsTarget ? 'READY' : `-${r.gapPoints} pt`;
      return `
        <text x="8" y="${y + 18}" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#0E1F14">${esc(r.shortLabel)}</text>
        <rect x="148" y="${y + 5}" width="260" height="17" rx="4" fill="#E9F2EC" stroke="#B5CBB9" stroke-width="1" />
        <rect x="148" y="${y + 5}" width="${barW}" height="17" rx="4" fill="${fill}" />
        <text x="416" y="${y + 18}" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#0E1F14">${r.composite.toFixed(1)}</text>
        <text x="472" y="${y + 18}" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="${fill}">${esc(label)}</text>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Lao PDR payment ecosystem security and interoperability readiness chart">
      <rect width="${w}" height="${h}" fill="#FFFFFF" />
      <text x="8" y="18" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#17492A">INSTITUTION PROFILE</text>
      <text x="148" y="18" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#17492A">COMPOSITE READINESS SCORE (0-100)</text>
      <text x="472" y="18" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#17492A">TARGET GAP</text>
      ${bars}
      <line x1="${targetX}" y1="${topPad - 2}" x2="${targetX}" y2="${h - 22}" stroke="#0D2D5E" stroke-width="2" stroke-dasharray="4 3" />
      <text x="8" y="${h - 7}" font-family="Consolas, monospace" font-size="9.5" fill="#294433">Dashed Navy = Target (${summary.target}) | Green = Ready | Ochre = <=10pt Gap | Crimson = Priority</text>
    </svg>
  `;
}

function renderTab1() {
  const target = Number(document.getElementById('targetSlider').value);
  document.getElementById('targetValBadge').textContent = `${target} / 100`;
  const entities = getFilteredEntities();
  const summary = computeEcosystemSummary(entities, target);

  document.getElementById('kpiCount').textContent = `${summary.count} Profiles`;
  document.getElementById('kpiMean').textContent = `${summary.meanScore.toFixed(1)} / 100`;
  document.getElementById('kpiReady').textContent = `${summary.readyCount} / ${summary.count}`;
  document.getElementById('kpiReadySub').textContent = `Target threshold: ${summary.target} / 100`;

  document.getElementById('readinessSvgWrap').innerHTML = renderReadinessSvg(summary);
  document.getElementById('readinessSummaryBar').innerHTML = `
    <strong>Cohort Diagnostic (${esc(activeCohort)}):</strong>
    Mean Readiness <strong>${summary.meanScore.toFixed(1)}/100</strong> |
    Ready (&ge;${summary.target}): <strong>${summary.readyCount}</strong> |
    Priority Technical Assistance Needed: <strong>${summary.gapCount}</strong>.
  `;

  document.getElementById('readinessBody').innerHTML = summary.rows
    .map((r) => {
      const cls = r.meetsTarget ? 'pass' : r.gapPoints <= 10 ? 'warn' : 'block';
      const txt = r.meetsTarget ? 'READY' : `GAP -${r.gapPoints}`;
      return `
        <tr>
          <td><strong>${esc(r.shortLabel)}</strong><br /><span style="font-size:11.5px;color:var(--muted);">${esc(r.cohort)}</span></td>
          <td class="num">${r.apiSec}</td>
          <td class="num">${r.qrInterop}</td>
          <td class="num">${r.aiFraud}</td>
          <td class="num">${r.cyber87}</td>
          <td class="num"><strong>${r.composite.toFixed(1)}</strong></td>
          <td><span class="badge ${cls}">${esc(txt)}</span></td>
        </tr>
      `;
    })
    .join('');
}

function renderTab2() {
  const typId = document.getElementById('fraudSelect').value;
  const aiCov = Number(document.getElementById('aiCovInput').value);
  const ctrl = document.getElementById('ctrlSelect').value === 'yes';
  const sim = evaluateFraudScenario(typId, aiCov, ctrl);
  const bandCls = sim.band === 'CONTROLLED' ? 'pass' : sim.band === 'ELEVATED' ? 'warn' : 'block';

  document.getElementById('fraudOutBar').innerHTML = `
    <strong>${esc(sim.name)}:</strong> Inherent Risk <strong>${sim.inherentRisk}</strong> &minus; AI Reduction <strong>${sim.aiReduction}</strong> &minus; Consumer Controls <strong>${sim.controlReduction}</strong> = Residual Risk <strong>${sim.residualRisk}/100</strong>
    <span class="badge ${bandCls}">${esc(sim.band)}</span><br />
    <span style="font-size:12px;color:var(--muted);"><strong>SLA:</strong> ${esc(sim.slaTier)} &bull; <strong>Control:</strong> ${esc(sim.controlFeature)}</span>
  `;

  const k = Number(document.getElementById('wilsonK').value);
  const n = Number(document.getElementById('wilsonN').value);
  const w = wilsonScoreInterval(k, n, 5);
  document.getElementById('wilsonOut').innerHTML = w.suppressed
    ? `<span class="badge block">SUPPRESSED</span> ${esc(w.reason)}`
    : `<span class="badge pass">DISCLOSABLE</span> <strong>${w.p}%</strong> (${w.k}/${w.n}) &bull; Wilson 95% CI: <strong>[${w.low}%, ${w.high}%]</strong>`;

  document.getElementById('fraudTableBody').innerHTML = FRAUD_TYPOLOGIES.map(
    (f) => `
      <tr>
        <td><strong>${esc(f.name)}</strong></td>
        <td><span class="badge ${f.slaTier.startsWith('P1') ? 'block' : f.slaTier.startsWith('P2') ? 'warn' : 'teal'}">${esc(f.slaTier)}</span></td>
        <td><strong>AI Signal:</strong> ${esc(f.aiSignal)}<br /><span style="color:var(--muted);"><strong>Control:</strong> ${esc(f.controlFeature)}</span></td>
      </tr>
    `
  ).join('');

  const headers = ['TypologyID', 'VectorName', 'InherentRisk', 'SLATier', 'AISignal', 'ConsumerControl'];
  const rows = FRAUD_TYPOLOGIES.map((f) => [
    f.id,
    f.name,
    ((f.baseLikelihood + f.baseImpact) / 2).toFixed(1),
    f.slaTier,
    f.aiSignal,
    f.controlFeature
  ]);
  rows.push(['=HYPERLINK("http://evil")', '+CWE1236', '99.0', 'P1\r\n=INJECT', '@CMD', 'Leading single-quote neutralized']);
  document.getElementById('csvPreviewBox').textContent = buildSafeCsv(headers, rows);
}

function initTab3Checklist() {
  const container = document.getElementById('templateChecklist');
  container.innerHTML = RT4D_TEMPLATE_SECTIONS.map(
    (s) => `
      <label class="check-item">
        <input type="checkbox" value="${esc(s.id)}" checked />
        <span><strong>${esc(s.name)}</strong> <span class="badge">${esc(s.group)}</span><br /><span style="color:var(--muted);">${esc(s.focus)}</span></span>
      </label>
    `
  ).join('');
  container.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', renderTab3Status);
  });

  document.getElementById('melBody').innerHTML = RT4D_MEL_INDICATORS.map(
    (m) => `
      <tr>
        <td><code>${esc(m.id)}</code></td>
        <td><strong>${esc(m.outcome)}:</strong> ${esc(m.indicator)}<br /><span style="font-size:11.5px;color:var(--muted);">Data Source: ${esc(m.collector)}</span></td>
        <td><span class="badge pass">${esc(m.target)}</span></td>
      </tr>
    `
  ).join('');
}

function renderTab3Status() {
  const checked = Array.from(document.querySelectorAll('#templateChecklist input[type="checkbox"]:checked')).map((el) => el.value);
  const res = evaluateDesignCompleteness(checked);
  document.getElementById('designStatusBar').innerHTML = res.dfatReady
    ? `<span class="badge pass">11 / 11 RT4D TEMPLATE SECTIONS COMPLETE (100%)</span> Ready for RT4D Facility, Bank of the Lao PDR &amp; Australia DFAT sign-off.`
    : `<span class="badge block">${res.done} / ${res.total} COMPLETE (${res.pct}%)</span> Missing sections: ${esc(res.missing.join(', '))}`;
}

function renderTab4() {
  const raw = document.getElementById('piiInput').value;
  const res = scrubLaoPaymentPii(raw);
  document.getElementById('piiOutput').textContent =
    `Redacted (${res.totalRedactions} items: Acct=${res.counts.account}, LaoPhone=${res.counts.laoPhone}, Email=${res.counts.email}, QRTerm=${res.counts.qrTerminal}, CitizenID=${res.counts.natId}):\n` +
    res.scrubbed;

  const pVal = document.getElementById('pathInput').value;
  const safe = isSafeEgnytePath(pVal);
  document.getElementById('pathResult').innerHTML = safe
    ? `<span class="badge pass">SAFE EGNYTE PATH</span> Accepted relative path: <code>${esc(pVal)}</code>`
    : `<span class="badge block">BLOCKED TRAVERSAL / UNSAFE</span> Rejected path: <code>${esc(pVal)}</code>`;

  const dag = validateWorkflowDag(RT4D_DESIGN_MILESTONES);
  document.getElementById('dagStatusBar').innerHTML = dag.valid
    ? `<span class="badge pass">DAG VALID (${dag.nodeCount} / 2,000 LIMIT)</span> Prototype-pollution-safe 8-week RT4D/BOL/DFAT approval order verified.`
    : `<span class="badge block">DAG INVALID</span> ${esc(dag.error)}`;

  const byId = Object.fromEntries(RT4D_DESIGN_MILESTONES.map((m) => [m.id, m.label]));
  document.getElementById('dagBody').innerHTML = dag.order
    .map((id, i) => `<tr><td class="num">${i + 1}</td><td><code>${esc(id)}</code></td><td>${esc(byId[id])}</td></tr>`)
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

  document.querySelectorAll('#cohortFilters .filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCohort = btn.getAttribute('data-cohort') || 'ALL';
      document.querySelectorAll('#cohortFilters .filter-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderTab1();
    });
  });

  document.getElementById('targetSlider').addEventListener('input', renderTab1);

  ['fraudSelect', 'aiCovInput', 'ctrlSelect', 'wilsonK', 'wilsonN'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderTab2);
    document.getElementById(id).addEventListener('change', renderTab2);
  });
  document.getElementById('runFraudBtn').addEventListener('click', renderTab2);
  document.getElementById('genCsvBtn').addEventListener('click', renderTab2);

  document.getElementById('runPiiBtn').addEventListener('click', renderTab4);
  document.getElementById('runPathBtn').addEventListener('click', renderTab4);
}

initTab3Checklist();
wireEvents();
renderTab1();
renderTab2();
renderTab3Status();
renderTab4();
