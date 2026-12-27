import {
  ACTION_MONITOR_LOGS,
  CONFERENCE_OPTIONS,
  LIVE_SRP_AUDIT,
  RBAC_ROLES,
  WCAG_CONTRAST_CHECKS,
  buildSrpJsonLd,
  calculateConferenceOrder,
  escapeHtml,
  exportBookingsCsv,
  resolveSrpRoute,
  searchDmsDocuments,
  searchUkRpcRegister
} from './engine.mjs';

const state = {
  tab: 'dms',
  role: 'member',
  dmsQ: '',
  dmsYear: 'all',
  dmsPage: 1,
  customKeywords: {},
  rpcQ: '',
  rpcLevel: 'all',
  selectedEventOpts: ['full-delegate', 'gala-dinner'],
  delegateName: 'Dr Eleanor Vance',
  delegateOrg: 'Devon NHS Trust',
  feedbackSubmitted: false,
  bookings: [
    { invoiceRef: 'SRP-2027-INV-1425', delegateName: 'Dr Eleanor Vance', organisation: 'Devon NHS Trust', optionsCount: 2, grossGbp: 510, feedbackSubmitted: true },
    { invoiceRef: 'SRP-2027-INV-1665', delegateName: 'Gareth Pritchard', organisation: 'Sellafield Radiological Services', optionsCount: 3, grossGbp: 798, feedbackSubmitted: false }
  ],
  cpdPoints: 42,
  draftEmail: '',
  draftLevel: 'CRadP',
  draftSavedToken: '',
  routeProbe: '/documents'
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

function renderDms() {
  const roleBar = document.getElementById('rbacRoleBar');
  if (roleBar) {
    roleBar.innerHTML = RBAC_ROLES.map((r) => `
      <button type="button" class="chip-btn ${r.id === state.role ? 'active' : ''}" data-role="${escapeHtml(r.id)}">${escapeHtml(r.label)}</button>
    `).join('');
    roleBar.querySelectorAll('button[data-role]').forEach((b) => {
      b.addEventListener('click', () => {
        state.role = b.dataset.role;
        state.dmsPage = 1;
        renderDms();
      });
    });
  }

  const activeRole = RBAC_ROLES.find((r) => r.id === state.role) || RBAC_ROLES[0];
  const loginBtn = document.getElementById('headerLoginBtn');
  if (loginBtn) loginBtn.textContent = `Role: ${activeRole.label}`;

  const res = searchDmsDocuments({
    role: state.role,
    q: state.dmsQ,
    year: state.dmsYear,
    page: state.dmsPage,
    pageSize: 4
  }, state.customKeywords);

  const banner = document.getElementById('dmsRoleBanner');
  if (banner) {
    banner.innerHTML = `
      <div class="alert-box alert-teal" style="margin-bottom:10px;">
        <strong>Active RBAC Scope (${escapeHtml(activeRole.label)}):</strong> ${escapeHtml(activeRole.desc)}<br>
        <span class="muted">Showing <strong>${res.totalMatched}</strong> matching documents (${res.totalAccessible} accessible · <strong>${res.totalRestricted}</strong> reserved/hidden by server RBAC &amp; blocked from AI crawlers).</span>
      </div>
    `;
  }

  const tbody = document.getElementById('dmsTableBody');
  if (tbody) {
    if (res.items.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4">No documents matched your search within your current RBAC scope.</td></tr>`;
    } else {
      tbody.innerHTML = res.items.map((doc) => {
        const extra = state.customKeywords[doc.id] || [];
        const allKw = [...doc.keywords, ...extra];
        const aiCls = doc.minRole === 'public' ? 'pill-teal' : 'pill-charcoal';
        return `
          <tr>
            <td><strong><code>${escapeHtml(doc.filename)}</code></strong><br><span class="muted">${escapeHtml(doc.collection)} · ${doc.year} · ${doc.sizeKb} KB · Exact filename retained</span></td>
            <td><span class="pill ${doc.minRole === 'public' ? 'pill-teal' : 'pill-gold'}">${escapeHtml(doc.scopeLabel)}</span><br><span class="pill ${aiCls}" style="margin-top:4px;">${escapeHtml(doc.aiCrawlerPolicy)}</span></td>
            <td>${allKw.map((k) => `<code style="margin-right:3px;">${escapeHtml(k)}</code>`).join(' ')}</td>
            <td class="num">${state.role === 'admin' ? `<button type="button" class="btn-outline" data-tag-doc="${escapeHtml(doc.id)}">+ Tag "ukrpc"</button>` : '<span class="muted">Read / Download</span>'}</td>
          </tr>
        `;
      }).join('');
      tbody.querySelectorAll('button[data-tag-doc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const did = btn.dataset.tagDoc;
          const prev = state.customKeywords[did] || [];
          if (!prev.includes('ukrpc')) state.customKeywords[did] = [...prev, 'ukrpc'];
          renderDms();
        });
      });
    }
  }

  const pager = document.getElementById('dmsPager');
  if (pager) {
    pager.innerHTML = `
      <span class="muted">Page ${res.page} of ${res.totalPages} (Paginated RBAC Search)</span>
      <div style="display:flex;gap:6px;">
        <button type="button" class="btn-outline" id="prevDmsBtn" ${res.page <= 1 ? 'disabled' : ''}>&larr; Prev</button>
        <button type="button" class="btn-outline" id="nextDmsBtn" ${res.page >= res.totalPages ? 'disabled' : ''}>Next &rarr;</button>
      </div>
    `;
    const pBtn = document.getElementById('prevDmsBtn');
    const nBtn = document.getElementById('nextDmsBtn');
    if (pBtn) pBtn.addEventListener('click', () => { state.dmsPage = Math.max(1, state.dmsPage - 1); renderDms(); });
    if (nBtn) nBtn.addEventListener('click', () => { state.dmsPage = Math.min(res.totalPages, state.dmsPage + 1); renderDms(); });
  }

  const logList = document.getElementById('actionLogList');
  if (logList) {
    logList.innerHTML = ACTION_MONITOR_LOGS.map((l) => `
      <div class="audit-log-item">
        <div class="audit-log-head">
          <strong>${escapeHtml(l.actor)}</strong>
          <code>${escapeHtml(l.timestamp)}</code>
        </div>
        <div>${escapeHtml(l.action)}</div>
      </div>
    `).join('');
  }
}

function renderUkRpc() {
  const rows = searchUkRpcRegister({ q: state.rpcQ, level: state.rpcLevel });
  const countEl = document.getElementById('rpcCount');
  if (countEl) countEl.textContent = `${rows.length} registered professionals found`;
  const tbody = document.getElementById('rpcTableBody');
  if (!tbody) return;
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5">No UK RPC registrants matched your filter.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map((p) => `
    <tr>
      <td><code>${escapeHtml(p.regNo)}</code></td>
      <td><strong>${escapeHtml(p.name)}</strong></td>
      <td><span class="pill pill-blue">${escapeHtml(p.level)}</span></td>
      <td>${escapeHtml(p.sector)} &middot; ${escapeHtml(p.region)}</td>
      <td><span class="pill pill-teal">${escapeHtml(p.status)}</span></td>
    </tr>
  `).join('');
}

function renderConference() {
  const optsEl = document.getElementById('confOptions');
  if (optsEl) {
    optsEl.innerHTML = CONFERENCE_OPTIONS.map((o) => `
      <div class="check-row">
        <label>
          <input type="checkbox" data-conf-opt="${escapeHtml(o.id)}" ${state.selectedEventOpts.includes(o.id) ? 'checked' : ''}>
          <span>${escapeHtml(o.label)}</span>
        </label>
        <strong>£${o.netGbp}.00</strong>
      </div>
    `).join('');
    optsEl.querySelectorAll('input[data-conf-opt]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const oid = chk.dataset.confOpt;
        if (chk.checked && !state.selectedEventOpts.includes(oid)) state.selectedEventOpts.push(oid);
        if (!chk.checked) state.selectedEventOpts = state.selectedEventOpts.filter((x) => x !== oid);
        renderConference();
      });
    });
  }

  const order = calculateConferenceOrder(state.selectedEventOpts, 20);
  const sumEl = document.getElementById('confSummary');
  if (sumEl) {
    sumEl.innerHTML = `
      <div class="kpi-strip">
        <div class="kpi-box"><span class="k">Stripe Checkout Total (inc. 20% UK VAT)</span><span class="v">£${order.grossGbp.toFixed(2)}</span></div>
        <div class="kpi-box"><span class="k">Auto VAT Receipt Ref</span><span class="v">${escapeHtml(order.invoiceRef)}</span></div>
      </div>
      <div class="alert-box alert-gold" style="margin-bottom:10px;">
        <strong>Automatic UK VAT Invoice Breakdown:</strong> Net £${order.netGbp.toFixed(2)} + UK VAT (${order.vatRatePct}%) £${order.vatGbp.toFixed(2)} = <strong>£${order.grossGbp.toFixed(2)}</strong> &middot; Instant PDF receipt via Stripe webhook.
      </div>
    `;
  }

  const csvEl = document.getElementById('csvPreview');
  if (csvEl) csvEl.textContent = exportBookingsCsv(state.bookings);

  const certEl = document.getElementById('certStatus');
  if (certEl) {
    certEl.innerHTML = state.feedbackSubmitted
      ? `<div class="alert-box alert-teal" style="margin:0;"><strong>Attendance Certificate Auto-Generated &amp; Emailed:</strong> Issued to <strong>${escapeHtml(state.delegateName)}</strong> (${escapeHtml(state.delegateOrg)}) for SRP Annual Conference May 2027 (18 CPD Credits Verified).</div>`
      : `<div class="alert-box alert-gold" style="margin:0;"><strong>Awaiting Delegate Feedback:</strong> Submit post-conference evaluation to trigger automated PDF Attendance Certificate email (Sec. 6).</div>`;
  }
}

function renderMemberPortal() {
  const cpdEl = document.getElementById('cpdStatusBox');
  if (cpdEl) {
    const pct = Math.min(100, Math.round((state.cpdPoints / 35) * 100));
    cpdEl.innerHTML = `
      <div class="kpi-strip">
        <div class="kpi-box"><span class="k">Logged Annual CPD Points</span><span class="v">${state.cpdPoints} / 35 pts (${pct}%)</span></div>
        <div class="kpi-box"><span class="k">Annual Declaration Status</span><span class="v">${state.cpdPoints >= 35 ? 'Compliant ✓' : 'In Progress'}</span></div>
      </div>
    `;
  }
  const draftEl = document.getElementById('draftStatusBox');
  if (draftEl) {
    draftEl.innerHTML = state.draftSavedToken
      ? `<div class="alert-box alert-teal" style="margin:0;"><strong>Non-Member Draft Saved (UK GDPR 30-Day TTL):</strong> Resume token <code>${escapeHtml(state.draftSavedToken)}</code> emailed to <strong>${escapeHtml(state.draftEmail || 'applicant@example.org.uk')}</strong> — links Membership + ${escapeHtml(state.draftLevel)} Registration seamlessly without requiring a member login first (Sec. 6).</div>`
      : `<div class="alert-box alert-gold" style="margin:0;">Enter applicant email and click <strong>Save Draft for Later</strong> to verify non-member partial-application persistence (Sec. 6).</div>`;
  }
}

function renderAuditAndRoute() {
  const ab = document.getElementById('liveAuditBody');
  if (ab) {
    ab.innerHTML = LIVE_SRP_AUDIT.map((row) => {
      const cls = row.severity === 'CRITICAL' ? 'pill-crimson' : 'pill-gold';
      return `
        <tr>
          <td><strong>${escapeHtml(row.area)}</strong></td>
          <td>${escapeHtml(row.finding)}</td>
          <td><span class="pill ${cls}">${escapeHtml(row.severity)}</span></td>
          <td><code>${escapeHtml(row.ittRef)}</code></td>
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
        <td><span class="pill pill-teal">${c.passAAA ? 'AAA PASS' : 'AA PASS'}</span></td>
      </tr>
    `).join('');
  }

  const rOut = document.getElementById('routeOutput');
  if (rOut) {
    const r = resolveSrpRoute(state.routeProbe);
    const cls = r.blocked ? 'alert-crimson' : r.matched ? 'alert-teal' : 'alert-gold';
    rOut.innerHTML = `<div class="alert-box ${cls}" style="margin:0;"><strong>HTTP ${r.status} &rarr; <code>${escapeHtml(r.target)}</code></strong><br>${escapeHtml(r.reason)}</div>`;
  }

  const ld = document.getElementById('jsonLdCode');
  if (ld) ld.textContent = buildSrpJsonLd();
}

function init() {
  document.querySelectorAll('.nav-tab').forEach((b) => {
    b.addEventListener('click', () => switchTab(b.dataset.tab));
  });
  const loginBtn = document.getElementById('headerLoginBtn');
  if (loginBtn) loginBtn.addEventListener('click', () => switchTab('member'));

  const dmsQ = document.getElementById('dmsSearch');
  if (dmsQ) dmsQ.addEventListener('input', (e) => { state.dmsQ = e.target.value; state.dmsPage = 1; renderDms(); });
  const dmsYear = document.getElementById('dmsYear');
  if (dmsYear) dmsYear.addEventListener('change', (e) => { state.dmsYear = e.target.value; state.dmsPage = 1; renderDms(); });

  const rpcQ = document.getElementById('rpcSearch');
  if (rpcQ) rpcQ.addEventListener('input', (e) => { state.rpcQ = e.target.value; renderUkRpc(); });
  const rpcLvl = document.getElementById('rpcLevel');
  if (rpcLvl) rpcLvl.addEventListener('change', (e) => { state.rpcLevel = e.target.value; renderUkRpc(); });

  const fbBtn = document.getElementById('submitFeedbackBtn');
  if (fbBtn) fbBtn.addEventListener('click', () => { state.feedbackSubmitted = !state.feedbackSubmitted; renderConference(); });

  const cpdBtn = document.getElementById('addCpdBtn');
  if (cpdBtn) cpdBtn.addEventListener('click', () => { state.cpdPoints += 5; renderMemberPortal(); });

  const draftEmail = document.getElementById('draftEmail');
  if (draftEmail) draftEmail.addEventListener('input', (e) => { state.draftEmail = e.target.value; });
  const draftLevel = document.getElementById('draftLevel');
  if (draftLevel) draftLevel.addEventListener('change', (e) => { state.draftLevel = e.target.value; });
  const saveDraftBtn = document.getElementById('saveDraftBtn');
  if (saveDraftBtn) saveDraftBtn.addEventListener('click', () => {
    state.draftSavedToken = `SRP-DRAFT-${state.draftLevel}-7F9A2C`;
    renderMemberPortal();
  });

  const routeIn = document.getElementById('routeProbeInput');
  if (routeIn) routeIn.addEventListener('input', (e) => { state.routeProbe = e.target.value; renderAuditAndRoute(); });
  document.querySelectorAll('[data-rprobe]').forEach((b) => {
    b.addEventListener('click', () => {
      state.routeProbe = b.dataset.rprobe;
      if (routeIn) routeIn.value = b.dataset.rprobe;
      renderAuditAndRoute();
    });
  });

  renderDms();
  renderUkRpc();
  renderConference();
  renderMemberPortal();
  renderAuditAndRoute();
}

init();
