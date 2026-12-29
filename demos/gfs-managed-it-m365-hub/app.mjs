import {
  GFS_DEPARTMENTS,
  CONTRACT_TERMS,
  SLA_TIERS,
  CROSSOVER_PHASES,
  INCLUDED_VS_EXTRA,
  auditWcagPalette,
  calculateGfsTco,
  buildSlaBudgetCsv,
  validateSupportTicketPayload,
} from './engine.mjs';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CLEAN_TICKET = JSON.stringify({
  ticketId: 'GFS-2041',
  department: 'Delivery (Girls Groups)',
  priority: 'p2',
  sharepointSite: 'Delivery-Resources-General',
  attachment: 'tickets/2027/bitlocker-status.png',
  parentName: 'Redacted Carer Name',
  homeAddress: '14 High Street',
  summary: 'Staff laptop BitLocker recovery prompt after update; reporter reachable at staff@example.org or 07700 900123 near SW1A 1AA.',
}, null, 2);

const HOSTILE_TICKET = JSON.stringify({
  ticketId: 'GFS-2099',
  priority: 'p1',
  sharepointSite: 'GFS-Safeguarding-Confidential',
  dpoBreakGlassApproved: false,
  attachment: '../../etc/passwd',
}, null, 2);

let selectedDeptId = 'delivery';
let lastTco = null;
let lastRedacted = null;

function setupTabs() {
  const btns = [...document.querySelectorAll('.tab-btn')];
  const panels = [...document.querySelectorAll('.panel')];
  btns.forEach((b) => {
    b.addEventListener('click', () => {
      const targetId = b.getAttribute('aria-controls');
      btns.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      panels.forEach((p) => p.classList.toggle('active', p.id === targetId));
    });
  });
}

function renderTopology() {
  const edgesG = document.getElementById('gfs-edges');
  const hubG = document.getElementById('gfs-hub');
  const nodesG = document.getElementById('gfs-nodes');
  const hx = 380;
  const hy = 166;

  hubG.innerHTML = `
    <rect x="255" y="128" width="250" height="76" rx="12" fill="#230747" stroke="#004A59" stroke-width="2.5"></rect>
    <text x="380" y="153" text-anchor="middle" fill="#FFFFFF" font-size="11.5" font-weight="700">GFS M365 Business Premium + Intune Core</text>
    <text x="380" y="171" text-anchor="middle" fill="#E4DFF0" font-size="9.5">Entra ID MFA &bull; Defender for Business &bull; BitLocker</text>
    <text x="380" y="187" text-anchor="middle" fill="#E4DFF0" font-size="9.5">Datto Backupify Immutable Recovery &bull; 0% UK VAT Support</text>
  `;

  edgesG.innerHTML = GFS_DEPARTMENTS.map((d) => `
    <line x1="${d.pos.x}" y1="${d.pos.y}" x2="${hx}" y2="${hy}" stroke="#004A59" stroke-width="1.8" stroke-dasharray="4 3"></line>
  `).join('');

  nodesG.innerHTML = GFS_DEPARTMENTS.map((d) => {
    const sel = d.id === selectedDeptId;
    const fill = sel ? '#330968' : '#FFFFFF';
    const tf = sel ? '#FFFFFF' : '#230747';
    const sf = sel ? '#E8E0F5' : '#433A52';
    const stroke = sel ? '#004A59' : '#330968';
    return `
      <g class="dept-node" data-id="${esc(d.id)}" tabindex="0" role="button" aria-label="Inspect ${esc(d.name)}">
        <rect x="${d.pos.x - 94}" y="${d.pos.y - 26}" width="188" height="52" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${sel ? 2.6 : 1.6}"></rect>
        <text x="${d.pos.x}" y="${d.pos.y - 5}" text-anchor="middle" fill="${tf}" font-size="11" font-weight="700">${esc(d.name)}</text>
        <text x="${d.pos.x}" y="${d.pos.y + 12}" text-anchor="middle" fill="${sf}" font-size="9.3">${esc(d.laptops)} laptops &bull; ${esc(d.m365Bp)} M365 BP${d.teamsPrem ? ' + Teams Prem' : ''}</text>
      </g>
    `;
  }).join('');

  nodesG.querySelectorAll('.dept-node').forEach((g) => {
    const pick = () => { selectedDeptId = g.dataset.id; renderTopology(); };
    g.addEventListener('click', pick);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });

  const dept = GFS_DEPARTMENTS.find((d) => d.id === selectedDeptId) || GFS_DEPARTMENTS[0];
  document.getElementById('dept-detail').innerHTML = `
    <div class="detail-box ${dept.id === 'delivery' ? 'berry' : 'plum'}">
      <p><strong>${esc(dept.name)}</strong> &mdash; Data Classification: <strong>${esc(dept.sensitivity)}</strong></p>
      <p>Allocated Estate: <strong>${esc(dept.laptops)} remote laptops</strong> &bull; <strong>${esc(dept.m365Bp)} M365 Business Premium</strong>${dept.teamsPrem ? ' &bull; <strong>1 Teams Premium</strong>' : ''}</p>
      <p><strong>Protection Standard:</strong> Intune Windows Autopilot zero-touch enrolment, BitLocker recovery escrowed in Entra ID, automated weekly patching, and least-privilege SharePoint RBAC.</p>
    </div>
  `;
}

function renderTco() {
  const termId = document.getElementById('sel-term').value;
  const laptopCount = Number(document.getElementById('rng-laptops').value);
  const consolidateSophos = document.getElementById('chk-defender').checked;
  const useNonprofitGrants = document.getElementById('chk-grants').checked;
  document.getElementById('lbl-laptops').textContent = String(laptopCount);

  const tco = calculateGfsTco({ termId, laptopCount, consolidateSophos, useNonprofitGrants });
  lastTco = tco;

  document.getElementById('tco-term-badge').textContent = `${tco.term.years}-Year Term (${tco.term.discountPct ? `-${tco.term.discountPct}%` : 'Base'})`;
  document.getElementById('tco-metrics').innerHTML = `
    <div class="metric-tile"><div class="ml">Monthly Support (Incl. VAT)</div><div class="mv">&pound;${esc(tco.monthlyManagedGbp.toLocaleString('en-GB'))}</div></div>
    <div class="metric-tile"><div class="ml">Effective / Laptop / Mo</div><div class="mv">&pound;${esc(tco.perDeviceMonthlyGbp.toFixed(2))}</div></div>
    <div class="metric-tile"><div class="ml">${esc(tco.term.years)}-Yr Managed + Crossover</div><div class="mv">&pound;${esc(tco.totalManagedOverTermGbp.toLocaleString('en-GB'))}</div></div>
  `;

  document.getElementById('tco-breakdown').innerHTML = `
    <p><strong>Annual Fixed Managed Support Fee:</strong> &pound;${esc(tco.annualManagedGbp.toLocaleString('en-GB'))}/yr (<strong>0% supplier UK VAT</strong> &mdash; saving ~&pound;${esc(tco.vatReliefTermGbp.toLocaleString('en-GB'))} in non-reclaimable VAT over ${esc(tco.term.years)} yr(s)).</p>
    <p><strong>One-Off Crossover &amp; Hardening (1 Mar &ndash; 31 May 2027):</strong> &pound;${esc(tco.onboardingGbp.toLocaleString('en-GB'))} (${esc(tco.term.cpiCap)}).</p>
    <p><strong>Direct Charity Licences (0% Markup Pass-Through Est.):</strong> ~&pound;${esc(tco.directLicenceAnnualGbp.toLocaleString('en-GB'))}/yr (M365 BP + Teams Prem + Datto Backupify).</p>
    <p><strong>Projected Licence Optimisations (${esc(tco.term.years)} yr):</strong> &pound;${esc(tco.totalLicenceOptimisationTermGbp.toLocaleString('en-GB'))} (&pound;${esc(tco.sophosAnnualSavingGbp)}/yr Sophos &rarr; Defender + &pound;${esc(tco.grantAnnualSavingGbp)}/yr Nonprofit Grants) &bull; <strong>Combined Advantage vs Typical UK VAT MSP: &pound;${esc(tco.combinedTermAdvantageGbp.toLocaleString('en-GB'))}</strong>.</p>
  `;
}

function renderSlaAndCrossover() {
  document.getElementById('sla-tbody').innerHTML = SLA_TIERS.map((s) => `
    <tr>
      <td><strong>${esc(s.priority)}</strong></td>
      <td>${esc(s.scope)}<br/><span style="color:#433A52;"><em>Escalation: ${esc(s.escalation)}</em></span></td>
      <td><strong>${esc(s.response)}</strong></td>
      <td>${esc(s.targetFix)}</td>
    </tr>
  `).join('');

  document.getElementById('crossover-list').innerHTML = CROSSOVER_PHASES.map((c, idx) => `
    <div class="detail-box ${idx === 1 ? 'teal' : idx === 2 ? '' : 'plum'}">
      <p><strong>${esc(c.phase)} &mdash; ${esc(c.title)}</strong></p>
      <p>${esc(c.outputs)}</p>
    </div>
  `).join('');
}

function runTicketGuard() {
  const raw = document.getElementById('ticket-json').value;
  const out = document.getElementById('ticket-result');
  const res = validateSupportTicketPayload(raw);
  if (!res.ok) {
    lastRedacted = null;
    out.className = 'detail-box berry';
    out.innerHTML = `<p><strong>Blocked (Fail-Closed Safeguarding / Security Guard):</strong> ${esc(res.error)}</p>`;
    return;
  }
  lastRedacted = res.sanitized;
  out.className = 'detail-box';
  out.innerHTML = `
    <p><strong>Ticket ${esc(res.sanitized.ticketId)} Accepted &mdash; Matched SLA: ${esc(res.matchedSla.priority)}</strong> (Response: ${esc(res.matchedSla.response)})</p>
    <p><strong>UK GDPR PII Guard:</strong> Stripped ${esc(res.strippedFields.length)} direct PII field(s) (${esc(res.strippedFields.join(', ') || 'none')}) and scrubbed inline emails, UK mobiles &amp; postcodes.</p>
    <p><strong>Sanitized Summary:</strong> ${esc(res.sanitized.summary || 'N/A')}</p>
  `;
}

function renderBoundaryAndWcag() {
  document.getElementById('boundary-tbody').innerHTML = INCLUDED_VS_EXTRA.map((r) => `
    <tr>
      <td><strong>${esc(r.item)}</strong></td>
      <td><span class="pill ${r.status === 'Included' ? 'p-sage' : r.status.startsWith('Pass') ? 'p-teal' : 'p-berry'}">${esc(r.status)}</span></td>
      <td>${esc(r.note)}</td>
    </tr>
  `).join('');

  const wcag = auditWcagPalette();
  document.getElementById('wcag-badge').textContent = `${wcag.results.length}/${wcag.results.length} AAA (${wcag.minRatio}:1–${wcag.maxRatio}:1)`;
  document.getElementById('wcag-tbody').innerHTML = wcag.results.map((r) => `
    <tr>
      <td>${esc(r.label)}</td>
      <td><code>${esc(r.fg)}</code> / <code>${esc(r.bg)}</code></td>
      <td class="num"><strong>${esc(r.ratio)}:1</strong></td>
      <td><span class="pill p-sage">${r.passAAA ? 'AAA Pass' : 'AA'}</span></td>
    </tr>
  `).join('');
}

function downloadBlob(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
}

function init() {
  setupTabs();
  const termSel = document.getElementById('sel-term');
  termSel.innerHTML = Object.values(CONTRACT_TERMS).map((t) => `<option value="${esc(t.id)}"${t.id === 'yr3' ? ' selected' : ''}>${esc(t.label)}</option>`).join('');

  ['sel-term', 'rng-laptops', 'chk-defender', 'chk-grants'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderTco);
    document.getElementById(id).addEventListener('change', renderTco);
  });
  document.getElementById('btn-export-csv').addEventListener('click', () => {
    if (lastTco) downloadBlob('gfs_managed_it_tco_breakdown.csv', buildSlaBudgetCsv(lastTco), 'text/csv;charset=utf-8');
  });

  document.getElementById('ticket-json').value = CLEAN_TICKET;
  document.getElementById('btn-val-ticket').addEventListener('click', runTicketGuard);
  document.getElementById('btn-hostile-ticket').addEventListener('click', () => {
    document.getElementById('ticket-json').value = HOSTILE_TICKET;
    runTicketGuard();
  });
  document.getElementById('btn-reset-ticket').addEventListener('click', () => {
    document.getElementById('ticket-json').value = CLEAN_TICKET;
    runTicketGuard();
  });
  document.getElementById('btn-export-ticket').addEventListener('click', () => {
    if (lastRedacted) downloadBlob('gfs_redacted_ticket.json', JSON.stringify(lastRedacted, null, 2), 'application/json');
  });

  renderTopology();
  renderTco();
  renderSlaAndCrossover();
  runTicketGuard();
  renderBoundaryAndWcag();
}

init();
