import {
  PHR_AUDIT_BASELINE,
  PHR_I18N,
  PHR_IMPACT_PILLARS,
  PHR_EVENTS_MEDIA,
  PHR_PALETTE_AUDIT,
  PHR_SITEMAP_TEMPLATES,
  PHR_REDIRECT_RULES,
  PHR_PRICING_CATALOG,
  evaluateWcag,
  resolvePhrRedirect,
  filterEventsMedia,
  exportEventsCsv,
  validateIntakeSubmission,
  calculatePhrPricing,
  buildPhrJsonLd
} from './engine.mjs';

const state = {
  lang: 'en',
  activeTab: 'impact',
  selectedPillar: 'All',
  eventsQuery: '',
  eventsType: 'All',
  eventsPillar: 'All',
  selectedEnhancements: ['e5_support60'],
  carePlan: 'annual',
  hosting: 'existing'
};

function injectJsonLd() {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(buildPhrJsonLd());
  document.head.appendChild(script);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function applyLanguage(lang) {
  const dict = Object.hasOwn(PHR_I18N, lang) ? PHR_I18N[lang] : PHR_I18N.en;
  state.lang = dict.langCode;
  document.documentElement.lang = dict.langCode;

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.lang === state.lang ? 'true' : 'false');
  });

  document.getElementById('heroBadge').textContent = dict.badge;
  document.getElementById('heroTitle').textContent = dict.heroTitle;
  document.getElementById('heroLead').textContent = dict.heroLead;
  document.getElementById('ctaDonate').textContent = `${dict.ctaDonate} ↗`;
  document.getElementById('ctaPartner').textContent = `${dict.ctaPartner} →`;
  document.getElementById('pillarHeading').textContent = dict.pillarHeading;
  document.getElementById('pillarNote').textContent = dict.pillarNote;
  document.getElementById('supportHeading').textContent = dict.supportHeading;

  document.getElementById('tab-impact').textContent = `1. ${dict.tabs.impact}`;
  document.getElementById('tab-events').textContent = `2. ${dict.tabs.events}`;
  document.getElementById('tab-accessibility').textContent = `3. ${dict.tabs.accessibility}`;
  document.getElementById('tab-architecture').textContent = `4. ${dict.tabs.architecture}`;
  document.getElementById('tab-audit').textContent = `5. ${dict.tabs.audit}`;

  renderPillarChips();
}

function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('[role="tab"]').forEach(btn => {
    const active = btn.dataset.tab === tabId;
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  document.querySelectorAll('[role="tabpanel"]').forEach(panel => {
    panel.hidden = panel.id !== `panel-${tabId}`;
  });
}

function renderPillarChips() {
  const dict = PHR_I18N[state.lang] || PHR_I18N.en;
  const host = document.getElementById('pillarChips');
  const names = ['All', ...PHR_IMPACT_PILLARS.map(p => p.pillar)];
  host.innerHTML = names.map(name => `
    <button type="button" class="chip" data-pillar="${escapeHtml(name)}" aria-pressed="${state.selectedPillar === name ? 'true' : 'false'}">
      ${escapeHtml(name === 'All' ? dict.filterAll : name)}
    </button>
  `).join('');

  host.querySelectorAll('.chip').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedPillar = btn.dataset.pillar;
      renderPillarChips();
      renderPillars();
    });
  });
}

function renderPillars() {
  const grid = document.getElementById('pillarGrid');
  const items = state.selectedPillar === 'All'
    ? PHR_IMPACT_PILLARS
    : PHR_IMPACT_PILLARS.filter(p => p.pillar === state.selectedPillar);

  grid.innerHTML = items.map(item => `
    <article class="pillar-card" style="border-top-color:${escapeHtml(item.accent)};">
      <div class="pillar-top">
        <span class="pill-tag">${escapeHtml(item.pillar)}</span>
        <span class="badge badge-pass">${escapeHtml(item.statusTag)}</span>
      </div>
      <div class="pillar-metric">${escapeHtml(item.metricDisplay)}</div>
      <h3>${escapeHtml(item.program)}</h3>
      <p>${escapeHtml(item.metricCaption)}</p>
      <div class="pillar-source">
        <strong>Route:</strong> <code>${escapeHtml(item.liveSlug)}</code> &middot; ${escapeHtml(item.dataSource)}
      </div>
    </article>
  `).join('');
}

function renderEvents() {
  const filtered = filterEventsMedia(PHR_EVENTS_MEDIA, {
    query: state.eventsQuery,
    type: state.eventsType,
    pillar: state.eventsPillar
  });
  const tbody = document.getElementById('eventsTableBody');
  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="5">No matching events, stories, or press items. Try clearing filters.</td></tr>';
    return;
  }
  tbody.innerHTML = filtered.map(item => `
    <tr>
      <td class="mono" style="white-space:nowrap;">${escapeHtml(item.date)}</td>
      <td>
        <span class="badge ${item.type === 'Event' ? 'badge-pass' : 'badge-info'}">${escapeHtml(item.type)}</span><br />
        <small style="color:var(--ink-600);">${escapeHtml(item.status)}</small>
      </td>
      <td>
        <strong>${escapeHtml(item.title)}</strong><br />
        <span style="color:var(--ink-700);">${escapeHtml(item.summary)}</span>
      </td>
      <td>${escapeHtml(item.pillar)}</td>
      <td><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--pine-900); font-weight:700;">${escapeHtml(item.ctaLabel)} ↗</a></td>
    </tr>
  `).join('');
}

function renderPaletteTable() {
  const tbody = document.getElementById('paletteTableBody');
  tbody.innerHTML = PHR_PALETTE_AUDIT.map(row => `
    <tr>
      <td><strong>${escapeHtml(row.role)}</strong><br /><code style="font-size:0.74rem;">${escapeHtml(row.token)}</code></td>
      <td>
        <span class="swatch"><span class="swatch-dot" style="background:${escapeHtml(row.liveHex)};"></span>${escapeHtml(row.liveHex)}</span><br />
        <span class="badge ${row.liveEval.aaNormal ? 'badge-pass' : 'badge-fail'}">${row.liveEval.ratio.toFixed(2)}:1 ${escapeHtml(row.liveEval.grade)}</span>
      </td>
      <td>
        <span class="swatch"><span class="swatch-dot" style="background:${escapeHtml(row.calibratedHex)};"></span>${escapeHtml(row.calibratedHex)} on ${escapeHtml(row.calibratedBg)}</span><br />
        <span class="badge badge-pass">${row.calibratedEval.ratio.toFixed(2)}:1 ${escapeHtml(row.calibratedEval.grade)}</span>
      </td>
    </tr>
  `).join('');
}

function updateWcagTester() {
  const fg = document.getElementById('wcagFg').value;
  const bg = document.getElementById('wcagBg').value;
  const out = document.getElementById('wcagTesterOut');
  try {
    const res = evaluateWcag(fg, bg);
    out.className = `status-box ${res.aaNormal ? 'is-ok' : 'is-error'}`;
    out.innerHTML = `
      <strong>${res.ratio.toFixed(2)}:1 — ${escapeHtml(res.grade)}</strong> (WCAG 2.2 AA Normal &ge;4.5:1: ${res.aaNormal ? 'PASS' : 'FAIL'} · Large &ge;3.0:1: ${res.aaLarge ? 'PASS' : 'FAIL'} · AAA &ge;7.0:1: ${res.aaaNormal ? 'PASS' : 'FAIL'})
      <div style="margin-top:8px; padding:8px 12px; border-radius:6px; background:${escapeHtml(res.bg)}; color:${escapeHtml(res.fg)}; border:1px solid rgba(0,0,0,0.2); font-weight:700;">
        Live Preview: Park Heights Renaissance — Bold New Heights (${escapeHtml(res.fg)} on ${escapeHtml(res.bg)})
      </div>
    `;
  } catch {
    out.className = 'status-box is-error';
    out.textContent = 'Enter valid 3- or 6-digit hex codes (e.g., #0B4B44 and #FFFFFF).';
  }
}

function renderArchitecture() {
  const tBody = document.getElementById('templatesTableBody');
  tBody.innerHTML = PHR_SITEMAP_TEMPLATES.map(t => `
    <tr>
      <td class="mono">${t.num}</td>
      <td><strong>${escapeHtml(t.template)}</strong></td>
      <td class="mono" style="white-space:nowrap;">${escapeHtml(t.pages)}</td>
      <td>${escapeHtml(t.purpose)}</td>
    </tr>
  `).join('');

  const rBody = document.getElementById('redirectSummaryBody');
  const featuredKeys = ['/housing', '/about', '/fr', '/es', '/privacy-policy', '/terms', '/accessibility', '/volunteer', '/spider-anderson-fest'];
  rBody.innerHTML = featuredKeys.map(k => {
    const rule = PHR_REDIRECT_RULES[k];
    return `
      <tr>
        <td class="mono"><code>${escapeHtml(k)}/</code></td>
        <td>${escapeHtml(rule.liveBug)}</td>
        <td class="mono"><strong>301 → ${escapeHtml(rule.target)}</strong></td>
      </tr>
    `;
  }).join('');

  const quickPaths = ['/housing/', '/about/', '/fr/', '/privacy-policy/', '/volunteer/', '//evil.com/phish', '/%252f%252fevil.com'];
  const chips = document.getElementById('redirectQuickChips');
  chips.innerHTML = quickPaths.map(p => `<button type="button" class="chip mono" data-rpath="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join('');
  chips.querySelectorAll('.chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('redirectInput').value = btn.dataset.rpath;
      runRedirectResolver();
    });
  });
  runRedirectResolver();
}

function runRedirectResolver() {
  const val = document.getElementById('redirectInput').value;
  const res = resolvePhrRedirect(val);
  const out = document.getElementById('redirectOutput');
  if (!res.allowed) {
    out.className = 'status-box is-error';
    out.innerHTML = `<strong>BLOCKED (${escapeHtml(res.code)} · HTTP ${res.status}):</strong> Unsafe external host, protocol smuggling, traversal, or double-encoding rejected fail-closed.`;
  } else if (res.code === 'RESCUED_301') {
    out.className = 'status-box is-ok';
    out.innerHTML = `<strong>HTTP 301 RESCUED (${escapeHtml(res.category)}):</strong> <code>${escapeHtml(res.source)}</code> → <code>${escapeHtml(res.target)}</code><br /><small>${escapeHtml(res.liveBug)}</small>`;
  } else {
    out.className = 'status-box';
    out.innerHTML = `<strong>HTTP 200 INTERNAL ROUTE:</strong> <code>${escapeHtml(res.target)}</code> — Clean internal path verified.`;
  }
}

function renderPricingAndAudit() {
  const calc = calculatePhrPricing({
    selectedEnhancements: state.selectedEnhancements,
    carePlan: state.carePlan,
    hosting: state.hosting,
    years: 3
  });

  document.getElementById('pricingKpis').innerHTML = `
    <div class="price-kpi"><strong>$${calc.baseFee.toLocaleString('en-US')}</strong><span>Cat. 1 Base Fee (${calc.baseDays}d Fixed)</span></div>
    <div class="price-kpi"><strong>$${calc.enhancementsTotal.toLocaleString('en-US')}</strong><span>Cat. 2 Selected Enhancements</span></div>
    <div class="price-kpi"><strong>$${calc.annualOngoing.toLocaleString('en-US')}/yr</strong><span>Cat. 3 Ongoing Care + Hosting</span></div>
    <div class="price-kpi"><strong>$${calc.multiYearTotal.toLocaleString('en-US')}</strong><span>3-Year Total Cost (${calc.outOfScopeHourly}/hr OOS)</span></div>
  `;

  document.getElementById('basePhasesBody').innerHTML = PHR_PRICING_CATALOG.basePhases.map(p => `
    <tr>
      <td>${escapeHtml(p.label)}</td>
      <td class="mono">${p.days}d</td>
      <td class="mono"><strong>$${p.amount.toLocaleString('en-US')}</strong></td>
    </tr>
  `).join('') + `
    <tr style="background:var(--bg-tint);">
      <td><strong>Total Category 1 Base Fee (100% Milestone-Billed, $0 Upfront)</strong></td>
      <td class="mono"><strong>${calc.baseDays}d</strong></td>
      <td class="mono"><strong>$${calc.baseFee.toLocaleString('en-US')}</strong></td>
    </tr>
  `;

  const enhHost = document.getElementById('enhancementsList');
  enhHost.innerHTML = PHR_PRICING_CATALOG.enhancements.map(e => {
    const checked = state.selectedEnhancements.includes(e.id);
    return `
      <div class="check-item">
        <label>
          <input type="checkbox" data-enh="${escapeHtml(e.id)}" ${checked ? 'checked' : ''} />
          <span>${escapeHtml(e.label)}</span>
        </label>
        <strong class="mono">+$${e.amount.toLocaleString('en-US')}</strong>
      </div>
    `;
  }).join('');

  enhHost.querySelectorAll('input[data-enh]').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.enh;
      if (cb.checked) {
        if (!state.selectedEnhancements.includes(id)) state.selectedEnhancements.push(id);
      } else {
        state.selectedEnhancements = state.selectedEnhancements.filter(x => x !== id);
      }
      renderPricingAndAudit();
    });
  });

  const evidenceRows = [
    ['Published WP Pages & Bloat', `${PHR_AUDIT_BASELINE.livePagesCount} pages (${PHR_AUDIT_BASELINE.liveOrphanCitygovStubs}+ citygov stubs incl. /about-the-city-3/, 3 homepages)`, `${PHR_AUDIT_BASELINE.recommendedPageRange} focused pages on ${PHR_AUDIT_BASELINE.reusableTemplateCount} reusable block templates`],
    ['Homepage Semantic H1 & Inner H1s', `${PHR_AUDIT_BASELINE.homepageH1Count} H1s on homepage; 96-word paragraph wrapped in H1 on /impact-summit/`, 'Strict single semantic <h1> per page, clean H2–H4 outline'],
    ['Image Accessibility (12 Pages)', `${PHR_AUDIT_BASELINE.auditedImagesEmptyAlt}/${PHR_AUDIT_BASELINE.auditedImagesTotal} (${PHR_AUDIT_BASELINE.auditedEmptyAltPct}%) empty alt="" (${PHR_AUDIT_BASELINE.homepageImagesEmptyAlt}/${PHR_AUDIT_BASELINE.homepageImagesTotal} on homepage)`, '100% descriptive alt metadata + pre-publish CMS guardrail'],
    ['Frontend Scripts & CSS Bloat', `${PHR_AUDIT_BASELINE.homepageScripts} scripts + ${PHR_AUDIT_BASELINE.homepageStylesheets} CSS on homepage (${PHR_AUDIT_BASELINE.maxInnerScripts} on /contact/); 11 plugins`, 'Zero Elementor/LayerSlider/duplicate calendar; lean custom theme'],
    ['OWASP Headers & WP Exposure', `${PHR_AUDIT_BASELINE.owaspHeadersPresent}/${PHR_AUDIT_BASELINE.owaspHeadersTotal} headers (Permissions-Policy only); ${PHR_AUDIT_BASELINE.exposedRestUsers} REST users exposed; 0 GA4 tags`, '6/6 OWASP headers, REST user lockdown, MFA/RBAC + GA4 & GSC'],
    ['Live Misdirects & Broken 404s', '/housing/ → JPEG, /about/ → citygov stub, /fr/ → franciscan-center + 16 404s (incl. Privacy/Terms)', '100% deterministic 301 map + Legal/Accessibility & EN/ES/FR routes']
  ];
  document.getElementById('auditEvidenceBody').innerHTML = evidenceRows.map(([sig, cur, tgt]) => `
    <tr>
      <td><strong>${escapeHtml(sig)}</strong></td>
      <td>${escapeHtml(cur)}</td>
      <td>${escapeHtml(tgt)}</td>
    </tr>
  `).join('');
}

function bindEvents() {
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });

  document.querySelectorAll('[role="tab"]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.getElementById('ctaPartner').addEventListener('click', () => {
    switchTab('accessibility');
    document.getElementById('inName').focus();
  });

  document.querySelectorAll('[data-jump-intake]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('inType').value = btn.dataset.jumpIntake;
      switchTab('accessibility');
      document.getElementById('inName').focus();
    });
  });

  const pillarSelect = document.getElementById('eventsPillar');
  for (const p of PHR_IMPACT_PILLARS) {
    const opt = document.createElement('option');
    opt.value = p.pillar;
    opt.textContent = p.pillar;
    pillarSelect.appendChild(opt);
  }
  document.getElementById('eventsSearch').addEventListener('input', e => {
    state.eventsQuery = e.target.value;
    renderEvents();
  });
  document.getElementById('eventsType').addEventListener('change', e => {
    state.eventsType = e.target.value;
    renderEvents();
  });
  pillarSelect.addEventListener('change', e => {
    state.eventsPillar = e.target.value;
    renderEvents();
  });

  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    const filtered = filterEventsMedia(PHR_EVENTS_MEDIA, {
      query: state.eventsQuery,
      type: state.eventsType,
      pillar: state.eventsPillar
    });
    const csv = exportEventsCsv(filtered);
    const box = document.getElementById('csvPreviewBox');
    box.hidden = false;
    box.className = 'status-box is-ok';
    box.innerHTML = `<strong>OWASP-Safe CSV Ready (${filtered.length} rows, ${csv.length} bytes):</strong> Formula-injection prefix neutralization active (<code>/^\\s*[=+\\-@\\t\\r]/</code>).`;
  });

  document.getElementById('intakeForm').addEventListener('submit', e => {
    e.preventDefault();
    const res = validateIntakeSubmission({
      name: document.getElementById('inName').value,
      email: document.getElementById('inEmail').value,
      inquiryType: document.getElementById('inType').value,
      department: document.getElementById('inDept').value,
      message: document.getElementById('inMessage').value,
      attachmentName: document.getElementById('inAttachment').value,
      attachmentBytes: document.getElementById('inAttachment').value ? 240000 : 0,
      consentChecked: document.getElementById('inConsent').checked
    });

    const fieldMap = [
      ['name', 'inName', 'err-name'],
      ['email', 'inEmail', 'err-email'],
      ['message', 'inMessage', 'err-message'],
      ['attachment', 'inAttachment', 'err-attachment'],
      ['consent', 'inConsent', 'err-consent']
    ];
    for (const [key, inputId, errId] of fieldMap) {
      const msg = res.errors[key] || '';
      document.getElementById(errId).textContent = msg;
      document.getElementById(inputId).setAttribute('aria-invalid', msg ? 'true' : 'false');
    }

    const statusBox = document.getElementById('intakeStatus');
    statusBox.hidden = false;
    if (!res.valid) {
      statusBox.className = 'status-box is-error';
      statusBox.textContent = `Please correct ${Object.keys(res.errors).length} validation item(s) highlighted above.`;
    } else {
      statusBox.className = 'status-box is-ok';
      statusBox.innerHTML = `<strong>Validated &amp; Routed to ${escapeHtml(res.retentionPolicy.routedDepartment)}:</strong> ${escapeHtml(res.retentionPolicy.storageEncryption)} · Retention: <strong>${res.retentionPolicy.retentionWindowDays} days</strong> (${escapeHtml(res.retentionPolicy.autoPurgeSchedule)}).`;
    }
  });

  document.getElementById('wcagFg').addEventListener('input', updateWcagTester);
  document.getElementById('wcagBg').addEventListener('input', updateWcagTester);
  document.getElementById('resolveRedirectBtn').addEventListener('click', runRedirectResolver);
  document.getElementById('carePlanSelect').addEventListener('change', e => {
    state.carePlan = e.target.value;
    renderPricingAndAudit();
  });
  document.getElementById('hostingSelect').addEventListener('change', e => {
    state.hosting = e.target.value;
    renderPricingAndAudit();
  });
}

injectJsonLd();
bindEvents();
applyLanguage('en');
renderPillars();
renderEvents();
renderPaletteTable();
updateWcagTester();
renderArchitecture();
renderPricingAndAudit();
