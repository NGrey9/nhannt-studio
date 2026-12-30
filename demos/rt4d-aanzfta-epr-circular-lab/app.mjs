import {
  AANZFTA_PARTIES,
  STREAM_METADATA,
  IMPLEMENTED_ACTIVITIES,
  TEMPLATE_SECTIONS,
  MEL_INDICATORS,
  GEDSI_COMMS_ITEMS,
  CONSULTATION_COHORTS,
  APPROVAL_DAG_TASKS,
  esc,
  filterParties,
  modelMsmeCompliance,
  wilsonCI,
  buildSafeCsv,
  scrubPolicyPii,
  validateSharePointPath,
  validateApprovalDag,
  auditContrastPalette,
} from './engine.mjs';

function tierBadgeClass(tier) {
  if (tier.includes('Mandatory EPR')) return 'badge-forest';
  if (tier.includes('Co-Regulatory')) return 'badge-primary';
  if (tier.includes('Roadmap')) return 'badge-indigo';
  if (tier.includes('Drafting')) return 'badge-amber';
  return 'badge-crimson';
}

function renderLandscapeSvg(parties) {
  const barH = 20;
  const gap = 7;
  const topPad = 14;
  const chartH = Math.max(120, topPad + parties.length * (barH + gap) + 34);
  const leftLabelW = 122;
  const maxBarW = 368;

  const colorFor = (tier) => {
    if (tier.includes('Mandatory EPR')) return '#184C2C';
    if (tier.includes('Co-Regulatory')) return '#0B4B4D';
    if (tier.includes('Roadmap') || tier.includes('Drafting')) return '#1A3A5C';
    return '#6E3800';
  };

  const bars = parties
    .map((p, i) => {
      const y = topPad + i * (barH + gap);
      const w = Math.max(12, Math.round((p.score / 100) * maxBarW));
      const fill = colorFor(p.tier);
      return `
        <text x="${leftLabelW - 8}" y="${y + 14}" text-anchor="end" fill="#0B2022" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="600">${esc(p.name)}</text>
        <rect x="${leftLabelW}" y="${y}" width="${maxBarW}" height="${barH}" rx="3" fill="#E4F0EF" />
        <rect x="${leftLabelW}" y="${y}" width="${w}" height="${barH}" rx="3" fill="${fill}" />
        <text x="${leftLabelW + w + 6}" y="${y + 14}" fill="#0B2022" font-family="Consolas, monospace" font-size="11" font-weight="700">${esc(p.score)}</text>
      `;
    })
    .join('');

  const legendY = chartH - 12;
  return `
    <svg viewBox="0 0 560 ${chartH}" role="img" aria-label="Horizontal bar chart of AANZFTA EPR readiness scores across filtered Parties">
      ${bars}
      <g font-family="Segoe UI, Arial, sans-serif" font-size="9.5" fill="#1F4447" font-weight="700">
        <rect x="12" y="${legendY - 8}" width="10" height="8" rx="2" fill="#184C2C" />
        <text x="26" y="${legendY}">Mandatory Live</text>
        <rect x="126" y="${legendY - 8}" width="10" height="8" rx="2" fill="#0B4B4D" />
        <text x="140" y="${legendY}">Co-Regulatory (ANZ)</text>
        <rect x="272" y="${legendY - 8}" width="10" height="8" rx="2" fill="#1A3A5C" />
        <text x="286" y="${legendY}">Roadmap / Drafting</text>
        <rect x="414" y="${legendY - 8}" width="10" height="8" rx="2" fill="#6E3800" />
        <text x="428" y="${legendY}">Early Baseline</text>
      </g>
    </svg>
  `;
}

function renderLandscape() {
  const mat = document.getElementById('materialFilter').value;
  const reg = document.getElementById('subregionFilter').value;
  const filtered = filterParties(mat, reg);

  document.getElementById('kpiParties').textContent = `${filtered.length} / 12 Parties`;
  document.getElementById('landscapeSvgWrap').innerHTML = renderLandscapeSvg(filtered);

  const avg = filtered.length
    ? (filtered.reduce((acc, p) => acc + p.score, 0) / filtered.length).toFixed(1)
    : '0.0';
  document.getElementById('landscapeSummary').textContent =
    `Showing ${filtered.length} of ${AANZFTA_PARTIES.length} AANZFTA Parties | Mean Readiness Score: ${avg} / 100 | Highlighting cross-border packaging & plastics alignment.`;

  document.getElementById('partyTableBody').innerHTML = filtered
    .map(
      (p) => `
      <tr>
        <td><strong>${esc(p.name)}</strong> (${esc(p.code)})</td>
        <td><span class="badge badge-indigo">${esc(p.subregion)}</span></td>
        <td><span class="badge ${tierBadgeClass(p.tier)}">${esc(p.tier)}</span></td>
        <td>${esc(p.instrument)}</td>
        <td>${esc(p.streams.join(', '))}</td>
        <td>${esc(p.msmeInterface)}</td>
        <td><strong>${esc(p.score)}</strong></td>
      </tr>
    `
    )
    .join('');

  document.getElementById('streamCards').innerHTML = STREAM_METADATA.map(
    (s) => `
      <div class="card-mini">
        <strong>${esc(s.label)}</strong>
        <p>${esc(s.rationale)}</p>
        <div class="mini-meta"><span class="badge ${s.badgeClass}">${esc(s.harmonisationPotential)}</span></div>
      </div>
    `
  ).join('');

  document.getElementById('alignmentCallout').innerHTML =
    '<strong>TSD Harmonisation Synthesis:</strong> Activity 2 prioritises <strong>Packaging</strong> and <strong>Single-Use Plastics</strong> as immediate regional alignment corridors (shared recyclability labelling, MSME de minimis brackets, and harmonised PRO data templates), while capturing mature AU/NZ/SG/VN WEEE &amp; battery lessons for Phase 2.';
}

function renderImplementedActivities() {
  document.getElementById('implementedActivitiesGrid').innerHTML = IMPLEMENTED_ACTIVITIES.map(
    (a) => `
      <article class="card-mini ${esc(a.accent)}">
        <strong>${esc(a.num)}: ${esc(a.title)}</strong>
        <p>${esc(a.scope)}</p>
        <div class="mini-meta">${esc(a.timing)} &bull; ${esc(a.output)}</div>
      </article>
    `
  ).join('');
}

function renderMsmeSimulator() {
  const tonnage = Number(document.getElementById('simTonnage').value);
  document.getElementById('tonnageLabel').textContent = `${tonnage} t/yr`;

  const res = modelMsmeCompliance({
    archetype: document.getElementById('simArchetype').value,
    tier: document.getElementById('simTier').value,
    grade: document.getElementById('simGrade').value,
    tonnage,
    deMinimis: document.getElementById('simDeMinimis').checked,
    proPooling: document.getElementById('simProPool').checked,
  });

  const ecoSign = res.ecoDeltaUsd > 0 ? `+USD ${res.ecoDeltaUsd}` : res.ecoDeltaUsd < 0 ? `-USD ${Math.abs(res.ecoDeltaUsd)}` : 'USD 0';
  document.getElementById('simOutputMetrics').innerHTML = `
    <div class="metric-box">
      <span>Estimated Annual EPR Fee</span>
      <strong>USD ${esc(res.annualFeeUsd.toLocaleString('en-US'))}</strong>
    </div>
    <div class="metric-box">
      <span>Effective Cost / Tonne</span>
      <strong>USD ${esc(res.effectivePerTonne)} / t</strong>
    </div>
    <div class="metric-box">
      <span>Admin Burden &amp; Eco-Delta</span>
      <strong>${esc(res.adminHrs)} hrs/yr (${esc(ecoSign)})</strong>
    </div>
    <div class="metric-box">
      <span>Revenue Share (Proportionality)</span>
      <strong>${esc(res.revenueSharePct)}%</strong>
    </div>
  `;

  document.getElementById('simGuidance').innerHTML =
    `<strong>Assessment:</strong> ${esc(res.proportionality)}.<br /><strong>National EPR Guideline Mapping:</strong> ${esc(res.guidelineStep)}`;
}

function renderWilsonAndCsv() {
  const tbody = document.getElementById('wilsonTableBody');
  const csvRows = [
    ['Consultation_Cohort', 'Respondents_n', 'Endorsing_Count', 'Rate_Pct', 'Wilson_95CI_Low', 'Wilson_95CI_High', 'Disclosure_Status', 'Sample_External_Note'],
  ];

  tbody.innerHTML = CONSULTATION_COHORTS.map((c, idx) => {
    const w = wilsonCI(c.endorsing, c.n);
    const rateTxt = w.suppressed ? 'MASKED (n < 5)' : `${w.rate}% (${w.low}% - ${w.high}%)`;
    const badgeCls = w.suppressed ? 'badge-crimson' : 'badge-forest';
    const sampleNote = idx === 0
      ? '=SUM(A1:A5) verified note'
      : idx === 1
        ? 'Line 1 OK\r\n+CMD|calc!A0 injected line'
        : 'Clean policy note';

    csvRows.push([
      c.cohort,
      c.n,
      w.suppressed ? 'SUPPRESSED' : c.endorsing,
      w.suppressed ? 'SUPPRESSED' : w.rate,
      w.suppressed ? 'SUPPRESSED' : w.low,
      w.suppressed ? 'SUPPRESSED' : w.high,
      w.reason,
      sampleNote,
    ]);

    return `
      <tr>
        <td><strong>${esc(c.cohort)}</strong></td>
        <td>${esc(c.n)}</td>
        <td>${w.suppressed ? '<em>Suppressed</em>' : esc(c.endorsing)}</td>
        <td><code>${esc(rateTxt)}</code></td>
        <td><span class="badge ${badgeCls}">${esc(w.reason)}</span></td>
      </tr>
    `;
  }).join('');

  document.getElementById('csvPreview').value = buildSafeCsv(csvRows);
}

function renderBlueprintTab() {
  document.getElementById('templateGrid').innerHTML = TEMPLATE_SECTIONS.map(
    (s) => `
      <article class="card-mini">
        <strong>${esc(s.num)}. ${esc(s.title)}</strong>
        <p>${esc(s.detail)}</p>
      </article>
    `
  ).join('');

  document.getElementById('melTableBody').innerHTML = MEL_INDICATORS.map(
    (m) => `
      <tr>
        <td><strong>${esc(m.level)}</strong></td>
        <td>${esc(m.indicator)}</td>
        <td>${esc(m.owner)}</td>
      </tr>
    `
  ).join('');

  document.getElementById('gedsiCards').innerHTML = GEDSI_COMMS_ITEMS.map(
    (g) => `
      <div class="card-mini forest">
        <strong>${esc(g.tag)}</strong>
        <p>${esc(g.body)}</p>
      </div>
    `
  ).join('');
}

function renderSecurityTab() {
  const runScrub = () => {
    const raw = document.getElementById('piiInput').value;
    const res = scrubPolicyPii(raw);
    document.getElementById('piiOutput').textContent = `Redactions Applied: ${res.redactions}\n${res.scrubbed}`;
  };
  runScrub();
  document.getElementById('btnScrubPii').addEventListener('click', runScrub);

  const runPath = () => {
    const p = document.getElementById('pathInput').value;
    const res = validateSharePointPath(p);
    document.getElementById('pathOutput').textContent = res.valid
      ? `PASS — ${res.reason}\nNormalized: ${res.normalized}`
      : `FAIL CLOSED — ${res.reason}`;
  };
  runPath();
  document.getElementById('btnCheckPath').addEventListener('click', runPath);
  document.getElementById('btnAttackPath').addEventListener('click', () => {
    document.getElementById('pathInput').value = 'RT4D-AISP/AANZFTA-EPR-Design/../../RISP_Confidential/budget.xlsx';
    runPath();
  });

  const dag = validateApprovalDag(APPROVAL_DAG_TASKS);
  document.getElementById('dagSummary').innerHTML =
    `<strong>DAG Verification:</strong> ${esc(dag.reason)} &bull; Two mandatory review cycles (RT4D, EC-SC, ASEC EERD/CCPID &amp; Subsidiary Body).`;

  document.getElementById('dagTableBody').innerHTML = APPROVAL_DAG_TASKS.map(
    (t) => `
      <tr>
        <td><strong>${esc(t.id)}</strong>: ${esc(t.label)}</td>
        <td>${esc(t.owner)}</td>
        <td><span class="badge badge-primary">${esc(t.week)}</span></td>
        <td>${esc(t.days.toFixed(1))}</td>
        <td><code>${esc(t.deps.length ? t.deps.join(', ') : 'START')}</code></td>
      </tr>
    `
  ).join('');

  const audit = auditContrastPalette();
  const passing = audit.filter((a) => a.aaa).length;
  document.getElementById('kpiAudit').textContent = `${passing}/${audit.length} AAA`;

  document.getElementById('contrastTableBody').innerHTML = audit
    .map(
      (a) => `
      <tr>
        <td>${esc(a.label)}</td>
        <td><span class="swatch" style="color:${esc(a.fg)};background:${esc(a.bg)};">Aa 7:1</span></td>
        <td><strong>${esc(a.ratio)}:1</strong></td>
        <td><span class="badge ${a.aaa ? 'badge-forest' : 'badge-crimson'}">${a.aaa ? 'AAA PASS' : 'FAIL'}</span></td>
      </tr>
    `
    )
    .join('');
}

function setupTabs() {
  const buttons = [...document.querySelectorAll('.tab-btn')];
  const panels = {
    landscape: document.getElementById('panelLandscape'),
    msme: document.getElementById('panelMsme'),
    blueprint: document.getElementById('panelBlueprint'),
    security: document.getElementById('panelSecurity'),
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      Object.entries(panels).forEach(([k, el]) => {
        el.classList.toggle('is-active', k === target);
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  renderLandscape();
  renderImplementedActivities();
  renderMsmeSimulator();
  renderWilsonAndCsv();
  renderBlueprintTab();
  renderSecurityTab();

  document.getElementById('materialFilter').addEventListener('change', renderLandscape);
  document.getElementById('subregionFilter').addEventListener('change', renderLandscape);

  ['simArchetype', 'simTier', 'simGrade', 'simTonnage', 'simDeMinimis', 'simProPool'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderMsmeSimulator);
    document.getElementById(id).addEventListener('change', renderMsmeSimulator);
  });

  document.getElementById('btnPreviewCsv').addEventListener('click', renderWilsonAndCsv);
});
