import {
  FOCUS_PLACES,
  PRIORITY_POPULATIONS,
  EVIDENCE_RESPONSIBILITY_MAP,
  TEST_AND_LEARN_CANDIDATES,
  WORKPLAN_DELIVERABLES,
  ACTIVE_KENT_PALETTE,
  computeContrastRatio,
  evaluatePlacePortfolio,
  scoreTestAndLearn,
  calculatePuoBudget,
  sanitizeCsvCell,
  validatePuoEvidencePath,
  validatePuoPortfolioPayload
} from './engine.mjs';

const CLEAN_SAMPLE = {
  schema_version: 'kent-puo-mel-v1',
  under16_parental_consent_and_child_assent: true,
  safeguarding_escalation_verified: true,
  records: [
    { district_id: 'ashford', priority_group: 'girls', cell_count: 24, repeat_return_3plus: 14, small_cell_suppressed: false },
    { district_id: 'folkestone_hythe', priority_group: 'send', cell_count: 7, repeat_return_3plus: null, small_cell_suppressed: true },
    { district_id: 'dartford', priority_group: 'early_years', cell_count: 31, repeat_return_3plus: 19, small_cell_suppressed: false },
    { district_id: 'maidstone', priority_group: 'teens_ya', cell_count: 18, repeat_return_3plus: 11, small_cell_suppressed: false }
  ]
};

const RISKY_SAMPLE = {
  schema_version: 'kent-puo-mel-v1',
  under16_parental_consent_and_child_assent: false,
  safeguarding_escalation_verified: true,
  records: [
    {
      district_id: 'folkestone_hythe',
      priority_group: 'send',
      cell_count: 5,
      small_cell_suppressed: false,
      child_name: 'Redacted Test',
      notes: 'Lives near CT20 1AA, contact parent@example.org'
    }
  ]
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function initTabs() {
  const btns = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.panel');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      btns.forEach((b) => {
        const on = b.dataset.tab === target;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach((p) => p.classList.toggle('active', p.id === `panel-${target}`));
    });
  });
}

function initSelects() {
  const selPlace = document.getElementById('sel-place');
  for (const p of Object.values(FOCUS_PLACES)) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    selPlace.appendChild(opt);
  }
  const selPop = document.getElementById('sel-pop');
  for (const pop of PRIORITY_POPULATIONS) {
    const opt = document.createElement('option');
    opt.value = pop.id;
    opt.textContent = pop.label;
    selPop.appendChild(opt);
  }
  selPlace.addEventListener('change', renderCmoView);
  selPop.addEventListener('change', renderCmoView);
  document.getElementById('sel-tier').addEventListener('change', renderCmoView);
}

function buildPathwaySvg(districts) {
  const W = 620;
  const H = 248;
  const padL = 42;
  const padR = 16;
  const padT = 26;
  const padB = 56;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const groupW = plotW / districts.length;
  const barW = 24;
  const gap = 6;
  const colors = [
    { key: 'awareness', label: 'Awareness & Trust', fill: '#0B3A5E' },
    { key: 'firstStep', label: 'First Participation', fill: '#006196' },
    { key: 'repeatReturn', label: 'Repeat Return (3+)', fill: '#2A6B1E' },
    { key: 'partnerCapability', label: 'Partner Capability', fill: '#006B60' }
  ];

  let grid = '';
  for (const tick of [0, 25, 50, 75, 100]) {
    const y = padT + plotH - (tick / 100) * plotH;
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#D6E4EE" stroke-dasharray="3,3" />`;
    grid += `<text x="${padL - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#435666">${tick}%</text>`;
  }

  let bars = '';
  districts.forEach((d, idx) => {
    const gx = padL + idx * groupW + (groupW - (colors.length * barW + (colors.length - 1) * gap)) / 2;
    const opacity = d.selected ? '1' : '0.32';
    bars += `<g opacity="${opacity}">`;
    colors.forEach((c, bi) => {
      const val = d[c.key];
      const bh = (val / 100) * plotH;
      const x = gx + bi * (barW + gap);
      const y = padT + plotH - bh;
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${bh.toFixed(1)}" rx="3" fill="${c.fill}"></rect>`;
      bars += `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${c.fill}">${val}</text>`;
    });
    const cx = padL + idx * groupW + groupW / 2;
    bars += `<text x="${cx.toFixed(1)}" y="${padT + plotH + 16}" text-anchor="middle" font-size="11" font-weight="700" fill="#0B3A5E">${esc(d.name)}</text>`;
    bars += `<text x="${cx.toFixed(1)}" y="${padT + plotH + 29}" text-anchor="middle" font-size="9.2" fill="#435666">Return conv: ${d.returnConversionPct}%</text>`;
    bars += '</g>';
  });

  let legend = '';
  colors.forEach((c, i) => {
    const lx = padL + i * 142;
    const ly = H - 10;
    legend += `<rect x="${lx}" y="${ly - 8}" width="10" height="10" rx="2" fill="${c.fill}" />`;
    legend += `<text x="${lx + 14}" y="${ly}" font-size="10" font-weight="600" fill="#132330">${c.label}</text>`;
  });

  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="4-Place illustrative participation pathway and partner capability comparison across Ashford, Dartford, Folkestone and Hythe, and Maidstone">
    ${grid}
    <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#0B3A5E" stroke-width="1.2" />
    ${bars}
    ${legend}
  </svg>`;
}

function renderCmoView() {
  const placeId = document.getElementById('sel-place').value;
  const popId = document.getElementById('sel-pop').value;
  const tier = document.getElementById('sel-tier').value;
  const res = evaluatePlacePortfolio(placeId, popId, tier);

  const s = res.place.illustrativeScoping;
  const conv = s.firstStep > 0 ? ((s.repeatReturn / s.firstStep) * 100).toFixed(1) : '0.0';
  document.getElementById('kpi-row').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Active Focus Scope</div>
      <div class="kpi-val">${esc(res.place.shortName)}</div>
      <div class="kpi-sub">${res.place.activeTestLearns} illustrative scoping Test &amp; Learns</div>
    </div>
    <div class="kpi-card leaf">
      <div class="kpi-label">First &rarr; Repeat Return (Scoping)</div>
      <div class="kpi-val">${s.firstStep}% &rarr; ${s.repeatReturn}%</div>
      <div class="kpi-sub">${conv}% retention conversion (illustrative)</div>
    </div>
    <div class="kpi-card teal">
      <div class="kpi-label">Active CMO Hypotheses</div>
      <div class="kpi-val">${res.cmos.length} / 6 Ready</div>
      <div class="kpi-sub">Mapped to Sport England &amp; NELP</div>
    </div>
    <div class="kpi-card ochre">
      <div class="kpi-label">Phase 1 Fixed Bid (&pound;15k Cap)</div>
      <div class="kpi-val">&pound;13,500 (0% VAT)</div>
      <div class="kpi-sub">25d @ &pound;540/d &bull; 10% under ceiling</div>
    </div>
  `;

  document.getElementById('pathway-svg-wrap').innerHTML = buildPathwaySvg(res.districts);
  document.getElementById('pop-lens-sub').textContent = `${res.population.label} (${res.population.ittClause})`;
  document.getElementById('pop-lens-cards').innerHTML = `
    <div class="callout">
      <strong>Local Context (${esc(res.place.shortName)})</strong>
      ${esc(res.place.contextNote)}
    </div>
    <div class="callout leaf">
      <strong>Primary Barriers &amp; Disaggregation Lens</strong>
      ${esc(res.population.barrierSummary)}
    </div>
    <div class="callout ochre">
      <strong>Inclusive Non-Written Voice Method (ITT Sec. 9.1)</strong>
      ${esc(res.population.inclusiveMethod)}
    </div>
  `;

  document.getElementById('cmo-tbody').innerHTML = res.cmos.length
    ? res.cmos.map((c) => `
      <tr>
        <td>
          <strong>${esc(c.id)}</strong><br />
          ${esc(c.priority)}<br />
          <span class="pill ${c.tier === 'core' ? 'pill-blue' : 'pill-teal'}">${c.tier === 'core' ? 'Core Common' : 'Place Optional'}</span>
        </td>
        <td>${esc(c.context)}</td>
        <td><strong>M:</strong> ${esc(c.mechanism)}<br /><strong>O:</strong> ${esc(c.outcome)}</td>
        <td>${esc(c.challengeCheck)}</td>
        <td>${esc(c.decisionTrigger)}<br /><span class="pill pill-leaf" style="margin-top:3px;">${esc(c.confidence)}</span></td>
      </tr>
    `).join('')
    : '<tr><td colspan="5">No CMO hypotheses match the selected Priority Population + Tier filter; switch Tier to "All" to view full register.</td></tr>';
}

function renderEvidenceTab() {
  const districtKeys = ['ashford', 'dartford', 'folkestone_hythe', 'maidstone'];
  document.getElementById('places-tbody').innerHTML = districtKeys.map((k) => {
    const p = FOCUS_PLACES[k];
    return `
      <tr>
        <td><strong>${esc(p.name)}</strong></td>
        <td>${esc(p.contextNote)}</td>
        <td>${esc(p.localEmphasis)}</td>
        <td class="num">${p.activeTestLearns}</td>
        <td><span class="pill pill-ochre">n &lt; 10 Guard</span><br />${esc(p.smallCellRisk)}</td>
      </tr>
    `;
  }).join('');

  document.getElementById('evidence-tbody').innerHTML = EVIDENCE_RESPONSIBILITY_MAP.map((e) => `
    <tr>
      <td><strong>${esc(e.id)}. ${esc(e.evidenceType)}</strong><br /><span class="pill ${e.tier === 'Core Common' ? 'pill-blue' : 'pill-teal'}">${esc(e.tier)}</span></td>
      <td>${esc(e.frequency)}</td>
      <td>${esc(e.deliveryPartner)}</td>
      <td>${esc(e.evalPartner)}</td>
      <td>${esc(e.activeKent)}</td>
      <td>${esc(e.gdprGuard)}</td>
    </tr>
  `).join('');
}

function renderTestLearnTab() {
  const slider = document.getElementById('rng-learning');
  const wL = Number(slider.value);
  document.getElementById('lbl-weight').textContent = `${wL}% Learning / ${100 - wL}% Equity`;
  const scored = TEST_AND_LEARN_CANDIDATES
    .map((item) => ({ ...item, ...scoreTestAndLearn(item, wL) }))
    .sort((a, b) => b.composite - a.composite);

  document.getElementById('tl-tbody').innerHTML = scored.map((r) => `
    <tr>
      <td><strong>${esc(r.id)}. ${esc(r.title)}</strong></td>
      <td>${esc(r.place)}</td>
      <td><span class="pill pill-teal">${esc(r.maturity)}</span></td>
      <td class="num">${r.learningValue}</td>
      <td class="num">${r.equityReach}</td>
      <td class="num">${r.burdenScore}</td>
      <td class="num"><strong>${r.composite}</strong></td>
      <td><span class="pill ${r.composite >= 78 ? 'pill-leaf' : 'pill-blue'}">${esc(r.proportionalityBand)}</span></td>
    </tr>
  `).join('');
}

function exportPrioritisationCsv() {
  const wL = Number(document.getElementById('rng-learning').value);
  const headers = ['ID', 'Concept', 'District', 'Maturity', 'LearningValue', 'EquityReach', 'Burden', 'CompositeScore', 'RecommendedTier'];
  const rows = TEST_AND_LEARN_CANDIDATES.map((item) => {
    const s = scoreTestAndLearn(item, wL);
    return [item.id, item.title, item.place, item.maturity, item.learningValue, item.equityReach, item.burdenScore, s.composite, s.proportionalityBand]
      .map(sanitizeCsvCell)
      .join(',');
  });
  const csv = [headers.map(sanitizeCsvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'active_kent_puo_test_and_learn_matrix.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function renderGdprTab() {
  const txt = document.getElementById('txt-payload');
  txt.value = JSON.stringify(CLEAN_SAMPLE, null, 2);

  const runCheck = () => {
    const out = document.getElementById('gdpr-output');
    const pathRes = validatePuoEvidencePath(document.getElementById('inp-path').value);
    let parsed;
    try {
      parsed = JSON.parse(txt.value);
    } catch (e) {
      out.className = 'status-box status-err';
      out.textContent = `JSON_PARSE_ERROR: ${e.message}`;
      return;
    }
    const payloadRes = validatePuoPortfolioPayload(parsed);
    const allOk = pathRes.valid && payloadRes.valid;
    out.className = `status-box ${allOk ? 'status-ok' : 'status-err'}`;
    out.textContent = JSON.stringify({
      overall: allOk ? 'PASS — UK GDPR & SMALL-CELL SAFE' : 'BLOCKED — REMEDIATION REQUIRED',
      pathCheck: pathRes,
      payloadCheck: payloadRes
    }, null, 2);
  };

  document.getElementById('btn-run-gdpr').addEventListener('click', runCheck);
  document.getElementById('btn-load-clean').addEventListener('click', () => {
    document.getElementById('inp-path').value = 'kent_puo_mel/ashford_q1_summary.csv';
    txt.value = JSON.stringify(CLEAN_SAMPLE, null, 2);
    runCheck();
  });
  document.getElementById('btn-load-pii').addEventListener('click', () => {
    document.getElementById('inp-path').value = 'kent_puo_mel/%252e%252e/child_roster.csv';
    txt.value = JSON.stringify(RISKY_SAMPLE, null, 2);
    runCheck();
  });
  runCheck();

  document.getElementById('wcag-tbody').innerHTML = ACTIVE_KENT_PALETTE.map((t) => {
    const ratio = computeContrastRatio(t.fg, t.bg);
    const grade = ratio >= 7.0 ? 'AAA' : ratio >= 4.5 ? 'AA+' : 'FAIL';
    return `
      <tr>
        <td><strong>${esc(t.name)}</strong><br /><span style="color:#435666;font-size:0.72rem;">${esc(t.note)}</span></td>
        <td><span style="display:inline-block;width:11px;height:11px;border-radius:2px;background:${t.fg};border:1px solid #999;vertical-align:-1px;margin-right:4px;"></span><code>${t.fg}</code> / <code>${t.bg}</code></td>
        <td class="num"><strong>${ratio}:1</strong></td>
        <td><span class="pill pill-leaf">${grade}</span></td>
      </tr>
    `;
  }).join('');
}

function renderBudgetTab() {
  const rate = Number(document.getElementById('rng-rate').value);
  const days = Number(document.getElementById('rng-days').value);
  const b = calculatePuoBudget(rate, days);
  document.getElementById('lbl-rate').textContent = `£${b.dayRateGbp}/day`;
  document.getElementById('lbl-days').textContent = `${b.days} days (9 weeks)`;

  document.getElementById('budget-kpis').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Phase 1 All-Inclusive Fee</div>
      <div class="kpi-val">&pound;${b.totalQuotedGbp.toLocaleString('en-GB')}.00</div>
      <div class="kpi-sub">${b.days}d &times; &pound;${b.dayRateGbp}/d (${b.capped ? 'capped at £15k' : `${b.headroomPct}% below £15k cap`})</div>
    </div>
    <div class="kpi-card leaf">
      <div class="kpi-label">Direct Budget Headroom</div>
      <div class="kpi-val">&pound;${b.headroomGbp.toLocaleString('en-GB')}.00</div>
      <div class="kpi-sub">&pound;0 UK VAT (cross-border) &bull; &pound;0 travel</div>
    </div>
    <div class="kpi-card teal">
      <div class="kpi-label">Cross-Border VAT Capacity Bonus</div>
      <div class="kpi-val">+&pound;${b.vatCapacityBonusGbp.toLocaleString('en-GB')}</div>
      <div class="kpi-sub">Extra direct fee vs. 20% VAT agency (&pound;12.5k net; +8.0% at &pound;13.5k)</div>
    </div>
    <div class="kpi-card ochre">
      <div class="kpi-label">Phase 2 Pricing Boundary</div>
      <div class="kpi-val">Unpriced (ITT Sec. 7.1)</div>
      <div class="kpi-sub">Zero assumption of subsequent commission</div>
    </div>
  `;

  document.getElementById('workplan-tbody').innerHTML = WORKPLAN_DELIVERABLES.map((d) => `
    <tr>
      <td><strong>${esc(d.id)}. ${esc(d.title)}</strong></td>
      <td><span class="pill pill-blue">${esc(d.weeks)}</span></td>
      <td class="num">${d.days}d</td>
      <td>${esc(d.outputs)}</td>
    </tr>
  `).join('');
}

initTabs();
initSelects();
renderCmoView();
renderEvidenceTab();
renderTestLearnTab();
renderGdprTab();
renderBudgetTab();

document.getElementById('rng-learning').addEventListener('input', renderTestLearnTab);
document.getElementById('btn-export-csv').addEventListener('click', exportPrioritisationCsv);
document.getElementById('rng-rate').addEventListener('input', renderBudgetTab);
document.getElementById('rng-days').addEventListener('input', renderBudgetTab);
