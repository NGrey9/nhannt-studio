import {
  esc,
  COEXISTENCE_METRICS,
  HYBRID_SCENARIOS,
  SPECTRUM_DIMENSIONS,
  SCOPE_AREAS,
  HORIZON_TECH_CARDS,
  STUDY_DELIVERABLES,
  EVALUATION_CRITERIA,
  MANDATORY_RULES,
  STAKEHOLDER_EVIDENCE_SAMPLE,
  STUDY_MILESTONES,
  evaluateSpectrumPolicy,
  wilsonCI,
  buildSafeCsv,
  scrubOperatorPii,
  validateVaultPath,
  validateStudyDag,
  auditContrastPalette,
} from "./engine.mjs";

function initTabs() {
  const buttons = [...document.querySelectorAll(".tab-btn")];
  const panels = [...document.querySelectorAll(".tab-panel")];
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach((p) => {
        p.classList.toggle("is-active", p.id === `panel${target.charAt(0).toUpperCase()}${target.slice(1)}`);
      });
    });
  });
}

function renderCoexistPanel(key) {
  const sc = HYBRID_SCENARIOS[key] || HYBRID_SCENARIOS.d2d_mobile;
  document.getElementById("svgScenarioTitle").textContent = `Coexistence Profile — ${sc.name} (0–100)`;
  document.getElementById("scenarioCaption").textContent = sc.caption;
  document.getElementById("scenarioCallout").innerHTML = `<strong>UK Policy Takeaway:</strong> ${esc(sc.callout)}`;

  const barMaxW = 240;
  const rowsSvg = COEXISTENCE_METRICS.map((m, idx) => {
    const val = sc.scores[m.id] ?? 0;
    const ref = m.refScore;
    const y = 14 + idx * 36;
    const wVal = Math.round((val / 100) * barMaxW);
    const wRef = Math.round((ref / 100) * barMaxW);
    const fill = val >= 88 ? "#0B525B" : "#0B2545";
    return `
      <g>
        <text x="166" y="${y + 11}" text-anchor="end" fill="#0E1A2B" font-size="11" font-weight="700">${esc(m.label)}</text>
        <rect x="176" y="${y}" width="${barMaxW}" height="12" rx="3" fill="#E6EEF6" />
        <rect x="176" y="${y}" width="${wVal}" height="12" rx="3" fill="${fill}" />
        <text x="${182 + wVal}" y="${y + 10}" fill="#0E1A2B" font-size="10.5" font-weight="700">${esc(val)}/100</text>
        <rect x="176" y="${y + 15}" width="${wRef}" height="5" rx="2" fill="#8C3508" opacity="0.82" />
        <text x="${182 + wRef}" y="${y + 20}" fill="#33465E" font-size="9.2">Excl. Ref ${esc(ref)}/100</text>
      </g>`;
  }).join("");

  document.getElementById("coexistSvgWrap").innerHTML = `
    <svg viewBox="0 0 540 250" role="img" aria-label="Horizontal bar chart comparing ${esc(sc.name)} against exclusive-only baseline across 6 coexistence metrics">
      ${rowsSvg}
      <g transform="translate(18, 238)">
        <rect x="0" y="-8" width="10" height="8" rx="2" fill="#0B2545" />
        <text x="14" y="0" fill="#33465E" font-size="9.5">Selected Scenario</text>
        <rect x="122" y="-8" width="10" height="8" rx="2" fill="#0B525B" />
        <text x="136" y="0" fill="#33465E" font-size="9.5">High Alignment (&ge;88)</text>
        <rect x="256" y="-8" width="10" height="6" rx="2" fill="#8C3508" />
        <text x="270" y="0" fill="#33465E" font-size="9.5">Exclusive-Only Baseline</text>
      </g>
    </svg>`;

  document.getElementById("dimensionsGrid").innerHTML = SPECTRUM_DIMENSIONS.map((d) => `
    <article class="mini-card ${esc(d.tone)}">
      <h4>${esc(d.title)}</h4>
      <p>${esc(d.body)}</p>
      <span class="chip ${esc(d.tone)}">${esc(d.tag)}</span>
    </article>`).join("");

  document.getElementById("coexistTableBody").innerHTML = COEXISTENCE_METRICS.map((m) => {
    const val = sc.scores[m.id] ?? 0;
    const diff = val - m.refScore;
    const deltaStr = diff > 0 ? `+${diff} pts` : `${diff} pts`;
    const cls = diff > 0 ? "teal" : diff < 0 ? "copper" : "";
    return `
      <tr>
        <td><strong>${esc(m.label)}</strong></td>
        <td><strong>${esc(val)} / 100</strong></td>
        <td>${esc(m.refScore)} / 100</td>
        <td><span class="chip ${cls}">${esc(deltaStr)}</span></td>
        <td>${esc(m.question)}</td>
      </tr>`;
  }).join("");
}

function renderScopeAreas() {
  document.getElementById("scopeGrid").innerHTML = SCOPE_AREAS.map((s) => `
    <article class="stream-card ${esc(s.tone)}">
      <h3>${esc(s.id)}: ${esc(s.title)}</h3>
      <p>${esc(s.body)}</p>
      <span class="stream-foot">${esc(s.foot)}</span>
    </article>`).join("");
}

function updateTechModel() {
  const enabler = document.getElementById("enablerSelect").value;
  const regime = document.getElementById("regimeSelect").value;
  const guardMhz = Number(document.getElementById("simGuard").value);
  const latencyMs = Number(document.getElementById("simLatency").value);
  const includeD2d = document.getElementById("simD2d").checked;
  const sandboxActive = document.getElementById("simSandbox").checked;

  document.getElementById("guardLabel").textContent = `${guardMhz} MHz`;
  document.getElementById("latLabel").textContent = `${latencyMs} ms`;

  const res = evaluateSpectrumPolicy({ enabler, regime, guardMhz, latencyMs, includeD2d, sandboxActive });

  document.getElementById("techMetrics").innerHTML = `
    <div class="m-tile"><span>Spectral Efficiency</span><strong>${esc(res.effScore)} / 100</strong></div>
    <div class="m-tile"><span>Interference Margin</span><strong>${esc(res.interferenceMarginDb)} dB</strong></div>
    <div class="m-tile"><span>Investment Certainty</span><strong>${esc(res.certaintyScore)} / 100</strong></div>
    <div class="m-tile"><span>Technology Maturity</span><strong>${esc(res.trlLabel)}</strong></div>`;

  document.getElementById("techVerdict").innerHTML = `<strong>UK Policy Diagnostic:</strong> ${esc(res.verdict)}`;
}

function renderEvidenceAndCsv() {
  document.getElementById("wilsonTableBody").innerHTML = STAKEHOLDER_EVIDENCE_SAMPLE.map((r) => {
    const ci = wilsonCI(r.supportive, r.consulted, 5);
    const guardBadge = ci.suppressed
      ? `<span class="chip copper">Suppressed (n &lt; 5 confidentiality)</span>`
      : `<span class="chip teal">Published (n &gt;= 5)</span>`;
    return `
      <tr>
        <td><strong>${esc(r.cohort)}</strong></td>
        <td>${esc(r.consulted)}</td>
        <td>${ci.suppressed ? "<em>Suppressed</em>" : esc(r.supportive)}</td>
        <td><span class="chip">${esc(ci.label)}</span></td>
        <td>${guardBadge}</td>
      </tr>`;
  }).join("");
  document.getElementById("csvPreview").value = buildSafeCsv(STAKEHOLDER_EVIDENCE_SAMPLE);
}

function renderHorizonAndDeliverables() {
  document.getElementById("horizonGrid").innerHTML = HORIZON_TECH_CARDS.map((t) => `
    <article class="stream-card ${esc(t.tone)}">
      <h3>${esc(t.title)}</h3>
      <p><strong>Definition:</strong> ${esc(t.definition)}<br /><strong>Exists Now:</strong> ${esc(t.now)}<br /><strong>Possible Later:</strong> ${esc(t.later)}</p>
      <span class="stream-foot">${esc(t.foot)}</span>
    </article>`).join("");

  document.getElementById("deliverablesTableBody").innerHTML = STUDY_DELIVERABLES.map((d) => `
    <tr>
      <td><span class="chip">${esc(d.id)}</span></td>
      <td>${esc(d.spec)}</td>
    </tr>`).join("");

  document.getElementById("criteriaTableBody").innerHTML = EVALUATION_CRITERIA.map((c) => `
    <tr>
      <td><strong>${esc(c.criterion)}</strong></td>
      <td><span class="chip">${esc(c.weight)}</span></td>
      <td>${esc(c.proof)}</td>
    </tr>`).join("");

  document.getElementById("rulesList").innerHTML = MANDATORY_RULES.map((r, idx) =>
    `<div class="stack-item"><strong>Rule ${idx + 1}:</strong> ${esc(r)}</div>`
  ).join("");
}

function renderSecurityAndAudit() {
  const runScrub = () => {
    const res = scrubOperatorPii(document.getElementById("piiInput").value);
    document.getElementById("piiOutput").textContent =
      `Redacted ${res.total} UK operator PII tokens (Ofcom-ID:${res.counts.licenceId}, Coords:${res.counts.coords}, Email:${res.counts.email}, Postcode:${res.counts.postcode}, Phone:${res.counts.phone})\n${res.redacted}`;
  };
  document.getElementById("btnScrubPii").addEventListener("click", runScrub);
  runScrub();

  const runPathCheck = () => {
    const res = validateVaultPath(document.getElementById("pathInput").value);
    document.getElementById("pathOutput").textContent =
      res.ok ? `ALLOW — ${res.reason}\nNormalized: ${res.normalized}` : `FAIL CLOSED — Blocked: ${res.reason}`;
  };
  document.getElementById("btnCheckPath").addEventListener("click", runPathCheck);
  document.getElementById("btnAttackPath").addEventListener("click", () => {
    document.getElementById("pathInput").value = "UKSPF-SpectrumStudy-2027/../../etc/mno_secret.csv%00.txt";
    runPathCheck();
  });
  runPathCheck();

  const dag = validateStudyDag(STUDY_MILESTONES);
  document.getElementById("dagSummary").innerHTML = dag.ok
    ? `<strong>DAG Verified Acyclic:</strong> ${esc(dag.nodeCount)} tasks &bull; <strong>${esc(dag.totalDays.toFixed(1))} Principal Days</strong> (&pound;28,800.00 fixed excl. VAT @ &pound;720/d) &bull; Order: <code>${esc(dag.order.join(" -> "))}</code>`
    : `<strong>DAG Error:</strong> ${esc(dag.reason)}`;

  document.getElementById("dagTableBody").innerHTML = STUDY_MILESTONES.map((m) => `
    <tr>
      <td><strong>${esc(m.id)}</strong> &mdash; ${esc(m.label)}</td>
      <td>${esc(m.window)}</td>
      <td>${esc(m.days.toFixed(1))}d</td>
      <td><code>${esc(m.deps.length ? m.deps.join(", ") : "START")}</code></td>
    </tr>`).join("");

  const audit = auditContrastPalette();
  document.getElementById("kpiAudit").textContent = `${audit.passed}/${audit.total} AAA`;
  document.getElementById("contrastTableBody").innerHTML = audit.results.map((r) => `
    <tr>
      <td>${esc(r.name)}</td>
      <td><span class="swatch" style="color:${esc(r.fg)};background:${esc(r.bg)};">Aa ${esc(r.fg)}</span></td>
      <td><strong>${esc(r.ratio.toFixed(2))}:1</strong></td>
      <td><span class="chip ${r.passAAA ? "teal" : "copper"}">${r.passAAA ? "PASS AAA" : "FAIL"}</span></td>
    </tr>`).join("");
}

function init() {
  initTabs();
  renderCoexistPanel("d2d_mobile");
  renderScopeAreas();
  updateTechModel();
  renderEvidenceAndCsv();
  renderHorizonAndDeliverables();
  renderSecurityAndAudit();

  document.getElementById("scenarioSelect").addEventListener("change", (e) => renderCoexistPanel(e.target.value));
  ["enablerSelect", "regimeSelect", "simGuard", "simLatency", "simD2d", "simSandbox"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("input", updateTechModel);
    el.addEventListener("change", updateTechModel);
  });
  document.getElementById("btnRefreshCsv").addEventListener("click", renderEvidenceAndCsv);
}

init();
