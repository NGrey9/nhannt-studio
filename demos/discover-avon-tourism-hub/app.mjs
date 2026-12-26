import {
  AVON_EXPERIENCES,
  AVON_EVENTS,
  LIVE_AVON_AUDIT,
  WCAG_CONTRAST_CHECKS,
  escapeHtml,
  filterExperiences,
  buildItinerarySummary,
  resolveAvonRedirect,
  calculateThreeYearTco,
  buildDestinationJsonLd
} from './engine.mjs';

const state = {
  tab: 'explore',
  q: '',
  season: 'all',
  category: 'all',
  itineraryIds: ['nottingham-park', 'beaver-creek-gondola', 'village-dining'],
  selectedPinId: 'nottingham-park',
  eventSeason: 'all',
  redirectPath: '/lodging/',
  tco: { annualHostingUsd: 480, annualDomainDnsUsd: 20, includeOptionalSla: true, legacyDmoSaasAnnualUsd: 14000 }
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

function toggleStop(id) {
  if (state.itineraryIds.includes(id)) {
    state.itineraryIds = state.itineraryIds.filter((x) => x !== id);
  } else {
    state.itineraryIds = [...state.itineraryIds, id];
  }
  renderExplore();
  renderMapDetail();
}

function renderExplore() {
  document.querySelectorAll('[data-season]').forEach((b) => {
    const active = b.dataset.season === state.season;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });

  const res = filterExperiences(AVON_EXPERIENCES, { q: state.q, season: state.season, category: state.category });
  const grid = document.getElementById('experienceGrid');
  if (grid) {
    if (res.results.length === 0) {
      grid.innerHTML = `<div class="alert-box alert-amber">No Avon experiences matched that filter. Reset filters to explore all year-round mountain activities.</div>`;
    } else {
      grid.innerHTML = res.results.map((it) => {
        const saved = state.itineraryIds.includes(it.id);
        return `
          <article class="exp-card ${saved ? 'is-saved' : ''}">
            <div>
              <div class="exp-top">
                <span class="pill pill-spruce">${escapeHtml(it.category)}</span>
                <span style="color:var(--muted);">${it.walkMinutes} min walk &middot; Free Bus</span>
              </div>
              <h4 class="exp-title" style="margin-top:5px;">${escapeHtml(it.title)}</h4>
              <p class="exp-desc" style="margin-top:4px;">${escapeHtml(it.summary)}</p>
              <p class="exp-meta" style="margin:5px 0 0;"><strong>ADA &amp; Transit:</strong> ${escapeHtml(it.accessibility)}</p>
            </div>
            <div class="exp-foot">
              <span class="exp-meta">CPT: <code>${escapeHtml(it.cpt)}</code></span>
              <button type="button" class="${saved ? 'btn-secondary is-active' : 'btn-primary'}" data-toggle-stop="${escapeHtml(it.id)}">
                ${saved ? 'In Itinerary ✓' : '+ Add to Trip'}
              </button>
            </div>
          </article>
        `;
      }).join('');
      grid.querySelectorAll('[data-toggle-stop]').forEach((btn) => {
        btn.addEventListener('click', () => toggleStop(btn.dataset.toggleStop));
      });
    }
  }

  const itinHost = document.getElementById('itineraryHost');
  if (itinHost) {
    const sum = buildItinerarySummary(state.itineraryIds, AVON_EXPERIENCES);
    itinHost.innerHTML = `
      <div class="kpi-strip" style="grid-template-columns:1fr 1fr;margin-bottom:10px;">
        <div class="kpi-box"><span class="k">Saved Stops</span><span class="v">${sum.count} (${sum.estimatedDays}d)</span></div>
        <div class="kpi-box"><span class="k">Walk / Bus Car-Free</span><span class="v">${sum.carFreeScorePct}%</span></div>
      </div>
      ${sum.items.length === 0
        ? `<div class="alert-box alert-amber">Click "+ Add to Trip" on any Avon experience to build a shareable itinerary.</div>`
        : sum.items.map((x) => `
            <div class="itin-item">
              <div><strong>${escapeHtml(x.title)}</strong><div style="font-size:11.3px;color:var(--muted);">${escapeHtml(x.freeBusStop)}</div></div>
              <button type="button" class="itin-remove" data-remove-stop="${escapeHtml(x.id)}" aria-label="Remove ${escapeHtml(x.title)}">Remove</button>
            </div>
          `).join('')}
      <div class="alert-box alert-spruce" style="margin:8px 0 0;font-size:11.8px;word-break:break-all;">
        <strong>Zero-Cookie Shareable URL:</strong><br><code>${escapeHtml(sum.shareUrl)}</code>
      </div>
    `;
    itinHost.querySelectorAll('[data-remove-stop]').forEach((b) => {
      b.addEventListener('click', () => toggleStop(b.dataset.removeStop));
    });
  }
}

function renderMap() {
  const pinsGroup = document.getElementById('mapPinsGroup');
  if (!pinsGroup) return;
  pinsGroup.innerHTML = AVON_EXPERIENCES.map((e, idx) => {
    const selected = e.id === state.selectedPinId;
    const fill = selected ? '#8E4900' : '#125B49';
    return `
      <g class="map-pin" data-pin="${escapeHtml(e.id)}" tabindex="0" role="button" aria-label="Inspect ${escapeHtml(e.title)}">
        <circle cx="${e.mapCoords.x}" cy="${e.mapCoords.y}" r="${selected ? 14 : 11}" fill="${fill}" stroke="#FFFFFF" stroke-width="2.5"></circle>
        <text x="${e.mapCoords.x}" y="${e.mapCoords.y + 4}" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="800">${idx + 1}</text>
      </g>
    `;
  }).join('');

  pinsGroup.querySelectorAll('[data-pin]').forEach((g) => {
    const select = () => { state.selectedPinId = g.dataset.pin; renderMap(); renderMapDetail(); };
    g.addEventListener('click', select);
    g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(); } });
  });
  renderMapDetail();
}

function renderMapDetail() {
  const host = document.getElementById('mapDetailPane');
  if (!host) return;
  const item = AVON_EXPERIENCES.find((e) => e.id === state.selectedPinId) || AVON_EXPERIENCES[0];
  const saved = state.itineraryIds.includes(item.id);
  host.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
      <span class="pill pill-spruce">${escapeHtml(item.category)}</span>
      <span style="font-size:12px;color:var(--muted);">Walk from Village: <strong>${item.walkMinutes} min</strong></span>
    </div>
    <h3 style="margin:0 0 6px;">${escapeHtml(item.title)}</h3>
    <p style="margin:0 0 8px;font-size:13.2px;">${escapeHtml(item.summary)}</p>
    <div class="alert-box alert-spruce">
      <strong>Free Avon Transit Stop:</strong> ${escapeHtml(item.freeBusStop)}<br>
      <strong>ADA / Accessibility:</strong> ${escapeHtml(item.accessibility)}
    </div>
    <button type="button" id="mapAddStopBtn" class="${saved ? 'btn-secondary is-active' : 'btn-primary'}">
      ${saved ? 'Saved in My Avon Itinerary ✓' : '+ Add Landmark to My Itinerary'}
    </button>
  `;
  const btn = document.getElementById('mapAddStopBtn');
  if (btn) btn.addEventListener('click', () => toggleStop(item.id));
}

function renderEvents() {
  const host = document.getElementById('eventsGrid');
  if (!host) return;
  const rows = state.eventSeason === 'all'
    ? AVON_EVENTS
    : AVON_EVENTS.filter((e) => e.season === state.eventSeason);
  host.innerHTML = rows.map((ev) => `
    <article class="exp-card">
      <div class="exp-top">
        <span class="pill ${ev.season === 'winter' ? 'pill-alpine' : ev.season === 'summer' ? 'pill-spruce' : 'pill-amber'}">${escapeHtml(ev.season.toUpperCase())}</span>
        <span style="color:var(--muted);">${escapeHtml(ev.window)}</span>
      </div>
      <h4 class="exp-title" style="margin-top:4px;">${escapeHtml(ev.name)}</h4>
      <p class="exp-meta" style="margin:2px 0;"><strong>Venue:</strong> ${escapeHtml(ev.venue)}</p>
      <p class="exp-desc">${escapeHtml(ev.highlight)}</p>
    </article>
  `).join('');
}

function renderRedirectAndTco() {
  const out = document.getElementById('redirectOutput');
  if (out) {
    const r = resolveAvonRedirect(state.redirectPath);
    const cls = r.blocked ? 'alert-rust' : r.matched ? 'alert-spruce' : 'alert-amber';
    out.innerHTML = `
      <div class="alert-box ${cls}" style="margin:0;">
        <strong>HTTP ${r.status} &rarr; <code>${escapeHtml(r.target)}</code></strong><br>
        ${escapeHtml(r.reason)}
      </div>
    `;
  }

  const tcoOut = document.getElementById('tcoOutput');
  if (tcoOut) {
    const t = calculateThreeYearTco(state.tco);
    tcoOut.innerHTML = `
      <div class="kpi-strip" style="grid-template-columns:1fr 1fr;margin-bottom:10px;">
        <div class="kpi-box"><span class="k">3-Year Recurring Cost</span><span class="v">$${t.threeYearRecurringUsd.toLocaleString('en-US')}</span></div>
        <div class="kpi-box"><span class="k">3-Yr Savings vs DMO SaaS</span><span class="v">$${t.threeYearSavingsUsd.toLocaleString('en-US')}</span></div>
      </div>
      <div class="alert-box alert-spruce" style="margin:0;">
        <strong>Zero Vendor Lock-In:</strong> Annual recurring operating cost is <strong>$${t.annualRecurringUsd.toLocaleString('en-US')}/yr</strong> ($0 proprietary licensing; Town owns 100% of domain, WordPress 6.7+ code &amp; content).
      </div>
    `;
  }

  const ld = document.getElementById('jsonLdCode');
  if (ld) ld.textContent = buildDestinationJsonLd();
}

function renderAuditAndWcag() {
  const ab = document.getElementById('liveAuditBody');
  if (ab) {
    ab.innerHTML = LIVE_AVON_AUDIT.map((row) => {
      const cls = row.severity === 'CRITICAL' ? 'pill-rust' : row.severity === 'HIGH' ? 'pill-amber' : 'pill-spruce';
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
        <td style="font-weight:800;font-variant-numeric:tabular-nums;">${c.ratio}:1</td>
        <td><span class="pill pill-spruce">${c.passAAA ? 'AAA PASS' : 'AA PASS'}</span></td>
      </tr>
    `).join('');
  }
}

function init() {
  document.querySelectorAll('.nav-tab').forEach((b) => {
    b.addEventListener('click', () => switchTab(b.dataset.tab));
  });
  const hBtn = document.getElementById('headerAuditBtn');
  if (hBtn) hBtn.addEventListener('click', () => switchTab('audit'));

  const qEl = document.getElementById('expSearch');
  if (qEl) qEl.addEventListener('input', (e) => { state.q = e.target.value; renderExplore(); });

  const catEl = document.getElementById('expCategory');
  if (catEl) catEl.addEventListener('change', (e) => { state.category = e.target.value; renderExplore(); });

  document.querySelectorAll('[data-season]').forEach((b) => {
    b.addEventListener('click', () => { state.season = b.dataset.season; renderExplore(); });
  });

  const evSel = document.getElementById('eventSeasonSelect');
  if (evSel) evSel.addEventListener('change', (e) => { state.eventSeason = e.target.value; renderEvents(); });

  const redEl = document.getElementById('redirectInput');
  if (redEl) {
    redEl.value = state.redirectPath;
    redEl.addEventListener('input', (e) => { state.redirectPath = e.target.value; renderRedirectAndTco(); });
  }
  document.querySelectorAll('[data-redirect-sample]').forEach((b) => {
    b.addEventListener('click', () => {
      state.redirectPath = b.dataset.redirectSample;
      if (redEl) redEl.value = state.redirectPath;
      renderRedirectAndTco();
    });
  });

  const hostEl = document.getElementById('tcoHosting');
  const saasEl = document.getElementById('tcoSaas');
  const slaEl = document.getElementById('tcoSla');
  if (hostEl) hostEl.addEventListener('input', (e) => { state.tco.annualHostingUsd = e.target.value; renderRedirectAndTco(); });
  if (saasEl) saasEl.addEventListener('input', (e) => { state.tco.legacyDmoSaasAnnualUsd = e.target.value; renderRedirectAndTco(); });
  if (slaEl) slaEl.addEventListener('change', (e) => { state.tco.includeOptionalSla = e.target.checked; renderRedirectAndTco(); });

  renderExplore();
  renderMap();
  renderEvents();
  renderRedirectAndTco();
  renderAuditAndWcag();
}

init();
