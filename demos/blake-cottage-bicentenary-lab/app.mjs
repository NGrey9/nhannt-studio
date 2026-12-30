import {
  COTTAGE_ROOMS,
  DELIVERY_DAG,
  MERCH_BUNDLES,
  MERCH_CHANNELS,
  NLHF_COMPLIANCE_ITEMS,
  PRESS_STAGES,
  SURVEY_COHORTS,
  buildSafeAudienceCsv,
  esc,
  forecastMerchIncome,
  runAaaAudit,
  scrubSupporterPii,
  validateDeliveryDag,
  validateVaultPath,
  wilsonCI,
} from './engine.mjs';

let activeRoomId = COTTAGE_ROOMS[0].id;
let activeMode = 'online';
let activeStage = 1;

function initTabs() {
  const btns = [...document.querySelectorAll('.tab-btn')];
  const panels = [...document.querySelectorAll('.tab-panel')];
  for (const btn of btns) {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      for (const b of btns) {
        const isAct = b === btn;
        b.classList.toggle('is-active', isAct);
        b.setAttribute('aria-selected', String(isAct));
      }
      for (const p of panels) {
        p.classList.toggle('is-active', p.id === targetId);
      }
    });
  }
}

function renderCottageSvg() {
  const wrap = document.getElementById('cottage-svg-wrap');
  const rects = COTTAGE_ROOMS.map((r) => {
    const active = r.id === activeRoomId;
    const fill = active ? '#7A1F2B' : '#FAF8F5';
    const stroke = active ? '#1D181A' : '#7A1F2B';
    const titleFill = active ? '#FFFFFF' : '#16161A';
    const subFill = active ? '#F5E7E9' : '#3C3A38';
    const { x, y, w, h } = r.svgRect;
    return `
      <g class="room-hotspot" data-room="${esc(r.id)}" tabindex="0" role="button" aria-label="Select ${esc(r.name)}">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 2.5 : 1.5}" />
        <text x="${x + 12}" y="${y + 28}" fill="${titleFill}" font-family="Georgia, serif" font-size="13.5" font-weight="700">${esc(r.shortLabel)}</text>
        <text x="${x + 12}" y="${y + 48}" fill="${subFill}" font-family="Consolas, monospace" font-size="10.5">${active ? 'SELECTED SPACE' : 'CLICK TO EXPLORE'}</text>
        <text x="${x + 12}" y="${y + h - 16}" fill="${subFill}" font-family="Segoe UI, Arial, sans-serif" font-size="10.5">${esc(r.id === 'printing-room' ? 'BLAM Rolling Press (2025)' : r.id === 'bread-oven' ? '18th-c. Working Hearth' : r.id === 'parlour-harmonium' ? 'Ginsberg Harmonium & Library' : r.id === 'study-writing' ? 'Milton & Jerusalem (Remote Access)' : 'Grade II Wall & Blake 200 Events')}</text>
      </g>`;
  }).join('');

  wrap.innerHTML = `
    <svg viewBox="0 0 640 288" role="img" aria-label="Interactive five-room schematic plan of Blake Cottage, Felpham">
      <rect x="0" y="0" width="640" height="288" fill="#FFFFFF" />
      <rect x="10" y="10" width="620" height="268" rx="10" fill="#F4F0EA" stroke="#C8C2B8" stroke-width="1.2" />
      ${rects}
    </svg>`;

  for (const g of wrap.querySelectorAll('.room-hotspot')) {
    const activate = () => {
      activeRoomId = g.getAttribute('data-room');
      document.getElementById('room-select').value = activeRoomId;
      renderExplorer();
    };
    g.addEventListener('click', activate);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  }
}

function renderExplorer() {
  renderCottageSvg();
  const room = COTTAGE_ROOMS.find((r) => r.id === activeRoomId) || COTTAGE_ROOMS[0];
  const panel = document.getElementById('room-detail-panel');

  const modeBadge = activeMode === 'kiosk'
    ? '<span class="badge ochre">DISCREET GRADE II* QR / NFC MODE (LBC-SAFE)</span>'
    : activeMode === 'schools'
      ? '<span class="badge navy">UK NATIONAL CURRICULUM KS2&ndash;KS4 MODE</span>'
      : '<span class="badge teal">ONLINE IMMERSIVE VISITOR MODE</span>';

  const modeCopy = activeMode === 'kiosk'
    ? `<li class="ochre"><strong>Historic England &amp; Manorwood LBC Boundary:</strong> ${esc(room.lbcConstraint)}</li>`
    : activeMode === 'schools'
      ? `<li class="navy"><strong>Classroom Enquiry Prompt:</strong> ${esc(room.ksPrompt)}</li>`
      : `<li class="teal"><strong>Guided Audio / Transcript Script:</strong> ${esc(room.visitorScript)}</li>`;

  const platesHtml = room.archivePlates.map((pl) =>
    `<li class="navy"><strong>${esc(pl.ref)}:</strong> ${esc(pl.title)} (<span class="mono">${esc(pl.url)}</span>)</li>`
  ).join('');

  panel.innerHTML = `
    ${modeBadge}
    <h3>${esc(room.name)}</h3>
    <ul class="detail-list">
      <li><strong>1800&ndash;1803 Historic Context:</strong> ${esc(room.eraRole)}</li>
      <li class="teal"><strong>2027 Physical Heritage Anchor:</strong> ${esc(room.physicalAnchor)}</li>
      ${modeCopy}
      ${platesHtml}
    </ul>`;
}

function renderMerch() {
  const channelId = document.getElementById('channel-select').value;
  const bundleId = document.getElementById('bundle-select').value;
  const monthlyVisitors = Number(document.getElementById('visitors-range').value);
  const conversionPct = Number(document.getElementById('conv-range').value);
  const giftAidOptInPct = Number(document.getElementById('giftaid-range').value);
  const minN = Number(document.getElementById('min-n-select').value);

  document.getElementById('visitors-val').textContent = monthlyVisitors.toLocaleString('en-GB');
  document.getElementById('conv-val').textContent = `${conversionPct.toFixed(1)}%`;
  document.getElementById('giftaid-val').textContent = `${giftAidOptInPct}%`;

  const f = forecastMerchIncome({ channelId, bundleId, monthlyVisitors, conversionPct, giftAidOptInPct });
  document.getElementById('gsites-embed-code').textContent = `<!-- Paste into www.blakecottage.org (Google Sites -> Embed -> Embed code) -->\n${f.embedSnippet}`;

  document.getElementById('merch-summary-panel').innerHTML = `
    <span class="badge claret">ILLUSTRATIVE CHARITY INCOME &amp; HMRC GIFT AID FORECAST</span>
    <div class="stat-grid">
      <div class="stat-box">
        <span class="stat-k">Monthly Shop Orders</span>
        <strong class="stat-v">${esc(f.monthlyOrders.toLocaleString('en-GB'))}</strong>
      </div>
      <div class="stat-box">
        <span class="stat-k">Net Merch Income / Mo</span>
        <strong class="stat-v claret">&pound;${esc(f.netMerchMonthly.toLocaleString('en-GB'))}</strong>
      </div>
      <div class="stat-box">
        <span class="stat-k">Voluntary Donations + 25% Gift Aid</span>
        <strong class="stat-v teal">&pound;${esc((f.voluntaryDonationMonthly + f.hmrcGiftAidUpliftMonthly).toLocaleString('en-GB'))}/mo</strong>
      </div>
      <div class="stat-box">
        <span class="stat-k">Projected 12-Mo Total Net</span>
        <strong class="stat-v navy">&pound;${esc(f.bicentenary12MoNet.toLocaleString('en-GB'))}</strong>
      </div>
    </div>
    <ul class="detail-list">
      <li><strong>PCI &amp; Platform Fit:</strong> ${esc(f.channel.pciScope)} &mdash; ${esc(f.channel.googleSitesFit)}.</li>
      <li class="teal"><strong>HMRC Gift Aid Separation:</strong> Gross sales (&pound;${esc(f.grossMerchMonthly.toLocaleString('en-GB'))}/mo, COGS &pound;${esc(f.cogsMonthly.toLocaleString('en-GB'))}, fees &pound;${esc(f.paymentFeesMonthly.toLocaleString('en-GB'))}) stay strictly non-Gift-Aid; optional voluntary JustGiving top-ups (&pound;${esc(f.voluntaryDonationMonthly)}/mo) unlock &pound;${esc(f.hmrcGiftAidUpliftMonthly)}/mo HMRC Gift Aid (+25%).</li>
      <li class="navy"><strong>Included Catalogue SKUs:</strong> ${esc(f.bundle.items.join(' | '))}</li>
    </ul>`;

  const tbody = document.getElementById('cohort-tbody');
  tbody.innerHTML = SURVEY_COHORTS.map((c) => {
    const ci = wilsonCI(c.engaged, c.total, minN);
    return `
      <tr>
        <td><strong>${esc(c.label)}</strong></td>
        <td>${ci.suppressed ? '<em>SUPPRESSED</em>' : `${esc(c.engaged)} / ${esc(c.total)}`}</td>
        <td><code>${esc(ci.label)}</code></td>
        <td><span class="badge ${ci.suppressed ? 'soft-claret' : 'soft-teal'}">${ci.suppressed ? 'MASKED (n<' + esc(minN) + ')' : 'PUBLISHED'}</span></td>
        <td>${esc(c.note.replace(/\r?\n/g, ' '))}</td>
      </tr>`;
  }).join('');
}

function renderPressLab() {
  const strip = document.getElementById('press-stage-strip');
  strip.innerHTML = PRESS_STAGES.map((st) => `
    <button type="button" class="stage-btn ${st.step === activeStage ? 'is-active' : ''}" data-step="${st.step}">
      Step ${st.step}: ${esc(st.title)}
    </button>`).join('');

  for (const btn of strip.querySelectorAll('.stage-btn')) {
    btn.addEventListener('click', () => {
      activeStage = Number(btn.getAttribute('data-step'));
      renderPressLab();
    });
  }

  const cur = PRESS_STAGES.find((s) => s.step === activeStage) || PRESS_STAGES[0];
  document.getElementById('press-stage-detail').innerHTML = `
    <span class="badge teal">STAGE ${esc(cur.step)} OF 5 &bull; ${esc(cur.actor.toUpperCase())}</span>
    <h3>${esc(cur.title)}</h3>
    <ul class="detail-list">
      <li><strong>1800&ndash;1803 Felpham Craft Process:</strong> ${esc(cur.detail)}</li>
      <li class="teal"><strong>Role 2 Digital Education Translation:</strong> ${esc(cur.digitalParallel)}</li>
    </ul>`;

  const hi = (n) => (activeStage === n ? '#7A1F2B' : '#0B4F55');
  document.getElementById('press-svg-wrap').innerHTML = `
    <svg viewBox="0 0 540 200" role="img" aria-label="Schematic diagram of BLAM Oxfordshire replica wooden rolling press">
      <rect x="0" y="0" width="540" height="200" fill="#FFFFFF" />
      <rect x="24" y="136" width="492" height="16" rx="3" fill="#6B3B00" />
      <rect x="64" y="122" width="412" height="14" rx="2" fill="${hi(4)}" />
      <rect x="190" y="34" width="24" height="140" rx="3" fill="#1D181A" />
      <rect x="326" y="34" width="24" height="140" rx="3" fill="#1D181A" />
      <circle cx="270" cy="86" r="30" fill="${hi(4)}" stroke="#1D181A" stroke-width="2.5" />
      <circle cx="270" cy="148" r="22" fill="#3C3A38" stroke="#1D181A" stroke-width="2" />
      <line x1="270" y1="22" x2="270" y2="150" stroke="#7A1F2B" stroke-width="3" />
      <line x1="214" y1="86" x2="326" y2="86" stroke="#7A1F2B" stroke-width="3" />
      <rect x="92" y="106" width="84" height="14" rx="2" fill="${hi(1)}" />
      <rect x="364" y="104" width="88" height="16" rx="2" fill="${hi(5)}" />
      <text x="92" y="96" fill="#16161A" font-family="Consolas, monospace" font-size="11" font-weight="700">1-3. Etched Plate</text>
      <text x="220" y="18" fill="#16161A" font-family="Consolas, monospace" font-size="11" font-weight="700">4. Oak Star-Wheel</text>
      <text x="358" y="96" fill="#16161A" font-family="Consolas, monospace" font-size="11" font-weight="700">5. Hand-Coloured Pull</text>
      <text x="24" y="186" fill="#3C3A38" font-family="Segoe UI, Arial, sans-serif" font-size="11">Modelled on BLAM Furniture Makers (Oxfordshire) 2025 working replica of Blake's wooden rolling press</text>
    </svg>`;

  document.getElementById('nlhf-tbody').innerHTML = NLHF_COMPLIANCE_ITEMS.map((item) => `
    <tr>
      <td><strong>${esc(item.pillar)}</strong></td>
      <td>${esc(item.requirement)}</td>
      <td>${esc(item.implementation)}</td>
      <td><span class="badge soft-teal">${esc(item.status)}</span></td>
    </tr>`).join('');
}

function renderGovernance() {
  const dag = validateDeliveryDag(DELIVERY_DAG);
  const tbody = document.getElementById('dag-tbody');
  const rows = DELIVERY_DAG.map((d) => `
    <tr>
      <td><code>${esc(d.id)}</code></td>
      <td>${esc(d.month)}</td>
      <td><span class="badge ${d.role.includes('Role 2') ? 'soft-claret' : 'soft-navy'}">${esc(d.role)}</span></td>
      <td>${esc(d.label)}</td>
      <td>${esc(d.days.toFixed(1))}</td>
      <td><strong>&pound;${esc(d.feeCombined.toLocaleString('en-GB'))}</strong></td>
      <td>&pound;${esc(d.feeSingle.toLocaleString('en-GB'))}</td>
    </tr>`).join('');
  tbody.innerHTML = `${rows}
    <tr>
      <td colspan="4"><strong>TOTAL (DAG Verified Acyclic: ${esc(dag.ok ? 'PASS' : 'FAIL')} &bull; 4 Monthly Invoices, 7-Day Terms Cl. 4.2)</strong></td>
      <td><strong>${esc(dag.totalDays.toFixed(1))} d</strong></td>
      <td><strong>&pound;${esc(dag.totalCombined.toLocaleString('en-GB'))}</strong></td>
      <td><strong>&pound;${esc(dag.totalSingleR2.toLocaleString('en-GB'))} / &pound;${esc(dag.totalSingleR3.toLocaleString('en-GB'))}</strong></td>
    </tr>`;

  const aaa = runAaaAudit();
  document.getElementById('kpi-aaa').textContent = `${aaa.passed}/${aaa.total} AAA`;
  document.getElementById('aaa-tbody').innerHTML = aaa.results.map((r) => `
    <tr>
      <td>${esc(r.name)}</td>
      <td><span class="swatch" style="background:${esc(r.fg)}"></span><code>${esc(r.fg)}</code></td>
      <td><span class="swatch" style="background:${esc(r.bg)}"></span><code>${esc(r.bg)}</code></td>
      <td><strong>${esc(r.ratio.toFixed(2))}:1</strong></td>
      <td><span class="badge soft-teal">${r.passAAA ? 'PASS AAA' : 'FAIL'}</span></td>
    </tr>`).join('');

  const scrub = () => {
    const raw = document.getElementById('pii-input').value;
    document.getElementById('pii-output').textContent = scrubSupporterPii(raw);
  };
  document.getElementById('scrub-pii-btn').addEventListener('click', scrub);
  scrub();

  const checkVault = (candidate) => {
    const res = validateVaultPath(candidate);
    const el = document.getElementById('vault-result');
    el.className = `result-banner${res.ok ? '' : ' err'}`;
    el.textContent = res.ok ? `ALLOW: ${res.normalized}` : `BLOCKED: ${res.reason}`;
  };
  document.getElementById('vault-check-btn').addEventListener('click', () => {
    checkVault(document.getElementById('vault-input').value);
  });
  document.getElementById('vault-attack-btn').addEventListener('click', () => {
    const attack = 'BlakeCottage-2027/%2e%2e/donor-private/bank.csv';
    document.getElementById('vault-input').value = attack;
    checkVault(attack);
  });
}

function init() {
  initTabs();

  const roomSel = document.getElementById('room-select');
  roomSel.innerHTML = COTTAGE_ROOMS.map((r) => `<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('');
  roomSel.addEventListener('change', () => {
    activeRoomId = roomSel.value;
    renderExplorer();
  });
  document.getElementById('mode-select').addEventListener('change', (e) => {
    activeMode = e.target.value;
    renderExplorer();
  });

  const chSel = document.getElementById('channel-select');
  chSel.innerHTML = Object.values(MERCH_CHANNELS).map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`).join('');
  const bunSel = document.getElementById('bundle-select');
  bunSel.innerHTML = Object.values(MERCH_BUNDLES).map((b) => `<option value="${esc(b.id)}">${esc(b.label)}</option>`).join('');

  for (const id of ['channel-select', 'bundle-select', 'visitors-range', 'conv-range', 'giftaid-range', 'min-n-select']) {
    document.getElementById(id).addEventListener('input', renderMerch);
    document.getElementById(id).addEventListener('change', renderMerch);
  }
  document.getElementById('export-csv-btn').addEventListener('click', () => {
    const minN = Number(document.getElementById('min-n-select').value);
    const pre = document.getElementById('csv-preview');
    pre.style.display = 'block';
    pre.textContent = buildSafeAudienceCsv(SURVEY_COHORTS, minN);
  });

  renderExplorer();
  renderMerch();
  renderPressLab();
  renderGovernance();
}

init();
