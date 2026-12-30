import {
  esc,
  WORKING_REQUIREMENTS,
  MANDATE_STRUCTURES,
  PORTFOLIO_CONTEXT_CARDS,
  SCOPE_STREAMS,
  RACIAL_JUSTICE_TIERS,
  ITT_DELIVERABLES,
  SCOPE_BOUNDARIES,
  MANAGER_DILIGENCE_SAMPLE,
  COMMISSION_MILESTONES,
  modelMandateEconomics,
  wilsonCI,
  buildSafeCsv,
  scrubMandatePii,
  validateVaultPath,
  validateCommissionDag,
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

function renderMandateChart(structKey) {
  const profile = MANDATE_STRUCTURES[structKey] || MANDATE_STRUCTURES.baseline;
  const baseline = MANDATE_STRUCTURES.baseline.scores;
  $("svgStructureTitle").textContent = `Illustrative Fit — ${profile.name} (0–100)`;
  $("mandateCaption").textContent = profile.note;
  $("mandateCallout").innerHTML = `<strong>Trustee Learning Takeaway:</strong> ${esc(profile.callout)}`;

  const rowH = 38;
  const topPad = 14;
  const labelX = 166;
  const barX = 175;
  const maxW = 280;
  const svgH = topPad + WORKING_REQUIREMENTS.length * rowH + 30;

  let rowsSvg = "";
  WORKING_REQUIREMENTS.forEach((req, i) => {
    const y = topPad + i * rowH;
    const val = profile.scores[req.id];
    const base = baseline[req.id];
    const wSel = Math.round((val / 100) * maxW);
    const wBase = Math.round((base / 100) * maxW);
    const isHigh = val >= 88;
    const fillSel = isHigh ? "#134E4A" : "#4B0E3F";

    rowsSvg += `
      <text x="${labelX}" y="${y + 13}" text-anchor="end" fill="#1C131A" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700">${esc(req.label)}</text>
      <rect x="${barX}" y="${y + 2}" width="${maxW}" height="12" rx="3" fill="#F1EAE4" />
      <rect x="${barX}" y="${y + 2}" width="${wSel}" height="12" rx="3" fill="${fillSel}" />
      <text x="${barX + wSel + 7}" y="${y + 12}" fill="#1C131A" font-family="Consolas, monospace" font-size="11" font-weight="700">${val}/100</text>
      <rect x="${barX}" y="${y + 17}" width="${wBase}" height="7" rx="2" fill="#8C2D0B" opacity="0.75" />
      <text x="${barX + wBase + 7}" y="${y + 24}" fill="#42313E" font-family="Consolas, monospace" font-size="10">Base ${base}/100</text>
    `;
  });

  const legY = svgH - 12;
  $("mandateSvgWrap").innerHTML = `
    <svg viewBox="0 0 560 ${svgH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustrative fit across Tudor Trust's six working investment requirements">
      ${rowsSvg}
      <rect x="14" y="${legY - 8}" width="10" height="8" rx="2" fill="#4B0E3F" />
      <text x="29" y="${legY}" fill="#1C131A" font-family="Segoe UI, Arial, sans-serif" font-size="10.5">Selected Structure</text>
      <rect x="144" y="${legY - 8}" width="10" height="8" rx="2" fill="#134E4A" />
      <text x="159" y="${legY}" fill="#1C131A" font-family="Segoe UI, Arial, sans-serif" font-size="10.5">Strong Alignment (&ge;88)</text>
      <rect x="298" y="${legY - 8}" width="10" height="8" rx="2" fill="#8C2D0B" opacity="0.75" />
      <text x="313" y="${legY}" fill="#1C131A" font-family="Segoe UI, Arial, sans-serif" font-size="10.5">Current Baseline</text>
    </svg>
  `;

  $("mandateTableBody").innerHTML = WORKING_REQUIREMENTS.map((req) => {
    const val = profile.scores[req.id];
    const base = baseline[req.id];
    const diff = val - base;
    const diffTxt = diff === 0 ? "0 pts" : diff > 0 ? `+${diff} pts` : `${diff} pts`;
    const cls = diff >= 0 ? "ok" : "warn";
    return `
      <tr>
        <td><strong>${esc(req.label)}</strong></td>
        <td><strong>${val} / 100</strong></td>
        <td>${base} / 100</td>
        <td><span class="pill-num ${cls}">${esc(diffTxt)}</span></td>
        <td>${esc(req.question)}</td>
      </tr>
    `;
  }).join("");
}

function renderStaticTab1() {
  $("contextGrid").innerHTML = PORTFOLIO_CONTEXT_CARDS.map((c) => `
    <article class="mini-card ${esc(c.tone)}">
      <div>
        <h4>${esc(c.title)}</h4>
        <p>${esc(c.body)}</p>
      </div>
      <span class="tag-badge ${esc(c.tone)}">${esc(c.tag)}</span>
    </article>
  `).join("");

  $("streamsGrid").innerHTML = SCOPE_STREAMS.map((s) => `
    <article class="info-tile ${esc(s.tone)}">
      <h3>${esc(s.id)}: ${esc(s.title)}</h3>
      <p>${esc(s.body)}</p>
      <div class="info-foot">${esc(s.foot)}</div>
    </article>
  `).join("");
}

function renderModelSimulator() {
  const feeBps = Number($("simFee").value);
  const alphaBps = Number($("simAlpha").value);
  $("feeLabel").textContent = `${feeBps} bps`;
  $("alphaLabel").textContent = `${alphaBps >= 0 ? "+" : ""}${alphaBps} bps`;

  const res = modelMandateEconomics({
    wrapper: $("simWrapper").value,
    drawdownPct: Number($("simDrawdown").value),
    feeBps,
    alphaBps,
    strictExclusions: $("simExclusions").checked,
    separateEm: $("simSeparateEm").checked,
  });

  $("modelMetrics").innerHTML = `
    <div class="metric-box">
      <span>Annual Equity Fee (~&pound;147m)</span>
      <strong>&pound;${esc(res.annualFeeK.toLocaleString("en-GB"))}k / yr</strong>
    </div>
    <div class="metric-box">
      <span>20-Yr Cumulative Fee Drag</span>
      <strong>&pound;${esc(res.feeDrag20YrM)}m</strong>
    </div>
    <div class="metric-box">
      <span>Net Gov-Adjusted Value</span>
      <strong>${res.netValueBps >= 0 ? "+" : ""}${esc(res.netValueBps)} bps</strong>
    </div>
    <div class="metric-box">
      <span>Exclusion Enforcement</span>
      <strong>${esc(res.exclusionControl)}</strong>
    </div>
  `;
  $("modelGuidance").innerHTML = `<strong>Investment Committee Diagnostic (Drawdown &pound;${esc(res.annualDrawdownM)}m/yr):</strong> ${esc(res.verdict)}`;
}

function renderWilsonAndCsv() {
  $("wilsonTableBody").innerHTML = MANAGER_DILIGENCE_SAMPLE.map((row) => {
    const ci = wilsonCI(row.escalations, row.votes, 5);
    const badgeCls = ci.suppressed ? "warn" : "ok";
    const guardTxt = ci.suppressed ? "Suppressed (n < 5 small sample)" : "Published (n >= 5)";
    return `
      <tr>
        <td><strong>${esc(row.manager)}</strong></td>
        <td>${row.votes}</td>
        <td>${ci.suppressed ? "<em>Suppressed</em>" : row.escalations}</td>
        <td><span class="pill-num">${esc(ci.label)}</span></td>
        <td><span class="pill-num ${badgeCls}">${esc(guardTxt)}</span></td>
      </tr>
    `;
  }).join("");

  $("csvPreview").value = buildSafeCsv(MANAGER_DILIGENCE_SAMPLE);
}

function renderTab3() {
  $("tiersGrid").innerHTML = RACIAL_JUSTICE_TIERS.map((t) => `
    <article class="info-tile ${esc(t.tone)}">
      <h3>${esc(t.title)}</h3>
      <p>${esc(t.body)}</p>
      <div class="info-foot">${esc(t.foot)}</div>
    </article>
  `).join("");

  $("deliverablesTableBody").innerHTML = ITT_DELIVERABLES.map((d) => `
    <tr>
      <td><strong>${esc(d.id)}</strong></td>
      <td>${esc(d.spec)}</td>
    </tr>
  `).join("");

  $("boundariesList").innerHTML = SCOPE_BOUNDARIES.map((b, i) => `
    <article class="info-tile slate">
      <h3>Boundary ${i + 1} (Explicitly Out of Core Scope)</h3>
      <p>${esc(b)}</p>
    </article>
  `).join("");
}

function renderTab4() {
  const runPii = () => {
    const res = scrubMandatePii($("piiInput").value);
    $("piiOutput").textContent = `REDACTED (${res.total} tokens — MandateID:${res.counts.accountId}, LEI:${res.counts.lei}, Email:${res.counts.email}, Postcode:${res.counts.postcode}, UK Phone:${res.counts.phone}):\n${res.redacted}`;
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
    const attack = "TudorTrust-EquityReview/../../etc/passwd%00.pdf";
    $("pathInput").value = attack;
    runPath(attack);
  });
  runPath($("pathInput").value);

  const dag = validateCommissionDag(COMMISSION_MILESTONES);
  $("dagSummary").innerHTML = dag.ok
    ? `<strong>DAG Verified Acyclic:</strong> ${dag.nodeCount} tasks (${dag.totalDays} Principal Days @ &pound;800/d = &pound;32,000.00) &bull; Order: <code>${esc(dag.order.join(" → "))}</code>`
    : `<strong>DAG Error:</strong> ${esc(dag.reason)}`;

  $("dagTableBody").innerHTML = COMMISSION_MILESTONES.map((m) => `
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
  renderMandateChart("baseline");
  $("structureSelect").addEventListener("change", (e) => renderMandateChart(e.target.value));

  ["simWrapper", "simDrawdown", "simFee", "simAlpha", "simExclusions", "simSeparateEm"].forEach((id) => {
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
