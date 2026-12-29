import {
  SETTLEMENTS,
  ILLUSTRATIVE_SITES,
  TYPOLOGY_PRESETS,
  WORK_PACKAGES,
  computeNppfHo6Compliance,
  grossToNetRatio,
  evaluateSiteCapacity,
  exportSitesGeoJsonEPSG27700,
  exportBrownfieldCsv,
  validateGisSiteFeature,
  reconcileRfqPricing,
  auditPaletteAAA,
} from './engine.mjs';

const state = {
  selectedSettlementId: 'kettering',
  sites: ILLUSTRATIVE_SITES.map((s) => ({ ...s, constraints: { ...s.constraints } })),
  selectedSiteRef: ILLUSTRATIVE_SITES[0].siteRef,
};

function el(id) { return document.getElementById(id); }
function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function triggerDownload(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const u = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = u;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(u);
}

function initTabs() {
  const btns = [...document.querySelectorAll('.tab-btn')];
  const panels = [...document.querySelectorAll('.panel')];
  function activate(btn) {
    btns.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
    panels.forEach((p) => p.classList.toggle('active', p.id === btn.getAttribute('aria-controls')));
  }
  btns.forEach((b, i) => {
    b.addEventListener('click', () => activate(b));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = btns[(i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length];
        next.focus();
        activate(next);
      }
    });
  });
}

// ---------------------------------------------------------------------------
// Tab 1: 27 Settlements Map & NPPF HO6 Engine
// ---------------------------------------------------------------------------
function initSettlementsTab() {
  const needIn = el('need-input');
  const densSel = el('density-select');
  const tierSel = el('tier-filter');

  const villages = SETTLEMENTS.filter((s) => s.tier === 'Key Village');
  el('village-chips').innerHTML = villages.map((v) => `<span class="v-chip">${esc(v.name)}</span>`).join('');

  function render() {
    const uplift = Number(densSel.value);
    const factor = 1 + uplift / 100;
    const res = computeNppfHo6Compliance({
      settlements: SETTLEMENTS,
      annualNeed: Number(needIn.value),
      densityUpliftPct: uplift,
      tierFilter: tierSel.value,
    });

    const badge = el('ho6-overall-badge');
    const bothPass = res.passHo6Small && res.passHo6Medium;
    badge.textContent = bothPass ? 'NPPF HO6: 10% + 10% PASS' : 'HO6 Shortfall Alert';
    badge.className = `badge ${bothPass ? 'b-green' : 'b-iron'}`;

    el('ho6-gauges').innerHTML = `
      <div class="gauge ${res.passHo6Small ? 'pass' : 'fail'}">
        <div class="g-lbl">NPPF HO6 (&lt; 1.0 ha)</div>
        <div class="g-val">${res.allSmall.toLocaleString('en-GB')} (${res.smallSharePct}%)</div>
        <div class="g-sub">Target &ge; ${res.ho6SmallTarget.toLocaleString('en-GB')} (10%)</div>
      </div>
      <div class="gauge ${res.passHo6Medium ? 'pass' : 'fail'}">
        <div class="g-lbl">NPPF HO6 (1&ndash;2.5 ha)</div>
        <div class="g-val">${res.allMedium.toLocaleString('en-GB')} (${res.mediumSharePct}%)</div>
        <div class="g-sub">Target &ge; ${res.ho6MediumTarget.toLocaleString('en-GB')} (10%)</div>
      </div>
      <div class="gauge">
        <div class="g-lbl">Total Urban + Windfall</div>
        <div class="g-val">${res.totalUrbanIdentified.toLocaleString('en-GB')}</div>
        <div class="g-sub">Incl. ${res.windfallTotal.toLocaleString('en-GB')} windfall (${res.windfallYears} yrs)</div>
      </div>
    `;

    // Render SVG map nodes (4 Growth + 8 Market Towns)
    const ns = 'http://www.w3.org/2000/svg';
    const layer = el('nnc-map-nodes');
    layer.innerHTML = '';
    SETTLEMENTS.filter((s) => s.x !== null).forEach((s) => {
      const selected = s.id === state.selectedSettlementId;
      const isGrowth = s.tier === 'Growth Town';
      const g = document.createElementNS(ns, 'g');
      g.setAttribute('class', 'map-node');
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-pressed', String(selected));
      g.setAttribute('aria-label', `${s.name} (${s.tier}) — inspect capacity`);

      const c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', String(s.x));
      c.setAttribute('cy', String(s.y));
      c.setAttribute('r', selected ? '10' : isGrowth ? '8' : '6');
      c.setAttribute('fill', selected ? '#7C3312' : isGrowth ? '#13222F' : '#174569');
      c.setAttribute('stroke', '#FFFFFF');
      c.setAttribute('stroke-width', '2.2');
      g.appendChild(c);

      const t = document.createElementNS(ns, 'text');
      t.setAttribute('x', String(s.x + (s.labelDx || 0)));
      t.setAttribute('y', String(s.y + (s.labelDy || -13)));
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-size', isGrowth ? '10.5' : '9.5');
      t.setAttribute('font-weight', '700');
      t.setAttribute('fill', '#13222F');
      t.setAttribute('paint-order', 'stroke');
      t.setAttribute('stroke', '#E9E6DD');
      t.setAttribute('stroke-width', '3');
      t.textContent = s.name;
      g.appendChild(t);

      const pick = () => { state.selectedSettlementId = s.id; render(); };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      layer.appendChild(g);
    });

    const cur = SETTLEMENTS.find((s) => s.id === state.selectedSettlementId) || SETTLEMENTS[0];
    const sSmall = Math.round(cur.smallUnder1HaDwellings * factor);
    const sMed = Math.round(cur.med1to25HaDwellings * factor);
    const sLrg = Math.round(cur.largeOver25HaDwellings * factor);
    el('selected-settlement-box').innerHTML =
      `<strong>${esc(cur.name)} (${esc(cur.tier)})</strong> · BNG <span class="mono">${cur.easting}, ${cur.northing}</span> · Legacy Plan: ${esc(cur.legacyPlan)}<br/>Illustrative Capacity: <strong>${(sSmall + sMed + sLrg).toLocaleString('en-GB')} dwellings</strong> (&lt;1 ha: ${sSmall} · 1&ndash;2.5 ha: ${sMed} · &gt;2.5 ha: ${sLrg}) + ${cur.windfallAnnual}/yr windfall.`;

    const rows = tierSel.value === 'ALL' ? SETTLEMENTS.slice(0, 12) : SETTLEMENTS.filter((s) => s.tier === tierSel.value);
    el('settlements-tbody').innerHTML = rows
      .map((s) => `<tr>
        <td><strong>${esc(s.name)}</strong></td>
        <td><span class="badge ${s.tier === 'Growth Town' ? 'b-sapphire' : s.tier === 'Market Town' ? 'b-green' : 'b-neutral'}">${esc(s.tier)}</span></td>
        <td class="num">${Math.round(s.smallUnder1HaDwellings * factor)}</td>
        <td class="num">${Math.round(s.med1to25HaDwellings * factor)}</td>
        <td class="num">${Math.round(s.largeOver25HaDwellings * factor)}</td>
        <td class="num">${s.windfallAnnual}/yr</td>
      </tr>`)
      .join('');
  }

  [needIn, densSel, tierSel].forEach((n) => { n.addEventListener('input', render); n.addEventListener('change', render); });
  render();
}

// ---------------------------------------------------------------------------
// Tab 2: HELAA Constraints, Yield Model & Site Proformas
// ---------------------------------------------------------------------------
function initSitesTab() {
  const siteSel = el('site-select');
  const dphIn = el('dph-input');
  const g2nIn = el('g2n-display');
  const checks = {
    flood3b: el('chk-flood3b'),
    sssi: el('chk-sssi'),
    heritage: el('chk-heritage'),
    contamination: el('chk-contam'),
    ransom: el('chk-ransom'),
  };

  function populateSelect() {
    siteSel.innerHTML = state.sites.map((s) => `<option value="${esc(s.siteRef)}">${esc(s.siteRef)} — ${esc(s.settlement)}: ${esc(s.name)} (${s.grossHa} ha)</option>`).join('');
    siteSel.value = state.selectedSiteRef;
  }

  function loadSelectedControls() {
    const s = state.sites.find((x) => x.siteRef === state.selectedSiteRef) || state.sites[0];
    dphIn.value = String((TYPOLOGY_PRESETS[s.typology] || TYPOLOGY_PRESETS['inner-brownfield']).defaultDph);
    Object.entries(checks).forEach(([k, box]) => { box.checked = Boolean(s.constraints[k]); });
  }

  function renderSites() {
    const cur = state.sites.find((x) => x.siteRef === state.selectedSiteRef) || state.sites[0];
    Object.entries(checks).forEach(([k, box]) => { cur.constraints[k] = box.checked; });
    const evalCur = evaluateSiteCapacity(cur, Number(dphIn.value));
    g2nIn.value = `${Math.round(evalCur.grossToNet * 100)}% (${cur.grossHa.toFixed(2)} ha gross -> ${evalCur.netHa.toFixed(2)} ha net)`;

    const pBox = el('site-proforma-box');
    pBox.className = `status-box ${evalCur.showstopper ? 'err' : 'ok'}`;
    pBox.innerHTML = `<strong>${esc(evalCur.siteRef)} — ${esc(evalCur.name)}</strong> (${esc(evalCur.sizeBand)})<br/>
      <strong>Calculated Yield:</strong> ${evalCur.yieldDwellings} dwellings @ ${evalCur.appliedDph} dph (${evalCur.netHa} net ha) · <strong>Phasing:</strong> ${esc(evalCur.phasing)}<br/>
      <strong>HELAA Test:</strong> Suitable=${evalCur.suitable ? 'Yes' : 'No'} · Available=${evalCur.available ? 'Yes' : 'Constrained'} · Achievable=${evalCur.achievable ? 'Yes' : 'No'} · <strong>Recommendation:</strong> ${esc(evalCur.recommendation)}`;

    const evaluatedAll = state.sites.map((s) => evaluateSiteCapacity(s, s.siteRef === cur.siteRef ? Number(dphIn.value) : null));
    const totalYield = evaluatedAll.reduce((a, x) => a + x.yieldDwellings, 0);
    el('sites-total-badge').textContent = `${evaluatedAll.length} Sites · ${totalYield} Dwellings`;

    el('sites-tbody').innerHTML = evaluatedAll
      .map((s) => `<tr>
        <td class="mono"><strong>${esc(s.siteRef)}</strong></td>
        <td><strong>${esc(s.settlement)}</strong><br/><span class="muted">${esc(s.name)}</span></td>
        <td class="num">${s.grossHa.toFixed(2)} / ${s.netHa.toFixed(2)} ha</td>
        <td class="num"><strong>${s.yieldDwellings}</strong></td>
        <td><span class="badge ${s.showstopper ? 'b-iron' : s.phasing.startsWith('Short') ? 'b-green' : 'b-sapphire'}">${esc(s.phasing)}</span></td>
      </tr>`)
      .join('');
  }

  siteSel.addEventListener('change', () => { state.selectedSiteRef = siteSel.value; loadSelectedControls(); renderSites(); });
  dphIn.addEventListener('input', renderSites);
  Object.values(checks).forEach((b) => b.addEventListener('change', renderSites));

  el('btn-dl-blr-csv').addEventListener('click', () => {
    const evals = state.sites.map((s) => evaluateSiteCapacity(s));
    triggerDownload('north_northants_ucs_brownfield_sample.csv', exportBrownfieldCsv(evals), 'text/csv;charset=utf-8');
  });
  el('btn-dl-geojson').addEventListener('click', () => {
    const evals = state.sites.map((s) => evaluateSiteCapacity(s));
    triggerDownload('north_northants_ucs_epsg27700_sample.geojson', JSON.stringify(exportSitesGeoJsonEPSG27700(evals), null, 2), 'application/geo+json;charset=utf-8');
  });

  populateSelect();
  loadSelectedControls();
  renderSites();
  return { populateSelect, renderSites };
}

// ---------------------------------------------------------------------------
// Tab 3: GIS Validator & UK GDPR PII Redactor
// ---------------------------------------------------------------------------
function initGisTab(sitesApi) {
  const defaultJson = el('gis-json-input').value;

  el('btn-gis-validate').addEventListener('click', () => {
    const res = validateGisSiteFeature(el('gis-json-input').value);
    const out = el('gis-validate-result');
    if (!res.ok) {
      out.className = 'status-box err';
      out.innerHTML = `<strong>Blocked (Fail-Closed Guard):</strong> ${res.errors.map(esc).join(' | ')}`;
      return;
    }
    const idx = state.sites.findIndex((s) => s.siteRef === res.evaluated.siteRef);
    const cleanSite = {
      siteRef: res.evaluated.siteRef,
      name: res.evaluated.name,
      settlement: res.evaluated.settlement,
      tier: res.evaluated.tier,
      typology: res.evaluated.typology,
      grossHa: res.evaluated.grossHa,
      easting: res.evaluated.easting,
      northing: res.evaluated.northing,
      source: res.evaluated.source,
      legacyPlan: res.evaluated.legacyPlan,
      constraints: res.evaluated.constraints || {},
      photoPath: res.evaluated.photoPath,
    };
    if (idx >= 0) state.sites[idx] = cleanSite;
    else state.sites.unshift(cleanSite);
    sitesApi.populateSelect();
    sitesApi.renderSites();

    out.className = 'status-box ok';
    out.innerHTML = `<strong>Validated ${esc(res.evaluated.siteRef)} (${res.evaluated.yieldDwellings} dwellings · ${esc(res.evaluated.phasing)})!</strong> Stripped ${res.strippedPiiFields.length} confidential landowner fields (${esc(res.strippedPiiFields.join(', ') || 'none')}) and scrubbed ${res.inlinePiiRedacted} inline PII tokens.`;
  });

  el('btn-gis-hostile').addEventListener('click', () => {
    el('gis-json-input').value = '{"__proto__":{"admin":true},"siteRef":"BAD","settlement":"Corby","grossHa":1.2,"easting":488800,"northing":289000,"photoPath":"../../etc/passwd"}';
    el('btn-gis-validate').click();
  });

  el('btn-gis-reset').addEventListener('click', () => {
    el('gis-json-input').value = defaultJson;
    const out = el('gis-validate-result');
    out.className = 'status-box';
    out.textContent = 'Sample EPSG:27700 HELAA GIS JSON restored. Click Validate to test landowner PII stripping and yield calculation.';
  });
}

// ---------------------------------------------------------------------------
// Tab 4: 16-Week Plan, Pricing & WCAG AAA Audit
// ---------------------------------------------------------------------------
function initGovernanceTab() {
  const pricing = reconcileRfqPricing(WORK_PACKAGES);
  el('wp-tbody').innerHTML =
    WORK_PACKAGES.map(
      (w) => `<tr>
        <td class="mono"><strong>${esc(w.id)}</strong></td>
        <td>${esc(w.task)}</td>
        <td class="mono">${esc(w.weeks)}</td>
        <td class="num">${w.days > 0 ? w.days : 'Pass-Thru'}</td>
        <td class="num"><strong>&pound;${w.feeGBP.toLocaleString('en-GB')}</strong></td>
      </tr>`
    ).join('') +
    `<tr>
      <td colspan="3"><strong>TOTAL FIXED BID (EXCL. VAT) — &pound;${pricing.headroomGBP.toLocaleString('en-GB')} (${pricing.headroomPct}%) UNDER &pound;80k CAP</strong></td>
      <td class="num"><strong>${pricing.coreDays}d</strong></td>
      <td class="num"><strong>&pound;${pricing.totalExclVat.toLocaleString('en-GB')}</strong></td>
    </tr>`;

  const audit = auditPaletteAAA();
  el('wcag-badge').textContent = `${audit.aaaCount}/${audit.total} AAA (${audit.minRatio}:1–${audit.maxRatio}:1)`;
  el('wcag-tbody').innerHTML = audit.rows
    .map(
      (r) => `<tr>
        <td>${esc(r.label)}</td>
        <td class="mono">${esc(r.fg)} / ${esc(r.bg)}</td>
        <td class="mono"><strong>${r.ratio}:1</strong></td>
        <td><span class="badge ${r.passAAA ? 'b-green' : 'b-iron'}">${r.passAAA ? 'AAA PASS' : 'FAIL'}</span></td>
      </tr>`
    )
    .join('');
}

initTabs();
initSettlementsTab();
const sitesApi = initSitesTab();
initGisTab(sitesApi);
initGovernanceTab();
