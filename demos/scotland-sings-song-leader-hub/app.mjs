import {
  BRAND_PALETTE_AUDIT,
  DELIVERY_STAGES,
  ILLUSTRATIVE_SONG_LEADERS,
  INITIAL_EVENTS,
  LIVE_SITE_AUDIT,
  PROGRAMMES,
  buildDirectoryCsv,
  calculateProposalBudget,
  calculateStripeBookingTotals,
  calculateSwdV4Carbon,
  extractScottishOutcode,
  filterSongLeaders,
  transitionModerationState,
  validateMigrationPath,
  validateSubmissionPayload
} from './engine.mjs';

const state = {
  activeTab: 'directory',
  viewerRole: 'public',
  selectedLeaderId: null,
  customPin: null,
  events: INITIAL_EVENTS.map((e) => ({ ...e }))
};

function el(id) {
  return document.getElementById(id);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function initTabs() {
  const buttons = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.tab-panel');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      state.activeTab = target;
      buttons.forEach((b) => {
        const active = b.dataset.tab === target;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      panels.forEach((p) => {
        p.classList.toggle('is-active', p.id === `panel-${target}`);
      });
    });
  });
}

function populateDirectoryFilters() {
  const regionSelect = el('regionSelect');
  const genreSelect = el('genreSelect');
  const regions = [...new Set(ILLUSTRATIVE_SONG_LEADERS.map((m) => m.region))].sort();
  const genres = [...new Set(ILLUSTRATIVE_SONG_LEADERS.flatMap((m) => m.genres))].sort();

  for (const r of regions) {
    const opt = document.createElement('option');
    opt.value = r;
    opt.textContent = r;
    regionSelect.appendChild(opt);
  }
  for (const g of genres) {
    const opt = document.createElement('option');
    opt.value = g;
    opt.textContent = g;
    genreSelect.appendChild(opt);
  }
}

function getCurrentFilters() {
  return {
    query: el('searchLeadersInput').value,
    region: el('regionSelect').value,
    experience: el('experienceSelect').value,
    genre: el('genreSelect').value,
    deputisingOnly: el('deputisingOnlyCheck').checked
  };
}

function renderScotlandMap(visibleLeaders) {
  const svg = el('scotlandMapSvg');
  // Stylised, clean low-carbon vector silhouette of Mainland Scotland + Hebrides + Orkney + Shetland
  const landmass = `
    <rect x="0" y="0" width="360" height="440" fill="#eef6f9" />
    <g stroke="#d2e4ec" stroke-width="0.7" fill="none">
      <line x1="0" y1="110" x2="360" y2="110" />
      <line x1="0" y1="220" x2="360" y2="220" />
      <line x1="0" y1="330" x2="360" y2="330" />
      <line x1="120" y1="0" x2="120" y2="440" />
      <line x1="240" y1="0" x2="240" y2="440" />
    </g>
    <!-- Shetland inset box -->
    <rect x="256" y="14" width="88" height="78" rx="8" fill="#e4f0f5" stroke="#9ec4d4" stroke-dasharray="4 3" />
    <text x="300" y="28" text-anchor="middle" fill="#2c4350" font-size="9" font-weight="700" font-family="Segoe UI, sans-serif">SHETLAND (ZE)</text>
    <path d="M286 46 L302 44 L310 62 L298 82 L284 74 L288 58 Z" fill="#cde3ea" stroke="#015472" stroke-width="1.2" />

    <!-- Orkney -->
    <path d="M204 94 L224 90 L230 105 L214 114 L200 106 Z" fill="#cde3ea" stroke="#015472" stroke-width="1.2" />

    <!-- Outer Hebrides -->
    <path d="M74 134 L88 144 L84 176 L72 204 L62 198 L66 168 L64 146 Z" fill="#cde3ea" stroke="#015472" stroke-width="1.2" />

    <!-- Inner Hebrides / Skye / Mull -->
    <path d="M100 184 L118 192 L114 218 L96 212 Z" fill="#cde3ea" stroke="#015472" stroke-width="1.2" />
    <path d="M104 268 L122 272 L118 294 L100 288 Z" fill="#cde3ea" stroke="#015472" stroke-width="1.2" />

    <!-- Mainland Scotland -->
    <path d="
      M144 126 L186 122 L214 128 L206 154 L182 174 L216 178 L266 184 L276 212
      L256 248 L244 268 L216 284 L236 294 L232 308 L268 316 L276 346 L252 374
      L218 404 L168 410 L144 396 L146 376 L132 356 L140 330 L122 324 L116 300
      L132 274 L120 250 L134 226 L124 198 L138 172 L134 146 Z
    " fill="#d7eaef" stroke="#015472" stroke-width="1.6" stroke-linejoin="round" />

    <!-- Subtle region annotations -->
    <text x="164" y="156" text-anchor="middle" fill="#2c4350" font-size="8.8" font-weight="700" font-family="Segoe UI, sans-serif">HIGHLANDS</text>
    <text x="200" y="242" text-anchor="middle" fill="#2c4350" font-size="8.8" font-weight="700" font-family="Segoe UI, sans-serif">CENTRAL / TAY</text>
    <text x="196" y="366" text-anchor="middle" fill="#2c4350" font-size="8.8" font-weight="700" font-family="Segoe UI, sans-serif">SOUTH SCOTLAND</text>
  `;

  const pins = visibleLeaders
    .map((m) => {
      const selected = m.id === state.selectedLeaderId;
      const isAvailableMember = state.viewerRole === 'member' && m.deputisingStatus === 'Available for cover';
      const fill = selected || isAvailableMember ? '#990c5e' : '#015472';
      const r = selected ? 9.5 : 7.5;
      return `
        <g class="map-pin" data-leader-id="${escapeHtml(m.id)}" tabindex="0" role="button" aria-label="${escapeHtml(m.name)} in ${escapeHtml(m.town)} (${escapeHtml(m.outcode)})">
          ${selected ? `<circle cx="${m.coords.x}" cy="${m.coords.y}" r="15" fill="rgba(153,12,94,0.18)" />` : ''}
          <circle cx="${m.coords.x}" cy="${m.coords.y}" r="${r}" fill="${fill}" stroke="#ffffff" stroke-width="2" />
          <text x="${m.coords.x}" y="${m.coords.y - 11}" text-anchor="middle" fill="#0f2430" font-size="9.5" font-weight="700" font-family="ui-monospace, Consolas, monospace">${escapeHtml(m.outcode)}</text>
        </g>
      `;
    })
    .join('');

  let customMarkup = '';
  if (state.customPin) {
    const p = state.customPin;
    customMarkup = `
      <g>
        <circle cx="${p.x}" cy="${p.y}" r="14" fill="rgba(242,201,18,0.34)" />
        <circle cx="${p.x}" cy="${p.y}" r="8" fill="#f2c912" stroke="#0f2430" stroke-width="2" />
        <text x="${p.x}" y="${p.y + 20}" text-anchor="middle" fill="#8c4700" font-size="9.5" font-weight="800" font-family="ui-monospace, Consolas, monospace">NEW: ${escapeHtml(p.outcode)}</text>
      </g>
    `;
  }

  svg.innerHTML = landmass + pins + customMarkup;
  svg.querySelectorAll('.map-pin').forEach((pinEl) => {
    const pick = () => {
      const id = pinEl.getAttribute('data-leader-id');
      state.selectedLeaderId = state.selectedLeaderId === id ? null : id;
      renderDirectory();
    };
    pinEl.addEventListener('click', pick);
    pinEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pick();
      }
    });
  });
}

function renderDirectory() {
  const filters = getCurrentFilters();
  const visible = filterSongLeaders(ILLUSTRATIVE_SONG_LEADERS, filters, state.viewerRole);
  const roleLabel = state.viewerRole === 'member' ? 'MEMBER VIEW (RBAC UNLOCKED)' : 'PUBLIC VIEW (CONTACT LOCKED)';
  el('directoryCountMeta').textContent = `${visible.length} OF ${ILLUSTRATIVE_SONG_LEADERS.length} LEADERS • ${roleLabel}`;

  const container = el('memberCardsContainer');
  if (visible.length === 0) {
    container.innerHTML = `<p class="lead-copy" style="grid-column:1/-1;">No song leaders match the active filters. Reset a filter to explore the Scotland-wide network.</p>`;
  } else {
    container.innerHTML = visible
      .map((m) => {
        const isHighlighted = m.id === state.selectedLeaderId;
        const privBlock =
          m.visibilityTier === 'member'
            ? `<div class="member-priv-box is-unlocked">
                <strong>Member-Only Cover:</strong> ${escapeHtml(m.deputisingStatus)} (&plusmn;${m.deputisingRadiusMiles} mi) &bull; Peer visits: ${m.peerVisitOpen ? 'Open' : 'By request'}<br />
                <span>${escapeHtml(m.memberContact)}</span>
              </div>`
            : `<div class="member-priv-box">
                <strong>Public View:</strong> Group: ${escapeHtml(m.publicGroups)} &bull; <em>Sign in as a Scotland Sings member to view deputising cover &amp; direct contact.</em>
              </div>`;

        return `
          <article class="member-card ${isHighlighted ? 'is-highlighted' : ''}" data-leader-card="${escapeHtml(m.id)}">
            <div class="member-top">
              <div>
                <h3 class="member-name">${escapeHtml(m.name)}</h3>
                <div class="member-loc">${escapeHtml(m.town)} &bull; Outcode <code>${escapeHtml(m.outcode)}</code> &bull; ${escapeHtml(m.experience)}</div>
              </div>
              <span class="badge ${m.visibilityTier === 'member' ? 'badge-magenta' : 'badge-teal'}">${escapeHtml(m.outcode)}</span>
            </div>
            <p class="member-bio">${escapeHtml(m.bio)}</p>
            <div class="tag-row">
              ${m.genres.map((g) => `<span class="tag">${escapeHtml(g)}</span>`).join('')}
              ${m.skills.slice(0, 2).map((s) => `<span class="tag tag-skill">${escapeHtml(s)}</span>`).join('')}
            </div>
            ${privBlock}
          </article>
        `;
      })
      .join('');
  }

  renderScotlandMap(visible);
}

function initDirectoryControls() {
  populateDirectoryFilters();

  const updateRoleUi = (role) => {
    state.viewerRole = role;
    const isMember = role === 'member';
    el('rolePublicBtn').classList.toggle('is-active', !isMember);
    el('rolePublicBtn').setAttribute('aria-pressed', !isMember ? 'true' : 'false');
    el('roleMemberBtn').classList.toggle('is-active', isMember);
    el('roleMemberBtn').setAttribute('aria-pressed', isMember ? 'true' : 'false');

    const depCheck = el('deputisingOnlyCheck');
    const depLabel = el('deputisingCheckLabel');
    depCheck.disabled = !isMember;
    if (!isMember) depCheck.checked = false;
    depLabel.classList.toggle('is-disabled', !isMember);

    el('rbacExplanation').textContent = isMember
      ? 'Logged-In Network Member View (Authenticated): unlocks deputising cover availability, radius, peer-visit openness, and verified member contact while still hiding home street addresses.'
      : 'Public View (Unauthenticated): shows biography, skills, genres & district outcode only. Direct contact & deputising cover availability stay strictly hidden.';

    renderDirectory();
  };

  el('rolePublicBtn').addEventListener('click', () => updateRoleUi('public'));
  el('roleMemberBtn').addEventListener('click', () => updateRoleUi('member'));

  ['searchLeadersInput', 'regionSelect', 'experienceSelect', 'genreSelect', 'deputisingOnlyCheck'].forEach((id) => {
    el(id).addEventListener('input', renderDirectory);
    el(id).addEventListener('change', renderDirectory);
  });

  el('plotPostcodeBtn').addEventListener('click', () => {
    const raw = el('testPostcodeInput').value;
    const res = extractScottishOutcode(raw);
    const out = el('postcodeGuardOutput');
    if (res.ok) {
      state.customPin = res;
      out.className = 'guard-result is-ok';
      out.textContent = `MAPPED -> Outcode ${res.outcode} (${res.region}, hub: ${res.hub}) | privacyStripped: ${res.privacyStripped} | fullPostcodeStored: ${res.fullPostcodeStored}`;
      renderDirectory();
    } else {
      state.customPin = null;
      out.className = 'guard-result is-err';
      out.textContent = `BLOCKED [${res.code}]: ${res.message}`;
      renderDirectory();
    }
  });

  el('exportDirectoryCsvBtn').addEventListener('click', () => {
    const visible = filterSongLeaders(ILLUSTRATIVE_SONG_LEADERS, getCurrentFilters(), state.viewerRole);
    const csv = buildDirectoryCsv(visible, state.viewerRole);
    const fb = el('csvExportFeedback');
    fb.style.display = 'block';
    fb.className = 'guard-result is-ok';
    fb.textContent = `OWASP-Safe CSV generated (${visible.length} rows, ${state.viewerRole.toUpperCase()} RBAC columns only, ${csv.length} bytes). Preview: ${csv.split('\r\n')[0]}`;
  });

  renderDirectory();
}

function renderEvents() {
  const filter = el('eventStatusFilter').value;
  const filtered = state.events.filter((ev) => {
    if (filter === 'all') return true;
    if (filter === 'pending') return ev.moderationState === 'pending';
    return ev.status === filter && ev.moderationState === 'published';
  });

  const pendingCount = state.events.filter((e) => e.moderationState === 'pending').length;
  el('eventsCountMeta').textContent = `${state.events.length} EVENTS • ${pendingCount} PENDING MODERATION`;

  const tbody = el('eventsTableBody');
  tbody.innerHTML = filtered
    .map((ev) => {
      const badgeCls =
        ev.moderationState === 'pending'
          ? 'badge-amber'
          : ev.moderationState === 'changes_requested'
            ? 'badge-magenta'
            : ev.status === 'past'
              ? 'badge-teal'
              : 'badge-gold';
      const badgeText =
        ev.moderationState === 'pending'
          ? 'Pending Review'
          : ev.moderationState === 'changes_requested'
            ? 'Edit Requested'
            : ev.status === 'past'
              ? 'Past Archive'
              : 'Published';

      const feeStr = ev.nonMemberPriceGbp === 0 ? 'Free' : `£0 mem / £${ev.nonMemberPriceGbp}`;
      const modBtn =
        ev.moderationState === 'pending'
          ? `<button type="button" class="btn btn-sm mod-approve-btn" data-id="${escapeHtml(ev.id)}">Approve</button>`
          : `<span style="font-size:11.8px;color:var(--ink-600);">${escapeHtml(ev.submittedBy)}</span>`;

      return `
        <tr>
          <td><strong>${escapeHtml(ev.title)}</strong><br /><span style="font-size:11.8px;color:var(--ink-600);">${escapeHtml(ev.location)} &bull; ${escapeHtml(ev.programme)}</span></td>
          <td class="num">${escapeHtml(ev.date)}</td>
          <td><span class="badge ${badgeCls}">${badgeText}</span></td>
          <td class="num">${feeStr}</td>
          <td>${modBtn}</td>
        </tr>
      `;
    })
    .join('');

  tbody.querySelectorAll('.mod-approve-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      state.events = state.events.map((ev) => (ev.id === id ? transitionModerationState(ev, 'approve') : ev));
      renderEvents();
    });
  });
}

function renderStripeEstimate() {
  const unitPriceGbp = Math.max(0, Number(el('stripePriceInput').value) || 0);
  const quantity = Math.max(1, Math.min(20, Math.floor(Number(el('stripeQtyInput').value) || 1)));
  const isScotlandSingsMember = el('stripeMemberFreeCheck').checked;
  const res = calculateStripeBookingTotals({ unitPriceGbp, quantity, isScotlandSingsMember, stripeCharityRate: true });
  el('stripeSummaryBox').textContent = `Booking Total: £${res.grossGbp.toFixed(2)} | Stripe Processing: £${res.stripeFeeGbp.toFixed(2)} | Net to Love Music: £${res.netToLoveMusicGbp.toFixed(2)} (${res.rateApplied})`;
}

function initEventsAndProgrammes() {
  el('eventStatusFilter').addEventListener('change', renderEvents);

  el('submitEventForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = el('newEventTitle').value.trim();
    const location = el('newEventOutcode').value.trim();
    const date = el('newEventDate').value.trim();
    const fee = Math.max(0, Number(el('newEventFee').value) || 0);

    const piiCheck = validateSubmissionPayload({ title, location, date }, { mode: 'public' });
    const fb = el('submitEventFeedback');
    fb.style.display = 'block';
    if (!piiCheck.ok) {
      fb.className = 'guard-result is-err';
      fb.textContent = `BLOCKED BEFORE MODERATION QUEUE: ${piiCheck.findings.map((f) => `${f.code} (${f.detail})`).join('; ')}`;
      return;
    }

    const newItem = {
      id: `EVT-SUB-${state.events.length + 1}`,
      title,
      status: 'forthcoming',
      moderationState: 'pending',
      date,
      location,
      audience: 'Scotland Sings Network Members',
      memberPriceGbp: 0,
      nonMemberPriceGbp: fee,
      programme: 'Regional Events Support',
      submittedBy: 'Network Member Submission'
    };
    state.events = [newItem, ...state.events];
    fb.className = 'guard-result is-ok';
    fb.textContent = `QUEUED [${newItem.id}]: Held in "Pending Moderation" until approved by Love Music staff. Confirmation email queued.`;
    renderEvents();
  });

  ['stripePriceInput', 'stripeQtyInput', 'stripeMemberFreeCheck'].forEach((id) => {
    el(id).addEventListener('input', renderStripeEstimate);
    el(id).addEventListener('change', renderStripeEstimate);
  });

  el('programmesGrid').innerHTML = PROGRAMMES.map(
    (p) => `
      <article class="programme-card">
        <h4>${escapeHtml(p.title)}</h4>
        <p>${escapeHtml(p.summary)}</p>
        <div class="tag-row">
          ${p.linkedResources.map((r) => `<span class="tag">${escapeHtml(r)}</span>`).join('')}
        </div>
        <div style="font-size:11.6px;color:var(--ink-600);"><strong>Collaborators:</strong> ${escapeHtml(p.collaborators)}</div>
      </article>
    `
  ).join('');

  renderEvents();
  renderStripeEstimate();
}

function renderCarbonAudit() {
  const monthlyPageviews = Number(el('monthlyViewsRange').value) || 6000;
  const greenHosted = el('greenHostCheck').checked;
  el('monthlyViewsLabel').textContent = monthlyPageviews.toLocaleString('en-GB');

  const current = calculateSwdV4Carbon({
    bytesPerPage: LIVE_SITE_AUDIT.homepagePayloadBytes.estimatedTotalBytes,
    monthlyPageviews,
    greenHosted
  });
  const proposed = calculateSwdV4Carbon({
    bytesPerPage: LIVE_SITE_AUDIT.proposedTargetBytes.totalBytes,
    monthlyPageviews,
    greenHosted
  });

  const savedPct = Math.round(((current.gramsPerFirstView - proposed.gramsPerFirstView) / current.gramsPerFirstView) * 1000) / 10;
  const maxG = Math.max(current.gramsPerFirstView * 1.1, 0.1);
  const wCurrent = Math.max(28, Math.round((current.gramsPerFirstView / maxG) * 305));
  const wProposed = Math.max(28, Math.round((proposed.gramsPerFirstView / maxG) * 305));

  el('carbonChartSvg').innerHTML = `
    <text x="12" y="22" fill="#0f2430" font-size="12" font-weight="700" font-family="Segoe UI, sans-serif">SWD v4 First-View Emissions (g CO2e / pageview) &amp; Page Transfer</text>

    <text x="12" y="54" fill="#2c4350" font-size="11.5" font-weight="700" font-family="Segoe UI, sans-serif">Current sing.lovemusic.org.uk (HighendWP + WPBakery • ${current.kbPerPage.toFixed(1)} kB)</text>
    <rect x="12" y="62" width="${wCurrent}" height="28" rx="5" fill="#990c5e" />
    <text x="${wCurrent + 20}" y="81" fill="#990c5e" font-size="12" font-weight="800" font-family="ui-monospace, Consolas, monospace">${current.gramsPerFirstView.toFixed(3)} g CO2e (Grade ${current.rating})</text>

    <text x="12" y="122" fill="#2c4350" font-size="11.5" font-weight="700" font-family="Segoe UI, sans-serif">Proposed scotlandsings.org.uk (Custom WP Block Theme • ${proposed.kbPerPage.toFixed(1)} kB)</text>
    <rect x="12" y="130" width="${wProposed}" height="28" rx="5" fill="#015472" />
    <text x="${wProposed + 20}" y="149" fill="#015472" font-size="12" font-weight="800" font-family="ui-monospace, Consolas, monospace">${proposed.gramsPerFirstView.toFixed(3)} g CO2e (Grade ${proposed.rating})</text>

    <rect x="12" y="172" width="516" height="24" rx="5" fill="#fdf6d3" stroke="#d9c66c" />
    <text x="270" y="188" text-anchor="middle" fill="#0f2430" font-size="11.5" font-weight="700" font-family="Segoe UI, sans-serif">Carbon Reduction: &minus;${savedPct}% per view &bull; Annual Emissions: ${current.annualKgCo2.toFixed(2)} kg &rarr; ${proposed.annualKgCo2.toFixed(2)} kg CO2e</text>
  `;

  el('carbonSummaryBox').textContent = `Annual (${(monthlyPageviews * 12).toLocaleString('en-GB')} views/yr, ${greenHosted ? '34SP renewable host' : 'grid avg'}): ${current.annualKgCo2.toFixed(2)} kg -> ${proposed.annualKgCo2.toFixed(2)} kg CO2e (-${savedPct}% | Grade ${current.rating} -> ${proposed.rating}).`;
}

function initAuditTab() {
  el('monthlyViewsRange').addEventListener('input', renderCarbonAudit);
  el('greenHostCheck').addEventListener('change', renderCarbonAudit);
  renderCarbonAudit();

  el('paletteAuditBody').innerHTML = BRAND_PALETTE_AUDIT.map(
    (row) => `
      <tr>
        <td><strong>${escapeHtml(row.token)}</strong><br /><span style="font-size:11.6px;color:var(--ink-600);">${escapeHtml(row.role)}</span></td>
        <td>
          <span class="swatch" style="background:${row.liveHex};"></span><code>${row.liveHex}</code><br />
          <span class="badge ${row.livePassAA ? 'badge-teal' : 'badge-magenta'}">${row.liveRatio.toFixed(2)}:1 ${row.livePassAA ? 'PASS AA' : 'FAIL AA'}</span>
        </td>
        <td>
          <span class="swatch" style="background:${row.calibratedHex};"></span><code>${row.calibratedHex}</code>
          ${row.background !== '#ffffff' ? `<span style="font-size:11px;">on ${row.background}</span>` : ''}
        </td>
        <td class="num"><span class="badge badge-teal">${row.calibratedRatio.toFixed(2)}:1 ${row.calibratedGrade}</span></td>
      </tr>
    `
  ).join('');
}

function renderBudget() {
  const b = calculateProposalBudget({
    includePhase2GroupsFinder: el('optPhase2Check').checked,
    includeGaelicUiPack: el('optGaelicCheck').checked,
    slaTier: el('slaTierSelect').value
  });

  el('budgetSummaryBox').innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Commercial Line Item (Sec. 14 &amp; 15)</th>
          <th class="num">Fee (GBP)</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>Core Website Redesign, Member DB, Postcode Map, Events/Stripe &amp; Content Migration (20d @ &pound;600/d)</td><td class="num">&pound;${b.coreFixedGbp.toLocaleString('en-GB')}.00</td></tr>
        ${b.phase2Gbp ? `<tr><td>Optional Phase 2: Public Singing-Group Finder Architecture (3d)</td><td class="num">&pound;${b.phase2Gbp.toLocaleString('en-GB')}.00</td></tr>` : ''}
        ${b.gaelicGbp ? `<tr><td>Optional Bilingual Gaelic (Gàidhlig) Navigation &amp; UI String Pack (1d)</td><td class="num">&pound;${b.gaelicGbp.toLocaleString('en-GB')}.00</td></tr>` : ''}
        <tr><td><strong>Total One-Time Project Fee (Outside UK VAT Scope &mdash; &pound;0 Supplier UK VAT)</strong></td><td class="num"><strong>&pound;${b.oneTimeTotalGbp.toLocaleString('en-GB')}.00</strong></td></tr>
        <tr><td>Headroom Remaining Below &pound;15,000 Ceiling (vs. UK VAT Agency Net Cap &pound;${b.ukAgencyNetAtCap.toLocaleString('en-GB')})</td><td class="num"><span class="badge badge-teal">&pound;${b.headroomBelowCapGbp.toLocaleString('en-GB')} (${b.headroomPct}%)</span></td></tr>
        <tr><td>Selected Ongoing Maintenance: ${escapeHtml(b.slaLabel)}</td><td class="num">&pound;${b.slaAnnualGbp.toLocaleString('en-GB')}/yr</td></tr>
        <tr><td>Direct Third-Party Pass-Through (34SP green host, .org.uk domain, Plausible &mdash; 0% markup)</td><td class="num">~&pound;${b.thirdPartyAnnualEstimateGbp}/yr</td></tr>
        <tr><td>Out-of-Scope Ad-Hoc Development Rate (Written Approval Only)</td><td class="num">&pound;${b.outOfScopeHourlyGbp}/hr</td></tr>
      </tbody>
    </table>
    <div style="margin-top:8px;font-size:12px;color:var(--ink-600);">
      <strong>Payment Schedule (&pound;0 Upfront):</strong> ${b.paymentSchedule.map((m) => `${m.milestone}: &pound;${m.amountGbp.toLocaleString('en-GB')}`).join(' &bull; ')}
    </div>
  `;
}

function initDeliveryAndGuards() {
  ['optPhase2Check', 'optGaelicCheck', 'slaTierSelect'].forEach((id) => {
    el(id).addEventListener('change', renderBudget);
  });
  renderBudget();

  el('roadmapTableBody').innerHTML = DELIVERY_STAGES.map(
    (s) => `
      <tr>
        <td class="num"><strong>${s.stage}</strong></td>
        <td style="white-space:nowrap;">${escapeHtml(s.weeks)}</td>
        <td><strong>${escapeHtml(s.title)}</strong></td>
        <td>${escapeHtml(s.charityInput)}</td>
      </tr>
    `
  ).join('');

  const runPathCheck = () => {
    const res = validateMigrationPath(el('pathGuardInput').value);
    const out = el('pathGuardOutput');
    if (res.ok) {
      out.className = 'guard-result is-ok';
      out.textContent = `ALLOW [${res.code}]: 301 -> ${res.targetUrl}`;
    } else {
      out.className = 'guard-result is-err';
      out.textContent = `BLOCKED [${res.code}]: ${res.reason}`;
    }
  };
  el('testPathBtn').addEventListener('click', runPathCheck);
  document.querySelectorAll('.path-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      el('pathGuardInput').value = btn.getAttribute('data-path');
      runPathCheck();
    });
  });
  runPathCheck();

  const showPiiResult = (label, payload) => {
    const res = validateSubmissionPayload(payload, { mode: 'public' });
    const out = el('piiGuardOutput');
    if (res.ok) {
      out.className = 'guard-result is-ok';
      out.textContent = `PASS (${label}): 0 public PII leaks (${res.visitedNodes} nodes checked).`;
    } else {
      out.className = 'guard-result is-err';
      out.textContent = `BLOCKED (${label}): ${res.findings.map((f) => `${f.code} at ${f.path}`).join(' | ')}`;
    }
  };

  el('testPiiCleanBtn').addEventListener('click', () =>
    showPiiResult('Clean Public Profile', { name: 'Mairi MacLeod', outcode: 'EH1', bio: 'Community choir leader in Leith.' })
  );
  el('testPiiLeakBtn').addEventListener('click', () =>
    showPiiResult('Leaked Contact + Full Postcode', { name: 'Leader', bio: 'Call 07700 900123 or visit EH1 3DG / test@example.org' })
  );
  el('testProtoBtn').addEventListener('click', () => {
    const bad = JSON.parse('{"__proto__":{"isAdmin":true},"name":"Probe"}');
    showPiiResult('Prototype Pollution', bad);
  });
}

initTabs();
initDirectoryControls();
initEventsAndProgrammes();
initAuditTab();
initDeliveryAndGuards();
