// TyphoonPulse AI — Frontend Basin Command & Stress Lab Controller.
// Zero-404 dual-mode execution:
//   - On loopback (127.0.0.1 / localhost) or ?api=1 -> queries /api/telemetry (server-cached Open-Meteo)
//   - On static hosts (GitHub Pages) -> queries live CORS-enabled Open-Meteo APIs directly
//     with graceful fallback to verified basin snapshots (ZERO broken /api/* probes!).

import { SEA_BASINS, getBasin } from '../engine/basins.mjs';
import { buildBasinAssessment } from '../engine/risk_engine.mjs';
import { esc, renderBasinTopologySvg, renderHydrographSvg } from './visuals.mjs';

const state = {
  activeView: 'command',
  basinId: 'quang-ngai',
  scenario: 'live',
  lang: 'en',
  liveServerAvailable: false,
  serverProviders: { openai: false, gemini: false, openrouter: false, anthropic: false },
  currentAssessment: null,
  stressAssessment: null,
  requestSeq: 0,
  // Volatile in-memory BYOK settings only (never persisted to storage)
  byokProvider: 'deterministic',
  byokKey: '',
};

const $ = (id) => document.getElementById(id);

function shouldProbeLocalApi() {
  const params = new URLSearchParams(window.location.search);
  return params.get('api') === '1';
}

async function detectLocalServer() {
  if (!shouldProbeLocalApi()) {
    state.liveServerAvailable = false;
    renderProviderStatusGrid();
    return;
  }
  try {
    const res = await fetch('./api/health', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data?.ok) {
        state.liveServerAvailable = true;
        state.serverProviders = data.providers || state.serverProviders;
      }
    }
  } catch {
    state.liveServerAvailable = false;
  }
  renderProviderStatusGrid();
}

async function fetchStaticOpenMeteo(basin) {
  const fUrl = `https://api.open-meteo.com/v1/forecast?latitude=${basin.lat}&longitude=${basin.lon}&hourly=soil_moisture_0_to_7cm&daily=precipitation_sum,wind_gusts_10m_max&forecast_days=7&timezone=UTC`;
  const rUrl = `https://flood-api.open-meteo.com/v1/flood?latitude=${basin.lat}&longitude=${basin.lon}&daily=river_discharge,river_discharge_max&forecast_days=7`;
  try {
    const [fRes, rRes] = await Promise.all([
      fetch(fUrl, { redirect: 'error' }),
      fetch(rUrl, { redirect: 'error' }),
    ]);
    if (!fRes.ok || !rRes.ok) throw new Error('Open-Meteo unavailable');
    const [fData, rData] = await Promise.all([fRes.json(), rRes.json()]);
    const soilArr = (fData?.hourly?.soil_moisture_0_to_7cm || []).filter((v) => typeof v === 'number');
    return {
      source: 'live_open_meteo',
      series: {
        dates: fData.daily.time.slice(0, 7),
        precipMm: fData.daily.precipitation_sum.slice(0, 7).map((v) => Number(v) || 0),
        gustKmh: fData.daily.wind_gusts_10m_max.slice(0, 7).map((v) => Number(v) || 0),
        soilMoisture: soilArr.length > 0 ? Number(soilArr[0].toFixed(3)) : basin.fallbackSnapshot.soilMoisture,
        riverDischarge: rData.daily.river_discharge.slice(0, 7).map((v) => Number(v) || 0),
        riverMax: rData.daily.river_discharge_max.slice(0, 7).map((v) => Number(v) || 0),
      },
    };
  } catch {
    return { source: 'offline_snapshot', series: basin.fallbackSnapshot };
  }
}

async function loadBasinAssessment(basinId, scenario) {
  if (state.liveServerAvailable) {
    try {
      const res = await fetch(`./api/telemetry?basin=${encodeURIComponent(basinId)}&scenario=${encodeURIComponent(scenario)}`, {
        cache: 'no-store',
      });
      if (res.ok) return res.json();
    } catch { /* fallback below */ }
  }
  const basin = getBasin(basinId);
  const fetched = await fetchStaticOpenMeteo(basin);
  return buildBasinAssessment({
    basinId: basin.id,
    rawSeries: fetched.series,
    source: fetched.source,
    scenario,
  });
}

function alertChipClass(level) {
  if (level === 'EMERGENCY') return 'chip-crimson';
  if (level === 'WARNING') return 'chip-amber';
  if (level === 'WATCH') return 'chip-teal';
  return 'chip-emerald';
}

function renderBasinPills() {
  const host = $('basinPills');
  if (!host) return;
  host.innerHTML = SEA_BASINS.map((b) => {
    const active = b.id === state.basinId ? 'is-active' : '';
    const label = state.lang === 'vi' ? b.nameVi.split('·')[0].trim() : b.name.split('·')[0].trim();
    return `<button type="button" class="basin-pill ${active}" data-basin="${esc(b.id)}">${esc(label)}</button>`;
  }).join('');
}

function applyLanguageChrome() {
  const vi = state.lang === 'vi';
  $('brandSub').textContent = vi
    ? 'Hệ thống Cảnh báo Sớm Đa thiên tai Quảng Ngãi & Đông Nam Á'
    : 'Quang Ngai & Southeast Asia Multi-Hazard Early Warning OS';
  $('tabCommand').textContent = vi ? 'Điều hành Lưu vực' : 'Basin Command';
  $('tabStress').textContent = vi ? 'Mô phỏng Siêu bão' : 'Typhoon Stress Lab';
  $('tabImpact').textContent = vi ? 'SDG 13 & Dữ liệu Mở' : 'SDG 13 & Open Data';
  $('basinEyebrow').textContent = vi
    ? '6 Lưu vực Ven biển & Sông ngòi Đông Nam Á (Dữ liệu mở $0 Open-Meteo + GloFAS)'
    : 'Southeast Asia Coastal & Riverine Corridors (Live $0 Open-Meteo + GloFAS)';
  $('btnScenarioLive').textContent = vi ? 'Dữ liệu Thực' : 'Live Telemetry';
  $('btnScenarioCat3').textContent = vi ? 'Giả lập Bão Cấp 3' : 'Cat-3 Typhoon Stress';
  $('refreshTelemetryBtn').textContent = vi ? 'Cập nhật Trực tiếp' : 'Refresh Live';
  $('lblKpiRisk').textContent = vi ? 'Chỉ số Rủi ro Tổng hợp' : 'Composite Hazard Risk';
  $('lblKpiRiver').textContent = vi ? 'Lưu lượng Đỉnh Sông' : 'Peak River Discharge';
  $('lblKpiRain').textContent = vi ? 'Mưa 72h & Độ ẩm Đất' : '72h Rain & Soil Saturation';
  $('lblKpiWind').textContent = vi ? 'Gió giật & Thời gian Sơ tán' : 'Wind Gust & Lead Window';
  $('mapTitle').textContent = vi
    ? 'Bản đồ Ngập lụt Lưu vực & Định tuyến Nơi Trú ẩn Cao'
    : 'Basin Flood-Exposure & High-Ground Shelter Topology';
  $('mapSub').textContent = vi
    ? 'Tuyến sơ tán ngắn nhất tránh vùng trũng từ xã/phường tới điểm trú ẩn cao có điện mặt trời'
    : 'Shortest flood-penalized evacuation vectors from vulnerable low-lying communes to solar-backed high-ground shelters';
  $('hydroTitle').textContent = vi
    ? 'Biểu đồ Thủy văn GloFAS 7 Ngày & Dự báo Mưa'
    : '7-Day GloFAS River Hydrograph & Precipitation Forecast';
  $('hydroSub').textContent = vi
    ? 'Kết hợp lượng mưa hàng ngày Open-Meteo (mm) + lưu lượng sông GloFAS (m³/s) và dải bất định tổ hợp'
    : 'Combined Open-Meteo daily rainfall (mm) + GloFAS river discharge (m³/s) with ensemble uncertainty band';
  $('routeTitle').textContent = vi
    ? 'Định tuyến Sơ tán Xã/Phường tới Điểm An toàn'
    : 'Commune-to-Shelter Evacuation Routing';
  $('routeSub').textContent = vi
    ? 'Tính toán khoảng cách Haversine + chênh cao địa hình + hệ số rủi ro ngập đường bộ'
    : 'Deterministic Haversine + elevation-gain + flood-road penalty routing';
  $('alertTitle').textContent = vi
    ? 'Cảnh báo SMS Song ngữ, LoRaWAN & Chuẩn OASIS CAP 1.2'
    : 'Last-Mile Bilingual Alerts & OASIS CAP 1.2 XML';
  $('alertSub').textContent = vi
    ? 'SMS không cần internet (<=160 ký tự), khung LoRaWAN mất điện (<=64 byte) và chuẩn XML CAP 1.2'
    : 'Zero-internet SMS (<=160 chars), grid-down LoRaWAN (<=64 bytes), and WMO-standard CAP 1.2 XML';
}

function renderAssessment(assessment) {
  state.currentAssessment = assessment;
  const { basin, risk, routes, bulletins, capXml, receipt, source } = assessment;
  const vi = state.lang === 'vi';

  // Source provenance pill
  const srcDot = $('sourceDot');
  const srcLabel = $('sourceLabel');
  if (source === 'stress_simulation') {
    srcDot.classList.add('is-stress');
    srcLabel.textContent = vi ? 'Giả lập Bão Cấp 3' : 'Cat-3 Stress Sim';
  } else if (source === 'live_open_meteo') {
    srcDot.classList.remove('is-stress');
    srcLabel.textContent = vi ? 'Open-Meteo Trực tiếp' : 'Live Open-Meteo';
  } else {
    srcDot.classList.remove('is-stress');
    srcLabel.textContent = vi ? 'Dữ liệu Dự phòng' : 'Offline Snapshot';
  }

  // Basin strip
  $('regionTag').textContent = basin.regionTag;
  $('coordPill').textContent = `${Math.abs(basin.lat).toFixed(4)}°${basin.lat >= 0 ? 'N' : 'S'}, ${Math.abs(basin.lon).toFixed(4)}°${basin.lon >= 0 ? 'E' : 'W'}`;
  $('riverPill').textContent = vi ? basin.riverNameVi : basin.riverName;
  $('basinProfile').textContent = vi ? basin.hazardProfileVi : basin.hazardProfile;

  // KPIs
  $('kpiComposite').textContent = `${risk.compositeScore} / 100`;
  const alertChip = $('kpiAlertChip');
  alertChip.className = `status-chip ${alertChipClass(risk.alertLevel)}`;
  alertChip.textContent = vi ? risk.alertLevelVi : risk.alertLevel;
  $('kpiSubRisk').textContent = vi
    ? `Lũ quét ${risk.subIndices.flashFlood} · Sông ${risk.subIndices.riverSurge} · Bão/Gió ${risk.subIndices.windSurge}`
    : `Flash ${risk.subIndices.flashFlood} · River ${risk.subIndices.riverSurge} · Surge ${risk.subIndices.windSurge}`;

  $('kpiDischarge').textContent = `${risk.metrics.dischargePeakM3s} m³/s`;
  const warnChip = $('kpiWarnPct');
  warnChip.className = `status-chip ${risk.metrics.warningPct >= 100 ? 'chip-crimson' : risk.metrics.warningPct >= 65 ? 'chip-amber' : 'chip-teal'}`;
  warnChip.textContent = `${risk.metrics.warningPct}% WARN`;
  $('kpiEnsembleSub').innerHTML = `Max ${esc(risk.metrics.ensembleMaxM3s)} m³/s · <span class="nowrap">Peak ${esc(risk.peakDate)}</span>`;

  $('kpiRain72').textContent = `${risk.metrics.precip72hMm} mm`;
  $('kpiSoilChip').textContent = `${risk.metrics.soilMoisture} m³/m³`;
  $('kpiRainSub').textContent = vi
    ? `Đỉnh mưa 24h: ${risk.metrics.precipPeakMm} mm · Độ ẩm đất tầng mặt`
    : `24h peak ${risk.metrics.precipPeakMm} mm · Topsoil runoff saturation`;

  $('kpiGust').textContent = `${risk.metrics.gustPeakKmh} km/h`;
  const leadChip = $('kpiLeadChip');
  leadChip.className = `status-chip ${risk.leadTimeHours <= 12 ? 'chip-crimson' : risk.leadTimeHours <= 24 ? 'chip-amber' : 'chip-emerald'}`;
  leadChip.textContent = `${risk.leadTimeHours}H LEAD`;
  $('kpiPopSub').textContent = vi
    ? `${basin.populationCovered.toLocaleString()} dân được phủ · ${basin.shelters.length} điểm trú ẩn mặt trời`
    : `${basin.populationCovered.toLocaleString()} residents covered · ${basin.shelters.length} solar shelters`;

  // SVGs
  $('basinMapContainer').innerHTML = renderBasinTopologySvg(assessment, state.lang);
  $('hydrographContainer').innerHTML = renderHydrographSvg(assessment);

  // Evacuation routing table
  $('routeCountPill').textContent = `${routes.length} zones`;
  $('routeTableBody').innerHTML = routes.map((r) => {
    const pCls = r.priority === 'EVACUATE NOW' ? 'chip-crimson' : r.priority === 'PREPARE' ? 'chip-amber' : 'chip-emerald';
    return `
      <tr>
        <td>
          <span class="cell-main">${esc(vi ? r.zoneNameVi : r.zoneName)}</span>
          <span class="cell-sub mono">${r.zoneElevM}m elev · ${r.population.toLocaleString()} pop</span>
        </td>
        <td>
          <span class="cell-main">${esc(vi ? r.shelterNameVi : r.shelterName)}</span>
          <span class="cell-sub mono">+${r.shelterElevM}m · cap ${r.shelterCapacity.toLocaleString()} · Solar</span>
        </td>
        <td class="mono">
          <span class="cell-main">${r.distanceKm} km</span>
          <span class="cell-sub">+${r.elevationGainM}m climb</span>
        </td>
        <td class="mono">
          <span class="cell-main">${r.etaVehicleMin} min</span>
          <span class="cell-sub">${r.etaWalkMin}m walk</span>
        </td>
        <td><span class="status-chip ${pCls}">${esc(vi ? r.priorityVi : r.priority)}</span></td>
      </tr>
    `;
  }).join('');

  // Bulletins & CAP XML
  $('smsEnCount').textContent = `${bulletins.smsEnChars} / 160 chars`;
  $('smsEnText').textContent = bulletins.smsEn;
  $('smsViCount').textContent = `${bulletins.smsViChars} / 160 chars`;
  $('smsViText').textContent = bulletins.smsVi;
  $('loraByteCount').textContent = `${bulletins.loraBytes} / 64 bytes`;
  $('loraFrameText').textContent = bulletins.loraFrame;
  $('receiptDigestShort').textContent = `SHA-256 ${receipt.digest.slice(0, 16)}...`;
  $('capXmlPreview').textContent = capXml;
}

async function refreshCommandView() {
  const seq = ++state.requestSeq;
  const btn = $('refreshTelemetryBtn');
  if (btn) btn.disabled = true;
  try {
    const assessment = await loadBasinAssessment(state.basinId, state.scenario);
    if (seq !== state.requestSeq) return;
    renderAssessment(assessment);
  } catch {
    if (seq !== state.requestSeq) return;
    const fallback = await buildBasinAssessment({
      basinId: state.basinId,
      scenario: state.scenario,
      source: 'offline_snapshot',
    });
    renderAssessment(fallback);
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function recomputeStressLab() {
  const precip24hMm = Number($('slPrecip').value);
  const maxGustKmh = Number($('slGust').value);
  const riverMultiplier = Number($('slRiver').value);
  const soilMoisture = Number($('slSoil').value);

  $('valPrecip').textContent = `${precip24hMm} mm`;
  $('valGust').textContent = `${maxGustKmh} km/h`;
  $('valRiver').textContent = `${riverMultiplier.toFixed(1)}x`;
  $('valSoil').textContent = `${soilMoisture.toFixed(2)} m³/m³`;

  const assessment = await buildBasinAssessment({
    basinId: state.basinId,
    scenario: 'live',
    source: 'stress_simulation',
    customOverrides: { precip24hMm, maxGustKmh, riverMultiplier, soilMoisture },
  });
  state.stressAssessment = assessment;

  const badge = $('stressAlertBadge');
  badge.className = `status-chip ${alertChipClass(assessment.risk.alertLevel)}`;
  badge.textContent = assessment.risk.alertLevel;

  const host = $('stressOutputContainer');
  host.innerHTML = `
    <div class="stress-kpi-row">
      <div class="stress-stat">
        <span class="stress-stat-k">Composite Risk</span>
        <span class="stress-stat-v mono">${assessment.risk.compositeScore} / 100</span>
      </div>
      <div class="stress-stat">
        <span class="stress-stat-k">Peak River Flow</span>
        <span class="stress-stat-v mono">${assessment.risk.metrics.dischargePeakM3s} m³/s</span>
      </div>
      <div class="stress-stat">
        <span class="stress-stat-k">CAP Severity</span>
        <span class="stress-stat-v">${esc(assessment.risk.capSeverity)}</span>
      </div>
    </div>
    <div class="bulletin-box">
      <div class="bulletin-head">
        <span class="status-chip chip-teal">SIMULATED EN SMS</span>
        <span class="mono bulletin-meta">${assessment.bulletins.smsEnChars}/160 chars</span>
      </div>
      <p class="bulletin-text mono">${esc(assessment.bulletins.smsEn)}</p>
    </div>
    <div class="bulletin-box">
      <div class="bulletin-head">
        <span class="status-chip chip-emerald">SIMULATED VI SMS</span>
        <span class="mono bulletin-meta">${assessment.bulletins.smsViChars}/160 chars</span>
      </div>
      <p class="bulletin-text mono">${esc(assessment.bulletins.smsVi)}</p>
    </div>
    <div class="bulletin-box lora-box">
      <div class="bulletin-head">
        <span class="status-chip chip-amber">LORAWAN GRID-DOWN FRAME</span>
        <span class="mono bulletin-meta">${assessment.bulletins.loraBytes}/64 bytes</span>
      </div>
      <code class="lora-code mono">${esc(assessment.bulletins.loraFrame)}</code>
    </div>
  `;
}

function renderProviderStatusGrid() {
  const host = $('providerStatusGrid');
  if (!host) return;
  const rows = [
    ['openai', 'OPENAI_API_KEY'],
    ['gemini', 'GEMINI_API_KEY'],
    ['openrouter', 'OPENROUTER_API_KEY'],
    ['anthropic', 'ANTHROPIC_API_KEY'],
  ];
  host.innerHTML = rows.map(([id, envName]) => {
    const active = Boolean(state.serverProviders[id]);
    return `<span class="status-chip ${active ? 'chip-emerald' : 'chip-slate'}">${esc(envName)}: ${active ? 'ENV READY' : 'OPTIONAL'}</span>`;
  }).join('');
}

function switchView(viewName) {
  state.activeView = viewName;
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const match = btn.dataset.view === viewName;
    btn.classList.toggle('is-active', match);
    btn.setAttribute('aria-selected', match ? 'true' : 'false');
  });
  document.querySelectorAll('.view-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `view-${viewName}`);
  });
}

function downloadCapXml() {
  const assessment = state.currentAssessment;
  if (!assessment) return;
  const blob = new Blob([assessment.capXml], { type: 'application/xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `typhoonpulse-${assessment.basin.id}-cap12.xml`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function wireEvents() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('is-active', b === btn));
      applyLanguageChrome();
      renderBasinPills();
      if (state.currentAssessment) renderAssessment(state.currentAssessment);
    });
  });

  $('basinPills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-basin]');
    if (!btn) return;
    state.basinId = btn.dataset.basin;
    renderBasinPills();
    refreshCommandView();
    recomputeStressLab();
  });

  document.querySelectorAll('[data-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.scenario = btn.dataset.scenario;
      document.querySelectorAll('[data-scenario]').forEach((b) => {
        b.classList.remove('is-active', 'is-stress-active');
        if (b === btn) {
          b.classList.add(state.scenario === 'typhoon_cat3' ? 'is-stress-active' : 'is-active');
        }
      });
      refreshCommandView();
    });
  });

  $('refreshTelemetryBtn').addEventListener('click', refreshCommandView);
  $('downloadCapBtn').addEventListener('click', downloadCapXml);

  $('copySmsBtn').addEventListener('click', async () => {
    const b = state.currentAssessment?.bulletins;
    if (!b) return;
    const btn = $('copySmsBtn');
    try {
      await navigator.clipboard.writeText(`EN: ${b.smsEn}\nVI: ${b.smsVi}\nLoRa: ${b.loraFrame}`);
      btn.textContent = 'Copied!';
    } catch {
      btn.textContent = 'Ready';
    }
    setTimeout(() => { btn.textContent = 'Copy EN+VI SMS'; }, 1400);
  });

  for (const id of ['slPrecip', 'slGust', 'slRiver', 'slSoil']) {
    $(id).addEventListener('input', recomputeStressLab);
  }

  $('presetSuperTyphoonBtn').addEventListener('click', () => {
    $('slPrecip').value = '310';
    $('slGust').value = '195';
    $('slRiver').value = '4.2';
    $('slSoil').value = '0.59';
    recomputeStressLab();
  });

  $('resetStressBtn').addEventListener('click', () => {
    $('slPrecip').value = '95';
    $('slGust').value = '65';
    $('slRiver').value = '1.6';
    $('slSoil').value = '0.46';
    recomputeStressLab();
  });

  $('applyToCommandBtn').addEventListener('click', () => {
    if (!state.stressAssessment) return;
    renderAssessment(state.stressAssessment);
    switchView('command');
  });

  $('byokProviderSelect').addEventListener('change', (e) => {
    state.byokProvider = e.target.value;
  });
  $('byokKeyInput').addEventListener('input', (e) => {
    state.byokKey = e.target.value.trim();
  });
}

async function init() {
  applyLanguageChrome();
  renderBasinPills();
  wireEvents();
  await detectLocalServer();
  await Promise.all([refreshCommandView(), recomputeStressLab()]);
}

init();
