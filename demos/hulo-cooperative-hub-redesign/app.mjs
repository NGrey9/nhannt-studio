import {
  STAKEHOLDER_JOURNEYS,
  HULO_SERVICE_BRICKS,
  NARRATIVE_MODES,
  HULO_REDIRECT_MAP,
  HULO_LIVE_AUDIT_METRICS,
  WCAG_CONTRAST_CHECKS,
  escapeHtml,
  searchHuloCatalog,
  highlightSafeExcerpt,
  evaluateValueModel,
  resolveHuloRedirect,
  buildHuloJsonLd
} from './engine.mjs';

const state = {
  tab: 'hub',
  persona: 'ngo-ops',
  selectedBrick: 'brick-jpi',
  narrativeMode: 'institutional',
  searchQuery: '',
  wsFilter: 'All',
  calc: {
    ngoCount: 12,
    pooledProcurementEur: 4500000,
    consolidatedShipments: 28,
    sharedWarehouses: 16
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

function renderPersona() {
  const bar = document.getElementById('personaBar');
  const box = document.getElementById('personaCard');
  if (!bar || !box) return;

  bar.innerHTML = STAKEHOLDER_JOURNEYS.map((p) => `
    <button type="button" class="persona-btn ${p.id === state.persona ? 'is-active' : ''}" data-persona="${escapeHtml(p.id)}" aria-pressed="${p.id === state.persona}">
      ${escapeHtml(p.label)}
    </button>
  `).join('');

  const cur = STAKEHOLDER_JOURNEYS.find((p) => p.id === state.persona) || STAKEHOLDER_JOURNEYS[0];
  box.innerHTML = `
    <div class="persona-eyebrow">${escapeHtml(cur.eyebrow)}</div>
    <h2>${escapeHtml(cur.headline)}</h2>
    <p>${escapeHtml(cur.summary)}</p>
    <ul class="persona-list">
      ${cur.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
    </ul>
    <div class="btn-row">
      <button type="button" class="btn-primary" data-jump-tab="${escapeHtml(cur.primaryCta.tab)}">${escapeHtml(cur.primaryCta.label)}</button>
      <button type="button" class="btn-secondary" data-jump-tab="${escapeHtml(cur.secondaryCta.tab)}" data-jump-filter="${escapeHtml(cur.secondaryCta.filter || '')}">${escapeHtml(cur.secondaryCta.label)}</button>
    </div>
  `;

  bar.querySelectorAll('.persona-btn').forEach((b) => {
    b.addEventListener('click', () => {
      state.persona = b.dataset.persona;
      renderPersona();
    });
  });
  box.querySelectorAll('[data-jump-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      const f = b.dataset.jumpFilter;
      if (f) state.wsFilter = f;
      switchTab(b.dataset.jumpTab);
      if (b.dataset.jumpTab === 'roadmap') renderRoadmap();
    });
  });
}

function renderBricks() {
  const grid = document.getElementById('bricksGrid');
  if (!grid) return;
  grid.innerHTML = HULO_SERVICE_BRICKS.map((b) => `
    <article class="brick-card ${b.id === state.selectedBrick ? 'is-selected' : ''}" data-brick="${escapeHtml(b.id)}">
      <div>
        <div class="brick-top">
          <span class="brick-code">${escapeHtml(b.code)}</span>
          <span class="brick-pillar">${escapeHtml(b.pillar)}</span>
        </div>
        <h3>${escapeHtml(b.name)}</h3>
        <p>${escapeHtml(b.summary)}</p>
      </div>
      <div class="brick-meta">
        <div><strong>Owner:</strong> ${escapeHtml(b.ownerRole)} · <strong>Stage:</strong> ${escapeHtml(b.maturity)}</div>
        <div><strong>Canonical URL:</strong> <code>${escapeHtml(b.canonicalUrl)}</code></div>
        <div><strong>Launch Action:</strong> ${escapeHtml(b.launchAction)}</div>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.brick-card').forEach((el) => {
    el.addEventListener('click', () => {
      state.selectedBrick = el.dataset.brick;
      renderBricks();
    });
  });
}

function renderNarrative() {
  const toggleRow = document.getElementById('narrativeToggle');
  const out = document.getElementById('narrativeOutput');
  if (!toggleRow || !out) return;

  toggleRow.innerHTML = Object.values(NARRATIVE_MODES).map((m) => `
    <button type="button" class="toggle-btn ${m.id === state.narrativeMode ? 'is-active' : ''}" data-mode="${escapeHtml(m.id)}" aria-pressed="${m.id === state.narrativeMode}">
      ${escapeHtml(m.label)}
    </button>
  `).join('');

  const cur = NARRATIVE_MODES[state.narrativeMode] || NARRATIVE_MODES.institutional;
  out.innerHTML = `
    <p class="card-sub"><strong>Primary Audience:</strong> ${escapeHtml(cur.audience)}</p>
    <div class="narrative-quote">“${escapeHtml(cur.tagline)}”</div>
    <p style="font-size:13.5px;margin:0 0 12px;">${escapeHtml(cur.elevator)}</p>
    ${cur.pillars.map((p) => `
      <div class="pillar-item">
        <strong>${escapeHtml(p.title)}</strong>
        <span>${escapeHtml(p.detail)}</span>
      </div>
    `).join('')}
  `;

  toggleRow.querySelectorAll('.toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.narrativeMode = btn.dataset.mode;
      renderNarrative();
    });
  });
}

function renderValueCalculator() {
  const out = document.getElementById('calcOutput');
  if (!out) return;
  const res = evaluateValueModel(state.calc);
  const fmtEur = (n) => `€${n.toLocaleString('en-US')}`;
  out.innerHTML = `
    <div class="calc-grid">
      <div class="calc-kpi"><span class="k">Pooled JPI Savings (${res.savingsRatePct}%)</span><div class="v">${fmtEur(res.estimatedSavingsEur)}</div></div>
      <div class="calc-kpi"><span class="k">Total Cooperative Leverage</span><div class="v">${fmtEur(res.totalEconomicLeverageEur)}</div></div>
      <div class="calc-kpi"><span class="k">Consolidated Freight CO2e</span><div class="v">${res.co2TonnesAvoided} tCO2e</div></div>
      <div class="calc-kpi"><span class="k">LINK + Shared Ops Hours</span><div class="v">${res.staffHoursSaved.toLocaleString('en-US')} hrs/yr</div></div>
    </div>
    <div class="model-note">
      <strong>Zero-Fabrication Disclosure (Workstream B):</strong> Outputs above are generated from a transparent parametric indicator model for stakeholder workshops — NOT historical Hulo financial claims. Actual baseline metrics will be populated jointly with Hulo’s BAR department during Weeks 1–3.
    </div>
  `;
}

function renderRoadmap() {
  const chips = document.getElementById('wsChips');
  const list = document.getElementById('roadmapResults');
  const status = document.getElementById('roadmapCount');
  if (!chips || !list || !status) return;

  const filters = ['All', 'Workstream A', 'Workstream B', 'Workstream C'];
  chips.innerHTML = filters.map((f) => `
    <button type="button" class="chip-btn ${state.wsFilter === f ? 'is-active' : ''}" data-ws="${escapeHtml(f)}">${escapeHtml(f)}</button>
  `).join('');
  chips.querySelectorAll('.chip-btn').forEach((b) => {
    b.addEventListener('click', () => {
      state.wsFilter = b.dataset.ws;
      renderRoadmap();
    });
  });

  const res = searchHuloCatalog(state.searchQuery, { workstream: state.wsFilter });
  status.textContent = `Showing ${res.total} roadmap milestone(s)${res.query ? ` matching "${res.query}"` : ''}.`;
  list.innerHTML = res.results.length === 0
    ? '<p class="card-sub">No matching milestones. Try searching "LINK", "301", "narrative", or "BAR".</p>'
    : res.results.map((item) => `
        <article class="roadmap-item">
          <div class="roadmap-meta">
            <span class="tag-ws">${escapeHtml(item.workstream)}</span>
            <span class="tag-q">${escapeHtml(item.quarter)}</span>
            <span class="tag-b">${escapeHtml(item.brick)}</span>
          </div>
          <h4>${highlightSafeExcerpt(item.title, item.matchedTerms)}</h4>
          <p><strong>${escapeHtml(item.deliverable)}</strong></p>
          <p>${highlightSafeExcerpt(item.summary, item.matchedTerms)}</p>
        </article>
      `).join('');
}

function renderTaxonomyAndRedirects() {
  const tbody = document.getElementById('redirectTableBody');
  const jsonBox = document.getElementById('jsonLdCode');
  if (tbody) {
    tbody.innerHTML = HULO_REDIRECT_MAP.map((r) => `
      <tr>
        <td><code>${escapeHtml(r.from)}</code></td>
        <td><span class="pill pill-warn">${r.status}</span></td>
        <td><code>${escapeHtml(r.to)}</code></td>
        <td>${escapeHtml(r.reason)}</td>
      </tr>
    `).join('');
  }
  if (jsonBox) {
    jsonBox.textContent = buildHuloJsonLd();
  }
}

function runRedirectCheck(val) {
  const out = document.getElementById('redirectTestResult');
  if (!out) return;
  const r = resolveHuloRedirect(val);
  if (!r.ok) {
    out.className = 'result-banner result-bad';
    out.innerHTML = `<strong>HTTP ${r.status} BLOCKED (${escapeHtml(r.error)}):</strong> Unsafe open-redirect, traversal, control-character, or double-encoding input rejected cleanly.`;
  } else if (r.status === 301) {
    out.className = 'result-banner result-ok';
    out.innerHTML = `<strong>HTTP 301 PERMANENT REDIRECT:</strong> <code>${escapeHtml(r.from)}</code> → <code>${escapeHtml(r.target)}</code> — ${escapeHtml(r.reason)}`;
  } else {
    out.className = 'result-banner result-ok';
    out.innerHTML = `<strong>HTTP 200 CANONICAL:</strong> <code>${escapeHtml(r.target)}</code> — ${escapeHtml(r.reason)}`;
  }
}

function renderAuditAndWcag() {
  const auditBody = document.getElementById('auditTableBody');
  if (auditBody) {
    auditBody.innerHTML = HULO_LIVE_AUDIT_METRICS.map((m) => `
      <tr>
        <td><strong>${escapeHtml(m.metric)}</strong></td>
        <td>${escapeHtml(m.current)}</td>
        <td>${escapeHtml(m.target)}</td>
        <td><span class="pill pill-pass">${escapeHtml(m.delta)}</span></td>
      </tr>
    `).join('');
  }
  const wcagBody = document.getElementById('wcagTableBody');
  if (wcagBody) {
    wcagBody.innerHTML = WCAG_CONTRAST_CHECKS.map((c) => `
      <tr>
        <td><strong>${escapeHtml(c.label)}</strong></td>
        <td><code>${escapeHtml(c.fg)}</code> on <code>${escapeHtml(c.bg)}</code></td>
        <td style="font-variant-numeric:tabular-nums;font-weight:800;">${c.ratio}:1</td>
        <td><span class="pill pill-pass">${c.passAAA ? 'AAA PASS' : 'AA PASS'}</span></td>
      </tr>
    `).join('');
  }
}

function init() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  const headerCta = document.getElementById('headerAuditBtn');
  if (headerCta) headerCta.addEventListener('click', () => switchTab('audit'));

  const searchInput = document.getElementById('roadmapSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderRoadmap();
    });
  }

  for (const id of ['ngoCount', 'pooledProcurementEur', 'consolidatedShipments', 'sharedWarehouses']) {
    const el = document.getElementById(`in-${id}`);
    if (el) {
      el.addEventListener('input', (e) => {
        state.calc[id] = Number(e.target.value);
        renderValueCalculator();
      });
    }
  }

  const redInput = document.getElementById('redirectInput');
  const redBtn = document.getElementById('redirectRunBtn');
  if (redBtn && redInput) {
    redBtn.addEventListener('click', () => runRedirectCheck(redInput.value));
    redInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') runRedirectCheck(redInput.value); });
  }
  document.querySelectorAll('[data-sample-route]').forEach((b) => {
    b.addEventListener('click', () => {
      if (redInput) redInput.value = b.dataset.sampleRoute;
      runRedirectCheck(b.dataset.sampleRoute);
    });
  });

  renderPersona();
  renderBricks();
  renderNarrative();
  renderValueCalculator();
  renderRoadmap();
  renderTaxonomyAndRedirects();
  runRedirectCheck('/procurement/');
  renderAuditAndWcag();
}

init();
