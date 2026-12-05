/**
 * NarrativeAtlas — Live Embeddable Chart Engine & Publication SVG Generator
 * Pure zero-dependency ESM module shared identically across Node tests,
 * index.html Embed Studio, and standalone embed.html iframe widgets.
 *
 * Supports 3 live chart types:
 *  - 'narrative-bars': Sector Narrative Rotation & 24h Relative Strength (bps)
 *  - 'survival-curve': Solana Launchpad Liquidity Survival by Age Cohort & DEX Venue
 *  - 'pool-ohlcv': Live Solana Pool 30D Price + Volume Sparkline & Liquidity Card
 *
 * Supports 3 editorial publication themes: 'sepia', 'light', 'dark'.
 * Mandatory attribution: "Data by CoinGecko API" (https://www.coingecko.com/en/api).
 */

import { ATTRIBUTION } from './coingecko-client.mjs';
import { formatCompactUsd, formatSignedBps, formatSignedPct } from './narrative-rotation.mjs';

export const EMBED_CHARTS = Object.freeze([
  { id: 'narrative-bars', label: 'Narrative Rotation & Spread (bps)' },
  { id: 'survival-curve', label: 'Launchpad Liquidity Survival Curve' },
  { id: 'pool-ohlcv', label: 'Solana Pool 30D OHLCV & Liquidity' },
]);

export const EMBED_THEMES = Object.freeze({
  sepia: {
    id: 'sepia',
    label: 'Editorial Sepia',
    bg: '#FBF8F3',
    cardBg: '#FFFFFF',
    border: '#DDD5C7',
    rule: '#E6DFD3',
    ink: '#18181B',
    muted: '#57534E',
    accent: '#9F1239',
    positive: '#0F766E',
    negative: '#9F1239',
    ochre: '#B45309',
    blue: '#1D4ED8',
    grid: '#EAE3D7',
    barTrack: '#F2ECE1',
    volumeFill: '#D6CCBC',
  },
  light: {
    id: 'light',
    label: 'Clean Light',
    bg: '#FFFFFF',
    cardBg: '#FFFFFF',
    border: '#E4E4E7',
    rule: '#E4E4E7',
    ink: '#111827',
    muted: '#6B7280',
    accent: '#9F1239',
    positive: '#0F766E',
    negative: '#BE123C',
    ochre: '#B45309',
    blue: '#1D4ED8',
    grid: '#F3F4F6',
    barTrack: '#F4F4F5',
    volumeFill: '#D4D4D8',
  },
  dark: {
    id: 'dark',
    label: 'Midnight Dark',
    bg: '#141519',
    cardBg: '#1C1E24',
    border: '#2D303A',
    rule: '#2A2D37',
    ink: '#F4F4F5',
    muted: '#A1A1AA',
    accent: '#FB7185',
    positive: '#2DD4BF',
    negative: '#FB7185',
    ochre: '#FBBF24',
    blue: '#60A5FA',
    grid: '#252831',
    barTrack: '#252832',
    volumeFill: '#3F4454',
  },
});

export function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getThemePalette(themeId) {
  return EMBED_THEMES[themeId] || EMBED_THEMES.sepia;
}

export function buildEmbedUrl({
  baseUrl = 'https://ngrey9.github.io/nhannt-studio/demos/narrative-atlas/embed.html',
  chart = 'narrative-bars',
  theme = 'sepia',
  threshold = 25000,
  pool = '',
  live = true,
} = {}) {
  const validChart = EMBED_CHARTS.some((c) => c.id === chart) ? chart : 'narrative-bars';
  const validTheme = EMBED_THEMES[theme] ? theme : 'sepia';
  const params = new URLSearchParams();
  params.set('chart', validChart);
  params.set('theme', validTheme);
  if (validChart === 'survival-curve' && Number.isFinite(Number(threshold))) {
    params.set('threshold', String(Number(threshold)));
  }
  if (validChart === 'pool-ohlcv' && pool && String(pool).trim()) {
    params.set('pool', String(pool).trim());
  }
  if (!live) {
    params.set('live', '0');
  }
  return `${baseUrl}?${params.toString()}`;
}

export function parseEmbedParams(searchString = '') {
  const raw = String(searchString || '').replace(/^\?/, '');
  const params = new URLSearchParams(raw);
  const chartRaw = params.get('chart') || 'narrative-bars';
  const themeRaw = params.get('theme') || 'sepia';
  const thresholdRaw = Number(params.get('threshold') || 25000);
  const pool = (params.get('pool') || '').trim();
  const live = params.get('live') !== '0';

  return {
    chart: EMBED_CHARTS.some((c) => c.id === chartRaw) ? chartRaw : 'narrative-bars',
    theme: EMBED_THEMES[themeRaw] ? themeRaw : 'sepia',
    threshold: Number.isFinite(thresholdRaw) && thresholdRaw > 0 ? thresholdRaw : 25000,
    pool,
    live,
  };
}

export function buildIframeSnippet({
  baseUrl = 'https://ngrey9.github.io/nhannt-studio/demos/narrative-atlas/embed.html',
  chart = 'narrative-bars',
  theme = 'sepia',
  threshold = 25000,
  pool = '',
  width = 680,
  height = 440,
  live = true,
} = {}) {
  const src = buildEmbedUrl({ baseUrl, chart, theme, threshold, pool, live });
  const chartLabel = EMBED_CHARTS.find((c) => c.id === chart)?.label || 'NarrativeAtlas Chart';
  const safeW = Math.max(320, Math.min(1400, Number(width) || 680));
  const safeH = Math.max(280, Math.min(900, Number(height) || 440));
  return `<iframe src="${escapeXml(src)}" title="NarrativeAtlas — ${escapeXml(chartLabel)} (Data by CoinGecko API)" width="${safeW}" height="${safeH}" style="border:1px solid #DDD5C7;border-radius:6px;max-width:100%;display:block;" loading="lazy"></iframe>`;
}

function formatShortDate(iso) {
  const d = new Date(iso || Date.now());
  if (Number.isNaN(d.getTime())) return 'Live';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function renderHeaderFooter({ width, height, palette, kicker, title, subtitle, asOfIso, showFooter = true }) {
  const dateStr = formatShortDate(asOfIso);
  const header = `
    <rect x="0" y="0" width="${width}" height="${height}" fill="${palette.bg}" rx="6"/>
    <rect x="0" y="0" width="${width}" height="4" fill="${palette.accent}"/>
    <text x="24" y="28" font-family="'Inter', -apple-system, BlinkMacSystemFont, sans-serif" font-size="10" font-weight="700" letter-spacing="1.4" fill="${palette.accent}">${escapeXml(kicker.toUpperCase())}</text>
    <text x="${width - 24}" y="28" text-anchor="end" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="10" fill="${palette.muted}">AS OF ${escapeXml(dateStr.toUpperCase())}</text>
    <text x="24" y="54" font-family="'Newsreader', Georgia, 'Times New Roman', serif" font-size="21" font-weight="700" fill="${palette.ink}">${escapeXml(title)}</text>
    <text x="24" y="73" font-family="'Inter', -apple-system, BlinkMacSystemFont, sans-serif" font-size="12" fill="${palette.muted}">${escapeXml(subtitle)}</text>
    <line x1="24" y1="84" x2="${width - 24}" y2="84" stroke="${palette.rule}" stroke-width="1"/>
  `;
  const footerY = height - 16;
  const footer = showFooter
    ? `
    <line x1="24" y1="${height - 34}" x2="${width - 24}" y2="${height - 34}" stroke="${palette.rule}" stroke-width="1"/>
    <text x="24" y="${footerY}" font-family="'Inter', -apple-system, BlinkMacSystemFont, sans-serif" font-size="10.5" font-weight="600" fill="${palette.muted}">NarrativeAtlas · Solana Long-Tail Observatory</text>
    <a href="${escapeXml(ATTRIBUTION.url)}" target="_blank" rel="noopener noreferrer">
      <text x="${width - 24}" y="${footerY}" text-anchor="end" font-family="'Inter', -apple-system, BlinkMacSystemFont, sans-serif" font-size="10.5" font-weight="600" fill="${palette.accent}">${escapeXml(ATTRIBUTION.label)} ↗</text>
    </a>
  `
    : '';
  return { header, footer };
}

/**
 * Generates publication-grade standalone SVG markup for any of the 3 live embed chart types.
 */
export function renderEmbedSvg({
  chart = 'narrative-bars',
  theme = 'sepia',
  width = 680,
  height = 420,
  showFooter = true,
  narrativeReport = null,
  survivalReport = null,
  poolSeries = null,
} = {}) {
  const palette = getThemePalette(theme);
  const w = Math.max(460, Number(width) || 680);
  const h = Math.max(300, Number(height) || 420);
  const footPad = showFooter ? 46 : 16;

  if (chart === 'narrative-bars') {
    const sectors = [...(narrativeReport?.sectors || [])]
      .sort((a, b) => b.relativeStrengthBps - a.relativeStrengthBps)
      .slice(0, 8);
    const maxAbsBps = Math.max(300, ...sectors.map((s) => Math.abs(s.relativeStrengthBps || 0)));
    const { header, footer } = renderHeaderFooter({
      width: w,
      height: h,
      palette,
      kicker: `Narrative Rotation · ${narrativeReport?.rotationRegime || 'Live Market'}`,
      title: 'Crypto Sector 24h Relative Strength vs Median (bps)',
      subtitle: `Market cap share & 24h spread across ${sectors.length} CoinGecko sectors · Rotation Index ${narrativeReport?.rotationScore ?? 0}`,
      asOfIso: narrativeReport?.asOfIso,
      showFooter,
    });

    const labelColW = 148;
    const rightMetaW = 128;
    const chartLeft = 24 + labelColW;
    const chartRight = w - 24 - rightMetaW;
    const chartW = Math.max(120, chartRight - chartLeft);
    const zeroX = chartLeft + chartW / 2;
    const topY = 104;
    const bottomY = h - footPad;
    const rowH = sectors.length ? Math.min(34, (bottomY - topY) / sectors.length) : 30;

    const bars = sectors
      .map((s, idx) => {
        const y = topY + idx * rowH;
        const barH = Math.max(12, rowH - 11);
        const barY = y + (rowH - barH) / 2;
        const bps = Number(s.relativeStrengthBps || 0);
        const halfW = (chartW / 2) - 8;
        const barW = Math.max(2, (Math.abs(bps) / maxAbsBps) * halfW);
        const barX = bps >= 0 ? zeroX : zeroX - barW;
        const fill = bps >= 0 ? palette.positive : palette.negative;

        return `
          <text x="24" y="${y + rowH * 0.64}" font-family="'Inter', sans-serif" font-size="11.5" font-weight="600" fill="${palette.ink}">${escapeXml(s.shortName)}</text>
          <rect x="${chartLeft}" y="${barY}" width="${chartW}" height="${barH}" fill="${palette.barTrack}" rx="2"/>
          <rect x="${barX.toFixed(1)}" y="${barY}" width="${barW.toFixed(1)}" height="${barH}" fill="${fill}" rx="2"/>
          <text x="${chartRight + 10}" y="${y + rowH * 0.64}" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600" fill="${fill}">${escapeXml(formatSignedBps(bps))}</text>
          <text x="${w - 24}" y="${y + rowH * 0.64}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="10.5" fill="${palette.muted}">${s.marketCapSharePct.toFixed(1)}%</text>
        `;
      })
      .join('');

    const body = `
      <text x="${chartLeft}" y="97" font-family="'JetBrains Mono', monospace" font-size="9.5" fill="${palette.muted}">LAGGING MEDIAN</text>
      <text x="${zeroX}" y="97" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="600" fill="${palette.muted}">0 bps (MEDIAN)</text>
      <text x="${chartRight}" y="97" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="9.5" fill="${palette.muted}">OUTPERFORMING</text>
      <text x="${w - 24}" y="97" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="9.5" fill="${palette.muted}">SHARE</text>
      <line x1="${zeroX.toFixed(1)}" y1="102" x2="${zeroX.toFixed(1)}" y2="${bottomY}" stroke="${palette.muted}" stroke-width="1" stroke-dasharray="3,3"/>
      ${bars}
    `;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Crypto Sector Narrative Rotation Chart — Data by CoinGecko API">${header}${body}${footer}</svg>`;
  }

  if (chart === 'survival-curve') {
    const thresh = survivalReport?.thresholdUsd || 25_000;
    const threshLabel = thresh >= 1_000_000 ? `$${(thresh / 1e6).toFixed(1)}M` : `$${Math.round(thresh / 1000)}K`;
    const cohorts = survivalReport?.byCohort || [];
    const venues = (survivalReport?.byVenue || []).filter((v) => v.venue !== 'Other' && v.poolCount > 0);
    const { header, footer } = renderHeaderFooter({
      width: w,
      height: h,
      palette,
      kicker: `Solana On-Chain Cohort Study · n=${survivalReport?.overall?.poolCount || 0} Pools`,
      title: `Launchpad Liquidity Survival Rate (≥ ${threshLabel} Reserve)`,
      subtitle: 'Empirical retention across pool lifecycle age cohorts & major Solana DEX venues',
      asOfIso: survivalReport?.asOfIso,
      showFooter,
    });

    // Left panel: Age Cohort survival bars; Right panel: DEX Venue retention bars
    const splitX = Math.round(w * 0.52);
    const chartTop = 114;
    const chartBottom = h - (showFooter ? 74 : 44);
    const plotH = Math.max(110, chartBottom - chartTop);

    // Y gridlines on left cohort chart
    const yTicks = [0, 25, 50, 75, 100];
    const gridLines = yTicks
      .map((tick) => {
        const y = chartBottom - (tick / 100) * plotH;
        return `
          <line x1="48" y1="${y.toFixed(1)}" x2="${splitX - 24}" y2="${y.toFixed(1)}" stroke="${palette.grid}" stroke-width="1"/>
          <text x="42" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="9.5" fill="${palette.muted}">${tick}%</text>
        `;
      })
      .join('');

    const cohortAreaW = Math.max(120, splitX - 24 - 56);
    const slotW = cohorts.length ? cohortAreaW / cohorts.length : 50;
    const cohortColors = [palette.negative, palette.ochre, palette.blue, palette.positive];

    const cohortBars = cohorts
      .map((c, idx) => {
        const cx = 56 + idx * slotW + slotW / 2;
        const barW = Math.min(44, slotW * 0.56);
        const pct = Math.max(0, Math.min(100, c.survivalRatePct || 0));
        const barH = Math.max(2, (pct / 100) * plotH);
        const y = chartBottom - barH;
        const fill = cohortColors[idx % cohortColors.length];
        return `
          <rect x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" fill="${fill}" rx="2"/>
          <text x="${cx.toFixed(1)}" y="${Math.max(chartTop - 4, y - 6).toFixed(1)}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="${palette.ink}">${pct.toFixed(0)}%</text>
          <text x="${cx.toFixed(1)}" y="${chartBottom + 16}" text-anchor="middle" font-family="'Inter', sans-serif" font-size="10.5" font-weight="600" fill="${palette.ink}">${escapeXml(c.cohortId)}</text>
          <text x="${cx.toFixed(1)}" y="${chartBottom + 29}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="9.5" fill="${palette.muted}">n=${c.poolCount}</text>
        `;
      })
      .join('');

    // Right panel: Venue horizontal retention bars
    const vLeft = splitX + 12;
    const vBarLeft = vLeft + 74;
    const vBarW = Math.max(80, w - 24 - vBarLeft - 46);
    const venueColors = {
      Orca: palette.positive,
      Meteora: palette.blue,
      Raydium: palette.ochre,
      PumpSwap: palette.negative,
    };

    const venueRows = venues
      .map((v, idx) => {
        const rowY = chartTop + 14 + idx * 46;
        const fillW = Math.max(2, (Math.min(100, v.survivalRatePct || 0) / 100) * vBarW);
        const fill = venueColors[v.venue] || palette.accent;
        return `
          <text x="${vLeft}" y="${rowY + 11}" font-family="'Inter', sans-serif" font-size="11.5" font-weight="700" fill="${palette.ink}">${escapeXml(v.venue)}</text>
          <text x="${vLeft}" y="${rowY + 24}" font-family="'JetBrains Mono', monospace" font-size="9.5" fill="${palette.muted}">med ${escapeXml(formatCompactUsd(v.medianReserveUsd))}</text>
          <rect x="${vBarLeft}" y="${rowY + 2}" width="${vBarW}" height="14" fill="${palette.barTrack}" rx="2"/>
          <rect x="${vBarLeft}" y="${rowY + 2}" width="${fillW.toFixed(1)}" height="14" fill="${fill}" rx="2"/>
          <text x="${w - 24}" y="${rowY + 13}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="${fill}">${v.survivalRatePct.toFixed(0)}%</text>
        `;
      })
      .join('');

    const body = `
      <text x="48" y="102" font-family="'Inter', sans-serif" font-size="10" font-weight="700" letter-spacing="0.8" fill="${palette.muted}">BY POOL AGE COHORT</text>
      <text x="${vLeft}" y="102" font-family="'Inter', sans-serif" font-size="10" font-weight="700" letter-spacing="0.8" fill="${palette.muted}">BY SOLANA DEX VENUE</text>
      <line x1="${splitX - 6}" y1="94" x2="${splitX - 6}" y2="${h - 46}" stroke="${palette.rule}" stroke-width="1"/>
      ${gridLines}
      ${cohortBars}
      ${venueRows}
    `;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Solana Launchpad Liquidity Survival Chart — Data by CoinGecko API">${header}${body}${footer}</svg>`;
  }

  // Default 3rd type: 'pool-ohlcv'
  const series = poolSeries || {};
  const candles = Array.isArray(series.candles) ? series.candles : [];
  const poolName = series.name || 'SOL / USDC';
  const venue = series.venue || 'Orca';
  const lastCandle = candles[candles.length - 1] || null;
  const firstCandle = candles[0] || null;
  const latestPrice = Number(series.priceUsd || lastCandle?.close || 0);
  const periodChangePct =
    firstCandle && firstCandle.close > 0 && lastCandle
      ? ((lastCandle.close - firstCandle.close) / firstCandle.close) * 100
      : Number(series.priceChange24h || 0);
  const priceStr =
    latestPrice >= 1
      ? `$${latestPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : latestPrice > 0
        ? `$${latestPrice.toPrecision(4)}`
        : '$0.00';

  const { header, footer } = renderHeaderFooter({
    width: w,
    height: h,
    palette,
    kicker: `Solana Pool 30D Telemetry · ${venue}`,
    title: `${poolName} — ${priceStr} (${formatSignedPct(periodChangePct)})`,
    subtitle: `Reserve ${formatCompactUsd(series.reserveUsd || 0)} · 24h Vol ${formatCompactUsd(series.volume24h || 0)} · Address ${(series.address || '').slice(0, 6)}…${(series.address || '').slice(-4)}`,
    asOfIso: series.asOfIso,
    showFooter,
  });

  const left = 56;
  const right = w - 24;
  const plotW = Math.max(160, right - left);
  const priceTop = 104;
  const priceBottom = h - (showFooter ? 104 : 78);
  const priceH = Math.max(90, priceBottom - priceTop);
  const volTop = priceBottom + 12;
  const volBottom = h - (showFooter ? 52 : 24);
  const volH = Math.max(30, volBottom - volTop);

  const closes = candles.map((c) => c.close).filter((v) => Number.isFinite(v));
  const vols = candles.map((c) => c.volume).filter((v) => Number.isFinite(v));
  const minP = closes.length ? Math.min(...closes) : 0;
  const maxP = closes.length ? Math.max(...closes) : 1;
  const pSpan = maxP - minP || Math.max(maxP * 0.05, 1e-6);
  const maxV = vols.length ? Math.max(...vols, 1) : 1;

  const lineColor = periodChangePct >= 0 ? palette.positive : palette.negative;

  const points = candles.map((c, i) => {
    const x = candles.length > 1 ? left + (i / (candles.length - 1)) * plotW : left + plotW / 2;
    const y = priceBottom - ((c.close - minP) / pSpan) * priceH;
    return { x, y, c };
  });

  const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    points.length > 1
      ? `M ${points[0].x.toFixed(1)} ${priceBottom} ` +
        points.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
        ` L ${points[points.length - 1].x.toFixed(1)} ${priceBottom} Z`
      : '';

  const volBars = candles
    .map((c, i) => {
      const slot = candles.length ? plotW / candles.length : 10;
      const bw = Math.max(2, slot * 0.66);
      const x = left + i * slot + (slot - bw) / 2;
      const bh = Math.max(1, (Math.max(0, c.volume) / maxV) * volH);
      const y = volBottom - bh;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${palette.volumeFill}" rx="1"/>`;
    })
    .join('');

  const pLabels = [maxP, minP + pSpan / 2, minP]
    .map((val, idx) => {
      const y = priceTop + (idx / 2) * priceH;
      const txt = val >= 1 ? `$${val.toFixed(2)}` : `$${val.toPrecision(3)}`;
      return `
        <line x1="${left}" y1="${y.toFixed(1)}" x2="${right}" y2="${y.toFixed(1)}" stroke="${palette.grid}" stroke-width="1"/>
        <text x="${left - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="9.5" fill="${palette.muted}">${escapeXml(txt)}</text>
      `;
    })
    .join('');

  const firstDate = firstCandle ? formatShortDate(firstCandle.timestamp) : '';
  const lastDate = lastCandle ? formatShortDate(lastCandle.timestamp) : '';
  const lastPt = points[points.length - 1];

  const body = `
    ${pLabels}
    ${areaPath ? `<path d="${areaPath}" fill="${lineColor}" fill-opacity="0.11"/>` : ''}
    ${polyline ? `<polyline points="${polyline}" fill="none" stroke="${lineColor}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
    ${lastPt ? `<circle cx="${lastPt.x.toFixed(1)}" cy="${lastPt.y.toFixed(1)}" r="3.6" fill="${lineColor}" stroke="${palette.bg}" stroke-width="1.5"/>` : ''}
    <text x="${left}" y="${volTop + 8}" font-family="'JetBrains Mono', monospace" font-size="9" fill="${palette.muted}">DAILY VOLUME (MAX ${escapeXml(formatCompactUsd(maxV))})</text>
    ${volBars}
    <text x="${left}" y="${volBottom + 13}" font-family="'JetBrains Mono', monospace" font-size="9.5" fill="${palette.muted}">${escapeXml(firstDate)}</text>
    <text x="${right}" y="${volBottom + 13}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="9.5" fill="${palette.muted}">${escapeXml(lastDate)}</text>
  `;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Solana Pool 30D Price and Volume Chart — Data by CoinGecko API">${header}${body}${footer}</svg>`;
}
