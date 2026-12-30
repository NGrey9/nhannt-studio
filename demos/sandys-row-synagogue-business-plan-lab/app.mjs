import {
  BRIEF_CRITERIA,
  DELIVERY_DAG,
  PARTNER_TEMPLATES,
  PILOT_COHORTS,
  RISK_REGISTER,
  SCENARIO_PRESETS,
  buildSafeCentralDbCsv,
  esc,
  modelThreeYearPlan,
  runAaaAudit,
  scrubCongregationPii,
  validateDeliveryDag,
  validateVaultPath,
  wilsonCI,
} from './engine.mjs';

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

function renderIeModel() {
  const eventsPerMonth = Number(document.getElementById('events-range').value);
  const toursPerMonth = Number(document.getElementById('tours-range').value);
  const partnerAgreements = Number(document.getElementById('partners-range').value);
  const volunteerHoursPerWeek = Number(document.getElementById('vol-range').value);
  const maintenanceReserveGbp = Number(document.getElementById('maint-range').value);

  document.getElementById('events-val').textContent = String(eventsPerMonth);
  document.getElementById('tours-val').textContent = String(toursPerMonth);
  document.getElementById('partners-val').textContent = String(partnerAgreements);
  document.getElementById('vol-val').textContent = `${volunteerHoursPerWeek}h`;
  document.getElementById('maint-val').textContent = `£${maintenanceReserveGbp.toLocaleString('en-GB')}/yr`;

  const m = modelThreeYearPlan({
    eventsPerMonth,
    toursPerMonth,
    partnerAgreements,
    volunteerHoursPerWeek,
    maintenanceReserveGbp,
  });

  // Render zero-baseline grouped bar SVG (Income vs Expenditure across Y1-Y3)
  const maxVal = Math.max(85000, ...m.years.flatMap((y) => [y.totalIncome, y.totalExpenditure]));
  const plotH = 148;
  const baseY = 186;
  const bars = m.years.map((y, idx) => {
    const gx = 74 + idx * 172;
    const incH = Math.round((y.totalIncome / maxVal) * plotH);
    const expH = Math.round((y.totalExpenditure / maxVal) * plotH);
    const incY = baseY - incH;
    const expY = baseY - expH;
    return `
      <rect x="${gx}" y="${incY}" width="44" height="${incH}" rx="3" fill="#143B6E" />
      <text x="${gx + 22}" y="${incY - 5}" text-anchor="middle" fill="#143B6E" font-family="Consolas, monospace" font-size="10.5" font-weight="700">£${Math.round(y.totalIncome / 1000)}k</text>
      <rect x="${gx + 52}" y="${expY}" width="44" height="${expH}" rx="3" fill="#6E3B00" />
      <text x="${gx + 74}" y="${expY - 5}" text-anchor="middle" fill="#6E3B00" font-family="Consolas, monospace" font-size="10.5" font-weight="700">£${Math.round(y.totalExpenditure / 1000)}k</text>
      <text x="${gx + 48}" y="${baseY + 18}" text-anchor="middle" fill="#121824" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700">${esc(y.year)}</text>`;
  }).join('');

  document.getElementById('ie-svg-wrap').innerHTML = `
    <svg viewBox="0 0 600 226" role="img" aria-label="Zero-baseline 3-year projected income versus expenditure bar chart for Sandys Row Synagogue">
      <rect x="0" y="0" width="600" height="226" fill="#FFFFFF" />
      <line x1="48" y1="${baseY}" x2="576" y2="${baseY}" stroke="#121824" stroke-width="1.5" />
      <line x1="48" y1="${baseY - plotH}" x2="576" y2="${baseY - plotH}" stroke="#C4CCD8" stroke-dasharray="4 4" />
      <text x="42" y="${baseY + 4}" text-anchor="end" fill="#364152" font-family="Consolas, monospace" font-size="10">£0</text>
      <text x="42" y="${baseY - plotH + 4}" text-anchor="end" fill="#364152" font-family="Consolas, monospace" font-size="10">£${Math.round(maxVal / 1000)}k</text>
      ${bars}
      <rect x="56" y="10" width="12" height="10" rx="2" fill="#143B6E" />
      <text x="74" y="19" fill="#121824" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700">Projected Income</text>
      <rect x="210" y="10" width="12" height="10" rx="2" fill="#6E3B00" />
      <text x="228" y="19" fill="#121824" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700">Projected Expenditure (incl. Maintenance)</text>
    </svg>`;

  const yrRows = m.years.map((y, idx) => `
    <tr>
      <td><strong>Y${idx + 1} (${2027 + idx}/${String(28 + idx)})</strong></td>
      <td>&pound;${esc(y.totalIncome.toLocaleString('en-GB'))}</td>
      <td>&pound;${esc(y.totalExpenditure.toLocaleString('en-GB'))}</td>
      <td><strong>${y.netBalance >= 0 ? '+' : '-'}&pound;${esc(Math.abs(y.netBalance).toLocaleString('en-GB'))}</strong></td>
      <td>${y.fundraisingPriorityGap > 0 ? `&pound;${esc(y.fundraisingPriorityGap.toLocaleString('en-GB'))}` : '&pound;0'}</td>
    </tr>`).join('');

  document.getElementById('ie-summary-panel').innerHTML = `
    <span class="badge ${m.worshipProtected ? 'teal' : 'burgundy'}">${m.worshipProtected ? 'WORSHIP & VOLUNTEER BALANCE: PROTECTED' : 'CAPACITY WARNING: ADJUST MIX'}</span>
    <div class="stat-grid">
      <div class="stat-box">
        <span class="stat-k">3-Year Cumulative Income</span>
        <strong class="stat-v sapphire">&pound;${esc(m.cumulative3YrIncome.toLocaleString('en-GB'))}</strong>
      </div>
      <div class="stat-box">
        <span class="stat-k">3-Year Net Operating Position</span>
        <strong class="stat-v ${m.cumulative3YrNet >= 0 ? 'teal' : 'burgundy'}">${m.cumulative3YrNet >= 0 ? '+' : '-'}&pound;${esc(Math.abs(m.cumulative3YrNet).toLocaleString('en-GB'))}</strong>
      </div>
    </div>
    <div class="table-wrap" style="margin-bottom:10px;">
      <table class="ie-table">
        <thead>
          <tr>
            <th>Year</th>
            <th>Income</th>
            <th>Exp.</th>
            <th>Net</th>
            <th>Gap</th>
          </tr>
        </thead>
        <tbody>${yrRows}</tbody>
      </table>
    </div>
    <ul class="detail-list">
      <li class="${m.worshipProtected ? 'teal' : 'burgundy'}"><strong>Core Worship Safeguard:</strong> ${esc(m.worshipStatus)} (Volunteer coverage ratio: <code>${esc(m.volCoverageRatio)}x</code>).</li>
      <li class="amber"><strong>Fundraising Consultant Sync:</strong> Any Year 1&ndash;3 shortfall plus capital access improvements flows directly into the prioritised Fundraising Action Plan (Brief p. 3).</li>
    </ul>`;
}

function renderPartners() {
  const pid = document.getElementById('partner-select').value;
  const minN = Number(document.getElementById('min-n-select').value);
  const p = PARTNER_TEMPLATES[pid] || PARTNER_TEMPLATES.cultural;

  document.getElementById('partner-detail-box').innerHTML = `
    <ul class="detail-list">
      <li><strong>Hire Fee &amp; Financial Split:</strong> ${esc(p.hireModel)}</li>
      <li class="teal"><strong>Worship-First Scheduling Rule:</strong> ${esc(p.worshipRule)}</li>
      <li class="amber"><strong>Governance &amp; Reporting:</strong> ${esc(p.reporting)}</li>
      <li class="burgundy"><strong>Security &amp; Grade II Access Protocol:</strong> ${esc(p.securityAccess)}</li>
    </ul>`;

  document.getElementById('cohort-tbody').innerHTML = PILOT_COHORTS.map((c) => {
    const ci = wilsonCI(c.interested, c.total, minN);
    return `
      <tr>
        <td><strong>${esc(c.label)}</strong></td>
        <td>${ci.suppressed ? '<em>SUPPRESSED</em>' : `${esc(c.interested)} / ${esc(c.total)}`}</td>
        <td><code>${esc(ci.label)}</code></td>
        <td><span class="badge ${ci.suppressed ? 'soft-burgundy' : 'soft-teal'}">${ci.suppressed ? 'MASKED (n<' + esc(minN) + ')' : 'PUBLISHED'}</span></td>
        <td>${esc(c.note.replace(/\r?\n/g, ' '))}</td>
      </tr>`;
  }).join('');
}

function renderRisksAndCriteria() {
  const cat = document.getElementById('risk-filter').value;
  const filtered = cat === 'all' ? RISK_REGISTER : RISK_REGISTER.filter((r) => r.category === cat);
  document.getElementById('risk-tbody').innerHTML = filtered.map((r) => {
    const inh = r.likelihood * r.impact;
    const res = r.residualL * r.residualI;
    return `
      <tr>
        <td><code>${esc(r.id)}</code></td>
        <td><span class="badge soft-sapphire">${esc(r.category)}</span></td>
        <td><strong>${esc(r.title)}</strong></td>
        <td><span class="badge ${inh >= 15 ? 'soft-burgundy' : 'soft-amber'}">${esc(inh)} (${esc(r.likelihood)}&times;${esc(r.impact)})</span></td>
        <td>${esc(r.mitigation)}</td>
        <td><span class="badge soft-teal">${esc(res)} (${esc(r.residualL)}&times;${esc(r.residualI)})</span></td>
      </tr>`;
  }).join('');

  document.getElementById('criteria-tbody').innerHTML = BRIEF_CRITERIA.map((c) => `
    <tr>
      <td><strong>${esc(c.criterion)}</strong></td>
      <td>${esc(c.fit)}</td>
    </tr>`).join('');
}

function renderGovernance() {
  const dag = validateDeliveryDag(DELIVERY_DAG);
  const rows = DELIVERY_DAG.map((d) => `
    <tr>
      <td><code>${esc(d.id)}</code></td>
      <td>${esc(d.month)}</td>
      <td><span class="badge soft-sapphire">${esc(d.milestone)}</span></td>
      <td>${esc(d.label)}</td>
      <td>${esc(d.days.toFixed(1))}</td>
      <td><strong>&pound;${esc(d.feeGbp.toLocaleString('en-GB'))}</strong></td>
    </tr>`).join('');
  document.getElementById('dag-tbody').innerHTML = `${rows}
    <tr>
      <td colspan="4"><strong>TOTAL FIXED FEE (DAG Verified Acyclic: ${esc(dag.ok ? 'PASS' : 'FAIL')} &bull; Excl. VAT; &pound;0 Supplier UK VAT; &pound;0 Upfront)</strong></td>
      <td><strong>${esc(dag.totalDays.toFixed(1))} d</strong></td>
      <td><strong>&pound;${esc(dag.totalFeeGbp.toLocaleString('en-GB'))}</strong></td>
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
    document.getElementById('pii-output').textContent = scrubCongregationPii(document.getElementById('pii-input').value);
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
    const attack = 'SandysRow-NLHF-P1/%2e%2e/congregation-private/bank.csv';
    document.getElementById('vault-input').value = attack;
    checkVault(attack);
  });
}

function init() {
  initTabs();

  const presetSel = document.getElementById('preset-select');
  presetSel.innerHTML = Object.values(SCENARIO_PRESETS).map((s) => `<option value="${esc(s.id)}">${esc(s.label)}</option>`).join('');
  presetSel.addEventListener('change', () => {
    const pr = SCENARIO_PRESETS[presetSel.value];
    if (!pr) return;
    document.getElementById('events-range').value = String(pr.eventsPerMonth);
    document.getElementById('tours-range').value = String(pr.toursPerMonth);
    document.getElementById('partners-range').value = String(pr.partnerAgreements);
    document.getElementById('vol-range').value = String(pr.volunteerHoursPerWeek);
    document.getElementById('maint-range').value = String(pr.maintenanceReserveGbp);
    renderIeModel();
  });

  for (const id of ['events-range', 'tours-range', 'partners-range', 'vol-range', 'maint-range']) {
    document.getElementById(id).addEventListener('input', renderIeModel);
    document.getElementById(id).addEventListener('change', renderIeModel);
  }

  const partnerSel = document.getElementById('partner-select');
  partnerSel.innerHTML = Object.values(PARTNER_TEMPLATES).map((p) => `<option value="${esc(p.id)}">${esc(p.label)}</option>`).join('');
  partnerSel.addEventListener('change', renderPartners);
  document.getElementById('min-n-select').addEventListener('change', renderPartners);
  document.getElementById('export-csv-btn').addEventListener('click', () => {
    const minN = Number(document.getElementById('min-n-select').value);
    const pre = document.getElementById('csv-preview');
    pre.style.display = 'block';
    pre.textContent = buildSafeCentralDbCsv(PILOT_COHORTS, minN);
  });

  document.getElementById('risk-filter').addEventListener('change', renderRisksAndCriteria);

  renderIeModel();
  renderPartners();
  renderRisksAndCriteria();
  renderGovernance();
}

init();
