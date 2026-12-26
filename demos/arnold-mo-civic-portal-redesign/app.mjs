import {
  CMS_ROLES,
  LIVE_ARNOLD_AUDIT,
  WCAG_CONTRAST_CHECKS,
  buildMunicipalJsonLd,
  calculateArnoldThreeYearTco,
  escapeHtml,
  filterMunicipalServices,
  filterPublicRecords,
  getCmsRoleSummary,
  resolveArnoldRedirect
} from './engine.mjs';

const state = {
  tab: 'services',
  q: '',
  category: 'all',
  recQ: '',
  recBody: 'all',
  recType: 'all',
  cmsRole: 'pio-admin',
  redirectPath: '/online-payments/',
  tco: {
    oneTimeImplementationUsd: 32400,
    annualHostingUsd: 600,
    annualMaintenanceUsd: 1800,
    annualAccessibilityMonitoringUsd: 600,
    annualDomainUsd: 20,
    proprietaryGovSaasThreeYearUsd: 92000
  }
};

function switchTab(tabId) {
  state.tab = tabId;
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.setAttribute('aria-selected', btn.dataset.tab === tabId ? 'true' : 'false');
  });
  document.querySelectorAll('.panel').forEach((p) => {
    p.classList.toggle('active', p.id === `panel-${tabId}`);
  });
}

function renderServices() {
  const list = filterMunicipalServices({ q: state.q, category: state.category });
  const container = document.getElementById('serviceGrid');
  const countEl = document.getElementById('serviceCount');
  if (countEl) countEl.textContent = `${list.length} of 9 municipal services`;
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = `<div class="alert-box alert-gold">No resident services matched your search. Try "payments", "permits", "agendas", "snow", or "parks".</div>`;
    return;
  }

  container.innerHTML = list.map((svc) => `
    <article class="svc-card">
      <div>
        <div class="svc-top">
          <span class="pill pill-pine">${escapeHtml(svc.category)}</span>
          <span class="svc-meta">${escapeHtml(svc.department)}</span>
        </div>
        <h3 style="margin-top:6px;">${escapeHtml(svc.title)}</h3>
        <p class="svc-desc">${escapeHtml(svc.summary)}</p>
      </div>
      <div>
        <div class="svc-meta"><strong>System Link:</strong> ${escapeHtml(svc.integration)}</div>
        <div class="svc-meta" style="margin-top:3px;"><strong>ADA / WCAG 2.2:</strong> ${escapeHtml(svc.adaNote)}</div>
        <div class="svc-foot" style="margin-top:8px;">
          <code>${escapeHtml(svc.canonicalPath)}</code>
          <span class="pill pill-navy">Rescues ${escapeHtml(svc.legacyPath)}</span>
        </div>
      </div>
    </article>
  `).join('');
}

function renderRecords() {
  const rows = filterPublicRecords({ q: state.recQ, body: state.recBody, type: state.recType });
  const bodyEl = document.getElementById('recordsBody');
  const metaEl = document.getElementById('recordsCount');
  if (metaEl) metaEl.textContent = `${rows.length} public records matching filters`;
  if (!bodyEl) return;

  if (rows.length === 0) {
    bodyEl.innerHTML = `<tr><td colspan="5">No public records matched your filter. Try clearing the search box or switching body to "All Bodies".</td></tr>`;
    return;
  }

  bodyEl.innerHTML = rows.map((r) => `
    <tr>
      <td class="num"><code>${escapeHtml(r.date)}</code></td>
      <td><span class="pill pill-navy">${escapeHtml(r.body)}</span></td>
      <td><span class="pill pill-gold">${escapeHtml(r.type)}</span></td>
      <td><strong>${escapeHtml(r.title)}</strong><br><span class="muted">${escapeHtml(r.summary)}</span></td>
      <td><span class="pill pill-pine">${escapeHtml(r.format)}</span></td>
    </tr>
  `).join('');
}

function renderCmsGovernance() {
  const roleBtns = document.getElementById('cmsRoleBar');
  if (roleBtns) {
    roleBtns.innerHTML = CMS_ROLES.map((r) => `
      <button type="button" class="chip-btn ${r.id === state.cmsRole ? 'active' : ''}" data-role="${escapeHtml(r.id)}">${escapeHtml(r.role)}</button>
    `).join('');
    roleBtns.querySelectorAll('button[data-role]').forEach((b) => {
      b.addEventListener('click', () => {
        state.cmsRole = b.dataset.role;
        renderCmsGovernance();
      });
    });
  }

  const summary = getCmsRoleSummary(state.cmsRole);
  const roleBox = document.getElementById('cmsRoleDetail');
  if (roleBox) {
    roleBox.innerHTML = `
      <div class="alert-box alert-pine" style="margin-bottom:12px;">
        <strong>Active Role:</strong> ${escapeHtml(summary.role.role)} &middot;
        <span class="pill pill-navy">MFA Enforced</span> &middot;
        <span class="pill pill-gold">Scope: ${escapeHtml(summary.role.workflowScope)}</span><br>
        <span style="display:inline-block;margin-top:4px;">${escapeHtml(summary.role.permissions)}</span>
      </div>
    `;
  }

  const qBody = document.getElementById('cmsQueueBody');
  if (qBody) {
    qBody.innerHTML = summary.queue.map((item) => {
      const badgeCls = item.status.startsWith('Review') ? 'pill-crimson' : item.status.startsWith('Published') ? 'pill-pine' : 'pill-gold';
      return `
        <tr>
          <td><strong>${escapeHtml(item.pageTitle)}</strong><br><span class="muted">${escapeHtml(item.department)} &middot; ${escapeHtml(item.revision)}</span></td>
          <td><span class="pill ${badgeCls}">${escapeHtml(item.status)}</span></td>
          <td class="num"><code>${escapeHtml(item.expiresOn)}</code></td>
          <td>${escapeHtml(item.wcagCheck)}</td>
        </tr>
      `;
    }).join('');
  }
}

function renderRedirectAndTco() {
  const out = document.getElementById('redirectOutput');
  if (out) {
    const r = resolveArnoldRedirect(state.redirectPath);
    const cls = r.blocked ? 'alert-crimson' : r.matched ? 'alert-pine' : 'alert-gold';
    out.innerHTML = `
      <div class="alert-box ${cls}" style="margin:0;">
        <strong>HTTP ${r.status} &rarr; <code>${escapeHtml(r.target)}</code></strong><br>
        ${escapeHtml(r.reason)}
      </div>
    `;
  }

  const tcoOut = document.getElementById('tcoOutput');
  if (tcoOut) {
    const t = calculateArnoldThreeYearTco(state.tco);
    tcoOut.innerHTML = `
      <div class="kpi-strip">
        <div class="kpi-box"><span class="k">Total 3-Year Cost (Sec. 5.D)</span><span class="v">$${t.totalThreeYearCostUsd.toLocaleString('en-US')}</span></div>
        <div class="kpi-box"><span class="k">3-Yr Savings vs Gov SaaS</span><span class="v">$${t.threeYearSavingsVsSaasUsd.toLocaleString('en-US')}</span></div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Cost Category (RFP Sec. 5.D Format)</th><th class="num">Amount (USD)</th></tr></thead>
          <tbody>
            <tr><td>One-time implementation costs</td><td class="num">$${t.oneTimeImplementationUsd.toLocaleString('en-US')}.00</td></tr>
            <tr><td>Year 1 recurring costs (hosting, maintenance, WCAG monitoring, domain)</td><td class="num">$${t.year1RecurringUsd.toLocaleString('en-US')}.00</td></tr>
            <tr><td>Year 2 recurring costs (0% escalation lock)</td><td class="num">$${t.year2RecurringUsd.toLocaleString('en-US')}.00</td></tr>
            <tr><td>Year 3 recurring costs (0% escalation lock)</td><td class="num">$${t.year3RecurringUsd.toLocaleString('en-US')}.00</td></tr>
            <tr class="total-row"><td>Total three-year cost ($0 proprietary license lock-in)</td><td class="num">$${t.totalThreeYearCostUsd.toLocaleString('en-US')}.00</td></tr>
          </tbody>
        </table>
      </div>
    `;
  }

  const ld = document.getElementById('jsonLdCode');
  if (ld) ld.textContent = buildMunicipalJsonLd();
}

function renderAuditAndWcag() {
  const ab = document.getElementById('liveAuditBody');
  if (ab) {
    ab.innerHTML = LIVE_ARNOLD_AUDIT.map((row) => {
      const cls = row.severity === 'CRITICAL' ? 'pill-crimson' : row.severity === 'HIGH' ? 'pill-gold' : 'pill-pine';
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

  const wb = document.getElementById('wcagTableBody');
  if (wb) {
    wb.innerHTML = WCAG_CONTRAST_CHECKS.map((c) => `
      <tr>
        <td><strong>${escapeHtml(c.label)}</strong></td>
        <td><code>${escapeHtml(c.fg)}</code> on <code>${escapeHtml(c.bg)}</code></td>
        <td class="num"><strong>${c.ratio}:1</strong></td>
        <td><span class="pill pill-pine">${c.passAAA ? 'AAA PASS' : 'AA PASS'}</span></td>
      </tr>
    `).join('');
  }
}

function init() {
  document.querySelectorAll('.nav-tab').forEach((b) => {
    b.addEventListener('click', () => switchTab(b.dataset.tab));
  });
  const headerAuditBtn = document.getElementById('headerAuditBtn');
  if (headerAuditBtn) headerAuditBtn.addEventListener('click', () => switchTab('audit'));

  const dismissAlert = document.getElementById('dismissAlertBtn');
  const alertBanner = document.getElementById('emergencyBanner');
  if (dismissAlert && alertBanner) {
    dismissAlert.addEventListener('click', () => alertBanner.classList.add('hidden'));
  }

  const svcQ = document.getElementById('svcSearch');
  if (svcQ) svcQ.addEventListener('input', (e) => { state.q = e.target.value; renderServices(); });

  document.querySelectorAll('[data-cat]').forEach((b) => {
    b.addEventListener('click', () => {
      state.category = b.dataset.cat;
      document.querySelectorAll('[data-cat]').forEach((x) => x.classList.toggle('active', x.dataset.cat === state.category));
      renderServices();
    });
  });

  const recQ = document.getElementById('recSearch');
  if (recQ) recQ.addEventListener('input', (e) => { state.recQ = e.target.value; renderRecords(); });
  const recBody = document.getElementById('recBody');
  if (recBody) recBody.addEventListener('change', (e) => { state.recBody = e.target.value; renderRecords(); });
  const recType = document.getElementById('recType');
  if (recType) recType.addEventListener('change', (e) => { state.recType = e.target.value; renderRecords(); });

  const redInput = document.getElementById('redirectInput');
  if (redInput) redInput.addEventListener('input', (e) => { state.redirectPath = e.target.value; renderRedirectAndTco(); });
  document.querySelectorAll('[data-probe]').forEach((b) => {
    b.addEventListener('click', () => {
      state.redirectPath = b.dataset.probe;
      if (redInput) redInput.value = b.dataset.probe;
      renderRedirectAndTco();
    });
  });

  const tcoOneTime = document.getElementById('tcoOneTime');
  const tcoMaint = document.getElementById('tcoMaint');
  const tcoSaas = document.getElementById('tcoSaas');
  const syncTco = () => {
    if (tcoOneTime) state.tco.oneTimeImplementationUsd = tcoOneTime.value;
    if (tcoMaint) state.tco.annualMaintenanceUsd = tcoMaint.value;
    if (tcoSaas) state.tco.proprietaryGovSaasThreeYearUsd = tcoSaas.value;
    renderRedirectAndTco();
  };
  [tcoOneTime, tcoMaint, tcoSaas].forEach((el) => { if (el) el.addEventListener('input', syncTco); });

  renderServices();
  renderRecords();
  renderCmsGovernance();
  renderRedirectAndTco();
  renderAuditAndWcag();
}

init();
