import {
  esc,
  HOUSING_PATHWAYS,
  SPECTRUM_PROFILES,
  STRUCTURAL_GAPS,
  ITT_OBJECTIVES,
  GOVERNANCE_BODIES,
  ITT_OUTPUTS,
  ETHICS_PILLARS,
  COHORT_SAMPLE_SYNTHESIS,
  RESEARCH_MILESTONES,
  modelHousingScenario,
  wilsonCI,
  buildSafeCsv,
  scrubIrishPii,
  validateVaultPath,
  validateResearchDag,
  auditContrastPalette,
} from "./engine.mjs";

const $ = (id) => document.getElementById(id);

function initTabs() {
  const btns = [...document.querySelectorAll(".tab-btn")];
  const panels = [...document.querySelectorAll(".tab-panel")];
  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      btns.forEach((b) => {
        const active = b.dataset.tab === target;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        p.classList.toggle("is-active", p.id === `panel${target.charAt(0).toUpperCase()}${target.slice(1)}`);
      });
    });
  });
}

function renderPathwayChart(spectrumKey) {
  const profile = SPECTRUM_PROFILES[spectrumKey] || SPECTRUM_PROFILES.all;
  const baseline = SPECTRUM_PROFILES.all.scores;
  $("svgSpectrumTitle").textContent = `Barrier Intensity — ${profile.name} (0–100)`;
  $("pathwayCaption").textContent = profile.note;
  $("pathwayCallout").innerHTML = `<strong>Key Co-Design Insight:</strong> ${esc(profile.callout)}`;

  const rowH = 38;
  const topPad = 14;
  const labelX = 165;
  const barX = 174;
  const maxW = 280;
  const svgH = topPad + HOUSING_PATHWAYS.length * rowH + 30;

  let rowsSvg = "";
  HOUSING_PATHWAYS.forEach((pw, i) => {
    const y = topPad + i * rowH;
    const val = profile.scores[pw.id];
    const base = baseline[pw.id];
    const wSel = Math.round((val / 100) * maxW);
    const wBase = Math.round((base / 100) * maxW);
    const isTop = val >= 84;
    const fillSel = isTop ? "#8C310C" : "#0C4A3E";

    rowsSvg += `
      <text x="${labelX}" y="${y + 13}" text-anchor="end" fill="#111F1C" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700">${esc(pw.label)}</text>
      <rect x="${barX}" y="${y + 2}" width="${maxW}" height="12" rx="3" fill="#EFECE3" />
      <rect x="${barX}" y="${y + 2}" width="${wSel}" height="12" rx="3" fill="${fillSel}" />
      <text x="${barX + wSel + 7}" y="${y + 12}" fill="#111F1C" font-family="Consolas, monospace" font-size="11" font-weight="700">${val}/100</text>
      <rect x="${barX}" y="${y + 17}" width="${wBase}" height="7" rx="2" fill="#14365D" opacity="0.78" />
      <text x="${barX + wBase + 7}" y="${y + 24}" fill="#2B423D" font-family="Consolas, monospace" font-size="10">All ${base}/100</text>
    `;
  });

  const legY = svgH - 12;
  $("pathwaySvgWrap").innerHTML = `
    <svg viewBox="0 0 560 ${svgH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustrative barrier intensity across Ireland's 6 housing pathways">
      ${rowsSvg}
      <rect x="14" y="${legY - 8}" width="10" height="8" rx="2" fill="#0C4A3E" />
      <text x="29" y="${legY}" fill="#111F1C" font-family="Segoe UI, Arial, sans-serif" font-size="10.5">Selected Spectrum</text>
      <rect x="142" y="${legY - 8}" width="10" height="8" rx="2" fill="#8C310C" />
      <text x="157" y="${legY}" fill="#111F1C" font-family="Segoe UI, Arial, sans-serif" font-size="10.5">Severe Barrier (&ge;84)</text>
      <rect x="290" y="${legY - 8}" width="10" height="8" rx="2" fill="#14365D" opacity="0.78" />
      <text x="305" y="${legY}" fill="#111F1C" font-family="Segoe UI, Arial, sans-serif" font-size="10.5">All-Spectra Baseline</text>
    </svg>
  `;

  $("pathwayTableBody").innerHTML = HOUSING_PATHWAYS.map((pw) => {
    const val = profile.scores[pw.id];
    const base = baseline[pw.id];
    const diff = val - base;
    const diffTxt = diff === 0 ? "0 pts" : diff > 0 ? `+${diff} pts` : `${diff} pts`;
    const cls = diff > 0 ? "warn" : "ok";
    return `
      <tr>
        <td><strong>${esc(pw.label)}</strong></td>
        <td><span class="tag-badge navy">${esc(pw.articles)}</span></td>
        <td><strong>${val} / 100</strong></td>
        <td>${base} / 100</td>
        <td><span class="pill-num ${cls}">${esc(diffTxt)}</span></td>
        <td>${esc(pw.inquiry)}</td>
      </tr>
    `;
  }).join("");
}

function renderStaticTab1() {
  $("gapsGrid").innerHTML = STRUCTURAL_GAPS.map((g) => `
    <article class="mini-card ${esc(g.tone)}">
      <div>
        <h4>${esc(g.title)}</h4>
        <p>${esc(g.body)}</p>
      </div>
      <span class="tag-badge ${esc(g.tone)}">${esc(g.tag)}</span>
    </article>
  `).join("");

  $("objectivesGrid").innerHTML = ITT_OBJECTIVES.map((obj) => `
    <article class="info-tile ${esc(obj.tone)}">
      <h3>${esc(obj.id)}: ${esc(obj.title)}</h3>
      <p>${esc(obj.body)}</p>
      <div class="info-foot">${esc(obj.priority)}</div>
    </article>
  `).join("");
}

function renderModelSimulator() {
  const income = Number($("simIncome").value);
  const cost = Number($("simCost").value);
  $("incomeLabel").textContent = `€${income.toLocaleString("en-IE")}`;
  $("costLabel").textContent = `€${cost.toLocaleString("en-IE")}`;

  const res = modelHousingScenario({
    pathway: $("simPathway").value,
    standard: $("simStandard").value,
    income,
    cost,
    hasPa: $("simPa").checked,
    hasAt: $("simAt").checked,
  });

  $("modelMetrics").innerHTML = `
    <div class="metric-box">
      <span>Housing + Disability Burden</span>
      <strong>${esc(res.burdenPct)}%</strong>
    </div>
    <div class="metric-box">
      <span>UN CRPD Alignment Score</span>
      <strong>${esc(res.crpdScore)} / 100</strong>
    </div>
    <div class="metric-box">
      <span>Affordability Signal</span>
      <strong>${esc(res.affordabilityStatus)}</strong>
    </div>
    <div class="metric-box">
      <span>Rights Realisation Band</span>
      <strong>${esc(res.alignmentBand)}</strong>
    </div>
  `;
  $("modelGuidance").innerHTML = `<strong>Policy &amp; Rights Diagnostic:</strong> ${esc(res.guidance)}`;
}

function renderWilsonAndCsv() {
  $("wilsonTableBody").innerHTML = COHORT_SAMPLE_SYNTHESIS.map((row) => {
    const ci = wilsonCI(row.barrierCount, row.n, 5);
    const badgeCls = ci.suppressed ? "warn" : "ok";
    const guardTxt = ci.suppressed ? "Suppressed (n < 5 EU GDPR Art. 9)" : "Published (n >= 5)";
    return `
      <tr>
        <td><strong>${esc(row.cohort)}</strong></td>
        <td>${row.n}</td>
        <td>${ci.suppressed ? "<em>Suppressed</em>" : row.barrierCount}</td>
        <td><span class="pill-num">${esc(ci.label)}</span></td>
        <td><span class="pill-num ${badgeCls}">${esc(guardTxt)}</span></td>
      </tr>
    `;
  }).join("");

  $("csvPreview").value = buildSafeCsv(COHORT_SAMPLE_SYNTHESIS);
}

function renderTab3() {
  $("govGrid").innerHTML = GOVERNANCE_BODIES.map((g) => `
    <article class="info-tile ${esc(g.tone)}">
      <h3>${esc(g.title)}</h3>
      <p>${esc(g.body)}</p>
      <div class="info-foot">${esc(g.foot)}</div>
    </article>
  `).join("");

  $("outputsTableBody").innerHTML = ITT_OUTPUTS.map((o) => `
    <tr>
      <td><strong>${esc(o.when)}</strong></td>
      <td>${esc(o.spec)}</td>
    </tr>
  `).join("");

  $("ethicsCards").innerHTML = ETHICS_PILLARS.map((e) => `
    <article class="info-tile navy">
      <h3>${esc(e.title)}</h3>
      <p>${esc(e.body)}</p>
    </article>
  `).join("");
}

function renderTab4() {
  const runPii = () => {
    const res = scrubIrishPii($("piiInput").value);
    $("piiOutput").textContent = `REDACTED (${res.total} tokens — PPSN:${res.counts.ppsn}, Email:${res.counts.email}, Eircode:${res.counts.eircode}, IE Phone:${res.counts.phone}, CaseID:${res.counts.caseId}):\n${res.redacted}`;
  };
  $("btnScrubPii").addEventListener("click", runPii);
  runPii();

  const runPath = (candidate) => {
    const v = validateVaultPath(candidate);
    $("pathOutput").textContent = v.ok
      ? `PASS — ${v.reason}\nNormalized: ${v.normalized}`
      : `FAIL CLOSED — Blocked: ${v.reason}\nRejected input: ${candidate}`;
  };
  $("btnCheckPath").addEventListener("click", () => runPath($("pathInput").value));
  $("btnAttackPath").addEventListener("click", () => {
    const attack = "DFI-IWA-HousingResearch/../../etc/passwd%00.docx";
    $("pathInput").value = attack;
    runPath(attack);
  });
  runPath($("pathInput").value);

  const dag = validateResearchDag(RESEARCH_MILESTONES);
  $("dagSummary").innerHTML = dag.ok
    ? `<strong>DAG Verified Acyclic:</strong> ${dag.nodeCount} tasks (${dag.totalDays} Principal Days @ &euro;540/d = &euro;16,200.00) &bull; Order: <code>${esc(dag.order.join(" → "))}</code>`
    : `<strong>DAG Error:</strong> ${esc(dag.reason)}`;

  $("dagTableBody").innerHTML = RESEARCH_MILESTONES.map((m) => `
    <tr>
      <td><strong>${esc(m.id)}:</strong> ${esc(m.label)}</td>
      <td>${esc(m.window)}</td>
      <td>${m.days.toFixed(1)}d</td>
      <td>${m.deps.length ? esc(m.deps.join(", ")) : "Start"}</td>
    </tr>
  `).join("");

  const audit = auditContrastPalette();
  $("kpiAudit").textContent = `${audit.passed}/${audit.total} AAA`;
  $("contrastTableBody").innerHTML = audit.results.map((r) => `
    <tr>
      <td>${esc(r.name)}</td>
      <td><span class="swatch" style="background:${esc(r.bg)}; color:${esc(r.fg)}; font-weight:700; font-size:11px; line-height:18px; text-align:center;">Aa</span></td>
      <td><strong>${r.ratio}:1</strong></td>
      <td><span class="pill-num ${r.passAAA ? "ok" : "warn"}">${r.passAAA ? "AAA PASS" : "FAIL"}</span></td>
    </tr>
  `).join("");
}

function boot() {
  initTabs();
  renderStaticTab1();
  renderPathwayChart("all");
  $("spectrumSelect").addEventListener("change", (e) => renderPathwayChart(e.target.value));

  ["simPathway", "simStandard", "simIncome", "simCost", "simPa", "simAt"].forEach((id) => {
    $(id).addEventListener("input", renderModelSimulator);
    $(id).addEventListener("change", renderModelSimulator);
  });
  renderModelSimulator();
  renderWilsonAndCsv();
  $("btnRefreshCsv").addEventListener("click", renderWilsonAndCsv);

  renderTab3();
  renderTab4();
}

boot();
