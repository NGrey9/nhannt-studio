import {
  AUDIENCE_PATHWAYS,
  LUND_DIVISIONS,
  LEGACY_REDIRECT_MAP,
  EMPIRICAL_AUDIT_METRICS,
  WCAG_CONTRAST_CHECKS,
  searchLundCorpus,
  highlightSafeExcerpt,
  enforcePrivacyBoundary,
  resolveLegacyRedirect,
  buildLundGeoJsonLd,
  escapeHtml
} from './engine.mjs';

let activeTab = 'home';
let activeAudience = 'clients';

function $(id) { return document.getElementById(id); }

function setTab(tabId) {
  activeTab = tabId;
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const on = btn.dataset.tab === tabId;
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  document.querySelectorAll('.panel').forEach((p) => {
    p.classList.toggle('is-active', p.id === `panel-${tabId}`);
  });
}

function renderAudience(id) {
  activeAudience = id;
  const item = AUDIENCE_PATHWAYS.find((a) => a.id === id) || AUDIENCE_PATHWAYS[0];
  document.querySelectorAll('.aud-btn').forEach((b) => {
    b.setAttribute('aria-pressed', b.dataset.aud === item.id ? 'true' : 'false');
  });
  $('pathway-eyebrow').textContent = item.eyebrow;
  $('pathway-title').textContent = item.headline;
  $('pathway-summary').textContent = item.summary;
  $('pathway-list').innerHTML = item.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('');
  const pBtn = $('pathway-primary');
  const sBtn = $('pathway-secondary');
  pBtn.textContent = item.primaryCta.label;
  pBtn.onclick = () => {
    setTab(item.primaryCta.tab);
    if (item.primaryCta.tab === 'privacy' && item.primaryCta.focus === 'donate') {
      $('donor-section')?.scrollIntoView({ behavior: 'auto' });
    }
  };
  sBtn.textContent = item.secondaryCta.label;
  sBtn.onclick = () => {
    setTab(item.secondaryCta.tab);
    if (item.secondaryCta.tab === 'search' && item.secondaryCta.filter) {
      $('search-type').value = item.secondaryCta.filter;
      runSearch();
    }
  };
}

function renderDivisions() {
  $('divisions-grid').innerHTML = LUND_DIVISIONS.map((d) => `
    <article class="card">
      <span class="tag">${escapeHtml(d.tag)}</span>
      <span class="tag tag-safe" style="margin-left:6px;">Zero-Tracking Route</span>
      <h3>${escapeHtml(d.name)}</h3>
      <p>${escapeHtml(d.summary)}</p>
      <div class="mono-url">${escapeHtml(d.route)}</div>
      <ul class="chip-list">
        ${d.programs.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
      </ul>
    </article>
  `).join('');
}

function runSearch() {
  const q = $('search-input').value;
  const type = $('search-type').value;
  const division = $('search-division').value;
  const t0 = performance.now();
  const out = searchLundCorpus(q, { type, division });
  const ms = Math.max(0.1, performance.now() - t0).toFixed(1);

  $('search-stats').textContent = `${out.total} indexed match${out.total === 1 ? '' : 'es'} across Pages, Blog Posts & Full-Text PDFs (${ms} ms · $0/mo recurring search cost)`;
  if (out.results.length === 0) {
    $('search-results').innerHTML = `
      <div class="result-item">
        <h3>No exact matches found for "${escapeHtml(q)}"</h3>
        <p>Try broader Vermont service terms such as <strong>adoption</strong>, <strong>referral</strong>, <strong>Kids-A-Part</strong>, <strong>FY26</strong>, or <strong>privacy PDF</strong>.</p>
      </div>`;
    return;
  }

  $('search-results').innerHTML = out.results.map((doc) => {
    const badgeClass = doc.type === 'PDF' ? 'tag-warn' : doc.type === 'Blog' ? '' : 'tag-safe';
    return `
      <article class="result-item">
        <div class="result-top">
          <span class="tag ${badgeClass}">${escapeHtml(doc.type)}</span>
          <span class="tag">${escapeHtml(doc.division)}</span>
          <span class="mono-url">${escapeHtml(doc.url)}</span>
          <span style="font-size:0.76rem;color:var(--muted);margin-left:auto;">Updated ${escapeHtml(doc.updated)}</span>
        </div>
        <h3>${highlightSafeExcerpt(doc.title, doc.matchedTerms)}</h3>
        <p>${highlightSafeExcerpt(doc.excerpt, doc.matchedTerms)}</p>
      </article>`;
  }).join('');
}

function runReferralSimulation(ev) {
  ev.preventDefault();
  const payload = {
    division: $('ref-division').value,
    clientName: $('ref-name').value,
    dob: $('ref-dob').value,
    phone: $('ref-phone').value,
    email: $('ref-email').value,
    referralReason: $('ref-reason').value
  };
  const decision = enforcePrivacyBoundary('/referrals/confidential/', 'referral_form_submit', payload);
  $('referral-log').textContent = JSON.stringify(decision, null, 2);
  $('referral-status').innerHTML = `
    <div class="banner-safe">
      <strong>Privacy Gate Enforced (Section 5.12 &amp; Section 6):</strong>
      Routed directly to Lund-approved secure intake endpoint. <strong>0 bytes</strong> sent to GA4, Meta Pixel, or session replay;
      <code>${decision.strippedFields.length}</code> sensitive fields isolated from all telemetry.
    </div>`;
}

function runDonorSimulation(ev) {
  ev.preventDefault();
  const payload = {
    amountTier: $('don-tier').value,
    campaign: $('don-campaign').value,
    email: $('don-email').value
  };
  const decision = enforcePrivacyBoundary('/give/', 'donation_cta_click', payload);
  $('donor-log').textContent = JSON.stringify(decision, null, 2);
  $('donor-status').innerHTML = `
    <div class="banner-safe">
      <strong>Blackbaud Embed Sandbox + Sanitized Analytics:</strong>
      Public aggregate event logged to Lund-owned analytics with <strong>${decision.strippedFields.length}</strong> PII field(s) automatically stripped (<code>${escapeHtml(decision.strippedFields.join(', ') || 'none')}</code>).
    </div>`;
}

function renderRedirectsAndGeo() {
  $('redirect-tbody').innerHTML = LEGACY_REDIRECT_MAP.map((r) => `
    <tr>
      <td><code>${escapeHtml(r.from)}</code></td>
      <td><span class="tag tag-safe">${r.status}</span></td>
      <td><code>${escapeHtml(r.to)}</code></td>
      <td>${escapeHtml(r.reason)}</td>
    </tr>`).join('');

  $('geo-jsonld').textContent = buildLundGeoJsonLd();
}

function testRedirect() {
  const input = $('redirect-input').value;
  const res = resolveLegacyRedirect(input);
  $('redirect-out').textContent = JSON.stringify(res, null, 2);
}

function renderAuditAndWcag() {
  $('audit-tbody').innerHTML = EMPIRICAL_AUDIT_METRICS.map((m) => `
    <tr>
      <td><strong>${escapeHtml(m.metric)}</strong></td>
      <td>${escapeHtml(m.current)}</td>
      <td>${escapeHtml(m.target)}</td>
      <td><span class="tag tag-safe">${escapeHtml(m.delta)}</span></td>
    </tr>`).join('');

  $('wcag-tbody').innerHTML = WCAG_CONTRAST_CHECKS.map((w) => `
    <tr>
      <td>${escapeHtml(w.label)}</td>
      <td><span class="swatch" style="background:${w.fg};"></span><code>${w.fg}</code> on <span class="swatch" style="background:${w.bg};"></span><code>${w.bg}</code></td>
      <td><strong>${w.ratio}:1</strong></td>
      <td><span class="tag tag-safe">${w.passAAA ? 'AAA PASS' : 'AA PASS'}</span></td>
    </tr>`).join('');
}

function init() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab));
  });
  $('header-referral-btn').addEventListener('click', () => setTab('privacy'));
  $('header-search-btn').addEventListener('click', () => {
    setTab('search');
    $('search-input').focus();
  });

  document.querySelectorAll('.aud-btn').forEach((b) => {
    b.addEventListener('click', () => renderAudience(b.dataset.aud));
  });

  $('search-input').addEventListener('input', runSearch);
  $('search-type').addEventListener('change', runSearch);
  $('search-division').addEventListener('change', runSearch);
  document.querySelectorAll('.pill-q').forEach((p) => {
    p.addEventListener('click', () => {
      $('search-input').value = p.dataset.q;
      $('search-type').value = p.dataset.type || 'All';
      $('search-division').value = 'All';
      runSearch();
    });
  });

  $('referral-form').addEventListener('submit', runReferralSimulation);
  $('donor-form').addEventListener('submit', runDonorSimulation);
  $('redirect-btn').addEventListener('click', testRedirect);
  document.querySelectorAll('.pill-redir').forEach((p) => {
    p.addEventListener('click', () => {
      $('redirect-input').value = p.dataset.path;
      testRedirect();
    });
  });

  renderAudience('clients');
  renderDivisions();
  runSearch();
  renderRedirectsAndGeo();
  testRedirect();
  renderAuditAndWcag();

  // Pre-populate live privacy boundary proof on initial load
  $('referral-log').textContent = JSON.stringify(
    enforcePrivacyBoundary('/referrals/confidential/', 'referral_form_submit', {
      division: 'Clinical Treatment Services',
      clientName: 'Sample Client (Simulated)',
      dob: '1994-05-12',
      phone: '802-555-0199'
    }),
    null,
    2
  );
  $('donor-log').textContent = JSON.stringify(
    enforcePrivacyBoundary('/give/', 'donation_cta_click', {
      amountTier: '$100 Monthly Sustainer',
      campaign: 'Vermont Family Strengthening Fund',
      email: 'donor-sample@example.org'
    }),
    null,
    2
  );
}

init();
