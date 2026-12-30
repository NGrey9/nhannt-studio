import {
  esc,
  GESDA_INITIATIVES,
  GLOBAL_MAP_HUBS,
  TARGET_AUDIENCES,
  MIGRATION_AUDIT_SAMPLE,
  DESIGN_CONCEPTS,
  KEY_DELIVERABLES,
  EVALUATION_CRITERIA,
  OUT_OF_SCOPE_ITEMS,
  LAUNCH_MILESTONES,
  evaluateCmsArchitecture,
  wilsonCI,
  buildSafeCsv,
  scrubSwissFadpPii,
  validateVaultPath,
  validateLaunchDag,
  auditContrastPalette,
} from "./engine.mjs";

let activeHubId = "geneva";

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

function renderGlobalMap() {
  const hub = GLOBAL_MAP_HUBS.find((h) => h.id === activeHubId) || GLOBAL_MAP_HUBS[0];
  const linesSvg = GLOBAL_MAP_HUBS.filter((h) => h.id !== "geneva")
    .map((h) => `<line x1="266" y1="84" x2="${h.x}" y2="${h.y}" stroke="${h.id === activeHubId ? "#8A3508" : "#9E8CB8"}" stroke-width="${h.id === activeHubId ? "2.4" : "1.4"}" stroke-dasharray="4 3" />`)
    .join("");

  const nodesSvg = GLOBAL_MAP_HUBS.map((h) => {
    const active = h.id === activeHubId;
    const fill = h.id === "geneva" ? "#4A0E78" : active ? "#8A3508" : "#0D4F54";
    const r = h.id === "geneva" ? 9 : active ? 8 : 6.5;
    const labelX = h.id === "geneva" ? h.x - 14 : h.x;
    const labelY = h.id === "geneva" ? h.y + 4 : h.y > 115 ? h.y + 19 : h.y - 12;
    const anchor = h.id === "geneva" ? "end" : "middle";
    return `
      <g class="map-node" tabindex="0" role="button" data-hub="${esc(h.id)}" aria-label="${esc(h.label)} — ${esc(h.region)}">
        <circle cx="${h.x}" cy="${h.y}" r="${r + 4}" fill="${fill}" opacity="${active ? "0.22" : "0.10"}" />
        <circle cx="${h.x}" cy="${h.y}" r="${r}" fill="${fill}" stroke="#FFFFFF" stroke-width="2" />
        <text x="${labelX}" y="${labelY}" text-anchor="${anchor}" fill="#1A1424" font-size="10.5" font-weight="700">${esc(h.label)}</text>
      </g>`;
  }).join("");

  document.getElementById("mapSvgWrap").innerHTML = `
    <svg viewBox="0 0 540 198" role="img" aria-label="Interactive global GESDA science diplomacy anticipation network map">
      <rect x="0" y="0" width="540" height="198" rx="6" fill="#F8F7FC" />
      <!-- Subtle graticule & stylised continental bands -->
      <line x1="20" y1="66" x2="520" y2="66" stroke="#E4DDF0" stroke-width="1" />
      <line x1="20" y1="112" x2="520" y2="112" stroke="#E4DDF0" stroke-width="1" />
      <line x1="20" y1="158" x2="520" y2="158" stroke="#E4DDF0" stroke-width="1" />
      <rect x="52" y="42" width="142" height="92" rx="22" fill="#EAE3F5" opacity="0.72" />
      <rect x="234" y="34" width="110" height="62" rx="18" fill="#EAE3F5" opacity="0.72" />
      <rect x="242" y="102" width="94" height="72" rx="20" fill="#EAE3F5" opacity="0.72" />
      <rect x="358" y="46" width="138" height="86" rx="22" fill="#EAE3F5" opacity="0.72" />
      <text x="16" y="18" fill="#4A0E78" font-size="10.5" font-weight="700">GESDA Global Science-Diplomacy Anticipation Map (5 / 10 / 25-Yr Horizons)</text>
      ${linesSvg}
      ${nodesSvg}
      <text x="16" y="188" fill="#413454" font-size="9.5">Zero third-party map tiles or trackers (Swiss FADP compliant) &bull; Click any hub to inspect</text>
    </svg>`;

  document.getElementById("linkedAnchors").innerHTML = GESDA_INITIATIVES.slice(4, 6).map((item) => `
    <article class="mini-card ${esc(item.tone)}">
      <h4>${esc(item.title)}</h4>
      <p>${esc(item.summary)}</p>
      <span class="chip ${esc(item.tone)}">${esc(item.url)}</span>
    </article>`).join("");

  document.getElementById("mapDetailBox").innerHTML =
    `<strong>${esc(hub.label)} (${esc(hub.region)})</strong> &mdash; <span class="chip">${esc(hub.horizon)}</span><br />${esc(hub.detail)}`;

  document.querySelectorAll(".map-node").forEach((node) => {
    const activate = () => {
      activeHubId = node.getAttribute("data-hub");
      renderGlobalMap();
    };
    node.addEventListener("click", activate);
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
  });
}

function renderInitiatives() {
  const audience = document.getElementById("audienceSelect").value;
  const lang = document.getElementById("langSelect").value;
  const q = document.getElementById("searchInput").value.trim().toLowerCase();

  const langMap = {
    en: "Active Launch Language: English (per RFP Sec. 2.2). URL & hreflang taxonomy ready for future expansion.",
    fr: "i18n Architecture Preview (FR): /fr/ routing & bilingual block-schema slots ready if GESDA activates French post-launch.",
    de: "i18n Architecture Preview (DE): /de/ routing & German translation slots ready without CMS re-architecture.",
  };
  document.getElementById("langNotice").textContent = langMap[lang] || langMap.en;

  const filtered = GESDA_INITIATIVES.filter((item) => {
    const audOk = audience === "all" || item.audiences.includes(audience);
    const qOk = !q || item.title.toLowerCase().includes(q) || item.summary.toLowerCase().includes(q) || item.url.toLowerCase().includes(q);
    return audOk && qOk;
  });

  const grid = document.getElementById("initiativeCards");
  if (!filtered.length) {
    grid.innerHTML = `<div class="mini-card"><h4>No matching GESDA initiative</h4><p>Try searching "Quantum", "Compass", "Portal", "Radar", or "Summit".</p></div>`;
  } else {
    grid.innerHTML = filtered.slice(0, 4).map((item) => `
      <article class="mini-card ${esc(item.tone)}">
        <h4>${esc(item.title)}</h4>
        <p>${esc(item.summary)}</p>
        <span class="chip ${esc(item.tone)}">${esc(item.url)}</span>
      </article>`).join("");
  }
}

function renderAudiences() {
  document.getElementById("audiencesGrid").innerHTML = TARGET_AUDIENCES.map((a) => `
    <article class="stream-card ${esc(a.tone)}">
      <h3>${esc(a.title)}</h3>
      <p>${esc(a.body)}</p>
      <span class="stream-foot">${esc(a.foot)}</span>
    </article>`).join("");
}

function updateCmsModel() {
  const platformKey = document.getElementById("cmsSelect").value;
  const hostingMode = document.getElementById("hostSelect").value;
  const editors = Number(document.getElementById("simEditors").value);
  const customApps = Number(document.getElementById("simApps").value);
  const includeSla = document.getElementById("simSla").checked;
  const zeroElementor = document.getElementById("simZeroElementor").checked;

  document.getElementById("editorsLabel").textContent = `${editors} editors`;
  document.getElementById("appsLabel").textContent = `${customApps} apps`;

  const res = evaluateCmsArchitecture({ platformKey, hostingMode, editors, customApps, includeSla, zeroElementor });

  document.getElementById("cmsMetrics").innerHTML = `
    <div class="m-tile"><span>Architecture Fit Score</span><strong>${esc(res.fitScore)} / 100</strong></div>
    <div class="m-tile"><span>Annual CMS Licence</span><strong>CHF ${esc(res.annualLicenseChf.toLocaleString("en-US"))} / yr</strong></div>
    <div class="m-tile"><span>Yr 2+ Recurring (Opt.)</span><strong>CHF ${esc(res.recurringYr2Plus.toLocaleString("en-US"))} / yr</strong></div>
    <div class="m-tile"><span>3-Year Total (incl. Build)</span><strong>CHF ${esc(res.total3YrChf.toLocaleString("en-US"))}</strong></div>`;

  document.getElementById("cmsVerdict").innerHTML = `<strong>Architectural Verdict (${esc(res.platformName)}):</strong> ${esc(res.verdict)}`;
}

function renderMigrationTableAndCsv() {
  document.getElementById("wilsonTableBody").innerHTML = MIGRATION_AUDIT_SAMPLE.map((r) => {
    const ci = wilsonCI(r.ready, r.pages, 5);
    const guardBadge = ci.suppressed
      ? `<span class="chip copper">Suppressed (n &lt; 5 small cohort)</span>`
      : `<span class="chip teal">Published (n &gt;= 5)</span>`;
    return `
      <tr>
        <td><strong>${esc(r.section)}</strong></td>
        <td>${esc(r.pages)}</td>
        <td>${ci.suppressed ? "<em>Suppressed</em>" : esc(r.ready)}</td>
        <td><span class="chip">${esc(ci.label)}</span></td>
        <td>${guardBadge}</td>
      </tr>`;
  }).join("");
  document.getElementById("csvPreview").value = buildSafeCsv(MIGRATION_AUDIT_SAMPLE);
}

function renderDesignAndScope() {
  document.getElementById("conceptsGrid").innerHTML = DESIGN_CONCEPTS.map((c) => `
    <article class="stream-card ${esc(c.tone)}">
      <h3>${esc(c.title)}</h3>
      <div class="swatch-row">${c.swatches.map((hex) => `<span class="swatch-dot" style="background:${esc(hex)};" title="${esc(hex)}"></span>`).join("")}</div>
      <p><strong>Carried Forward:</strong> ${esc(c.carried)}<br /><strong>Desktop &amp; Mobile:</strong> ${esc(c.responsive)}</p>
      <span class="stream-foot">${esc(c.foot)}</span>
    </article>`).join("");

  document.getElementById("deliverablesTableBody").innerHTML = KEY_DELIVERABLES.map((d) => `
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

  document.getElementById("outOfScopeList").innerHTML = OUT_OF_SCOPE_ITEMS.map((item, idx) =>
    `<div class="stack-item"><strong>Boundary ${idx + 1}:</strong> ${esc(item)}</div>`
  ).join("");
}

function renderSecurityAndAudit() {
  const runScrub = () => {
    const res = scrubSwissFadpPii(document.getElementById("piiInput").value);
    document.getElementById("piiOutput").textContent =
      `Redacted ${res.total} Swiss FADP PII tokens (AHV:${res.counts.ahv}, GESDA-ID:${res.counts.sciId}, Email:${res.counts.email}, CH-Postcode:${res.counts.postcode}, CH-Phone:${res.counts.phone})\n${res.redacted}`;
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
    document.getElementById("pathInput").value = "GESDA-WebRebuild-2027/../../etc/wp-config.php%00.bak";
    runPathCheck();
  });
  runPathCheck();

  const dag = validateLaunchDag(LAUNCH_MILESTONES);
  document.getElementById("dagSummary").innerHTML = dag.ok
    ? `<strong>DAG Verified Acyclic:</strong> ${esc(dag.nodeCount)} tasks &bull; <strong>${esc(dag.totalDays.toFixed(1))} Principal Days</strong> (CHF 39,200.00 fixed @ CHF 700/d) &bull; Topological Order: <code>${esc(dag.order.join(" -> "))}</code>`
    : `<strong>DAG Error:</strong> ${esc(dag.reason)}`;

  document.getElementById("dagTableBody").innerHTML = LAUNCH_MILESTONES.map((m) => `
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
  renderGlobalMap();
  renderInitiatives();
  renderAudiences();
  updateCmsModel();
  renderMigrationTableAndCsv();
  renderDesignAndScope();
  renderSecurityAndAudit();

  document.getElementById("audienceSelect").addEventListener("change", renderInitiatives);
  document.getElementById("langSelect").addEventListener("change", renderInitiatives);
  document.getElementById("searchInput").addEventListener("input", renderInitiatives);
  document.getElementById("btnSharePreview").addEventListener("click", () => {
    const aud = document.getElementById("audienceSelect").value;
    document.getElementById("shareOutput").innerHTML =
      `<strong>Open Graph / Social Share Ready (RFP p. 3):</strong> <code>og:title="GESDA — Use the Future to Build the Present"</code> &bull; Audience view: <code>${esc(aud)}</code> &bull; Zero third-party social tracking scripts (Swiss FADP compliant).`;
  });
  document.getElementById("shareOutput").innerHTML =
    `<strong>Unified Navigation &amp; Social Sharing Ready (RFP p. 3):</strong> Native privacy-first share metadata (LinkedIn, Bluesky, Email) with zero third-party tracking cookies.`;

  ["cmsSelect", "hostSelect", "simEditors", "simApps", "simSla", "simZeroElementor"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("input", updateCmsModel);
    el.addEventListener("change", updateCmsModel);
  });
  document.getElementById("btnRefreshCsv").addEventListener("click", renderMigrationTableAndCsv);
}

init();
