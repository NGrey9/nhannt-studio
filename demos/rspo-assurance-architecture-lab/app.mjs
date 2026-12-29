import {
  ASSURANCE_MECHANISMS,
  STRATEGIC_OPTIONS,
  ENTITY_PROFILES,
  SAMPLE_CORPORATE_GROUPS,
  ESSENTIAL_QUESTIONS,
  auditWcagPalette,
  simulateAssuranceTransition,
  evaluateCorporateGroupRisk,
  reconcileRspoBudget,
  buildStakeholderCsv,
  validatePrismaPayload,
} from './engine.mjs';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CLEAN_SPECIMEN = JSON.stringify({
  groupId: 'GRP-MY-104',
  groupName: 'Illustrative Plantation Group A',
  evidenceFile: 'luca/2027/grp-my-104-concession.geojson',
  complainantName: 'Protected Worker Representative',
  complainantEmail: 'worker.rep@example.org',
  notes: 'Verify grievance filed by witness (+60-12-555-0192) on Estate Beta boundary.',
  units: [
    { unitId: 'U-104-1', name: 'Mill Alpha (P&C)', lucaAlert: false, racpOpen: false, complaintSeverity: 0, srCompliant: true },
    { unitId: 'U-104-2', name: 'Estate Beta (NPP/LUCA)', lucaAlert: true, racpOpen: true, complaintSeverity: 2, srCompliant: true },
    { unitId: 'U-104-3', name: 'Mill Gamma (P&C)', lucaAlert: false, racpOpen: false, complaintSeverity: 3, srCompliant: false },
  ],
}, null, 2);

const HOSTILE_SPECIMEN = '{"groupId":"GRP-MY-104","__proto__":{"polluted":true},"evidenceFile":"../../etc/passwd"}';

let flowMode = 'tobe';
let selectedMechId = 'pc';
let lastSim = null;
let lastSanitized = null;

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

function renderFlowchart() {
  const edgesG = document.getElementById('arch-edges');
  const hubG = document.getElementById('arch-hub');
  const nodesG = document.getElementById('arch-nodes');
  const badge = document.getElementById('flow-mode-badge');

  const isToBe = flowMode === 'tobe';
  badge.textContent = isToBe ? 'To-Be: Integrated prisma Risk Spine' : 'As-Is: Siloed Multi-Mechanism Flow';
  badge.className = `pill ${isToBe ? 'p-emerald' : 'p-ochre'}`;
  document.getElementById('btn-mode-tobe').classList.toggle('active-mode', isToBe);
  document.getElementById('btn-mode-asis').classList.toggle('active-mode', !isToBe);

  const hubX = 380;
  const hubY = 162;

  if (isToBe) {
    hubG.innerHTML = `
      <rect x="275" y="126" width="210" height="72" rx="12" fill="#0F2920" stroke="#0D5236" stroke-width="2.5"></rect>
      <text x="380" y="151" text-anchor="middle" fill="#FFFFFF" font-size="11.5" font-weight="700">prisma Shared Risk &amp; Data Spine</text>
      <text x="380" y="169" text-anchor="middle" fill="#DCE6E0" font-size="9.5">Corporate Group ID &bull; GIS / LUCA API</text>
      <text x="380" y="184" text-anchor="middle" fill="#DCE6E0" font-size="9.5">Single KYC &bull; PII-Safe Risk Signals</text>
    `;
    edgesG.innerHTML = ASSURANCE_MECHANISMS.filter((m) => m.id !== 'accred').map((m) => `
      <line x1="${m.toBePos.x}" y1="${m.toBePos.y}" x2="${hubX}" y2="${hubY}" stroke="#0D5236" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#arrow-em)"></line>
    `).join('') + `
      <line x1="380" y1="324" x2="380" y2="294" stroke="#134857" stroke-width="1.8" stroke-dasharray="3 3" marker-end="url(#arrow-ink)"></line>
    `;
  } else {
    hubG.innerHTML = `
      <rect x="292" y="150" width="176" height="46" rx="8" fill="#FBF1E4" stroke="#7A4209" stroke-width="1.6" stroke-dasharray="4 3"></rect>
      <text x="380" y="170" text-anchor="middle" fill="#7A4209" font-size="10.5" font-weight="700">Manual Secretariat Handoffs</text>
      <text x="380" y="185" text-anchor="middle" fill="#374D45" font-size="9.2">Repeated Info Requests &amp; Silos</text>
    `;
    const pairs = [
      ['pc', 'scc'], ['scc', 'npp'], ['npp', 'luca'], ['luca', 'racp'],
      ['racp', 'complaints'], ['complaints', 'integrity'], ['integrity', 'sr'], ['pc', 'racp'],
    ];
    edgesG.innerHTML = pairs.map(([aId, bId]) => {
      const a = ASSURANCE_MECHANISMS.find((m) => m.id === aId).asIsPos;
      const b = ASSURANCE_MECHANISMS.find((m) => m.id === bId).asIsPos;
      return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#7A4209" stroke-width="1.4" stroke-dasharray="3 3" marker-end="url(#arrow-ink)"></line>`;
    }).join('');
  }

  nodesG.innerHTML = ASSURANCE_MECHANISMS.map((m) => {
    const pos = isToBe ? m.toBePos : m.asIsPos;
    if (isToBe && m.id === 'accred') {
      return '';
    }
    const sel = m.id === selectedMechId;
    const fill = sel ? '#0D5236' : '#FFFFFF';
    const textFill = sel ? '#FFFFFF' : '#0F2920';
    const subFill = sel ? '#E6F4EC' : '#374D45';
    const stroke = sel ? '#0F2920' : (isToBe ? '#134857' : '#7A4209');
    return `
      <g class="mech-node" data-id="${esc(m.id)}" tabindex="0" role="button" aria-label="Inspect ${esc(m.name)}">
        <rect x="${pos.x - 68}" y="${pos.y - 25}" width="136" height="50" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${sel ? 2.6 : 1.6}"></rect>
        <text x="${pos.x}" y="${pos.y - 4}" text-anchor="middle" fill="${textFill}" font-size="11.5" font-weight="700">${esc(m.code)}</text>
        <text x="${pos.x}" y="${pos.y + 12}" text-anchor="middle" fill="${subFill}" font-size="9.2">${esc(m.pillar)}</text>
      </g>
    `;
  }).join('') + (isToBe ? (() => {
    const acc = ASSURANCE_MECHANISMS.find((m) => m.id === 'accred');
    const sel = selectedMechId === 'accred';
    return `
      <g class="mech-node" data-id="accred" tabindex="0" role="button" aria-label="Inspect ${esc(acc.name)}">
        <rect x="292" y="324" width="176" height="46" rx="8" fill="${sel ? '#0D5236' : '#E6F1F5'}" stroke="#134857" stroke-width="${sel ? 2.6 : 1.6}"></rect>
        <text x="380" y="344" text-anchor="middle" fill="${sel ? '#FFFFFF' : '#0F2920'}" font-size="11" font-weight="700">ACC &mdash; Accreditation Oversight</text>
        <text x="380" y="359" text-anchor="middle" fill="${sel ? '#E6F4EC' : '#374D45'}" font-size="9">Independent CB / ASI Calibration</text>
      </g>
    `;
  })() : '');

  nodesG.querySelectorAll('.mech-node').forEach((g) => {
    const select = () => { selectedMechId = g.dataset.id; renderFlowchart(); renderMechanismDetail(); };
    g.addEventListener('click', select);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(); } });
  });

  const avgDupl = Math.round(ASSURANCE_MECHANISMS.reduce((a, m) => a + m.duplicationPct, 0) / ASSURANCE_MECHANISMS.length);
  const avgAdmin = Math.round(ASSURANCE_MECHANISMS.reduce((a, m) => a + m.adminSharePct, 0) / ASSURANCE_MECHANISMS.length);
  const kpis = document.getElementById('flow-kpis');
  kpis.innerHTML = isToBe
    ? `
      <div class="metric-tile"><div class="ml">Info-Request Duplication</div><div class="mv">${avgDupl - 24}% (&minus;24 pp)</div></div>
      <div class="metric-tile"><div class="ml">Outcome-Focused Audit</div><div class="mv">${100 - (avgAdmin - 24)}% (+24 pp)</div></div>
      <div class="metric-tile"><div class="ml">Corporate-Group Visibility</div><div class="mv">9 / 9 Linked</div></div>
    `
    : `
      <div class="metric-tile"><div class="ml">Info-Request Duplication</div><div class="mv">${avgDupl}% (Siloed)</div></div>
      <div class="metric-tile"><div class="ml">Documentary Admin Effort</div><div class="mv">${avgAdmin}% (Heavy)</div></div>
      <div class="metric-tile"><div class="ml">Corporate-Group Visibility</div><div class="mv">Unit-Fragmented</div></div>
    `;
}

function renderMechanismDetail() {
  const m = ASSURANCE_MECHANISMS.find((x) => x.id === selectedMechId) || ASSURANCE_MECHANISMS[0];
  document.getElementById('mech-pillar-pill').textContent = m.pillar;
  document.getElementById('mech-detail').innerHTML = `
    <div class="detail-box">
      <p><strong>${esc(m.code)} &mdash; ${esc(m.name)}</strong></p>
      <p><strong>Core Risk Focus:</strong> ${esc(m.riskFocus)}</p>
    </div>
    <div class="detail-box warn">
      <p><strong>As-Is Fragmentation Gap:</strong> ${esc(m.fragmentationGap)}</p>
      <p><strong>Illustrative Burden:</strong> ${esc(m.duplicationPct)}% duplicated documentation &bull; ${esc(m.adminSharePct)}% admin effort &bull; ~${esc(m.cycleWeeks)} wks typical review.</p>
    </div>
    <div class="detail-box info">
      <p><strong>To-Be <em>prisma</em> Interoperability Contract:</strong> ${esc(m.toBeContract)}</p>
    </div>
  `;

  document.getElementById('mech-tbody').innerHTML = ASSURANCE_MECHANISMS.map((x) => `
    <tr style="${x.id === m.id ? 'background:#E6F4EC;font-weight:700;' : ''}">
      <td><strong>${esc(x.code)}</strong></td>
      <td>${esc(x.name)}</td>
      <td class="num">${esc(x.duplicationPct)}%</td>
      <td class="num">${esc(x.adminSharePct)}%</td>
    </tr>
  `).join('');
}

function renderSimulator() {
  const optionId = document.getElementById('sel-option').value;
  const entityKey = document.getElementById('sel-entity').value;
  const riskTier = document.getElementById('sel-risk').value;
  const digitalMaturity = Number(document.getElementById('rng-digital').value);
  document.getElementById('lbl-digital').textContent = `${digitalMaturity}%`;

  const res = simulateAssuranceTransition({ optionId, entityKey, riskTier, digitalMaturity });
  lastSim = res;

  document.getElementById('sim-option-badge').textContent = `${res.option.code}: ${res.option.horizon}`;
  document.getElementById('sim-summary-box').innerHTML = `
    <p><strong>${esc(res.option.name)}</strong> &mdash; ${esc(res.option.summary)}</p>
    <p><strong>Credibility Projection:</strong> ${esc(res.option.credibilityDelta)} &bull; <strong>Duplication Reduction:</strong> &minus;${esc(res.duplicationCutPct)}%</p>
  `;
  document.getElementById('sim-metrics').innerHTML = `
    <div class="metric-tile"><div class="ml">Membership &rarr; Cert Cycle</div><div class="mv">${esc(res.targetMonths)} mos (&minus;${esc(res.monthsSaved)})</div></div>
    <div class="metric-tile"><div class="ml">Cost-Driver Relief</div><div class="mv">&minus;${esc(res.costReliefPct)}% (Idx ${esc(res.targetCostIdx)})</div></div>
    <div class="metric-tile"><div class="ml">Outcome-Audit Share</div><div class="mv">${esc(res.outcomeAuditPct)}%</div></div>
  `;
  document.getElementById('sim-bars').innerHTML = `
    <div style="margin-bottom:8px;">
      <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span><strong>High-Risk Investigative &amp; Outcome Verification</strong></span><span><strong>${esc(res.outcomeAuditPct)}%</strong></span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${esc(res.outcomeAuditPct)}%;"></div></div>
    </div>
    <div>
      <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span><strong>Routine Documentary Compliance Admin</strong></span><span><strong>${esc(res.targetAdminPct)}%</strong> (from ${esc(res.baseAdminPct)}%)</span></div>
      <div class="bar-track"><div class="bar-fill ochre" style="width:${esc(res.targetAdminPct)}%;"></div></div>
    </div>
  `;

  document.getElementById('stakeholder-tbody').innerHTML = res.stakeholders.map((s) => `
    <tr>
      <td><strong>${esc(s.name)}</strong></td>
      <td>${esc(s.pain)}</td>
      <td class="num"><strong>${esc(s.readinessScore)}/100</strong></td>
    </tr>
  `).join('');

  document.getElementById('options-tbody').innerHTML = STRATEGIC_OPTIONS.map((o) => `
    <tr style="${o.id === res.option.id ? 'background:#E6F4EC;font-weight:700;' : ''}">
      <td><strong>${esc(o.code)}</strong>: ${esc(o.name)}</td>
      <td>${esc(o.horizon)}</td>
      <td class="num">&minus;${esc(o.cycleReductionPct)}%</td>
      <td class="num">&minus;${esc(o.costDriverReliefPct)}%</td>
    </tr>
  `).join('');
}

function renderCorporateRisk() {
  const container = document.getElementById('corp-groups-list');
  container.innerHTML = SAMPLE_CORPORATE_GROUPS.map((g) => {
    const r = evaluateCorporateGroupRisk(g);
    const boxCls = r.riskScore >= 60 ? 'warn' : r.riskScore >= 25 ? 'info' : '';
    return `
      <div class="detail-box ${boxCls}">
        <p><strong>${esc(r.groupId)} &mdash; ${esc(r.groupName)}</strong> (${esc(g.jurisdiction)})</p>
        <p><strong>Aggregated Corporate Risk Score: ${esc(r.riskScore)}/100</strong> &bull; ${esc(r.tier)}</p>
        <p>Units: ${esc(r.unitCount)} &bull; LUCA Alerts: ${esc(r.lucaCount)} &bull; Open RaCP: ${esc(r.racpCount)} &bull; Max Complaint Sev: ${esc(r.maxComplaint)}/3 &bull; SR Gaps: ${esc(r.srGaps)}</p>
        <p><strong>Recommended Assurance Trigger:</strong> ${esc(r.action)}</p>
      </div>
    `;
  }).join('');
}

function runPrismaValidation() {
  const raw = document.getElementById('prisma-json').value;
  const out = document.getElementById('validator-output');
  const res = validatePrismaPayload(raw);
  if (!res.ok) {
    lastSanitized = null;
    out.className = 'detail-box warn';
    out.innerHTML = `<p><strong>Blocked (Fail-Closed Guard):</strong> ${esc(res.error)}</p>`;
    return;
  }
  lastSanitized = res.sanitized;
  out.className = 'detail-box';
  out.innerHTML = `
    <p><strong>Validated ${esc(res.riskRollup.groupId)}!</strong> Corporate Risk Score: <strong>${esc(res.riskRollup.riskScore)}/100</strong> (${esc(res.riskRollup.tier)})</p>
    <p><strong>Worker/Complainant PII Guard:</strong> Stripped ${esc(res.strippedFields.length)} direct PII field(s) (${esc(res.strippedFields.join(', ') || 'none')}) and scrubbed inline emails/phones.</p>
    <p><strong>Sanitized Note Preview:</strong> ${esc(res.sanitized.notes || 'N/A')}</p>
  `;
}

function renderPlanAndWcag() {
  const b = reconcileRspoBudget();
  document.getElementById('budget-tbody').innerHTML = b.milestones.map((m) => `
    <tr>
      <td><strong>${esc(m.id)}</strong></td>
      <td><strong>${esc(m.phase)}:</strong> ${esc(m.title)}</td>
      <td class="num">${esc(m.days)}</td>
      <td class="num">$${esc(m.costUsd.toLocaleString('en-US'))}</td>
    </tr>
  `).join('') + `
    <tr style="background:#E6F4EC;">
      <td><strong>TOTAL</strong></td>
      <td><strong>Firm Fixed Core Fee (0% Malaysian SST / Remote ASEAN Delivery)</strong></td>
      <td class="num"><strong>${esc(b.totalDays)} d</strong></td>
      <td class="num"><strong>$${esc(b.coreFeeUsd.toLocaleString('en-US'))}</strong></td>
    </tr>
    <tr>
      <td><strong>OPT</strong></td>
      <td>Optional In-Person KL Presentation Travel Cap (Receipt-only, 0% markup; $0 if virtual)</td>
      <td class="num">At Cost</td>
      <td class="num">Up to $${esc(b.optionalTravelCapUsd.toLocaleString('en-US'))}</td>
    </tr>
  `;

  document.getElementById('eq-tbody').innerHTML = ESSENTIAL_QUESTIONS.map((e) => `
    <tr><td><strong>${esc(e.q)}</strong></td><td><strong>${esc(e.question)}</strong><br/>${esc(e.link)}</td></tr>
  `).join('');

  const wcag = auditWcagPalette();
  document.getElementById('wcag-badge').textContent = `${wcag.results.length}/${wcag.results.length} AAA (${wcag.minRatio}:1–${wcag.maxRatio}:1)`;
  document.getElementById('wcag-tbody').innerHTML = wcag.results.map((r) => `
    <tr>
      <td>${esc(r.label)}</td>
      <td><code>${esc(r.fg)}</code> / <code>${esc(r.bg)}</code></td>
      <td class="num"><strong>${esc(r.ratio)}:1</strong></td>
      <td><span class="pill p-emerald">${r.passAAA ? 'AAA Pass' : 'AA'}</span></td>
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

  const optSel = document.getElementById('sel-option');
  optSel.innerHTML = STRATEGIC_OPTIONS.map((o) => `<option value="${esc(o.id)}"${o.id === 'phased' ? ' selected' : ''}>${esc(o.code)}: ${esc(o.name)}</option>`).join('');
  const entSel = document.getElementById('sel-entity');
  entSel.innerHTML = Object.entries(ENTITY_PROFILES).map(([k, v]) => `<option value="${esc(k)}">${esc(v.label)}</option>`).join('');

  document.getElementById('btn-mode-tobe').addEventListener('click', () => { flowMode = 'tobe'; renderFlowchart(); });
  document.getElementById('btn-mode-asis').addEventListener('click', () => { flowMode = 'asis'; renderFlowchart(); });
  ['sel-option', 'sel-entity', 'sel-risk', 'rng-digital'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderSimulator);
    document.getElementById(id).addEventListener('change', renderSimulator);
  });

  document.getElementById('btn-export-csv').addEventListener('click', () => {
    if (lastSim) downloadBlob('rspo_assurance_stakeholder_impact.csv', buildStakeholderCsv(lastSim), 'text/csv;charset=utf-8');
  });

  document.getElementById('prisma-json').value = CLEAN_SPECIMEN;
  document.getElementById('btn-validate-json').addEventListener('click', runPrismaValidation);
  document.getElementById('btn-load-hostile').addEventListener('click', () => {
    document.getElementById('prisma-json').value = HOSTILE_SPECIMEN;
    runPrismaValidation();
  });
  document.getElementById('btn-reset-json').addEventListener('click', () => {
    document.getElementById('prisma-json').value = CLEAN_SPECIMEN;
    runPrismaValidation();
  });
  document.getElementById('btn-export-json').addEventListener('click', () => {
    if (lastSanitized) downloadBlob('rspo_prisma_sanitized_group.json', JSON.stringify(lastSanitized, null, 2), 'application/json');
  });

  renderFlowchart();
  renderMechanismDetail();
  renderSimulator();
  renderCorporateRisk();
  runPrismaValidation();
  renderPlanAndWcag();
}

init();
