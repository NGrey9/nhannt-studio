import {
  BRIEF_MEASURES,
  CASE_STUDIES,
  COMMS_PLAN,
  EVALUATION_DAG,
  auditDignityFraming,
  auditWcagTokens,
  buildSafeCsv,
  computeLongitudinalModel,
  esc,
  scrubParticipantPii,
  summarizePaymentLedger,
  validateVaultPath,
  verifyEvaluationDag,
  wilsonCI,
} from './engine.mjs';

const state = {
  phase: 'interim2',
  stream: 'all',
  upliftPct: 30,
  spv: 9.5,
  audience: 'all',
  responses: [
    { touchpoint: 'Museum Visitor', score: 5, n: 412, text: 'Drawn to the Pole felt honest, accessible, and deeply engaging for our family.' },
    { touchpoint: 'School Lead', score: 5, n: 48, text: 'Climate Science workshop connected directly to our Scottish Curriculum for Excellence outcomes.' },
    { touchpoint: 'Volunteer', score: 4, n: 64, text: 'Regular check-ins and co-curation briefings help our team feel valued as partners.' },
    { touchpoint: 'Non-User Outwith Museum', score: 4, n: 120, text: 'Free community open evening in Dundee changed our expectation that the site was only for tourists.' },
    { touchpoint: 'Access Panel Co-Designer', score: 5, n: 4, text: '=SUM(A1:A5) Changing Places facility & tactile map review (masked subgroup n < 5).' },
  ],
};

function fmtGBP(val) {
  return `£${Number(val).toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function initTabs() {
  const buttons = Array.from(document.querySelectorAll('.tab-btn'));
  const panels = Array.from(document.querySelectorAll('.tab-panel'));
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => {
        const active = b.dataset.tab === target;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      panels.forEach((p) => {
        const match = p.id === `panel-${target}`;
        p.classList.toggle('active', match);
        p.hidden = !match;
      });
    });
  });
}

function renderTrajectorySvg(series) {
  const W = 560;
  const H = 220;
  const padL = 56;
  const padR = 44;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxY = Math.max(130000, ...series.map((d) => d.visitors)) * 1.06;

  const xAt = (i) => padL + (i / (series.length - 1)) * plotW;
  const yAt = (v) => padT + plotH - (v / maxY) * plotH;

  const visPoints = series.map((d, i) => `${xAt(i).toFixed(1)},${yAt(d.visitors).toFixed(1)}`).join(' ');
  const comPoints = series.map((d, i) => `${xAt(i).toFixed(1)},${yAt(d.community * 10).toFixed(1)}`).join(' ');

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((frac) => {
    const val = Math.round(maxY * frac);
    const y = yAt(val).toFixed(1);
    return `
      <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#D9E4EC" stroke-width="1" />
      <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" font-size="10.5" fill="#2E4457">${Math.round(val / 1000)}k</text>
    `;
  }).join('');

  const milestones = [
    { idx: 1, label: 'Interim 1' },
    { idx: 2, label: 'Interim 2' },
    { idx: 3, label: 'Final 2030' },
  ].map((m) => {
    const x = xAt(m.idx).toFixed(1);
    return `
      <line x1="${x}" y1="${padT}" x2="${x}" y2="${H - padB}" stroke="#6B3E00" stroke-width="1.2" stroke-dasharray="4 3" />
      <text x="${x}" y="${padT - 6}" text-anchor="middle" font-size="10" font-weight="700" fill="#6B3E00">${esc(m.label)}</text>
    `;
  }).join('');

  const xLabels = series.map((d, i) => {
    const x = xAt(i).toFixed(1);
    const yVis = yAt(d.visitors).toFixed(1);
    const yCom = yAt(d.community * 10).toFixed(1);
    return `
      <circle cx="${x}" cy="${yVis}" r="4.5" fill="#0B426B" />
      <text x="${x}" y="${Number(yVis) - 9}" text-anchor="middle" font-size="10" font-weight="700" fill="#0C1E2E">${Math.round(d.visitors / 1000)}k</text>
      <circle cx="${x}" cy="${yCom}" r="3.5" fill="#0B4F4A" />
      <text x="${x}" y="${H - 12}" text-anchor="middle" font-size="11" font-weight="700" fill="#0C1E2E">${esc(d.year)}</text>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="2027 to 2030 visitor and community engagement trajectory">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#FAFBFD" />
      ${gridLines}
      ${milestones}
      <polyline fill="none" stroke="#0B426B" stroke-width="2.8" points="${visPoints}" />
      <polyline fill="none" stroke="#0B4F4A" stroke-width="2.2" stroke-dasharray="6 4" points="${comPoints}" />
      ${xLabels}
    </svg>
  `;
}

function renderTab1() {
  const model = computeLongitudinalModel({
    phase: state.phase,
    upliftPct: state.upliftPct,
    spv: state.spv,
  });

  document.getElementById('uplift-val').textContent = `+${state.upliftPct}%`;
  document.getElementById('spv-val').textContent = `£${Number(state.spv).toFixed(2)}`;

  const kpiStrip = document.getElementById('kpi-strip');
  kpiStrip.innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Annual Visitors (${esc(model.phaseLabel.split(' ')[0])})</div>
      <div class="kpi-value">${model.annualVisitors.toLocaleString('en-GB')}</div>
      <div class="kpi-sub">2045 cumulative pace: ${(model.projected2045Cumulative / 1000000).toFixed(2)}M (${model.onTrack1M ? 'On Track >= 1M' : 'Needs Uplift'})</div>
    </div>
    <div class="kpi-card teal">
      <div class="kpi-label">Earned Spend Yield (SPV)</div>
      <div class="kpi-value">${fmtGBP(model.projectedEarned)}</div>
      <div class="kpi-sub">£${model.spv.toFixed(2)} SPV (${model.earnedDelta >= 0 ? '+' : ''}${fmtGBP(model.earnedDelta)} vs. baseline)</div>
    </div>
    <div class="kpi-card amber">
      <div class="kpi-label">Schools &amp; Volunteers</div>
      <div class="kpi-value">${model.schools} / ${model.volunteers}</div>
      <div class="kpi-sub">Active school cohorts &amp; trained volunteers</div>
    </div>
    <div class="kpi-card ok">
      <div class="kpi-label">NLHF Evidence Coverage</div>
      <div class="kpi-value">${model.evidencePct}%</div>
      <div class="kpi-sub">Activity, Access, Business &amp; Interpretation Plans</div>
    </div>
  `;

  document.getElementById('trajectory-svg-wrap').innerHTML = renderTrajectorySvg(model.series);

  const filtered = state.stream === 'all'
    ? BRIEF_MEASURES
    : BRIEF_MEASURES.filter((m) => m.stream === 'all' || m.stream === state.stream);

  const tbody = document.getElementById('measures-tbody');
  tbody.innerHTML = filtered.map((m) => {
    const ci = wilsonCI(m.pos, m.n);
    const statusClass = ci.suppressed ? 'status-warn' : 'status-ok';
    return `
      <tr>
        <td><strong>${esc(m.measure)}</strong><br /><span class="caption">${esc(m.trigger)}</span></td>
        <td>${esc(m.collector)}</td>
        <td>${m.n}</td>
        <td class="${statusClass}">${esc(ci.label)}</td>
      </tr>
    `;
  }).join('');
}

function renderResponsesAndCsv() {
  document.getElementById('record-count-pill').textContent = `${state.responses.length} Logged Records`;
  const tbody = document.getElementById('responses-tbody');
  tbody.innerHTML = state.responses.map((r) => {
    const masked = r.n < 5;
    return `
      <tr>
        <td><strong>${esc(r.touchpoint)}</strong></td>
        <td>${r.score}/5</td>
        <td class="${masked ? 'status-warn' : 'status-ok'}">${masked ? 'Masked (n<5)' : `n=${r.n}`}</td>
        <td>${esc(r.text)}</td>
      </tr>
    `;
  }).join('');

  const csv = buildSafeCsv(
    ['Touchpoint', 'Score', 'Cohort_n', 'Privacy_Status', 'Scrubbed_Reflection'],
    state.responses.map((r) => [r.touchpoint, r.score, r.n, r.n < 5 ? 'MASKED_N_LT_5' : 'REPORTABLE', r.text]),
  );
  document.getElementById('csv-preview').textContent = csv;
}

function initTab2() {
  const form = document.getElementById('telemetry-form');
  const gateResult = document.getElementById('gate-result');
  const feedbackEl = document.getElementById('feedback-text');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const tpMap = {
      visitor: 'Museum Visitor',
      school: 'School Lead',
      volunteer: 'Volunteer',
      community: 'Community Co-Curator',
      nonuser: 'Non-User Outwith Museum',
    };
    const touchpoint = tpMap[document.getElementById('touchpoint-select').value] || 'Museum Visitor';
    const score = Number(document.getElementById('rating-select').value) || 4;
    const cohortN = Math.max(1, Number(document.getElementById('cohort-n').value) || 1);
    const rawText = feedbackEl.value.trim();

    const pii = scrubParticipantPii(rawText);
    const dignity = auditDignityFraming(rawText);
    const ciDemo = wilsonCI(Math.round((score / 5) * cohortN), cohortN);

    state.responses.unshift({
      touchpoint,
      score,
      n: cohortN,
      text: pii.scrubbed || '(No text entered)',
    });
    renderResponsesAndCsv();

    const flagsHtml = dignity.flags.length
      ? `<ul>${dignity.flags.map((f) => `<li>Replace <code>${esc(f.term)}</code> &rarr; <strong>${esc(f.suggestion)}</strong></li>`).join('')}</ul>`
      : '';

    gateResult.innerHTML = `
      <div><strong>PII Scrubber:</strong> ${pii.totalRedactions} redaction(s) applied (Cards: ${pii.counts.cards}, Emails: ${pii.counts.emails}, Phones: ${pii.counts.phones}, Postcodes: ${pii.counts.postcodes}, IDs: ${pii.counts.ids}).</div>
      <div><strong>Dignity Gate:</strong> <span class="${dignity.compliant ? 'status-ok' : 'status-warn'}">${esc(dignity.summary)}</span>${flagsHtml}</div>
      <div><strong>Small-Cell Gate (n=${cohortN}):</strong> <span class="${ciDemo.suppressed ? 'status-warn' : 'status-ok'}">${esc(ciDemo.label)}</span></div>
    `;
  });

  document.getElementById('btn-test-deficit').addEventListener('click', () => {
    feedbackEl.value = '=HYPERLINK("http://evil") Our hard-to-reach charity recipients and beneficiaries visited from DD1 4XA; call 01382 309060 or email visitor@example.org.';
  });

  document.getElementById('btn-export-csv').addEventListener('click', () => {
    renderResponsesAndCsv();
    gateResult.innerHTML = '<div class="status-ok">OWASP CWE-1236 CRLF-safe CSV refreshed in preview panel (formula prefixes neutralised with leading single quote).</div>';
  });

  renderResponsesAndCsv();
}

function renderTab3() {
  const cases = state.audience === 'all'
    ? CASE_STUDIES
    : CASE_STUDIES.filter((c) => c.audience === state.audience);

  document.getElementById('cases-grid').innerHTML = cases.map((c) => `
    <article class="case-card">
      <div class="case-meta">${esc(c.id)} &middot; ${esc(c.phase)}</div>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.summary)}</p>
      <div class="caption"><strong>Plan Alignment:</strong> ${esc(c.plans)}</div>
    </article>
  `).join('');

  const comms = state.audience === 'all'
    ? COMMS_PLAN
    : COMMS_PLAN.filter((c) => c.audienceKey === state.audience);

  document.getElementById('comms-tbody').innerHTML = comms.map((c) => `
    <tr>
      <td><strong>${esc(c.group)}</strong></td>
      <td>${esc(c.format)}</td>
      <td>${esc(c.cadence)}</td>
      <td>${esc(c.utility)}</td>
    </tr>
  `).join('');
}

function initTab3() {
  document.getElementById('audience-filter').addEventListener('change', (e) => {
    state.audience = e.target.value;
    renderTab3();
  });

  const checkVault = () => {
    const val = document.getElementById('vault-path-input').value;
    const res = validateVaultPath(val);
    document.getElementById('vault-result').innerHTML = `
      <span class="${res.ok ? 'status-ok' : 'status-danger'}">${res.ok ? 'ALLOW' : 'BLOCK'}: ${esc(res.reason)}</span>
    `;
  };
  document.getElementById('btn-vault-check').addEventListener('click', checkVault);
  renderTab3();
  checkVault();
}

function renderTab4() {
  const dagCheck = verifyEvaluationDag(EVALUATION_DAG);
  document.getElementById('dag-status-pill').textContent = dagCheck.valid
    ? `${dagCheck.order.length} Nodes · Valid Acyclic`
    : 'DAG ERROR';

  document.getElementById('dag-tbody').innerHTML = EVALUATION_DAG.map((n) => `
    <tr>
      <td><strong>${esc(n.id)}</strong></td>
      <td>${esc(n.title)} <span class="caption">(${esc(n.milestone)})</span></td>
      <td>${esc(n.window)}</td>
      <td>${n.deps.length ? esc(n.deps.join(', ')) : 'Start'}</td>
    </tr>
  `).join('');

  const ledger = summarizePaymentLedger();
  document.getElementById('ledger-tbody').innerHTML = ledger.rows.map((r) => `
    <tr>
      <td><strong>${esc(r.stage)}</strong><br /><span class="caption">${esc(r.deliverable)}</span></td>
      <td>${r.days}d</td>
      <td>${fmtGBP(r.visitAllowance)}</td>
      <td><strong>${fmtGBP(r.total)}</strong></td>
    </tr>
  `).join('') + `
    <tr class="total-row">
      <td>TOTAL (All-Inclusive Excl. VAT; £${ledger.headroomBelowCap} under £27k cap)</td>
      <td>${ledger.totalDays}d</td>
      <td>${fmtGBP(ledger.totalAllowance)}</td>
      <td>${fmtGBP(ledger.grandTotal)}</td>
    </tr>
  `;

  const wcag = auditWcagTokens();
  document.getElementById('wcag-status-pill').textContent = `${wcag.passed}/${wcag.total} AAA PASS`;
  document.getElementById('wcag-tbody').innerHTML = wcag.results.map((t) => `
    <tr>
      <td>${esc(t.name)}</td>
      <td><code>${esc(t.fg)}</code></td>
      <td><code>${esc(t.bg)}</code></td>
      <td class="${t.passAAA ? 'status-ok' : 'status-danger'}">${t.ratio}:1 (${t.passAAA ? 'AAA PASS' : 'FAIL'})</td>
    </tr>
  `).join('');
}

function initControls() {
  document.getElementById('phase-select').addEventListener('change', (e) => {
    state.phase = e.target.value;
    renderTab1();
  });
  document.getElementById('stream-select').addEventListener('change', (e) => {
    state.stream = e.target.value;
    renderTab1();
  });
  document.getElementById('uplift-range').addEventListener('input', (e) => {
    state.upliftPct = Number(e.target.value);
    renderTab1();
  });
  document.getElementById('spv-range').addEventListener('input', (e) => {
    state.spv = Number(e.target.value);
    renderTab1();
  });
}

initTabs();
initControls();
renderTab1();
initTab2();
initTab3();
renderTab4();
