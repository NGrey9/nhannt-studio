import {
  EMPIRICAL_AUDIT_FAYETTEVILLE,
  LEGACY_BRAND_AUDIT,
  REDIRECT_MAP,
  computeWcagContrast,
  filterServices,
  filterRecords,
  exportRecordsCsv,
  validateServiceSubmission,
  evaluateCmsDraft,
  resolveFayettevilleRedirect,
  calculateFayettevilleTco
} from './engine.mjs';

const state = {
  activeTab: 'services',
  audience: 'all',
  serviceQuery: '',
  recordCategory: 'all',
  recordQuery: ''
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatUsd(n) {
  return `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function announce(msg) {
  const el = document.getElementById('liveAnnouncer');
  if (el) el.textContent = msg;
}

/* ---------- Tabs ---------- */
function initTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const panels = [...document.querySelectorAll('[role="tabpanel"]')];

  function activateTab(tabId, focusTab = false) {
    state.activeTab = tabId;
    tabs.forEach((btn) => {
      const selected = btn.dataset.tab === tabId;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
      if (selected && focusTab) btn.focus();
    });
    panels.forEach((p) => {
      p.hidden = p.id !== `panel-${tabId}`;
    });
    announce(`Switched to ${tabId} view.`);
  }

  tabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        activateTab(tabs[(idx + 1) % tabs.length].dataset.tab, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activateTab(tabs[(idx - 1 + tabs.length) % tabs.length].dataset.tab, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        activateTab(tabs[0].dataset.tab, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        activateTab(tabs[tabs.length - 1].dataset.tab, true);
      }
    });
  });

  // Expose helper for internal anchor jumps
  document.addEventListener('click', (e) => {
    const jump = e.target.closest('[data-jump-tab]');
    if (jump) {
      e.preventDefault();
      activateTab(jump.dataset.jumpTab, false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

/* ---------- Tab 1: Services & Barrier Form ---------- */
function renderServices() {
  const items = filterServices({ audience: state.audience, query: state.serviceQuery });
  const container = document.getElementById('servicesGrid');
  const countEl = document.getElementById('servicesCount');
  if (countEl) countEl.textContent = `Showing ${items.length} of 8 core municipal pathways (all <= 2 clicks)`;
  if (!container) return;

  if (!items.length) {
    container.innerHTML = `<div class="card"><p>No pathways matched "<strong>${esc(state.serviceQuery)}</strong>". Try clearing the filter or searching "Xpress-pay", "Bridge Day", or "Council".</p></div>`;
    return;
  }

  container.innerHTML = items.map((s) => {
    const tagClass = s.external ? 'tag-ochre' : 'tag-pass';
    const actionHtml = s.external
      ? `<a class="service-link" href="${esc(s.destination)}" target="_blank" rel="noopener noreferrer">Open External Portal <span aria-hidden="true">↗</span></a>`
      : `<a class="service-link" href="${esc(s.destination)}" data-jump-tab="${esc(s.destination.replace('#', ''))}">Open Module <span aria-hidden="true">→</span></a>`;
    return `
      <article class="card">
        <div class="service-meta">
          <span class="tag ${tagClass}">${esc(s.thirdPartyLabel)}</span>
          <span class="clicks-pill">${esc(s.clicks)}-CLICK PATH</span>
        </div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.summary)}</p>
        <p style="font-size:12.5px;font-weight:700;margin-bottom:8px;">Dept: ${esc(s.department)}</p>
        ${actionHtml}
      </article>
    `;
  }).join('');
}

function initServicesControls() {
  const chips = [...document.querySelectorAll('[data-audience]')];
  chips.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.audience = btn.dataset.audience;
      chips.forEach((b) => b.setAttribute('aria-pressed', b.dataset.audience === state.audience ? 'true' : 'false'));
      renderServices();
    });
  });

  const searchInput = document.getElementById('serviceSearch');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.serviceQuery = searchInput.value;
      renderServices();
    });
  }

  const form = document.getElementById('accessibleRequestForm');
  const statusBox = document.getElementById('formResult');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const payload = {
        name: form.reqName.value,
        email: form.reqEmail.value,
        type: form.reqType.value,
        pageUrl: form.reqPage.value,
        details: form.reqDetails.value
      };
      const res = validateServiceSubmission(payload);
      ['name', 'email', 'pageUrl', 'details'].forEach((k) => {
        const errEl = document.getElementById(`err-${k}`);
        const inp = document.getElementById(`req-${k}`);
        if (errEl) errEl.textContent = res.errors[k] || '';
        if (inp) inp.setAttribute('aria-invalid', res.errors[k] ? 'true' : 'false');
      });

      if (!res.valid) {
        statusBox.className = 'alert-box alert-err';
        statusBox.hidden = false;
        statusBox.innerHTML = `<strong>Please correct ${Object.keys(res.errors).length} field(s) above.</strong> Every validation message is programmatically linked to its input for screen-reader users.`;
        announce('Form contains validation errors. Please review highlighted fields.');
        return;
      }

      statusBox.className = 'alert-box alert-ok';
      statusBox.hidden = false;
      statusBox.innerHTML = `<strong>Receipt ${esc(res.receiptId)} Logged</strong> — Routed to: ${esc(res.routedTo)}.<br>${esc(res.summary)}`;
      announce(`Request logged with receipt ${res.receiptId}.`);
    });
  }
}

/* ---------- Tab 2: Meetings, Document Library & Events ---------- */
function renderRecords() {
  const rows = filterRecords({ category: state.recordCategory, query: state.recordQuery });
  const tbody = document.getElementById('recordsTableBody');
  const countEl = document.getElementById('recordsCount');
  if (countEl) countEl.textContent = `Showing ${rows.length} of 8 public records & calendar entries`;
  if (!tbody) return;

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="6">No records matched your query. Try "Council", "Bridge Day", or "B&amp;O".</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map((r) => {
    const badgeClass = /Queued/i.test(r.status) ? 'tag-warn' : 'tag-pass';
    return `
      <tr>
        <td style="font-family:var(--font-mono);white-space:nowrap;">${esc(r.date)}</td>
        <td><strong>${esc(r.title)}</strong></td>
        <td>${esc(r.category)}</td>
        <td>${esc(r.department)}</td>
        <td>${esc(r.format)}</td>
        <td><span class="tag ${badgeClass}" style="margin:0;">${esc(r.status)}</span></td>
      </tr>
    `;
  }).join('');
}

function initRecordsControls() {
  const catSel = document.getElementById('recordCategory');
  const qInp = document.getElementById('recordSearch');
  const csvBtn = document.getElementById('exportCsvBtn');
  const csvOut = document.getElementById('csvPreview');

  if (catSel) {
    catSel.addEventListener('change', () => {
      state.recordCategory = catSel.value;
      renderRecords();
    });
  }
  if (qInp) {
    qInp.addEventListener('input', () => {
      state.recordQuery = qInp.value;
      renderRecords();
    });
  }
  if (csvBtn && csvOut) {
    csvBtn.addEventListener('click', () => {
      const rows = filterRecords({ category: state.recordCategory, query: state.recordQuery });
      const csv = exportRecordsCsv(rows);
      csvOut.hidden = false;
      csvOut.textContent = csv;
      announce(`Generated OWASP-safe CSV export for ${rows.length} records.`);
    });
  }
}

/* ---------- Tab 3: Brand Contrast Calibration Lab ---------- */
function renderContrastTable() {
  const tbody = document.getElementById('contrastAuditBody');
  if (!tbody) return;
  tbody.innerHTML = LEGACY_BRAND_AUDIT.map((item) => {
    const oldRes = computeWcagContrast(item.hex, item.bg);
    const newRes = computeWcagContrast(item.replacementHex, item.replacementBg);
    return `
      <tr>
        <td>
          <div class="swatch-pair">
            <span class="swatch" style="background:${esc(item.hex)};"></span>
            <code>${esc(item.hex)}</code> (${item.uses} uses)
          </div>
          <div style="font-size:12px;color:var(--slate-ink);margin-top:2px;">${esc(item.token)}</div>
        </td>
        <td>
          <span class="tag tag-warn" style="margin:0;">${esc(oldRes.ratioText)} &middot; ${esc(oldRes.grade)}</span>
        </td>
        <td>
          <div class="swatch-pair">
            <span class="swatch" style="background:${esc(item.replacementHex)};"></span>
            <code>${esc(item.replacementHex)}</code>
          </div>
          <div style="font-size:12px;color:var(--slate-ink);margin-top:2px;">${esc(item.replacementName)}</div>
        </td>
        <td>
          <span class="tag tag-pass" style="margin:0;">${esc(newRes.ratioText)} &middot; ${esc(newRes.grade)}</span>
        </td>
        <td>${esc(item.role)}</td>
      </tr>
    `;
  }).join('');

  const tpBody = document.getElementById('thirdPartyMatrixBody');
  if (tpBody) {
    tpBody.innerHTML = EMPIRICAL_AUDIT_FAYETTEVILLE.thirdPartyIntegrations.map((tp) => `
      <tr>
        <td><strong>${esc(tp.name)}</strong></td>
        <td>${esc(tp.control)}</td>
        <td>${esc(tp.flagStrategy)}</td>
      </tr>
    `).join('');
  }
}

function initContrastLab() {
  const fgInp = document.getElementById('fgHexInput');
  const bgInp = document.getElementById('bgHexInput');
  const out = document.getElementById('contrastLabResult');
  const preview = document.getElementById('contrastPreviewBox');

  function updateContrast() {
    const res = computeWcagContrast(fgInp.value, bgInp.value);
    if (!res.valid) {
      out.className = 'alert-box alert-err';
      out.textContent = res.error;
      return;
    }
    out.className = res.passAANormal ? 'alert-box alert-ok' : 'alert-box alert-err';
    out.innerHTML = `<strong>${esc(res.ratioText)} (${esc(res.grade)})</strong> — AA Normal (4.5:1): <strong>${res.passAANormal ? 'PASS' : 'FAIL'}</strong> &middot; AA Large (3.0:1): <strong>${res.passAALarge ? 'PASS' : 'FAIL'}</strong> &middot; AAA (7.0:1): <strong>${res.passAAA ? 'PASS' : 'FAIL'}</strong>`;
    preview.style.color = res.fg;
    preview.style.backgroundColor = res.bg;
    preview.textContent = `Town of Fayetteville — WCAG 2.1 Preview (${res.fg} on ${res.bg} = ${res.ratioText})`;
  }

  if (fgInp && bgInp) {
    fgInp.addEventListener('input', updateContrast);
    bgInp.addEventListener('input', updateContrast);
    updateContrast();
  }
}

/* ---------- Tab 4: CMS Guardrails & 301/Leak Rescue ---------- */
function initCmsAndRedirects() {
  const cmsForm = document.getElementById('cmsGuardForm');
  const cmsOut = document.getElementById('cmsGuardResult');

  function runCmsCheck() {
    const res = evaluateCmsDraft({
      title: document.getElementById('cmsTitle').value,
      headingOrder: document.getElementById('cmsHeadings').value,
      altText: document.getElementById('cmsAlt').value,
      linkText: document.getElementById('cmsLinkText').value,
      bodyUrl: document.getElementById('cmsUrl').value
    });
    cmsOut.className = res.canPublish ? 'alert-box alert-ok' : 'alert-box alert-err';
    const itemsHtml = res.issues.length
      ? `<ul style="margin:8px 0 0;padding-left:18px;">${res.issues.map((i) => `<li><strong>[${esc(i.severity)}] ${esc(i.rule)}:</strong> ${esc(i.message)}</li>`).join('')}</ul>`
      : '<p style="margin:6px 0 0;">Zero WCAG or canonical-URL defects detected. Safe to publish directly to WordPress 6.7+ production.</p>';
    cmsOut.innerHTML = `<strong>Status: ${esc(res.status)}</strong> (${res.blockingCount} blocking, ${res.warningCount} warnings)${itemsHtml}`;
  }

  if (cmsForm) {
    cmsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runCmsCheck();
    });
    runCmsCheck();
  }

  const redirInp = document.getElementById('redirectInput');
  const redirBtn = document.getElementById('redirectTestBtn');
  const redirOut = document.getElementById('redirectResult');
  const presets = [...document.querySelectorAll('[data-redir-preset]')];

  function testRedir(val) {
    const res = resolveFayettevilleRedirect(val);
    redirOut.className = res.ok ? 'alert-box alert-ok' : 'alert-box alert-err';
    if (res.ok) {
      redirOut.innerHTML = `<strong>HTTP ${res.code} &rarr; <code>${esc(res.target)}</code></strong><br>${esc(res.reason)}`;
    } else {
      redirOut.innerHTML = `<strong>HTTP ${res.code} BLOCKED (${esc(res.reason)})</strong><br>Malicious protocol, traversal, or double-encoding payload safely rejected.`;
    }
  }

  if (redirBtn && redirInp) {
    redirBtn.addEventListener('click', () => testRedir(redirInp.value));
    presets.forEach((p) => {
      p.addEventListener('click', () => {
        redirInp.value = p.dataset.redirPreset;
        testRedir(redirInp.value);
      });
    });
    testRedir(redirInp.value);
  }

  const mapList = document.getElementById('redirectMapCount');
  if (mapList) {
    mapList.textContent = `${Object.keys(REDIRECT_MAP).length} verified 301 rescue routes preloaded`;
  }
}

/* ---------- Tab 5: Live Audit & 3-Year TCO ---------- */
function initTco() {
  const els = {
    pdf: document.getElementById('optPdf'),
    map: document.getElementById('optMap'),
    lang: document.getElementById('optLang'),
    sup: document.getElementById('optSupport'),
    host: document.getElementById('optHostCost'),
    outBase: document.getElementById('tcoOneTime'),
    outRec: document.getElementById('tcoAnnual'),
    out3yr: document.getElementById('tcoThreeYr'),
    outSave: document.getElementById('tcoSavings')
  };

  function updateTco() {
    const res = calculateFayettevilleTco({
      includePdfRemediation: els.pdf.checked,
      includeBridgeDayMap: els.map.checked,
      includeSpanishToggle: els.lang.checked,
      includeAnnualSupport: els.sup.checked,
      directAnnualHostUsd: Number(els.host.value)
    });
    els.outBase.textContent = formatUsd(res.oneTimeTotal);
    els.outRec.textContent = `${formatUsd(res.recurringPerYear)}/yr`;
    els.out3yr.textContent = formatUsd(res.threeYearTotal);
    els.outSave.textContent = formatUsd(res.savingsVsSaas);
  }

  [els.pdf, els.map, els.lang, els.sup, els.host].forEach((el) => {
    if (el) el.addEventListener('change', updateTco);
    if (el && el.type === 'number') el.addEventListener('input', updateTco);
  });
  updateTco();
}

/* ---------- Boot ---------- */
initTabs();
renderServices();
initServicesControls();
renderRecords();
initRecordsControls();
renderContrastTable();
initContrastLab();
initCmsAndRedirects();
initTco();
