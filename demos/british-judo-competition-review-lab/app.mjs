import {
  FRICTION_CARDS,
  COMPETITION_LEVELS,
  EIGHT_PILLARS,
  SIX_DELIVERABLES,
  OVERSEAS_BENCHMARKS,
  CONSULTATION_COHORTS,
  REVIEW_DAG_TASKS,
  esc,
  getCohortBreakdown,
  modelEventSustainability,
  wilsonCI,
  buildSafeCsv,
  scrubBjaPii,
  validateVaultPath,
  validateReviewDag,
  auditContrastPalette,
} from './engine.mjs';

function renderSurveySvg(items) {
  const rowH = 38;
  const topPad = 14;
  const chartH = topPad + items.length * rowH + 34;
  const labelW = 156;
  const maxBarW = 330;

  const bars = items
    .map((m, i) => {
      const y = topPad + i * rowH;
      const wSel = Math.max(8, Math.round((m.pct / 100) * maxBarW));
      const wAll = Math.max(8, Math.round((m.allPct / 100) * maxBarW));
      const fill = m.key === 'competitions' ? '#8F1126' : '#0B2453';
      return `
        <text x="${labelW - 8}" y="${y + 18}" text-anchor="end" fill="#121722" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700">${esc(m.label)}</text>
        <rect x="${labelW}" y="${y + 2}" width="${maxBarW}" height="14" rx="3" fill="#EBE9DF" />
        <rect x="${labelW}" y="${y + 2}" width="${wSel}" height="14" rx="3" fill="${fill}" />
        <text x="${labelW + wSel + 6}" y="${y + 13}" fill="${fill}" font-family="Consolas, monospace" font-size="10.5" font-weight="700">${esc(m.pct)}%</text>

        <rect x="${labelW}" y="${y + 19}" width="${maxBarW}" height="8" rx="2" fill="#F2F1EC" />
        <rect x="${labelW}" y="${y + 19}" width="${wAll}" height="8" rx="2" fill="#145032" />
        <text x="${labelW + wAll + 6}" y="${y + 26.5}" fill="#145032" font-family="Consolas, monospace" font-size="9.5" font-weight="700">All ${esc(m.allPct)}%</text>
      `;
    })
    .join('');

  const legendY = chartH - 12;
  return `
    <svg viewBox="0 0 560 ${chartH}" role="img" aria-label="Horizontal bar chart comparing selected Appendix 5 cohort retention motivations against all 689 respondents">
      ${bars}
      <g font-family="Segoe UI, Arial, sans-serif" font-size="9.5" fill="#343C4D" font-weight="700">
        <rect x="16" y="${legendY - 8}" width="10" height="8" rx="2" fill="#0B2453" />
        <text x="30" y="${legendY}">Selected Cohort (%)</text>
        <rect x="162" y="${legendY - 8}" width="10" height="8" rx="2" fill="#8F1126" />
        <text x="176" y="${legendY}">Competitions Driver Highlight</text>
        <rect x="358" y="${legendY - 8}" width="10" height="8" rx="2" fill="#145032" />
        <text x="372" y="${legendY}">All Survey Baseline (n=689)</text>
      </g>
    </svg>
  `;
}

function renderSurvey() {
  const key = document.getElementById('cohortSelect').value;
  const { cohort, items } = getCohortBreakdown(key);

  document.getElementById('kpiCohort').textContent = `n = ${cohort.n}`;
  document.getElementById('svgCohortTitle').textContent = `Retention Drivers — ${cohort.label}`;
  document.getElementById('surveySvgWrap').innerHTML = renderSurveySvg(items);
  document.getElementById('surveyCaption').textContent = cohort.note;

  document.getElementById('surveyTableBody').innerHTML = items
    .map((m) => {
      const sign = m.delta > 0 ? `+${m.delta} pp` : `${m.delta} pp`;
      const cls = m.key === 'competitions' && m.delta < -5 ? 'badge-crimson' : m.delta >= 3 ? 'badge-pine' : 'badge-navy';
      return `
        <tr>
          <td><strong>${esc(m.label)}</strong></td>
          <td>${esc(m.count)} / ${esc(cohort.n)}</td>
          <td><strong>${esc(m.pct)}%</strong></td>
          <td>${esc(m.allPct)}%</td>
          <td><span class="badge ${cls}">${esc(sign)}</span></td>
          <td>${esc(m.implication)}</td>
        </tr>
      `;
    })
    .join('');

  document.getElementById('frictionCards').innerHTML = FRICTION_CARDS.map(
    (f) => `
      <div class="card-mini">
        <strong>${esc(f.title)}</strong>
        <p>${esc(f.detail)}</p>
        <div class="mini-meta"><span class="badge ${esc(f.badgeClass)}">${esc(f.badge)}</span></div>
      </div>
    `
  ).join('');

  document.getElementById('surveyCallout').innerHTML =
    '<strong>Core Empirical Insight:</strong> Closing the <strong>27.4 pp competition engagement gap</strong> between Likely (36.2%) and Unsure (8.8%) members via welcoming Level 1&ndash;2 festival pools and predictable scheduling is the single highest-leverage retention opportunity in British Judo&rsquo;s own data.';
}

function renderLevels() {
  document.getElementById('levelsGrid').innerHTML = COMPETITION_LEVELS.map(
    (l) => `
      <article class="card-mini ${esc(l.accent)}">
        <strong>${esc(l.title)}</strong>
        <p>${esc(l.detail)}</p>
        <div class="mini-meta">${esc(l.meta)}</div>
      </article>
    `
  ).join('');
}

function renderEventModeller() {
  const fee = Number(document.getElementById('simFee').value);
  const entries = Number(document.getElementById('simEntries').value);
  document.getElementById('feeLabel').textContent = `£${fee}`;
  document.getElementById('entriesLabel').textContent = String(entries);

  const res = modelEventSustainability({
    level: document.getElementById('simLevel').value,
    format: document.getElementById('simFormat').value,
    feeGbp: fee,
    entries,
    staggered: document.getElementById('simStaggered').checked,
    inclusive: document.getElementById('simInclusive').checked,
  });

  const netFmt = res.netSurplus >= 0 ? `+£${res.netSurplus.toLocaleString('en-GB')}` : `-£${Math.abs(res.netSurplus).toLocaleString('en-GB')}`;
  document.getElementById('eventMetrics').innerHTML = `
    <div class="metric-box">
      <span>Club / Area Net Balance</span>
      <strong>${esc(netFmt)}</strong>
    </div>
    <div class="metric-box">
      <span>Guaranteed Contests / Judoka</span>
      <strong>${esc(res.minContests)} bouts</strong>
    </div>
    <div class="metric-box">
      <span>Est. Weigh-In Wait Time</span>
      <strong>${esc(res.estWaitMins)} mins</strong>
    </div>
    <div class="metric-box">
      <span>Family Affordability Signal</span>
      <strong>${esc(res.affordability)}</strong>
    </div>
  `;

  document.getElementById('eventGuidance').innerHTML =
    `<strong>Revenue vs. Cost:</strong> £${esc(res.grossRev.toLocaleString('en-GB'))} gross vs. £${esc(res.totalCost.toLocaleString('en-GB'))} cost.<br /><strong>Tournament Handbook Decision:</strong> ${esc(res.handbookAction)}`;
}

function renderWilsonAndCsv() {
  const tbody = document.getElementById('wilsonTableBody');
  const rows = [
    ['Network_Cohort', 'Consulted_n', 'Supporting_Reform', 'Rate_Pct', 'Wilson_95_Low', 'Wilson_95_High', 'UK_GDPR_Guard', 'Audit_Note'],
  ];

  tbody.innerHTML = CONSULTATION_COHORTS.map((c, idx) => {
    const w = wilsonCI(c.support, c.n);
    const rateTxt = w.suppressed ? 'MASKED (n < 5)' : `${w.rate}% (${w.low}% - ${w.high}%)`;
    const cls = w.suppressed ? 'badge-crimson' : 'badge-pine';
    const note = idx === 0
      ? '=SUM(B2:B6) formula test'
      : idx === 1
        ? 'Area organiser note\r\n+CMD|calc!A0 injected line'
        : 'Anonymised consultation note';

    rows.push([
      c.cohort,
      c.n,
      w.suppressed ? 'SUPPRESSED' : c.support,
      w.suppressed ? 'SUPPRESSED' : w.rate,
      w.suppressed ? 'SUPPRESSED' : w.low,
      w.suppressed ? 'SUPPRESSED' : w.high,
      w.reason,
      note,
    ]);

    return `
      <tr>
        <td><strong>${esc(c.cohort)}</strong></td>
        <td>${esc(c.n)}</td>
        <td>${w.suppressed ? '<em>Suppressed</em>' : esc(c.support)}</td>
        <td><code>${esc(rateTxt)}</code></td>
        <td><span class="badge ${cls}">${esc(w.reason)}</span></td>
      </tr>
    `;
  }).join('');

  document.getElementById('csvPreview').value = buildSafeCsv(rows);
}

function renderRoadmapTab() {
  document.getElementById('pillarsGrid').innerHTML = EIGHT_PILLARS.map(
    (p) => `
      <article class="card-mini">
        <strong>${esc(p.title)}</strong>
        <p>${esc(p.detail)}</p>
      </article>
    `
  ).join('');

  document.getElementById('deliverablesTableBody').innerHTML = SIX_DELIVERABLES.map(
    (d) => `
      <tr>
        <td><strong>${esc(d.name)}</strong></td>
        <td>${esc(d.detail)}</td>
      </tr>
    `
  ).join('');

  document.getElementById('benchmarkCards').innerHTML = OVERSEAS_BENCHMARKS.map(
    (b) => `
      <div class="card-mini pine">
        <strong>${esc(b.title)}</strong>
        <p>${esc(b.note)}</p>
      </div>
    `
  ).join('');
}

function renderSecurityTab() {
  const runScrub = () => {
    const res = scrubBjaPii(document.getElementById('piiInput').value);
    document.getElementById('piiOutput').textContent = `Redactions Applied: ${res.redactions}\n${res.scrubbed}`;
  };
  runScrub();
  document.getElementById('btnScrubPii').addEventListener('click', runScrub);

  const runPath = () => {
    const res = validateVaultPath(document.getElementById('pathInput').value);
    document.getElementById('pathOutput').textContent = res.valid
      ? `PASS — ${res.reason}\nNormalized: ${res.normalized}`
      : `FAIL CLOSED — ${res.reason}`;
  };
  runPath();
  document.getElementById('btnCheckPath').addEventListener('click', runPath);
  document.getElementById('btnAttackPath').addEventListener('click', () => {
    document.getElementById('pathInput').value = 'BritishJudo-CompReview/../../HR/salaries.xlsx';
    runPath();
  });

  const dag = validateReviewDag(REVIEW_DAG_TASKS);
  document.getElementById('dagSummary').innerHTML =
    `<strong>DAG Status:</strong> ${esc(dag.reason)} &bull; Board Sign-Off strictly 1 June 2027.`;

  document.getElementById('dagTableBody').innerHTML = REVIEW_DAG_TASKS.map(
    (t) => `
      <tr>
        <td><strong>${esc(t.id)}</strong>: ${esc(t.label)}</td>
        <td><span class="badge badge-navy">${esc(t.window)}</span></td>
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
        <td><span class="badge ${a.aaa ? 'badge-pine' : 'badge-crimson'}">${a.aaa ? 'AAA PASS' : 'FAIL'}</span></td>
      </tr>
    `
    )
    .join('');
}

function setupTabs() {
  const buttons = [...document.querySelectorAll('.tab-btn')];
  const panels = {
    survey: document.getElementById('panelSurvey'),
    event: document.getElementById('panelEvent'),
    roadmap: document.getElementById('panelRoadmap'),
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
  renderSurvey();
  renderLevels();
  renderEventModeller();
  renderWilsonAndCsv();
  renderRoadmapTab();
  renderSecurityTab();

  document.getElementById('cohortSelect').addEventListener('change', renderSurvey);
  ['simLevel', 'simFormat', 'simFee', 'simEntries', 'simStaggered', 'simInclusive'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderEventModeller);
    document.getElementById(id).addEventListener('change', renderEventModeller);
  });
  document.getElementById('btnRefreshCsv').addEventListener('click', renderWilsonAndCsv);
});
