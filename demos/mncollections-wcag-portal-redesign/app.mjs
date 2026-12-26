import {
  CONTRIBUTOR_MUSEUMS,
  CATALOG_RECORDS,
  LIVE_MNCOLLECTIONS_AUDIT,
  WCAG_CONTRAST_CHECKS,
  escapeHtml,
  parseSearchState,
  searchCatalog,
  auditMvhmCompliance,
  planForceResync,
  evaluateBotFilterRule,
  generateSitemapXmlPreview
} from './engine.mjs';

const state = {
  tab: 'search',
  search: parseSearchState(typeof window !== 'undefined' ? window.location.search : ''),
  galleryMode: 'grid',
  regionFilter: 'all',
  selectedSyncSites: new Set(['anoka', 'goodhue', 'danish']),
  lastSyncReceipt: null,
  botUa: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  botRpm: '18'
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

function syncUrlState(urlQuery) {
  try {
    const nextUrl = `${window.location.pathname}${urlQuery}`;
    if (window.location.search !== urlQuery) {
      window.history.pushState({ search: state.search }, '', nextUrl);
    }
  } catch {
    // Graceful no-op under file:// protocol
  }
}

function renderSearch() {
  const res = searchCatalog(CATALOG_RECORDS, state.search);
  syncUrlState(res.urlQuery);

  const urlReadout = document.getElementById('urlStateReadout');
  if (urlReadout) urlReadout.textContent = `https://mncollections.org/explore${res.urlQuery || ''}`;

  const summary = document.getElementById('searchSummary');
  if (summary) {
    summary.innerHTML = `Showing <strong>${res.total}</strong> sample records (<strong>${res.objectCount}</strong> Objects &middot; <strong>${res.entityCount}</strong> Entities) &mdash; URL history synced for instant Back-Button restore.`;
  }

  document.querySelectorAll('[data-view-mode]').forEach((b) => {
    const active = b.dataset.viewMode === res.state.view;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });

  const host = document.getElementById('searchResultsHost');
  if (!host) return;
  host.className = res.state.view === 'list' ? 'results-list' : 'results-grid';

  if (res.results.length === 0) {
    host.innerHTML = `<div class="alert-box alert-ochre">No sample records matched your current filter combination. Clear filters to view all objects &amp; archival entities.</div>`;
    return;
  }

  host.innerHTML = res.results.map((r) => `
    <article class="record-card ${r.recordType === 'entity' ? 'is-entity' : ''}">
      <div>
        <div class="rec-top">
          <span class="rec-id">${escapeHtml(r.id)} &middot; ${r.year}</span>
          <span class="pill ${r.recordType === 'entity' ? 'pill-pine' : 'pill-plum'}">${r.recordType === 'entity' ? 'ENTITY' : 'OBJECT'}</span>
        </div>
        <h4 class="rec-title">${escapeHtml(r.title)}</h4>
        <p class="rec-meta"><strong>${escapeHtml(r.institutionName)}</strong> &middot; ${escapeHtml(r.category)} &middot; ${escapeHtml(r.creator)}</p>
        <p class="rec-desc" style="margin-top:4px;">${escapeHtml(r.longDescription)}</p>
      </div>
      <div class="rec-alt"><strong>WCAG 2.2 AA Alt Text:</strong> ${escapeHtml(r.altText)}</div>
    </article>
  `).join('');
}

function renderGalleries() {
  const host = document.getElementById('galleryHost');
  if (!host) return;

  document.querySelectorAll('[data-gallery-mode]').forEach((b) => {
    const active = b.dataset.galleryMode === state.galleryMode;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });

  const sorted = [...CATALOG_RECORDS].sort((a, b) => a.year - b.year);
  if (state.galleryMode === 'timeline') {
    host.innerHTML = sorted.map((r) => `
      <div class="timeline-item">
        <div class="rec-top" style="margin-bottom:4px;">
          <span class="pill pill-ink">${r.year} &middot; ${escapeHtml(r.era)}</span>
          <span style="font-size:12px;color:var(--muted);">${escapeHtml(r.institutionName)}</span>
        </div>
        <h4 class="rec-title" style="margin-bottom:3px;">${escapeHtml(r.title)}</h4>
        <p class="rec-desc">${escapeHtml(r.longDescription)}</p>
      </div>
    `).join('');
    return;
  }

  if (state.galleryMode === 'exemplar') {
    const mvhmItems = CATALOG_RECORDS.filter((r) => r.institutionId === 'mvhm');
    const mvhmAudit = auditMvhmCompliance(CATALOG_RECORDS);
    host.innerHTML = `
      <div class="alert-box alert-pine">
        <strong>University of Minnesota MVHM WCAG 2.2 AA Exemplar Track:</strong> ${mvhmAudit.sharedOnPortal.toLocaleString('en-US')} shared MNCollections records (${mvhmAudit.providenceTotal.toLocaleString('en-US')} total in Providence) audited as the statewide template for all ~70 MALHM museums &mdash; Sample Metadata Readiness: <strong>${mvhmAudit.scorePct}% PASS</strong>.
      </div>
      <div class="results-list">
        ${mvhmItems.map((r) => `
          <article class="record-card is-entity">
            <div class="rec-top">
              <span class="rec-id">${escapeHtml(r.id)} &middot; ${r.year}</span>
              <span class="pill pill-pine">WCAG 2.2 AA EXEMPLAR</span>
            </div>
            <h4 class="rec-title">${escapeHtml(r.title)}</h4>
            <p class="rec-desc">${escapeHtml(r.longDescription)}</p>
            <div class="rec-alt"><strong>Verified Screen-Reader Alt:</strong> ${escapeHtml(r.altText)}<br><strong>Rights:</strong> ${escapeHtml(r.rightsStatement)}</div>
          </article>
        `).join('')}
      </div>
    `;
    return;
  }

  // Curated Grid Mode
  host.innerHTML = `
    <div class="results-grid">
      ${CATALOG_RECORDS.slice(0, 6).map((r) => `
        <article class="record-card ${r.institutionId === 'mvhm' ? 'is-entity' : ''}">
          <div>
            <div class="rec-top">
              <span class="rec-id">${escapeHtml(r.era)} &middot; ${escapeHtml(r.category)}</span>
              <span class="pill ${r.institutionId === 'mvhm' ? 'pill-pine' : 'pill-plum'}">${r.institutionId === 'mvhm' ? 'MVHM EXEMPLAR' : 'FEATURED'}</span>
            </div>
            <h4 class="rec-title">${escapeHtml(r.title)}</h4>
            <p class="rec-meta">${escapeHtml(r.institutionName)}</p>
            <p class="rec-desc" style="margin-top:4px;">${escapeHtml(r.longDescription)}</p>
          </div>
          <div class="rec-alt"><strong>Alt:</strong> ${escapeHtml(r.altText)}</div>
        </article>
      `).join('')}
    </div>
  `;
}

function renderMuseums() {
  const host = document.getElementById('museumGridHost');
  if (!host) return;
  const filtered = state.regionFilter === 'all'
    ? CONTRIBUTOR_MUSEUMS
    : CONTRIBUTOR_MUSEUMS.filter((m) => m.region === state.regionFilter);

  host.innerHTML = filtered.map((m) => {
    const syncPill = m.syncStatus === 'HEALTHY'
      ? '<span class="pill pill-pine">SYNC HEALTHY</span>'
      : m.syncStatus === 'DELAYED'
        ? '<span class="pill pill-ochre">SYNC DELAYED</span>'
        : '<span class="pill pill-crimson">DRIFT DETECTED</span>';
    return `
      <article class="museum-card ${m.wcagExemplar ? 'is-exemplar' : ''}">
        <div>
          <div class="rec-top" style="margin-bottom:5px;">
            <span style="color:var(--muted);">${escapeHtml(m.county)} &middot; ${escapeHtml(m.region)}</span>
            ${m.wcagExemplar ? '<span class="pill pill-pine">MVHM WCAG EXEMPLAR</span>' : syncPill}
          </div>
          <h3 style="margin:0 0 4px;">${escapeHtml(m.name)}</h3>
          <p class="rec-desc" style="margin-bottom:6px;">${escapeHtml(m.focus)}</p>
          <p class="rec-meta"><strong>${m.sharedRecords.toLocaleString('en-US')}</strong> shared on MNCollections &middot; <strong>${m.providenceTotal.toLocaleString('en-US')}</strong> in Providence</p>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:4px;">
          <span style="font-size:11.6px;color:var(--muted);">Last Sync: ${m.lastSyncMinsAgo < 60 ? `${m.lastSyncMinsAgo}m ago` : `${Math.round(m.lastSyncMinsAgo / 60)}h ago`}</span>
          <button type="button" class="btn-secondary" data-jump-inst="${escapeHtml(m.id)}">Search This Museum &rarr;</button>
        </div>
      </article>
    `;
  }).join('');

  host.querySelectorAll('[data-jump-inst]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.search.institution = btn.dataset.jumpInst;
      const sel = document.getElementById('filterInstitution');
      if (sel) sel.value = state.search.institution;
      switchTab('search');
      renderSearch();
    });
  });
}

function renderSyncAndSeo() {
  const tbody = document.getElementById('syncTableBody');
  const out = document.getElementById('syncReceiptBox');
  if (tbody) {
    tbody.innerHTML = CONTRIBUTOR_MUSEUMS.map((m) => {
      const checked = state.selectedSyncSites.has(m.id) ? 'checked' : '';
      const badge = m.syncStatus === 'HEALTHY'
        ? '<span class="pill pill-pine">HEALTHY</span>'
        : m.syncStatus === 'DELAYED'
          ? '<span class="pill pill-ochre">DELAYED</span>'
          : '<span class="pill pill-crimson">DRIFT DETECTED</span>';
      return `
        <tr>
          <td><input type="checkbox" class="sync-chk" data-site="${escapeHtml(m.id)}" aria-label="Select ${escapeHtml(m.name)} for force re-sync" ${checked}></td>
          <td><strong>${escapeHtml(m.name)}</strong></td>
          <td>${m.sharedRecords.toLocaleString('en-US')} / ${m.providenceTotal.toLocaleString('en-US')}</td>
          <td>${badge}</td>
          <td>${m.pendingDrift} records</td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('.sync-chk').forEach((chk) => {
      chk.addEventListener('change', () => {
        if (chk.checked) state.selectedSyncSites.add(chk.dataset.site);
        else state.selectedSyncSites.delete(chk.dataset.site);
        renderSyncReceipt();
      });
    });
  }
  renderSyncReceipt();
  renderBotEval();
  const sm = document.getElementById('sitemapPreview');
  if (sm) sm.textContent = generateSitemapXmlPreview(CATALOG_RECORDS);
}

function renderSyncReceipt() {
  const out = document.getElementById('syncReceiptBox');
  if (!out) return;
  const plan = state.lastSyncReceipt || planForceResync(CONTRIBUTOR_MUSEUMS, [...state.selectedSyncSites]);
  out.innerHTML = `
    <div class="alert-box alert-pine" style="margin-bottom:8px;">
      <strong>Force Re-Sync Batch Ready (${escapeHtml(plan.jobReceiptId)}):</strong> ${plan.siteCount} Providence site(s) selected &middot; <strong>${plan.recordsQueued}</strong> delta records queued (~${plan.estimatedSeconds}s).
    </div>
    <pre class="code-block">${escapeHtml(plan.command)}</pre>
  `;
}

function renderBotEval() {
  const out = document.getElementById('botEvalOutput');
  if (!out) return;
  const verdict = evaluateBotFilterRule(state.botUa, state.botRpm);
  const cls = verdict.seoIndexable ? 'alert-pine' : 'alert-crimson';
  out.innerHTML = `
    <div class="alert-box ${cls}" style="margin:0;">
      <strong>Edge Proxy Verdict &mdash; <code>${escapeHtml(verdict.action)}</code> (SEO Indexable: ${verdict.seoIndexable ? 'YES' : 'NO'}):</strong><br>
      ${escapeHtml(verdict.reason)}
    </div>
  `;
}

function renderAuditAndWcag() {
  const auditBody = document.getElementById('liveAuditBody');
  if (auditBody) {
    auditBody.innerHTML = LIVE_MNCOLLECTIONS_AUDIT.map((row) => {
      const cls = row.severity === 'CRITICAL' ? 'pill-crimson' : row.severity === 'HIGH' ? 'pill-ochre' : 'pill-ink';
      return `
        <tr>
          <td><strong>${escapeHtml(row.area)}</strong></td>
          <td>${escapeHtml(row.finding)}</td>
          <td><span class="pill ${cls}">${escapeHtml(row.severity)}</span></td>
          <td><code>${escapeHtml(row.rfpRef)}</code></td>
        </tr>
      `;
    }).join('');
  }

  const wcagBody = document.getElementById('wcagTableBody');
  if (wcagBody) {
    wcagBody.innerHTML = WCAG_CONTRAST_CHECKS.map((c) => `
      <tr>
        <td><strong>${escapeHtml(c.label)}</strong></td>
        <td><code>${escapeHtml(c.fg)}</code> on <code>${escapeHtml(c.bg)}</code></td>
        <td style="font-weight:800;font-variant-numeric:tabular-nums;">${c.ratio}:1</td>
        <td><span class="pill pill-pine">${c.passAAA ? 'AAA PASS' : 'AA PASS'}</span></td>
      </tr>
    `).join('');
  }
}

function init() {
  // Populate institution filter select
  const instSel = document.getElementById('filterInstitution');
  if (instSel) {
    instSel.innerHTML = `<option value="all">All Contributing Museums (~70)</option>` +
      CONTRIBUTOR_MUSEUMS.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)}</option>`).join('');
    instSel.value = state.search.institution;
    instSel.addEventListener('change', (e) => { state.search.institution = e.target.value; renderSearch(); });
  }

  const qInput = document.getElementById('searchQuery');
  if (qInput) {
    qInput.value = state.search.q;
    qInput.addEventListener('input', (e) => { state.search.q = e.target.value; renderSearch(); });
  }

  const typeSel = document.getElementById('filterRecordType');
  if (typeSel) {
    typeSel.value = state.search.recordType;
    typeSel.addEventListener('change', (e) => { state.search.recordType = e.target.value; renderSearch(); });
  }

  const eraSel = document.getElementById('filterEra');
  if (eraSel) {
    eraSel.value = state.search.era;
    eraSel.addEventListener('change', (e) => { state.search.era = e.target.value; renderSearch(); });
  }

  const resetBtn = document.getElementById('resetSearchBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.search = { q: '', recordType: 'all', institution: 'all', era: 'all', view: state.search.view };
      if (qInput) qInput.value = '';
      if (typeSel) typeSel.value = 'all';
      if (instSel) instSel.value = 'all';
      if (eraSel) eraSel.value = 'all';
      renderSearch();
    });
  }

  document.querySelectorAll('[data-view-mode]').forEach((b) => {
    b.addEventListener('click', () => { state.search.view = b.dataset.viewMode; renderSearch(); });
  });

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  const headerAuditBtn = document.getElementById('headerAuditBtn');
  if (headerAuditBtn) headerAuditBtn.addEventListener('click', () => switchTab('audit'));

  document.querySelectorAll('[data-gallery-mode]').forEach((btn) => {
    btn.addEventListener('click', () => { state.galleryMode = btn.dataset.galleryMode; renderGalleries(); });
  });

  const regSel = document.getElementById('regionFilter');
  if (regSel) {
    regSel.addEventListener('change', (e) => { state.regionFilter = e.target.value; renderMuseums(); });
  }

  const forceBtn = document.getElementById('triggerForceResyncBtn');
  if (forceBtn) {
    forceBtn.addEventListener('click', () => {
      state.lastSyncReceipt = planForceResync(CONTRIBUTOR_MUSEUMS, [...state.selectedSyncSites]);
      renderSyncReceipt();
    });
  }

  const botUaInput = document.getElementById('botUaInput');
  const botRpmInput = document.getElementById('botRpmInput');
  if (botUaInput) {
    botUaInput.value = state.botUa;
    botUaInput.addEventListener('input', (e) => { state.botUa = e.target.value; renderBotEval(); });
  }
  if (botRpmInput) {
    botRpmInput.value = state.botRpm;
    botRpmInput.addEventListener('input', (e) => { state.botRpm = e.target.value; renderBotEval(); });
  }
  document.querySelectorAll('[data-bot-preset]').forEach((b) => {
    b.addEventListener('click', () => {
      state.botUa = b.dataset.botPreset;
      state.botRpm = b.dataset.botRpm || '15';
      if (botUaInput) botUaInput.value = state.botUa;
      if (botRpmInput) botRpmInput.value = state.botRpm;
      renderBotEval();
    });
  });

  window.addEventListener('popstate', () => {
    state.search = parseSearchState(window.location.search);
    if (qInput) qInput.value = state.search.q;
    if (typeSel) typeSel.value = state.search.recordType;
    if (instSel) instSel.value = state.search.institution;
    if (eraSel) eraSel.value = state.search.era;
    renderSearch();
  });

  renderSearch();
  renderGalleries();
  renderMuseums();
  renderSyncAndSeo();
  renderAuditAndWcag();
}

init();
