import {
  TOWN_HALL_SPACES,
  CUSTOMER_TIERS,
  TIME_SLOTS,
  CATERING_OPTIONS,
  SAMPLE_EVENTS,
  MODES_SAMPLE_ARCHIVE,
  HERITAGE_DESTINATIONS,
  DELIVERY_STAGES,
  calculateRoomBooking,
  ingestModesRecord,
  filterModesArchive,
  summarizeLinkHealth,
  planHeritageTrail,
  verifyNlhfDigitalCompliance,
  auditPaletteAAA,
  reconcileTenderBudget,
} from './engine.mjs';

const state = {
  archiveRecords: [...MODES_SAMPLE_ARCHIVE],
  selectedStops: new Set(['town-hall', 'maritime-museum', 'war-memorial']),
  lastBooking: null,
};

function el(id) {
  return document.getElementById(id);
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function downloadCsv(filename, csvText) {
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ---------------------------------------------------------------------------
// Tab Switching
// ---------------------------------------------------------------------------
function initTabs() {
  const btns = [...document.querySelectorAll('.tab-btn')];
  const panels = [...document.querySelectorAll('.panel')];

  function activate(btn) {
    btns.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
    panels.forEach((p) => p.classList.toggle('active', p.id === btn.getAttribute('aria-controls')));
  }

  btns.forEach((btn, idx) => {
    btn.addEventListener('click', () => activate(btn));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = btns[(idx + 1) % btns.length];
        next.focus();
        activate(next);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = btns[(idx - 1 + btns.length) % btns.length];
        prev.focus();
        activate(prev);
      }
    });
  });
}

// ---------------------------------------------------------------------------
// Tab 1: Rooms, Co-Working, Catering & Rialtas Journal
// ---------------------------------------------------------------------------
function initBookings() {
  const spaceSel = el('space-select');
  const tierSel = el('tier-select');
  const slotSel = el('slot-select');
  const catSel = el('catering-select');
  const attIn = el('attendees-input');
  const dateIn = el('date-input');
  const dietIn = el('dietary-input');

  TOWN_HALL_SPACES.forEach((s) => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.name} (Cap ${s.capacity} · £${s.baseHalfDayGBP}/half-day)`;
    spaceSel.appendChild(opt);
  });
  spaceSel.value = 'high-street-suite';

  CUSTOMER_TIERS.forEach((t) => {
    const opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = `${t.label} (${t.badge})`;
    tierSel.appendChild(opt);
  });
  tierSel.value = 'community';

  TIME_SLOTS.forEach((sl) => {
    const opt = document.createElement('option');
    opt.value = sl.id;
    opt.textContent = sl.label;
    slotSel.appendChild(opt);
  });
  slotSel.value = 'full-day';

  CATERING_OPTIONS.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.perHeadGBP > 0 ? `${c.label} (£${c.perHeadGBP.toFixed(2)}/head)` : c.label;
    catSel.appendChild(opt);
  });
  catSel.value = 'tea-pastries';

  function render() {
    const selectedSpace = TOWN_HALL_SPACES.find((s) => s.id === spaceSel.value) || TOWN_HALL_SPACES[0];
    attIn.max = String(selectedSpace.capacity);
    if (Number(attIn.value) > selectedSpace.capacity) attIn.value = String(selectedSpace.capacity);

    const booking = calculateRoomBooking({
      spaceId: spaceSel.value,
      customerTierId: tierSel.value,
      timeSlotId: slotSel.value,
      cateringId: catSel.value,
      attendees: Number(attIn.value),
      bookingDate: dateIn.value || '2027-05-18',
      dietaryNotes: dietIn.value,
    });
    state.lastBooking = booking;

    el('space-access-note').innerHTML =
      `<strong>${escapeHtml(booking.space.name)}</strong> (${escapeHtml(booking.space.category)}) — ${escapeHtml(booking.space.accessibility)}.`;

    el('quote-summary').innerHTML = `
      <div class="quote-box">
        <div class="q-label">Room Hire Net</div>
        <div class="q-val">&pound;${booking.roomNetGBP.toFixed(2)}</div>
      </div>
      <div class="quote-box">
        <div class="q-label">Catering Net (${booking.attendees})</div>
        <div class="q-val">&pound;${booking.cateringNetGBP.toFixed(2)}</div>
      </div>
      <div class="quote-box total">
        <div class="q-label">Total Payable (Inc. VAT)</div>
        <div class="q-val">&pound;${booking.totalGrossGBP.toFixed(2)}</div>
      </div>
    `;

    el('rialtas-tbody').innerHTML = booking.rialtasJournalRows
      .map(
        (r) => `<tr>
          <td class="mono">${escapeHtml(r.BookingRef)}</td>
          <td class="mono">${escapeHtml(r.CostCentre)} / ${escapeHtml(r.NominalCode)}</td>
          <td><span class="badge badge-neutral">${escapeHtml(r.VatCode)}</span></td>
          <td>${escapeHtml(r.Description)}</td>
          <td class="mono">&pound;${escapeHtml(r.NetGBP)}</td>
          <td class="mono"><strong>&pound;${escapeHtml(r.GrossGBP)}</strong></td>
        </tr>`
      )
      .join('');

    const d = booking.cateringDispatchRow;
    el('catering-dispatch-preview').textContent =
      d.Headcount > 0
        ? `Dispatch -> Courtyard Café Partner: ${d.ServiceDate} | ${d.Space} (${d.Slot}) | ${d.Package} for ${d.Headcount} guests | Dietary: ${d.DietaryNotes} | Net £${d.CateringNetGBP}.`
        : 'No catering add-on selected for this booking.';
  }

  [spaceSel, tierSel, slotSel, catSel, attIn, dateIn, dietIn].forEach((node) => {
    node.addEventListener('input', render);
    node.addEventListener('change', render);
  });

  el('btn-dl-rialtas').addEventListener('click', () => {
    if (state.lastBooking) downloadCsv('lowestoft_rialtas_journal_sample.csv', state.lastBooking.rialtasCsv);
  });
  el('btn-dl-catering').addEventListener('click', () => {
    if (state.lastBooking) downloadCsv('lowestoft_catering_dispatch_sample.csv', state.lastBooking.cateringCsv);
  });

  // Render illustrative ticketed events calendar
  el('events-tbody').innerHTML = SAMPLE_EVENTS.map((ev) => {
    const space = TOWN_HALL_SPACES.find((s) => s.id === ev.spaceId);
    const sales = (ev.booked * ev.ticketPriceGBP).toFixed(2);
    return `<tr>
      <td class="mono">${escapeHtml(ev.date)}</td>
      <td><strong>${escapeHtml(ev.title)}</strong><br/><span class="muted">${escapeHtml(space ? space.name : ev.spaceId)} · ${escapeHtml(ev.time)}</span></td>
      <td class="mono">${ev.ticketPriceGBP === 0 ? 'Free' : `£${ev.ticketPriceGBP.toFixed(2)}`}</td>
      <td class="mono">${ev.booked}/${ev.capacity}</td>
      <td class="mono"><strong>&pound;${sales}</strong></td>
    </tr>`;
  }).join('');

  render();
}

// ---------------------------------------------------------------------------
// Tab 2: Modes Archive & Spectrum 5.1 XML/JSON Ingest
// ---------------------------------------------------------------------------
const DEFAULT_MODES_XML = el('modes-input').value;

function renderArchive() {
  const filtered = filterModesArchive(state.archiveRecords, {
    query: el('archive-search').value,
    theme: el('archive-theme').value,
    mediaType: el('archive-media').value,
    rights: el('archive-rights').value,
  });
  el('archive-count-badge').textContent = `${filtered.length} of ${state.archiveRecords.length} Records`;
  const grid = el('archive-grid');
  if (filtered.length === 0) {
    grid.innerHTML = '<div class="status-box">No archive records match the current filters.</div>';
    return;
  }
  grid.innerHTML = filtered
    .map(
      (r) => `<article class="archive-item">
        <div class="archive-meta">
          <span class="badge badge-info mono">${escapeHtml(r.accessionId)}</span>
          <span class="badge badge-neutral">${escapeHtml(r.mediaType)}</span>
          <span class="badge badge-ok">${escapeHtml(r.rights)}</span>
        </div>
        <h3>${escapeHtml(r.title)}</h3>
        <p>${escapeHtml(r.description)}</p>
        <p class="muted"><strong>Date:</strong> ${escapeHtml(r.dateCreated)} · <strong>Credit:</strong> ${escapeHtml(r.creditLine)}</p>
        ${
          r.externalUrl
            ? `<p class="mono"><strong>Linked External Record (No Media Duplication):</strong> ${escapeHtml(r.externalUrl)}</p>`
            : `<p class="mono"><strong>Verified Local Asset:</strong> ${escapeHtml(r.mediaPath)}</p>`
        }
      </article>`
    )
    .join('');
}

function initModes() {
  ['archive-search', 'archive-theme', 'archive-media', 'archive-rights'].forEach((id) => {
    el(id).addEventListener('input', renderArchive);
    el(id).addEventListener('change', renderArchive);
  });

  el('btn-modes-ingest').addEventListener('click', () => {
    const res = ingestModesRecord(el('modes-input').value);
    const box = el('modes-ingest-result');
    if (!res.ok) {
      box.className = 'status-box err';
      box.innerHTML = `<strong>Blocked (Fail-Closed Guard):</strong> ${res.errors.map(escapeHtml).join(' | ')}`;
      return;
    }
    const existsIdx = state.archiveRecords.findIndex((r) => r.accessionId === res.record.accessionId);
    if (existsIdx >= 0) state.archiveRecords[existsIdx] = res.record;
    else state.archiveRecords.unshift(res.record);

    box.className = 'status-box ok';
    box.innerHTML = `<strong>Published ${escapeHtml(res.record.accessionId)} cleanly!</strong> Stripped ${res.strippedFields.length} internal Modes fields (${escapeHtml(res.strippedFields.join(', ') || 'none')}) and scrubbed ${res.piiRedactions} inline PII tokens before publication.`;
    renderArchive();
  });

  el('btn-modes-hostile').addEventListener('click', () => {
    el('modes-input').value =
      '<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>\n<Object><ObjectIdentity>BAD.1</ObjectIdentity><MediaPath>../../etc/passwd</MediaPath></Object>';
    el('btn-modes-ingest').click();
  });

  el('btn-modes-reset').addEventListener('click', () => {
    el('modes-input').value = DEFAULT_MODES_XML;
    const box = el('modes-ingest-result');
    box.className = 'status-box';
    box.textContent = 'Sample Modes Spectrum 5.1 XML restored. Click Validate, Redact & Publish to inspect automatic PII/valuation stripping.';
  });

  renderArchive();
}

// ---------------------------------------------------------------------------
// Tab 3: Lowestoft Heritage Trail Map & Empirical Link-Health Monitor
// ---------------------------------------------------------------------------
function initHeritageTrail() {
  const health = summarizeLinkHealth(HERITAGE_DESTINATIONS);
  el('link-health-badge').textContent = `${health.healthy} Healthy · ${health.warnings} HTTP Warn · ${health.broken} Broken (503)`;

  function render() {
    const svgLayer = el('map-pins-layer');
    svgLayer.innerHTML = '';
    const ns = 'http://www.w3.org/2000/svg';

    HERITAGE_DESTINATIONS.forEach((d) => {
      const selected = state.selectedStops.has(d.id);
      const fill = d.httpStatus >= 400 ? '#7E3110' : d.id === 'town-hall' ? '#0E2433' : selected ? '#15475C' : '#394D5C';

      const g = document.createElementNS(ns, 'g');
      g.setAttribute('class', 'map-pin');
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-pressed', String(selected));
      g.setAttribute('aria-label', `${d.name} (${d.linkHealth}) — toggle on heritage journey`);

      const circle = document.createElementNS(ns, 'circle');
      circle.setAttribute('cx', String(d.x));
      circle.setAttribute('cy', String(d.y));
      circle.setAttribute('r', selected ? '10' : '7.5');
      circle.setAttribute('fill', fill);
      circle.setAttribute('stroke', '#FFFFFF');
      circle.setAttribute('stroke-width', '2.5');
      g.appendChild(circle);

      const label = document.createElementNS(ns, 'text');
      label.setAttribute('x', String(d.x + (d.labelDx || 0)));
      label.setAttribute('y', String(d.y + (d.labelDy || -14)));
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('font-size', '10.5');
      label.setAttribute('font-weight', '700');
      label.setAttribute('fill', '#0E2433');
      label.setAttribute('paint-order', 'stroke');
      label.setAttribute('stroke', '#EAE5D9');
      label.setAttribute('stroke-width', '3');
      label.textContent = d.shortLabel;
      g.appendChild(label);

      const toggle = () => {
        if (d.id === 'town-hall') return; // Hub always anchored
        if (state.selectedStops.has(d.id)) state.selectedStops.delete(d.id);
        else state.selectedStops.add(d.id);
        render();
      };
      g.addEventListener('click', toggle);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });

      svgLayer.appendChild(g);
    });

    const trail = planHeritageTrail([...state.selectedStops]);
    el('trail-summary').className = trail.hasLinkAlert ? 'status-box err' : 'status-box ok';
    el('trail-summary').innerHTML = `<strong>Planned Lowestoft Heritage Journey (${trail.stopCount} stops):</strong> ${trail.stops.map((s) => escapeHtml(s.shortLabel)).join(' → ')} · Est. ~${trail.estimatedWalkMins} mins walking + ~${trail.estimatedTotalDurationMins} mins total visit.${trail.hasLinkAlert ? ' <strong>CMS Link Monitor Warning:</strong> One or more selected partners have an active HTTP/503 link health alert requiring volunteer check.' : ''}`;

    el('dest-list').innerHTML = HERITAGE_DESTINATIONS.map((d) => {
      const selected = state.selectedStops.has(d.id);
      const badgeCls = d.httpStatus >= 400 || d.linkHealth.startsWith('Warn') ? 'badge-warn' : d.id === 'town-hall' ? 'badge-info' : 'badge-ok';
      return `<article class="dest-card ${selected ? 'selected' : ''}">
        <div class="dest-top">
          <strong>${escapeHtml(d.name)}</strong>
          <span class="badge ${badgeCls}">${escapeHtml(d.linkHealth)}</span>
        </div>
        <p class="muted">${escapeHtml(d.area)} · ${d.walkMinsFromHub === 0 ? 'Start Point' : `${d.walkMinsFromHub} mins from Town Hall`}</p>
        <p>${escapeHtml(d.highlights)}</p>
        <p class="muted"><strong>29 Dec 2026 Audit:</strong> ${escapeHtml(d.linkNote)}</p>
        <div class="btn-row">
          ${d.id !== 'town-hall' ? `<button type="button" class="btn btn-secondary btn-toggle-stop" data-id="${escapeHtml(d.id)}">${selected ? 'Remove from Journey' : 'Add to Journey'}</button>` : '<span class="badge badge-info">Hub Anchor</span>'}
        </div>
      </article>`;
    }).join('');

    document.querySelectorAll('.btn-toggle-stop').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (state.selectedStops.has(id)) state.selectedStops.delete(id);
        else state.selectedStops.add(id);
        render();
      });
    });
  }

  render();
}

// ---------------------------------------------------------------------------
// Tab 4: 7-Stage Governance, NLHF Inspector & WCAG 2.2 AAA Audit
// ---------------------------------------------------------------------------
function initGovernance() {
  const budget = reconcileTenderBudget(DELIVERY_STAGES);
  el('stages-tbody').innerHTML =
    DELIVERY_STAGES.map(
      (s) => `<tr>
        <td class="mono"><strong>Stage ${s.stage}</strong></td>
        <td class="mono">${escapeHtml(s.timing)}</td>
        <td class="mono"><strong>&pound;${s.feeNetGBP.toLocaleString('en-GB')}</strong></td>
        <td><strong>${escapeHtml(s.title)}</strong><br/><span class="muted">${escapeHtml(s.paymentTrigger)}</span></td>
      </tr>`
    ).join('') +
    `<tr>
      <td colspan="2"><strong>Total All-Inclusive Fixed Bid (2.8 Yrs)</strong></td>
      <td class="mono"><strong>&pound;${budget.grandTotal.toLocaleString('en-GB')}</strong></td>
      <td><strong>&pound;${budget.headroomGBP.toLocaleString('en-GB')} (${budget.headroomPct}%) under &pound;20,000 net cap · &pound;0 upfront · 0% supplier UK VAT</strong></td>
    </tr>`;

  function renderNlhf() {
    const res = verifyNlhfDigitalCompliance({
      stampColour: el('nlhf-colour').value,
      stampDiameterPx: Number(el('nlhf-diameter').value),
      partnerWidthPx: 148,
      exclusionZoneRatio: 0.6,
      includesThankYouCopy: true,
      wcagLevel: 'WCAG 2.2 AA',
    });
    const badge = el('nlhf-badge');
    badge.textContent = `${res.passCount}/${res.total} ${res.allPass ? 'Compliant' : 'Violation Caught'}`;
    badge.className = `badge ${res.allPass ? 'badge-ok' : 'badge-warn'}`;

    const list = el('nlhf-checks-list');
    list.className = `status-box ${res.allPass ? 'ok' : 'err'}`;
    list.innerHTML = res.checks
      .map((c) => `<div><strong>${c.pass ? 'PASS' : 'FAIL'}:</strong> ${escapeHtml(c.label)} <span class="mono">(${escapeHtml(c.detail)})</span></div>`)
      .join('');
  }

  el('nlhf-colour').addEventListener('change', renderNlhf);
  el('nlhf-diameter').addEventListener('input', renderNlhf);
  renderNlhf();

  const audit = auditPaletteAAA();
  el('wcag-summary-badge').textContent = `${audit.aaaCount}/${audit.total} AAA (${audit.minRatio}:1–${audit.maxRatio}:1)`;
  el('wcag-tbody').innerHTML = audit.rows
    .map(
      (r) => `<tr>
        <td>${escapeHtml(r.label)}</td>
        <td class="mono">${escapeHtml(r.fg)} / ${escapeHtml(r.bg)}</td>
        <td class="mono"><strong>${r.ratio}:1</strong></td>
        <td><span class="badge ${r.passAAA ? 'badge-ok' : 'badge-warn'}">${r.passAAA ? 'AAA PASS' : 'FAIL'}</span></td>
      </tr>`
    )
    .join('');
}

initTabs();
initBookings();
initModes();
initHeritageTrail();
initGovernance();
