/**
 * NarrativeAtlas — Editorial Data-Journalism Studio Controller (`index.html`)
 * Coordinates 3 cohesive sections:
 *  01 · Solana Launchpad Liquidity Survival Study
 *  02 · Live Sector Narrative Rotation & Auto-Written Weekly Research Note
 *  03 · Live Self-Updating Chart Embed Studio (embed.html + SVG/PNG export)
 */

import {
  fetchCoinGeckoCategories,
  fetchSolanaEcosystemMarkets,
  fetchSolanaPoolDetail,
  fetchSolanaPoolOhlcv,
  fetchSolanaSurvivalSample,
} from './analytics/coingecko-client.mjs';
import {
  CORE_VENUES,
  analyzeSurvivalStudy,
  normalizePool,
} from './analytics/survival-study.mjs';
import {
  analyzeNarrativeRotation,
  formatCompactUsd,
  formatSignedBps,
  formatSignedPct,
  generateEditorialNote,
} from './analytics/narrative-rotation.mjs';
import {
  buildEmbedUrl,
  buildIframeSnippet,
  escapeXml,
  renderEmbedSvg,
} from './analytics/embed-builder.mjs';

const PROD_EMBED_BASE = 'https://ngrey9.github.io/nhannt-studio/demos/narrative-atlas/embed.html';

const state = {
  snapshot: null,
  rawPools: [],
  categories: [],
  solanaLeaders: [],
  featuredOhlcv: {},
  asOfMs: Date.now(),
  dataOrigin: 'Verified Snapshot',

  // Optional in-memory BYOK credentials (never persisted)
  apiKey: '',
  apiTier: 'demo',

  // UI Filters & Mode
  activeTab: 'survival',
  survivalThreshold: 25_000,
  venueFilter: 'ALL',
  cohortFilter: 'ALL',
  poolSearch: '',
  narrativeChartMode: 'spread',

  // Studio controls
  studioChart: 'narrative-bars',
  studioTheme: 'sepia',
  studioThreshold: 25_000,
  studioPoolAddr: '',
  studioWidth: 680,
  studioHeight: 440,

  // Computed models
  survivalReport: null,
  narrativeReport: null,
  editorialNote: null,
};

// ---------- Helpers ----------
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.remove('is-visible'), 2600);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function markdownBoldToHtml(text) {
  return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

function formatAgeShort(hours) {
  if (!Number.isFinite(hours) || hours < 1) return `${Math.max(1, Math.round((hours || 0) * 60))}m`;
  if (hours < 48) return `${hours.toFixed(1)}h`;
  return `${Math.round(hours / 24)}d`;
}

function formatThreshLabel(val) {
  return val >= 1_000_000 ? `$${(val / 1e6).toFixed(1)}M` : `$${Math.round(val / 1000)}K`;
}

async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(successMsg);
  }
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportSvgString(svgMarkup, filename) {
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  downloadBlob(blob, filename);
  showToast(`Downloaded ${filename}`);
}

async function exportSvgAsPng(svgMarkup, width, height, filename) {
  const scale = 2;
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);
    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (pngBlob) {
      downloadBlob(pngBlob, filename);
      showToast(`Exported 2× Hi-Res PNG (${width * scale}×${height * scale})`);
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ---------- Recompute Analytics ----------
function recomputeAll() {
  state.survivalReport = analyzeSurvivalStudy(state.rawPools, {
    nowMs: state.asOfMs,
    thresholdUsd: state.survivalThreshold,
    deepThresholdUsd: 100_000,
  });

  state.narrativeReport = analyzeNarrativeRotation(state.categories, {
    asOfIso: new Date(state.asOfMs).toISOString(),
  });

  state.editorialNote = generateEditorialNote({
    survivalReport: state.survivalReport,
    narrativeReport: state.narrativeReport,
    solanaLeaders: state.solanaLeaders,
    asOfIso: new Date(state.asOfMs).toISOString(),
  });
}

// ---------- Render Masthead & Dateline ----------
function renderHeaderStatus() {
  const d = new Date(state.asOfMs);
  const dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).toUpperCase();
  const timeLabel = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' });

  document.getElementById('datelineDate').textContent = dateLabel;
  document.getElementById('datelineMeta').textContent =
    `${state.survivalReport.overall.poolCount} SOLANA POOLS · ${state.narrativeReport.sectors.length} NARRATIVES · UPDATED ${timeLabel} UTC`;

  const modeTag = state.apiKey ? `BYOK (${state.apiTier.toUpperCase()})` : 'Keyless Mode';
  document.getElementById('freshnessPill').textContent = `${state.dataOrigin} · ${modeTag}`;
}

// ---------- Render Section 01: Launchpad Survival Study ----------
function renderVenueMatrixSvg(report) {
  const w = 600;
  const h = 380;
  const curve = report.thresholdCurve || [];
  const venues = (report.byVenue || []).filter((v) => CORE_VENUES.includes(v.venue) && v.poolCount > 0);

  // Top half: Threshold Survival Sensitivity Curve (Fresh <24h vs Mature 7d+)
  const left = 54;
  const right = w - 24;
  const top = 36;
  const midBottom = 188;
  const plotW = right - left;
  const plotH = midBottom - top;

  const grid = [0, 25, 50, 75, 100]
    .map((tick) => {
      const y = midBottom - (tick / 100) * plotH;
      return `
        <line x1="${left}" y1="${y.toFixed(1)}" x2="${right}" y2="${y.toFixed(1)}" stroke="#EFE9DF" stroke-width="1"/>
        <text x="${left - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="10" fill="#57534E">${tick}%</text>
      `;
    })
    .join('');

  const xStart = left + 22;
  const xEnd = right - 22;
  const xSpan = Math.max(80, xEnd - xStart);
  const xForIdx = (i) => (curve.length > 1 ? xStart + (i / (curve.length - 1)) * xSpan : left + plotW / 2);
  const yForPct = (pct) => midBottom - (Math.max(0, Math.min(100, pct)) / 100) * plotH;

  const makeLine = (key, color, dashed = false) => {
    const pts = curve.map((pt, i) => `${xForIdx(i).toFixed(1)},${yForPct(pt[key]).toFixed(1)}`).join(' ');
    const dots = curve
      .map((pt, i) => {
        const cx = xForIdx(i);
        const cy = yForPct(pt[key]);
        return `
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4" fill="${color}" stroke="#FFFFFF" stroke-width="1.5"/>
          <text x="${cx.toFixed(1)}" y="${Math.max(top - 6, cy - 8).toFixed(1)}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" fill="${color}">${pt[key].toFixed(0)}%</text>
        `;
      })
      .join('');
    return `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.4" ${dashed ? 'stroke-dasharray="5,4"' : ''}/>${dots}`;
  };

  const xLabels = curve
    .map((pt, i) => {
      const x = xForIdx(i);
      return `<text x="${x.toFixed(1)}" y="${midBottom + 16}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" fill="#3F3F46">${escapeXml(formatThreshLabel(pt.thresholdUsd))}</text>`;
    })
    .join('');

  // Bottom half: Venue Median Reserve vs 24h Volume/Reserve Turnover Ledger
  const tableTop = 232;
  const venueColors = { Orca: '#0F766E', Meteora: '#1D4ED8', Raydium: '#B45309', PumpSwap: '#9F1239' };
  const rows = venues
    .map((v, idx) => {
      const y = tableTop + 28 + idx * 29;
      const c = venueColors[v.venue] || '#18181B';
      return `
        <line x1="20" y1="${y - 18}" x2="${w - 20}" y2="${y - 18}" stroke="#EFE9DF" stroke-width="1"/>
        <circle cx="28" cy="${y - 4}" r="4.5" fill="${c}"/>
        <text x="40" y="${y}" font-family="'Inter', sans-serif" font-size="12" font-weight="700" fill="#18181B">${escapeXml(v.venue)}</text>
        <text x="155" y="${y}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11.5" fill="#57534E">n=${v.poolCount}</text>
        <text x="275" y="${y}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="600" fill="#18181B">${escapeXml(formatCompactUsd(v.medianReserveUsd))}</text>
        <text x="385" y="${y}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" fill="${c}">${v.medianTurnover.toFixed(2)}×</text>
        <text x="480" y="${y}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11.5" fill="#57534E">${v.medianUniqueTraders.toLocaleString('en-US')}</text>
        <text x="${w - 20}" y="${y}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" fill="#0F766E">${v.deepSurvivalRatePct.toFixed(0)}%</text>
      `;
    })
    .join('');

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Liquidity Threshold Decay Curve and Solana DEX Venue Comparison">
      <rect x="0" y="0" width="${w}" height="${h}" fill="#FFFFFF"/>
      <text x="${left}" y="17" font-family="'Inter', sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.7" fill="#57534E">SURVIVAL RATE BY MINIMUM RESERVE THRESHOLD</text>
      <circle cx="${w - 220}" cy="13" r="4" fill="#0F766E"/><text x="${w - 212}" y="17" font-family="'Inter', sans-serif" font-size="10.5" font-weight="600" fill="#0F766E">7d+ Mature</text>
      <circle cx="${w - 118}" cy="13" r="4" fill="#9F1239"/><text x="${w - 110}" y="17" font-family="'Inter', sans-serif" font-size="10.5" font-weight="600" fill="#9F1239">&lt;24h Fresh</text>
      ${grid}
      ${makeLine('maturePct', '#0F766E', false)}
      ${makeLine('freshPct', '#9F1239', true)}
      ${xLabels}

      <text x="20" y="${tableTop - 4}" font-family="'Inter', sans-serif" font-size="10" font-weight="700" letter-spacing="0.8" fill="#57534E">VENUE</text>
      <text x="155" y="${tableTop - 4}" text-anchor="end" font-family="'Inter', sans-serif" font-size="10" font-weight="700" letter-spacing="0.8" fill="#57534E">SAMPLE</text>
      <text x="275" y="${tableTop - 4}" text-anchor="end" font-family="'Inter', sans-serif" font-size="10" font-weight="700" letter-spacing="0.8" fill="#57534E">MED. RESERVE</text>
      <text x="385" y="${tableTop - 4}" text-anchor="end" font-family="'Inter', sans-serif" font-size="10" font-weight="700" letter-spacing="0.8" fill="#57534E">TURNOVER</text>
      <text x="480" y="${tableTop - 4}" text-anchor="end" font-family="'Inter', sans-serif" font-size="10" font-weight="700" letter-spacing="0.8" fill="#57534E">TRADERS</text>
      <text x="${w - 20}" y="${tableTop - 4}" text-anchor="end" font-family="'Inter', sans-serif" font-size="10" font-weight="700" letter-spacing="0.8" fill="#57534E">≥$100K</text>
      <line x1="20" y1="${tableTop + 3}" x2="${w - 20}" y2="${tableTop + 3}" stroke="#18181B" stroke-width="1.5"/>
      ${rows}
    </svg>
  `;
}

function renderSurvivalSection() {
  const report = state.survivalReport;
  const hi = report.highlights;
  const tLabel = formatThreshLabel(report.thresholdUsd);

  document.getElementById('survivalHeadline').textContent =
    `Only ${hi.freshSurvivalPct}% of Fresh (<24h) Solana Pools Hold ${tLabel}+ Liquidity vs ${hi.matureSurvivalPct}% of 30d+ Survivors`;
  document.getElementById('survivalDek').textContent =
    `Live empirical study across ${report.overall.poolCount} deduplicated on-chain Solana pools spanning PumpSwap, Raydium, Meteora, and Orca. Toggle liquidity survival thresholds to inspect Day-1 attrition vs durable market venues.`;
  document.getElementById('fig1aSub').textContent =
    `Share of sampled Solana pools holding at least ${tLabel} in real reserve USD`;
  document.getElementById('thThresholdStatus').textContent = `≥ ${tLabel}`;

  // 4 Pull-quote KPI cards
  const kpiCards = [
    {
      label: 'Sampled Solana Pools',
      value: report.overall.poolCount.toLocaleString('en-US'),
      cls: '',
      accent: '',
      note: `${formatCompactUsd(report.overall.totalReserveUsd)} aggregate reserve · ${formatCompactUsd(report.overall.totalVolume24h)} 24h vol`,
    },
    {
      label: `<24h Fresh Survival (≥${tLabel})`,
      value: `${hi.freshSurvivalPct}%`,
      cls: 'is-negative',
      accent: 'accent-burgundy',
      note: `${Math.abs(hi.survivalGapPts).toFixed(1)} pts below established 30d+ venues`,
    },
    {
      label: `30d+ Survivor Rate (≥${tLabel})`,
      value: `${hi.matureSurvivalPct}%`,
      cls: 'is-positive',
      accent: 'accent-teal',
      note: `Deep ≥$100K overall retention: ${report.overall.deepSurvivalRatePct}%`,
    },
    {
      label: 'Top Depth / Velocity Venues',
      value: `${hi.topRetentionVenue}`,
      cls: 'is-ochre',
      accent: 'accent-ochre',
      note: `Retention ${hi.topRetentionPct}% · Peak turnover: ${hi.topVelocityVenue} (${hi.topVelocityTurnover.toFixed(2)}×)`,
    },
  ];

  document.getElementById('survivalKpis').innerHTML = kpiCards
    .map(
      (k) => `
      <div class="kpi-card ${k.accent}">
        <div class="kpi-label">${escapeHtml(k.label)}</div>
        <div class="kpi-value ${k.cls}">${escapeHtml(k.value)}</div>
        <div class="kpi-note">${escapeHtml(k.note)}</div>
      </div>
    `,
    )
    .join('');

  // Figure 1A (shared publication SVG renderer)
  document.getElementById('survivalCohortChart').innerHTML = renderEmbedSvg({
    chart: 'survival-curve',
    theme: 'light',
    width: 600,
    height: 360,
    showFooter: false,
    survivalReport: report,
  });

  // Figure 1B (Threshold Decay & Venue Matrix)
  document.getElementById('venueMatrixChart').innerHTML = renderVenueMatrixSvg(report);

  // Insights Band
  document.getElementById('survivalInsightsGrid').innerHTML = report.insights
    .map(
      (ins) => `
      <div class="insight-item">
        <div class="insight-tag">${escapeHtml(ins.tag)}</div>
        <h4 class="insight-headline">${escapeHtml(ins.headline)}</h4>
        <p class="insight-detail">${escapeHtml(ins.detail)}</p>
      </div>
    `,
    )
    .join('');

  renderEvidenceTable();
}

function renderEvidenceTable() {
  const report = state.survivalReport;
  const q = state.poolSearch.trim().toLowerCase();
  const filtered = report.pools.filter((p) => {
    if (state.venueFilter !== 'ALL' && p.venue !== state.venueFilter) return false;
    if (state.cohortFilter !== 'ALL' && p.ageCohort !== state.cohortFilter) return false;
    if (q && !p.name.toLowerCase().includes(q) && !p.address.toLowerCase().includes(q) && !p.dexId.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  document.getElementById('evidenceCount').textContent = `${filtered.length} / ${report.pools.length}`;
  const displayRows = filtered.slice(0, 28);

  document.getElementById('evidenceTableBody').innerHTML = displayRows
    .map((p) => {
      const passes = p.reserveUsd >= report.thresholdUsd;
      const gtUrl = `https://www.geckoterminal.com/solana/pools/${encodeURIComponent(p.address)}`;
      return `
        <tr>
          <td>
            <div style="font-weight:600;">
              <a href="${gtUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--ink-primary);">${escapeHtml(p.name)}</a>
            </div>
            <div class="mono" style="font-size:11px;color:var(--ink-muted);">${escapeHtml(p.address.slice(0, 6))}…${escapeHtml(p.address.slice(-4))}</div>
          </td>
          <td><span class="venue-badge venue-${escapeHtml(p.venue)}">${escapeHtml(p.venue)}</span></td>
          <td>
            <span class="cohort-chip">${escapeHtml(p.ageCohort)}</span>
            <span class="mono" style="font-size:11px;color:var(--ink-muted);margin-left:4px;">${formatAgeShort(p.ageHours)}</span>
          </td>
          <td class="align-right mono">${escapeHtml(formatCompactUsd(p.reserveUsd))}</td>
          <td class="align-right mono">${escapeHtml(formatCompactUsd(p.volume24h))}</td>
          <td class="align-right mono">${p.turnoverRatio.toFixed(2)}×</td>
          <td class="align-right mono">${p.uniqueTraders24h.toLocaleString('en-US')}</td>
          <td class="align-right mono ${passes ? 'status-pass' : 'status-fail'}">${passes ? 'PASS' : 'BELOW'}</td>
          <td class="align-right">
            <button class="btn btn-sm" data-open-pool="${escapeHtml(p.address)}" type="button">Chart ↗</button>
          </td>
        </tr>
      `;
    })
    .join('');

  if (displayRows.length === 0) {
    document.getElementById('evidenceTableBody').innerHTML =
      '<tr><td colspan="9" style="text-align:center;padding:24px;color:var(--ink-muted);">No sampled pools match the active filters.</td></tr>';
  }

  document.getElementById('evidenceFooterNote').textContent =
    `Showing top ${displayRows.length} of ${filtered.length} matching pools sorted by 24h volume. Click "Chart ↗" to embed any pool's 30D OHLCV.`;
}

// ---------- Render Section 02: Narrative Rotation & Weekly Note ----------
function renderShareVelocitySvg(report) {
  const sectors = [...(report.sectors || [])].sort((a, b) => b.marketCapSharePct - a.marketCapSharePct);
  const w = 640;
  const h = 380;
  const maxShare = Math.max(10, ...sectors.map((s) => s.marketCapSharePct));
  const labelW = 148;
  const rightW = 122;
  const barLeft = 20 + labelW;
  const barW = w - barLeft - rightW;
  const topY = 44;
  const rowH = sectors.length ? Math.min(34, (h - topY - 20) / sectors.length) : 32;

  const rows = sectors
    .map((s, i) => {
      const y = topY + i * rowH;
      const bw = Math.max(3, (s.marketCapSharePct / maxShare) * barW);
      return `
        <text x="20" y="${(y + rowH * 0.62).toFixed(1)}" font-family="'Inter', sans-serif" font-size="11.5" font-weight="600" fill="#18181B">${escapeXml(s.shortName)}</text>
        <rect x="${barLeft}" y="${(y + 6).toFixed(1)}" width="${barW}" height="${Math.max(12, rowH - 12)}" fill="#F4EFE6" rx="2"/>
        <rect x="${barLeft}" y="${(y + 6).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(12, rowH - 12)}" fill="${s.color}" rx="2"/>
        <text x="${barLeft + barW + 10}" y="${(y + rowH * 0.62).toFixed(1)}" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#18181B">${s.marketCapSharePct.toFixed(1)}%</text>
        <text x="${w - 18}" y="${(y + rowH * 0.62).toFixed(1)}" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="10.5" fill="#B45309">${s.velocityPct.toFixed(1)}% vel</text>
      `;
    })
    .join('');

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Sector Market Share and Volume Velocity">
      <rect x="0" y="0" width="${w}" height="${h}" fill="#FFFFFF"/>
      <text x="20" y="24" font-family="'Inter', sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="#57534E">SECTOR NARRATIVE</text>
      <text x="${barLeft}" y="24" font-family="'Inter', sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="#57534E">TRACKED MARKET CAP SHARE (SUM = 100.0%)</text>
      <text x="${w - 18}" y="24" text-anchor="end" font-family="'Inter', sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="#B45309">24H VOL/MCAP</text>
      <line x1="20" y1="32" x2="${w - 18}" y2="32" stroke="#E4DDD2" stroke-width="1"/>
      ${rows}
    </svg>
  `;
}

function renderNarrativeSection() {
  const report = state.narrativeReport;
  const note = state.editorialNote;

  document.getElementById('narrativeHeadline').textContent =
    `${report.rotationRegime}: ${report.highlights.leader?.shortName || 'Quality'} Leads by ${Math.abs(report.dispersionBps)} bps Across ${report.sectors.length} CoinGecko Narratives`;

  document.getElementById('rotationRegimeTitle').textContent = report.rotationRegime;
  document.getElementById('rotationRegimeSummary').textContent = report.rotationSummary;

  const scoreEl = document.getElementById('rotationScoreVal');
  scoreEl.textContent = `${report.rotationScore > 0 ? '+' : ''}${report.rotationScore}`;
  scoreEl.style.color = report.rotationScore <= -15 ? 'var(--accent-teal)' : report.rotationScore >= 15 ? 'var(--accent-burgundy)' : 'var(--accent-ochre)';

  const thumbPct = Math.max(4, Math.min(96, ((report.rotationScore + 100) / 200) * 100));
  document.getElementById('rotationMeterThumb').style.left = `${thumbPct}%`;

  // Figure 2A
  const chartHost = document.getElementById('narrativeBarChart');
  if (state.narrativeChartMode === 'spread') {
    document.getElementById('fig2aTitle').textContent = '24h Relative Strength Spread vs Sector Median (bps)';
    document.getElementById('fig2aSub').textContent = 'Positive teal bars outperform the median sector; burgundy bars lag';
    chartHost.innerHTML = renderEmbedSvg({
      chart: 'narrative-bars',
      theme: 'light',
      width: 640,
      height: 375,
      showFooter: false,
      narrativeReport: report,
    });
  } else {
    document.getElementById('fig2aTitle').textContent = 'Tracked Market-Cap Share (%) & Daily Capital Velocity';
    document.getElementById('fig2aSub').textContent = 'Share normalized strictly to 100.0% across tracked risk narratives';
    chartHost.innerHTML = renderShareVelocitySvg(report);
  }

  if (report.stablecoins) {
    document.getElementById('stablecoinFootnote').textContent =
      `Stablecoins dry powder: ${formatCompactUsd(report.stablecoins.marketCapUsd)} (${formatSignedPct(report.stablecoins.change24hPct)} 24h) · Median sector 24h: ${formatSignedPct(report.medianChange24hPct)}`;
  }

  // Table 2B
  document.getElementById('narrativeTableBody').innerHTML = report.sectors
    .map((s) => {
      const chgCls = s.change24hPct >= 0 ? 'status-pass' : 'status-fail';
      const spreadCls = s.relativeStrengthBps >= 0 ? 'status-pass' : 'status-fail';
      return `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:7px;">
              <span style="width:8px;height:8px;border-radius:2px;background:${s.color};flex-shrink:0;"></span>
              <span style="font-weight:600;">${escapeHtml(s.shortName)}</span>
            </div>
          </td>
          <td class="align-right mono">${escapeHtml(formatCompactUsd(s.marketCapUsd))}</td>
          <td class="align-right mono">${s.marketCapSharePct.toFixed(1)}%</td>
          <td class="align-right mono ${chgCls}">${escapeHtml(formatSignedPct(s.change24hPct))}</td>
          <td class="align-right mono ${spreadCls}">${escapeHtml(formatSignedBps(s.relativeStrengthBps))}</td>
          <td class="align-right mono">${s.velocityPct.toFixed(1)}%</td>
        </tr>
      `;
    })
    .join('');

  // Auto-Written Weekly Research Note
  document.getElementById('memoHeadline').textContent = note.headline;
  document.getElementById('memoDek').textContent = note.dek;
  document.getElementById('memoBody').innerHTML = note.paragraphs
    .map((p) => `<p>${markdownBoldToHtml(p)}</p>`)
    .join('');
}

// ---------- Render Section 03: Live Chart Embed Studio ----------
function populatePoolSelect() {
  const select = document.getElementById('studioPoolSelect');
  const keys = Object.keys(state.featuredOhlcv || {});
  if (!state.studioPoolAddr && keys.length > 0) {
    state.studioPoolAddr = keys[0];
  }
  select.innerHTML = keys
    .map((addr) => {
      const item = state.featuredOhlcv[addr];
      return `<option value="${escapeHtml(addr)}" ${addr === state.studioPoolAddr ? 'selected' : ''}>${escapeHtml(item.venue)} · ${escapeHtml(item.name)} (${escapeHtml(formatCompactUsd(item.reserveUsd))} TVL)</option>`;
    })
    .join('');
}

function getCurrentStudioSvg() {
  const surv =
    state.studioThreshold === state.survivalThreshold
      ? state.survivalReport
      : analyzeSurvivalStudy(state.rawPools, {
          nowMs: state.asOfMs,
          thresholdUsd: state.studioThreshold,
        });

  const poolSeries =
    state.featuredOhlcv[state.studioPoolAddr] ||
    Object.values(state.featuredOhlcv)[0] ||
    null;

  return renderEmbedSvg({
    chart: state.studioChart,
    theme: state.studioTheme,
    width: state.studioWidth,
    height: state.studioHeight,
    narrativeReport: state.narrativeReport,
    survivalReport: surv,
    poolSeries,
  });
}

function renderStudioSection() {
  populatePoolSelect();

  document.getElementById('studioThresholdField').style.display =
    state.studioChart === 'survival-curve' ? 'flex' : 'none';
  document.getElementById('studioPoolField').style.display =
    state.studioChart === 'pool-ohlcv' ? 'flex' : 'none';

  const localUrl = buildEmbedUrl({
    baseUrl: './embed.html',
    chart: state.studioChart,
    theme: state.studioTheme,
    threshold: state.studioThreshold,
    pool: state.studioPoolAddr,
    live: true,
  });

  const prodSnippet = buildIframeSnippet({
    baseUrl: PROD_EMBED_BASE,
    chart: state.studioChart,
    theme: state.studioTheme,
    threshold: state.studioThreshold,
    pool: state.studioPoolAddr,
    width: state.studioWidth,
    height: state.studioHeight,
    live: true,
  });

  const iframe = document.getElementById('studioPreviewIframe');
  iframe.width = String(state.studioWidth);
  iframe.height = String(state.studioHeight);
  if (iframe.getAttribute('src') !== localUrl) {
    iframe.setAttribute('src', localUrl);
  }

  document.getElementById('studioLiveUrlLabel').textContent = localUrl.replace(/^\.\//, '');
  document.getElementById('openStandaloneEmbedLink').setAttribute('href', localUrl);
  document.getElementById('iframeSnippetCode').textContent = prodSnippet;
}

// ---------- Navigation ----------
function setActiveTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `panel-${tabId}`);
  });
  if (tabId === 'studio') {
    renderStudioSection();
  }
}

// ---------- Live Refresh Action ----------
async function refreshLiveFromApis() {
  const btn = document.getElementById('refreshLiveBtn');
  const dot = document.getElementById('statusDot');
  btn.disabled = true;
  btn.textContent = '↻ Syncing Live…';
  dot.classList.add('is-loading');

  try {
    const [cats, leaders, sample] = await Promise.all([
      fetchCoinGeckoCategories({ apiKey: state.apiKey, tier: state.apiTier }).catch(() => null),
      fetchSolanaEcosystemMarkets({ apiKey: state.apiKey, tier: state.apiTier, perPage: 20 }).catch(() => null),
      fetchSolanaSurvivalSample({
        paceMs: 1200,
        includeNewPages: [1, 2],
        dexIds: ['pumpswap', 'raydium', 'meteora', 'orca'],
      }).catch(() => null),
    ]);

    let updatedSources = 0;
    if (Array.isArray(cats) && cats.length > 10) {
      state.categories = cats;
      updatedSources++;
    }
    if (Array.isArray(leaders) && leaders.length > 0) {
      state.solanaLeaders = leaders;
      updatedSources++;
    }
    if (sample && sample.pools.length >= 20) {
      // Merge newly fetched live pools ahead of snapshot pools to maximize cohort coverage
      state.rawPools = [...sample.pools, ...(state.snapshot?.pools || [])];
      updatedSources++;
    }

    if (updatedSources > 0) {
      state.asOfMs = Date.now();
      state.dataOrigin = 'Live CoinGecko API';
      recomputeAll();
      renderHeaderStatus();
      renderSurvivalSection();
      renderNarrativeSection();
      if (state.activeTab === 'studio') renderStudioSection();
      showToast(`Live refresh complete (${state.survivalReport.overall.poolCount} Solana pools · ${state.narrativeReport.sectors.length} narratives)`);
    } else {
      showToast('Public API rate-limited; retaining verified snapshot');
    }
  } finally {
    btn.disabled = false;
    btn.textContent = '↻ Refresh Live';
    dot.classList.remove('is-loading');
  }
}

async function loadCustomPoolIntoStudio(address) {
  const clean = String(address || '').trim();
  if (!clean || clean.length < 20) {
    showToast('Enter a valid Solana pool address');
    return;
  }
  const btn = document.getElementById('loadCustomPoolBtn');
  btn.disabled = true;
  btn.textContent = '…';
  try {
    const [detailRaw, candles] = await Promise.all([
      fetchSolanaPoolDetail(clean).catch(() => null),
      fetchSolanaPoolOhlcv(clean, { timeframe: 'day', limit: 30 }),
    ]);
    if (!candles || candles.length < 2) {
      showToast('No 30D OHLCV candles found for that pool address');
      return;
    }
    const norm = detailRaw ? normalizePool(detailRaw, Date.now()) : state.rawPools.find((p) => p.address === clean);
    state.featuredOhlcv[clean] = {
      address: clean,
      name: norm?.name || `Pool ${clean.slice(0, 6)}`,
      venue: norm?.venue || 'Solana DEX',
      reserveUsd: norm?.reserveUsd || 0,
      volume24h: norm?.volume24h || 0,
      priceUsd: norm?.priceUsd || candles[candles.length - 1].close,
      priceChange24h: norm?.priceChange24h || 0,
      asOfIso: new Date().toISOString(),
      candles,
    };
    state.studioChart = 'pool-ohlcv';
    state.studioPoolAddr = clean;
    document.getElementById('studioChartType').value = 'pool-ohlcv';
    setActiveTab('studio');
    renderStudioSection();
    showToast(`Loaded 30D OHLCV for ${state.featuredOhlcv[clean].name}`);
  } catch (err) {
    showToast(`Could not load pool: ${err.message}`);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Load';
  }
}

// ---------- Wire Events ----------
function wireEvents() {
  // Section tabs
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
  });

  // Survival threshold toggle
  document.querySelectorAll('#thresholdToggle .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#thresholdToggle .seg-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.survivalThreshold = Number(btn.dataset.threshold) || 25_000;
      recomputeAll();
      renderSurvivalSection();
      renderNarrativeSection();
    });
  });

  // Evidence filters
  document.querySelectorAll('#venueFilterPills .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#venueFilterPills .pill-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.venueFilter = btn.dataset.venue;
      renderEvidenceTable();
    });
  });

  document.getElementById('cohortFilterSelect').addEventListener('change', (e) => {
    state.cohortFilter = e.target.value;
    renderEvidenceTable();
  });

  document.getElementById('poolSearchInput').addEventListener('input', (e) => {
    state.poolSearch = e.target.value;
    renderEvidenceTable();
  });

  // Delegate "Chart ↗" buttons in evidence table
  document.getElementById('evidenceTableBody').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-pool]');
    if (!btn) return;
    const addr = btn.dataset.openPool;
    if (state.featuredOhlcv[addr]) {
      state.studioChart = 'pool-ohlcv';
      state.studioPoolAddr = addr;
      document.getElementById('studioChartType').value = 'pool-ohlcv';
      setActiveTab('studio');
      renderStudioSection();
    } else {
      loadCustomPoolIntoStudio(addr);
    }
  });

  // Quick jump to embed studio
  document.getElementById('jumpEmbedSurvivalBtn').addEventListener('click', () => {
    state.studioChart = 'survival-curve';
    state.studioThreshold = state.survivalThreshold;
    document.getElementById('studioChartType').value = 'survival-curve';
    document.getElementById('studioThresholdSelect').value = String(state.survivalThreshold);
    setActiveTab('studio');
  });

  document.getElementById('jumpEmbedNarrativeBtn').addEventListener('click', () => {
    state.studioChart = 'narrative-bars';
    document.getElementById('studioChartType').value = 'narrative-bars';
    setActiveTab('studio');
  });

  // Narrative chart mode toggle
  document.querySelectorAll('#narrativeModeToggle .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#narrativeModeToggle .seg-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.narrativeChartMode = btn.dataset.mode;
      renderNarrativeSection();
    });
  });

  // Download SVG buttons on Section 1 & 2
  document.getElementById('dlSurvivalSvgBtn').addEventListener('click', () => {
    const svg = renderEmbedSvg({
      chart: 'survival-curve',
      theme: 'sepia',
      width: 720,
      height: 440,
      survivalReport: state.survivalReport,
    });
    exportSvgString(svg, 'narrativeatlas-survival-study.svg');
  });

  document.getElementById('dlNarrativeSvgBtn').addEventListener('click', () => {
    const svg = renderEmbedSvg({
      chart: 'narrative-bars',
      theme: 'sepia',
      width: 720,
      height: 440,
      narrativeReport: state.narrativeReport,
    });
    exportSvgString(svg, 'narrativeatlas-narrative-rotation.svg');
  });

  // Weekly Note Markdown copy & download
  document.getElementById('copyMarkdownBtn').addEventListener('click', () => {
    copyText(state.editorialNote.markdown, 'Copied Weekly Note Markdown for Substack!');
  });

  document.getElementById('downloadMdBtn').addEventListener('click', () => {
    const blob = new Blob([state.editorialNote.markdown], { type: 'text/markdown;charset=utf-8' });
    downloadBlob(blob, 'narrativeatlas-weekly-solana-note.md');
    showToast('Downloaded narrativeatlas-weekly-solana-note.md');
  });

  // Studio controls
  document.getElementById('studioChartType').addEventListener('change', (e) => {
    state.studioChart = e.target.value;
    renderStudioSection();
  });

  document.querySelectorAll('#studioThemeSwatches .swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#studioThemeSwatches .swatch-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.studioTheme = btn.dataset.theme;
      renderStudioSection();
    });
  });

  document.getElementById('studioThresholdSelect').addEventListener('change', (e) => {
    state.studioThreshold = Number(e.target.value) || 25_000;
    renderStudioSection();
  });

  document.getElementById('studioPoolSelect').addEventListener('change', (e) => {
    state.studioPoolAddr = e.target.value;
    renderStudioSection();
  });

  document.getElementById('loadCustomPoolBtn').addEventListener('click', () => {
    loadCustomPoolIntoStudio(document.getElementById('studioCustomPoolInput').value);
  });

  document.getElementById('studioWidthInput').addEventListener('change', (e) => {
    state.studioWidth = Math.max(420, Math.min(1100, Number(e.target.value) || 680));
    renderStudioSection();
  });

  document.getElementById('studioHeightInput').addEventListener('change', (e) => {
    state.studioHeight = Math.max(340, Math.min(760, Number(e.target.value) || 440));
    renderStudioSection();
  });

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [w, h] = btn.dataset.preset.split('x').map(Number);
      state.studioWidth = w;
      state.studioHeight = h;
      document.getElementById('studioWidthInput').value = String(w);
      document.getElementById('studioHeightInput').value = String(h);
      renderStudioSection();
    });
  });

  document.getElementById('copyIframeBtn').addEventListener('click', () => {
    const code = document.getElementById('iframeSnippetCode').textContent;
    copyText(code, 'Copied live <iframe> embed HTML!');
  });

  document.getElementById('studioExportSvgBtn').addEventListener('click', () => {
    exportSvgString(getCurrentStudioSvg(), `narrativeatlas-${state.studioChart}-${state.studioTheme}.svg`);
  });

  document.getElementById('studioExportPngBtn').addEventListener('click', () => {
    exportSvgAsPng(
      getCurrentStudioSvg(),
      state.studioWidth,
      state.studioHeight,
      `narrativeatlas-${state.studioChart}-${state.studioTheme}@2x.png`,
    );
  });

  // Refresh & BYOK modal
  document.getElementById('refreshLiveBtn').addEventListener('click', refreshLiveFromApis);

  const modal = document.getElementById('byokModal');
  document.getElementById('byokBtn').addEventListener('click', () => {
    document.getElementById('byokTierSelect').value = state.apiTier;
    document.getElementById('byokKeyInput').value = state.apiKey;
    modal.classList.add('is-open');
  });
  document.getElementById('byokCancelBtn').addEventListener('click', () => modal.classList.remove('is-open'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('is-open');
  });
  document.getElementById('byokClearBtn').addEventListener('click', () => {
    state.apiKey = '';
    state.apiTier = 'demo';
    document.getElementById('byokKeyInput').value = '';
    modal.classList.remove('is-open');
    renderHeaderStatus();
    showToast('Switched to 100% Keyless Public Mode');
  });
  document.getElementById('byokSaveBtn').addEventListener('click', () => {
    state.apiTier = document.getElementById('byokTierSelect').value;
    state.apiKey = document.getElementById('byokKeyInput').value.trim();
    modal.classList.remove('is-open');
    renderHeaderStatus();
    refreshLiveFromApis();
  });
}

// ---------- Boot ----------
async function boot() {
  wireEvents();
  try {
    const res = await fetch('./data/snapshot_data.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Snapshot HTTP ${res.status}`);
    const snap = await res.json();
    state.snapshot = snap;
    state.rawPools = snap.pools || [];
    state.categories = snap.categories || [];
    state.solanaLeaders = snap.solanaLeaders || [];
    state.featuredOhlcv = snap.featuredOhlcv || {};
    state.asOfMs = Date.parse(snap.generatedAt) || Date.now();
    state.dataOrigin = 'Verified Snapshot';

    recomputeAll();
    renderHeaderStatus();
    renderSurvivalSection();
    renderNarrativeSection();
    renderStudioSection();
  } catch (err) {
    document.getElementById('survivalHeadline').textContent = 'Unable to load verified snapshot';
    document.getElementById('survivalDek').textContent = String(err.message || err);
  }
}

boot();
