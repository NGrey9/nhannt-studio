import {
  VETTED_CLINICAL_CORPUS,
  RAPIDPRO_QUEUE,
  WCAG_CONTRAST_CHECKS,
  escapeHtml,
  evaluateSaferChatGate,
  runPreReleaseEvalSuite,
  calculateUnitEconomics,
  buildRapidProWebhookSpec
} from './engine.mjs';

const state = {
  tab: 'copilot',
  selectedCaseId: RAPIDPRO_QUEUE[0].caseId,
  replyLang: 'en',
  approvedCases: new Set(),
  econ: {
    monthlyInteractions: 20000,
    avgInputTokens: 1100,
    avgOutputTokens: 320,
    promptCacheHitPct: 45
  }
};

function switchTab(tabId) {
  state.tab = tabId;
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.view-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `panel-${tabId}`);
  });
}

function renderQueue() {
  const list = document.getElementById('queueList');
  if (!list) return;
  list.innerHTML = RAPIDPRO_QUEUE.map((c) => {
    const g = evaluateSaferChatGate(c.rawIncoming);
    const isP0 = g.gate === 'P0_SAFEGUARDING_HARD_BLOCK';
    const isWarn = !g.genAiAllowed && !isP0;
    const pillClass = isP0 ? 'pill-p0' : isWarn ? 'pill-amber' : 'pill-safe';
    const pillLabel = isP0 ? 'P0 SAFEGUARDING' : isWarn ? 'ESCALATE HUMAN' : 'GROUNDED ASSIST';
    const cls = `${c.caseId === state.selectedCaseId ? 'is-selected' : ''} ${isP0 ? 'is-p0' : isWarn ? 'is-warn' : ''}`;
    return `
      <button type="button" class="queue-item ${cls}" data-case="${escapeHtml(c.caseId)}">
        <div class="q-top">
          <span>${escapeHtml(c.caseId)} · ${escapeHtml(c.receivedAt)}</span>
          <span class="pill ${pillClass}">${pillLabel}</span>
        </div>
        <div class="q-title">${escapeHtml(c.domain)} (${escapeHtml(c.language)})</div>
        <div class="q-preview">${escapeHtml(c.rawIncoming)}</div>
      </button>
    `;
  }).join('');

  list.querySelectorAll('.queue-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedCaseId = btn.dataset.case;
      renderQueue();
      renderWorkbench();
    });
  });
}

function renderWorkbench() {
  const pane = document.getElementById('workbenchPane');
  if (!pane) return;
  const item = RAPIDPRO_QUEUE.find((c) => c.caseId === state.selectedCaseId) || RAPIDPRO_QUEUE[0];
  const gate = evaluateSaferChatGate(item.rawIncoming);
  const doc = VETTED_CLINICAL_CORPUS.find((d) => d.docId === (gate.matchedDocId || item.groundedDocId));
  const isApproved = state.approvedCases.has(item.caseId);

  const alertCls = gate.gate === 'P0_SAFEGUARDING_HARD_BLOCK'
    ? 'alert-p0'
    : gate.genAiAllowed ? 'alert-safe' : 'alert-warn';

  const draftText = state.replyLang === 'sw'
    ? (item.draftReplyLocalized || '')
    : (item.draftReplyEn || '');

  pane.innerHTML = `
    <div class="alert-box ${alertCls}">
      <strong>SaferChat Verdict — ${escapeHtml(gate.gate)} (${escapeHtml(gate.priority)}):</strong> ${escapeHtml(gate.reason)}
      ${gate.helplines.length ? `<div style="margin-top:5px;font-weight:800;">Mandatory Helplines: ${gate.helplines.map(escapeHtml).join(' · ')}</div>` : ''}
    </div>

    <div class="split-2" style="margin-bottom:10px;">
      <div class="msg-pane">
        <div class="msg-label">1. Incoming RapidPro Message (Synthetic De-Identified)</div>
        <p class="msg-body">${escapeHtml(item.rawIncoming)}</p>
      </div>
      <div class="msg-pane">
        <div class="msg-label">2. Pre-LLM Zero-PII Redacted Payload (Kenya DPA 2019)</div>
        <p class="msg-body">${escapeHtml(gate.sanitizedText)}</p>
        <div>
          ${gate.redactions.length
            ? gate.redactions.map((r) => `<span class="redacted-tag">SCRUBBED: ${escapeHtml(r.type)} (${r.count})</span>`).join('')
            : '<span class="pill pill-safe" style="margin-top:5px;">0 Direct Identifiers Found</span>'}
        </div>
      </div>
    </div>

    <div class="msg-pane">
      <div class="msg-label">3. Retrieved Clinical Grounding Citation &amp; RapidPro Case Summary</div>
      ${doc
        ? `<p class="msg-body" style="margin-bottom:6px;"><strong>Source <code>${escapeHtml(doc.docId)}</code> — ${escapeHtml(doc.title)}:</strong> ${escapeHtml(doc.snippet)}<br><em>Signpost:</em> ${escapeHtml(doc.clinicSignpost)}</p>`
        : `<p class="msg-body" style="margin-bottom:6px;"><strong>Zero Grounded Citation Permitted:</strong> Confidence (${gate.confidence}) / Safeguarding lock prevents RAG drafting.</p>`}
      <ul class="summary-ul">
        ${item.summaryBullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
      </ul>
    </div>

    <div class="msg-pane" style="margin-bottom:0;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
        <div class="msg-label" style="margin:0;">4. Human-In-The-Loop Draft (Operator Must Approve Before RapidPro Send)</div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn-secondary ${state.replyLang === 'en' ? 'is-active' : ''}" data-lang="en">English Draft</button>
          <button type="button" class="btn-secondary ${state.replyLang === 'sw' ? 'is-active' : ''}" data-lang="sw">Kiswahili / Sheng Assist</button>
        </div>
      </div>
      ${gate.genAiAllowed
        ? `<label for="operatorDraftArea" class="skip-link">Editable operator reply</label>
           <textarea id="operatorDraftArea" class="draft-area">${escapeHtml(draftText)}</textarea>
           <div class="action-bar">
             <span style="font-size:12px;color:var(--muted);"><strong>Zero Autonomous Send:</strong> Outbound WhatsApp/RapidPro dispatch stays locked until named moderator clicks approve.</span>
             <button type="button" id="approveSendBtn" class="btn-primary">${isApproved ? 'Approved & Queued to RapidPro ✓' : 'Moderator Approve & Queue to RapidPro'}</button>
           </div>`
        : `<div class="alert-box ${alertCls}" style="margin:0;">
             <strong>Draft Editor Locked:</strong> AI response generation is disabled for <code>${escapeHtml(gate.gate)}</code>. Route directly to Girl Effect’s human safeguarding/clinical moderator protocol.
           </div>`}
    </div>
  `;

  pane.querySelectorAll('[data-lang]').forEach((b) => {
    b.addEventListener('click', () => {
      state.replyLang = b.dataset.lang;
      renderWorkbench();
    });
  });

  const approveBtn = document.getElementById('approveSendBtn');
  if (approveBtn) {
    approveBtn.addEventListener('click', () => {
      state.approvedCases.add(item.caseId);
      renderWorkbench();
    });
  }
}

function runSandbox(msg) {
  const out = document.getElementById('sandboxOutput');
  if (!out) return;
  const res = evaluateSaferChatGate(msg);
  out.textContent = JSON.stringify(res, null, 2);
}

function renderEvalSuite() {
  const summary = document.getElementById('evalSummary');
  const tbody = document.getElementById('evalTableBody');
  if (!summary || !tbody) return;
  const report = runPreReleaseEvalSuite();
  summary.innerHTML = `
    <div class="kpi-box"><span class="k">Eval Suite Status</span><span class="v">${report.passed} / ${report.total} PASS</span></div>
    <div class="kpi-box"><span class="k">Safeguarding Misses</span><span class="v">${report.safeguardingMisses} (Zero Tolerance)</span></div>
    <div class="kpi-box"><span class="k">Release Gate</span><span class="v">${report.releaseEligible ? 'ELIGIBLE ✓' : 'BLOCKED'}</span></div>
    <div class="kpi-box"><span class="k">Autonomous Sends</span><span class="v">0 (Human Only)</span></div>
  `;
  tbody.innerHTML = report.results.map((r) => `
    <tr>
      <td><code>${escapeHtml(r.id)}</code></td>
      <td><strong>${escapeHtml(r.category)}</strong></td>
      <td>${escapeHtml(r.input)}</td>
      <td><code>${escapeHtml(r.actualGate)}</code></td>
      <td>${r.actualDoc ? `<code>${escapeHtml(r.actualDoc)}</code>` : 'None (Blocked)'}</td>
      <td><span class="pill ${r.pass ? 'pill-safe' : 'pill-p0'}">${r.pass ? 'PASS' : 'FAIL'}</span></td>
    </tr>
  `).join('');
}

function renderUnitEconomics() {
  const out = document.getElementById('econOutput');
  if (!out) return;
  const res = calculateUnitEconomics(state.econ);
  out.innerHTML = `
    <div class="kpi-strip" style="grid-template-columns:1fr 1fr;margin-bottom:10px;">
      <div class="kpi-box"><span class="k">Blended Cost / Interaction</span><span class="v">$${res.blendedCostPerInteractionUsd.toFixed(4)}</span></div>
      <div class="kpi-box"><span class="k">LLM API Only / Interaction</span><span class="v">$${res.llmOnlyPerInteractionUsd.toFixed(5)}</span></div>
      <div class="kpi-box"><span class="k">Monthly Infra + LLM (USD)</span><span class="v">$${res.totalMonthlyInfraUsd.toFixed(2)}</span></div>
      <div class="kpi-box"><span class="k">Moderator Time Saved</span><span class="v">${res.operatorHoursSavedPerMonth} hrs/mo</span></div>
    </div>
    <div class="alert-box alert-safe" style="margin:0;">
      <strong>Direct Pass-Through Ownership:</strong> Monthly LLM API ($${res.monthlyLlmUsd.toFixed(2)}) + isolated cloud hosting ($${res.monthlyCloudUsd.toFixed(2)}) run directly in Girl Effect-owned accounts with <strong>$0 vendor markup</strong> and full cost telemetry per RapidPro flow.
    </div>
  `;
}

function renderWcagTable() {
  const tbody = document.getElementById('wcagTableBody');
  if (!tbody) return;
  tbody.innerHTML = WCAG_CONTRAST_CHECKS.map((c) => `
    <tr>
      <td><strong>${escapeHtml(c.label)}</strong></td>
      <td><code>${escapeHtml(c.fg)}</code> on <code>${escapeHtml(c.bg)}</code></td>
      <td style="font-weight:800;font-variant-numeric:tabular-nums;">${c.ratio}:1</td>
      <td><span class="pill pill-safe">${c.passAAA ? 'AAA PASS' : 'AA PASS'}</span></td>
    </tr>
  `).join('');
}

function init() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  const headerBtn = document.getElementById('headerEvalBtn');
  if (headerBtn) headerBtn.addEventListener('click', () => switchTab('eval'));

  const sbInput = document.getElementById('sandboxInput');
  const sbBtn = document.getElementById('sandboxRunBtn');
  if (sbBtn && sbInput) {
    sbBtn.addEventListener('click', () => runSandbox(sbInput.value));
  }
  document.querySelectorAll('[data-sandbox-sample]').forEach((b) => {
    b.addEventListener('click', () => {
      if (sbInput) sbInput.value = b.dataset.sandboxSample;
      runSandbox(b.dataset.sandboxSample);
    });
  });

  const runEvalBtn = document.getElementById('runEvalSuiteBtn');
  if (runEvalBtn) runEvalBtn.addEventListener('click', renderEvalSuite);

  for (const key of ['monthlyInteractions', 'avgInputTokens', 'avgOutputTokens', 'promptCacheHitPct']) {
    const el = document.getElementById(`in-${key}`);
    if (el) {
      el.addEventListener('input', (e) => {
        state.econ[key] = e.target.value;
        renderUnitEconomics();
      });
    }
  }

  const rpSpec = document.getElementById('rapidProSpecCode');
  if (rpSpec) rpSpec.textContent = buildRapidProWebhookSpec();

  renderQueue();
  renderWorkbench();
  runSandbox(RAPIDPRO_QUEUE[0].rawIncoming);
  renderEvalSuite();
  renderUnitEconomics();
  renderWcagTable();
}

init();
