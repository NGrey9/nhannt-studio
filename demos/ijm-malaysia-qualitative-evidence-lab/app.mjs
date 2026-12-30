import {
  STEP1_SYNTHETIC_SAMPLE,
  STEP2_SYNTHETIC_INDICATORS,
  DEFAULT_IJM_WORKFLOW_DAG,
  esc,
  evaluateStep1Coverage,
  evaluateAiToolApproval,
  wilsonScoreInterval,
  buildIntegrationCsv,
  validateSafeFilename,
  scrubSurvivorPii,
  validateWorkflowDag,
} from './engine.mjs';

const HUMAN_QA_ITEMS = [
  { id: 'QA-1', text: 'Review analytical framework, IJM Standardized Performance Indicator mapping & coding logic before coding.' },
  { id: 'QA-2', text: 'Spot-check any Enterprise Copilot / NVivo extraction against original source transcripts.' },
  { id: 'QA-3', text: 'Verify all consequential, sensitive, or survivor-related quotations word-for-word before inclusion.' },
  { id: 'QA-4', text: 'Actively examine contradictory, agency-divergent, or disconfirming evidence rather than smoothing it out.' },
  { id: 'QA-5', text: 'Cross-check original-language (Bahasa Malaysia / migrant-worker) segments where translation affects meaning.' },
  { id: 'QA-6', text: 'Sign off final evidence-confidence judgments & explicit Can/Cannot Conclude boundaries with transcript traceability.' },
];

const state = {
  pillar: 'ALL',
  qaChecked: new Set(HUMAN_QA_ITEMS.map((q) => q.id)),
};

const SHORT_THEME = {
  'Case Classification & Screening': 'Case Classification',
  'Evidence-Building & Interagency Coordination': 'Evidence & Coordination',
  'Timeliness & Case Progression': 'Timeliness & Progression',
  'Prosecution Evidentiary Thresholds': 'Prosecution Thresholds',
  'Survivor Witness Participation & Delays': 'Witness Participation',
  'Protection Order & Shelter Quality': 'Protection & Shelter',
  'Survivor Restoration & Reintegration': 'Post-Exit Restoration',
};

function renderCoverageSvg(res) {
  const rows = res.themeSummary;
  const maxN = Math.max(1, ...rows.map((r) => r.sampled));
  const rowH = 34;
  const h = 44 + rows.length * rowH + 10;
  const barX = 250;
  const maxW = 280;

  const bars = rows
    .map((r, i) => {
      const y = 34 + i * rowH;
      const wSampled = Math.max(16, Math.round((r.sampled / maxN) * maxW));
      const wSub = Math.round((r.substantive / maxN) * maxW);
      const col = r.tier === 'SUFFICIENT' ? '#0E4D45' : r.tier === 'LIMITED' ? '#6D3B00' : '#8A1829';
      const lbl = `${r.pillar}: ${SHORT_THEME[r.theme] || r.theme}`;
      return `
        <text x="10" y="${y + 15}" font-size="11" font-weight="700" fill="#0A1733">${esc(lbl)}</text>
        <rect x="${barX}" y="${y + 2}" width="${wSampled}" height="18" rx="4" fill="#CBD8E8" />
        <rect x="${barX}" y="${y + 2}" width="${Math.max(4, wSub)}" height="18" rx="4" fill="${col}" />
        <text x="${barX + maxW + 10}" y="${y + 15}" font-size="11" font-weight="700" font-family="Consolas, monospace" fill="${col}">${esc(r.substantive)}/${esc(r.sampled)} subst. (${esc(r.tier)})</text>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 720 ${h}" role="img" aria-label="Step 1 rapid transcript coverage bar chart by pillar and theme">
      <rect x="0" y="0" width="720" height="${h}" fill="#EDF2F8" rx="6" />
      <text x="10" y="19" font-size="11" font-weight="700" font-family="Consolas, monospace" fill="#132D68">STEP 1 COVERAGE MATRIX — SUBSTANTIVE VS. SAMPLED RECORDS (NON-PREVALENCE)</text>
      ${bars}
    </svg>
  `;
}

function renderStep1() {
  const res = evaluateStep1Coverage(STEP1_SYNTHETIC_SAMPLE, state.pillar);
  const fullRes = evaluateStep1Coverage(STEP1_SYNTHETIC_SAMPLE, 'ALL');

  document.getElementById('kpiSampled').textContent = `${res.totalSampled} Records`;
  document.getElementById('kpiSampleSub').textContent = `${fullRes.byPillar.ILED} ILED · ${fullRes.byPillar.Legal} Legal · ${fullRes.byPillar.Aftercare} Aftercare`;
  document.getElementById('kpiSuff').textContent = `${res.sufficientCount} Themes`;
  document.getElementById('kpiLim').textContent = `${res.limitedCount} Theme${res.limitedCount === 1 ? '' : 's'}`;
  document.getElementById('kpiInsuff').textContent = `${res.insufficientCount} Theme${res.insufficientCount === 1 ? '' : 's'}`;

  document.getElementById('coverageSvgWrap').innerHTML = renderCoverageSvg(res);
  document.getElementById('nonPrevBar').textContent = res.prevalenceWarning;

  document.getElementById('themeGateBody').innerHTML = res.themeSummary
    .map((t) => {
      const cls = t.tier === 'SUFFICIENT' ? 'b-ok' : t.tier === 'LIMITED' ? 'b-warn' : 'b-bad';
      return `
        <tr>
          <td><strong>${esc(t.pillar)}</strong> &mdash; ${esc(t.theme)}</td>
          <td class="num">${esc(t.sampled)}</td>
          <td class="num">${esc(t.substantive)}</td>
          <td><span class="badge ${cls}">${esc(t.recommendation)}</span></td>
        </tr>`;
    })
    .join('');

  const filtered = state.pillar === 'ALL'
    ? STEP1_SYNTHETIC_SAMPLE
    : STEP1_SYNTHETIC_SAMPLE.filter((r) => r.pillar === state.pillar);

  document.getElementById('sampleLogBody').innerHTML = filtered
    .map((r) => {
      const covCls = r.coverage === 'Direct' ? 'b-ok' : r.coverage === 'Partial' ? 'b-warn' : r.coverage === 'Indirect' ? 'b-navy' : 'b-bad';
      return `
        <tr>
          <td class="num"><strong>${esc(r.id)}</strong></td>
          <td><strong>${esc(r.pillar)}</strong></td>
          <td>${esc(r.theme)}</td>
          <td>${esc(r.respondent)}</td>
          <td>${esc(r.knowledge)}</td>
          <td><span class="badge ${covCls}">${esc(r.coverage)}</span></td>
          <td>${esc(r.depth)}${r.disconfirming ? ' (disconfirming)' : ''}</td>
        </tr>`;
    })
    .join('');
}

function renderStatic() {
  // Tab 2 Integration Matrix
  document.getElementById('integrationBody').innerHTML = STEP2_SYNTHETIC_INDICATORS.map((ind) => {
    const cls =
      ind.contribution === 'Supports' || ind.contribution === 'Contextualizes'
        ? 'b-ok'
        : ind.contribution === 'Qualifies' || ind.contribution.includes('bounded')
          ? 'b-warn'
          : 'b-bad';
    return `
      <tr>
        <td class="num"><strong>${esc(ind.code)}</strong></td>
        <td><strong>${esc(ind.pillar)}</strong><br />${esc(ind.theme)}</td>
        <td><span class="badge ${cls}">${esc(ind.contribution)}</span></td>
        <td><strong>${esc(ind.confidence)}</strong></td>
        <td>${esc(ind.canConclude)}</td>
        <td>${esc(ind.cannotConclude)}</td>
        <td class="num">${esc(ind.transcripts.join(', '))}</td>
      </tr>`;
  }).join('');

  // Tab 3 Human QA checklist
  const renderQa = () => {
    document.getElementById('humanQaList').innerHTML = HUMAN_QA_ITEMS.map(
      (q) => `
      <label class="chk-item">
        <input type="checkbox" data-qa="${esc(q.id)}" ${state.qaChecked.has(q.id) ? 'checked' : ''} />
        <span><strong>${esc(q.id)}:</strong> ${esc(q.text)}</span>
      </label>`
    ).join('');
    document.getElementById('qaBadge').textContent = `${state.qaChecked.size} / ${HUMAN_QA_ITEMS.length} Mandatory Checks`;
  };
  renderQa();
  document.getElementById('humanQaList').addEventListener('change', (e) => {
    const id = e.target?.getAttribute?.('data-qa');
    if (!id) return;
    if (e.target.checked) state.qaChecked.add(id);
    else state.qaChecked.delete(id);
    document.getElementById('qaBadge').textContent = `${state.qaChecked.size} / ${HUMAN_QA_ITEMS.length} Mandatory Checks`;
  });

  // Tab 3 AI Tool Gate
  const runAiCheck = () => {
    const r = evaluateAiToolApproval(document.getElementById('aiToolInput').value);
    document.getElementById('aiToolOut').textContent = `${r.approved ? 'PASS' : 'REJECTED'} — ${r.reason}`;
  };
  document.getElementById('btnCheckAi').addEventListener('click', runAiCheck);
  document.getElementById('btnLoadApproved').addEventListener('click', () => {
    document.getElementById('aiToolInput').value = 'Enterprise-Licensed Microsoft Copilot (IJM Tenant)';
    runAiCheck();
  });
  runAiCheck();

  // Tab 3 Wilson CI n < 5 anonymity guard
  const runWilson = () => {
    const k = Number(document.getElementById('wilsonK').value);
    const n = Number(document.getElementById('wilsonN').value);
    const w = wilsonScoreInterval(k, n);
    document.getElementById('wilsonOut').textContent = w.suppressed
      ? `SUPPRESSED (${w.reason}) — k=${k}, n=${n}`
      : `Subgroup share: ${w.rate}% (Wilson 95% CI: ${w.low}% to ${w.high}%, n=${w.n}; non-prevalence sample count only).`;
  };
  document.getElementById('wilsonK').addEventListener('input', runWilson);
  document.getElementById('wilsonN').addEventListener('input', runWilson);
  document.getElementById('btnSafeN').addEventListener('click', () => {
    document.getElementById('wilsonK').value = '11';
    document.getElementById('wilsonN').value = '18';
    runWilson();
  });
  runWilson();

  // Tab 4 PII Scrubber
  const runPii = () => {
    const r = scrubSurvivorPii(document.getElementById('piiInput').value);
    document.getElementById('piiOut').textContent = `Redacted ${r.redactedCount} sensitive identifiers:\n${r.scrubbed}`;
  };
  document.getElementById('btnScrubPii').addEventListener('click', runPii);
  runPii();

  // Tab 4 DAG Validator
  const d = validateWorkflowDag(DEFAULT_IJM_WORKFLOW_DAG.nodes, DEFAULT_IJM_WORKFLOW_DAG.edges);
  document.getElementById('dagBadge').textContent = d.valid ? `${d.nodeCount} Nodes · Acyclic · Verified` : 'DAG Error';
  document.getElementById('dagOut').textContent = d.valid
    ? `Valid Acyclic 2-Step Sequence (${d.nodeCount} nodes, ${d.edgeCount} edges, <= 2,000 bound):\n${d.order.join(' -> ')}`
    : `Blocked: ${d.reason}`;
}

function wireEvents() {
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

  document.getElementById('pillarFilters').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    state.pillar = btn.getAttribute('data-pillar');
    document.querySelectorAll('.filter-btn').forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
    renderStep1();
  });

  document.getElementById('btnExportCsv').addEventListener('click', () => {
    const fname = document.getElementById('exportFilename').value;
    const chk = validateSafeFilename(fname);
    const stEl = document.getElementById('filenameStatus');
    if (!chk.ok) {
      stEl.textContent = `BLOCKED: ${chk.reason}`;
      stEl.style.color = '#8A1829';
      document.getElementById('csvPreview').textContent = `Export blocked by path-traversal guard: ${chk.reason}`;
      return;
    }
    stEl.textContent = `SAFE: ${chk.safeName}`;
    stEl.style.color = '#0E4D45';
    document.getElementById('csvPreview').textContent = buildIntegrationCsv(STEP2_SYNTHETIC_INDICATORS);
  });
}

renderStep1();
renderStatic();
wireEvents();
