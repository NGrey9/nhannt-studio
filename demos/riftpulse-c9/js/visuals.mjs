// RiftPulse C9 — Pure Vector SVG Visualizers (Zero External Chart Libraries).
// Renders:
//   1. 6-Axis Composition Archetype Radar (Blue vs Red)
//   2. Summoner's Rift Tactical Vector Map (Jungle Pathing, Ward Heatmap, Skirmish Nodes)
//   3. Early-Game Gold Difference Area Curve (0m -> 30m)

const RADAR_AXES = [
  { key: 'engage', label: 'ENGAGE' },
  { key: 'frontline', label: 'FRONTLINE' },
  { key: 'pick', label: 'PICK' },
  { key: 'scaling', label: 'SCALING' },
  { key: 'objectives', label: 'OBJECTIVES' },
  { key: 'waveclear', label: 'WAVECLEAR' },
];

export function escapeSvgText(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Render crisp 6-axis Blue vs Red Comp Archetype Radar SVG. */
export function renderCompRadarSvg(blueAxes, redAxes) {
  const cx = 140;
  const cy = 112;
  const maxR = 76;

  const pointAt = (idx, ratio) => {
    const angle = (-Math.PI / 2) + (idx * 2 * Math.PI) / RADAR_AXES.length;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  const rings = [0.25, 0.5, 0.75, 1].map((r) => {
    const pts = RADAR_AXES.map((_, i) => pointAt(i, r).map((v) => v.toFixed(1)).join(',')).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="1" />`;
  }).join('');

  const spokes = RADAR_AXES.map((axis, i) => {
    const [x, y] = pointAt(i, 1);
    const [lx, ly] = pointAt(i, 1.24);
    return `
      <line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.16)" stroke-width="1" />
      <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600">${axis.label}</text>
    `;
  }).join('');

  const poly = (axesObj) => RADAR_AXES
    .map((a, i) => pointAt(i, Math.max(0.08, Math.min(1, (axesObj?.[a.key] ?? 0) / 100))).map((v) => v.toFixed(1)).join(','))
    .join(' ');

  return `
    <svg viewBox="0 0 280 226" width="100%" role="img" aria-label="6-Axis Composition Archetype Radar">
      ${rings}
      ${spokes}
      <polygon points="${poly(redAxes)}" fill="rgba(244,63,94,0.22)" stroke="#F43F5E" stroke-width="2" />
      <polygon points="${poly(blueAxes)}" fill="rgba(0,174,239,0.24)" stroke="#00AEEF" stroke-width="2.2" />
    </svg>
  `;
}

/** Render handcrafted Summoner's Rift Tactical Map with Jungle Paths, Ward Heatmap, and Skirmish Nodes. */
export function renderRiftMapSvg(overlay, { showPaths = true, showWards = true, showSkirmish = true } = {}) {
  const pathsMarkup = showPaths
    ? (overlay?.junglePaths ?? []).map((p, idx) => {
        const stroke = p.side === 'red' ? '#F43F5E' : '#00AEEF';
        const pts = (p.points ?? []).map((pt) => `${pt.x},${pt.y}`).join(' ');
        const nodes = (p.points ?? []).map((pt, i) => `
          <g class="map-hit" data-caption="${escapeSvgText(`${p.label} — ${pt.label}`)}">
            <circle cx="${pt.x}" cy="${pt.y}" r="${i === p.points.length - 1 ? 11 : 7}" fill="#08111f" stroke="${stroke}" stroke-width="2.6" />
            <text x="${pt.x}" y="${pt.y + 3.5}" text-anchor="middle" fill="#f8fafc" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">${i + 1}</text>
          </g>
        `).join('');
        return `
          <g>
            <polyline points="${pts}" fill="none" stroke="${stroke}" stroke-width="${idx === 0 ? 5.5 : 4}" stroke-dasharray="${idx === 0 ? 'none' : '11 7'}" stroke-linecap="round" stroke-linejoin="round" opacity="0.88" />
            ${nodes}
          </g>
        `;
      }).join('')
    : '';

  const wardsMarkup = showWards
    ? (overlay?.wards ?? []).map((w) => {
        const color = w.type === 'control' ? '#E5B94C' : '#38BDF8';
        const haloR = Math.round(22 + (w.density ?? 0.7) * 28);
        return `
          <g class="map-hit" data-caption="${escapeSvgText(`WARD [${w.type.toUpperCase()}] · ${w.label} · ${Math.round((w.density ?? 0.7) * 100)}% presence`)}">
            <circle cx="${w.x}" cy="${w.y}" r="${haloR}" fill="${color}" opacity="0.14" />
            <circle cx="${w.x}" cy="${w.y}" r="8" fill="${color}" stroke="#070c15" stroke-width="2" />
          </g>
        `;
      }).join('')
    : '';

  const skirmishMarkup = showSkirmish
    ? (overlay?.skirmishes ?? []).map((s) => {
        const fill = s.outcome === 'win' ? '#10B981' : '#F43F5E';
        return `
          <g class="map-hit" data-caption="${escapeSvgText(`SKIRMISH · ${s.label}`)}">
            <polygon points="${s.x},${s.y - 14} ${s.x + 14},${s.y} ${s.x},${s.y + 14} ${s.x - 14},${s.y}" fill="${fill}" stroke="#070c15" stroke-width="2.4" />
            <text x="${s.x}" y="${s.y + 4}" text-anchor="middle" fill="#04131c" font-family="JetBrains Mono, monospace" font-size="10" font-weight="800">${s.count}</text>
          </g>
        `;
      }).join('')
    : '';

  return `
    <svg viewBox="0 0 1000 1000" role="img" aria-label="Summoner's Rift Tactical Scouting Map">
      <defs>
        <radialGradient id="riftBg" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stop-color="#111d30" />
          <stop offset="100%" stop-color="#070d18" />
        </radialGradient>
        <linearGradient id="riverGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0c3454" stop-opacity="0.72" />
          <stop offset="50%" stop-color="#0e4a72" stop-opacity="0.82" />
          <stop offset="100%" stop-color="#0c3454" stop-opacity="0.72" />
        </linearGradient>
      </defs>

      <!-- Rift Terrain -->
      <rect width="1000" height="1000" fill="url(#riftBg)" />

      <!-- Tactical Grid -->
      <g stroke="rgba(148,163,184,0.06)" stroke-width="1">
        <line x1="200" y1="0" x2="200" y2="1000" /><line x1="400" y1="0" x2="400" y2="1000" />
        <line x1="600" y1="0" x2="600" y2="1000" /><line x1="800" y1="0" x2="800" y2="1000" />
        <line x1="0" y1="200" x2="1000" y2="200" /><line x1="0" y1="400" x2="1000" y2="400" />
        <line x1="0" y1="600" x2="1000" y2="600" /><line x1="0" y1="800" x2="1000" y2="800" />
      </g>

      <!-- Outer Jungle Walls & Quadrant Pads -->
      <polygon points="150,150 470,150 150,470" fill="rgba(15,28,48,0.85)" stroke="rgba(148,163,184,0.16)" stroke-width="2" />
      <polygon points="850,850 530,850 850,530" fill="rgba(15,28,48,0.85)" stroke="rgba(148,163,184,0.16)" stroke-width="2" />
      <polygon points="210,560 440,560 440,790" fill="rgba(0,174,239,0.05)" stroke="rgba(0,174,239,0.16)" stroke-width="1.5" />
      <polygon points="560,210 790,210 560,440" fill="rgba(244,63,94,0.05)" stroke="rgba(244,63,94,0.16)" stroke-width="1.5" />

      <!-- Diagonal River -->
      <path d="M 180 180 Q 340 310 500 500 Q 660 690 820 820" fill="none" stroke="url(#riverGrad)" stroke-width="76" stroke-linecap="round" />

      <!-- Top, Mid, Bot Lanes -->
      <polyline points="110,850 110,110 850,110" fill="none" stroke="rgba(203,213,225,0.22)" stroke-width="34" stroke-linejoin="round" stroke-linecap="round" />
      <polyline points="150,890 890,890 890,150" fill="none" stroke="rgba(203,213,225,0.22)" stroke-width="34" stroke-linejoin="round" stroke-linecap="round" />
      <line x1="145" y1="855" x2="855" y2="145" stroke="rgba(203,213,225,0.20)" stroke-width="30" stroke-linecap="round" />

      <!-- Baron / Voidgrub Pit (Top River) & Dragon Pit (Bot River) with unobstructed labels -->
      <circle cx="365" cy="300" r="42" fill="#1b1433" stroke="#a855f7" stroke-width="2.5" opacity="0.92" />
      <text x="365" y="246" text-anchor="middle" fill="#e9d5ff" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700">BARON / GRUBS</text>

      <circle cx="675" cy="690" r="42" fill="#2a1612" stroke="#f59e0b" stroke-width="2.5" opacity="0.92" />
      <text x="675" y="750" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700">DRAGON PIT</text>

      <!-- Blue & Red Bases -->
      <circle cx="120" cy="880" r="56" fill="rgba(0,174,239,0.18)" stroke="#00AEEF" stroke-width="3" />
      <text x="120" y="886" text-anchor="middle" fill="#bae6fd" font-family="Space Grotesk, sans-serif" font-size="18" font-weight="700">BLUE</text>

      <circle cx="880" cy="120" r="56" fill="rgba(244,63,94,0.18)" stroke="#F43F5E" stroke-width="3" />
      <text x="880" y="126" text-anchor="middle" fill="#fecdd3" font-family="Space Grotesk, sans-serif" font-size="18" font-weight="700">RED</text>

      <!-- Lane Labels -->
      <text x="152" y="84" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="15" font-weight="700">TOP LANE</text>
      <text x="500" y="476" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="14" font-weight="700">MID</text>
      <text x="845" y="942" text-anchor="end" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="15" font-weight="700">BOT LANE</text>

      <!-- Telemetry Overlays -->
      ${wardsMarkup}
      ${pathsMarkup}
      ${skirmishMarkup}

      <!-- Compact Tactical Legend -->
      <g transform="translate(26, 20)">
        <rect x="0" y="0" width="510" height="36" rx="8" fill="rgba(7,12,21,0.88)" stroke="rgba(148,163,184,0.22)" stroke-width="1.2" />
        <line x1="14" y1="18" x2="36" y2="18" stroke="#00AEEF" stroke-width="3.5" />
        <text x="43" y="22" fill="#cbd5e1" font-family="JetBrains Mono, monospace" font-size="11.5">Blue Path</text>
        <line x1="126" y1="18" x2="148" y2="18" stroke="#F43F5E" stroke-width="3.5" stroke-dasharray="6 4" />
        <text x="155" y="22" fill="#cbd5e1" font-family="JetBrains Mono, monospace" font-size="11.5">Red Path</text>
        <circle cx="236" cy="18" r="5.5" fill="#E5B94C" />
        <text x="248" y="22" fill="#cbd5e1" font-family="JetBrains Mono, monospace" font-size="11.5">Ctrl Ward</text>
        <circle cx="332" cy="18" r="5.5" fill="#38BDF8" />
        <text x="344" y="22" fill="#cbd5e1" font-family="JetBrains Mono, monospace" font-size="11.5">Stealth</text>
        <polygon points="414,11 421,18 414,25 407,18" fill="#10B981" />
        <text x="427" y="22" fill="#cbd5e1" font-family="JetBrains Mono, monospace" font-size="11.5">Skirmish</text>
      </g>
    </svg>
  `;
}

/** Render crisp Gold-Difference Area Curve SVG (0m -> 30m). */
export function renderGoldCurveSvg(points = []) {
  const w = 440;
  const h = 152;
  const padL = 44;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const vals = points.map((p) => Number(p.gd ?? 0));
  const maxAbs = Math.max(1200, ...vals.map((v) => Math.abs(v)));
  const minV = -maxAbs * 0.45;
  const maxV = maxAbs * 1.1;

  const xOf = (min) => padL + (Math.min(30, Math.max(0, min)) / 30) * plotW;
  const yOf = (gd) => padT + ((maxV - gd) / (maxV - minV)) * plotH;
  const zeroY = yOf(0);

  const linePts = points.map((p) => `${xOf(p.min).toFixed(1)},${yOf(p.gd).toFixed(1)}`).join(' ');
  const areaPts = `${xOf(0).toFixed(1)},${zeroY.toFixed(1)} ${linePts} ${xOf(points[points.length - 1]?.min ?? 30).toFixed(1)},${zeroY.toFixed(1)}`;

  const dots = points.map((p) => `
    <circle cx="${xOf(p.min).toFixed(1)}" cy="${yOf(p.gd).toFixed(1)}" r="3.6" fill="${p.gd >= 0 ? '#00AEEF' : '#F43F5E'}" stroke="#070c15" stroke-width="1.5" />
    <text x="${xOf(p.min).toFixed(1)}" y="${h - 8}" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="9.5">${p.min}m</text>
  `).join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Average Gold Difference Curve">
      <defs>
        <linearGradient id="gdGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#00AEEF" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#00AEEF" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${w - padR}" y2="${zeroY.toFixed(1)}" stroke="rgba(148,163,184,0.35)" stroke-dasharray="4 4" />
      <text x="${padL - 6}" y="${(zeroY + 3).toFixed(1)}" text-anchor="end" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="9.5">0g</text>
      <text x="${padL - 6}" y="${padT + 6}" text-anchor="end" fill="#7dd3fc" font-family="JetBrains Mono, monospace" font-size="9.5">+${Math.round(maxV / 1000 * 10) / 10}k</text>
      <polygon points="${areaPts}" fill="url(#gdGrad)" />
      <polyline points="${linePts}" fill="none" stroke="#00AEEF" stroke-width="2.4" stroke-linejoin="round" />
      ${dots}
    </svg>
  `;
}
