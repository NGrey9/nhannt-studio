// TyphoonPulse AI — Deterministic Multi-Hazard Risk, Evacuation Routing,
// OASIS CAP 1.2 XML & Bilingual EN/VI Low-Bandwidth Alert Engine.
// Runs identically in Node.js 20+ and modern browsers (zero external deps).

import { getBasin } from './basins.mjs';

/** Portable Web Crypto SHA-256 hex digest. */
export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text ?? ''));
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Strict XML escaping for OASIS CAP 1.2 output. */
export function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/** Haversine distance in kilometers between two WGS84 coordinates. */
export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
}

function clamp(n, min, max) {
  const num = Number(n);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
}

/** Apply an explicit Category-3 Typhoon stress-test overlay onto baseline telemetry. */
export function applyStressScenario(basin, rawSeries, scenario = 'live') {
  const base = {
    dates: [...(rawSeries?.dates ?? basin.fallbackSnapshot.dates)],
    precipMm: [...(rawSeries?.precipMm ?? basin.fallbackSnapshot.precipMm)],
    gustKmh: [...(rawSeries?.gustKmh ?? basin.fallbackSnapshot.gustKmh)],
    soilMoisture: Number.isFinite(rawSeries?.soilMoisture) ? rawSeries.soilMoisture : basin.fallbackSnapshot.soilMoisture,
    riverDischarge: [...(rawSeries?.riverDischarge ?? basin.fallbackSnapshot.riverDischarge)],
    riverMax: [...(rawSeries?.riverMax ?? basin.fallbackSnapshot.riverMax)],
  };

  if (scenario !== 'typhoon_cat3') return base;

  const multPrecip = [1.4, 4.8, 8.2, 3.6, 1.9, 1.2, 1.0];
  const addPrecip = [38, 132, 236, 94, 34, 16, 12];
  const gustProfile = [74, 138, 174, 118, 72, 48, 39];
  const flowProfile = [1.35, 2.45, 3.85, 3.15, 2.1, 1.45, 1.15];

  return {
    dates: base.dates,
    precipMm: base.dates.map((_, i) => Number((addPrecip[i] + (base.precipMm[i] || 0) * (multPrecip[i] * 0.25)).toFixed(1))),
    gustKmh: base.dates.map((_, i) => Number(Math.max(base.gustKmh[i] || 0, gustProfile[i]).toFixed(1))),
    soilMoisture: 0.565,
    riverDischarge: base.dates.map((_, i) => Number((basin.warningFlowM3s * flowProfile[i] * 0.62).toFixed(1))),
    riverMax: base.dates.map((_, i) => Number((basin.warningFlowM3s * flowProfile[i] * 0.92).toFixed(1))),
  };
}

/**
 * Apply custom interactive Stress Lab overrides on top of a telemetry series.
 */
export function applyCustomOverrides(basin, series, overrides = {}) {
  const out = {
    dates: [...series.dates],
    precipMm: [...series.precipMm],
    gustKmh: [...series.gustKmh],
    soilMoisture: series.soilMoisture,
    riverDischarge: [...series.riverDischarge],
    riverMax: [...series.riverMax],
  };

  if (Number.isFinite(overrides.precip24hMm)) {
    const p = clamp(overrides.precip24hMm, 0, 450);
    out.precipMm[1] = Number((p * 0.62).toFixed(1));
    out.precipMm[2] = Number(p.toFixed(1));
    out.precipMm[3] = Number((p * 0.45).toFixed(1));
  }
  if (Number.isFinite(overrides.maxGustKmh)) {
    const g = clamp(overrides.maxGustKmh, 10, 260);
    out.gustKmh[1] = Number((g * 0.78).toFixed(1));
    out.gustKmh[2] = Number(g.toFixed(1));
    out.gustKmh[3] = Number((g * 0.66).toFixed(1));
  }
  if (Number.isFinite(overrides.soilMoisture)) {
    out.soilMoisture = Number(clamp(overrides.soilMoisture, 0.05, 0.65).toFixed(3));
  }
  if (Number.isFinite(overrides.riverMultiplier)) {
    const m = clamp(overrides.riverMultiplier, 0.3, 6.0);
    out.riverDischarge = out.riverDischarge.map((v) => Number((v * m).toFixed(1)));
    out.riverMax = out.riverMax.map((v) => Number((v * m).toFixed(1)));
  }
  return out;
}

/**
 * Deterministic Multi-Hazard Risk Calculator.
 * Outputs 0..100 Flash-Flood, Riverine Surge, Storm-Wind, and Composite Risk indices.
 */
export function evaluateBasinRisk(basin, series) {
  const precipPeak = Math.max(...series.precipMm, 0);
  const precip72h = Number((series.precipMm.slice(0, 3).reduce((a, b) => a + b, 0)).toFixed(1));
  const gustPeak = Math.max(...series.gustKmh, 0);
  const dischargePeak = Math.max(...series.riverDischarge, 0);
  const ensembleMaxPeak = Math.max(...series.riverMax, dischargePeak);
  const soil = clamp(series.soilMoisture, 0.05, 0.65);

  const peakDayIdx = series.riverDischarge.indexOf(dischargePeak);
  const peakDate = series.dates[Math.max(0, peakDayIdx)] ?? series.dates[0];

  // 1. Flash-Flood / Rainfall Saturation Index (0..100)
  const rainScore = clamp((precipPeak / 160) * 62 + (precip72h / 320) * 24 + ((soil - 0.25) / 0.35) * 18, 0, 100);

  // 2. Riverine Discharge Anomaly Index (0..100)
  const warnRatio = dischargePeak / Math.max(1, basin.warningFlowM3s);
  const ensRatio = ensembleMaxPeak / Math.max(1, basin.criticalFlowM3s);
  const riverScore = clamp(warnRatio * 58 + ensRatio * 34, 0, 100);

  // 3. Storm-Surge & Wind Gust Index (0..100)
  const windBase = clamp(((gustPeak - 25) / 135) * 85, 0, 90);
  const windSurgeScore = clamp(windBase * (0.72 + 0.38 * basin.surgeSensitivity), 0, 100);

  // 4. Composite Multi-Hazard Score (weighted + max-hazard floor so single severe threat is never diluted)
  const weighted = rainScore * 0.36 + riverScore * 0.38 + windSurgeScore * 0.26;
  const maxSub = Math.max(rainScore, riverScore, windSurgeScore);
  const compositeScore = Math.round(clamp(weighted * 0.68 + maxSub * 0.32, 0, 100));

  let alertLevel = 'ADVISORY';
  let alertLevelVi = 'THEO DÕI BÌNH THƯỜNG';
  let capSeverity = 'Minor';
  let capUrgency = 'Future';
  let leadTimeHours = 48;

  if (compositeScore >= 75) {
    alertLevel = 'EMERGENCY';
    alertLevelVi = 'KHẨN CẤP SƠ TÁN';
    capSeverity = 'Extreme';
    capUrgency = 'Immediate';
    leadTimeHours = 12;
  } else if (compositeScore >= 55) {
    alertLevel = 'WARNING';
    alertLevelVi = 'CẢNH BÁO NGUY HIỂM';
    capSeverity = 'Severe';
    capUrgency = 'Expected';
    leadTimeHours = 24;
  } else if (compositeScore >= 32) {
    alertLevel = 'WATCH';
    alertLevelVi = 'CẢNH GIÁC LŨ / GIÓ';
    capSeverity = 'Moderate';
    capUrgency = 'Expected';
    leadTimeHours = 36;
  }

  return {
    compositeScore,
    alertLevel,
    alertLevelVi,
    capSeverity,
    capUrgency,
    leadTimeHours,
    peakDate,
    subIndices: {
      flashFlood: Math.round(rainScore),
      riverSurge: Math.round(riverScore),
      windSurge: Math.round(windSurgeScore),
    },
    metrics: {
      precipPeakMm: Number(precipPeak.toFixed(1)),
      precip72hMm: precip72h,
      gustPeakKmh: Number(gustPeak.toFixed(1)),
      soilMoisture: Number(soil.toFixed(3)),
      dischargePeakM3s: Number(dischargePeak.toFixed(1)),
      ensembleMaxM3s: Number(ensembleMaxPeak.toFixed(1)),
      warningPct: Math.round((dischargePeak / Math.max(1, basin.warningFlowM3s)) * 100),
    },
  };
}

/**
 * Compute optimal high-ground evacuation shelter routing for every vulnerable commune zone.
 * Penalizes low-elevation shelters under high flood risk and calculates distance, gain & ETA.
 */
export function computeEvacuationRoutes(basin, risk) {
  const floodPressure = Math.max(risk.subIndices.flashFlood, risk.subIndices.riverSurge) / 100;

  return basin.zones.map((zone) => {
    let best = null;
    for (const shelter of basin.shelters) {
      const distKm = haversineKm(zone.lat, zone.lon, shelter.lat, shelter.lon);
      const elevGainM = shelter.elevM - zone.elevM;
      // Score lower = better: distance + penalty if shelter elevation gain is thin during flood
      const safetyPenalty = elevGainM < 12 ? 6.5 * floodPressure : 0;
      const cost = distKm + safetyPenalty - Math.min(elevGainM, 40) * 0.04;
      if (!best || cost < best.cost) {
        best = { shelter, distKm, elevGainM, cost };
      }
    }

    const speedKmh = floodPressure >= 0.7 ? 16 : 24; // Degraded wet-road motorbike/shuttle speed
    const etaVehicleMin = Math.max(4, Math.round((best.distKm / speedKmh) * 60));
    const etaWalkMin = Math.max(10, Math.round((best.distKm / 4.2) * 60));
    const zoneRiskScore = Math.min(100, Math.round(risk.compositeScore + (zone.elevM <= 3 ? 12 : zone.elevM <= 5 ? 6 : 0)));
    const priority = zoneRiskScore >= 75 ? 'EVACUATE NOW' : zoneRiskScore >= 50 ? 'PREPARE' : 'MONITOR';
    const priorityVi = zoneRiskScore >= 75 ? 'SƠ TÁN NGAY' : zoneRiskScore >= 50 ? 'CHUẨN BỊ' : 'THEO DÕI';

    return {
      zoneId: zone.id,
      zoneName: zone.name,
      zoneNameVi: zone.nameVi,
      zoneElevM: zone.elevM,
      population: zone.pop,
      zoneRiskScore,
      priority,
      priorityVi,
      shelterId: best.shelter.id,
      shelterName: best.shelter.name,
      shelterNameVi: best.shelter.nameVi,
      shelterElevM: best.shelter.elevM,
      shelterCapacity: best.shelter.capacity,
      solarBackup: best.shelter.solarBackup,
      distanceKm: best.distKm,
      elevationGainM: best.elevGainM,
      etaVehicleMin,
      etaWalkMin,
    };
  });
}

/**
 * Generate <= 160-character single-segment GSM-7 ASCII bilingual EN/VI SMS bulletins
 * + <= 64-byte LoRaWAN mesh frame. Uses unaccented GSM-7 ASCII in Vietnamese SMS
 * (matching real Vietnam disaster SMS broadcasts) so alerts never split into 70-char UCS-2 parts.
 */
function toGsmAscii(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('Đ', 'D')
    .replaceAll('đ', 'd');
}

export function buildBilingualBulletins(basin, risk, routes) {
  const topRoute = [...routes].sort((a, b) => b.zoneRiskScore - a.zoneRiskScore)[0] ?? routes[0];
  const shortBasin = basin.name.split('·')[0].trim();
  const alertViGsm = toGsmAscii(risk.alertLevelVi);

  const enRaw = `[${risk.alertLevel}] ${shortBasin}: Risk ${risk.compositeScore}/100, River ${risk.metrics.dischargePeakM3s}m3/s, Gust ${risk.metrics.gustPeakKmh}km/h. Move to ${topRoute.shelterName} (+${topRoute.shelterElevM}m elev, ${topRoute.distanceKm}km).`;
  const viRaw = `[${alertViGsm}] ${shortBasin}: Rui ro ${risk.compositeScore}/100, Song ${risk.metrics.dischargePeakM3s}m3/s, Gio ${risk.metrics.gustPeakKmh}km/h. Den ${topRoute.shelterName} (+${topRoute.shelterElevM}m elev, ${topRoute.distanceKm}km).`;

  const smsEn = enRaw.length <= 160 ? enRaw : `${enRaw.slice(0, 157)}...`;
  const smsVi = viRaw.length <= 160 ? viRaw : `${viRaw.slice(0, 157)}...`;

  // Ultra-compact <= 64-byte LoRaWAN / Meshtastic frame for cellular-outage rural communes
  const loraFrame = `TP1|${basin.id.slice(0, 6).toUpperCase()}|${risk.alertLevel.slice(0, 4)}|R${risk.compositeScore}|Q${Math.round(risk.metrics.dischargePeakM3s)}|G${Math.round(risk.metrics.gustPeakKmh)}|S:${topRoute.shelterId.toUpperCase()}`;

  return {
    smsEn,
    smsEnChars: smsEn.length,
    smsVi,
    smsViChars: smsVi.length,
    loraFrame,
    loraBytes: new TextEncoder().encode(loraFrame).length,
    primaryShelter: topRoute.shelterName,
  };
}

/**
 * Build standards-compliant OASIS Common Alerting Protocol (CAP 1.2) XML document
 * with both en-US and vi-VN <info> blocks.
 */
export function buildCap12Xml({ basin, risk, routes, bulletins, issuedAt, receiptDigest }) {
  const topRoute = [...routes].sort((a, b) => b.zoneRiskScore - a.zoneRiskScore)[0] ?? routes[0];
  const sentIso = issuedAt || new Date().toISOString();
  const identifier = `urn:typhoonpulse:${basin.id}:${receiptDigest.slice(0, 12)}`;
  const status = risk.compositeScore >= 55 ? 'Actual' : 'Exercise';

  const xmlLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2">',
    `  <identifier>${escapeXml(identifier)}</identifier>`,
    '  <sender>alerts@typhoonpulse.ai4sdgs.org</sender>',
    `  <sent>${escapeXml(sentIso)}</sent>`,
    `  <status>${escapeXml(status)}</status>`,
    '  <msgType>Alert</msgType>',
    '  <scope>Public</scope>',
    '  <info>',
    '    <language>en-US</language>',
    '    <category>Met</category>',
    `    <event>${escapeXml(`Multi-Hazard ${risk.alertLevel}: Flood & Storm Surge (${basin.name})`)}</event>`,
    `    <urgency>${escapeXml(risk.capUrgency)}</urgency>`,
    `    <severity>${escapeXml(risk.capSeverity)}</severity>`,
    '    <certainty>Likely</certainty>',
    `    <headline>${escapeXml(`${basin.name}: Composite Risk ${risk.compositeScore}/100 — ${risk.alertLevel}`)}</headline>`,
    `    <description>${escapeXml(`Peak river discharge ${risk.metrics.dischargePeakM3s} m3/s (${risk.metrics.warningPct}% warning threshold), 72h rainfall ${risk.metrics.precip72hMm} mm, wind gusts ${risk.metrics.gustPeakKmh} km/h.`)}</description>`,
    `    <instruction>${escapeXml(bulletins.smsEn)}</instruction>`,
    '    <area>',
    `      <areaDesc>${escapeXml(`${basin.name} (${basin.country}) — Priority Shelter: ${topRoute.shelterName}`)}</areaDesc>`,
    `      <circle>${escapeXml(`${basin.lat},${basin.lon} 25`)}</circle>`,
    '    </area>',
    '  </info>',
    '  <info>',
    '    <language>vi-VN</language>',
    '    <category>Met</category>',
    `    <event>${escapeXml(`Cảnh báo Đa thiên tai: ${risk.alertLevelVi} (${basin.nameVi})`)}</event>`,
    `    <urgency>${escapeXml(risk.capUrgency)}</urgency>`,
    `    <severity>${escapeXml(risk.capSeverity)}</severity>`,
    '    <certainty>Likely</certainty>',
    `    <headline>${escapeXml(`${basin.nameVi}: Chỉ số rủi ro ${risk.compositeScore}/100 — ${risk.alertLevelVi}`)}</headline>`,
    `    <description>${escapeXml(`Lưu lượng đỉnh ${risk.metrics.dischargePeakM3s} m3/s (${risk.metrics.warningPct}% ngưỡng báo động), tổng mưa 72 giờ ${risk.metrics.precip72hMm} mm, gió giật ${risk.metrics.gustPeakKmh} km/h.`)}</description>`,
    `    <instruction>${escapeXml(bulletins.smsVi)}</instruction>`,
    '    <area>',
    `      <areaDesc>${escapeXml(`${basin.nameVi} — Điểm sơ tán ưu tiên: ${topRoute.shelterNameVi}`)}</areaDesc>`,
    `      <circle>${escapeXml(`${basin.lat},${basin.lon} 25`)}</circle>`,
    '    </area>',
    '  </info>',
    '</alert>',
  ];

  return `${xmlLines.join('\n')}\n`;
}

/** Run complete end-to-end multi-hazard assessment for a basin and telemetry series. */
export async function buildBasinAssessment({
  basinId = 'quang-ngai',
  rawSeries = null,
  source = 'offline_snapshot',
  scenario = 'live',
  customOverrides = null,
}) {
  const basin = getBasin(basinId);
  let series = applyStressScenario(basin, rawSeries || basin.fallbackSnapshot, scenario);
  if (customOverrides && Object.keys(customOverrides).length > 0) {
    series = applyCustomOverrides(basin, series, customOverrides);
  }

  const risk = evaluateBasinRisk(basin, series);
  const routes = computeEvacuationRoutes(basin, risk);
  const bulletins = buildBilingualBulletins(basin, risk, routes);
  const issuedAt = new Date().toISOString();

  const receiptDigest = await sha256Hex(JSON.stringify({
    basinId: basin.id,
    scenario,
    source,
    compositeScore: risk.compositeScore,
    metrics: risk.metrics,
    loraFrame: bulletins.loraFrame,
  }));

  const capXml = buildCap12Xml({ basin, risk, routes, bulletins, issuedAt, receiptDigest });

  return {
    basin,
    scenario,
    source: scenario === 'typhoon_cat3' ? 'stress_simulation' : source,
    issuedAt,
    series,
    risk,
    routes,
    bulletins,
    capXml,
    receipt: {
      algorithm: 'SHA-256',
      digest: receiptDigest,
      sdgTargets: ['SDG 13.1', 'SDG 11.5', 'WMO EW4All'],
    },
  };
}
