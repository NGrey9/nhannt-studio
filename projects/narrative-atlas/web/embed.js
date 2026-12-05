/**
 * NarrativeAtlas — Standalone Live Embeddable Chart Runtime (`embed.html`)
 * Reads URL query params (?chart=...&theme=...&threshold=...&pool=...&live=1),
 * renders immediately from verified snapshot data, and silently refreshes live
 * from CoinGecko Public API v3 & GeckoTerminal Solana v2.
 */

import {
  fetchCoinGeckoCategories,
  fetchSolanaDexPools,
  fetchSolanaNewPools,
  fetchSolanaPoolDetail,
  fetchSolanaPoolOhlcv,
} from './analytics/coingecko-client.mjs';
import { analyzeSurvivalStudy, normalizePool } from './analytics/survival-study.mjs';
import { analyzeNarrativeRotation } from './analytics/narrative-rotation.mjs';
import { getThemePalette, parseEmbedParams, renderEmbedSvg } from './analytics/embed-builder.mjs';

const params = parseEmbedParams(window.location.search);
const palette = getThemePalette(params.theme);

const rootEl = document.getElementById('embedRoot');
const wrapEl = document.getElementById('embedSvgWrap');
const barEl = document.getElementById('embedBar');
const statusEl = document.getElementById('embedStatusText');
const dotEl = document.getElementById('embedLiveDot');
const exploreEl = document.getElementById('embedExploreLink');
const attrEl = document.getElementById('embedAttributionLink');

// Apply theme surface colors immediately
document.documentElement.style.background = palette.bg;
document.body.style.background = palette.bg;
rootEl.style.background = palette.bg;
barEl.style.background = palette.bg;
barEl.style.color = palette.muted;
barEl.style.borderTopColor = palette.rule;
exploreEl.style.color = palette.muted;
attrEl.style.color = palette.accent;
dotEl.style.background = palette.positive;

let currentState = {
  narrativeReport: null,
  survivalReport: null,
  poolSeries: null,
};

function renderCurrent() {
  const rect = wrapEl.getBoundingClientRect();
  const width = Math.max(480, Math.round(rect.width || window.innerWidth || 680));
  const height = Math.max(300, Math.round(rect.height || (window.innerHeight - 30) || 400));

  const svg = renderEmbedSvg({
    chart: params.chart,
    theme: params.theme,
    width,
    height,
    showFooter: false,
    narrativeReport: currentState.narrativeReport,
    survivalReport: currentState.survivalReport,
    poolSeries: currentState.poolSeries,
  });
  wrapEl.innerHTML = svg;
}

async function loadSnapshot() {
  const res = await fetch('./data/snapshot_data.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Snapshot HTTP ${res.status}`);
  return res.json();
}

function resolvePoolSeriesFromSnapshot(snapshot, requestedAddr) {
  const featured = snapshot?.featuredOhlcv || {};
  if (requestedAddr && featured[requestedAddr]) {
    return featured[requestedAddr];
  }
  const firstKey = snapshot?.featuredPools?.[0] || Object.keys(featured)[0];
  if (firstKey && featured[firstKey]) {
    return featured[firstKey];
  }
  return null;
}

async function refreshLiveSilently(snapshot) {
  if (!params.live) return;
  try {
    if (params.chart === 'narrative-bars') {
      const cats = await fetchCoinGeckoCategories();
      const report = analyzeNarrativeRotation(cats, { asOfIso: new Date().toISOString() });
      if (report.sectors.length >= 5) {
        currentState.narrativeReport = report;
        renderCurrent();
        statusEl.textContent = 'Live CoinGecko API';
      }
      return;
    }

    if (params.chart === 'survival-curve') {
      // Lightweight live refresh: fetch fresh page 1 + Orca page 1 and merge with snapshot for freshness
      const [freshP1, orcaP1] = await Promise.all([
        fetchSolanaNewPools({ page: 1 }),
        fetchSolanaDexPools('orca', { page: 1 }),
      ]);
      const merged = [...freshP1, ...orcaP1, ...(snapshot?.pools || [])];
      currentState.survivalReport = analyzeSurvivalStudy(merged, {
        nowMs: Date.now(),
        thresholdUsd: params.threshold,
      });
      renderCurrent();
      statusEl.textContent = `Live Solana Pools (n=${currentState.survivalReport.overall.poolCount})`;
      return;
    }

    if (params.chart === 'pool-ohlcv') {
      const targetAddr = params.pool || currentState.poolSeries?.address;
      if (!targetAddr) return;
      const [detailRaw, candles] = await Promise.all([
        fetchSolanaPoolDetail(targetAddr).catch(() => null),
        fetchSolanaPoolOhlcv(targetAddr, { timeframe: 'day', limit: 30 }),
      ]);
      if (candles.length >= 2) {
        const norm = detailRaw ? normalizePool(detailRaw, Date.now()) : null;
        currentState.poolSeries = {
          ...(currentState.poolSeries || {}),
          address: targetAddr,
          name: norm?.name || currentState.poolSeries?.name || `Pool ${targetAddr.slice(0, 6)}`,
          venue: norm?.venue || currentState.poolSeries?.venue || 'Solana DEX',
          reserveUsd: norm?.reserveUsd ?? currentState.poolSeries?.reserveUsd ?? 0,
          volume24h: norm?.volume24h ?? currentState.poolSeries?.volume24h ?? 0,
          priceUsd: norm?.priceUsd ?? candles[candles.length - 1]?.close ?? 0,
          priceChange24h: norm?.priceChange24h ?? 0,
          asOfIso: new Date().toISOString(),
          candles,
        };
        renderCurrent();
        statusEl.textContent = 'Live GeckoTerminal 30D';
      }
    }
  } catch {
    // Graceful fallback: verified snapshot stays cleanly displayed
    statusEl.textContent = 'Verified On-Chain Snapshot';
  }
}

async function boot() {
  try {
    const snapshot = await loadSnapshot();
    const snapMs = Date.parse(snapshot.generatedAt) || Date.now();

    currentState.narrativeReport = analyzeNarrativeRotation(snapshot.categories || [], {
      asOfIso: snapshot.generatedAt,
    });
    currentState.survivalReport = analyzeSurvivalStudy(snapshot.pools || [], {
      nowMs: snapMs,
      thresholdUsd: params.threshold,
    });
    currentState.poolSeries = resolvePoolSeriesFromSnapshot(snapshot, params.pool);

    renderCurrent();
    statusEl.textContent = params.live ? 'Snapshot · Syncing Live…' : 'Verified Snapshot';

    if (params.live) {
      await refreshLiveSilently(snapshot);
    }
  } catch (err) {
    wrapEl.innerHTML = `<div style="padding:24px;color:${palette.muted};font-size:13px;">Unable to load chart data (${err.message}).</div>`;
  }
}

window.addEventListener('resize', () => {
  if (currentState.narrativeReport || currentState.survivalReport || currentState.poolSeries) {
    renderCurrent();
  }
});

boot();
