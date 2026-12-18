/**
 * Meridian Crisis Observatory — Pure SVG Editorial Chart & Cartography Engine
 * Zero external dependencies. Strict DOM createElementNS (zero innerHTML).
 * Colorblind-safe fills, print-safe 45° hatching, dynamic collision-free callouts,
 * and responsive desktop / mobile-first / A4 print ViewBoxes.
 */

'use strict';

(function (global) {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const COLORS = {
    bg: '#FAFAF7',
    surface: '#FFFFFF',
    ocean: '#EFECE3',
    land: '#E3DFD3',
    landStroke: '#C4BFB0',
    landFocusFill: '#D4E4E7',
    landFocusStroke: '#0F5C6E',
    ink: '#141923',
    inkMuted: '#434B59',
    inkSubtle: '#555E6E',
    grid: '#E3E0D6',
    axis: '#76736A',
    teal: '#0F5C6E',
    skySlate: '#487C94',
    amberInk: '#8C5A08',
    amberFill: '#AD720D',
    vermilion: '#B83A2D',
    gapTint: '#F6E5E2'
  };

  function el(tag, attrs, text) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) {
          node.setAttribute(k, String(v));
        }
      }
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  function clearNode(container) {
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
  }

  function formatUSD(millions, compact) {
    const val = Number(millions) || 0;
    if (compact && val >= 1000) {
      return '$' + (val / 1000).toFixed(2).replace(/\.00$/, '') + 'B';
    }
    if (val >= 10000) {
      return '$' + (val / 1000).toFixed(1) + 'B';
    }
    return '$' + Math.round(val).toLocaleString('en-US') + 'M';
  }

  /**
   * Refined 5-interval axis ceiling calculator.
   * Ensures $4.45B * 1.11 lands cleanly at $5B ($0..$5B in $1B steps) without excess headroom.
   */
  function niceCeiling(maxVal) {
    if (maxVal <= 0) return { max: 100, step: 20 };
    const padded = maxVal * 1.11;
    const rawStep = padded / 5;
    const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const norm = rawStep / mag;
    let step;
    if (norm <= 1.0) step = 1 * mag;
    else if (norm <= 2.0) step = 2 * mag;
    else if (norm <= 2.5) step = 2.5 * mag;
    else if (norm <= 5.0) step = 5 * mag;
    else step = 10 * mag;
    return {
      max: Math.ceil(padded / step) * step,
      step
    };
  }

  function createHatchDefs(idSuffix) {
    const defs = el('defs');
    const patternId = 'rra-hatch-gap-' + idSuffix;
    const pat = el('pattern', {
      id: patternId,
      width: 7,
      height: 7,
      patternUnits: 'userSpaceOnUse',
      patternTransform: 'rotate(45)'
    });
    pat.appendChild(el('rect', { width: 7, height: 7, fill: COLORS.gapTint }));
    pat.appendChild(el('line', {
      x1: 0, y1: 0, x2: 0, y2: 7,
      stroke: COLORS.vermilion,
      'stroke-width': 1.8
    }));
    defs.appendChild(pat);
    return { defs, patternId };
  }

  function smoothClosedPath(points) {
    if (!points || points.length < 3) return '';
    const n = points.length;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const firstMid = mid(points[n - 1], points[0]);
    let d = `M ${firstMid[0].toFixed(1)} ${firstMid[1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const curr = points[i];
      const next = points[(i + 1) % n];
      const m = mid(curr, next);
      d += ` Q ${curr[0].toFixed(1)} ${curr[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
    }
    return d + ' Z';
  }

  function smoothOpenPath(points) {
    if (!points || points.length < 2) return '';
    let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }

  function ringArcPath(cx, cy, r, startFrac, endFrac) {
    const clampedEnd = Math.min(0.9999, Math.max(startFrac + 0.001, endFrac));
    const a0 = (startFrac * 2 * Math.PI) - Math.PI / 2;
    const a1 = (clampedEnd * 2 * Math.PI) - Math.PI / 2;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const largeArc = (clampedEnd - startFrac) > 0.5 ? 1 : 0;
    return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${largeArc} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  }

  function rectsOverlap(a, b, pad) {
    const p = pad || 0;
    return !(a.x + a.w + p <= b.x || b.x + b.w + p <= a.x || a.y + a.h + p <= b.y || b.y + b.h + p <= a.y);
  }

  /**
   * FIGURE 1: Interactive Risk-Layering Stacked Column Chart
   * Supports Desktop (760x356), Mobile-First (420x330), and Print A4 Page 1 (640x300).
   */
  function renderRiskLayeringChart(container, scenario, options) {
    const opts = Object.assign({
      idSuffix: 'web',
      compact: false,
      mobile: false,
      interactive: true,
      onHover: null,
      onLeave: null,
      onToggle: null
    }, options);

    clearNode(container);

    const isMobile = Boolean(opts.mobile && !opts.compact);
    const W = opts.compact ? 640 : (isMobile ? 420 : 760);
    const H = opts.compact ? 300 : (isMobile ? 330 : 356);
    const m = opts.compact
      ? { top: 36, right: 18, bottom: 50, left: 56 }
      : (isMobile
        ? { top: 44, right: 10, bottom: 58, left: 56 }
        : { top: 42, right: 24, bottom: 58, left: 64 });
    const plotW = W - m.left - m.right;
    const plotH = H - m.top - m.bottom;

    const svg = el('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'atlas-svg chart-risk-layering' + (isMobile ? ' is-mobile-svg' : ''),
      role: 'img',
      'aria-label': `Risk-layering financing stack across 6 return periods for ${scenario.region.name}, ${scenario.hazard.name}, at ${scenario.sharePct}% pre-arranged share.`
    });

    svg.appendChild(el('title', null, `Risk-Layering Financing Stack — ${scenario.region.name} (${scenario.hazard.name})`));
    svg.appendChild(el('desc', null, 'Stacked column chart comparing Retention Reserve, Contingent Credit, Parametric Insurance, and Unfunded Humanitarian Gap from 1-in-2 yr to 1-in-100 yr shocks.'));

    const { defs, patternId } = createHatchDefs(opts.idSuffix);
    svg.appendChild(defs);

    const maxNeed = Math.max(...scenario.tiers.map((t) => t.totalNeed));
    const scale = niceCeiling(maxNeed);
    const yScale = (val) => m.top + plotH - (val / scale.max) * plotH;

    // Horizontal Y-axis gridlines
    const gridGroup = el('g', { class: 'chart-grid' });
    const tickCount = Math.round(scale.max / scale.step);
    for (let i = 0; i <= tickCount; i++) {
      const val = i * scale.step;
      const y = yScale(val);
      gridGroup.appendChild(el('line', {
        x1: m.left,
        x2: W - m.right,
        y1: y.toFixed(1),
        y2: y.toFixed(1),
        stroke: i === 0 ? COLORS.axis : COLORS.grid,
        'stroke-width': i === 0 ? 1.2 : 1
      }));
      gridGroup.appendChild(el('text', {
        x: m.left - 8,
        y: (y + 4).toFixed(1),
        'text-anchor': 'end',
        fill: COLORS.inkSubtle,
        class: isMobile ? 'svg-axis-label svg-mobile-axis' : 'svg-axis-label'
      }, val === 0 ? '$0' : formatUSD(val, true)));
    }
    svg.appendChild(gridGroup);

    // Unified Y-axis unit caption (USD, illustrative)
    svg.appendChild(el('text', {
      x: m.left,
      y: m.top - 16,
      'text-anchor': 'start',
      fill: COLORS.inkMuted,
      class: isMobile ? 'svg-unit-label svg-mobile-unit' : 'svg-unit-label'
    }, 'Financing requirement (USD, illustrative)'));

    const n = scenario.tiers.length;
    const slotW = plotW / n;
    const barW = isMobile
      ? Math.min(42, slotW * 0.68)
      : Math.min(opts.compact ? 58 : 70, slotW * 0.60);
    const barsGroup = el('g', { class: 'chart-bars' });

    scenario.tiers.forEach((tier, idx) => {
      const cx = m.left + slotW * idx + slotW / 2;
      const x = cx - barW / 2;
      const g = el('g', {
        class: opts.interactive ? 'bar-column interactive-target' : 'bar-column',
        'data-tier-id': tier.id
      });

      if (opts.interactive) {
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'graphics-symbol');
        g.setAttribute(
          'aria-label',
          `${tier.label}: Total need ${formatUSD(tier.totalNeed, true)}. Pre-arranged ${formatUSD(tier.preArranged, true)} (${tier.coveragePct.toFixed(0)}%). Unfunded gap ${formatUSD(tier.gap, true)}. Press Enter to toggle breakdown.`
        );
      }

      // Full-slot hover halo (>= 47px touch/hit target on mobile)
      if (opts.interactive) {
        const haloW = isMobile ? slotW : slotW * 0.90;
        g.appendChild(el('rect', {
          x: (cx - haloW / 2).toFixed(1),
          y: m.top - 4,
          width: haloW.toFixed(1),
          height: plotH + 4,
          rx: 4,
          fill: COLORS.teal,
          'fill-opacity': 0,
          class: 'col-hover-halo'
        }));
      }

      let cursorVal = 0;
      const layers = [
        { key: 'retention', val: tier.retention, fill: COLORS.teal, stroke: COLORS.bg, strokeW: 1.2 },
        { key: 'contingent', val: tier.contingent, fill: COLORS.skySlate, stroke: COLORS.bg, strokeW: 1.2 },
        { key: 'parametric', val: tier.parametric, fill: COLORS.amberFill, stroke: COLORS.bg, strokeW: 1.2 },
        { key: 'gap', val: tier.gap, fill: `url(#${patternId})`, stroke: COLORS.vermilion, strokeW: 1.4 }
      ];

      layers.forEach((layer) => {
        if (layer.val <= 0) return;
        const yTop = yScale(cursorVal + layer.val);
        const yBot = yScale(cursorVal);
        const h = Math.max(1.4, yBot - yTop);
        g.appendChild(el('rect', {
          x: x.toFixed(1),
          y: yTop.toFixed(1),
          width: barW.toFixed(1),
          height: h.toFixed(1),
          fill: layer.fill,
          stroke: layer.stroke,
          'stroke-width': layer.strokeW,
          class: `stack-seg seg-${layer.key}`
        }));
        cursorVal += layer.val;
      });

      // Direct total label cleanly above column
      const topY = yScale(tier.totalNeed);
      g.appendChild(el('text', {
        x: cx.toFixed(1),
        y: (topY - 8).toFixed(1),
        'text-anchor': 'middle',
        fill: COLORS.ink,
        class: isMobile ? 'svg-bar-total svg-mobile-total' : 'svg-bar-total'
      }, formatUSD(tier.totalNeed, true)));

      // X-axis return period label
      g.appendChild(el('text', {
        x: cx.toFixed(1),
        y: (m.top + plotH + 20).toFixed(1),
        'text-anchor': 'middle',
        fill: COLORS.ink,
        class: isMobile ? 'svg-x-label svg-mobile-x' : 'svg-x-label'
      }, (opts.compact || isMobile) ? tier.shortLabel : tier.label));

      // Coverage sub-label row 2
      const covRounded = Math.round(tier.coveragePct);
      g.appendChild(el('text', {
        x: cx.toFixed(1),
        y: (m.top + plotH + 38).toFixed(1),
        'text-anchor': 'middle',
        fill: covRounded >= 60 ? COLORS.teal : (covRounded >= 35 ? COLORS.amberInk : COLORS.vermilion),
        class: isMobile ? 'svg-x-sublabel svg-mobile-sub' : 'svg-x-sublabel'
      }, isMobile ? `${covRounded}%` : `${covRounded}% funded`));

      if (opts.interactive) {
        const triggerHover = (evt) => {
          g.classList.add('is-active');
          if (opts.onHover) opts.onHover(tier, evt, g);
        };
        const triggerLeave = () => {
          g.classList.remove('is-active');
          if (opts.onLeave) opts.onLeave();
        };
        g.addEventListener('mouseenter', triggerHover);
        g.addEventListener('mousemove', triggerHover);
        g.addEventListener('mouseleave', triggerLeave);
        g.addEventListener('focus', triggerHover);
        g.addEventListener('blur', triggerLeave);
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (opts.onToggle) opts.onToggle(tier, e, g);
          }
        });
      }

      barsGroup.appendChild(g);
    });

    svg.appendChild(barsGroup);
    container.appendChild(svg);
  }

  /**
   * FIGURE 2: Disbursement Speed vs. Household Welfare Preservation Curve
   * - Paint order: hitG appended BEFORE liveG (liveG pointer-events="none") so dots never stamp pills.
   * - Dynamic collision-scored pill placement avoiding BOTH curves, milestone dots, and static labels
   *   across ALL 10%–75% scenarios on Desktop (760x346), Mobile (400x300), and A4 Print (320x210).
   */
  function renderSpeedWelfareChart(container, scenario, options) {
    const opts = Object.assign({
      compact: false,
      mobile: false,
      interactive: true,
      onHover: null,
      onLeave: null,
      onToggle: null
    }, options);

    clearNode(container);

    const isMobile = Boolean(opts.mobile && !opts.compact);
    const W = opts.compact ? 320 : (isMobile ? 400 : 760);
    const H = opts.compact ? 210 : (isMobile ? 300 : 346);
    const m = opts.compact
      ? { top: 24, right: 16, bottom: 38, left: 42 }
      : (isMobile
        ? { top: 34, right: 14, bottom: 50, left: 46 }
        : { top: 34, right: 28, bottom: 54, left: 58 });
    const plotW = W - m.left - m.right;
    const plotH = H - m.top - m.bottom;

    const xScale = (day) => m.left + (day / 180) * plotW;
    const yScale = (pct) => m.top + plotH - (pct / 100) * plotH;
    const xToDay = (x) => Math.max(0, Math.min(180, ((x - m.left) / plotW) * 180));

    const svg = el('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'atlas-svg chart-speed-welfare' + (isMobile ? ' is-mobile-svg' : ''),
      role: 'img',
      'aria-label': `Disbursement speed versus household welfare preservation curve. Blended portfolio median disbursement lead time is ${scenario.kpis.medianLeadDays} days preserving ${scenario.kpis.scenarioWelfarePct}% household welfare.`
    });
    svg.appendChild(el('title', null, 'Disbursement Speed vs. Household Welfare Preservation'));
    svg.appendChild(el('desc', null, 'Compares pre-arranged parametric triggers against discretionary post-shock appeals across 0 to 180 days.'));

    const sampleDays = [0, 7, 14, 25, 40, 60, 80, 100, 120, 140, 160, 180];
    const paramPts = sampleDays.map((d) => [xScale(d), yScale(scenario.curves.welfareParametricAt(d))]);
    const appealPts = sampleDays.map((d) => [xScale(d), yScale(scenario.curves.welfareDiscretionaryAt(d))]);

    // Shaded time-window bands
    const [pWin0, pWin1] = scenario.curves.parametricWindow;
    const bandGroup = el('g', { class: 'chart-bands' });
    bandGroup.appendChild(el('rect', {
      x: xScale(pWin0).toFixed(1),
      y: m.top,
      width: Math.max(8, xScale(pWin1) - xScale(pWin0)).toFixed(1),
      height: plotH,
      fill: COLORS.teal,
      'fill-opacity': 0.10
    }));
    bandGroup.appendChild(el('rect', {
      x: xScale(90).toFixed(1),
      y: m.top,
      width: (xScale(180) - xScale(90)).toFixed(1),
      height: plotH,
      fill: COLORS.vermilion,
      'fill-opacity': 0.055
    }));
    svg.appendChild(bandGroup);

    // Horizontal gridlines & uniform X-ticks
    const gridG = el('g', { class: 'chart-grid' });
    [0, 25, 50, 75, 100].forEach((pct) => {
      const y = yScale(pct);
      gridG.appendChild(el('line', {
        x1: m.left,
        x2: W - m.right,
        y1: y.toFixed(1),
        y2: y.toFixed(1),
        stroke: pct === 0 ? COLORS.axis : COLORS.grid,
        'stroke-width': pct === 0 ? 1.2 : 1
      }));
      gridG.appendChild(el('text', {
        x: m.left - 8,
        y: (y + 3.8).toFixed(1),
        'text-anchor': 'end',
        fill: COLORS.inkSubtle,
        class: isMobile ? 'svg-axis-label svg-mobile-axis' : 'svg-axis-label'
      }, `${pct}%`));
    });

    const xTicks = (opts.compact || isMobile) ? [0, 60, 120, 180] : [0, 14, 30, 60, 90, 120, 150, 180];
    xTicks.forEach((d) => {
      const x = xScale(d);
      gridG.appendChild(el('line', {
        x1: x.toFixed(1),
        x2: x.toFixed(1),
        y1: m.top + plotH,
        y2: m.top + plotH + 5,
        stroke: COLORS.axis,
        'stroke-width': 1
      }));
      gridG.appendChild(el('text', {
        x: x.toFixed(1),
        y: m.top + plotH + 19,
        'text-anchor': 'middle',
        fill: COLORS.inkMuted,
        class: isMobile ? 'svg-axis-label svg-mobile-axis' : 'svg-axis-label'
      }, d === 0 ? '0d' : `${d}d`));
    });
    svg.appendChild(gridG);

    if (!opts.compact) {
      svg.appendChild(el('text', {
        x: m.left,
        y: m.top - 12,
        'text-anchor': 'start',
        fill: COLORS.inkMuted,
        class: isMobile ? 'svg-unit-label svg-mobile-unit' : 'svg-unit-label'
      }, isMobile ? 'Retained welfare per $1 (%)' : 'Retained household welfare per $1 mobilized (%)'));

      svg.appendChild(el('text', {
        x: m.left + plotW / 2,
        y: H - 8,
        'text-anchor': 'middle',
        fill: COLORS.inkMuted,
        class: isMobile ? 'svg-unit-label svg-mobile-unit' : 'svg-unit-label'
      }, 'Days elapsed after shock onset'));
    }

    // Shaded Early-Action Dividend polygon
    const dividendPathData =
      'M ' + paramPts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ') +
      ' L ' + [...appealPts].reverse().map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ') +
      ' Z';
    svg.appendChild(el('path', {
      d: dividendPathData,
      fill: COLORS.teal,
      'fill-opacity': 0.085
    }));

    // Curves
    svg.appendChild(el('path', {
      d: smoothOpenPath(paramPts),
      fill: 'none',
      stroke: COLORS.teal,
      'stroke-width': opts.compact ? 2.2 : 2.8,
      'stroke-linecap': 'round'
    }));

    svg.appendChild(el('path', {
      d: smoothOpenPath(appealPts),
      fill: 'none',
      stroke: COLORS.vermilion,
      'stroke-width': opts.compact ? 2.0 : 2.5,
      'stroke-dasharray': '7 5',
      'stroke-linecap': 'round'
    }));

    // Track static label bounding boxes for collision-free pill placement
    const staticBoxes = [];
    const annotG = el('g', { class: 'chart-annotations' });

    if (!opts.compact && !isMobile) {
      // Desktop static annotations
      const pWinX = xScale(pWin1) + 7;
      const pWinY = m.top + 13;
      annotG.appendChild(el('text', {
        x: pWinX.toFixed(1),
        y: pWinY.toFixed(1),
        'text-anchor': 'start',
        fill: COLORS.teal,
        class: 'svg-annot-strong'
      }, `Parametric window (${pWin0}–${pWin1}d)`));
      staticBoxes.push({ x: pWinX - 4, y: m.top, w: 175, h: 22 });

      const appWinY = m.top + plotH - 9;
      annotG.appendChild(el('text', {
        x: xScale(178).toFixed(1),
        y: appWinY.toFixed(1),
        'text-anchor': 'end',
        fill: COLORS.vermilion,
        class: 'svg-annot-strong'
      }, 'Discretionary appeal window (90–180d)'));
      staticBoxes.push({ x: xScale(178) - 242, y: appWinY - 14, w: 246, h: 18 });

      const clearParamY = yScale(scenario.curves.welfareParametricAt(130)) - 11;
      const clearAppealY = yScale(scenario.curves.welfareDiscretionaryAt(130)) - 10;

      annotG.appendChild(el('text', {
        x: xScale(178).toFixed(1),
        y: clearParamY.toFixed(1),
        'text-anchor': 'end',
        fill: COLORS.teal,
        class: 'svg-curve-label'
      }, 'Pre-arranged trigger'));
      staticBoxes.push({ x: xScale(178) - 140, y: clearParamY - 14, w: 144, h: 18 });

      annotG.appendChild(el('text', {
        x: xScale(178).toFixed(1),
        y: clearAppealY.toFixed(1),
        'text-anchor': 'end',
        fill: COLORS.vermilion,
        class: 'svg-curve-label'
      }, 'Discretionary appeal'));
      staticBoxes.push({ x: xScale(178) - 142, y: clearAppealY - 14, w: 146, h: 18 });
    } else if (isMobile) {
      // Mobile clean curve labels
      const clearParamY = yScale(scenario.curves.welfareParametricAt(110)) - 10;
      const clearAppealY = yScale(scenario.curves.welfareDiscretionaryAt(130)) - 9;

      annotG.appendChild(el('text', {
        x: xScale(178).toFixed(1),
        y: clearParamY.toFixed(1),
        'text-anchor': 'end',
        fill: COLORS.teal,
        class: 'svg-curve-label svg-mobile-curve'
      }, 'Pre-arranged'));
      staticBoxes.push({ x: xScale(178) - 94, y: clearParamY - 14, w: 96, h: 18 });

      annotG.appendChild(el('text', {
        x: xScale(178).toFixed(1),
        y: clearAppealY.toFixed(1),
        'text-anchor': 'end',
        fill: COLORS.vermilion,
        class: 'svg-curve-label svg-mobile-curve'
      }, 'Appeal'));
      staticBoxes.push({ x: xScale(178) - 58, y: clearAppealY - 14, w: 60, h: 18 });
    } else {
      // Compact Page 2 print labels
      const pY = yScale(scenario.curves.welfareParametricAt(112)) - 9;
      const aY = yScale(scenario.curves.welfareDiscretionaryAt(135)) - 9;

      annotG.appendChild(el('text', {
        x: xScale(178).toFixed(1),
        y: pY.toFixed(1),
        'text-anchor': 'end',
        fill: COLORS.teal,
        class: 'svg-compact-label'
      }, 'Pre-arranged'));
      staticBoxes.push({ x: xScale(178) - 76, y: pY - 12, w: 78, h: 15 });

      annotG.appendChild(el('text', {
        x: xScale(178).toFixed(1),
        y: aY.toFixed(1),
        'text-anchor': 'end',
        fill: COLORS.vermilion,
        class: 'svg-compact-label'
      }, 'Appeal'));
      staticBoxes.push({ x: xScale(178) - 44, y: aY - 12, w: 46, h: 15 });
    }
    svg.appendChild(annotG);

    // Interactive milestone hit nodes (appended BEFORE liveG so dots NEVER paint over live pill!)
    const milestones = [10, 30, 60, 90, 120, 150];
    const dotCenters = [];
    if (opts.interactive) {
      const hitG = el('g', { class: 'curve-hit-nodes' });
      milestones.forEach((day) => {
        const pW = scenario.curves.welfareParametricAt(day);
        const aW = scenario.curves.welfareDiscretionaryAt(day);
        const dividend = Number((pW - aW).toFixed(1));
        const x = xScale(day);
        const yP = yScale(pW);
        const yA = yScale(aW);
        dotCenters.push({ x, y: yP }, { x, y: yA });

        const nodeG = el('g', {
          class: 'curve-milestone interactive-target',
          tabindex: '0',
          role: 'graphics-symbol',
          'aria-label': `Day ${day}: Pre-arranged welfare ${pW}%, discretionary appeal ${aW}%, early action dividend +${dividend} percentage points. Press Enter to toggle details.`
        });

        nodeG.appendChild(el('line', {
          x1: x.toFixed(1),
          x2: x.toFixed(1),
          y1: yP.toFixed(1),
          y2: yA.toFixed(1),
          stroke: COLORS.teal,
          'stroke-width': 1.5,
          'stroke-opacity': 0,
          class: 'milestone-guide'
        }));

        nodeG.appendChild(el('circle', {
          cx: x.toFixed(1),
          cy: yP.toFixed(1),
          r: isMobile ? 3.5 : 4,
          fill: COLORS.teal,
          stroke: COLORS.bg,
          'stroke-width': 1.5
        }));
        nodeG.appendChild(el('circle', {
          cx: x.toFixed(1),
          cy: yA.toFixed(1),
          r: isMobile ? 3.5 : 4,
          fill: COLORS.vermilion,
          stroke: COLORS.bg,
          'stroke-width': 1.5
        }));
        nodeG.appendChild(el('rect', {
          x: (x - (isMobile ? 18 : 16)).toFixed(1),
          y: m.top,
          width: isMobile ? 36 : 32,
          height: plotH,
          fill: 'transparent'
        }));

        const payload = { day, parametricWelfare: pW, appealWelfare: aW, dividend, cx: x, cy: (yP + yA) / 2 };
        const onEnter = (evt) => {
          nodeG.classList.add('is-active');
          if (opts.onHover) opts.onHover(payload, evt, nodeG);
        };
        const onOut = () => {
          nodeG.classList.remove('is-active');
          if (opts.onLeave) opts.onLeave();
        };
        nodeG.addEventListener('mouseenter', onEnter);
        nodeG.addEventListener('mousemove', onEnter);
        nodeG.addEventListener('mouseleave', onOut);
        nodeG.addEventListener('focus', onEnter);
        nodeG.addEventListener('blur', onOut);
        nodeG.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (opts.onToggle) opts.onToggle(payload, e, nodeG);
          }
        });

        hitG.appendChild(nodeG);
      });
      svg.appendChild(hitG);
    }

    // Dynamic Collision-Scored Live Scenario Marker (appended AFTER hitG, pointer-events="none")
    const leadDay = Math.max(7, Math.min(170, scenario.kpis.medianLeadDays));
    const liveX = xScale(leadDay);
    const liveY = yScale(scenario.kpis.scenarioWelfarePct);
    const liveG = el('g', { class: 'live-scenario-marker', 'pointer-events': 'none' });

    liveG.appendChild(el('line', {
      x1: liveX.toFixed(1),
      x2: liveX.toFixed(1),
      y1: liveY.toFixed(1),
      y2: (m.top + plotH).toFixed(1),
      stroke: COLORS.amberInk,
      'stroke-width': 1.5,
      'stroke-dasharray': '3 3'
    }));

    // Score candidate pill positions strictly against curves, dots, static labels, and frame bounds
    function scorePillBox(box) {
      let penalty = 0;
      // 1. Frame boundaries
      if (box.x < m.left + 4 || box.x + box.w > W - m.right - 4) penalty += 10000;
      if (box.y < m.top + 4 || box.y + box.h > m.top + plotH - 4) penalty += 10000;
      // 2. Static label intersections
      for (const sb of staticBoxes) {
        if (rectsOverlap(box, sb, 5)) penalty += 5000;
      }
      // 3. Curve intersections sampled across pill horizontal span
      const steps = 8;
      for (let i = 0; i <= steps; i++) {
        const sx = box.x + (box.w * i) / steps;
        const d = xToDay(sx);
        const py = yScale(scenario.curves.welfareParametricAt(d));
        const ay = yScale(scenario.curves.welfareDiscretionaryAt(d));
        if (py >= box.y - 5 && py <= box.y + box.h + 5) penalty += 1400;
        if (ay >= box.y - 5 && ay <= box.y + box.h + 5) penalty += 1400;
      }
      // 4. Milestone dot proximity
      for (const pt of dotCenters) {
        if (pt.x >= box.x - 7 && pt.x <= box.x + box.w + 7 && pt.y >= box.y - 7 && pt.y <= box.y + box.h + 7) {
          penalty += 900;
        }
      }
      // 5. Distance preference (stay cleanly close to live marker)
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      penalty += Math.hypot(cx - liveX, cy - liveY) * 0.45;
      return penalty;
    }

    function pickBestPill(pillW, pillH) {
      const candidates = [];
      const xOffsets = [16, -pillW - 16, 22, -pillW - 22, -pillW / 2];
      // Include open-pocket anchor heights in the middle between curves AND lower/upper clean zones
      const midAt = (xCenter) => {
        const d = xToDay(xCenter);
        return (yScale(scenario.curves.welfareParametricAt(d)) + yScale(scenario.curves.welfareDiscretionaryAt(d))) / 2;
      };
      for (const dx of xOffsets) {
        const px = Math.max(m.left + 6, Math.min(W - m.right - pillW - 6, liveX + dx));
        const midY = midAt(px + pillW / 2);
        const yOptions = [
          midY - pillH / 2,
          liveY - pillH / 2,
          liveY - pillH - 14,
          liveY + 14,
          m.top + plotH - pillH - 12,
          m.top + 8
        ];
        for (const rawY of yOptions) {
          const py = Math.max(m.top + 5, Math.min(m.top + plotH - pillH - 5, rawY));
          candidates.push({ x: px, y: py, w: pillW, h: pillH });
        }
      }
      // Also evaluate clean guaranteed pocket in mid-gap around day=75 and day=110
      for (const anchorDay of [55, 85, 115]) {
        const px = Math.max(m.left + 6, Math.min(W - m.right - pillW - 6, xScale(anchorDay) - pillW / 2));
        const py = Math.max(m.top + 6, Math.min(m.top + plotH - pillH - 6, midAt(px + pillW / 2) - pillH / 2));
        candidates.push({ x: px, y: py, w: pillW, h: pillH });
      }
      let best = candidates[0];
      let bestScore = Infinity;
      for (const c of candidates) {
        const sc = scorePillBox(c);
        if (sc < bestScore) {
          bestScore = sc;
          best = c;
        }
      }
      return best;
    }

    const pillW = opts.compact ? 84 : (isMobile ? 196 : 196);
    const pillH = opts.compact ? 22 : (isMobile ? 42 : 44);
    const pill = pickBestPill(pillW, pillH);

    // Subtle hairline leader from dot to nearest pill edge when pill is offset
    const anchorX = Math.max(pill.x, Math.min(pill.x + pill.w, liveX));
    const anchorY = Math.max(pill.y, Math.min(pill.y + pill.h, liveY));
    if (Math.hypot(anchorX - liveX, anchorY - liveY) > 7) {
      liveG.appendChild(el('line', {
        x1: liveX.toFixed(1),
        y1: liveY.toFixed(1),
        x2: anchorX.toFixed(1),
        y2: anchorY.toFixed(1),
        stroke: COLORS.amberInk,
        'stroke-width': 1.2,
        opacity: 0.85
      }));
    }

    // Live amber circle
    liveG.appendChild(el('circle', {
      cx: liveX.toFixed(1),
      cy: liveY.toFixed(1),
      r: opts.compact ? 4.8 : 6.5,
      fill: COLORS.amberInk,
      stroke: COLORS.bg,
      'stroke-width': 2.5
    }));

    // Render crisp white-backed amber-bordered pill
    liveG.appendChild(el('rect', {
      x: pill.x.toFixed(1),
      y: pill.y.toFixed(1),
      width: pill.w,
      height: pill.h,
      rx: 4,
      fill: COLORS.surface,
      stroke: COLORS.amberInk,
      'stroke-width': 1.35
    }));

    if (opts.compact) {
      liveG.appendChild(el('text', {
        x: (pill.x + pill.w / 2).toFixed(1),
        y: (pill.y + 14.5).toFixed(1),
        'text-anchor': 'middle',
        fill: COLORS.amberInk,
        class: 'svg-compact-label'
      }, `${leadDay}d · ${scenario.kpis.scenarioWelfarePct}%`));
    } else {
      liveG.appendChild(el('text', {
        x: (pill.x + 10).toFixed(1),
        y: (pill.y + 16).toFixed(1),
        fill: COLORS.amberInk,
        class: isMobile ? 'svg-callout-kicker svg-mobile-kicker' : 'svg-callout-kicker'
      }, `BLENDED PORTFOLIO · ${leadDay} DAYS`));
      liveG.appendChild(el('text', {
        x: (pill.x + 10).toFixed(1),
        y: (pill.y + 33).toFixed(1),
        fill: COLORS.ink,
        class: isMobile ? 'svg-callout-val svg-mobile-val' : 'svg-callout-val'
      }, `${scenario.kpis.scenarioWelfarePct}% welfare retained`));
    }

    // Desktop editorial "Early-action dividend" annotation cleanly placed inside shaded band away from pill
    if (!opts.compact && !isMobile) {
      const divW = 128;
      const divH = 16;
      const divCandidates = [132, 102, 54, 148].map((d) => {
        const cx = xScale(d);
        const cy = (yScale(scenario.curves.welfareParametricAt(d)) + yScale(scenario.curves.welfareDiscretionaryAt(d))) / 2;
        return { x: cx - divW / 2, y: cy - divH / 2, w: divW, h: divH, cx, cy };
      });
      const cleanDiv = divCandidates.find((c) => {
        if (rectsOverlap(c, pill, 10)) return false;
        if (staticBoxes.some((sb) => rectsOverlap(c, sb, 6))) return false;
        // Also ensure well inside both curves
        const dL = xToDay(c.x);
        const dR = xToDay(c.x + c.w);
        const topClear = Math.max(yScale(scenario.curves.welfareParametricAt(dL)), yScale(scenario.curves.welfareParametricAt(dR)));
        const botClear = Math.min(yScale(scenario.curves.welfareDiscretionaryAt(dL)), yScale(scenario.curves.welfareDiscretionaryAt(dR)));
        return (c.y > topClear + 8) && (c.y + c.h < botClear - 8);
      });
      if (cleanDiv) {
        liveG.appendChild(el('text', {
          x: cleanDiv.cx.toFixed(1),
          y: (cleanDiv.cy + 4).toFixed(1),
          'text-anchor': 'middle',
          fill: COLORS.teal,
          class: 'svg-dividend-label'
        }, 'Early-action dividend'));
      }
    }

    svg.appendChild(liveG);
    container.appendChild(svg);
  }

  /**
   * FIGURE 3: Tightened Natural Earth I Regional Cartography
   * - Seamless Eurasia polygon, crisp proportional bubble size key ($250M / $850M)
   * - Leader lines painted BENEATH hubs starting strictly outside outer halo edge
   * - Double concentric deep-teal selection ring matching legend 1:1
   * - Mobile mode (<= 640px): clean 1..9 numbered badges + active hub pill banner
   */
  function renderRegionalMap(container, scenario, options) {
    const opts = Object.assign({
      mobile: false,
      activeHubId: null,
      onSelectHub: null,
      onHoverHub: null,
      onLeaveHub: null
    }, options);

    clearNode(container);

    const { MAP_BOUNDS, WORLD_LANDMASSES, projectLonLat } = global.AtlasData;
    const W = MAP_BOUNDS.width;
    const H = MAP_BOUNDS.height;
    const isMobile = Boolean(opts.mobile);

    const svg = el('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'atlas-svg chart-regional-map' + (isMobile ? ' is-mobile-svg' : ''),
      role: 'img',
      'aria-label': `Editorial regional cartography displaying nine priority crisis-financing hubs for ${scenario.region.name} under ${scenario.hazard.name} scenario.`
    });
    svg.appendChild(el('title', null, `Regional Risk-Financing Coverage Map — ${scenario.region.name}`));
    svg.appendChild(el('desc', null, 'Natural Earth I projection showing smooth continental silhouettes and nine proportional split-ring regional hubs comparing pre-arranged funding against unfunded post-disaster gaps.'));

    const defs = el('defs');
    const clipId = 'rra-map-frame-clip';
    const clip = el('clipPath', { id: clipId });

    // Tightened Natural Earth I perimeter frame (lonMin -112 to lonMax 194)
    const framePts = [];
    for (let lon = MAP_BOUNDS.lonMin; lon <= MAP_BOUNDS.lonMax; lon += 10) framePts.push(projectLonLat(lon, MAP_BOUNDS.latMax));
    for (let lat = MAP_BOUNDS.latMax; lat >= MAP_BOUNDS.latMin; lat -= 6) framePts.push(projectLonLat(MAP_BOUNDS.lonMax, lat));
    for (let lon = MAP_BOUNDS.lonMax; lon >= MAP_BOUNDS.lonMin; lon -= 10) framePts.push(projectLonLat(lon, MAP_BOUNDS.latMin));
    for (let lat = MAP_BOUNDS.latMin; lat <= MAP_BOUNDS.latMax; lat += 6) framePts.push(projectLonLat(MAP_BOUNDS.lonMin, lat));
    const framePathD = 'M ' + framePts.map((p) => `${p[0]} ${p[1]}`).join(' L ') + ' Z';

    clip.appendChild(el('path', { d: framePathD }));
    defs.appendChild(clip);
    svg.appendChild(defs);

    // Ocean sphere belt
    svg.appendChild(el('path', {
      d: framePathD,
      fill: COLORS.ocean,
      stroke: '#CFCBC0',
      'stroke-width': 1.2
    }));

    const clippedLayer = el('g', { 'clip-path': `url(#${clipId})` });

    // Curved Natural Earth I graticules
    const gratG = el('g', { class: 'map-graticules', fill: 'none' });
    [40, 23.5, 0, -23.5, -40].forEach((lat) => {
      const pts = [];
      for (let lon = MAP_BOUNDS.lonMin; lon <= MAP_BOUNDS.lonMax; lon += 8) pts.push(projectLonLat(lon, lat));
      const d = 'M ' + pts.map((p) => `${p[0]} ${p[1]}`).join(' L ');
      const isEq = lat === 0;
      const isTropic = Math.abs(lat) === 23.5;
      gratG.appendChild(el('path', {
        d,
        stroke: isEq ? '#BDB8AA' : '#DCD8CD',
        'stroke-width': isEq ? 1.1 : 0.85,
        'stroke-dasharray': isTropic ? '4 4' : 'none'
      }));
    });

    [-90, -30, 30, 90, 150].forEach((lon) => {
      const pts = [];
      for (let lat = MAP_BOUNDS.latMin; lat <= MAP_BOUNDS.latMax; lat += 6) pts.push(projectLonLat(lon, lat));
      const d = 'M ' + pts.map((p) => `${p[0]} ${p[1]}`).join(' L ');
      gratG.appendChild(el('path', {
        d,
        stroke: '#DCD8CD',
        'stroke-width': 0.8
      }));
    });
    clippedLayer.appendChild(gratG);

    // Seamless continental silhouettes
    const landG = el('g', { class: 'map-landmasses' });
    const selectedRegion = scenario.region.id;
    WORLD_LANDMASSES.forEach((poly) => {
      const pts = poly.coords.map(([lon, lat]) => projectLonLat(lon, lat));
      const d = smoothClosedPath(pts);
      const isHighlighted = selectedRegion !== 'all' && poly.focusRegion === selectedRegion;
      if (poly.isSubRegionOverlay && !isHighlighted) return;
      landG.appendChild(el('path', {
        d,
        fill: isHighlighted ? COLORS.landFocusFill : COLORS.land,
        stroke: isHighlighted ? COLORS.landFocusStroke : COLORS.landStroke,
        'stroke-width': isHighlighted ? 1.15 : 0.85,
        'stroke-linejoin': 'round'
      }));
    });
    clippedLayer.appendChild(landG);

    // Left-edge graticule coordinate tags (desktop only to keep mobile ultra-clean)
    if (!isMobile) {
      const coordG = el('g', { class: 'map-coord-labels' });
      [
        { lat: 23.5, label: '23.5°N' },
        { lat: 0, label: '0° Eq.' },
        { lat: -23.5, label: '23.5°S' }
      ].forEach((item) => {
        const [lx, ly] = projectLonLat(MAP_BOUNDS.lonMin + 4, item.lat);
        coordG.appendChild(el('text', {
          x: (lx + 10).toFixed(1),
          y: (ly - 5).toFixed(1),
          fill: COLORS.inkSubtle,
          class: 'svg-map-coord'
        }, item.label));
      });
      clippedLayer.appendChild(coordG);

      // Subtle Proportional Bubble Size Key in open bottom-left Pacific ocean
      const keyG = el('g', { class: 'map-size-key' });
      const keyCx = 104;
      const keyBaseY = 382;
      const rSmall = Math.max(10.5, Math.min(18.5, 5.2 + Math.sqrt(250) * 0.43));
      const rLarge = Math.max(10.5, Math.min(18.5, 5.2 + Math.sqrt(850) * 0.43));

      keyG.appendChild(el('circle', {
        cx: keyCx,
        cy: (keyBaseY - rLarge).toFixed(1),
        r: rLarge.toFixed(1),
        fill: COLORS.bg,
        'fill-opacity': 0.55,
        stroke: COLORS.axis,
        'stroke-width': 1.1,
        'stroke-dasharray': '2.5 2'
      }));
      keyG.appendChild(el('circle', {
        cx: keyCx,
        cy: (keyBaseY - rSmall).toFixed(1),
        r: rSmall.toFixed(1),
        fill: 'none',
        stroke: COLORS.axis,
        'stroke-width': 1.05
      }));
      keyG.appendChild(el('line', {
        x1: keyCx,
        y1: (keyBaseY - rLarge * 2).toFixed(1),
        x2: keyCx + 30,
        y2: (keyBaseY - rLarge * 2).toFixed(1),
        stroke: COLORS.axis,
        'stroke-width': 0.85
      }));
      keyG.appendChild(el('line', {
        x1: (keyCx + rSmall).toFixed(1),
        y1: (keyBaseY - rSmall).toFixed(1),
        x2: keyCx + 30,
        y2: (keyBaseY - rSmall).toFixed(1),
        stroke: COLORS.axis,
        'stroke-width': 0.85
      }));
      keyG.appendChild(el('text', {
        x: keyCx + 34,
        y: (keyBaseY - rLarge * 2 + 3.5).toFixed(1),
        fill: COLORS.inkSubtle,
        class: 'svg-map-coord'
      }, '$850M'));
      keyG.appendChild(el('text', {
        x: keyCx + 34,
        y: (keyBaseY - rSmall + 3.5).toFixed(1),
        fill: COLORS.inkSubtle,
        class: 'svg-map-coord'
      }, '$250M'));
      keyG.appendChild(el('text', {
        x: keyCx - 16,
        y: (keyBaseY + 16).toFixed(1),
        fill: COLORS.inkMuted,
        class: 'svg-map-coord'
      }, '1-in-100 yr need'));
      clippedLayer.appendChild(keyG);
    }

    svg.appendChild(clippedLayer);

    // Separate layers: leadersG (BENEATH hubs) -> hubsG (discs & split rings) -> labelsG (crisp text on top)
    const leadersG = el('g', { class: 'map-leaders', 'pointer-events': 'none' });
    const hubsG = el('g', { class: 'map-hubs' });
    const labelsG = el('g', { class: 'map-labels', 'pointer-events': 'none' });

    const orderedHubs = [...scenario.hubs].sort((a, b) => Number(a.isFocused) - Number(b.isFocused));
    let activeHubObj = null;

    orderedHubs.forEach((hub) => {
      const [cx, cy] = projectLonLat(hub.lon, hub.lat);
      const r = Math.max(10.5, Math.min(18.5, 5.2 + Math.sqrt(hub.stressNeedM) * 0.43));
      const strokeW = 4.2;
      const ringR = r - strokeW / 2;
      const covFrac = Math.max(0.05, Math.min(0.95, hub.coveragePct / 100));
      const isSelected = opts.activeHubId === hub.id;
      if (isSelected) activeHubObj = hub;

      const outerHaloR = isSelected ? (r + 6.5) : (r + 3.0);

      const g = el('g', {
        class: [
          'map-hub',
          hub.isFocused ? 'is-focused' : 'is-dimmed',
          isSelected ? 'is-selected' : ''
        ].filter(Boolean).join(' '),
        tabindex: '0',
        role: 'button',
        'data-hub-id': hub.id,
        'aria-label': `#${hub.num} ${hub.name} (${hub.regionName}): ${hub.coveragePct}% pre-arranged (${formatUSD(hub.preArrangedM)}), unfunded gap ${formatUSD(hub.gapM)}, median lead time ${hub.leadDays} days.`
      });

      // Double concentric deep-teal selection ring (matches legend 1:1)
      if (isSelected) {
        g.appendChild(el('circle', {
          cx: cx.toFixed(1),
          cy: cy.toFixed(1),
          r: (r + 6.5).toFixed(1),
          fill: COLORS.teal,
          'fill-opacity': 0.14
        }));
        g.appendChild(el('circle', {
          cx: cx.toFixed(1),
          cy: cy.toFixed(1),
          r: (r + 3.4).toFixed(1),
          fill: 'none',
          stroke: COLORS.teal,
          'stroke-width': 2.2
        }));
      }

      // White inner halo disc
      g.appendChild(el('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: (r + 2.4).toFixed(1),
        fill: COLORS.bg,
        'fill-opacity': hub.isFocused ? 0.96 : 0.72
      }));

      // Inner parchment fill
      g.appendChild(el('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: (r - 1).toFixed(1),
        fill: COLORS.surface
      }));

      // Vermilion gap arc
      g.appendChild(el('path', {
        d: ringArcPath(cx, cy, ringR, covFrac, 1),
        fill: 'none',
        stroke: COLORS.vermilion,
        'stroke-width': strokeW,
        'stroke-linecap': 'butt',
        opacity: hub.isFocused ? 0.92 : 0.34
      }));

      // Deep ocean teal pre-arranged arc
      g.appendChild(el('path', {
        d: ringArcPath(cx, cy, ringR, 0, covFrac),
        fill: 'none',
        stroke: COLORS.teal,
        'stroke-width': strokeW,
        'stroke-linecap': 'butt',
        opacity: hub.isFocused ? 1 : 0.34
      }));

      // Center anchor dot
      g.appendChild(el('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: 2.8,
        fill: hub.isFocused ? COLORS.ink : COLORS.axis
      }));

      // Leader lines (strictly starting OUTSIDE outer halo edge, beneath hubs) + Dynamic Radial Labels
      if (hub.isFocused) {
        const dx = hub.labelDx;
        const dy = hub.labelDy;
        const rawDist = Math.hypot(dx, dy) || 1;
        const ux = dx / rawDist;
        const uy = dy / rawDist;

        // Guarantee >= outerHaloR + 8.5px radial clearance across ALL 12 scenarios
        const minClearDist = isMobile ? (outerHaloR + 13) : (outerHaloR + 9.5);
        const effDist = Math.max(rawDist, minClearDist);
        const lx = cx + ux * effDist;
        const ly = cy + uy * effDist;

        const startX = cx + ux * (outerHaloR + 2);
        const startY = cy + uy * (outerHaloR + 2);
        const endX = cx + ux * (effDist - 3.5);
        const endY = cy + uy * (effDist - 3.5);

        if (effDist - outerHaloR > 5) {
          leadersG.appendChild(el('line', {
            x1: startX.toFixed(1),
            y1: startY.toFixed(1),
            x2: endX.toFixed(1),
            y2: endY.toFixed(1),
            stroke: isSelected ? COLORS.teal : COLORS.inkSubtle,
            'stroke-width': isSelected ? 1.2 : 0.9,
            opacity: isSelected ? 0.9 : 0.72
          }));
        }

        if (isMobile) {
          // Crisp high-contrast numbered badge (1..9) on mobile map
          labelsG.appendChild(el('text', {
            x: lx.toFixed(1),
            y: (ly + 5).toFixed(1),
            'text-anchor': 'middle',
            fill: isSelected ? COLORS.teal : COLORS.ink,
            class: 'svg-map-num-badge'
          }, String(hub.num)));
        } else {
          const textBaselineDy = hub.labelAnchor === 'middle' ? 0 : 4;
          labelsG.appendChild(el('text', {
            x: lx.toFixed(1),
            y: (ly + textBaselineDy).toFixed(1),
            'text-anchor': hub.labelAnchor,
            fill: isSelected ? COLORS.teal : COLORS.ink,
            class: 'svg-map-hub-label'
          }, hub.shortLabel));
        }
      }

      const handleHover = (evt) => {
        if (opts.onHoverHub) opts.onHoverHub(hub, evt, g);
      };
      const handleLeave = () => {
        if (opts.onLeaveHub) opts.onLeaveHub();
      };
      const handleSelect = () => {
        if (opts.onSelectHub) opts.onSelectHub(hub);
      };

      g.addEventListener('mouseenter', handleHover);
      g.addEventListener('mousemove', handleHover);
      g.addEventListener('mouseleave', handleLeave);
      g.addEventListener('focus', handleHover);
      g.addEventListener('blur', handleLeave);
      g.addEventListener('click', handleSelect);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSelect();
        }
      });

      hubsG.appendChild(g);
    });

    svg.appendChild(leadersG);
    svg.appendChild(hubsG);
    svg.appendChild(labelsG);

    // Mobile active hub pill banner at top-left of map frame
    if (isMobile && activeHubObj) {
      const bannerG = el('g', { class: 'map-mobile-banner', 'pointer-events': 'none' });
      const bannerText = `#${activeHubObj.num} ${activeHubObj.shortLabel} · ${activeHubObj.coveragePct.toFixed(0)}% funded`;
      const bW = Math.min(460, Math.max(250, bannerText.length * 10.6 + 26));
      bannerG.appendChild(el('rect', {
        x: 24,
        y: 12,
        width: bW,
        height: 36,
        rx: 5,
        fill: COLORS.surface,
        stroke: COLORS.teal,
        'stroke-width': 1.8
      }));
      bannerG.appendChild(el('rect', {
        x: 24,
        y: 12,
        width: 6,
        height: 36,
        rx: 2,
        fill: COLORS.teal
      }));
      bannerG.appendChild(el('text', {
        x: 40,
        y: 35,
        fill: COLORS.ink,
        class: 'svg-map-banner-text'
      }, bannerText));
      svg.appendChild(bannerG);
    }

    container.appendChild(svg);
  }

  /**
   * TAB 3: Miniature Editorial SVG Glyphs for Chart Selection Matrix
   */
  function createMatrixGlyph(type) {
    const svg = el('svg', {
      viewBox: '0 0 64 40',
      width: 64,
      height: 40,
      class: 'matrix-glyph-svg',
      'aria-hidden': 'true'
    });
    svg.appendChild(el('line', { x1: 4, y1: 36, x2: 60, y2: 36, stroke: COLORS.axis, 'stroke-width': 1 }));

    if (type === 'stack') {
      const cols = [
        [10, 10, 5, 3, 2],
        [24, 12, 7, 5, 4],
        [38, 12, 8, 6, 8],
        [52, 12, 8, 6, 12]
      ];
      cols.forEach(([x, r, c, p, g]) => {
        let y = 36;
        [[r, COLORS.teal], [c, COLORS.skySlate], [p, COLORS.amberFill], [g, COLORS.vermilion]].forEach(([h, fill]) => {
          y -= h * 0.72;
          svg.appendChild(el('rect', { x: x - 4, y: y.toFixed(1), width: 8, height: (h * 0.72).toFixed(1), fill }));
        });
      });
    } else if (type === 'curve') {
      svg.appendChild(el('path', { d: 'M 6 10 C 22 11, 38 14, 58 18', fill: 'none', stroke: COLORS.teal, 'stroke-width': 2.2 }));
      svg.appendChild(el('path', { d: 'M 6 14 C 18 24, 34 30, 58 32', fill: 'none', stroke: COLORS.vermilion, 'stroke-width': 1.9, 'stroke-dasharray': '4 3' }));
      svg.appendChild(el('circle', { cx: 26, cy: 19, r: 3, fill: COLORS.amberInk }));
    } else if (type === 'map') {
      svg.appendChild(el('path', { d: 'M 8 18 Q 22 8 36 16 T 56 22', fill: 'none', stroke: '#C4BFB0', 'stroke-width': 4, 'stroke-linecap': 'round' }));
      [[18, 17, 6.5], [37, 21, 5], [50, 15, 5.5]].forEach(([cx, cy, r]) => {
        svg.appendChild(el('circle', { cx, cy, r: r + 1.2, fill: COLORS.bg }));
        svg.appendChild(el('circle', { cx, cy, r, fill: 'none', stroke: COLORS.vermilion, 'stroke-width': 2.5 }));
        svg.appendChild(el('path', { d: ringArcPath(cx, cy, r, 0, 0.58), fill: 'none', stroke: COLORS.teal, 'stroke-width': 2.5 }));
      });
    } else if (type === 'slope') {
      svg.appendChild(el('line', { x1: 14, y1: 8, x2: 14, y2: 36, stroke: COLORS.grid, 'stroke-width': 1 }));
      svg.appendChild(el('line', { x1: 50, y1: 8, x2: 50, y2: 36, stroke: COLORS.grid, 'stroke-width': 1 }));
      svg.appendChild(el('line', { x1: 14, y1: 28, x2: 50, y2: 11, stroke: COLORS.teal, 'stroke-width': 2.2 }));
      svg.appendChild(el('line', { x1: 14, y1: 15, x2: 50, y2: 24, stroke: COLORS.vermilion, 'stroke-width': 1.8, 'stroke-dasharray': '3 2' }));
      svg.appendChild(el('circle', { cx: 14, cy: 28, r: 2.5, fill: COLORS.teal }));
      svg.appendChild(el('circle', { cx: 50, cy: 11, r: 2.5, fill: COLORS.teal }));
    } else if (type === 'multiples') {
      [[6, 12], [25, 18], [44, 9]].forEach(([x, h]) => {
        svg.appendChild(el('rect', { x, y: 10, width: 14, height: 24, fill: COLORS.ocean, stroke: COLORS.grid, 'stroke-width': 0.8 }));
        svg.appendChild(el('path', { d: `M ${x + 2} ${32 - h * 0.4} L ${x + 7} ${32 - h * 0.85} L ${x + 12} ${32 - h * 0.6}`, fill: 'none', stroke: COLORS.teal, 'stroke-width': 1.8 }));
      });
    } else {
      [[14, 16, 48], [22, 22, 42], [30, 12, 54]].forEach(([y, x1, x2]) => {
        svg.appendChild(el('line', { x1, y1: y, x2, y2: y, stroke: COLORS.axis, 'stroke-width': 1.5 }));
        svg.appendChild(el('circle', { cx: x1, cy: y, r: 2.8, fill: COLORS.surface, stroke: COLORS.vermilion, 'stroke-width': 1.6 }));
        svg.appendChild(el('circle', { cx: x2, cy: y, r: 2.8, fill: COLORS.teal }));
      });
    }
    return svg;
  }

  /**
   * TAB 3: Live Colorblindness / Monochrome Print Simulation Specimen Chart
   * Desktop: Side-by-side (540x182) with Active scenario pin drop-line & label.
   * Mobile (<= 640px): Clean vertical stack (340x310) for crisp legibility at 390px.
   */
  function renderSpecimenPreview(container, options) {
    const opts = Object.assign({ mobile: false }, options);
    clearNode(container);

    const isMobile = Boolean(opts.mobile);
    const W = isMobile ? 340 : 540;
    const H = isMobile ? 310 : 182;

    const svg = el('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'atlas-svg specimen-preview-svg' + (isMobile ? ' is-mobile-svg' : ''),
      role: 'img',
      'aria-label': 'Live four-series palette, pattern, and line-style redundancy verification chart.'
    });
    const { defs, patternId } = createHatchDefs('cvd');
    svg.appendChild(defs);

    const sampleBars = [
      { label: 'Tier A', vals: [34, 24, 18, 14] },
      { label: 'Tier B', vals: [38, 28, 22, 26] },
      { label: 'Tier C', vals: [40, 30, 26, 42] }
    ];
    const fills = [
      { fill: COLORS.teal, stroke: COLORS.bg, sw: 1.2 },
      { fill: COLORS.skySlate, stroke: COLORS.bg, sw: 1.2 },
      { fill: COLORS.amberFill, stroke: COLORS.bg, sw: 1.2 },
      { fill: `url(#${patternId})`, stroke: COLORS.vermilion, sw: 1.4 }
    ];

    if (isMobile) {
      // Top Panel: 3 Stacked Specimen Bars
      svg.appendChild(el('line', { x1: 24, x2: 316, y1: 126, y2: 126, stroke: COLORS.axis, 'stroke-width': 1.1 }));
      sampleBars.forEach((b, i) => {
        const cx = 78 + i * 92;
        let y = 126;
        b.vals.forEach((v, j) => {
          const h = v * 0.78;
          y -= h;
          svg.appendChild(el('rect', {
            x: cx - 24,
            y: y.toFixed(1),
            width: 48,
            height: h.toFixed(1),
            fill: fills[j].fill,
            stroke: fills[j].stroke,
            'stroke-width': fills[j].sw
          }));
        });
        svg.appendChild(el('text', {
          x: cx,
          y: 146,
          'text-anchor': 'middle',
          fill: COLORS.inkMuted,
          class: 'svg-axis-label svg-mobile-axis'
        }, b.label));
      });

      // Bottom Panel: Dual-Curve + Active Scenario Pin
      svg.appendChild(el('line', { x1: 24, x2: 316, y1: 274, y2: 274, stroke: COLORS.axis, 'stroke-width': 1.1 }));
      svg.appendChild(el('path', {
        d: 'M 32 190 C 106 194, 198 202, 308 214',
        fill: 'none',
        stroke: COLORS.teal,
        'stroke-width': 2.8
      }));
      svg.appendChild(el('path', {
        d: 'M 32 206 C 96 240, 188 250, 308 254',
        fill: 'none',
        stroke: COLORS.vermilion,
        'stroke-width': 2.4,
        'stroke-dasharray': '7 5'
      }));
      svg.appendChild(el('line', {
        x1: 130, y1: 222, x2: 130, y2: 274,
        stroke: COLORS.amberInk, 'stroke-width': 1.4, 'stroke-dasharray': '3 3'
      }));
      svg.appendChild(el('circle', { cx: 130, cy: 222, r: 5.5, fill: COLORS.amberInk, stroke: COLORS.bg, 'stroke-width': 2 }));
      svg.appendChild(el('text', { x: 140, y: 226, 'text-anchor': 'start', fill: COLORS.amberInk, class: 'svg-compact-label svg-mobile-pin' }, 'Active scenario pin'));
      svg.appendChild(el('text', { x: 308, y: 180, 'text-anchor': 'end', fill: COLORS.teal, class: 'svg-compact-label svg-mobile-pin' }, 'Solid · Pre-arranged'));
      svg.appendChild(el('text', { x: 308, y: 269, 'text-anchor': 'end', fill: COLORS.vermilion, class: 'svg-compact-label svg-mobile-pin' }, 'Dashed · Discretionary'));
      svg.appendChild(el('text', { x: 170, y: 296, 'text-anchor': 'middle', fill: COLORS.inkMuted, class: 'svg-axis-label svg-mobile-axis' }, 'Line style + hue redundancy'));
    } else {
      // Desktop Side-by-Side
      svg.appendChild(el('line', { x1: 26, x2: 266, y1: 144, y2: 144, stroke: COLORS.axis, 'stroke-width': 1.1 }));
      sampleBars.forEach((b, i) => {
        const cx = 66 + i * 78;
        let y = 144;
        b.vals.forEach((v, j) => {
          const h = v * 0.82;
          y -= h;
          svg.appendChild(el('rect', {
            x: cx - 22,
            y: y.toFixed(1),
            width: 44,
            height: h.toFixed(1),
            fill: fills[j].fill,
            stroke: fills[j].stroke,
            'stroke-width': fills[j].sw
          }));
        });
        svg.appendChild(el('text', {
          x: cx,
          y: 162,
          'text-anchor': 'middle',
          fill: COLORS.inkMuted,
          class: 'svg-axis-label'
        }, b.label));
      });

      svg.appendChild(el('line', { x1: 300, x2: 520, y1: 144, y2: 144, stroke: COLORS.axis, 'stroke-width': 1.1 }));
      svg.appendChild(el('path', {
        d: 'M 308 42 C 366 46, 436 54, 514 66',
        fill: 'none',
        stroke: COLORS.teal,
        'stroke-width': 2.8
      }));
      svg.appendChild(el('path', {
        d: 'M 308 58 C 354 96, 428 110, 514 115',
        fill: 'none',
        stroke: COLORS.vermilion,
        'stroke-width': 2.4,
        'stroke-dasharray': '7 5'
      }));
      // Active scenario pin drop-line + crisp micro-label
      svg.appendChild(el('line', {
        x1: 374, y1: 79, x2: 374, y2: 144,
        stroke: COLORS.amberInk, 'stroke-width': 1.4, 'stroke-dasharray': '3 3'
      }));
      svg.appendChild(el('circle', { cx: 374, cy: 79, r: 5.5, fill: COLORS.amberInk, stroke: COLORS.bg, 'stroke-width': 2 }));
      svg.appendChild(el('text', { x: 384, y: 82.5, 'text-anchor': 'start', fill: COLORS.amberInk, class: 'svg-compact-label' }, 'Active scenario pin'));
      svg.appendChild(el('text', { x: 514, y: 28, 'text-anchor': 'end', fill: COLORS.teal, class: 'svg-compact-label' }, 'Solid · Pre-arranged'));
      svg.appendChild(el('text', { x: 514, y: 134, 'text-anchor': 'end', fill: COLORS.vermilion, class: 'svg-compact-label' }, 'Dashed · Discretionary'));
      svg.appendChild(el('text', { x: 410, y: 162, 'text-anchor': 'middle', fill: COLORS.inkMuted, class: 'svg-axis-label' }, 'Line style + hue redundancy'));
    }

    container.appendChild(svg);
  }

  global.AtlasCharts = {
    COLORS,
    formatUSD,
    renderRiskLayeringChart,
    renderSpeedWelfareChart,
    renderRegionalMap,
    createMatrixGlyph,
    renderSpecimenPreview
  };
})(window);
