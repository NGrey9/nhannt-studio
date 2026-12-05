/**
 * RangeForge LP — Crisp Vector SVG Charting Library (Zero External Dependencies)
 *
 * Every chart renders crisp vector lines, shaded range zones, tabular numeric axes,
 * and an embedded "Data by CoinGecko API" watermark so exported screenshots & frames
 * always carry clear attribution.
 */

function fmtUsdShort(n) {
  if (!Number.isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs === 0) return '$0';
  const sign = n < 0 ? '-' : '';
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e4) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  if (abs >= 100) return `${sign}$${abs.toFixed(0)}`;
  if (abs >= 1) return `${sign}$${abs.toFixed(2)}`;
  if (abs >= 0.01) return `${sign}$${abs.toFixed(4)}`;
  return `${sign}$${abs.toExponential(2)}`;
}

function fmtPct(n, digits = 1) {
  if (!Number.isFinite(n)) return '—';
  return `${n >= 0 ? '+' : ''}${n.toFixed(digits)}%`;
}

function fmtDateShort(tsSec) {
  const d = new Date(tsSec * 1000);
  const mo = d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const day = d.getUTCDate();
  return `${mo} ${day}`;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function linePath(points) {
  if (!points.length) return '';
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
}

/**
 * 1. CLMM Historical OHLCV Replay Equity Curve (Net LP vs HODL vs Price In-Range Band)
 */
export function renderLpReplayChart(backtest) {
  const W = 820;
  const H = 290;
  const pad = { top: 22, right: 64, bottom: 32, left: 66 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const curve = backtest.equityCurve || [];
  if (curve.length < 2) return '<div class="card-sub">Insufficient OHLCV bars</div>';

  const vals = curve.flatMap((d) => [d.netLpEquityUsd, d.hodlUsd, d.lpPrincipalUsd]);
  let minY = Math.min(...vals);
  let maxY = Math.max(...vals);
  const spread = Math.max(1, maxY - minY);
  minY -= spread * 0.08;
  maxY += spread * 0.08;

  const maxFee = Math.max(1, ...curve.map((d) => d.cumulativeFeesUsd));

  const xOf = (i) => pad.left + (i / (curve.length - 1)) * plotW;
  const yOf = (v) => pad.top + ((maxY - v) / (maxY - minY)) * plotH;
  const yFeeOf = (f) => pad.top + plotH - (f / maxFee) * (plotH * 0.34);

  // Shade out-of-range intervals in subtle crimson
  const oorRects = [];
  for (let i = 0; i < curve.length; i++) {
    if (curve[i].inRangeFrac < 0.05) {
      const x1 = xOf(Math.max(0, i - 0.5));
      const x2 = xOf(Math.min(curve.length - 1, i + 0.5));
      oorRects.push(
        `<rect x="${x1.toFixed(1)}" y="${pad.top}" width="${Math.max(2, x2 - x1).toFixed(
          1
        )}" height="${plotH}" fill="rgba(239,68,68,0.10)"/>`
      );
    }
  }

  // Horizontal grid + Y labels
  const gridLines = [];
  for (let t = 0; t <= 4; t++) {
    const val = minY + ((maxY - minY) * t) / 4;
    const y = yOf(val);
    gridLines.push(
      `<line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(
        1
      )}" stroke="#1e2f4d" stroke-width="1" stroke-dasharray="3,4"/>`,
      `<text x="${pad.left - 8}" y="${(y + 4).toFixed(
        1
      )}" text-anchor="end" fill="#94a3b8" font-size="10" font-family="ui-monospace, monospace">${fmtUsdShort(
        val
      )}</text>`
    );
  }

  // Right-axis labels for cumulative fees
  for (const frac of [0, 0.5, 1]) {
    const fVal = maxFee * frac;
    const y = yFeeOf(fVal);
    gridLines.push(
      `<text x="${W - pad.right + 8}" y="${(y + 3).toFixed(
        1
      )}" text-anchor="start" fill="#10b981" font-size="9.5" font-family="ui-monospace, monospace">+${fmtUsdShort(
        fVal
      )}</text>`
    );
  }

  // X axis date labels
  const xLabels = [];
  const tickCount = Math.min(6, curve.length);
  for (let k = 0; k < tickCount; k++) {
    const idx = Math.round((k / Math.max(1, tickCount - 1)) * (curve.length - 1));
    const x = xOf(idx);
    xLabels.push(
      `<text x="${x.toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#64748b" font-size="10" font-family="ui-monospace, monospace">${fmtDateShort(
        curve[idx].ts
      )}</text>`
    );
  }

  const feePts = curve.map((d, i) => [xOf(i), yFeeOf(d.cumulativeFeesUsd)]);
  const feeArea = `${linePath(feePts)} L${xOf(curve.length - 1).toFixed(1)},${(
    pad.top + plotH
  ).toFixed(1)} L${pad.left},${(pad.top + plotH).toFixed(1)} Z`;

  const hodlPath = linePath(curve.map((d, i) => [xOf(i), yOf(d.hodlUsd)]));
  const principalPath = linePath(curve.map((d, i) => [xOf(i), yOf(d.lpPrincipalUsd)]));
  const netLpPath = linePath(curve.map((d, i) => [xOf(i), yOf(d.netLpEquityUsd)]));

  // Rebalance markers
  const rebalMarkers = curve
    .map((d, i) =>
      d.rebalanced
        ? `<circle cx="${xOf(i).toFixed(1)}" cy="${yOf(d.netLpEquityUsd).toFixed(
            1
          )}" r="4.2" fill="#ef4444" stroke="#080e1a" stroke-width="1.5"/>`
        : ''
    )
    .join('');

  // Initial capital reference line
  const capY = yOf(backtest.config.capitalUsd);
  const capLine =
    capY >= pad.top && capY <= pad.top + plotH
      ? `<line x1="${pad.left}" y1="${capY.toFixed(1)}" x2="${W - pad.right}" y2="${capY.toFixed(
          1
        )}" stroke="#475569" stroke-width="1" stroke-dasharray="2,3"/>`
      : '';

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="CLMM Historical Equity Replay">
    <defs>
      <linearGradient id="feeGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#10b981" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#10b981" stop-opacity="0.02"/>
      </linearGradient>
    </defs>
    ${oorRects.join('')}
    ${gridLines.join('')}
    ${capLine}
    <path d="${feeArea}" fill="url(#feeGrad)"/>
    <path d="${linePath(feePts)}" fill="none" stroke="#10b981" stroke-width="1.4" stroke-opacity="0.8"/>
    <path d="${principalPath}" fill="none" stroke="#ef4444" stroke-width="1.3" stroke-dasharray="3,3" stroke-opacity="0.75"/>
    <path d="${hodlPath}" fill="none" stroke="#0ea5e9" stroke-width="2" stroke-dasharray="5,4"/>
    <path d="${netLpPath}" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
    ${rebalMarkers}
    ${xLabels.join('')}
    <text x="${W - pad.right}" y="14" text-anchor="end" fill="#64748b" font-size="9.5" font-family="ui-monospace, monospace">Right axis: Cumul. Fees | Red tint: Out-of-Range | Data by CoinGecko API</text>
  </svg>`;
}

/**
 * 2. CLMM Payoff V(P) & Exact Impermanent Loss (%) Curve
 */
export function renderPayoffIlChart(pos, curve, spotPrice) {
  const W = 820;
  const H = 290;
  const pad = { top: 20, right: 62, bottom: 32, left: 66 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const minP = curve[0].price;
  const maxP = curve[curve.length - 1].price;
  const vals = curve.flatMap((d) => [d.lpValueUsd, d.hodlSplitUsd]);
  const minV = Math.min(...vals) * 0.96;
  const maxV = Math.max(...vals) * 1.03;

  const minIl = Math.min(-5, ...curve.map((d) => d.ilVsSplitPct)) * 1.08;

  const xOf = (p) => pad.left + ((p - minP) / Math.max(1e-12, maxP - minP)) * plotW;
  const yVal = (v) => pad.top + ((maxV - v) / Math.max(1, maxV - minV)) * plotH;
  const yIl = (il) => pad.top + ((0 - il) / Math.max(1, 0 - minIl)) * (plotH * 0.92);

  const paX = Math.max(pad.left, Math.min(W - pad.right, xOf(pos.lowerPrice)));
  const pbX = Math.max(pad.left, Math.min(W - pad.right, xOf(pos.upperPrice)));
  const p0X = xOf(pos.entryPrice);
  const spotX = Math.max(pad.left, Math.min(W - pad.right, xOf(spotPrice || pos.entryPrice)));

  const grid = [];
  for (let t = 0; t <= 4; t++) {
    const v = minV + ((maxV - minV) * t) / 4;
    const y = yVal(v);
    grid.push(
      `<line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(
        1
      )}" stroke="#1e2f4d" stroke-width="1" stroke-dasharray="3,4"/>`,
      `<text x="${pad.left - 8}" y="${(y + 4).toFixed(
        1
      )}" text-anchor="end" fill="#94a3b8" font-size="10" font-family="ui-monospace, monospace">${fmtUsdShort(
        v
      )}</text>`
    );
  }

  for (const frac of [0, 0.5, 1]) {
    const il = minIl * frac;
    const y = yIl(il);
    grid.push(
      `<text x="${W - pad.right + 8}" y="${(y + 3).toFixed(
        1
      )}" text-anchor="start" fill="#f87171" font-size="9.5" font-family="ui-monospace, monospace">${il.toFixed(
        1
      )}%</text>`
    );
  }

  const xTicks = [];
  for (let t = 0; t <= 5; t++) {
    const p = minP + ((maxP - minP) * t) / 5;
    xTicks.push(
      `<text x="${xOf(p).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#64748b" font-size="10" font-family="ui-monospace, monospace">${fmtUsdShort(
        p
      )}</text>`
    );
  }

  const lpPath = linePath(curve.map((d) => [xOf(d.price), yVal(d.lpValueUsd)]));
  const hodlPath = linePath(curve.map((d) => [xOf(d.price), yVal(d.hodlSplitUsd)]));
  const ilPath = linePath(curve.map((d) => [xOf(d.price), yIl(d.ilVsSplitPct)]));

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="CLMM Payoff and Impermanent Loss Curve">
    <rect x="${paX.toFixed(1)}" y="${pad.top}" width="${Math.max(2, pbX - paX).toFixed(
      1
    )}" height="${plotH}" fill="rgba(245,158,11,0.09)"/>
    <line x1="${paX.toFixed(1)}" y1="${pad.top}" x2="${paX.toFixed(1)}" y2="${
      pad.top + plotH
    }" stroke="#f59e0b" stroke-width="1.3" stroke-dasharray="4,3"/>
    <line x1="${pbX.toFixed(1)}" y1="${pad.top}" x2="${pbX.toFixed(1)}" y2="${
      pad.top + plotH
    }" stroke="#f59e0b" stroke-width="1.3" stroke-dasharray="4,3"/>
    <line x1="${p0X.toFixed(1)}" y1="${pad.top}" x2="${p0X.toFixed(1)}" y2="${
      pad.top + plotH
    }" stroke="#94a3b8" stroke-width="1" stroke-dasharray="2,3"/>
    <line x1="${spotX.toFixed(1)}" y1="${pad.top}" x2="${spotX.toFixed(1)}" y2="${
      pad.top + plotH
    }" stroke="#10b981" stroke-width="1.5"/>
    ${grid.join('')}
    <path d="${ilPath}" fill="none" stroke="#ef4444" stroke-width="1.7" stroke-opacity="0.88"/>
    <path d="${hodlPath}" fill="none" stroke="#0ea5e9" stroke-width="2" stroke-dasharray="5,4"/>
    <path d="${lpPath}" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
    <text x="${paX.toFixed(1)}" y="${pad.top - 5}" text-anchor="middle" fill="#f59e0b" font-size="9.5" font-family="ui-monospace, monospace">Pa</text>
    <text x="${pbX.toFixed(1)}" y="${pad.top - 5}" text-anchor="middle" fill="#f59e0b" font-size="9.5" font-family="ui-monospace, monospace">Pb</text>
    <text x="${spotX.toFixed(1)}" y="${pad.top + 12}" text-anchor="middle" fill="#34d399" font-size="9.5" font-weight="700" font-family="ui-monospace, monospace">Spot</text>
    ${xTicks.join('')}
    <text x="${W - pad.right}" y="13" text-anchor="end" fill="#64748b" font-size="9.5" font-family="ui-monospace, monospace">Right axis: Exact IL (%) | Amber band: [Pa, Pb] | Data by CoinGecko API</text>
  </svg>`;
}

/**
 * 3. Cross-DEX Yield vs Impermanent Loss Bar Comparison
 */
export function renderCrossDexChart(rankedPools = []) {
  const top = rankedPools.slice(0, 6);
  const W = 820;
  const H = Math.max(195, 52 + top.length * 44);
  const pad = { top: 28, right: 245, bottom: 18, left: 215 };
  const plotW = W - pad.left - pad.right;

  if (!top.length) {
    return '<div class="card-sub">No qualifying pools for this token filter.</div>';
  }

  // Use log-damped scaling when APR spans orders of magnitude so bars remain cleanly distinguishable
  const maxApr = Math.max(25, ...top.map((p) => Math.max(0, p.estFeeAprPct)));
  const xScale = (v) => {
    const val = Math.max(0, v);
    if (maxApr > 400) {
      return (Math.log10(1 + val) / Math.log10(1 + maxApr)) * plotW;
    }
    return (val / maxApr) * plotW;
  };

  const rows = top
    .map((p, idx) => {
      const y = pad.top + idx * 44;
      const barW = Math.max(6, xScale(p.estFeeAprPct));
      const label = `${p.name} · ${p.dexName}`;
      const btNote = p.backtest7d
        ? `7D α: ${fmtPct(p.backtest7d.lpVsHodlPct, 2)}`
        : `Vol/TVL: ${p.volToTvl.toFixed(1)}x`;
      const aprStr = p.estFeeAprPct >= 1000 ? `${Math.round(p.estFeeAprPct).toLocaleString('en-US')}%` : `${p.estFeeAprPct.toFixed(1)}%`;
      return `
        <text x="${pad.left - 12}" y="${y + 13}" text-anchor="end" fill="#f1f5f9" font-size="11.5" font-weight="600">${esc(
        label.slice(0, 30)
      )}</text>
        <text x="${pad.left - 12}" y="${y + 27}" text-anchor="end" fill="#64748b" font-size="9.5" font-family="ui-monospace, monospace">TVL ${fmtUsdShort(
        p.tvlUsd
      )} · ${(p.feeRate * 100).toFixed(2)}% fee</text>
        <rect x="${pad.left}" y="${y + 5}" width="${plotW}" height="20" rx="4" fill="#0f1a2e"/>
        <rect x="${pad.left}" y="${y + 5}" width="${barW.toFixed(1)}" height="20" rx="4" fill="${
        p.dexColor
      }" fill-opacity="0.9"/>
        <text x="${(pad.left + plotW + 12).toFixed(1)}" y="${
        y + 19
      }" text-anchor="start" fill="#f1f5f9" font-size="11" font-weight="700" font-family="ui-monospace, monospace">${aprStr} APR</text>
        <text x="${W - 10}" y="${y + 19}" text-anchor="end" fill="${
        p.backtest7d && p.backtest7d.lpVsHodlPct < 0 ? '#f87171' : '#34d399'
      }" font-size="10.5" font-weight="600" font-family="ui-monospace, monospace">${btNote}</text>
      `;
    })
    .join('');

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cross-DEX Fee APR Comparison">
    <text x="${pad.left}" y="15" fill="#94a3b8" font-size="10" font-family="ui-monospace, monospace">Concentration-Adjusted Est. Fee APR (${maxApr > 400 ? 'Log Scale' : 'Linear Scale'})</text>
    <text x="${(pad.left + plotW + 12).toFixed(1)}" y="15" fill="#94a3b8" font-size="10" font-family="ui-monospace, monospace">EST. APR</text>
    <text x="${W - 10}" y="15" text-anchor="end" fill="#64748b" font-size="9.5" font-family="ui-monospace, monospace">7D ALPHA · Data by CoinGecko API</text>
    ${rows}
  </svg>`;
}

/**
 * 4. Strategy Backtester: Gross vs Net Realistic Equity vs Buy & Hold
 */
export function renderStrategyEquityChart(bt) {
  const W = 820;
  const H = 280;
  const pad = { top: 22, right: 24, bottom: 32, left: 66 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const curve = bt.equityCurve || [];
  if (curve.length < 2) return '';

  const vals = curve.flatMap((d) => [d.grossEquityUsd, d.netEquityUsd, d.buyHoldUsd]);
  let minY = Math.min(...vals);
  let maxY = Math.max(...vals);
  const spread = Math.max(10, maxY - minY);
  minY -= spread * 0.08;
  maxY += spread * 0.08;

  const xOf = (i) => pad.left + (i / (curve.length - 1)) * plotW;
  const yOf = (v) => pad.top + ((maxY - v) / (maxY - minY)) * plotH;

  const grid = [];
  for (let t = 0; t <= 4; t++) {
    const v = minY + ((maxY - minY) * t) / 4;
    const y = yOf(v);
    grid.push(
      `<line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(
        1
      )}" stroke="#1e2f4d" stroke-width="1" stroke-dasharray="3,4"/>`,
      `<text x="${pad.left - 8}" y="${(y + 4).toFixed(
        1
      )}" text-anchor="end" fill="#94a3b8" font-size="10" font-family="ui-monospace, monospace">${fmtUsdShort(
        v
      )}</text>`
    );
  }

  // Shaded wedge between Gross and Net to highlight fee + slippage drag visually!
  const grossPts = curve.map((d, i) => [xOf(i), yOf(d.grossEquityUsd)]);
  const netPts = curve.map((d, i) => [xOf(i), yOf(d.netEquityUsd)]);
  const dragPoly = `${linePath(grossPts)} ${netPts
    .slice()
    .reverse()
    .map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`)
    .join(' ')} Z`;

  const bhPath = linePath(curve.map((d, i) => [xOf(i), yOf(d.buyHoldUsd)]));

  const xLabels = [];
  const ticks = Math.min(6, curve.length);
  for (let k = 0; k < ticks; k++) {
    const idx = Math.round((k / Math.max(1, ticks - 1)) * (curve.length - 1));
    xLabels.push(
      `<text x="${xOf(idx).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#64748b" font-size="10" font-family="ui-monospace, monospace">${fmtDateShort(
        curve[idx].ts
      )}</text>`
    );
  }

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Gross vs Net Strategy Equity Curve">
    ${grid.join('')}
    <path d="${dragPoly}" fill="rgba(239,68,68,0.18)"/>
    <path d="${bhPath}" fill="none" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4,4"/>
    <path d="${linePath(grossPts)}" fill="none" stroke="#0ea5e9" stroke-width="2" stroke-dasharray="5,3"/>
    <path d="${linePath(netPts)}" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
    ${xLabels.join('')}
    <text x="${W - pad.right}" y="14" text-anchor="end" fill="#64748b" font-size="9.5" font-family="ui-monospace, monospace">Crimson wedge: Fee + AMM Slippage Drag | Data by CoinGecko API</text>
  </svg>`;
}

/**
 * 5. Gross-to-Net Friction Waterfall Chart (SVG)
 */
export function renderFrictionWaterfallChart(bt) {
  const s = bt.summary;
  const grossPnl = s.finalGrossEquityUsd - bt.config.capitalUsd;
  const netPnl = s.finalNetEquityUsd - bt.config.capitalUsd;

  const items = [
    { label: 'Gross PnL (0 Friction)', value: grossPnl, color: grossPnl >= 0 ? '#0ea5e9' : '#f87171' },
    { label: 'DEX Swap Fees', value: -s.totalFeeCostUsd, color: '#ef4444' },
    { label: 'AMM Slippage Impact', value: -s.totalSlippageCostUsd, color: '#f97316' },
    { label: 'Solana Priority Tx Fees', value: -s.totalTxFeeUsd, color: '#a855f7' },
    { label: 'Net Realized PnL', value: netPnl, color: netPnl >= 0 ? '#10b981' : '#ef4444' },
  ];

  const W = 560;
  const H = 235;
  const pad = { top: 28, right: 105, bottom: 18, left: 168 };
  const plotW = W - pad.left - pad.right;
  const maxPos = Math.max(10, ...items.map((x) => Math.max(0, x.value)));
  const maxNeg = Math.max(10, ...items.map((x) => Math.max(0, -x.value)));
  const hasPos = items.some((x) => x.value > 0);
  const zeroFrac = hasPos ? maxNeg / (maxNeg + maxPos) : 0.92;
  const clampedZeroFrac = Math.max(0.18, Math.min(0.92, zeroFrac));
  const zeroX = pad.left + plotW * clampedZeroFrac;
  const leftAvail = Math.max(12, zeroX - pad.left - 4);
  const rightAvail = Math.max(12, pad.left + plotW - zeroX - 4);

  const bars = items
    .map((it, idx) => {
      const y = pad.top + idx * 38;
      const isPos = it.value >= 0;
      const bw = isPos
        ? Math.max(2, (it.value / maxPos) * rightAvail)
        : Math.max(2, (Math.abs(it.value) / maxNeg) * leftAvail);
      const bx = isPos ? zeroX : zeroX - bw;
      return `
        <text x="${pad.left - 10}" y="${y + 16}" text-anchor="end" fill="#cbd5e1" font-size="11.5" font-weight="600">${esc(
        it.label
      )}</text>
        <rect x="${pad.left}" y="${y + 4}" width="${plotW}" height="18" rx="3" fill="#0d172a"/>
        <rect x="${bx.toFixed(1)}" y="${y + 4}" width="${bw.toFixed(1)}" height="18" rx="3" fill="${
        it.color
      }"/>
        <text x="${W - 10}" y="${y + 17}" text-anchor="end" fill="${
        it.color
      }" font-size="11.5" font-weight="700" font-family="ui-monospace, monospace">${
        it.value >= 0 ? '+' : '-'
      }$${Math.abs(it.value).toFixed(2)}</text>
      `;
    })
    .join('');

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Gross to Net Friction Waterfall">
    <line x1="${zeroX.toFixed(1)}" y1="${pad.top - 4}" x2="${zeroX.toFixed(1)}" y2="${
    H - pad.bottom
  }" stroke="#475569" stroke-width="1.2" stroke-dasharray="2,2"/>
    <text x="${pad.left}" y="15" fill="#94a3b8" font-size="10" font-family="ui-monospace, monospace">Execution Cost Breakdown (USD)</text>
    <text x="${W - 10}" y="15" text-anchor="end" fill="#64748b" font-size="9.5" font-family="ui-monospace, monospace">Data by CoinGecko API</text>
    ${bars}
  </svg>`;
}

/**
 * 6. Cross-Asset RWA Hedged Portfolio vs Unhedged Solana Equity Curve
 */
export function renderRwaHedgeChart(hedgeRes) {
  const W = 720;
  const H = 260;
  const pad = { top: 22, right: 20, bottom: 30, left: 62 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const curve = hedgeRes.equityCurve || [];
  if (curve.length < 2) return '';

  const vals = curve.flatMap((d) => [d.hedgedUsd, d.baselineUsd]);
  let minY = Math.min(...vals);
  let maxY = Math.max(...vals);
  const spread = Math.max(50, maxY - minY);
  minY -= spread * 0.08;
  maxY += spread * 0.08;

  const xOf = (i) => pad.left + (i / (curve.length - 1)) * plotW;
  const yOf = (v) => pad.top + ((maxY - v) / (maxY - minY)) * plotH;

  const grid = [];
  for (let t = 0; t <= 4; t++) {
    const v = minY + ((maxY - minY) * t) / 4;
    const y = yOf(v);
    grid.push(
      `<line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(
        1
      )}" stroke="#1e2f4d" stroke-width="1" stroke-dasharray="3,4"/>`,
      `<text x="${pad.left - 8}" y="${(y + 4).toFixed(
        1
      )}" text-anchor="end" fill="#94a3b8" font-size="10" font-family="ui-monospace, monospace">${fmtUsdShort(
        v
      )}</text>`
    );
  }

  const hedgedPts = curve.map((d, i) => [xOf(i), yOf(d.hedgedUsd)]);
  const basePts = curve.map((d, i) => [xOf(i), yOf(d.baselineUsd)]);

  const xLabels = [];
  const ticks = Math.min(6, curve.length);
  for (let k = 0; k < ticks; k++) {
    const idx = Math.round((k / Math.max(1, ticks - 1)) * (curve.length - 1));
    xLabels.push(
      `<text x="${xOf(idx).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#64748b" font-size="10" font-family="ui-monospace, monospace">${esc(
        curve[idx].date.slice(5)
      )}</text>`
    );
  }

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="RWA Hedged Portfolio vs Unhedged SOL">
    ${grid.join('')}
    <path d="${linePath(basePts)}" fill="none" stroke="#ef4444" stroke-width="2" stroke-dasharray="5,4"/>
    <path d="${linePath(hedgedPts)}" fill="none" stroke="#10b981" stroke-width="2.6"/>
    ${xLabels.join('')}
    <text x="${W - pad.right}" y="14" text-anchor="end" fill="#64748b" font-size="9.5" font-family="ui-monospace, monospace">30D Real Daily Closes | Data by CoinGecko API</text>
  </svg>`;
}
