// AtelierV — Frontend Editorial Fitting Atelier & Clothsy AI Studio Controller.
// Zero-404 dual-mode execution:
//   - On loopback (127.0.0.1 / localhost) or ?api=1 -> uses live Node server + Clothsy v1 connector
//   - On static hosts (GitHub Pages) -> executes exact isomorphic fit & ROI engine locally (0 failed /api/* probes!)

import { CAPSULE_GARMENTS, STUDIO_LIGHTING, getGarment } from '../engine/catalog.mjs';
import {
  buildStylingSpecMarkdown,
  computeReturnRoi,
  evaluateGarmentFit,
} from '../engine/fit_engine.mjs';
import { esc, renderConfidenceGaugeSvg, renderRunwaySvg } from './visuals.mjs';

const DEFAULT_PROFILE = Object.freeze({
  heightCm: 172,
  chestCm: 94,
  waistCm: 78,
  hipCm: 96,
  shoulderCm: 42.5,
  fitPreference: 'regular',
});

const state = {
  activeView: 'atelier',
  garmentId: CAPSULE_GARMENTS[0].id,
  swatchId: CAPSULE_GARMENTS[0].swatches[0].id,
  selectedSize: null,
  lightingId: 'noir',
  showHeatmap: true,
  profile: { ...DEFAULT_PROFILE },
  liveServerAvailable: false,
  clothsyConfigured: false,
  currentFit: null,
  localIdempotencySet: new Set(),
  lastTryonReceipt: null,
  // Volatile in-memory key only (NEVER persisted)
  sessionClothsyKey: '',
  requestSeq: 0,
};

const $ = (id) => document.getElementById(id);

function shouldProbeLocalApi() {
  const params = new URLSearchParams(window.location.search);
  return params.get('api') === '1';
}

async function detectLocalServer() {
  if (!shouldProbeLocalApi()) {
    state.liveServerAvailable = false;
    updateEngineStatus();
    return;
  }
  try {
    const res = await fetch('./api/health', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data?.ok) {
        state.liveServerAvailable = true;
        state.clothsyConfigured = Boolean(data.clothsyConfigured);
      }
    }
  } catch {
    state.liveServerAvailable = false;
  }
  updateEngineStatus();
}

function updateEngineStatus() {
  const el = $('engineStatusText');
  const badge = $('clothsyModeBadge');
  if (state.liveServerAvailable && state.clothsyConfigured) {
    if (el) el.textContent = 'Clothsy Live API';
    if (badge) badge.textContent = 'CLOTHSY LIVE';
  } else if (state.liveServerAvailable) {
    if (el) el.textContent = 'Live Server · Preview';
    if (badge) badge.textContent = 'STUDIO PREVIEW';
  } else {
    if (el) el.textContent = 'Browser Atelier';
    if (badge) badge.textContent = 'STATIC PREVIEW';
  }
}

function renderCapsuleList() {
  const host = $('capsuleList');
  if (!host) return;
  host.innerHTML = CAPSULE_GARMENTS.map((g) => {
    const active = g.id === state.garmentId ? 'is-active' : '';
    return `
      <button type="button" class="capsule-item ${active}" data-garment="${esc(g.id)}">
        <span class="cap-left">
          <span class="cap-swatch" style="background:${esc(g.swatches[0].hex)}"></span>
          <span class="cap-copy">
            <span class="cap-name">${esc(g.shortName || g.name)}</span>
            <span class="cap-meta">${esc(g.category)} · ${g.gsm} GSM · ${g.stretchPct}% stretch</span>
          </span>
        </span>
        <span class="cap-price mono">$${g.priceUsd}</span>
      </button>
    `;
  }).join('');
}

function renderLightingPills() {
  const host = $('lightingPills');
  if (!host) return;
  host.innerHTML = STUDIO_LIGHTING.map((l) => {
    const active = l.id === state.lightingId ? 'is-active' : '';
    return `<button type="button" class="light-pill ${active}" data-light="${esc(l.id)}">${esc(l.label.split(' ')[0])}</button>`;
  }).join('');
}

function syncProfileSliders() {
  $('mHeight').value = String(state.profile.heightCm);
  $('mChest').value = String(state.profile.chestCm);
  $('mWaist').value = String(state.profile.waistCm);
  $('mHip').value = String(state.profile.hipCm);
  $('mShoulder').value = String(state.profile.shoulderCm);

  $('vHeight').textContent = `${state.profile.heightCm} cm`;
  $('vChest').textContent = `${state.profile.chestCm.toFixed(1)} cm`;
  $('vWaist').textContent = `${state.profile.waistCm.toFixed(1)} cm`;
  $('vHip').textContent = `${state.profile.hipCm.toFixed(1)} cm`;
  $('vShoulder').textContent = `${state.profile.shoulderCm.toFixed(1)} cm`;

  document.querySelectorAll('[data-pref]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.pref === state.profile.fitPreference);
  });
}

function renderFitEvaluation(fit) {
  state.currentFit = fit;
  const { garment, swatch, activeEval } = fit;

  // Stage header & swatches
  $('stageSku').textContent = `${garment.sku} · ${garment.category.toUpperCase()}`;
  $('stageGarmentName').textContent = garment.name;
  $('stageFabricMeta').textContent = `${garment.fabric} · ${garment.gsm} GSM · ${garment.stretchPct}% Stretch · $${garment.priceUsd}`;
  $('swatchActiveName').textContent = swatch.name;
  $('stageIdemChip').textContent = fit.idempotencyKey;
  $('stageStylingNote').textContent = garment.stylingNote;

  $('swatchList').innerHTML = garment.swatches.map((sw) => {
    const active = sw.id === swatch.id ? 'is-active' : '';
    return `<button type="button" class="swatch-btn ${active}" data-swatch="${esc(sw.id)}" style="background:${esc(sw.hex)}" title="${esc(sw.name)}" aria-label="${esc(sw.name)}"></button>`;
  }).join('');

  // Runway Silhouette & Tension SVG
  $('runwayCanvas').innerHTML = renderRunwaySvg(fit, {
    lightingId: state.lightingId,
    showHeatmap: state.showHeatmap,
  });

  // Fit-Confidence Card
  const verdictChip = $('verdictChip');
  verdictChip.className = 'status-chip';
  if (activeEval.confidencePct >= 86) verdictChip.classList.add('chip-emerald');
  else if (activeEval.confidencePct >= 72) verdictChip.classList.add('chip-gold');
  else verdictChip.classList.add('chip-crimson');
  verdictChip.textContent = fit.verdict;

  $('confidenceGauge').innerHTML = renderConfidenceGaugeSvg(activeEval.confidencePct);
  $('recSizeVal').textContent = `Size ${fit.recommendedSize} (${fit.recommendedConfidencePct}%)`;
  $('activeSizeVal').textContent = `Size ${fit.activeSize} · ${activeEval.garmentLengthCm}cm`;
  $('returnRiskVal').textContent = `${fit.baselineReturnPct}% → ${fit.predictedReturnPct}%`;
  const deltaEl = $('returnDeltaPill');
  if (fit.predictedReturnPct > fit.baselineReturnPct) {
    const excess = (fit.predictedReturnPct - fit.baselineReturnPct).toFixed(1);
    deltaEl.className = 'roi-delta-pill is-warning mono';
    deltaEl.textContent = `+${excess} pts · Try Size ${fit.recommendedSize}`;
  } else {
    deltaEl.className = 'roi-delta-pill mono';
    deltaEl.textContent = `-${fit.returnReductionPts} pts return-rate reduction`;
  }

  // 6-Size XS-XXL Matrix
  $('sizeMatrix').innerHTML = fit.sizeMatrix.map((row) => {
    const active = row.size === fit.activeSize ? 'is-active' : '';
    const isRec = row.size === fit.recommendedSize;
    return `
      <button type="button" class="size-tile ${active}" data-size="${esc(row.size)}">
        <span class="size-code">${esc(row.size)}</span>
        <span class="size-score mono">${row.confidencePct}% fit</span>
        <span class="size-badge">${isRec ? 'BEST FIT' : `${row.predictedReturnPct}% ret`}</span>
      </button>
    `;
  }).join('');

  // 4-Zone Fabric Tension Breakdown
  $('stretchMetaPill').textContent = `${garment.stretchPct}% stretch`;
  $('zoneList').innerHTML = activeEval.zones.map((z) => {
    const chipCls = z.status === 'OPTIMAL'
      ? 'chip-emerald'
      : z.status === 'SNUG'
        ? 'chip-gold'
        : z.status === 'RELAXED'
          ? 'chip-ice'
          : 'chip-crimson';
    const pctFill = Math.max(12, Math.min(100, 50 + z.deltaCm * 5));
    const easeSign = z.easeCm >= 0 ? `+${z.easeCm}` : String(z.easeCm);
    return `
      <div class="zone-item">
        <div class="zone-head">
          <span class="zone-name">${esc(z.label)}</span>
          <span class="zone-nums mono">${esc(easeSign)}cm ease</span>
          <span class="status-chip ${chipCls}">${esc(z.status)}</span>
        </div>
        <div class="zone-bar-track">
          <div class="zone-bar-fill" style="width:${pctFill}%;background:${esc(z.color)}"></div>
        </div>
      </div>
    `;
  }).join('');

  renderRoiCalculator();
  if (!state.lastTryonReceipt) {
    renderTryonReceipt({
      mode: state.clothsyConfigured ? 'ready_live' : 'studio_preview',
      idempotencyKey: fit.idempotencyKey,
      jobId: `studio_${fit.idempotencyKey.slice(5, 17)}`,
      status: 'ready_to_dispatch',
      cacheHit: false,
      creditsCharged: 0,
      note: 'Click "Generate Try-On & Verify Idempotency" to dispatch (or click twice to watch SHA-256 deduplication save 1 Clothsy credit).',
    });
  }
}

async function recomputeFit() {
  const seq = ++state.requestSeq;
  try {
    const fit = await evaluateGarmentFit({
      garmentId: state.garmentId,
      swatchId: state.swatchId,
      selectedSize: state.selectedSize,
      profile: state.profile,
    });
    if (seq !== state.requestSeq) return;
    renderFitEvaluation(fit);
  } catch (err) {
    $('stageStylingNote').textContent = err instanceof Error ? err.message : 'Evaluation error';
  }
}

function renderTryonReceipt(receipt) {
  state.lastTryonReceipt = receipt;
  const badge = $('cacheHitBadge');
  badge.className = 'status-chip';
  if (receipt.cacheHit) {
    badge.classList.add('chip-emerald');
    badge.textContent = 'CACHE HIT · 0 CREDITS';
  } else if (receipt.mode === 'live_clothsy') {
    badge.classList.add('chip-gold');
    badge.textContent = 'LIVE CLOTHSY JOB';
  } else {
    badge.classList.add('chip-ice');
    badge.textContent = String(receipt.status || 'READY').toUpperCase();
  }

  $('tryonReceiptPanel').innerHTML = `
    <div class="receipt-kv"><span>Execution Mode</span><strong class="mono">${esc(receipt.mode)}</strong></div>
    <div class="receipt-kv"><span>Clothsy Job / Preview ID</span><strong class="mono">${esc(receipt.jobId)}</strong></div>
    <div class="receipt-kv"><span>SHA-256 Idempotency Key</span><strong class="mono gold-text">${esc(receipt.idempotencyKey)}</strong></div>
    <div class="receipt-kv"><span>Deduplication Cache Hit</span><strong class="mono">${receipt.cacheHit ? 'YES (Saved 1 Credit)' : 'NO (Fresh Compute)'}</strong></div>
    <div class="receipt-kv"><span>Credits Charged</span><strong class="mono">${Number(receipt.creditsCharged) || 0}</strong></div>
    <div class="callout-info">${esc(receipt.note || 'Try-on pipeline verified cleanly.')}</div>
  `;
}

async function dispatchTryonPreview() {
  const consent = $('consentCheckbox').checked;
  if (!consent) {
    renderTryonReceipt({
      mode: 'consent_blocked',
      jobId: 'blocked',
      idempotencyKey: state.currentFit?.idempotencyKey || '—',
      status: 'blocked',
      cacheHit: false,
      creditsCharged: 0,
      note: 'Explicit shopper biometric consent checkbox must be checked before generating a try-on preview.',
    });
    return;
  }

  const fit = state.currentFit;
  if (!fit) return;

  if (state.liveServerAvailable) {
    try {
      const headers = { 'content-type': 'application/json' };
      if (state.sessionClothsyKey) headers['x-clothsy-key'] = state.sessionClothsyKey;
      const res = await fetch('./api/tryon/preview', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          garmentId: state.garmentId,
          swatchId: state.swatchId,
          selectedSize: fit.activeSize,
          profile: state.profile,
          userConsent: true,
          shopperImageUrl: $('shopperUrlInput').value.trim() || undefined,
          garmentImageUrl: $('garmentUrlInput').value.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        renderTryonReceipt(data);
        return;
      }
      renderTryonReceipt({
        mode: 'error',
        jobId: 'rejected',
        idempotencyKey: fit.idempotencyKey,
        status: `HTTP ${res.status}`,
        cacheHit: false,
        creditsCharged: 0,
        note: data?.error || 'Request rejected by backend guardrail',
      });
      return;
    } catch { /* fallback to static simulation */ }
  }

  const hit = state.localIdempotencySet.has(fit.idempotencyKey);
  state.localIdempotencySet.add(fit.idempotencyKey);
  renderTryonReceipt({
    mode: 'studio_preview',
    jobId: `studio_${fit.idempotencyKey.slice(5, 17)}`,
    idempotencyKey: fit.idempotencyKey,
    status: 'preview_ready',
    cacheHit: hit,
    creditsCharged: 0,
    note: hit
      ? 'SHA-256 Idempotency Cache HIT! Repeated try-on request served from cache with 0 Clothsy credits charged.'
      : 'Studio Preview sealed under SHA-256 Idempotency-Key. Click again to verify 0-credit deduplication cache hit.',
  });
}

async function checkClothsyAccount() {
  if (!state.liveServerAvailable) {
    renderTryonReceipt({
      mode: 'static_browser',
      jobId: 'account_check',
      idempotencyKey: state.currentFit?.idempotencyKey || '—',
      status: 'studio_preview',
      cacheHit: false,
      creditsCharged: 0,
      note: 'Running in Static Browser Atelier mode. Start local backend (npm start) with CLOTHSY_API_KEY to query live GET /api/v1/account credits.',
    });
    return;
  }
  try {
    const headers = {};
    if (state.sessionClothsyKey) headers['x-clothsy-key'] = state.sessionClothsyKey;
    const res = await fetch('./api/clothsy/account', { headers, cache: 'no-store' });
    const data = await res.json();
    renderTryonReceipt({
      mode: data.mode || 'studio_preview',
      jobId: data.configured ? `tier:${data.tier || 'dev'}` : 'unconfigured',
      idempotencyKey: state.currentFit?.idempotencyKey || '—',
      status: data.configured ? `credits:${data.creditsRemaining ?? 'n/a'}` : 'zero_key_preview',
      cacheHit: false,
      creditsCharged: 0,
      note: data.note || (data.configured
        ? `Live Clothsy AI account verified (${data.creditsRemaining ?? 'active'} credits).`
        : 'Backend live; CLOTHSY_API_KEY not set in .env (Studio Preview active).'),
    });
  } catch {
    /* ignore */
  }
}

function renderRoiCalculator() {
  const orders = Number($('roiOrders').value);
  const aov = Number($('roiAov').value);
  const handle = Number($('roiHandle').value);
  $('vRoiOrders').textContent = `${orders.toLocaleString()} / mo`;
  $('vRoiAov').textContent = `$${aov}`;
  $('vRoiHandle').textContent = `$${handle} / return`;

  const fit = state.currentFit;
  const recRow = fit?.sizeMatrix?.find((s) => s.size === fit.recommendedSize);
  const effectivePredicted = recRow?.predictedReturnPct ?? fit?.predictedReturnPct ?? 7.8;
  const roi = computeReturnRoi({
    monthlyOrders: orders,
    avgOrderUsd: aov,
    returnHandlingUsd: handle,
    baselineReturnPct: fit?.baselineReturnPct ?? 34.5,
    predictedReturnPct: effectivePredicted,
  });

  $('roiKpiGrid').innerHTML = `
    <div class="roi-kpi-box">
      <span class="roi-kpi-lbl">Annual Margin Saved</span>
      <span class="roi-kpi-val gold-text mono">$${roi.annualSavingsUsd.toLocaleString()}</span>
    </div>
    <div class="roi-kpi-box">
      <span class="roi-kpi-lbl">Avoided Returns / Yr</span>
      <span class="roi-kpi-val mono">${roi.avoidedReturnsYr.toLocaleString()}</span>
    </div>
    <div class="roi-kpi-box">
      <span class="roi-kpi-lbl">CO₂e Shipping Saved</span>
      <span class="roi-kpi-val mono">${(roi.co2SavedKgYr / 1000).toFixed(1)} t/yr</span>
    </div>
  `;
}

function switchView(name) {
  state.activeView = name;
  document.querySelectorAll('.nav-tab').forEach((b) => {
    const match = b.dataset.view === name;
    b.classList.toggle('is-active', match);
    b.setAttribute('aria-selected', match ? 'true' : 'false');
  });
  document.querySelectorAll('.view-panel').forEach((p) => {
    p.classList.toggle('is-active', p.id === `view-${name}`);
  });
}

function exportSpecMarkdown() {
  if (!state.currentFit) return;
  const md = buildStylingSpecMarkdown(state.currentFit);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `atelierv-${state.currentFit.garment.sku.toLowerCase()}-${state.currentFit.activeSize.toLowerCase()}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function wireEvents() {
  document.querySelectorAll('.nav-tab').forEach((b) => {
    b.addEventListener('click', () => switchView(b.dataset.view));
  });

  $('capsuleList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-garment]');
    if (!btn) return;
    const g = getGarment(btn.dataset.garment);
    state.garmentId = g.id;
    state.swatchId = g.swatches[0].id;
    state.selectedSize = null;
    state.lastTryonReceipt = null;
    renderCapsuleList();
    recomputeFit();
  });

  $('swatchList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-swatch]');
    if (!btn) return;
    state.swatchId = btn.dataset.swatch;
    state.lastTryonReceipt = null;
    recomputeFit();
  });

  $('lightingPills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-light]');
    if (!btn) return;
    state.lightingId = btn.dataset.light;
    renderLightingPills();
    if (state.currentFit) {
      $('runwayCanvas').innerHTML = renderRunwaySvg(state.currentFit, {
        lightingId: state.lightingId,
        showHeatmap: state.showHeatmap,
      });
    }
  });

  $('heatmapToggle').addEventListener('change', (e) => {
    state.showHeatmap = e.target.checked;
    if (state.currentFit) {
      $('runwayCanvas').innerHTML = renderRunwaySvg(state.currentFit, {
        lightingId: state.lightingId,
        showHeatmap: state.showHeatmap,
      });
    }
  });

  $('sizeMatrix').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-size]');
    if (!btn) return;
    state.selectedSize = btn.dataset.size;
    state.lastTryonReceipt = null;
    recomputeFit();
  });

  document.querySelectorAll('[data-pref]').forEach((b) => {
    b.addEventListener('click', () => {
      state.profile.fitPreference = b.dataset.pref;
      state.selectedSize = null;
      syncProfileSliders();
      recomputeFit();
    });
  });

  const bindRange = (id, key) => {
    $(id).addEventListener('input', (e) => {
      state.profile[key] = Number(e.target.value);
      state.selectedSize = null;
      syncProfileSliders();
      recomputeFit();
    });
  };
  bindRange('mHeight', 'heightCm');
  bindRange('mChest', 'chestCm');
  bindRange('mWaist', 'waistCm');
  bindRange('mHip', 'hipCm');
  bindRange('mShoulder', 'shoulderCm');

  $('resetProfileBtn').addEventListener('click', () => {
    state.profile = { ...DEFAULT_PROFILE };
    state.selectedSize = null;
    syncProfileSliders();
    recomputeFit();
  });

  $('exportSpecBtn').addEventListener('click', exportSpecMarkdown);
  $('dispatchTryonBtn').addEventListener('click', dispatchTryonPreview);
  $('checkAccountBtn').addEventListener('click', checkClothsyAccount);
  $('clothsyKeyInput').addEventListener('input', (e) => {
    state.sessionClothsyKey = e.target.value.trim();
    state.lastTryonReceipt = null;
  });
  $('shopperUrlInput').addEventListener('input', () => { state.lastTryonReceipt = null; });
  $('garmentUrlInput').addEventListener('input', () => { state.lastTryonReceipt = null; });

  for (const id of ['roiOrders', 'roiAov', 'roiHandle']) {
    $(id).addEventListener('input', renderRoiCalculator);
  }
}

async function init() {
  renderCapsuleList();
  renderLightingPills();
  syncProfileSliders();
  wireEvents();
  await detectLocalServer();
  await recomputeFit();
}

init();
