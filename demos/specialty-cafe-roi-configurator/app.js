/* RoastCraft Studio — Commercial Espresso 3D Configurator & Cafe Wholesale Margin Calculator
 * Self-contained ESM app (Three.js PBR via jsDelivr/unpkg/local fallback + graceful Canvas 2D studio renderer)
 * Built by NhanNT Studio
 */

const OPERATING_DAYS_PER_MONTH = 30;
const MILK_PACKAGING_RATE = 0.14;
const CAFE_OPS_OVERHEAD_RATE = 0.58;

const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', rate: 1.0, prefix: '$', short: '$' },
  GBP: { code: 'GBP', symbol: '£', rate: 0.79, prefix: '£', short: '£' },
  AED: { code: 'AED', symbol: 'د.إ', rate: 3.67, prefix: 'AED ', short: 'AED ' },
};

const TIER_SPECS = {
  1: {
    groups: 1,
    modelCode: 'RC-100',
    name: '1-Group Compact',
    shortName: '1-Group Compact',
    priceUsd: 4200,
    recommendedMaxCups: 120,
    widthCm: 44,
    boilerLabel: '3.5 L Dual PID',
    wandsLabel: '1 Steam + 1 Water',
    powerLabel: '2.6 kW · 220V',
    chassisWidth: 1.92,
    groupX: [0],
    topCupCount: 2,
    camScale: 0.86,
  },
  2: {
    groups: 2,
    modelCode: 'RC-200',
    name: '2-Group Cafe Standard',
    shortName: '2-Group Standard',
    priceUsd: 7800,
    recommendedMaxCups: 320,
    widthCm: 72,
    boilerLabel: '11.5 L Dual PID',
    wandsLabel: '2 Steam + 1 Water',
    powerLabel: '4.8 kW · 220V',
    chassisWidth: 3.06,
    groupX: [-0.68, 0.68],
    topCupCount: 4,
    camScale: 1.0,
  },
  3: {
    groups: 3,
    modelCode: 'RC-300',
    name: '3-Group High-Volume',
    shortName: '3-Group High-Vol',
    priceUsd: 11900,
    recommendedMaxCups: 600,
    widthCm: 96,
    boilerLabel: '17.5 L Dual PID',
    wandsLabel: '2 Steam + 1 Water',
    powerLabel: '6.8 kW · 380V',
    chassisWidth: 4.18,
    groupX: [-1.24, 0, 1.24],
    topCupCount: 6,
    camScale: 1.18,
  },
};

const FINISH_SPECS = {
  stainless: {
    id: 'stainless',
    skuSuffix: 'STL',
    name: 'Mirror Stainless Steel',
    detail: 'Mirror Stainless Steel · 304 Polished',
    hex: 0xeaf0f7,
    cssLight: '#f3f7fc',
    cssMid: '#c4cdd9',
    cssDark: '#6f7987',
    metalness: 0.96,
    roughness: 0.08,
    clearcoat: 0.6,
    clearcoatRoughness: 0.05,
  },
  copper: {
    id: 'copper',
    skuSuffix: 'COP',
    name: 'Brushed Copper',
    detail: 'Brushed Copper · Satin Metallic',
    hex: 0xd98759,
    cssLight: '#f4be96',
    cssMid: '#d98759',
    cssDark: '#733e22',
    metalness: 0.9,
    roughness: 0.21,
    clearcoat: 0.34,
    clearcoatRoughness: 0.16,
  },
  obsidian: {
    id: 'obsidian',
    skuSuffix: 'OBS',
    name: 'Matte Obsidian Black',
    detail: 'Matte Obsidian Black · Powder Coat',
    hex: 0x22262d,
    cssLight: '#3c424c',
    cssMid: '#20242a',
    cssDark: '#0f1115',
    metalness: 0.3,
    roughness: 0.56,
    clearcoat: 0.12,
    clearcoatRoughness: 0.48,
  },
  sage: {
    id: 'sage',
    skuSuffix: 'SGE',
    name: 'Alpine Sage Green',
    detail: 'Alpine Sage Green · Satin Enamel',
    hex: 0x62846f,
    cssLight: '#89a895',
    cssMid: '#5c7b68',
    cssDark: '#31463a',
    metalness: 0.18,
    roughness: 0.34,
    clearcoat: 0.6,
    clearcoatRoughness: 0.12,
  },
};

const DEFAULTS = {
  groups: 2,
  finish: 'copper',
  currency: 'USD',
  dailyCups: 120,
  drinkPriceUsd: 4.85,
  beanCostUsd: 28,
  gramsPerShot: 19.0,
  autoRotate: true,
  extracting: false,
  cameraPreset: 'hero',
};

const state = { ...DEFAULTS };

let activeRenderer = null;
let toastTimer = null;

/* ============================================================================
 * FORMATTING & QUANTITATIVE ROI ENGINE
 * ========================================================================== */

function formatMoney(usdAmount, decimals = 0) {
  const cur = CURRENCIES[state.currency];
  const converted = usdAmount * cur.rate;
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(converted * factor) / factor;
  const normalized = Object.is(rounded, -0) || Math.abs(rounded) < 1e-9 ? 0 : rounded;
  const sign = normalized < 0 ? '-' : '';
  const absVal = Math.abs(normalized);
  const formatted = absVal.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${sign}${cur.prefix}${formatted}`;
}

function formatCompactDisplay(displayAmount) {
  const cur = CURRENCIES[state.currency];
  const normalized = Math.abs(displayAmount) < 1e-6 ? 0 : displayAmount;
  const sign = normalized < 0 ? '-' : '';
  const absVal = Math.abs(normalized);
  if (absVal >= 1_000_000) {
    const m = absVal / 1_000_000;
    const digits = m >= 100 || Math.abs(m - Math.round(m)) < 0.05 ? 0 : 1;
    return `${sign}${cur.short}${m.toFixed(digits)}M`;
  }
  if (absVal >= 1000) {
    const k = absVal / 1000;
    if (k >= 999.95) {
      return `${sign}${cur.short}1M`;
    }
    const digits = k >= 100 || Math.abs(k - Math.round(k)) < 0.05 ? 0 : 1;
    return `${sign}${cur.short}${k.toFixed(digits)}k`;
  }
  return `${sign}${cur.short}${Math.round(absVal)}`;
}

function computeNiceTicks(minDisp, maxDisp, targetIntervals = 4) {
  const rawSpan = Math.max(maxDisp - minDisp, 100);
  const roughStep = rawSpan / targetIntervals;
  const pow10 = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const fraction = roughStep / pow10;
  let niceFraction = 1;
  if (fraction <= 1) niceFraction = 1;
  else if (fraction <= 2) niceFraction = 2;
  else if (fraction <= 2.5) niceFraction = 2.5;
  else if (fraction <= 5) niceFraction = 5;
  else niceFraction = 10;

  const step = niceFraction * pow10;
  const niceMin = Math.floor(minDisp / step) * step;
  const niceMax = Math.ceil(maxDisp / step) * step;
  const ticks = [];
  for (let v = niceMin; v <= niceMax + step * 0.001; v += step) {
    ticks.push(Math.abs(v) < step * 1e-6 ? 0 : v);
  }
  return { niceMin, niceMax, ticks };
}

function computeROI() {
  const tier = TIER_SPECS[state.groups];
  const monthlyCups = state.dailyCups * OPERATING_DAYS_PER_MONTH;
  const monthlyBeanKg = (monthlyCups * state.gramsPerShot) / 1000;
  const monthlyRevenueUsd = monthlyCups * state.drinkPriceUsd;
  const dailyRevenueUsd = state.dailyCups * state.drinkPriceUsd;

  const beanCostPerCupUsd = (state.gramsPerShot / 1000) * state.beanCostUsd;
  const milkPackPerCupUsd = state.drinkPriceUsd * MILK_PACKAGING_RATE;
  const grossMarginPerCupUsd = state.drinkPriceUsd - beanCostPerCupUsd - milkPackPerCupUsd;
  const monthlyGrossMarginUsd = grossMarginPerCupUsd * monthlyCups;
  const grossMarginPct = monthlyRevenueUsd > 0 ? (monthlyGrossMarginUsd / monthlyRevenueUsd) * 100 : 0;

  const opsPerCupUsd = state.drinkPriceUsd * CAFE_OPS_OVERHEAD_RATE;
  const netProfitPerCupUsd = grossMarginPerCupUsd - opsPerCupUsd;
  const monthlyNetProfitUsd = netProfitPerCupUsd * monthlyCups;
  const annualNetProfitUsd = monthlyNetProfitUsd * 12;

  const equipmentCostUsd = tier.priceUsd;
  const paybackMonths = monthlyNetProfitUsd > 0 ? equipmentCostUsd / monthlyNetProfitUsd : Infinity;
  const paybackDays = Number.isFinite(paybackMonths) ? Math.round(paybackMonths * OPERATING_DAYS_PER_MONTH) : Infinity;
  const year1NetAfterCapexUsd = annualNetProfitUsd - equipmentCostUsd;
  const roiMultiple = equipmentCostUsd > 0 ? annualNetProfitUsd / equipmentCostUsd : 0;
  const utilizationPct = Math.round((state.dailyCups / tier.recommendedMaxCups) * 100);

  const series = [];
  for (let month = 0; month <= 12; month += 1) {
    series.push({
      month,
      cumulativeUsd: month * monthlyNetProfitUsd - equipmentCostUsd,
    });
  }

  return {
    tier,
    monthlyCups,
    monthlyBeanKg,
    monthlyRevenueUsd,
    dailyRevenueUsd,
    beanCostPerCupUsd,
    milkPackPerCupUsd,
    opsPerCupUsd,
    grossMarginPerCupUsd,
    monthlyGrossMarginUsd,
    grossMarginPct,
    netProfitPerCupUsd,
    monthlyNetProfitUsd,
    annualNetProfitUsd,
    equipmentCostUsd,
    paybackMonths,
    paybackDays,
    year1NetAfterCapexUsd,
    roiMultiple,
    utilizationPct,
    series,
  };
}

/* ============================================================================
 * INLINE SVG 12-MONTH CUMULATIVE PROFIT VS PAYBACK CURVE
 * ========================================================================== */

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

function renderPaybackChart(metrics) {
  const gridG = document.getElementById('chartGrid');
  const areasG = document.getElementById('chartAreas');
  const seriesG = document.getElementById('chartSeries');
  const annG = document.getElementById('chartAnnotations');

  gridG.replaceChildren();
  areasG.replaceChildren();
  seriesG.replaceChildren();
  annG.replaceChildren();

  const cur = CURRENCIES[state.currency];
  const W = 640;
  const H = 248;
  const pad = { top: 28, right: 24, bottom: 34, left: 82 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const dispSeries = metrics.series.map((pt) => ({
    month: pt.month,
    val: pt.cumulativeUsd * cur.rate,
  }));
  const dispVals = dispSeries.map((pt) => pt.val);
  const rawMin = Math.min(...dispVals, -metrics.equipmentCostUsd * cur.rate, 0);
  const rawMax = Math.max(...dispVals, metrics.equipmentCostUsd * cur.rate * 0.35, 0);
  const { niceMin: yMin, niceMax: yMax, ticks } = computeNiceTicks(rawMin, rawMax, 4);

  const xOf = (month) => pad.left + (month / 12) * plotW;
  const yOf = (dispVal) => pad.top + ((yMax - dispVal) / Math.max(1, yMax - yMin)) * plotH;
  const yZero = yOf(0);

  // Horizontal grid lines on nice round currency ticks
  ticks.forEach((val) => {
    const y = yOf(val);
    if (val !== 0) {
      gridG.appendChild(
        createSvgEl('line', {
          x1: pad.left,
          y1: y.toFixed(1),
          x2: W - pad.right,
          y2: y.toFixed(1),
          stroke: 'rgba(246, 241, 233, 0.09)',
          'stroke-width': 1,
        })
      );
    }

    const lbl = createSvgEl('text', {
      x: pad.left - 10,
      y: (y + 4).toFixed(1),
      'text-anchor': 'end',
      fill: val === 0 ? '#f2bc85' : '#b6aa9b',
      'font-size': '10.5',
      'font-family': 'JetBrains Mono, monospace',
    });
    lbl.textContent = formatCompactDisplay(val);
    gridG.appendChild(lbl);
  });

  // X-axis month labels
  for (let m = 0; m <= 12; m += 2) {
    const x = xOf(m);
    gridG.appendChild(
      createSvgEl('line', {
        x1: x.toFixed(1),
        y1: pad.top,
        x2: x.toFixed(1),
        y2: H - pad.bottom,
        stroke: 'rgba(246, 241, 233, 0.05)',
        'stroke-width': 1,
      })
    );

    const lbl = createSvgEl('text', {
      x: x.toFixed(1),
      y: H - 10,
      'text-anchor': 'middle',
      fill: '#b6aa9b',
      'font-size': '10.5',
      'font-family': 'JetBrains Mono, monospace',
    });
    lbl.textContent = `M${m}`;
    gridG.appendChild(lbl);
  }

  // Dashed $0 Breakeven Reference Line
  gridG.appendChild(
    createSvgEl('line', {
      x1: pad.left,
      y1: yZero.toFixed(1),
      x2: W - pad.right,
      y2: yZero.toFixed(1),
      stroke: 'rgba(242, 188, 133, 0.72)',
      'stroke-width': 1.25,
      'stroke-dasharray': '5 4',
    })
  );

  // Flip breakeven label left when payback is late (> 6 mo) or beyond 12 mo so it never collides
  const alignLeft = !Number.isFinite(metrics.paybackMonths) || metrics.paybackMonths > 6;
  const zeroTagY = yZero - 14 < pad.top ? yZero + 13 : yZero - 6;
  const zeroTag = createSvgEl('text', {
    x: alignLeft ? pad.left + 6 : W - pad.right - 4,
    y: zeroTagY.toFixed(1),
    'text-anchor': alignLeft ? 'start' : 'end',
    fill: '#f2bc85',
    'font-size': '10',
    'font-family': 'JetBrains Mono, monospace',
  });
  zeroTag.textContent = 'BREAKEVEN ($0)';
  if (state.currency === 'GBP') zeroTag.textContent = 'BREAKEVEN (£0)';
  if (state.currency === 'AED') zeroTag.textContent = 'BREAKEVEN (AED 0)';
  gridG.appendChild(zeroTag);

  const x0 = xOf(0);
  const y0 = yOf(dispSeries[0].val);
  const x12 = xOf(12);
  const y12 = yOf(dispSeries[12].val);

  // Shaded CapEx Recovery & Net Profit Zones
  if (Number.isFinite(metrics.paybackMonths) && metrics.paybackMonths <= 12) {
    const xBreak = xOf(metrics.paybackMonths);
    areasG.appendChild(
      createSvgEl('polygon', {
        points: `${x0.toFixed(1)},${yZero.toFixed(1)} ${x0.toFixed(1)},${y0.toFixed(1)} ${xBreak.toFixed(1)},${yZero.toFixed(1)}`,
        fill: 'url(#capexAreaGrad)',
      })
    );
    areasG.appendChild(
      createSvgEl('polygon', {
        points: `${xBreak.toFixed(1)},${yZero.toFixed(1)} ${x12.toFixed(1)},${y12.toFixed(1)} ${x12.toFixed(1)},${yZero.toFixed(1)}`,
        fill: 'url(#profitAreaGrad)',
      })
    );
  } else {
    areasG.appendChild(
      createSvgEl('polygon', {
        points: `${x0.toFixed(1)},${yZero.toFixed(1)} ${x0.toFixed(1)},${y0.toFixed(1)} ${x12.toFixed(1)},${y12.toFixed(1)} ${x12.toFixed(1)},${yZero.toFixed(1)}`,
        fill: 'url(#capexAreaGrad)',
      })
    );
  }

  // Cumulative Cashflow Line
  const linePoints = dispSeries
    .map((pt) => `${xOf(pt.month).toFixed(1)},${yOf(pt.val).toFixed(1)}`)
    .join(' ');

  seriesG.appendChild(
    createSvgEl('polyline', {
      points: linePoints,
      fill: 'none',
      stroke: metrics.year1NetAfterCapexUsd >= 0 ? '#5cd6a5' : '#f59e8b',
      'stroke-width': 2.75,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    })
  );

  // Milestone Nodes (M0, M3, M6, M9, M12)
  [0, 3, 6, 9, 12].forEach((m) => {
    const pt = dispSeries[m];
    const cx = xOf(m);
    const cy = yOf(pt.val);
    seriesG.appendChild(
      createSvgEl('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: m === 0 || m === 12 ? 4.5 : 3.2,
        fill: pt.val >= 0 ? '#5cd6a5' : '#f59e8b',
        stroke: '#110e0c',
        'stroke-width': 1.8,
      })
    );
  });

  // Breakeven Payback Marker Callout
  if (Number.isFinite(metrics.paybackMonths) && metrics.paybackMonths <= 12) {
    const xBreak = xOf(metrics.paybackMonths);

    annG.appendChild(
      createSvgEl('line', {
        x1: xBreak.toFixed(1),
        y1: pad.top,
        x2: xBreak.toFixed(1),
        y2: H - pad.bottom,
        stroke: '#f2bc85',
        'stroke-width': 1.3,
        'stroke-dasharray': '3 3',
      })
    );

    annG.appendChild(
      createSvgEl('circle', {
        cx: xBreak.toFixed(1),
        cy: yZero.toFixed(1),
        r: 7.5,
        fill: 'rgba(242, 188, 133, 0.25)',
      })
    );
    annG.appendChild(
      createSvgEl('circle', {
        cx: xBreak.toFixed(1),
        cy: yZero.toFixed(1),
        r: 4.5,
        fill: '#f2bc85',
        stroke: '#110e0c',
        'stroke-width': 1.6,
      })
    );

    const pillW = 136;
    const pillH = 22;
    const pillX = Math.max(pad.left + 4, Math.min(W - pad.right - pillW - 4, xBreak - pillW / 2));
    const pillY = 4;

    annG.appendChild(
      createSvgEl('rect', {
        x: pillX.toFixed(1),
        y: pillY.toFixed(1),
        width: pillW,
        height: pillH,
        rx: 11,
        fill: '#231c16',
        stroke: '#e5a467',
        'stroke-width': 1.2,
      })
    );

    const badgeTxt = createSvgEl('text', {
      x: (pillX + pillW / 2).toFixed(1),
      y: (pillY + 14.5).toFixed(1),
      'text-anchor': 'middle',
      fill: '#f6f1e9',
      'font-size': '10.5',
      'font-weight': '600',
      'font-family': 'JetBrains Mono, monospace',
    });
    badgeTxt.textContent = `Payback: ${metrics.paybackMonths.toFixed(1)} mo`;
    annG.appendChild(badgeTxt);
  } else {
    const labelText = Number.isFinite(metrics.paybackMonths)
      ? `Payback est. ${metrics.paybackMonths.toFixed(1)} mo (>12 mo)`
      : 'Raise drink price or cups/day';
    const pillW = 214;
    const pillX = W - pad.right - pillW - 4;
    const pillY = 4;

    annG.appendChild(
      createSvgEl('rect', {
        x: pillX,
        y: pillY,
        width: pillW,
        height: 22,
        rx: 11,
        fill: '#2d1c19',
        stroke: '#f59e8b',
        'stroke-width': 1.2,
      })
    );

    const txt = createSvgEl('text', {
      x: pillX + pillW / 2,
      y: pillY + 14.5,
      'text-anchor': 'middle',
      fill: '#f6f1e9',
      'font-size': '10.5',
      'font-weight': '600',
      'font-family': 'JetBrains Mono, monospace',
    });
    txt.textContent = labelText;
    annG.appendChild(txt);
  }

  // Keep accessible SVG <desc> synchronized with live modeled figures
  const descEl = document.getElementById('chartDesc');
  if (descEl) {
    const paybackPhrase = Number.isFinite(metrics.paybackMonths)
      ? `reaching breakeven at ${metrics.paybackMonths.toFixed(1)} months`
      : 'without reaching breakeven at current margin';
    descEl.textContent =
      `12-month cumulative net profit curve starting at ${formatMoney(-metrics.equipmentCostUsd, 0)} equipment CapEx, ` +
      `${paybackPhrase}, and ending month 12 at ${formatMoney(metrics.year1NetAfterCapexUsd, 0)}.`;
  }
}

/* ============================================================================
 * UI SYNC & EXPORT UTILITIES
 * ========================================================================== */

function showToast(message) {
  const el = document.getElementById('statusToast');
  el.textContent = message;
  el.hidden = false;
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.hidden = true;
  }, 4200);
}

function announceRoiSummary() {
  const liveEl = document.getElementById('roiLiveRegion');
  if (!liveEl) return;
  const metrics = computeROI();
  const paybackTxt = Number.isFinite(metrics.paybackMonths)
    ? `${metrics.paybackMonths.toFixed(1)} months payback`
    : 'payback not reached';
  liveEl.textContent =
    `${metrics.tier.name}, ${state.dailyCups} cups per day: ${paybackTxt}, ` +
    `${formatMoney(metrics.monthlyGrossMarginUsd, 0)} monthly gross margin, ` +
    `${formatMoney(metrics.annualNetProfitUsd, 0)} annual net coffee profit.`;
}

function updateUI() {
  const metrics = computeROI();
  const tier = metrics.tier;
  const finish = FINISH_SPECS[state.finish];

  // Hero telemetry pills
  document.getElementById('heroModelLabel').textContent = `${tier.modelCode} · ${tier.shortName}`;
  document.getElementById('heroFinishLabel').textContent = finish.name;
  document.getElementById('heroPriceLabel').textContent = formatMoney(tier.priceUsd, 0);

  // Hardware configurator metadata
  document.getElementById('skuBadge').textContent = `SKU: ${tier.modelCode}-${finish.skuSuffix}`;
  document.getElementById('groupCapacityLabel').textContent = `Up to ${tier.recommendedMaxCups} cups/day`;
  document.getElementById('finishDetailLabel').textContent = finish.detail;
  document.getElementById('specWidth').textContent = `${tier.widthCm} cm`;
  document.getElementById('specBoiler').textContent = tier.boilerLabel;
  document.getElementById('specWands').textContent = tier.wandsLabel;
  document.getElementById('specPower').textContent = tier.powerLabel;

  // Sync tier cards & dropdown prices to active currency
  document.querySelectorAll('[data-tier-price]').forEach((el) => {
    const g = Number(el.dataset.tierPrice);
    el.textContent = formatMoney(TIER_SPECS[g].priceUsd, 0);
  });

  const tierSelect = document.getElementById('tierSelect');
  tierSelect.value = String(state.groups);
  Array.from(tierSelect.options).forEach((opt) => {
    const g = Number(opt.value);
    const sp = TIER_SPECS[g];
    opt.textContent = `${sp.name} (${formatMoney(sp.priceUsd, 0)})`;
  });
  document.getElementById('tierCapexOut').textContent = formatMoney(tier.priceUsd, 0);

  // Sync WAI-ARIA radio button states & roving tabindex
  document.querySelectorAll('.tier-card').forEach((btn) => {
    const selected = Number(btn.dataset.groups) === state.groups;
    btn.classList.toggle('is-selected', selected);
    btn.setAttribute('aria-checked', String(selected));
    btn.tabIndex = selected ? 0 : -1;
  });
  document.querySelectorAll('.swatch-btn').forEach((btn) => {
    const selected = btn.dataset.finish === state.finish;
    btn.classList.toggle('is-selected', selected);
    btn.setAttribute('aria-checked', String(selected));
    btn.tabIndex = selected ? 0 : -1;
  });
  document.querySelectorAll('.curr-btn').forEach((btn) => {
    const active = btn.dataset.currency === state.currency;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  // Sync slider values, active-currency labels & aria-valuetext (do not clobber focused numeric input)
  const cupsRange = document.getElementById('dailyCupsInput');
  const cupsNum = document.getElementById('dailyCupsNum');
  cupsRange.value = String(state.dailyCups);
  cupsRange.setAttribute('aria-valuetext', `${state.dailyCups} cups per day`);
  if (document.activeElement !== cupsNum) {
    cupsNum.value = String(state.dailyCups);
  }

  const drinkPriceInput = document.getElementById('drinkPriceInput');
  const drinkPriceFormatted = formatMoney(state.drinkPriceUsd, 2);
  drinkPriceInput.value = String(state.drinkPriceUsd);
  drinkPriceInput.setAttribute('aria-valuetext', `${drinkPriceFormatted} average drink price`);
  document.getElementById('drinkPriceOut').textContent = drinkPriceFormatted;
  document.getElementById('priceMinLbl').textContent = formatMoney(3.5, 2);
  document.getElementById('priceMidLbl').textContent = formatMoney(5.75, 2);
  document.getElementById('priceMaxLbl').textContent = formatMoney(8.0, 2);

  const beanCostInput = document.getElementById('beanCostInput');
  const beanCostFormatted = formatMoney(state.beanCostUsd, 0);
  beanCostInput.value = String(state.beanCostUsd);
  beanCostInput.setAttribute('aria-valuetext', `${beanCostFormatted} per kilogram`);
  document.getElementById('beanCostOut').textContent = `${beanCostFormatted} / kg`;
  document.getElementById('beanMinLbl').textContent = formatMoney(18, 0);
  document.getElementById('beanMidLbl').textContent = formatMoney(30, 0);
  document.getElementById('beanMaxLbl').textContent = formatMoney(42, 0);

  const gramsShotInput = document.getElementById('gramsShotInput');
  gramsShotInput.value = String(state.gramsPerShot);
  gramsShotInput.setAttribute('aria-valuetext', `${state.gramsPerShot.toFixed(1)} grams per shot`);
  document.getElementById('gramsShotOut').textContent = `${state.gramsPerShot.toFixed(1)} g`;

  // KPIs
  const paybackEl = document.getElementById('kpiPayback');
  const paybackDaysEl = document.getElementById('kpiPaybackDays');
  if (Number.isFinite(metrics.paybackMonths)) {
    paybackEl.textContent = `${metrics.paybackMonths.toFixed(1)} mo`;
    paybackDaysEl.textContent = `~${metrics.paybackDays} days`;
  } else {
    paybackEl.textContent = 'N/A';
    paybackDaysEl.textContent = 'Margin too low';
  }

  const fitBadge = document.getElementById('utilizationBadge');
  if (metrics.utilizationPct > 100 && state.groups < 3) {
    fitBadge.textContent = `High Load (${metrics.utilizationPct}%) · Upgrade to ${state.groups + 1}-Group`;
    fitBadge.classList.add('is-warn');
  } else if (metrics.utilizationPct > 100) {
    fitBadge.textContent = `Peak High-Volume (${metrics.utilizationPct}% Load)`;
    fitBadge.classList.remove('is-warn');
  } else {
    fitBadge.textContent = `Optimal ${state.groups}-Group Fit · ${metrics.utilizationPct}% Peak Load`;
    fitBadge.classList.remove('is-warn');
  }

  document.getElementById('roiMultipleLabel').textContent = `${metrics.roiMultiple.toFixed(1)}× Yr-1 Profit / CapEx`;
  document.getElementById('kpiBeanVolume').textContent = `${metrics.monthlyBeanKg.toFixed(1)} kg`;
  document.getElementById('kpiCupsMonth').textContent = `${metrics.monthlyCups.toLocaleString('en-US')} cups / mo`;
  document.getElementById('kpiGrossRevenue').textContent = formatMoney(metrics.monthlyRevenueUsd, 0);
  document.getElementById('kpiDailyRev').textContent = `${formatMoney(metrics.dailyRevenueUsd, 0)} / day avg`;
  document.getElementById('kpiGrossMargin').textContent = formatMoney(metrics.monthlyGrossMarginUsd, 0);
  document.getElementById('kpiGrossMarginPct').textContent = `${metrics.grossMarginPct.toFixed(1)}% beverage margin`;
  document.getElementById('kpiAnnualProfit').textContent = formatMoney(metrics.annualNetProfitUsd, 0);
  document.getElementById('kpiMonthlyNet').textContent = `${formatMoney(metrics.monthlyNetProfitUsd, 0)} / mo net`;

  // Per-cup unit economics (full transparent waterfall)
  document.getElementById('econBeansCup').textContent = formatMoney(metrics.beanCostPerCupUsd, 2);
  document.getElementById('econMilkCup').textContent = formatMoney(metrics.milkPackPerCupUsd, 2);
  document.getElementById('econGrossCup').textContent = formatMoney(metrics.grossMarginPerCupUsd, 2);
  document.getElementById('econOpsCup').textContent = `-${formatMoney(metrics.opsPerCupUsd, 2)}`;
  document.getElementById('econNetCup').textContent = formatMoney(metrics.netProfitPerCupUsd, 2);

  // Chart header badge
  const yr1Badge = document.getElementById('year1NetBadge');
  const yr1Prefix = metrics.year1NetAfterCapexUsd >= 0 ? '+' : '';
  yr1Badge.textContent = `Yr-1 Net After CapEx: ${yr1Prefix}${formatMoney(metrics.year1NetAfterCapexUsd, 0)}`;
  yr1Badge.classList.toggle('is-negative', metrics.year1NetAfterCapexUsd < 0);

  renderPaybackChart(metrics);
}

function buildQuotePayload() {
  const metrics = computeROI();
  const tier = metrics.tier;
  const finish = FINISH_SPECS[state.finish];
  const cur = CURRENCIES[state.currency];
  const convert = (usd, dec = 2) => Number((usd * cur.rate).toFixed(dec));

  return {
    studio: 'RoastCraft Studio by NhanNT Studio',
    generatedAt: new Date().toISOString(),
    currency: cur.code,
    exchangeRateFromUsd: cur.rate,
    hardwareConfiguration: {
      sku: `${tier.modelCode}-${finish.skuSuffix}`,
      model: `${tier.modelCode} (${tier.name})`,
      groupHeads: tier.groups,
      chassisFinish: finish.name,
      equipmentPrice: convert(tier.priceUsd, 0),
      counterWidthCm: tier.widthCm,
      boilerSystem: tier.boilerLabel,
      steamAndWater: tier.wandsLabel,
      electricalLoad: tier.powerLabel,
    },
    cafeParameters: {
      dailyCupsServed: state.dailyCups,
      operatingDaysPerMonth: OPERATING_DAYS_PER_MONTH,
      averageDrinkPrice: convert(state.drinkPriceUsd, 2),
      wholesaleBeanCostPerKg: convert(state.beanCostUsd, 2),
      gramsPerShot: state.gramsPerShot,
      milkAndPackagingCogsRatio: MILK_PACKAGING_RATE,
      cafeOpsOverheadRatio: CAFE_OPS_OVERHEAD_RATE,
    },
    projectedEconomics: {
      monthlyCups: metrics.monthlyCups,
      monthlyBeanVolumeKg: Number(metrics.monthlyBeanKg.toFixed(1)),
      grossMonthlyRevenue: convert(metrics.monthlyRevenueUsd, 0),
      monthlyGrossMargin: convert(metrics.monthlyGrossMarginUsd, 0),
      grossMarginPercent: Number(metrics.grossMarginPct.toFixed(1)),
      monthlyNetCoffeeProfit: convert(metrics.monthlyNetProfitUsd, 0),
      annualNetCoffeeProfit: convert(metrics.annualNetProfitUsd, 0),
      exactPaybackMonths: Number.isFinite(metrics.paybackMonths) ? Number(metrics.paybackMonths.toFixed(2)) : null,
      exactPaybackDays: Number.isFinite(metrics.paybackDays) ? metrics.paybackDays : null,
      year1NetAfterEquipment: convert(metrics.year1NetAfterCapexUsd, 0),
      year1RoiMultiple: Number(metrics.roiMultiple.toFixed(2)),
    },
    cumulativeCashflow12Months: metrics.series.map((pt) => ({
      month: pt.month,
      cumulativeNetProfit: convert(pt.cumulativeUsd, 0),
    })),
  };
}

function exportQuoteJson() {
  const payload = buildQuotePayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const slug = `${payload.hardwareConfiguration.sku.toLowerCase()}-${state.currency.toLowerCase()}`;
  anchor.href = url;
  anchor.download = `roastcraft-quote-${slug}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  showToast(`Downloaded JSON quote (${anchor.download}).`);
}

async function copySpecSummary() {
  const metrics = computeROI();
  const tier = metrics.tier;
  const finish = FINISH_SPECS[state.finish];
  const paybackTxt = Number.isFinite(metrics.paybackMonths)
    ? `${metrics.paybackMonths.toFixed(1)} months (~${metrics.paybackDays} days)`
    : 'Not reached at current margin';

  const summary = [
    `ROASTCRAFT STUDIO — COMMERCIAL ESPRESSO & ROI SPECIFICATION`,
    `============================================================`,
    `Machine Model:          ${tier.modelCode} — ${tier.name} (SKU: ${tier.modelCode}-${finish.skuSuffix})`,
    `Chassis Finish:         ${finish.name}`,
    `Equipment CapEx:        ${formatMoney(tier.priceUsd, 0)} (${state.currency})`,
    `Hardware Specs:         ${tier.widthCm} cm wide · ${tier.boilerLabel} · ${tier.wandsLabel} · ${tier.powerLabel}`,
    ``,
    `WHOLESALE ROAST & SERVICE ASSUMPTIONS`,
    `Daily Volume:           ${state.dailyCups} cups/day (${metrics.monthlyCups.toLocaleString('en-US')} cups/mo)`,
    `Avg Drink Price:        ${formatMoney(state.drinkPriceUsd, 2)}`,
    `Wholesale Beans:        ${formatMoney(state.beanCostUsd, 0)}/kg · ${state.gramsPerShot.toFixed(1)}g/shot`,
    `Milk & Pack (14%):      ${formatMoney(metrics.milkPackPerCupUsd * metrics.monthlyCups, 0)}/mo (${formatMoney(metrics.milkPackPerCupUsd, 2)}/cup)`,
    `Barista/Rent/Ops (58%): ${formatMoney(metrics.opsPerCupUsd * metrics.monthlyCups, 0)}/mo (${formatMoney(metrics.opsPerCupUsd, 2)}/cup)`,
    ``,
    `PROJECTED CAFE ECONOMICS (${state.currency})`,
    `Monthly Bean Volume:    ${metrics.monthlyBeanKg.toFixed(1)} kg/mo`,
    `Gross Monthly Rev:      ${formatMoney(metrics.monthlyRevenueUsd, 0)}`,
    `Monthly Gross Marg:     ${formatMoney(metrics.monthlyGrossMarginUsd, 0)} (${metrics.grossMarginPct.toFixed(1)}%)`,
    `Monthly Net Profit:     ${formatMoney(metrics.monthlyNetProfitUsd, 0)}/mo (${formatMoney(metrics.netProfitPerCupUsd, 2)}/cup)`,
    `Exact Payback:          ${paybackTxt}`,
    `Annual Net Profit:      ${formatMoney(metrics.annualNetProfitUsd, 0)} (${metrics.roiMultiple.toFixed(1)}× Yr-1 Profit / CapEx)`,
    `Year-1 Net - CapEx:     ${formatMoney(metrics.year1NetAfterCapexUsd, 0)}`,
  ].join('\n');

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(summary);
    } else {
      throw new Error('Clipboard API unavailable');
    }
    showToast('Executive spec & ROI summary copied to clipboard.');
  } catch (_err) {
    const ta = document.createElement('textarea');
    ta.value = summary;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('Executive spec & ROI summary copied to clipboard.');
  }
}

/* ============================================================================
 * THREE.JS ESM LOADER (jsDelivr -> unpkg -> local vendor -> Canvas 2D fallback)
 * ========================================================================== */

async function loadThreeRuntime() {
  try {
    const [THREE, orbitMod] = await Promise.all([
      import('three'),
      import('three/addons/controls/OrbitControls.js'),
    ]);
    return { THREE, OrbitControls: orbitMod.OrbitControls, source: 'jsDelivr' };
  } catch (_errPrimary) {
    try {
      const THREE = await import('https://unpkg.com/three@0.170.0/build/three.module.min.js');
      return { THREE, OrbitControls: null, source: 'unpkg' };
    } catch (_errUnpkg) {
      try {
        const THREE = await import('../../portfolio-rush/vendor/three/three.module.min.js');
        return { THREE, OrbitControls: null, source: 'local' };
      } catch (_errLocal) {
        return null;
      }
    }
  }
}

/* ============================================================================
 * THREE.JS PROCEDURAL COMMERCIAL ESPRESSO MACHINE VIEWER
 * ========================================================================== */

function createDripGrateTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#adb5bf';
  ctx.fillRect(0, 0, 512, 256);

  // Brushed metallic grain
  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, y, 512, 1);
  }

  // Precision laser-slotted drip drainage openings
  ctx.fillStyle = '#121417';
  const rows = 8;
  const cols = 16;
  for (let r = 0; r < rows; r += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = 18 + col * 30;
      const y = 18 + r * 28;
      ctx.beginPath();
      ctx.roundRect(x, y, 20, 11, 5);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createPressureGaugeTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Ivory-cream recessed analog face
  const bg = ctx.createRadialGradient(256, 240, 20, 256, 256, 248);
  bg.addColorStop(0, '#f7f3ea');
  bg.addColorStop(0.84, '#e6dfd0');
  bg.addColorStop(1, '#bcb3a2');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(256, 256, 248, 0, Math.PI * 2);
  ctx.fill();

  // Outer bezel shadow ring
  ctx.strokeStyle = '#25211e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 232, 0, Math.PI * 2);
  ctx.stroke();

  // Green 8-10 BAR optimal extraction zone (upper arc)
  ctx.strokeStyle = '#2a9d6f';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(256, 256, 188, Math.PI * 1.44, Math.PI * 1.62);
  ctx.stroke();

  // Red high-pressure warning arc
  ctx.strokeStyle = '#c84b31';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(256, 256, 188, Math.PI * 1.78, Math.PI * 1.94);
  ctx.stroke();

  // Pump pressure ticks (0..16 BAR across upper semicircle)
  ctx.strokeStyle = '#1d1a17';
  ctx.fillStyle = '#1d1a17';
  ctx.font = '700 22px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 16; i += 1) {
    const a = Math.PI * 1.06 + (i / 16) * (Math.PI * 0.88);
    const major = i % 2 === 0;
    const r0 = major ? 156 : 172;
    const r1 = 204;
    ctx.lineWidth = major ? 5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
    ctx.lineTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1);
    ctx.stroke();

    if (i % 4 === 0) {
      ctx.fillText(String(i), 256 + Math.cos(a) * 128, 256 + Math.sin(a) * 128);
    }
  }

  // Steam boiler lower arc (0..2.5 BAR)
  ctx.strokeStyle = '#6c5a49';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 178, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();

  ctx.fillStyle = '#2c251f';
  ctx.font = '700 20px Plus Jakarta Sans, sans-serif';
  ctx.fillText('PUMP BAR', 256, 198);
  ctx.font = '600 18px JetBrains Mono, monospace';
  ctx.fillStyle = '#6b5948';
  ctx.fillText('ROASTCRAFT', 256, 322);
  ctx.font = '600 16px JetBrains Mono, monospace';
  ctx.fillText('STEAM 1.25 BAR', 256, 355);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrandBadgeTexture(THREE, modelCode) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 140;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 512, 140);
  g.addColorStop(0, '#1e1a17');
  g.addColorStop(0.5, '#2b2520');
  g.addColorStop(1, '#181411');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 140);

  ctx.strokeStyle = '#e5a467';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 496, 124);

  ctx.fillStyle = '#f6f1e9';
  ctx.font = '700 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ROASTCRAFT', 256, 56);

  ctx.fillStyle = '#e5a467';
  ctx.font = '600 22px JetBrains Mono, monospace';
  ctx.fillText(`STUDIO · ${modelCode} COMMERCIAL`, 256, 102);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createShotTimerTexture(THREE, text) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0d0c0b';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#3c3128';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = '#f2bc85';
  ctx.font = '700 40px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 52);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFallbackOrbit(camera, canvas, target) {
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let theta = 0.52;
  let phi = 1.24;
  let radius = 5.4;
  let autoRotate = true;
  let userInteracted = false;

  const syncFromCamera = () => {
    const dx = camera.position.x - target.x;
    const dy = camera.position.y - target.y;
    const dz = camera.position.z - target.z;
    const dist = Math.max(0.001, Math.hypot(dx, dy, dz));
    radius = Math.max(2.6, Math.min(9.5, dist));
    const cosPhi = Math.max(-1, Math.min(1, dy / dist));
    phi = Math.max(0.42, Math.min(Math.PI * 0.48, Math.acos(cosPhi)));
    theta = Math.atan2(dx, dz);
  };

  const applyCamera = () => {
    camera.position.set(
      target.x + radius * Math.sin(phi) * Math.sin(theta),
      target.y + radius * Math.cos(phi),
      target.z + radius * Math.sin(phi) * Math.cos(theta)
    );
    camera.lookAt(target);
  };

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    userInteracted = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    theta -= dx * 0.0075;
    phi = Math.max(0.42, Math.min(Math.PI * 0.48, phi - dy * 0.006));
    applyCamera();
  });

  const endDrag = () => {
    isDragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      userInteracted = true;
      radius = Math.max(2.6, Math.min(9.5, radius + e.deltaY * 0.004));
      applyCamera();
    },
    { passive: false }
  );

  syncFromCamera();
  return {
    target,
    get autoRotate() {
      return autoRotate;
    },
    set autoRotate(v) {
      autoRotate = v;
    },
    consumeInteraction() {
      const val = userInteracted;
      userInteracted = false;
      return val;
    },
    syncFromCamera,
    update(dt) {
      if (autoRotate && !isDragging) {
        theta += dt * 0.24;
        applyCamera();
      }
    },
  };
}

function initThreeScene(runtime, canvas, shell) {
  const { THREE, OrbitControls } = runtime;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(shell.clientWidth, shell.clientHeight, false);
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#120f0d');
  scene.fog = new THREE.FogExp2('#120f0d', 0.072);

  // Softbox Studio PMREM Environment for crisp mirror steel & brushed copper reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#1a1613');
  const softboxes = [
    { pos: [-6, 7.5, 6.5], size: [14, 7], col: [6.4, 5.9, 5.2] },
    { pos: [7.5, 5.5, 5.5], size: [12, 7], col: [4.2, 4.7, 5.8] },
    { pos: [0, 10.5, 1.5], size: [16, 12], col: [5.0, 4.6, 4.1] },
    { pos: [-7.5, 2.8, -6.5], size: [13, 6], col: [5.4, 3.2, 1.8] },
    { pos: [6.5, 2.8, -6.5], size: [11, 6], col: [2.8, 3.5, 4.8] },
    { pos: [0, 2.2, 9.5], size: [12, 4], col: [3.4, 3.1, 2.8] },
    { pos: [0, -5, 4], size: [18, 8], col: [0.95, 0.8, 0.65] },
  ];
  const envMeshes = softboxes.map((sb) => {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(sb.size[0], sb.size[1]),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(sb.col[0], sb.col[1], sb.col[2]),
        side: THREE.DoubleSide,
      })
    );
    plane.position.set(sb.pos[0], sb.pos[1], sb.pos[2]);
    plane.lookAt(0, 1, 0);
    envScene.add(plane);
    return plane;
  });
  scene.environment = pmrem.fromScene(envScene, 0.028).texture;
  pmrem.dispose();
  envMeshes.forEach((mesh) => {
    mesh.geometry.dispose();
    mesh.material.dispose();
  });

  const camera = new THREE.PerspectiveCamera(
    36,
    Math.max(1, shell.clientWidth) / Math.max(1, shell.clientHeight),
    0.1,
    60
  );
  camera.position.set(3.45, 2.38, 5.35);

  let controls = null;
  let fallbackOrbit = null;
  const orbitTarget = new THREE.Vector3(0, 0.98, 0.12);

  if (OrbitControls) {
    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 10.5;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.autoRotate = state.autoRotate;
    controls.autoRotateSpeed = 0.85;
    controls.target.copy(orbitTarget);
    controls.update();
  } else {
    fallbackOrbit = createFallbackOrbit(camera, canvas, orbitTarget);
    fallbackOrbit.autoRotate = state.autoRotate;
  }

  // 3-Point Studio Lighting + Warm Copper Rim
  const keyLight = new THREE.SpotLight(0xfff1df, 56, 26, Math.PI / 4, 0.62, 1.45);
  keyLight.position.set(4.8, 7.2, 5.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.bias = -0.0004;
  scene.add(keyLight);

  const fillHemi = new THREE.HemisphereLight(0xdce8ff, 0x1a1410, 0.68);
  scene.add(fillHemi);

  const warmRim = new THREE.DirectionalLight(0xffb570, 2.25);
  warmRim.position.set(-5.8, 3.8, -4.6);
  scene.add(warmRim);

  const coolAccent = new THREE.DirectionalLight(0xa4c8ff, 1.3);
  coolAccent.position.set(5.4, 2.6, -4.2);
  scene.add(coolAccent);

  // Seamless Honed-Obsidian Espresso Bar Counter Surface (blends softly into studio fog)
  const counterGroup = new THREE.Group();
  const counterTop = new THREE.Mesh(
    new THREE.CylinderGeometry(16, 16, 0.24, 72),
    new THREE.MeshPhysicalMaterial({
      color: 0x161311,
      roughness: 0.42,
      metalness: 0.16,
      clearcoat: 0.22,
      clearcoatRoughness: 0.42,
    })
  );
  counterTop.position.y = -0.12;
  counterTop.receiveShadow = true;
  counterGroup.add(counterTop);

  const brassInlayRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.75, 0.009, 12, 96),
    new THREE.MeshStandardMaterial({ color: 0xb9854f, metalness: 0.88, roughness: 0.3 })
  );
  brassInlayRing.rotation.x = Math.PI / 2;
  brassInlayRing.position.y = 0.002;
  counterGroup.add(brassInlayRing);
  scene.add(counterGroup);

  // Shared Persistent PBR Materials
  const initialFinish = FINISH_SPECS[state.finish];
  const finishMat = new THREE.MeshPhysicalMaterial({
    color: initialFinish.hex,
    metalness: initialFinish.metalness,
    roughness: initialFinish.roughness,
    clearcoat: initialFinish.clearcoat,
    clearcoatRoughness: initialFinish.clearcoatRoughness,
  });
  const targetFinishColor = new THREE.Color(initialFinish.hex);

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6ebf2,
    metalness: 0.97,
    roughness: 0.09,
    clearcoat: 0.45,
    clearcoatRoughness: 0.05,
  });

  const satinSteelMat = new THREE.MeshStandardMaterial({
    color: 0x3b4048,
    metalness: 0.82,
    roughness: 0.36,
  });

  const darkBodyMat = new THREE.MeshStandardMaterial({
    color: 0x191a1d,
    metalness: 0.32,
    roughness: 0.58,
  });

  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x5c361e,
    metalness: 0.06,
    roughness: 0.46,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9a15f,
    metalness: 0.94,
    roughness: 0.22,
  });

  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4efe6,
    metalness: 0.02,
    roughness: 0.16,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
  });

  const cremaMat = new THREE.MeshPhysicalMaterial({
    color: 0x9b5523,
    metalness: 0.05,
    roughness: 0.18,
    clearcoat: 0.75,
  });

  const pourMat = new THREE.MeshPhysicalMaterial({
    color: 0xb96828,
    emissive: 0x472006,
    emissiveIntensity: 0.35,
    metalness: 0.08,
    roughness: 0.12,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.92,
  });

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xf6c388,
    emissive: 0xe89b4a,
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf4ff,
    roughness: 0.04,
    metalness: 0.08,
    transparent: true,
    opacity: 0.22,
    clearcoat: 1.0,
  });

  const grateTex = createDripGrateTexture(THREE);
  const grateMat = new THREE.MeshStandardMaterial({
    map: grateTex,
    metalness: 0.88,
    roughness: 0.26,
  });

  const gaugeTex = createPressureGaugeTexture(THREE);
  const gaugeFaceMat = new THREE.MeshStandardMaterial({
    map: gaugeTex,
    roughness: 0.24,
    metalness: 0.05,
  });

  const timerTex = createShotTimerTexture(THREE, '93.2°C');
  const timerMat = new THREE.MeshBasicMaterial({ map: timerTex });

  const steamMat = new THREE.MeshBasicMaterial({
    color: 0xf6f1e9,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });

  const needleMat = new THREE.MeshStandardMaterial({
    color: 0xc84528,
    roughness: 0.3,
  });

  const machineRoot = new THREE.Group();
  scene.add(machineRoot);

  let dynamicBadgeTex = null;
  let dynamicBadgeMat = null;
  let gaugeNeedlePivot = null;
  let extractionStreams = [];
  let steamParticles = [];

  function disposeMachineChildren() {
    while (machineRoot.children.length > 0) {
      const child = machineRoot.children[0];
      machineRoot.remove(child);
      child.traverse((obj) => {
        if (obj.isMesh && obj.geometry) {
          obj.geometry.dispose();
        }
      });
    }
    if (dynamicBadgeTex) {
      dynamicBadgeTex.dispose();
      dynamicBadgeTex = null;
    }
    if (dynamicBadgeMat) {
      dynamicBadgeMat.dispose();
      dynamicBadgeMat = null;
    }
    gaugeNeedlePivot = null;
    extractionStreams = [];
    steamParticles = [];
  }

  function addPorcelainCup(parent, x, y, z, scale = 1.0, hasEspresso = false) {
    const cupGroup = new THREE.Group();
    cupGroup.position.set(x, y, z);
    cupGroup.scale.setScalar(scale);

    // Saucer
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.12, 0.024, 28), ceramicMat);
    saucer.position.y = 0.012;
    saucer.castShadow = true;
    saucer.receiveShadow = true;
    cupGroup.add(saucer);

    // Tapered Espresso Cup Body
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.088, 0.16, 28), ceramicMat);
    cup.position.y = 0.1;
    cup.castShadow = true;
    cupGroup.add(cup);

    // Ear Handle
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.014, 12, 20, Math.PI * 1.35), ceramicMat);
    handle.position.set(0.12, 0.11, 0);
    handle.rotation.z = -Math.PI * 0.65;
    cupGroup.add(handle);

    if (hasEspresso) {
      const crema = new THREE.Mesh(new THREE.CircleGeometry(0.114, 24), cremaMat);
      crema.rotation.x = -Math.PI / 2;
      crema.position.y = 0.168;
      cupGroup.add(crema);
    }

    parent.add(cupGroup);
  }

  function addGroupHeadAssembly(parent, gx) {
    const g = new THREE.Group();
    g.position.set(gx, 0, 0);

    // Upper Volumetric Keypad Pod on Front Brow
    const keypadBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.06), darkBodyMat);
    keypadBase.position.set(0, 1.56, 0.99);
    g.add(keypadBase);

    // 5 Illuminated Micro-Buttons
    for (let b = -2; b <= 2; b += 1) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 14), chromeMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(b * 0.066, 1.545, 1.022);
      g.add(btn);
    }

    // Backlit Amber LED Strip
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.015), ledMat);
    ledBar.position.set(0, 1.605, 1.02);
    g.add(ledBar);

    // Micro PID Temperature / Shot Timer OLED Display (skip center group where logo plate sits)
    if (gx !== 0) {
      const oled = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.06), timerMat);
      oled.position.set(0, 1.69, 0.995);
      g.add(oled);
    }

    // Machined Thermo-Saturated Group Head Bell
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.19, 0.07, 32), chromeMat);
    flange.position.set(0, 1.35, 0.78);
    flange.castShadow = true;
    g.add(flange);

    const groupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.145, 0.24, 32), chromeMat);
    groupBody.position.set(0, 1.2, 0.78);
    groupBody.castShadow = true;
    g.add(groupBody);

    // Machined Cooling Rings
    for (const ry of [1.26, 1.18]) {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.164, 0.014, 12, 32), chromeMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, ry, 0.78);
      g.add(collar);
    }

    // Portafilter Basket & Locking Collar
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.125, 0.14, 32), chromeMat);
    basket.position.set(0, 1.03, 0.78);
    basket.castShadow = true;
    g.add(basket);

    // Portafilter Spout Hub + Twin Spouts
    const spoutHub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.06, 16), chromeMat);
    spoutHub.position.set(0, 0.94, 0.78);
    g.add(spoutHub);

    for (const sx of [-1, 1]) {
      const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.92, 0.78),
        new THREE.Vector3(sx * 0.048, 0.91, 0.78),
        new THREE.Vector3(sx * 0.058, 0.85, 0.78),
      ]);
      const spoutMesh = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 12, 0.014, 10, false), chromeMat);
      g.add(spoutMesh);

      // Extraction Espresso Stream (shown & animated during Pull Test Shot!)
      const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.42, 12), pourMat);
      stream.position.set(sx * 0.056, 0.65, 0.78);
      stream.visible = state.extracting;
      g.add(stream);
      extractionStreams.push(stream);
    }

    // Ergonomic Walnut Portafilter Handle extending forward
    const handleGroup = new THREE.Group();
    handleGroup.position.set(0, 1.04, 0.91);
    handleGroup.rotation.x = 0.16;

    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.1, 20), chromeMat);
    ferrule.rotation.x = Math.PI / 2;
    ferrule.position.z = 0.04;
    handleGroup.add(ferrule);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.034, 0.44, 24), walnutMat);
    grip.rotation.x = Math.PI / 2;
    grip.position.z = 0.29;
    grip.castShadow = true;
    handleGroup.add(grip);

    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.053, 20, 14), chromeMat);
    pommel.scale.set(1, 1, 0.55);
    pommel.position.z = 0.52;
    handleGroup.add(pommel);
    g.add(handleGroup);

    // Pre-heated Ceramic Espresso Cup on Drip Grate
    addPorcelainCup(g, 0, 0.34, 0.78, 1.02, true);

    parent.add(g);
  }

  function addSteamWand(parent, sideX, isSteam) {
    const dir = sideX < 0 ? -1 : 1;
    const wandGroup = new THREE.Group();

    // Ball-Joint Collar
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.052, 18, 16), chromeMat);
    joint.position.set(sideX, 1.36, 0.84);
    wandGroup.add(joint);

    // Rotary / Joystick Steam Actuator on Upper Brow
    const valveBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.08, 20), chromeMat);
    valveBase.rotation.x = Math.PI / 2;
    valveBase.position.set(sideX, 1.62, 0.99);
    wandGroup.add(valveBase);

    const leverStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 14), chromeMat);
    leverStem.position.set(sideX, 1.69, 1.04);
    leverStem.rotation.x = 0.35;
    wandGroup.add(leverStem);

    const leverKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.08, 18), walnutMat);
    leverKnob.position.set(sideX, 1.77, 1.07);
    leverKnob.rotation.x = 0.35;
    wandGroup.add(leverKnob);

    if (isSteam) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sideX, 1.35, 0.84),
        new THREE.Vector3(sideX + dir * 0.08, 1.12, 0.92),
        new THREE.Vector3(sideX + dir * 0.14, 0.82, 0.96),
        new THREE.Vector3(sideX + dir * 0.1, 0.56, 0.92),
      ]);
      const wandPipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.017, 12, false), chromeMat);
      wandPipe.castShadow = true;
      wandGroup.add(wandPipe);

      // Matte-Black Anti-Burn Silicone Grip Sleeve
      const sleeveCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sideX + dir * 0.06, 1.18, 0.9),
        new THREE.Vector3(sideX + dir * 0.11, 1.0, 0.94),
      ]);
      const sleeve = new THREE.Mesh(new THREE.TubeGeometry(sleeveCurve, 10, 0.025, 12, false), darkBodyMat);
      wandGroup.add(sleeve);

      // Multi-Hole Flared Steam Tip
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.065, 16), chromeMat);
      tip.position.set(sideX + dir * 0.1, 0.54, 0.92);
      tip.rotation.z = dir * 0.15;
      wandGroup.add(tip);

      // Soft Steam Wisps near tip (visible while pulling shot)
      for (let i = 0; i < 4; i += 1) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.045 + i * 0.016, 12, 10), steamMat);
        puff.position.set(sideX + dir * 0.1, 0.45 - i * 0.03, 0.92);
        puff.userData = {
          baseX: sideX + dir * 0.1,
          baseY: 0.48,
          baseZ: 0.92,
          phase: i * 1.55 + (dir > 0 ? 0.8 : 0),
        };
        puff.visible = state.extracting;
        wandGroup.add(puff);
        steamParticles.push(puff);
      }
    } else {
      // Dedicated Hot-Water Dispenser Wand
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sideX, 1.35, 0.8),
        new THREE.Vector3(sideX + dir * 0.04, 1.12, 0.84),
        new THREE.Vector3(sideX + dir * 0.05, 0.88, 0.84),
      ]);
      const waterPipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.019, 12, false), chromeMat);
      wandGroup.add(waterPipe);

      const aerator = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.075, 16), chromeMat);
      aerator.position.set(sideX + dir * 0.05, 0.84, 0.84);
      wandGroup.add(aerator);
    }

    parent.add(wandGroup);
  }

  function rebuildMachineGeometry() {
    disposeMachineChildren();

    const tier = TIER_SPECS[state.groups];
    const W = tier.chassisWidth;
    const halfW = W / 2;

    // 1. Four Machined Adjustable Feet
    for (const fx of [-(halfW - 0.24), halfW - 0.24]) {
      for (const fz of [-0.68, 0.72]) {
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.05, 20), darkBodyMat);
        pad.position.set(fx, 0.025, fz);
        pad.castShadow = true;
        machineRoot.add(pad);

        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.11, 20), chromeMat);
        stem.position.set(fx, 0.1, fz);
        machineRoot.add(stem);
      }
    }

    // 2. Lower Plinth Base & Extended Drip Tray
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(W - 0.12, 0.22, 1.72), darkBodyMat);
    plinth.position.set(0, 0.25, -0.06);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    machineRoot.add(plinth);

    const dripBasin = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, 0.18, 0.86), chromeMat);
    dripBasin.position.set(0, 0.24, 0.88);
    dripBasin.castShadow = true;
    dripBasin.receiveShadow = true;
    machineRoot.add(dripBasin);

    // Front Drip Tray Lip Rail
    const frontLip = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, 0.045, 0.05), chromeMat);
    frontLip.position.set(0, 0.34, 1.3);
    machineRoot.add(frontLip);

    // Perforated Stainless Drainage Grate
    grateTex.repeat.set(state.groups, 1);
    const grate = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.16, 0.72), grateMat);
    grate.rotation.x = -Math.PI / 2;
    grate.position.set(0, 0.335, 0.87);
    grate.receiveShadow = true;
    machineRoot.add(grate);

    // 3. Main Boiler Core + Mirror/Satin Splash Backplate
    const core = new THREE.Mesh(new THREE.BoxGeometry(W - 0.22, 1.18, 1.42), satinSteelMat);
    core.position.set(0, 0.94, -0.24);
    core.castShadow = true;
    core.receiveShadow = true;
    machineRoot.add(core);

    const splashWall = new THREE.Mesh(new THREE.BoxGeometry(W - 0.24, 1.06, 0.06), chromeMat);
    splashWall.position.set(0, 0.88, 0.46);
    splashWall.receiveShadow = true;
    machineRoot.add(splashWall);

    // 4. Sculpted Side Cheek Panels (Active PBR Finish!)
    for (const side of [-1, 1]) {
      const sx = side * (halfW - 0.07);

      // Main Lower-to-Upper Side Panel
      const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.54, 1.64), finishMat);
      sidePanel.position.set(sx, 1.04, -0.14);
      sidePanel.castShadow = true;
      sidePanel.receiveShadow = true;
      machineRoot.add(sidePanel);

      // Cantilevered Upper Forward Wing
      const sideWing = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.48, 0.56), finishMat);
      sideWing.position.set(sx, 1.57, 0.72);
      sideWing.castShadow = true;
      machineRoot.add(sideWing);

      // Vertical Chrome Architectural Reveal Accent
      const trimBlade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.44, 0.045), chromeMat);
      trimBlade.position.set(side * (halfW + 0.01), 1.05, 0.44);
      machineRoot.add(trimBlade);

      // Dark Shadow Channel Reveal
      const shadowGroove = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.38, 0.06), darkBodyMat);
      shadowGroove.position.set(side * (halfW + 0.005), 1.05, 0.36);
      machineRoot.add(shadowGroove);
    }

    // 5. Rear Architectural Boiler Hood + Precision Louver Bars
    const rearPanel = new THREE.Mesh(new THREE.BoxGeometry(W - 0.14, 1.48, 0.12), finishMat);
    rearPanel.position.set(0, 1.05, -0.94);
    rearPanel.castShadow = true;
    machineRoot.add(rearPanel);

    const rearFrame = new THREE.Mesh(new THREE.BoxGeometry(W - 0.46, 0.82, 0.04), darkBodyMat);
    rearFrame.position.set(0, 0.96, -1.01);
    machineRoot.add(rearFrame);

    for (let i = 0; i < 7; i += 1) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(W - 0.58, 0.028, 0.045), chromeMat);
      louver.position.set(0, 0.66 + i * 0.1, -1.02);
      louver.rotation.x = 0.25;
      machineRoot.add(louver);
    }

    // 6. Upper Front Brew Deck Canopy (Active PBR Finish!)
    const browMain = new THREE.Mesh(new THREE.BoxGeometry(W - 0.14, 0.46, 0.62), finishMat);
    browMain.position.set(0, 1.58, 0.68);
    browMain.castShadow = true;
    machineRoot.add(browMain);

    // Top Chrome Chamfer Accent Strip across Front Brow
    const browTrim = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, 0.04, 0.06), chromeMat);
    browTrim.position.set(0, 1.81, 0.97);
    machineRoot.add(browTrim);

    // Recessed Engraved RoastCraft Studio Front Badge
    dynamicBadgeTex = createBrandBadgeTexture(THREE, tier.modelCode);
    dynamicBadgeMat = new THREE.MeshStandardMaterial({
      map: dynamicBadgeTex,
      roughness: 0.32,
      metalness: 0.45,
    });
    const badgeW = state.groups === 1 ? 0.58 : 0.78;
    const frontBadge = new THREE.Mesh(new THREE.BoxGeometry(badgeW, 0.16, 0.028), dynamicBadgeMat);
    frontBadge.position.set(0, 1.71, -1.01);
    frontBadge.rotation.y = Math.PI;
    machineRoot.add(frontBadge);

    const upperLogoPlate = new THREE.Mesh(new THREE.BoxGeometry(badgeW * 0.88, 0.12, 0.022), dynamicBadgeMat);
    upperLogoPlate.position.set(0, 1.72, 0.995);
    machineRoot.add(upperLogoPlate);

    // 7. Recessed Dual-Scale Analog Pressure Gauge
    const gaugeX = state.groups === 1 ? 0.44 : state.groups === 2 ? 0 : -0.62;
    const gaugeGroup = new THREE.Group();
    gaugeGroup.position.set(gaugeX, state.groups === 1 ? 1.54 : 1.52, 0.99);

    const gaugeBezel = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 16, 36), chromeMat);
    gaugeGroup.add(gaugeBezel);

    const gaugeBack = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.03, 32), darkBodyMat);
    gaugeBack.rotation.x = Math.PI / 2;
    gaugeBack.position.z = -0.01;
    gaugeGroup.add(gaugeBack);

    const gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.106, 32), gaugeFaceMat);
    gaugeFace.position.z = 0.008;
    gaugeGroup.add(gaugeFace);

    // Live Animated Pressure Needle
    gaugeNeedlePivot = new THREE.Group();
    gaugeNeedlePivot.position.z = 0.014;
    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.082, 0.005), needleMat);
    needle.position.y = 0.032;
    gaugeNeedlePivot.add(needle);

    const needlePin = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 16), brassMat);
    needlePin.rotation.x = Math.PI / 2;
    gaugeNeedlePivot.add(needlePin);
    gaugeGroup.add(gaugeNeedlePivot);

    const gaugeGlass = new THREE.Mesh(new THREE.CircleGeometry(0.108, 32), glassMat);
    gaugeGlass.position.z = 0.022;
    gaugeGroup.add(gaugeGlass);
    machineRoot.add(gaugeGroup);

    // 8. Commercial Group Heads + Portafilters + Porcelain Cups
    tier.groupX.forEach((gx) => addGroupHeadAssembly(machineRoot, gx));

    // 9. Articulated Commercial Steam Wands & Hot-Water Tap
    const wandInset = state.groups === 1 ? halfW - 0.24 : halfW - 0.34;
    if (state.groups === 1) {
      addSteamWand(machineRoot, wandInset, true);
      addSteamWand(machineRoot, -wandInset, false);
    } else {
      addSteamWand(machineRoot, -wandInset, true);
      addSteamWand(machineRoot, wandInset, true);
      // Secondary center-right hot water spout on 2/3-group
      const hwX = state.groups === 2 ? 0 : 0.62;
      const hwPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 14), chromeMat);
      hwPipe.position.set(hwX, 1.18, 0.64);
      machineRoot.add(hwPipe);
      const hwTip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.06, 14), chromeMat);
      hwTip.position.set(hwX, 1.0, 0.64);
      machineRoot.add(hwTip);
    }

    // 10. Top Heated Cup-Warming Deck & Wrap-Around Tubular Chrome Rail
    const topDeck = new THREE.Mesh(new THREE.BoxGeometry(W - 0.16, 0.06, 1.88), satinSteelMat);
    topDeck.position.set(0, 1.81, -0.02);
    topDeck.receiveShadow = true;
    machineRoot.add(topDeck);

    const railY = 1.98;
    const railX = halfW - 0.14;
    const railZBack = -0.84;
    const railZFront = 0.66;

    // Back Horizontal Rail Bar
    const backRail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, W - 0.28, 16), chromeMat);
    backRail.rotation.z = Math.PI / 2;
    backRail.position.set(0, railY, railZBack);
    machineRoot.add(backRail);

    // Left & Right Horizontal Rail Bars
    for (const side of [-1, 1]) {
      const sideRail = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, railZFront - railZBack, 16),
        chromeMat
      );
      sideRail.rotation.x = Math.PI / 2;
      sideRail.position.set(side * railX, railY, (railZFront + railZBack) / 2);
      machineRoot.add(sideRail);

      // Corner & Front Stanchion Posts
      for (const pz of [railZBack, 0, railZFront]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.17, 16), chromeMat);
        post.position.set(side * railX, 1.895, pz);
        machineRoot.add(post);

        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 12), chromeMat);
        cap.position.set(side * railX, railY, pz);
        machineRoot.add(cap);
      }
    }

    // Rear Center Stanchion Post
    const midBackPost = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.17, 16), chromeMat);
    midBackPost.position.set(0, 1.895, railZBack);
    machineRoot.add(midBackPost);

    // Pre-heated Ceramic Cups Stacked Neatly on Cup-Warming Deck
    const cupSpacing = (W - 0.95) / Math.max(1, tier.topCupCount - 1);
    for (let i = 0; i < tier.topCupCount; i += 1) {
      const cx =
        tier.topCupCount === 1 ? 0 : -(W - 0.95) / 2 + i * cupSpacing;
      addPorcelainCup(machineRoot, cx, 1.84, -0.34, 0.9, false);
      if (i % 2 === 0) {
        addPorcelainCup(machineRoot, cx + 0.06, 1.84, 0.16, 0.82, false);
      }
    }
  }

  rebuildMachineGeometry();

  // Camera Preset Targets
  let camGoal = null;
  let targetGoal = null;

  function getCameraPresetVectors(preset) {
    const aspect = Math.max(0.75, shell.clientWidth / Math.max(1, shell.clientHeight));
    const narrowBoost = aspect < 1.2 ? 1.24 : 1.0;
    const sc = TIER_SPECS[state.groups].camScale * 1.16 * narrowBoost;
    const map = {
      hero: { pos: new THREE.Vector3(2.95 * sc, 2.08 * sc, 4.55 * sc), tgt: new THREE.Vector3(0, 0.98, 0.1) },
      front: { pos: new THREE.Vector3(0, 1.44, 5.0 * sc), tgt: new THREE.Vector3(0, 1.0, 0.22) },
      group: { pos: new THREE.Vector3(0.95 * narrowBoost, 1.28, 3.15 * narrowBoost), tgt: new THREE.Vector3(0, 1.0, 0.78) },
      top: { pos: new THREE.Vector3(1.9 * sc, 4.25 * sc, 2.85 * sc), tgt: new THREE.Vector3(0, 1.48, -0.1) },
      rear: { pos: new THREE.Vector3(-2.7 * sc, 1.98 * sc, -4.45 * sc), tgt: new THREE.Vector3(0, 1.02, -0.2) },
    };
    return map[preset] || map.hero;
  }

  function setCameraPreset(preset) {
    state.cameraPreset = preset;
    const vecs = getCameraPresetVectors(preset);
    camGoal = vecs.pos.clone();
    targetGoal = vecs.tgt.clone();
  }

  // Apply initial framed camera position for viewport aspect
  const initialVecs = getCameraPresetVectors('hero');
  camera.position.copy(initialVecs.pos);
  orbitTarget.copy(initialVecs.tgt);
  if (controls) {
    controls.target.copy(orbitTarget);
    controls.update();
  } else if (fallbackOrbit) {
    fallbackOrbit.syncFromCamera();
  }

  if (controls) {
    controls.addEventListener('start', () => {
      camGoal = null;
      targetGoal = null;
    });
  }

  let wasNarrow = shell.clientWidth / Math.max(1, shell.clientHeight) < 1.2;
  const resize = () => {
    const w = Math.max(1, shell.clientWidth);
    const h = Math.max(1, shell.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    const isNarrow = w / h < 1.2;
    if (isNarrow !== wasNarrow) {
      wasNarrow = isNarrow;
      setCameraPreset(state.cameraPreset);
    }
  };
  const ro = new ResizeObserver(resize);
  ro.observe(shell);

  const clock = new THREE.Clock();
  const telemetryEl = document.getElementById('telemetryBadge');
  let lastTelemetryText = '';
  let currentBar = 1.25;
  let currentNeedleAngle = Math.PI * 0.44 - (currentBar / 16) * (Math.PI * 0.88);

  function animate() {
    window.requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();
    const smooth = 1 - Math.exp(-8.5 * dt);

    // Smoothly interpolate PBR finish metallurgy in real time
    const fSpec = FINISH_SPECS[state.finish];
    targetFinishColor.setHex(fSpec.hex);
    finishMat.color.lerp(targetFinishColor, smooth);
    finishMat.metalness += (fSpec.metalness - finishMat.metalness) * smooth;
    finishMat.roughness += (fSpec.roughness - finishMat.roughness) * smooth;
    finishMat.clearcoat += (fSpec.clearcoat - finishMat.clearcoat) * smooth;
    finishMat.clearcoatRoughness += (fSpec.clearcoatRoughness - finishMat.clearcoatRoughness) * smooth;

    // Live Pressure Gauge & Extraction Micro-Animation
    const targetBar = state.extracting ? 9.0 + Math.sin(t * 7.5) * 0.14 : 1.25 + Math.sin(t * 1.4) * 0.05;
    currentBar += (targetBar - currentBar) * (1 - Math.exp(-4.5 * dt));

    // Calibrated 0..16 BAR upper semicircle arc: +0.44pi (0 BAR) -> 0 (8 BAR) -> -0.44pi (16 BAR)
    const targetAngle = Math.PI * 0.44 - (currentBar / 16) * (Math.PI * 0.88);
    currentNeedleAngle += (targetAngle - currentNeedleAngle) * (1 - Math.exp(-6.0 * dt));
    if (gaugeNeedlePivot) {
      gaugeNeedlePivot.rotation.z = currentNeedleAngle;
    }

    // Subtle LED pulse & animated espresso streams + steam puffs
    ledMat.emissiveIntensity = state.extracting ? 1.7 + Math.sin(t * 8) * 0.35 : 0.95 + Math.sin(t * 2) * 0.12;
    extractionStreams.forEach((stream, idx) => {
      stream.visible = state.extracting;
      if (state.extracting) {
        const pulse = 0.92 + Math.sin(t * 16 + idx * 1.7) * 0.14;
        stream.scale.set(pulse, 1, pulse);
      }
    });

    steamParticles.forEach((puff) => {
      puff.visible = state.extracting;
      if (state.extracting) {
        const p = (t * 0.9 + puff.userData.phase) % 1;
        puff.position.set(
          puff.userData.baseX + Math.sin(t * 4 + puff.userData.phase) * 0.04,
          puff.userData.baseY - 0.05 + p * 0.34,
          puff.userData.baseZ + p * 0.12
        );
        const s = 0.6 + p * 1.45;
        puff.scale.setScalar(s);
      }
    });

    // Update cached pressure badge readout only when formatted string changes
    if (telemetryEl) {
      const nextText = `${currentBar.toFixed(1)} BAR · ${state.extracting ? 'EXTRACTING' : '93.2°C · PID'}`;
      if (nextText !== lastTelemetryText) {
        telemetryEl.textContent = nextText;
        lastTelemetryText = nextText;
      }
    }

    // Smooth camera preset transition
    if (camGoal && targetGoal) {
      camera.position.lerp(camGoal, 1 - Math.exp(-6.5 * dt));
      orbitTarget.lerp(targetGoal, 1 - Math.exp(-6.5 * dt));
      if (controls) controls.target.copy(orbitTarget);
      if (fallbackOrbit) fallbackOrbit.syncFromCamera();
      if (camera.position.distanceTo(camGoal) < 0.03) {
        camGoal = null;
        targetGoal = null;
      }
    }

    if (controls) {
      controls.autoRotate = state.autoRotate;
      controls.update();
    } else if (fallbackOrbit) {
      if (fallbackOrbit.consumeInteraction()) {
        camGoal = null;
        targetGoal = null;
      }
      fallbackOrbit.autoRotate = state.autoRotate;
      fallbackOrbit.update(dt);
    }

    renderer.render(scene, camera);
  }

  animate();

  return {
    mode: 'webgl',
    rebuildGroups() {
      rebuildMachineGeometry();
      setCameraPreset(state.cameraPreset);
    },
    setFinish() {
      // Smoothly handled inside render loop via targetFinishColor & PBR lerp
    },
    setAutoRotate(enabled) {
      if (controls) controls.autoRotate = enabled;
      if (fallbackOrbit) fallbackOrbit.autoRotate = enabled;
    },
    setCameraPreset,
  };
}

/* ============================================================================
 * GRACEFUL CANVAS 2D INTERACTIVE STUDIO FALLBACK (IF WEBGL UNAVAILABLE)
 * ========================================================================== */

function initCanvas2DFallback(canvas, shell) {
  const ctx = canvas.getContext('2d');
  const telemetryEl = document.getElementById('telemetryBadge');
  let lastTelemetryText = '';
  let yaw = 0.25;
  let dragging = false;
  let lastX = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, shell.clientWidth);
    const h = Math.max(1, shell.clientHeight);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(shell);
  resize();

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    yaw = Math.max(-0.85, Math.min(0.85, yaw + dx * 0.008));
  });
  canvas.addEventListener('pointerup', () => {
    dragging = false;
  });
  canvas.addEventListener('pointercancel', () => {
    dragging = false;
  });

  let startTime = performance.now();

  function drawFrame(now) {
    window.requestAnimationFrame(drawFrame);
    const t = (now - startTime) / 1000;
    if (state.autoRotate && !dragging) {
      yaw = Math.sin(t * 0.55) * 0.36;
    }

    const w = shell.clientWidth;
    const h = shell.clientHeight;
    const finish = FINISH_SPECS[state.finish];
    const tier = TIER_SPECS[state.groups];

    ctx.clearRect(0, 0, w, h);

    // Studio Radial Spotlight Backdrop
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.44, 24, w * 0.5, h * 0.52, Math.max(w, h) * 0.7);
    bg.addColorStop(0, '#2d251f');
    bg.addColorStop(0.58, '#171310');
    bg.addColorStop(1, '#0d0b0a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Bar Counter Horizon
    const baseY = h * 0.78;
    const counterGrad = ctx.createLinearGradient(0, baseY - 12, 0, h);
    counterGrad.addColorStop(0, '#26201b');
    counterGrad.addColorStop(1, '#0e0c0a');
    ctx.fillStyle = counterGrad;
    ctx.fillRect(0, baseY, w, h - baseY);

    ctx.strokeStyle = 'rgba(229, 164, 103, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.lineTo(w, baseY);
    ctx.stroke();

    const scale = Math.min(w / 620, h / 460);
    const bodyW = (state.groups === 1 ? 196 : state.groups === 2 ? 290 : 382) * scale;
    const bodyH = 188 * scale;
    const shiftX = yaw * 34 * scale;
    const cx = w * 0.5;
    const leftX = cx - bodyW / 2;
    const topY = baseY - bodyH - 18 * scale;

    // Grounded Counter Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 4 * scale, bodyW * 0.56, 15 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3D Side Cheek Extrusion based on orbit yaw
    const sideDepth = Math.abs(shiftX) + 22 * scale;
    const sideGrad = ctx.createLinearGradient(leftX, topY, leftX + bodyW, topY + bodyH);
    sideGrad.addColorStop(0, finish.cssDark);
    sideGrad.addColorStop(0.5, finish.cssMid);
    sideGrad.addColorStop(1, finish.cssDark);
    ctx.fillStyle = sideGrad;
    if (shiftX >= 0) {
      ctx.beginPath();
      ctx.roundRect(leftX - sideDepth * 0.65, topY + 6 * scale, sideDepth, bodyH - 8 * scale, 8 * scale);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.roundRect(leftX + bodyW - sideDepth * 0.35, topY + 6 * scale, sideDepth, bodyH - 8 * scale, 8 * scale);
      ctx.fill();
    }

    // Cup-Warming Chrome Guard Rail + Stacked Porcelain Cups
    const railY = topY - 22 * scale;
    ctx.strokeStyle = '#dde4ec';
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.moveTo(leftX + 12 * scale, topY);
    ctx.lineTo(leftX + 12 * scale, railY);
    ctx.lineTo(leftX + bodyW - 12 * scale, railY);
    ctx.lineTo(leftX + bodyW - 12 * scale, topY);
    ctx.stroke();

    for (let i = 0; i < tier.topCupCount; i += 1) {
      const cupX = leftX + ((i + 0.8) / (tier.topCupCount + 0.6)) * bodyW;
      ctx.fillStyle = '#f4efe6';
      ctx.beginPath();
      ctx.roundRect(cupX - 10 * scale, topY - 18 * scale, 20 * scale, 18 * scale, 4 * scale);
      ctx.fill();
    }

    // Main Chassis Metallic / Enamel Body
    const chassisGrad = ctx.createLinearGradient(leftX, topY, leftX + bodyW, topY + bodyH);
    chassisGrad.addColorStop(0, finish.cssLight);
    chassisGrad.addColorStop(0.42, finish.cssMid);
    chassisGrad.addColorStop(1, finish.cssDark);
    ctx.fillStyle = chassisGrad;
    ctx.beginPath();
    ctx.roundRect(leftX, topY, bodyW, bodyH, 12 * scale);
    ctx.fill();

    // Recessed Stainless Splash Backplate
    const splashY = topY + 58 * scale;
    const splashH = bodyH - 88 * scale;
    const splashGrad = ctx.createLinearGradient(leftX, splashY, leftX, splashY + splashH);
    splashGrad.addColorStop(0, '#2a2e34');
    splashGrad.addColorStop(0.5, '#464d56');
    splashGrad.addColorStop(1, '#23272c');
    ctx.fillStyle = splashGrad;
    ctx.fillRect(leftX + 16 * scale, splashY, bodyW - 32 * scale, splashH);

    // Chrome Drip Tray
    ctx.fillStyle = '#c4ccd6';
    ctx.beginPath();
    ctx.roundRect(leftX - 4 * scale, baseY - 26 * scale, bodyW + 8 * scale, 22 * scale, 5 * scale);
    ctx.fill();

    // Brand Badge & Pressure Gauge
    ctx.fillStyle = '#181411';
    ctx.beginPath();
    ctx.roundRect(cx - 44 * scale, topY + 12 * scale, 88 * scale, 20 * scale, 4 * scale);
    ctx.fill();
    ctx.fillStyle = '#f2bc85';
    ctx.font = `700 ${Math.round(9.5 * scale)}px JetBrains Mono, monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(`ROASTCRAFT ${tier.modelCode}`, cx, topY + 25 * scale);

    // Analog Gauge
    const gx = leftX + bodyW - 34 * scale;
    const gy = topY + 32 * scale;
    ctx.fillStyle = '#f3ede1';
    ctx.beginPath();
    ctx.arc(gx, gy, 13 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#dde4ec';
    ctx.lineWidth = 2.5 * scale;
    ctx.stroke();

    const barAngle = state.extracting ? -0.35 + Math.sin(t * 8) * 0.06 : -2.25;
    ctx.strokeStyle = '#c84528';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.cos(barAngle) * 9 * scale, gy + Math.sin(barAngle) * 9 * scale);
    ctx.stroke();

    // Group Heads, Portafilters & Porcelain Demitasse Cups
    for (let i = 0; i < state.groups; i += 1) {
      const frac = (i + 1) / (state.groups + 1);
      const px = leftX + 22 * scale + frac * (bodyW - 44 * scale);

      // Chrome Group Head
      ctx.fillStyle = '#dde3ec';
      ctx.beginPath();
      ctx.roundRect(px - 18 * scale, splashY - 4 * scale, 36 * scale, 34 * scale, 5 * scale);
      ctx.fill();

      // Amber Backlit Status Bar
      ctx.fillStyle = state.extracting ? '#ffd49b' : '#e5a467';
      ctx.fillRect(px - 15 * scale, topY + 46 * scale, 30 * scale, 4 * scale);

      // Walnut Portafilter Handle
      ctx.fillStyle = '#5c361e';
      ctx.beginPath();
      ctx.roundRect(px - 5 * scale, splashY + 24 * scale, 10 * scale, 40 * scale, 4 * scale);
      ctx.fill();

      // Extraction Stream
      if (state.extracting) {
        ctx.strokeStyle = '#c97830';
        ctx.lineWidth = 2.5 * scale;
        ctx.beginPath();
        ctx.moveTo(px - 6 * scale, splashY + 34 * scale);
        ctx.lineTo(px - 6 * scale, baseY - 40 * scale);
        ctx.moveTo(px + 6 * scale, splashY + 34 * scale);
        ctx.lineTo(px + 6 * scale, baseY - 40 * scale);
        ctx.stroke();
      }

      // Ceramic Cup
      ctx.fillStyle = '#f4efe6';
      ctx.beginPath();
      ctx.roundRect(px - 14 * scale, baseY - 46 * scale, 28 * scale, 20 * scale, 5 * scale);
      ctx.fill();
    }

    // Steam Wands (Left & Right)
    ctx.strokeStyle = '#dde4ec';
    ctx.lineWidth = 3.2 * scale;
    const wands = state.groups === 1 ? [1] : [-1, 1];
    wands.forEach((dir) => {
      const wx = dir < 0 ? leftX + 26 * scale : leftX + bodyW - 26 * scale;
      ctx.beginPath();
      ctx.moveTo(wx, splashY + 4 * scale);
      ctx.quadraticCurveTo(wx + dir * 16 * scale, splashY + 40 * scale, wx + dir * 8 * scale, baseY - 44 * scale);
      ctx.stroke();
    });

    if (telemetryEl) {
      const nextText = `${state.extracting ? '9.0' : '1.3'} BAR · ${state.extracting ? 'EXTRACTING' : '93.2°C · PID'}`;
      if (nextText !== lastTelemetryText) {
        telemetryEl.textContent = nextText;
        lastTelemetryText = nextText;
      }
    }
  }

  window.requestAnimationFrame(drawFrame);

  return {
    mode: 'canvas2d',
    rebuildGroups() {},
    setFinish() {},
    setAutoRotate() {},
    setCameraPreset(preset) {
      const angles = { hero: 0.3, front: 0, group: 0.08, top: -0.25, rear: -0.65 };
      yaw = angles[preset] ?? 0.25;
    },
  };
}

/* ============================================================================
 * EVENT BINDINGS & BOOTSTRAP
 * ========================================================================== */

function setGroups(groupCount) {
  const clamped = [1, 2, 3].includes(groupCount) ? groupCount : 2;
  if (state.groups === clamped) return;
  state.groups = clamped;
  updateUI();
  announceRoiSummary();
  if (activeRenderer) activeRenderer.rebuildGroups();
}

function setFinish(finishId) {
  if (!FINISH_SPECS[finishId] || state.finish === finishId) return;
  state.finish = finishId;
  updateUI();
  if (activeRenderer) activeRenderer.setFinish();
}

function bindRadioGroupKeyboard(containerSelector, itemSelector, onSelect) {
  const container = document.querySelector(containerSelector);
  if (!container) return;
  const items = Array.from(container.querySelectorAll(itemSelector));
  items.forEach((btn, idx) => {
    btn.addEventListener('keydown', (e) => {
      let nextIdx = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextIdx = (idx + 1) % items.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        nextIdx = (idx - 1 + items.length) % items.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = items.length - 1;
      }
      if (nextIdx === null) return;
      e.preventDefault();
      onSelect(items[nextIdx]);
      items[nextIdx].focus();
    });
  });
}

function bindEvents() {
  // Group-head cards (click + WAI-ARIA arrow/Home/End navigation)
  document.querySelectorAll('.tier-card').forEach((btn) => {
    btn.addEventListener('click', () => setGroups(Number(btn.dataset.groups)));
  });
  bindRadioGroupKeyboard('.group-grid', '.tier-card', (el) => setGroups(Number(el.dataset.groups)));

  // Linked equipment tier dropdown in ROI section
  document.getElementById('tierSelect').addEventListener('change', (e) => {
    setGroups(Number(e.target.value));
  });

  // Chassis finish swatches (click + WAI-ARIA arrow/Home/End navigation)
  document.querySelectorAll('.swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => setFinish(btn.dataset.finish));
  });
  bindRadioGroupKeyboard('.swatch-grid', '.swatch-btn', (el) => setFinish(el.dataset.finish));

  // Currency switcher
  document.querySelectorAll('.curr-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.currency;
      if (!CURRENCIES[code] || state.currency === code) return;
      state.currency = code;
      updateUI();
      announceRoiSummary();
      showToast(`Currency updated to ${code} (${CURRENCIES[code].symbol}).`);
    });
  });

  // Daily cups slider & numeric input (preserve in-progress typing while focused)
  const cupsRange = document.getElementById('dailyCupsInput');
  const cupsNum = document.getElementById('dailyCupsNum');
  cupsRange.addEventListener('input', () => {
    state.dailyCups = Number(cupsRange.value);
    updateUI();
  });
  cupsRange.addEventListener('change', announceRoiSummary);

  cupsNum.addEventListener('input', () => {
    const raw = cupsNum.value.trim();
    if (raw === '') return;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed >= 50 && parsed <= 600) {
      state.dailyCups = parsed;
      updateUI();
    }
  });

  const commitDailyCupsNum = () => {
    const raw = cupsNum.value.trim();
    const parsed = Number.parseInt(raw, 10);
    const nextVal = Number.isFinite(parsed) ? Math.max(50, Math.min(600, parsed)) : state.dailyCups;
    state.dailyCups = nextVal;
    cupsNum.value = String(nextVal);
    updateUI();
    announceRoiSummary();
  };
  cupsNum.addEventListener('change', commitDailyCupsNum);
  cupsNum.addEventListener('blur', commitDailyCupsNum);
  cupsNum.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      commitDailyCupsNum();
    }
  });

  // Drink price, bean cost, shot dose sliders
  const drinkPriceInput = document.getElementById('drinkPriceInput');
  drinkPriceInput.addEventListener('input', (e) => {
    state.drinkPriceUsd = Number(e.target.value);
    updateUI();
  });
  drinkPriceInput.addEventListener('change', announceRoiSummary);

  const beanCostInput = document.getElementById('beanCostInput');
  beanCostInput.addEventListener('input', (e) => {
    state.beanCostUsd = Number(e.target.value);
    updateUI();
  });
  beanCostInput.addEventListener('change', announceRoiSummary);

  const gramsShotInput = document.getElementById('gramsShotInput');
  gramsShotInput.addEventListener('input', (e) => {
    state.gramsPerShot = Number(e.target.value);
    updateUI();
  });
  gramsShotInput.addEventListener('change', announceRoiSummary);

  // Reset ROI calculator defaults
  document.getElementById('resetDefaultsBtn').addEventListener('click', () => {
    const groupsChanged = state.groups !== DEFAULTS.groups;
    state.dailyCups = DEFAULTS.dailyCups;
    state.drinkPriceUsd = DEFAULTS.drinkPriceUsd;
    state.beanCostUsd = DEFAULTS.beanCostUsd;
    state.gramsPerShot = DEFAULTS.gramsPerShot;
    state.groups = DEFAULTS.groups;
    updateUI();
    announceRoiSummary();
    if (groupsChanged && activeRenderer) activeRenderer.rebuildGroups();
    showToast('Calculator parameters reset to specialty cafe baseline.');
  });

  // Viewport HUD controls
  const autoRotateBtn = document.getElementById('autoRotateBtn');
  autoRotateBtn.classList.toggle('is-active', state.autoRotate);
  autoRotateBtn.setAttribute('aria-pressed', String(state.autoRotate));
  autoRotateBtn.addEventListener('click', () => {
    state.autoRotate = !state.autoRotate;
    autoRotateBtn.classList.toggle('is-active', state.autoRotate);
    autoRotateBtn.setAttribute('aria-pressed', String(state.autoRotate));
    if (activeRenderer) activeRenderer.setAutoRotate(state.autoRotate);
  });

  const pullShotBtn = document.getElementById('pullShotBtn');
  const pullShotLabel = document.getElementById('pullShotLabel');
  pullShotBtn.addEventListener('click', () => {
    state.extracting = !state.extracting;
    pullShotBtn.classList.toggle('is-active', state.extracting);
    pullShotBtn.setAttribute('aria-pressed', String(state.extracting));
    if (pullShotLabel) {
      pullShotLabel.textContent = state.extracting ? 'Stop Shot' : 'Pull Test Shot';
    }
  });

  const setCamActive = (preset) => {
    document.querySelectorAll('.cam-btn').forEach((btn) => {
      const on = btn.dataset.cam === preset;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    if (activeRenderer) activeRenderer.setCameraPreset(preset);
  };

  document.querySelectorAll('.cam-btn').forEach((btn) => {
    btn.addEventListener('click', () => setCamActive(btn.dataset.cam));
  });

  document.getElementById('resetCamBtn').addEventListener('click', () => {
    setCamActive('hero');
  });

  // Export actions
  document.getElementById('exportJsonBtn').addEventListener('click', exportQuoteJson);
  document.getElementById('copySummaryBtn').addEventListener('click', copySpecSummary);
}

async function bootstrap() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    state.autoRotate = false;
  }

  bindEvents();
  updateUI();

  const canvas = document.getElementById('espressoCanvas');
  const shell = document.getElementById('viewportShell');
  const modeBadge = document.getElementById('renderModeBadge');

  const runtime = await loadThreeRuntime();
  if (runtime && runtime.THREE) {
    try {
      activeRenderer = initThreeScene(runtime, canvas, shell);
      modeBadge.textContent = `WebGL PBR · ${runtime.source}`;
      return;
    } catch (_webglErr) {
      // Fall through cleanly to Canvas 2D renderer on a fresh canvas node
    }
  }

  const freshCanvas = canvas.cloneNode(false);
  canvas.replaceWith(freshCanvas);
  activeRenderer = initCanvas2DFallback(freshCanvas, shell);
  modeBadge.textContent = 'Studio 2D Fallback';
}

bootstrap();
