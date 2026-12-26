// TyphoonPulse AI — Crisp Pure-SVG Basin Topology & 7-Day Hydrograph Visualizations.
// Strictly escapes every interpolated text node via esc().

export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function riskColor(score) {
  if (score >= 75) return '#F43F5E';
  if (score >= 55) return '#F59E0B';
  if (score >= 32) return '#38BDF8';
  return '#10B981';
}

function compactMapName(rawName, maxChars = 17) {
  const cleaned = String(rawName ?? '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\bCivic Hall\b|\bCivic Center\b|\bElevated\b|\bComplex\b|\bSchool\b|\bCampus\b|\bCenter\b/gi, '')
    .replace(/\bNhà Văn hóa\b|\bTrường THPT\b|\bTrạm Tránh Bão\b|\bTrung tâm\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  const base = cleaned || String(rawName ?? '').trim();
  return base.length <= maxChars ? base : `${base.slice(0, maxChars - 1).trim()}…`;
}

/**
 * Render an interactive SVG Basin Hydrology & Evacuation Shelter Topology Map.
 * Shows highland contours, river corridor, coastal edge, commune risk nodes,
 * solar high-ground shelters, and flood-penalized evacuation vectors with zero collisions.
 */
export function renderBasinTopologySvg(assessment, lang = 'en') {
  const { basin, routes } = assessment;
  const W = 540;
  const H = 310;

  const shelterById = new Map(basin.shelters.map((s) => [s.id, s]));
  const zoneById = new Map(basin.zones.map((z) => [z.id, z]));

  const routeLines = routes.map((r) => {
    const z = zoneById.get(r.zoneId);
    const s = shelterById.get(r.shelterId);
    if (!z || !s) return '';
    // Place distance pill cleanly near midpoint along the route away from node labels
    const t = 0.52;
    const midX = z.x + (s.x - z.x) * t;
    const midY = z.y + (s.y - z.y) * t;
    const color = r.zoneRiskScore >= 75 ? '#F43F5E' : '#38BDF8';
    return `
      <line x1="${z.x}" y1="${z.y}" x2="${s.x}" y2="${s.y}" stroke="${color}" stroke-width="2" stroke-dasharray="5 4" opacity="0.88" />
      <rect x="${(midX - 23).toFixed(1)}" y="${(midY - 8.5).toFixed(1)}" width="46" height="16" rx="4.5" fill="#061120" stroke="${color}" stroke-width="1" opacity="0.96" />
      <text x="${midX.toFixed(1)}" y="${(midY + 3).toFixed(1)}" text-anchor="middle" fill="#E0F2FE" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600">${r.distanceKm}km</text>
    `;
  }).join('');

  const shelterNodes = basin.shelters.map((s) => {
    const shortName = (lang === 'vi' ? (s.mapLabelVi || compactMapName(s.nameVi, 18)) : (s.mapLabel || compactMapName(s.name, 18)));
    const pillText = `${shortName} +${s.elevM}m`;
    const pillW = Math.min(186, Math.max(114, pillText.length * 6.3 + 22));
    const labelX = Math.max(pillW / 2 + 8, Math.min(W - pillW / 2 - 8, s.x));
    const placeAbove = s.y >= 56;
    const labelY = placeAbove ? s.y - 23 : s.y + 24;
    return `
      <g>
        <polygon points="${s.x},${s.y - 11} ${s.x + 10},${s.y} ${s.x},${s.y + 11} ${s.x - 10},${s.y}" fill="#052E24" stroke="#10B981" stroke-width="2.2" />
        <circle cx="${s.x}" cy="${s.y}" r="3" fill="#34D399" />
        <rect x="${(labelX - pillW / 2).toFixed(1)}" y="${(labelY - 10).toFixed(1)}" width="${pillW.toFixed(1)}" height="18" rx="5" fill="rgba(5,14,25,0.95)" stroke="rgba(16,185,129,0.5)" stroke-width="1" />
        <text x="${labelX.toFixed(1)}" y="${(labelY + 2).toFixed(1)}" text-anchor="middle" fill="#A7F3D0" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="700">${esc(pillText)}</text>
      </g>
    `;
  }).join('');

  const zoneNodes = routes.map((r) => {
    const z = zoneById.get(r.zoneId);
    if (!z) return '';
    const col = riskColor(r.zoneRiskScore);
    const shortName = (lang === 'vi' ? (z.mapLabelVi || compactMapName(z.nameVi, 18)) : (z.mapLabel || compactMapName(z.name, 18)));
    const pillW = Math.min(158, Math.max(92, shortName.length * 6.3 + 22));
    const labelX = Math.max(pillW / 2 + 8, Math.min(W - pillW / 2 - 8, z.x));
    const labelY = z.y + 22;
    return `
      <g>
        <circle cx="${z.x}" cy="${z.y}" r="13" fill="${col}" opacity="0.18" />
        <circle cx="${z.x}" cy="${z.y}" r="7.5" fill="#061120" stroke="${col}" stroke-width="2.3" />
        <text x="${z.x}" y="${z.y + 3}" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700">${z.elevM}m</text>
        <rect x="${(labelX - pillW / 2).toFixed(1)}" y="${(labelY - 9.5).toFixed(1)}" width="${pillW.toFixed(1)}" height="17" rx="4.5" fill="rgba(5,14,25,0.95)" stroke="${col}" stroke-opacity="0.55" stroke-width="1" />
        <text x="${labelX.toFixed(1)}" y="${(labelY + 2).toFixed(1)}" text-anchor="middle" fill="#F1F6FB" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="600">${esc(shortName)}</text>
      </g>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Basin flood and shelter topology for ${esc(basin.name)}">
      <defs>
        <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#06162A" />
          <stop offset="100%" stop-color="#0A2742" />
        </linearGradient>
        <linearGradient id="riverGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#2DD4BF" stop-opacity="0.85" />
        </linearGradient>
      </defs>

      <!-- Ocean right band & subtle topo grid -->
      <rect width="${W}" height="${H}" fill="#061120" />
      <path d="M435,0 Q462,80 448,165 Q436,240 468,310 L540,310 L540,0 Z" fill="url(#seaGrad)" />
      <path d="M435,0 Q462,80 448,165 Q436,240 468,310" fill="none" stroke="rgba(56,189,248,0.34)" stroke-width="1.5" stroke-dasharray="4 4" />

      <!-- Highland elevation contours (west) -->
      <path d="M0,40 Q120,60 155,155 Q175,245 90,310" fill="none" stroke="rgba(16,185,129,0.16)" stroke-width="1.2" />
      <path d="M0,95 Q85,110 105,175 Q120,245 45,310" fill="none" stroke="rgba(16,185,129,0.22)" stroke-width="1.2" />

      <!-- River channel flowing West -> East Coast -->
      <path d="M0,192 C110,180 185,158 268,176 C345,192 396,158 456,156" fill="none" stroke="url(#riverGrad)" stroke-width="14" stroke-linecap="round" opacity="0.28" />
      <path d="M0,192 C110,180 185,158 268,176 C345,192 396,158 456,156" fill="none" stroke="url(#riverGrad)" stroke-width="3.2" stroke-linecap="round" />

      <!-- Subtle geographic tags -->
      <text x="14" y="22" fill="#34D399" font-family="JetBrains Mono, monospace" font-size="9.5" opacity="0.8">HIGHLAND RIDGE (+25–50m)</text>
      <text x="454" y="24" fill="#7DD3FC" font-family="JetBrains Mono, monospace" font-size="9.5" opacity="0.85">COASTAL SEA</text>
      <text x="16" y="294" fill="#6C88A6" font-family="JetBrains Mono, monospace" font-size="9.5">${esc(lang === 'vi' ? basin.riverNameVi : basin.riverName)} · ${basin.lat.toFixed(2)}°, ${basin.lon.toFixed(2)}°</text>

      ${routeLines}
      ${shelterNodes}
      ${zoneNodes}
    </svg>
  `;
}

/**
 * Render a 7-Day Combined Precipitation + GloFAS River Discharge Hydrograph SVG.
 * Includes warning threshold dashed line, ensemble max uncertainty band,
 * forecast river curve, and daily precipitation bars with zero overlapping labels.
 */
export function renderHydrographSvg(assessment) {
  const { basin, series } = assessment;
  const W = 580;
  const H = 310;
  const padL = 56;
  const padR = 52;
  const padT = 26;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const insetX = 20;

  const n = Math.max(1, series.dates.length);
  const maxFlowRaw = Math.max(
    basin.warningFlowM3s * 1.18,
    ...series.riverMax,
    ...series.riverDischarge,
    50,
  );
  const flowMaxY = Math.ceil(maxFlowRaw / 50) * 50;
  const precipMaxY = Math.max(60, Math.ceil(Math.max(...series.precipMm, 30) / 20) * 20);

  const xAt = (i) => padL + insetX + (n === 1 ? (plotW - insetX * 2) / 2 : (i / (n - 1)) * (plotW - insetX * 2));
  const yFlow = (v) => padT + plotH - (Math.max(0, v) / flowMaxY) * plotH;
  const yRain = (v) => padT + plotH - (Math.max(0, v) / precipMaxY) * (plotH * 0.52);

  // Horizontal grid lines + left/right axis ticks
  const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => {
    const y = padT + plotH * (1 - frac);
    const flowLabel = Math.round(flowMaxY * frac);
    const rainLabel = Math.round((precipMaxY / 0.52) * frac * 0.52);
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(148,184,218,0.12)" stroke-width="1" />
      <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#7DD3FC" font-family="JetBrains Mono, monospace" font-size="9.5">${flowLabel}</text>
      <text x="${W - padR + 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="start" fill="#60A5FA" font-family="JetBrains Mono, monospace" font-size="9.5">${rainLabel}</text>
    `;
  }).join('');

  // Warning threshold line (anchor label cleanly at right edge away from rising surge peak)
  const warnY = yFlow(basin.warningFlowM3s);
  const warnLabelW = 128;
  const warnLabelX = W - padR - warnLabelW - 4;
  const warnLine = `
    <line x1="${padL}" y1="${warnY.toFixed(1)}" x2="${W - padR}" y2="${warnY.toFixed(1)}" stroke="#F59E0B" stroke-width="1.5" stroke-dasharray="6 4" />
    <rect x="${warnLabelX.toFixed(1)}" y="${Math.max(padT + 2, warnY - 20).toFixed(1)}" width="${warnLabelW}" height="16" rx="4" fill="rgba(46,30,5,0.94)" stroke="rgba(245,158,11,0.55)" stroke-width="1" />
    <text x="${(warnLabelX + warnLabelW / 2).toFixed(1)}" y="${Math.max(padT + 13, warnY - 9).toFixed(1)}" text-anchor="middle" fill="#FCD34D" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600">WARN: ${basin.warningFlowM3s} m³/s</text>
  `;

  // Daily rainfall bars
  const barW = Math.min(28, (plotW / n) * 0.42);
  const rainBars = series.precipMm.map((mm, i) => {
    const cx = xAt(i);
    const topY = yRain(mm);
    const h = Math.max(2, padT + plotH - topY);
    return `
      <rect x="${(cx - barW / 2).toFixed(1)}" y="${topY.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="rgba(59,130,246,0.34)" stroke="rgba(96,165,250,0.58)" stroke-width="1" />
    `;
  }).join('');

  // Ensemble max uncertainty polygon
  const upperPts = series.riverMax.map((v, i) => `${xAt(i).toFixed(1)},${yFlow(v).toFixed(1)}`);
  const lowerPts = [...series.riverDischarge].reverse().map((v, revI) => {
    const i = n - 1 - revI;
    return `${xAt(i).toFixed(1)},${yFlow(v).toFixed(1)}`;
  });
  const bandPoly = `<polygon points="${[...upperPts, ...lowerPts].join(' ')}" fill="rgba(45,212,191,0.14)" />`;

  // Forecast river discharge polyline + points
  const flowPts = series.riverDischarge.map((v, i) => `${xAt(i).toFixed(1)},${yFlow(v).toFixed(1)}`).join(' ');
  const flowDots = series.riverDischarge.map((v, i) => {
    const x = xAt(i);
    const y = yFlow(v);
    const high = v >= basin.warningFlowM3s;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${high ? '#F43F5E' : '#2DD4BF'}" stroke="#061120" stroke-width="1.5" />`;
  }).join('');

  // X-axis date labels + rain callouts
  const xLabels = series.dates.map((d, i) => {
    const x = xAt(i);
    const shortDate = String(d).slice(5);
    const rainStr = `${Math.round(series.precipMm[i] || 0)}mm`;
    return `
      <text x="${x.toFixed(1)}" y="${H - 22}" text-anchor="middle" fill="#CBD5E1" font-family="JetBrains Mono, monospace" font-size="9.5">${esc(shortDate)}</text>
      <text x="${x.toFixed(1)}" y="${H - 9}" text-anchor="middle" fill="#60A5FA" font-family="JetBrains Mono, monospace" font-size="8.5">${esc(rainStr)}</text>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="7-day river discharge and precipitation forecast for ${esc(basin.name)}">
      <rect width="${W}" height="${H}" fill="#061120" />
      <text x="${padL}" y="15" fill="#7DD3FC" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600">FLOW (m³/s)</text>
      <text x="${W - padR}" y="15" text-anchor="end" fill="#60A5FA" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600">RAIN (mm/d)</text>
      ${gridTicks}
      ${rainBars}
      ${bandPoly}
      ${warnLine}
      <polyline fill="none" stroke="#2DD4BF" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" points="${flowPts}" />
      ${flowDots}
      ${xLabels}
    </svg>
  `;
}
