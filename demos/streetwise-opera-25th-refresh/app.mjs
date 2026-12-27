import {
  CORE_VALUES_AND_PRINCIPLES,
  BRAND_CONTRAST_AUDIT,
  AUDIENCE_JOURNEYS,
  JETENGINE_CONSOLIDATION,
  computeWcagContrast,
  calculateEnthuseGift,
  filterArchive,
  exportArchiveCsv,
  resolveStreetwiseRedirect,
  calculateStreetwiseBudget
} from './engine.mjs';

const state = {
  activeTab: 'giving',
  giftAmount: 25,
  giftFreq: 'monthly',
  giftAid: true,
  archiveTrack: 'all',
  archiveCity: 'all',
  archiveQuery: ''
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtGbp(n) {
  return `£${Number(n).toLocaleString('en-GB', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

function announce(msg) {
  const el = document.getElementById('liveAnnouncer');
  if (el) el.textContent = msg;
}

/* ---------- Tabs ---------- */
function initTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const panels = [...document.querySelectorAll('[role="tabpanel"]')];

  function activate(id, focus = false) {
    state.activeTab = id;
    tabs.forEach((t) => {
      const sel = t.dataset.tab === id;
      t.setAttribute('aria-selected', sel ? 'true' : 'false');
      t.tabIndex = sel ? 0 : -1;
      if (sel && focus) t.focus();
    });
    panels.forEach((p) => { p.hidden = p.id !== `panel-${id}`; });
    announce(`Switched to ${id} tab.`);
  }

  tabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => activate(btn.dataset.tab));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); activate(tabs[(idx + 1) % tabs.length].dataset.tab, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); activate(tabs[(idx - 1 + tabs.length) % tabs.length].dataset.tab, true); }
    });
  });

  document.addEventListener('click', (e) => {
    const jump = e.target.closest('[data-jump-tab]');
    if (jump) {
      e.preventDefault();
      activate(jump.dataset.jumpTab, false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

/* ---------- Tab 1: Audiences & Enthuse Giving Hub ---------- */
function renderAudiences() {
  const grid = document.getElementById('audienceGrid');
  if (!grid) return;
  grid.innerHTML = AUDIENCE_JOURNEYS.map((a) => {
    const isAnchor = a.target.startsWith('#');
    const linkHtml = isAnchor
      ? `<a class="btn btn-primary" href="${esc(a.target)}">${esc(a.ctaLabel)} &darr;</a>`
      : `<a class="btn btn-secondary" href="#panel-${esc(a.target)}" data-jump-tab="${esc(a.target)}">${esc(a.ctaLabel)} &rarr;</a>`;
    return `
      <article class="card">
        <span class="tag tag-crimson">${esc(a.tag)}</span>
        <h3>${esc(a.label)}</h3>
        <p style="font-weight:700;color:var(--velvet-ink);margin-bottom:6px;">${esc(a.headline)}</p>
        <p>${esc(a.summary)}</p>
        ${linkHtml}
      </article>
    `;
  }).join('');
}

function initEnthuseCalculator() {
  const freqBtns = [...document.querySelectorAll('[data-gift-freq]')];
  const amtBtns = [...document.querySelectorAll('[data-gift-amt]')];
  const aidCheck = document.getElementById('giftAidCheck');
  const outSummary = document.getElementById('giftSummaryBox');
  const outCta = document.getElementById('enthuseCheckoutLink');

  function update() {
    const res = calculateEnthuseGift({
      amountGbp: state.giftAmount,
      frequency: state.giftFreq,
      ukGiftAid: state.giftAid
    });
    outSummary.innerHTML = `
      <div><strong>${fmtGbp(res.totalPerGift)}</strong> ${res.frequency === 'monthly' ? 'per month' : 'single gift'} ${res.ukGiftAid ? `(includes +${fmtGbp(res.giftAidBonus)} UK Gift Aid at no cost to you)` : '(without Gift Aid)'}</div>
      <div style="font-size:13px;color:#F5D9E8;margin-top:4px;">Annual impact: <strong>${fmtGbp(res.annualImpact)}</strong> &mdash; ${esc(res.impactStatement)}</div>
    `;
    outCta.href = res.enthuseUrl;
    outCta.textContent = res.frequency === 'monthly'
      ? `Continue to Enthuse Changemakers (${fmtGbp(res.amountGbp)}/mo) ↗`
      : `Continue to Enthuse Single Donation (${fmtGbp(res.amountGbp)}) ↗`;
  }

  freqBtns.forEach((b) => {
    b.addEventListener('click', () => {
      state.giftFreq = b.dataset.giftFreq;
      freqBtns.forEach((x) => x.setAttribute('aria-pressed', x.dataset.giftFreq === state.giftFreq ? 'true' : 'false'));
      update();
    });
  });
  amtBtns.forEach((b) => {
    b.addEventListener('click', () => {
      state.giftAmount = Number(b.dataset.giftAmt);
      amtBtns.forEach((x) => x.setAttribute('aria-pressed', Number(x.dataset.giftAmt) === state.giftAmount ? 'true' : 'false'));
      update();
    });
  });
  if (aidCheck) {
    aidCheck.addEventListener('change', () => { state.giftAid = aidCheck.checked; update(); });
  }
  update();
}

/* ---------- Tab 2: 25-Year Archive & Programmes ---------- */
function renderArchive() {
  const rows = filterArchive({ track: state.archiveTrack, city: state.archiveCity, query: state.archiveQuery });
  const tbody = document.getElementById('archiveBody');
  const count = document.getElementById('archiveCount');
  if (count) count.textContent = `Showing ${rows.length} of 8 25th-Anniversary Archive & Programme records`;
  if (!tbody) return;
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="6">No records matched. Try "Streetsong", "Opera Pioneers", or "Manchester".</td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map((r) => `
    <tr>
      <td style="font-family:var(--font-mono);white-space:nowrap;">${esc(r.year)}</td>
      <td><strong>${esc(r.title)}</strong><div style="font-size:12.5px;color:var(--stage-slate);margin-top:2px;">${esc(r.summary)}</div></td>
      <td>${esc(r.track)}</td>
      <td>${esc(r.city)}</td>
      <td><code>${esc(r.cptTarget)}</code></td>
      <td><span class="tag tag-sage" style="margin:0;">${esc(r.status)}</span></td>
    </tr>
  `).join('');
}

function initArchiveControls() {
  const tr = document.getElementById('archiveTrack');
  const ci = document.getElementById('archiveCity');
  const q = document.getElementById('archiveSearch');
  const btn = document.getElementById('archiveCsvBtn');
  const pre = document.getElementById('archiveCsvPre');

  tr?.addEventListener('change', () => { state.archiveTrack = tr.value; renderArchive(); });
  ci?.addEventListener('change', () => { state.archiveCity = ci.value; renderArchive(); });
  q?.addEventListener('input', () => { state.archiveQuery = q.value; renderArchive(); });
  btn?.addEventListener('click', () => {
    const rows = filterArchive({ track: state.archiveTrack, city: state.archiveCity, query: state.archiveQuery });
    pre.hidden = false;
    pre.textContent = exportArchiveCsv(rows);
    announce(`Exported ${rows.length} archive records to OWASP-safe CSV.`);
  });
}

/* ---------- Tab 3: Brand Refresh & Contrast Lab ---------- */
function renderBrandTab() {
  const pGrid = document.getElementById('principlesGrid');
  if (pGrid) {
    pGrid.innerHTML = CORE_VALUES_AND_PRINCIPLES.map((p) => `
      <article class="card">
        <span class="tag tag-ochre">${esc(p.values)}</span>
        <h3>${esc(p.principle)}</h3>
        <p><strong>Before:</strong> ${esc(p.beforeCopy)}</p>
        <p style="margin-bottom:0;color:var(--plum-950);"><strong>Refreshed Direction:</strong> ${esc(p.afterCopy)}</p>
      </article>
    `).join('');
  }

  const tbody = document.getElementById('brandContrastBody');
  if (tbody) {
    tbody.innerHTML = BRAND_CONTRAST_AUDIT.map((c) => {
      const oldR = computeWcagContrast(c.hex, c.bg);
      const newR = computeWcagContrast(c.replacementHex, c.replacementBg);
      return `
        <tr>
          <td><span class="swatch" style="background:${esc(c.hex)};"></span><code>${esc(c.hex)}</code><div style="font-size:12px;color:var(--stage-slate);">${esc(c.token)}</div></td>
          <td><span class="tag ${oldR.passAANormal ? 'tag-ochre' : 'tag-fail'}" style="margin:0;">${esc(oldR.ratioText)} &middot; ${esc(oldR.grade)}</span></td>
          <td><span class="swatch" style="background:${esc(c.replacementHex)};"></span><code>${esc(c.replacementHex)}</code><div style="font-size:12px;color:var(--stage-slate);">${esc(c.replacementName)}</div></td>
          <td><span class="tag tag-sage" style="margin:0;">${esc(newR.ratioText)} &middot; ${esc(newR.grade)}</span></td>
          <td>${esc(c.role)}</td>
        </tr>
      `;
    }).join('');
  }

  const fg = document.getElementById('swFgHex');
  const bg = document.getElementById('swBgHex');
  const resEl = document.getElementById('swContrastRes');
  const prevEl = document.getElementById('swContrastPrev');

  function updateContrast() {
    const r = computeWcagContrast(fg.value, bg.value);
    if (!r.valid) {
      resEl.className = 'alert-box alert-err';
      resEl.textContent = r.error;
      return;
    }
    resEl.className = r.passAANormal ? 'alert-box alert-ok' : 'alert-box alert-err';
    resEl.innerHTML = `<strong>${esc(r.ratioText)} (${esc(r.grade)})</strong> — AA Normal (4.5:1): <strong>${r.passAANormal ? 'PASS' : 'FAIL'}</strong> &middot; AAA (7.0:1): <strong>${r.passAAA ? 'PASS' : 'FAIL'}</strong>`;
    prevEl.style.color = r.fg;
    prevEl.style.backgroundColor = r.bg;
    prevEl.textContent = `Streetwise Opera 25th Anniversary — Preview (${r.fg} on ${r.bg} = ${r.ratioText})`;
  }
  fg?.addEventListener('input', updateContrast);
  bg?.addEventListener('input', updateContrast);
  updateContrast();
}

/* ---------- Tab 4: Elementor + JetEngine & 301 Rescue ---------- */
function renderWordpressTab() {
  const tbody = document.getElementById('jetCptBody');
  if (tbody) {
    tbody.innerHTML = JETENGINE_CONSOLIDATION.map((row) => `
      <tr>
        <td><code>${esc(row.legacyCpts)}</code></td>
        <td><strong>${esc(row.targetSchema)}</strong></td>
        <td>${esc(row.benefit)}</td>
      </tr>
    `).join('');
  }

  const inp = document.getElementById('swRedirInput');
  const btn = document.getElementById('swRedirBtn');
  const out = document.getElementById('swRedirOut');
  const presets = [...document.querySelectorAll('[data-sw-preset]')];

  function test(val) {
    const r = resolveStreetwiseRedirect(val);
    out.className = r.ok ? 'alert-box alert-ok' : 'alert-box alert-err';
    out.innerHTML = r.ok
      ? `<strong>HTTP ${r.code} &rarr; <code>${esc(r.target)}</code></strong><br>${esc(r.reason)}`
      : `<strong>HTTP ${r.code} BLOCKED (${esc(r.reason)})</strong><br>Malicious open redirect, traversal, or double-encoding payload safely rejected.`;
  }
  btn?.addEventListener('click', () => test(inp.value));
  presets.forEach((p) => p.addEventListener('click', () => { inp.value = p.dataset.swPreset; test(inp.value); }));
  test(inp.value);
}

/* ---------- Tab 5: Audit & 5-Phase Budget ---------- */
function initBudgetTab() {
  const careCheck = document.getElementById('optAnnualCare');
  const outCore = document.getElementById('budCore');
  const outHead = document.getElementById('budHeadroom');
  const outVat = document.getElementById('budVatSaved');
  const outTotal = document.getElementById('budYear1');

  function update() {
    const b = calculateStreetwiseBudget({ includeAnnualCare: Boolean(careCheck?.checked) });
    outCore.textContent = fmtGbp(b.coreFeeGbp);
    outHead.textContent = fmtGbp(b.headroomGbp);
    outVat.textContent = fmtGbp(b.ukAgencyVatCostAtCeiling);
    outTotal.textContent = fmtGbp(b.year1TotalGbp);
  }
  careCheck?.addEventListener('change', update);
  update();
}

initTabs();
renderAudiences();
initEnthuseCalculator();
renderArchive();
initArchiveControls();
renderBrandTab();
renderWordpressTab();
initBudgetTab();
