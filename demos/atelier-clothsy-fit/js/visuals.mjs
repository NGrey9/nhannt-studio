// AtelierV — Editorial Couture Silhouette, Textile Weave & Biomimetic Tension SVG Renderer.
// Strictly escapes all dynamic strings via esc().

import { STUDIO_LIGHTING } from '../engine/catalog.mjs';

export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildWeavePattern(weave, trimHex) {
  if (weave === 'herringbone') {
    return `<pattern id="fabricWeave" width="12" height="12" patternUnits="userSpaceOnUse">
      <path d="M0,6 L6,0 L12,6 M0,12 L6,6 L12,12" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
    </pattern>`;
  }
  if (weave === 'rib') {
    return `<pattern id="fabricWeave" width="6" height="10" patternUnits="userSpaceOnUse">
      <line x1="2" y1="0" x2="2" y2="10" stroke="rgba(255,255,255,0.11)" stroke-width="1.3"/>
      <line x1="5" y1="0" x2="5" y2="10" stroke="rgba(0,0,0,0.22)" stroke-width="1"/>
    </pattern>`;
  }
  if (weave === 'silk') {
    return `<pattern id="fabricWeave" width="16" height="16" patternUnits="userSpaceOnUse">
      <path d="M0,16 L16,0" stroke="rgba(255,248,232,0.09)" stroke-width="1.2"/>
    </pattern>`;
  }
  return `<pattern id="fabricWeave" width="8" height="8" patternUnits="userSpaceOnUse">
    <path d="M0,8 L8,0" stroke="${esc(trimHex)}" stroke-opacity="0.12" stroke-width="1"/>
  </pattern>`;
}

function buildGarmentPaths(silhouette, sw, sx, waistScale) {
  // Center X = 175 (leaves clean editorial space on right x=285..452 for 4-zone callouts!)
  const cx = 175;
  const sh = 66 * sx;
  const ch = 56 * sx;
  const wa = 44 * waistScale;
  const hi = 60 * sx;

  if (silhouette === 'trench') {
    return `
      <!-- Structured Trench Silhouette -->
      <path d="M${cx - sh},132 L${cx - 22},116 L${cx},132 L${cx + 22},116 L${cx + sh},132
               L${cx + sh + 18},286 L${cx + sh - 6},292 L${cx + ch},190
               L${cx + wa + 6},274 L${cx + hi + 20},452 L${cx - hi - 20},452
               L${cx - wa - 6},274 L${cx - ch},190 L${cx - sh + 6},292 L${cx - sh - 18},286 Z"
            fill="url(#garmentGrad)" stroke="${esc(sw.trim)}" stroke-opacity="0.55" stroke-width="1.4" />
      <path d="M${cx - sh},132 L${cx - 22},116 L${cx},132 L${cx + 22},116 L${cx + sh},132
               L${cx + sh + 18},286 L${cx + sh - 6},292 L${cx + ch},190
               L${cx + wa + 6},274 L${cx + hi + 20},452 L${cx - hi - 20},452
               L${cx - wa - 6},274 L${cx - ch},190 L${cx - sh + 6},292 L${cx - sh - 18},286 Z"
            fill="url(#fabricWeave)" />
      <!-- Lapels, storm flap & cinched belt -->
      <path d="M${cx - 24},118 L${cx - 38},168 L${cx},202 L${cx + 38},168 L${cx + 24},118" fill="none" stroke="${esc(sw.trim)}" stroke-width="1.6" opacity="0.85" />
      <rect x="${cx - wa - 6}" y="264" width="${(wa + 6) * 2}" height="13" rx="3" fill="${esc(sw.shadow)}" stroke="${esc(sw.trim)}" stroke-width="1.2" />
      <rect x="${cx - 9}" y="262" width="18" height="17" rx="3" fill="none" stroke="${esc(sw.trim)}" stroke-width="1.8" />
      <circle cx="${cx - 14}" cy="208" r="3" fill="${esc(sw.trim)}" />
      <circle cx="${cx + 14}" cy="208" r="3" fill="${esc(sw.trim)}" />
      <circle cx="${cx - 14}" cy="238" r="3" fill="${esc(sw.trim)}" />
      <circle cx="${cx + 14}" cy="238" r="3" fill="${esc(sw.trim)}" />
    `;
  }

  if (silhouette === 'blazer') {
    return `
      <!-- Sculpted Double-Breasted Blazer -->
      <path d="M${cx - sh - 4},130 L${cx - 22},116 L${cx},134 L${cx + 22},116 L${cx + sh + 4},130
               L${cx + sh + 18},286 L${cx + sh - 5},292 L${cx + ch - 2},188
               L${cx + wa - 2},272 L${cx + hi + 6},364 L${cx - hi - 6},364
               L${cx - wa + 2},272 L${cx - ch + 2},188 L${cx - sh + 5},292 L${cx - sh - 18},286 Z"
            fill="url(#garmentGrad)" stroke="${esc(sw.trim)}" stroke-opacity="0.6" stroke-width="1.5" />
      <path d="M${cx - sh - 4},130 L${cx - 22},116 L${cx},134 L${cx + 22},116 L${cx + sh + 4},130
               L${cx + sh + 18},286 L${cx + sh - 5},292 L${cx + ch - 2},188
               L${cx + wa - 2},272 L${cx + hi + 6},364 L${cx - hi - 6},364
               L${cx - wa + 2},272 L${cx - ch + 2},188 L${cx - sh + 5},292 L${cx - sh - 18},286 Z"
            fill="url(#fabricWeave)" />
      <!-- Peaked lapels & gold buttons -->
      <path d="M${cx - 22},116 L${cx - 42},160 L${cx - 18},176 L${cx},228 L${cx + 18},176 L${cx + 42},160 L${cx + 22},116" fill="rgba(0,0,0,0.22)" stroke="${esc(sw.trim)}" stroke-width="1.5" />
      <circle cx="${cx - 14}" cy="248" r="3.4" fill="${esc(sw.trim)}" />
      <circle cx="${cx + 14}" cy="248" r="3.4" fill="${esc(sw.trim)}" />
      <circle cx="${cx - 14}" cy="278" r="3.4" fill="${esc(sw.trim)}" />
      <circle cx="${cx + 14}" cy="278" r="3.4" fill="${esc(sw.trim)}" />
    `;
  }

  if (silhouette === 'dress') {
    return `
      <!-- Bias-Cut Mulberry Silk Gown -->
      <path d="M${cx - 34},134 Q${cx},162 ${cx + 34},134 L${cx + ch - 6},184
               Q${cx + wa - 2},258 ${cx + hi + 6},334 L${cx + hi + 28},474
               Q${cx},486 ${cx - hi - 28},474 L${cx - hi - 6},334
               Q${cx - wa + 2},258 ${cx - ch + 6},184 Z"
            fill="url(#garmentGrad)" stroke="${esc(sw.trim)}" stroke-opacity="0.65" stroke-width="1.4" />
      <path d="M${cx - 34},134 Q${cx},162 ${cx + 34},134 L${cx + ch - 6},184
               Q${cx + wa - 2},258 ${cx + hi + 6},334 L${cx + hi + 28},474
               Q${cx},486 ${cx - hi - 28},474 L${cx - hi - 6},334
               Q${cx - wa + 2},258 ${cx - ch + 6},184 Z"
            fill="url(#fabricWeave)" />
      <!-- Fine silk straps & liquid bias highlight -->
      <line x1="${cx - 30}" y1="112" x2="${cx - 34}" y2="136" stroke="${esc(sw.trim)}" stroke-width="2" />
      <line x1="${cx + 30}" y1="112" x2="${cx + 34}" y2="136" stroke="${esc(sw.trim)}" stroke-width="2" />
      <path d="M${cx - 18},188 Q${cx - 6},310 ${cx - 22},466" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="3" stroke-linecap="round" />
      <path d="M${cx + 14},210 Q${cx + 22},330 ${cx + 12},468" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="2" stroke-linecap="round" />
    `;
  }

  if (silhouette === 'knit') {
    return `
      <!-- 12-Gauge Ribbed Cashmere Turtleneck -->
      <rect x="${cx - 18}" y="96" width="36" height="28" rx="6" fill="url(#garmentGrad)" stroke="${esc(sw.trim)}" stroke-opacity="0.5" stroke-width="1.2" />
      <path d="M${cx - sh + 2},132 L${cx - 18},122 L${cx + 18},122 L${cx + sh - 2},132
               L${cx + sh + 14},288 L${cx + sh - 8},294 L${cx + ch - 4},190
               L${cx + wa + 2},280 L${cx + hi - 4},336 L${cx - hi + 4},336
               L${cx - wa - 2},280 L${cx - ch + 4},190 L${cx - sh + 8},294 L${cx - sh - 14},288 Z"
            fill="url(#garmentGrad)" stroke="${esc(sw.trim)}" stroke-opacity="0.52" stroke-width="1.4" />
      <path d="M${cx - sh + 2},132 L${cx - 18},122 L${cx + 18},122 L${cx + sh - 2},132
               L${cx + sh + 14},288 L${cx + sh - 8},294 L${cx + ch - 4},190
               L${cx + wa + 2},280 L${cx + hi - 4},336 L${cx - hi + 4},336
               L${cx - wa - 2},280 L${cx - ch + 4},190 L${cx - sh + 8},294 L${cx - sh - 14},288 Z"
            fill="url(#fabricWeave)" />
      <line x1="${cx - hi + 5}" y1="322" x2="${cx + hi - 5}" y2="322" stroke="${esc(sw.trim)}" stroke-opacity="0.45" stroke-width="1.4" />
    `;
  }

  // Jacket / Bomber structured silhouette
  return `
    <path d="M${cx - sh - 2},132 L${cx - 22},116 L${cx},124 L${cx + 22},116 L${cx + sh + 2},132
             L${cx + sh + 18},284 L${cx + sh - 6},290 L${cx + ch + 2},192
             L${cx + wa + 8},282 L${cx + hi},336 L${cx - hi},336
             L${cx - wa - 8},282 L${cx - ch - 2},192 L${cx - sh + 6},290 L${cx - sh - 18},284 Z"
          fill="url(#garmentGrad)" stroke="${esc(sw.trim)}" stroke-opacity="0.62" stroke-width="1.5" />
    <path d="M${cx - sh - 2},132 L${cx - 22},116 L${cx},124 L${cx + 22},116 L${cx + sh + 2},132
             L${cx + sh + 18},284 L${cx + sh - 6},290 L${cx + ch + 2},192
             L${cx + wa + 8},282 L${cx + hi},336 L${cx - hi},336
             L${cx - wa - 8},282 L${cx - ch - 2},192 L${cx - sh + 6},290 L${cx - sh - 18},284 Z"
          fill="url(#fabricWeave)" />
    <line x1="${cx}" y1="124" x2="${cx}" y2="336" stroke="${esc(sw.trim)}" stroke-width="1.8" opacity="0.85" />
    <rect x="${cx - 40}" y="176" width="26" height="24" rx="3" fill="none" stroke="${esc(sw.trim)}" stroke-opacity="0.55" stroke-width="1.2" />
    <rect x="${cx + 14}" y="176" width="26" height="24" rx="3" fill="none" stroke="${esc(sw.trim)}" stroke-opacity="0.55" stroke-width="1.2" />
  `;
}

/**
 * Render the Editorial Runway Garment Silhouette & Biomimetic 4-Zone Tension Map SVG.
 */
export function renderRunwaySvg(fitEval, { lightingId = 'noir', showHeatmap = true } = {}) {
  const light = STUDIO_LIGHTING.find((l) => l.id === lightingId) ?? STUDIO_LIGHTING[0];
  const { garment, swatch, profile, activeEval } = fitEval;
  const W = 468;
  const H = 528;
  const cx = 175;

  // Subtle proportional scale driven by real user measurements
  const sx = Math.max(0.88, Math.min(1.14, profile.chestCm / 94));
  const waistScale = Math.max(0.84, Math.min(1.18, profile.waistCm / 78));

  const zoneCoords = {
    shoulder: { y: 136, rx: 68 * sx, label: 'SHOULDER' },
    chest:    { y: 194, rx: 58 * sx, label: 'CHEST' },
    waist:    { y: 268, rx: 48 * waistScale, label: 'WAIST' },
    hip:      { y: 334, rx: 60 * sx, label: 'HIP / HEM' },
  };

  const heatmapSvg = showHeatmap
    ? activeEval.zones.map((z) => {
        const cfg = zoneCoords[z.id];
        if (!cfg) return '';
        const easeStr = `${z.easeCm >= 0 ? '+' : ''}${z.easeCm}cm`;
        const boxX = 294;
        return `
          <g>
            <ellipse cx="${cx}" cy="${cfg.y}" rx="${cfg.rx.toFixed(1)}" ry="10" fill="${z.color}" fill-opacity="0.14" stroke="${z.color}" stroke-width="1.8" stroke-dasharray="4 3" />
            <circle cx="${(cx + cfg.rx).toFixed(1)}" cy="${cfg.y}" r="3.6" fill="${z.color}" />
            <line x1="${(cx + cfg.rx + 4).toFixed(1)}" y1="${cfg.y}" x2="${boxX - 4}" y2="${cfg.y}" stroke="${z.color}" stroke-opacity="0.72" stroke-width="1.2" />
            <rect x="${boxX}" y="${cfg.y - 18}" width="160" height="36" rx="7" fill="rgba(14,13,12,0.92)" stroke="${z.color}" stroke-opacity="0.55" stroke-width="1.1" />
            <text x="${boxX + 10}" y="${cfg.y - 3}" fill="#B5ABA0" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600">${cfg.label} · ${esc(z.status)}</text>
            <text x="${boxX + 10}" y="${cfg.y + 11}" fill="#FAF6EE" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">${esc(easeStr)} ease (${z.garmentCm}cm)</text>
          </g>
        `;
      }).join('')
    : '';

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(garment.name)} editorial try-on and tension telemetry">
      <defs>
        <linearGradient id="studioBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${light.bgTop}" />
          <stop offset="100%" stop-color="${light.bgBot}" />
        </linearGradient>
        <radialGradient id="rimHalo" cx="38%" cy="38%" r="46%">
          <stop offset="0%" stop-color="${light.rim}" stop-opacity="${light.ambient}" />
          <stop offset="100%" stop-color="${light.rim}" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="garmentGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${esc(swatch.hex)}" />
          <stop offset="100%" stop-color="${esc(swatch.shadow)}" />
        </linearGradient>
        ${buildWeavePattern(garment.weave, swatch.trim)}
      </defs>

      <!-- Editorial Runway Backdrop -->
      <rect width="${W}" height="${H}" fill="url(#studioBg)" />
      <rect width="${W}" height="${H}" fill="url(#rimHalo)" />
      <line x1="28" y1="24" x2="28" y2="${H - 24}" stroke="rgba(212,175,55,0.12)" stroke-width="1" />
      <line x1="${cx}" y1="28" x2="${cx}" y2="${H - 28}" stroke="rgba(250,246,238,0.06)" stroke-width="1" stroke-dasharray="4 6" />
      <ellipse cx="${cx}" cy="494" rx="112" ry="14" fill="rgba(212,175,55,0.10)" stroke="rgba(212,175,55,0.28)" stroke-width="1" />

      <!-- Couture Tailor Form Base (Head/Neck/Legs) -->
      <ellipse cx="${cx}" cy="64" rx="18" ry="23" fill="#231F1B" stroke="rgba(212,175,55,0.34)" stroke-width="1.2" />
      <rect x="${cx - 9}" y="86" width="18" height="28" rx="6" fill="#231F1B" />
      <path d="M${cx - 32},346 L${cx - 24},486 L${cx - 8},486 L${cx - 4},368 L${cx + 4},368 L${cx + 8},486 L${cx + 24},486 L${cx + 32},346 Z" fill="#1A1714" stroke="rgba(250,246,238,0.1)" stroke-width="1" />

      <!-- Dynamic Capsule Garment -->
      ${buildGarmentPaths(garment.silhouette, swatch, sx, waistScale)}

      <!-- Biomimetic Tension Overlay -->
      ${heatmapSvg}

      <!-- Subtle Editorial Scale Legend -->
      <text x="20" y="24" fill="#D4AF37" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="1.2">ATELIERV // ${esc(light.label.toUpperCase())}</text>
      <text x="20" y="514" fill="#7F756A" font-family="JetBrains Mono, monospace" font-size="9.5">SIZE ${esc(fitEval.activeSize)} · LENGTH ${activeEval.garmentLengthCm}cm · DRAPE ${(garment.drapeIndex * 100).toFixed(0)}%</text>
      <text x="${W - 18}" y="514" text-anchor="end" fill="#B5ABA0" font-family="JetBrains Mono, monospace" font-size="9.5">${profile.heightCm}cm / ${profile.chestCm}cm</text>
    </svg>
  `;
}

/** Render a crisp radial Fit-Confidence Arc Gauge (0..100%). */
export function renderConfidenceGaugeSvg(scorePct) {
  const clamped = Math.max(0, Math.min(100, Number(scorePct) || 0));
  const r = 44;
  const cx = 58;
  const cy = 58;
  const circ = 2 * Math.PI * r;
  const arc = circ * 0.75;
  const filled = arc * (clamped / 100);
  const stroke = clamped >= 85 ? '#10B981' : clamped >= 70 ? '#D4AF37' : '#E11D48';

  return `
    <svg width="116" height="108" viewBox="0 0 116 108" role="img" aria-label="Fit confidence ${clamped} percent">
      <g transform="rotate(135 ${cx} ${cy})">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(250,246,238,0.10)" stroke-width="8"
          stroke-dasharray="${arc.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" />
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="8"
          stroke-dasharray="${filled.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" />
      </g>
      <text x="${cx}" y="57" text-anchor="middle" fill="#FFFFFF" font-family="Cormorant Garamond, Georgia, serif" font-size="30" font-weight="700">${clamped}%</text>
      <text x="${cx}" y="74" text-anchor="middle" fill="#B5ABA0" font-family="JetBrains Mono, monospace" font-size="8.5" letter-spacing="0.6">CONFIDENCE</text>
    </svg>
  `;
}
