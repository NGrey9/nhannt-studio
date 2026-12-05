/**
 * RangeForge LP — Interactive Quantitative Workbench Controller
 *
 * Imports exact pure ESM mathematics from ./engine/* (shared identically with Node unit tests),
 * boots instantaneously from verified live snapshot_data.json, and supports live on-demand
 * refreshes and custom Solana pool / SPL mint lookups from CoinGecko & GeckoTerminal APIs.
 */

import {
  computeClmmPosition,
  generatePayoffCurve,
  defaultPoolConcentrationForDex,
  resolvePoolFeeRate,
} from './engine/clmm-math.mjs';
import {
  backtestClmmLp,
  compareLpStrategies,
  backtestRuleStrategy,
} from './engine/backtester.mjs';
import {
  compareDexPools,
  formatDexLabel,
  computeCrossAssetMatrix,
  simulateHedgedPortfolio,
} from './engine/cross-asset.mjs';
import { RangeForgeDataClient } from './engine/data-client.mjs';
import {
  renderLpReplayChart,
  renderPayoffIlChart,
  renderCrossDexChart,
  renderStrategyEquityChart,
  renderFrictionWaterfallChart,
  renderRwaHedgeChart,
} from './charts.js';

const client = new RangeForgeDataClient({ minIntervalMs: 1400 });

const state = {
  snapshot: null,
  isLiveData: false,
  lastUpdatedIso: '',
  activeView: 'planner',
  // View 1: Planner
  plannerPoolAddr: '',
  plannerTimeframe: 'hour',
  plannerCapital: 10000,
  plannerLowerPct: 15,
  plannerUpperPct: 15,
  plannerFeeRate: 0.0004,
  plannerFeeOverride: false,
  plannerRebalance: 'none',
  plannerPoolConc: 4.0,
  // View 2: Comparator
  compToken: 'SOL',
  compRangePct: 0.15,
  compShowFlagged: false,
  // View 3: Backtester
  btPoolAddr: '',
  btStrategy: 'ema-crossover',
  btTradeSize: 10000,
  btFeeBps: 25,
  btDepthScale: 1.0,
  lastBtResult: null,
  // View 4: RWA Hedge
  rwaWeights: { SOL: 55, PAXG: 25, USDY: 20 },
};

// --- Formatting Helpers ---
const $ = (id) => document.getElementById(id);

function fmtUsd(n, digits = 2) {
  if (!Number.isFinite(n)) return '—';
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e4) return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
  return `${sign}$${abs.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

function fmtPrice(p) {
  if (!Number.isFinite(p) || p <= 0) return '—';
  if (p >= 1000) return `$${p.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  if (p >= 1) return `$${p.toFixed(3)}`;
  if (p >= 0.001) return `$${p.toFixed(5)}`;
  return `$${p.toFixed(8)}`;
}

function fmtPct(n, digits = 2) {
  if (!Number.isFinite(n)) return '—';
  return `${n >= 0 ? '+' : ''}${n.toFixed(digits)}%`;
}

function fmtQty(n) {
  if (!Number.isFinite(n)) return '—';
  if (n >= 1000) return n.toLocaleString('en-US', { maximumFractionDigits: 1 });
  if (n >= 1) return n.toFixed(3);
  return n.toFixed(5);
}

function fmtUtc(tsSec) {
  const d = new Date(tsSec * 1000);
  return d.toISOString().slice(5, 16).replace('T', ' ');
}

function signClass(n) {
  if (!Number.isFinite(n) || Math.abs(n) < 1e-9) return '';
  return n > 0 ? 'pos' : 'neg';
}

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 3600);
}

function getPoolByAddress(addr) {
  if (!state.snapshot) return null;
  const fromFeatured = state.snapshot.featuredPools.find((p) => p.address === addr);
  if (fromFeatured) return fromFeatured;
  for (const list of Object.values(state.snapshot.poolsByToken || {})) {
    const found = list.find((p) => p.address === addr);
    if (found) return found;
  }
  return null;
}

function updateStatusPill() {
  const dot = $('statusDot');
  const txt = $('statusText');
  const ts = state.lastUpdatedIso
    ? state.lastUpdatedIso.slice(0, 16).replace('T', ' ') + ' UTC'
    : 'Synced';
  if (state.isLiveData) {
    dot.classList.remove('snapshot');
    txt.textContent = `LIVE API · ${ts}`;
  } else {
    dot.classList.add('snapshot');
    txt.textContent = `VERIFIED SNAPSHOT · ${ts}`;
  }
}

// ============================================================================
// TICKER BAR
// ============================================================================

function renderTicker() {
  const snap = state.snapshot;
  if (!snap) return;
  const sp = snap.simplePrices || {};
  const assets = snap.rwaAssets || [];

  const html = [
    '<span class="ticker-label">CoinGecko 24H Telemetry</span>',
    ...assets.map((a) => {
      const info = sp[a.coingeckoId];
      if (!info) return '';
      const px = info.usd;
      const ch = info.usd_24h_change;
      const isRwa = a.assetClass.includes('Tokenized');
      return `<span class="ticker-item">
        <span class="ticker-sym">${a.symbol}</span>
        ${isRwa ? '<span class="ticker-rwa-tag">RWA</span>' : ''}
        <span class="mono">${fmtPrice(px)}</span>
        <span class="mono ${signClass(ch)}">${fmtPct(ch, 2)}</span>
      </span>`;
    }),
  ].join('');
  $('tickerBar').innerHTML = html;
}

// ============================================================================
// VIEW 01: CLMM LP POSITION PLANNER
// ============================================================================

function populatePoolSelectors() {
  const pools = state.snapshot?.featuredPools || [];
  const optionsHtml = pools
    .map((p) => {
      const dex = formatDexLabel(p.dex).name;
      return `<option value="${p.address}">${p.name} · ${dex} (TVL ${fmtUsd(p.tvlUsd, 0)})</option>`;
    })
    .join('');

  $('plannerPoolSelect').innerHTML = optionsHtml;
  $('btPoolSelect').innerHTML = optionsHtml;

  if (!state.plannerPoolAddr && pools.length) {
    state.plannerPoolAddr = pools[0].address;
  }
  if (!state.btPoolAddr && pools.length) {
    state.btPoolAddr = pools[0].address;
  }
  $('plannerPoolSelect').value = state.plannerPoolAddr;
  $('btPoolSelect').value = state.btPoolAddr;
}

function syncPlannerPoolDefaults(pool) {
  if (!pool) return;
  const { feeRate, source } = resolvePoolFeeRate(pool);
  if (!state.plannerFeeOverride) {
    state.plannerFeeRate = feeRate;
    const sel = $('plannerFeeTier');
    // Pick nearest matching standard tier option
    let bestOpt = sel.options[1].value;
    let bestDiff = Infinity;
    for (const opt of sel.options) {
      const d = Math.abs(Number(opt.value) - feeRate);
      if (d < bestDiff) {
        bestDiff = d;
        bestOpt = opt.value;
      }
    }
    sel.value = bestOpt;
    state.plannerFeeRate = Number(bestOpt);
    $('plannerFeeSourceLabel').textContent =
      source === 'api' ? 'API Reported' : source === 'name-parsed' ? 'Pool Name' : 'DEX Default';
  }
  const conc = defaultPoolConcentrationForDex(pool.dex);
  state.plannerPoolConc = conc;
  $('plannerPoolConc').value = String(conc);
  $('plannerConcLabel').textContent = `${conc.toFixed(1)}x`;
}

function renderPlanner() {
  const snap = state.snapshot;
  if (!snap) return;
  const pool = getPoolByAddress(state.plannerPoolAddr) || snap.featuredPools[0];
  if (!pool) return;

  const dexMeta = formatDexLabel(pool.dex);
  $('plannerDexBadge').textContent = `${dexMeta.name} (${dexMeta.type})`;
  $('plannerPoolTvlLabel').textContent = `TVL ${fmtUsd(pool.tvlUsd, 0)}`;

  // Select hourly or daily candles (graceful fallback if 30D daily unavailable for a custom pool)
  let candles =
    state.plannerTimeframe === 'day'
      ? snap.ohlcvDay?.[pool.address] || snap.ohlcvHour?.[pool.address]
      : snap.ohlcvHour?.[pool.address] || snap.ohlcvDay?.[pool.address];

  if (!candles || candles.length < 2) {
    $('plannerReplayMeta').textContent = 'No OHLCV history available for this pool yet.';
    return;
  }

  const lowerPctDec = state.plannerLowerPct / 100;
  const upperPctDec = state.plannerUpperPct / 100;

  const bt = backtestClmmLp({
    candles,
    capitalUsd: state.plannerCapital,
    lowerPct: lowerPctDec,
    upperPct: upperPctDec,
    feeRate: state.plannerFeeRate,
    poolTvlUsd: Math.max(25000, pool.tvlUsd || 1_000_000),
    activePoolConcentration: state.plannerPoolConc,
    rebalanceMode: state.plannerRebalance,
    rebalanceCooldownBars: 4,
    periodicRebalanceBars: 24,
  });

  const pos = bt.initialPosition;
  const s = bt.summary;

  // Update control value labels
  $('plannerCapitalLabel').textContent = fmtUsd(state.plannerCapital, 0);
  $('plannerLowerLabel').textContent = `-${state.plannerLowerPct}% (${fmtPrice(pos.lowerPrice)})`;
  $('plannerUpperLabel').textContent = `+${state.plannerUpperPct}% (${fmtPrice(pos.upperPrice)})`;
  $('plannerConcLabel').textContent = `${state.plannerPoolConc.toFixed(1)}x`;

  // Split & Math Box
  const [baseSym = 'BASE', quoteSym = 'QUOTE'] = pool.name.split('/').map((x) => x.trim());
  $('plannerMathBox').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:700;text-transform:uppercase;color:#94a3b8;">
      <span>Initial CLMM Deposit Split at P0</span>
      <span class="mono" style="color:#f59e0b">${fmtPrice(pos.entryPrice)}</span>
    </div>
    <div class="split-bar">
      <div class="split-base" style="width:${pos.baseWeightPct.toFixed(1)}%"></div>
      <div class="split-quote" style="width:${pos.quoteWeightPct.toFixed(1)}%"></div>
    </div>
    <div class="split-meta mono">
      <span><strong style="color:#f59e0b">${pos.baseWeightPct.toFixed(1)}%</strong> ${baseSym} (${fmtQty(pos.baseAmount0)})</span>
      <span><strong style="color:#38bdf8">${pos.quoteWeightPct.toFixed(1)}%</strong> ${quoteSym} (${fmtUsd(pos.quoteValueUsd0, 0)})</span>
    </div>
    <div style="margin-top:10px;">
      <div class="math-row">
        <span class="card-sub">Capital Efficiency vs Full Range</span>
        <span class="mono" style="color:#f59e0b;font-weight:700">${pos.efficiencyMultiplier.toFixed(2)}x</span>
      </div>
      <div class="math-row">
        <span class="card-sub">Active-Tick Pool Fee Share</span>
        <span class="mono">${(bt.shareInfo.adjustedShare * 100).toFixed(4)}%</span>
      </div>
      <div class="math-row">
        <span class="card-sub">100% ${baseSym} Conversion (≤ Pa)</span>
        <span class="mono neg">${fmtPrice(pos.lowerPrice)}</span>
      </div>
      <div class="math-row">
        <span class="card-sub">100% ${quoteSym} Cap (≥ Pb)</span>
        <span class="mono cyan">${fmtPrice(pos.upperPrice)}</span>
      </div>
      <div class="math-row">
        <span class="card-sub">Virtual Liquidity (L)</span>
        <span class="mono">${pos.liquidity.toFixed(2)}</span>
      </div>
    </div>
  `;

  // KPI Cards
  const statusBadge =
    s.finalStatus === 'in-range'
      ? '<span class="badge badge-emerald">IN RANGE</span>'
      : s.finalStatus === 'below-range'
        ? '<span class="badge badge-crimson">OUT · BELOW Pa</span>'
        : '<span class="badge badge-cyan">OUT · ABOVE Pb</span>';

  const beStr = !Number.isFinite(s.breakevenDaysOnIl)
    ? 'Never (0 fees)'
    : s.breakevenDaysOnIl <= 0.1
      ? 'Covered (0d)'
      : `${s.breakevenDaysOnIl.toFixed(1)} days`;

  $('plannerKpis').innerHTML = `
    <div class="kpi-card highlight-amber">
      <div class="kpi-label">Net LP Return (${bt.config.durationDays.toFixed(1)}d)</div>
      <div class="kpi-value ${signClass(s.netReturnPct)}">${fmtPct(s.netReturnPct, 2)}</div>
      <div class="kpi-detail mono">Final: ${fmtUsd(s.finalEquityUsd)} vs ${fmtUsd(state.plannerCapital, 0)}</div>
    </div>
    <div class="kpi-card ${s.lpVsHodlPct >= 0 ? 'highlight-emerald' : 'highlight-crimson'}">
      <div class="kpi-label">LP vs HODL Alpha</div>
      <div class="kpi-value ${signClass(s.lpVsHodlPct)}">${fmtPct(s.lpVsHodlPct, 2)}</div>
      <div class="kpi-detail mono">${s.netAlphaVsHodlUsd >= 0 ? '+' : ''}${fmtUsd(s.netAlphaVsHodlUsd)} vs HODL (${fmtPct(s.hodlReturnPct, 2)})</div>
    </div>
    <div class="kpi-card highlight-emerald">
      <div class="kpi-label">Gross Fee Income</div>
      <div class="kpi-value pos">+${fmtUsd(s.grossFeesUsd)}</div>
      <div class="kpi-detail mono">Yield ${fmtPct(s.grossFeeYieldPct, 2)} · Est. ${s.annualizedFeeAprPct.toFixed(1)}% APR</div>
    </div>
    <div class="kpi-card highlight-crimson">
      <div class="kpi-label">Impermanent Loss Drag</div>
      <div class="kpi-value neg">${fmtUsd(s.impermanentLossUsd)}</div>
      <div class="kpi-detail mono">${fmtPct(s.impermanentLossPct, 2)} vs HODL · Spot ${fmtPct(s.priceReturnPct, 1)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Time-in-Range &amp; Status</div>
      <div class="kpi-value" style="display:flex;align-items:center;gap:8px;">
        <span>${s.timeInRangePct.toFixed(1)}%</span>${statusBadge}
      </div>
      <div class="kpi-detail mono">${bt.config.candleCount} bars · Rebalances: ${s.rebalanceCount} (${fmtUsd(s.rebalanceCostUsd)})</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Max Drawdown &amp; IL Breakeven</div>
      <div class="kpi-value neg">${s.maxDrawdownPct.toFixed(2)}%</div>
      <div class="kpi-detail mono">HODL DD ${s.hodlMaxDrawdownPct.toFixed(2)}% · IL Breakeven: ${beStr}</div>
    </div>
  `;

  // Replay Meta & Charts
  $('plannerReplayMeta').textContent = `${pool.name} on ${dexMeta.name} · ${bt.config.candleCount} real candles (${bt.config.durationDays.toFixed(1)} days) · Entry ${fmtPrice(s.startPrice)} → Spot ${fmtPrice(s.endPrice)} (${fmtPct(s.priceReturnPct, 2)})`;
  $('chartLpReplay').innerHTML = renderLpReplayChart(bt);

  const payoffCurve = generatePayoffCurve(pos, { points: 85 });
  $('chartPayoffIl').innerHTML = renderPayoffIlChart(pos, payoffCurve, s.endPrice);

  // Comparison matrix across static widths & auto-rebalance
  const strategies = compareLpStrategies({
    candles,
    capitalUsd: state.plannerCapital,
    feeRate: state.plannerFeeRate,
    poolTvlUsd: Math.max(25000, pool.tvlUsd || 1_000_000),
    activePoolConcentration: state.plannerPoolConc,
  });

  $('plannerCompareBody').innerHTML = strategies
    .map(
      (st) => `<tr>
      <td><strong>${st.label}</strong></td>
      <td class="num warn">${st.efficiency.toFixed(2)}x</td>
      <td class="num">${st.timeInRangePct.toFixed(1)}%</td>
      <td class="num pos">+${fmtUsd(st.grossFeesUsd)}</td>
      <td class="num neg">${fmtUsd(st.impermanentLossUsd)}</td>
      <td class="num ${st.rebalanceCostUsd > 0 ? 'neg' : ''}">${st.rebalanceCount > 0 ? `${st.rebalanceCount}x (-${fmtUsd(st.rebalanceCostUsd)})` : '—'}</td>
      <td class="num ${signClass(st.netReturnPct)}">${fmtPct(st.netReturnPct, 2)}</td>
      <td class="num ${signClass(st.lpVsHodlPct)}"><strong>${fmtPct(st.lpVsHodlPct, 2)}</strong></td>
    </tr>`
    )
    .join('');
}

// ============================================================================
// VIEW 02: CROSS-DEX POOL COMPARATOR
// ============================================================================

function renderComparatorTokens() {
  const tokens = state.snapshot?.tokens || [];
  $('compTokenPills').innerHTML = tokens
    .map(
      (t) =>
        `<button class="token-pill ${t.symbol === state.compToken ? 'active' : ''}" data-tok="${t.symbol}" type="button">${t.symbol}</button>`
    )
    .join('');

  $('compTokenPills').querySelectorAll('.token-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.compToken = btn.dataset.tok;
      renderComparatorTokens();
      renderComparator();
    });
  });
}

function renderComparator() {
  const snap = state.snapshot;
  if (!snap) return;

  const rawPools = snap.poolsByToken?.[state.compToken] || [];
  const res = compareDexPools(rawPools, {
    capitalUsd: state.plannerCapital,
    rangePct: state.compRangePct,
    includeSuspicious: state.compShowFlagged,
    ohlcvByPool: snap.ohlcvHour || {},
  });

  const cleanCheck = compareDexPools(rawPools, {
    capitalUsd: state.plannerCapital,
    rangePct: state.compRangePct,
    includeSuspicious: false,
    ohlcvByPool: snap.ohlcvHour || {},
  });

  $('compFlaggedCountLabel').textContent = `Show Filtered Traps (${cleanCheck.filteredOut.length})`;
  $('compMetaLabel').textContent = `${state.compToken} pools · Deposit ${fmtUsd(
    state.plannerCapital,
    0
  )} · Range ±${Math.round(state.compRangePct * 100)}% · ${res.ranked.length} qualifying venues`;

  if (res.winner) {
    const w = res.winner;
    const btSummary = w.backtest7d
      ? `7D Backtested LP vs HODL: ${fmtPct(w.backtest7d.lpVsHodlPct, 2)} (Gross Fees +${w.backtest7d.grossFeeYieldPct.toFixed(2)}%, IL ${w.backtest7d.impermanentLossPct.toFixed(2)}%)`
      : `Est. Concentration-Adjusted Fee APR: ${w.estFeeAprPct.toFixed(1)}% · Vol/TVL ${w.volToTvl.toFixed(2)}x`;
    $('compWinnerBanner').innerHTML = `
      <div class="winner-banner">
        <div>
          <span class="badge badge-amber" style="margin-bottom:5px;">Top Ranked Venue for ${state.compToken}</span>
          <div class="winner-title">${w.name} on ${w.dexName} (${(w.feeRate * 100).toFixed(2)}% Fee Tier)</div>
          <div class="winner-desc">${btSummary} · TVL ${fmtUsd(w.tvlUsd, 0)} · 24h Vol ${fmtUsd(w.volume24hUsd, 0)}</div>
        </div>
        <button class="btn btn-primary" id="btnLoadWinnerPlanner" type="button">Open in CLMM Planner →</button>
      </div>
    `;
    $('btnLoadWinnerPlanner').addEventListener('click', () => openPoolInPlanner(w));
  } else {
    $('compWinnerBanner').innerHTML = '';
  }

  $('chartCrossDex').innerHTML = renderCrossDexChart(res.ranked);

  $('compTableBody').innerHTML = res.ranked
    .map((p) => {
      const bt = p.backtest7d;
      const hygBadge = p.hygiene.suspicious
        ? `<span class="badge badge-crimson">${p.hygiene.flags[0]}</span>`
        : p.hygiene.flags.length
          ? `<span class="badge badge-amber">${p.hygiene.flags[0]}</span>`
          : '<span class="badge badge-emerald">VERIFIED</span>';

      return `<tr>
        <td><strong>${p.name}</strong></td>
        <td><span class="badge badge-slate" style="border-left:3px solid ${p.dexColor}">${p.dexName}</span></td>
        <td class="num">${fmtUsd(p.tvlUsd, 0)}</td>
        <td class="num">${fmtUsd(p.volume24hUsd, 0)}</td>
        <td class="num">${p.volToTvl.toFixed(2)}x</td>
        <td class="num">${(p.feeRate * 100).toFixed(2)}%</td>
        <td class="num pos"><strong>${p.estFeeAprPct.toFixed(1)}%</strong></td>
        <td class="num pos">${bt ? `+${bt.grossFeeYieldPct.toFixed(2)}%` : '—'}</td>
        <td class="num neg">${bt ? fmtPct(bt.impermanentLossPct, 2) : '—'}</td>
        <td class="num ${bt ? signClass(bt.lpVsHodlPct) : ''}"><strong>${bt ? fmtPct(bt.lpVsHodlPct, 2) : '—'}</strong></td>
        <td>${hygBadge}</td>
        <td><button class="btn btn-sm btn-plan-pool" data-addr="${p.address}" type="button">Plan →</button></td>
      </tr>`;
    })
    .join('');

  $('compTableBody').querySelectorAll('.btn-plan-pool').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pool = res.ranked.find((x) => x.address === btn.dataset.addr);
      if (pool) openPoolInPlanner(pool);
    });
  });
}

async function openPoolInPlanner(pool) {
  const snap = state.snapshot;
  if (!snap.featuredPools.some((p) => p.address === pool.address)) {
    snap.featuredPools.unshift(pool);
  }
  if (!snap.ohlcvHour[pool.address] || snap.ohlcvHour[pool.address].length < 12) {
    showToast(`Fetching live 7D hourly OHLCV for ${pool.name}...`);
    try {
      const ohlcv = await client.fetchPoolOhlcv(pool.address, { timeframe: 'hour', limit: 168 });
      snap.ohlcvHour[pool.address] = ohlcv.ohlcvList;
      state.isLiveData = true;
      state.lastUpdatedIso = new Date().toISOString();
      updateStatusPill();
    } catch (err) {
      showToast(`Live OHLCV fetch failed (${err.message}); keeping snapshot pools.`);
      return;
    }
  }
  state.plannerPoolAddr = pool.address;
  state.plannerFeeOverride = false;
  populatePoolSelectors();
  syncPlannerPoolDefaults(pool);
  switchView('planner');
  renderPlanner();
  showToast(`Loaded ${pool.name} (${formatDexLabel(pool.dex).name}) into CLMM Planner.`);
}

// ============================================================================
// VIEW 03: SLIPPAGE-HONEST STRATEGY BACKTESTER
// ============================================================================

function renderBacktester() {
  const snap = state.snapshot;
  if (!snap) return;
  const pool = getPoolByAddress(state.btPoolAddr) || snap.featuredPools[0];
  if (!pool) return;
  const candles = snap.ohlcvHour?.[pool.address] || snap.ohlcvDay?.[pool.address];
  if (!candles || candles.length < 25) return;

  const effectiveTvl = Math.max(50000, (pool.tvlUsd || 1_000_000) * state.btDepthScale);
  const bt = backtestRuleStrategy({
    candles,
    strategy: state.btStrategy,
    capitalUsd: 10000,
    tradeSizeUsd: state.btTradeSize,
    feeBps: state.btFeeBps,
    poolTvlUsd: effectiveTvl,
  });
  state.lastBtResult = { pool, bt };

  $('btTradeSizeLabel').textContent = fmtUsd(state.btTradeSize, 0);
  $('btFeeBpsLabel').textContent = `${state.btFeeBps} bps`;
  $('btDepthScaleLabel').textContent =
    state.btDepthScale === 1 ? `100% (${fmtUsd(effectiveTvl, 0)})` : `${Math.round(state.btDepthScale * 100)}% (${fmtUsd(effectiveTvl, 0)})`;

  const s = bt.summary;
  $('btKpis').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Gross Return (0 Friction)</div>
      <div class="kpi-value ${signClass(s.grossReturnPct)}">${fmtPct(s.grossReturnPct, 2)}</div>
      <div class="kpi-detail mono">Paper Final: ${fmtUsd(s.finalGrossEquityUsd)}</div>
    </div>
    <div class="kpi-card highlight-amber">
      <div class="kpi-label">Net Realistic Return</div>
      <div class="kpi-value ${signClass(s.netReturnPct)}">${fmtPct(s.netReturnPct, 2)}</div>
      <div class="kpi-detail mono">Actual Final: ${fmtUsd(s.finalNetEquityUsd)} · B&amp;H ${fmtPct(s.buyHoldReturnPct, 2)}</div>
    </div>
    <div class="kpi-card highlight-crimson">
      <div class="kpi-label">Total Friction Drag</div>
      <div class="kpi-value neg">-${fmtUsd(s.totalFrictionUsd)}</div>
      <div class="kpi-detail mono">-${s.frictionDragPct.toFixed(2)}% drag (Fees ${fmtUsd(s.totalFeeCostUsd)} + Slip ${fmtUsd(s.totalSlippageCostUsd)})</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Annualized Sharpe (Net)</div>
      <div class="kpi-value ${signClass(s.sharpeRatio)}">${s.sharpeRatio.toFixed(2)}</div>
      <div class="kpi-detail mono">Gross Sharpe: ${s.grossSharpeRatio.toFixed(2)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Win Rate &amp; Trades</div>
      <div class="kpi-value">${s.winRatePct.toFixed(1)}%</div>
      <div class="kpi-detail mono">${s.tradeCount} round-trips · PF ${Number.isFinite(s.profitFactor) ? s.profitFactor.toFixed(2) : '∞'}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Max Drawdown (Net)</div>
      <div class="kpi-value neg">${s.maxDrawdownPct.toFixed(2)}%</div>
      <div class="kpi-detail mono">Buy &amp; Hold Max DD: ${s.buyHoldMaxDrawdownPct.toFixed(2)}%</div>
    </div>
  `;

  $('chartBtEquity').innerHTML = renderStrategyEquityChart(bt);
  $('chartBtWaterfall').innerHTML = renderFrictionWaterfallChart(bt);

  $('btTradeCountNote').textContent = `${bt.trades.length} round-trip trades executed on ${pool.name} (${formatDexLabel(pool.dex).name}) · Effective TVL ${fmtUsd(effectiveTvl, 0)}`;
  $('btTradesBody').innerHTML = bt.trades.length
    ? bt.trades
        .map(
          (t, i) => `<tr>
          <td class="mono">${i + 1}</td>
          <td class="mono">${fmtUtc(t.entryTs)}</td>
          <td class="mono">${fmtUtc(t.exitTs)}</td>
          <td class="num">${fmtPrice(t.entryPrice)}</td>
          <td class="num">${fmtPrice(t.exitPrice)}</td>
          <td class="num">${fmtUsd(t.notionalUsd, 0)}</td>
          <td class="num warn">${t.avgSlippageBps.toFixed(1)} bps</td>
          <td class="num neg">-${fmtUsd(t.feeCostUsd + t.slippageCostUsd)}</td>
          <td class="num ${signClass(t.grossPnlUsd)}">${fmtUsd(t.grossPnlUsd)}</td>
          <td class="num ${signClass(t.netPnlUsd)}"><strong>${fmtUsd(t.netPnlUsd)}</strong></td>
        </tr>`
        )
        .join('')
    : '<tr><td colspan="10" style="text-align:center;color:#94a3b8;padding:18px;">No entry signals triggered in this candle window — try another strategy rule or pool.</td></tr>';
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportBacktestCsv() {
  if (!state.lastBtResult) return;
  const { pool, bt } = state.lastBtResult;
  const header = [
    '# RangeForge LP Slippage-Honest Backtest Trade Log',
    '# Data by CoinGecko API (https://www.coingecko.com/en/api)',
    `# Pool: ${pool.name} (${pool.address}) | Strategy: ${bt.config.strategy} | Fee: ${bt.config.feeBps} bps | Pool TVL: ${bt.config.poolTvlUsd}`,
    'trade_no,entry_utc,exit_utc,entry_price,exit_price,notional_usd,avg_slippage_bps,fee_usd,slippage_usd,gross_pnl_usd,net_pnl_usd',
  ];
  const rows = bt.trades.map((t, i) =>
    [
      i + 1,
      new Date(t.entryTs * 1000).toISOString(),
      new Date(t.exitTs * 1000).toISOString(),
      t.entryPrice.toFixed(6),
      t.exitPrice.toFixed(6),
      t.notionalUsd.toFixed(2),
      t.avgSlippageBps.toFixed(2),
      t.feeCostUsd.toFixed(2),
      t.slippageCostUsd.toFixed(2),
      t.grossPnlUsd.toFixed(2),
      t.netPnlUsd.toFixed(2),
    ].join(',')
  );
  downloadFile(`rangeforge_trades_${bt.config.strategy}.csv`, [...header, ...rows].join('\n'), 'text/csv');
  showToast('Downloaded CSV trade log with CoinGecko attribution.');
}

function exportBacktestMarkdown() {
  if (!state.lastBtResult) return;
  const { pool, bt } = state.lastBtResult;
  const s = bt.summary;
  const md = `# RangeForge LP — Slippage-Honest Strategy Backtest Tearsheet

> **Data by CoinGecko API** (https://www.coingecko.com/en/api) · Generated ${new Date().toISOString()}

## Configuration
- **Solana Pool:** ${pool.name} (\`${pool.address}\`) — ${formatDexLabel(pool.dex).name}
- **Strategy Rule:** \`${bt.config.strategy}\`
- **Order Size:** ${fmtUsd(bt.config.tradeSizeUsd, 0)} | **DEX Fee:** ${bt.config.feeBps} bps | **Effective Pool TVL:** ${fmtUsd(bt.config.poolTvlUsd, 0)}
- **Candles Replayed:** ${bt.config.candleCount}

## Performance & Execution Friction Summary
| Metric | Value |
| --- | ---: |
| Gross Return (Zero Friction) | ${fmtPct(s.grossReturnPct, 2)} |
| **Net Realistic Return** | **${fmtPct(s.netReturnPct, 2)}** |
| Buy & Hold Benchmark | ${fmtPct(s.buyHoldReturnPct, 2)} |
| DEX Swap Fees Paid | -${fmtUsd(s.totalFeeCostUsd)} |
| AMM Slippage Impact | -${fmtUsd(s.totalSlippageCostUsd)} |
| Solana Tx Fees | -${fmtUsd(s.totalTxFeeUsd)} |
| **Total Friction Drag** | **-${fmtUsd(s.totalFrictionUsd)} (-${s.frictionDragPct.toFixed(2)}%)** |
| Net Annualized Sharpe Ratio | ${s.sharpeRatio.toFixed(2)} |
| Win Rate / Round-Trips | ${s.winRatePct.toFixed(1)}% (${s.tradeCount} trades) |
| Net Max Drawdown | ${s.maxDrawdownPct.toFixed(2)}% |
`;
  downloadFile(`rangeforge_tearsheet_${bt.config.strategy}.md`, md, 'text/markdown');
  showToast('Downloaded Markdown backtest tearsheet.');
}

// ============================================================================
// VIEW 04: CROSS-ASSET CRYPTO x TOKENIZED RWA HEDGE MATRIX
// ============================================================================

function corrBgColor(r) {
  if (r >= 0.999) return 'rgba(245, 158, 11, 0.30)';
  if (r >= 0.5) return `rgba(245, 158, 11, ${(0.1 + r * 0.22).toFixed(2)})`;
  if (r >= 0.15) return 'rgba(148, 163, 184, 0.14)';
  if (r <= -0.15) return `rgba(14, 165, 233, ${(0.16 + Math.abs(r) * 0.35).toFixed(2)})`;
  return 'rgba(16, 185, 129, 0.12)';
}

function renderRwaView() {
  const snap = state.snapshot;
  if (!snap || !snap.rwaSeries) return;

  const mat = computeCrossAssetMatrix(snap.rwaSeries);
  $('rwaMatrixMeta').textContent = `${mat.dayCount} aligned UTC daily closes (${mat.dates[0]} → ${
    mat.dates[mat.dates.length - 1]
  }) from CoinGecko API v3`;

  // Heatmap table
  const headCols = mat.symbols.map((s) => `<th>${s}</th>`).join('');
  const bodyRows = mat.symbols
    .map((s1) => {
      const cells = mat.symbols
        .map((s2) => {
          const v = mat.matrix[s1][s2];
          return `<td class="heatmap-cell" style="background:${corrBgColor(v)};color:${
            v < 0 ? '#7dd3fc' : v > 0.7 ? '#fde68a' : '#e2e8f0'
          }">${v.toFixed(2)}</td>`;
        })
        .join('');
      return `<tr><th style="text-align:left">${s1}</th>${cells}</tr>`;
    })
    .join('');

  $('rwaHeatmapContainer').innerHTML = `<table class="heatmap-table">
    <thead><tr><th>Asset</th>${headCols}</tr></thead>
    <tbody>${bodyRows}</tbody>
  </table>`;

  // Standalone asset risk table
  const metaBySym = Object.fromEntries((snap.rwaAssets || []).map((a) => [a.symbol, a]));
  $('rwaStatsBody').innerHTML = mat.symbols
    .map((sym) => {
      const st = mat.assetStats[sym];
      const meta = metaBySym[sym] || { assetClass: 'Crypto' };
      const isRwa = meta.assetClass.includes('Tokenized');
      return `<tr>
        <td><strong>${sym}</strong></td>
        <td><span class="badge ${isRwa ? 'badge-cyan' : 'badge-slate'}">${meta.assetClass}</span></td>
        <td class="num ${signClass(st.totalReturnPct)}">${fmtPct(st.totalReturnPct, 2)}</td>
        <td class="num">${st.annVolPct.toFixed(1)}%</td>
        <td class="num neg">${st.maxDrawdownPct.toFixed(2)}%</td>
        <td class="num neg">${st.var95DailyPct.toFixed(2)}%</td>
      </tr>`;
    })
    .join('');

  renderRwaHedgeSimulation();
}

function renderRwaHedgeSimulation() {
  const snap = state.snapshot;
  if (!snap || !snap.rwaSeries) return;

  const w = state.rwaWeights;
  const total = Math.max(1, w.SOL + w.PAXG + w.USDY);
  const pSol = (w.SOL / total) * 100;
  const pPaxg = (w.PAXG / total) * 100;
  const pUsdy = (w.USDY / total) * 100;

  $('rwaWeightSolLabel').textContent = `${pSol.toFixed(0)}%`;
  $('rwaWeightPaxgLabel').textContent = `${pPaxg.toFixed(0)}%`;
  $('rwaWeightUsdyLabel').textContent = `${pUsdy.toFixed(0)}%`;

  const sim = simulateHedgedPortfolio(
    snap.rwaSeries,
    { SOL: w.SOL, PAXG: w.PAXG, USDY: w.USDY },
    { baselineWeights: { SOL: 1 }, capitalUsd: 10000 }
  );

  $('rwaKpis').innerHTML = `
    <div class="kpi-card highlight-emerald">
      <div class="kpi-label">Volatility Cut</div>
      <div class="kpi-value pos">${sim.volReductionPct.toFixed(1)}%</div>
      <div class="kpi-detail mono">${sim.hedged.annVolPct.toFixed(1)}% vs ${sim.baseline.annVolPct.toFixed(1)}%</div>
    </div>
    <div class="kpi-card highlight-emerald">
      <div class="kpi-label">Drawdown Cut</div>
      <div class="kpi-value pos">${sim.drawdownReductionPct.toFixed(1)}%</div>
      <div class="kpi-detail mono">${sim.hedged.maxDrawdownPct.toFixed(1)}% vs ${sim.baseline.maxDrawdownPct.toFixed(1)}%</div>
    </div>
    <div class="kpi-card highlight-amber">
      <div class="kpi-label">30D Hedged Return</div>
      <div class="kpi-value ${signClass(sim.hedged.totalReturnPct)}">${fmtPct(sim.hedged.totalReturnPct, 2)}</div>
      <div class="kpi-detail mono">Unhedged: ${fmtPct(sim.baseline.totalReturnPct, 2)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Daily 95% VaR Saved</div>
      <div class="kpi-value cyan">+${fmtUsd(Math.max(0, sim.var95SavingsUsd), 0)}</div>
      <div class="kpi-detail mono">Per $10K LP book / day</div>
    </div>
  `;

  $('chartRwaHedge').innerHTML = renderRwaHedgeChart(sim);
}

// ============================================================================
// NAVIGATION, LIVE REFRESH & EVENT WIRING
// ============================================================================

function switchView(viewName) {
  state.activeView = viewName;
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.view === viewName);
  });
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${viewName}`);
  });
}

async function handleLiveRefresh() {
  const btn = $('btnRefreshLive');
  btn.disabled = true;
  btn.textContent = '↻ Syncing...';
  try {
    const snap = state.snapshot;
    // 1. Live CoinGecko simple prices for ticker
    const ids = (snap.rwaAssets || []).map((a) => a.coingeckoId);
    const sp = await client.fetchSimplePrices(ids);
    if (sp && Object.keys(sp).length) {
      snap.simplePrices = sp;
    }
    // 2. Live refresh current planner pool & OHLCV
    const poolAddr = state.plannerPoolAddr;
    if (poolAddr) {
      const freshPool = await client.fetchPoolByAddress(poolAddr);
      const idx = snap.featuredPools.findIndex((p) => p.address === poolAddr);
      if (idx >= 0) snap.featuredPools[idx] = { ...snap.featuredPools[idx], ...freshPool };
      const freshOhlcv = await client.fetchPoolOhlcv(poolAddr, {
        timeframe: state.plannerTimeframe,
        limit: state.plannerTimeframe === 'day' ? 30 : 168,
      });
      if (freshOhlcv.ohlcvList.length >= 7) {
        if (state.plannerTimeframe === 'day') snap.ohlcvDay[poolAddr] = freshOhlcv.ohlcvList;
        else snap.ohlcvHour[poolAddr] = freshOhlcv.ohlcvList;
      }
    }
    state.isLiveData = true;
    state.lastUpdatedIso = new Date().toISOString();
    updateStatusPill();
    renderTicker();
    renderPlanner();
    renderComparator();
    renderBacktester();
    showToast('Live prices & Solana pool candles refreshed from CoinGecko API.');
  } catch (err) {
    showToast(`Public rate limit reached (${err.message}). Displaying verified snapshot.`);
  } finally {
    btn.disabled = false;
    btn.textContent = '↻ Refresh Live';
  }
}

async function handleLoadCustomPool() {
  const addr = $('customPoolInput').value.trim();
  if (addr.length < 30) {
    showToast('Enter a valid Solana pool address (Base58).');
    return;
  }
  showToast('Querying live Solana pool & OHLCV from GeckoTerminal...');
  try {
    const pool = await client.fetchPoolByAddress(addr);
    const ohlcv = await client.fetchPoolOhlcv(addr, { timeframe: 'hour', limit: 168 });
    if (!ohlcv.ohlcvList.length) {
      showToast('Pool found, but no hourly OHLCV candles available.');
      return;
    }
    state.snapshot.ohlcvHour[pool.address] = ohlcv.ohlcvList;
    if (!state.snapshot.featuredPools.some((p) => p.address === pool.address)) {
      state.snapshot.featuredPools.unshift(pool);
    }
    state.plannerPoolAddr = pool.address;
    state.plannerFeeOverride = false;
    state.isLiveData = true;
    state.lastUpdatedIso = new Date().toISOString();
    updateStatusPill();
    populatePoolSelectors();
    syncPlannerPoolDefaults(pool);
    renderPlanner();
    showToast(`Loaded live pool: ${pool.name} (${formatDexLabel(pool.dex).name})`);
  } catch (err) {
    showToast(`Could not load pool: ${err.message}`);
  }
}

async function handleLookupCustomMint() {
  const mint = $('compCustomMint').value.trim();
  if (mint.length < 30) {
    showToast('Enter a valid Solana SPL token mint address.');
    return;
  }
  showToast('Querying live Solana DEX pools for custom mint...');
  try {
    const pools = await client.fetchTokenPools(mint, { sort: 'h24_volume_usd_desc', page: 1 });
    if (!pools.length) {
      showToast('No Solana pools found for this SPL mint.');
      return;
    }
    const label = mint.slice(0, 6).toUpperCase();
    state.snapshot.poolsByToken[label] = pools;
    if (!state.snapshot.tokens.some((t) => t.symbol === label)) {
      state.snapshot.tokens.push({ symbol: label, name: label, mint, category: 'Custom' });
    }
    state.compToken = label;
    state.isLiveData = true;
    state.lastUpdatedIso = new Date().toISOString();
    updateStatusPill();
    renderComparatorTokens();
    renderComparator();
    showToast(`Loaded ${pools.length} live Solana pools for ${mint.slice(0, 8)}...`);
  } catch (err) {
    showToast(`Live mint lookup failed: ${err.message}`);
  }
}

function wireEvents() {
  // Tabs
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchView(tab.dataset.view));
  });

  // Topbar actions
  $('btnRefreshLive').addEventListener('click', handleLiveRefresh);
  $('btnApiKeyModal').addEventListener('click', () => $('apiKeyModal').classList.add('open'));
  $('btnCloseModal').addEventListener('click', () => $('apiKeyModal').classList.remove('open'));
  $('btnSaveApiKey').addEventListener('click', () => {
    const demoKey = $('inputDemoKey').value.trim();
    const proKey = $('inputProKey').value.trim();
    client.setApiKey({ demoApiKey: demoKey, proApiKey: proKey });
    $('btnApiKeyModal').textContent = proKey
      ? '🔑 Pro Key (Session)'
      : demoKey
        ? '🔑 Demo Key (Session)'
        : '🔑 Keyless Mode';
    $('apiKeyModal').classList.remove('open');
    showToast(demoKey || proKey ? 'Session-only CoinGecko key applied.' : 'Switched to keyless public mode.');
  });

  // View 1: Planner controls
  $('plannerPoolSelect').addEventListener('change', (e) => {
    state.plannerPoolAddr = e.target.value;
    state.plannerFeeOverride = false;
    syncPlannerPoolDefaults(getPoolByAddress(state.plannerPoolAddr));
    renderPlanner();
  });
  $('btnLoadCustomPool').addEventListener('click', handleLoadCustomPool);

  $('plannerTfChips').querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $('plannerTfChips').querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.plannerTimeframe = chip.dataset.tf;
      renderPlanner();
    });
  });

  $('plannerCapital').addEventListener('input', (e) => {
    state.plannerCapital = Number(e.target.value);
    renderPlanner();
    renderComparator();
  });

  $('rangePresetChips').querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $('rangePresetChips').querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.plannerLowerPct = Number(chip.dataset.low);
      state.plannerUpperPct = Number(chip.dataset.high);
      $('plannerLowerPct').value = String(state.plannerLowerPct);
      $('plannerUpperPct').value = String(state.plannerUpperPct);
      renderPlanner();
    });
  });

  $('plannerLowerPct').addEventListener('input', (e) => {
    state.plannerLowerPct = Number(e.target.value);
    $('rangePresetChips').querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
    renderPlanner();
  });

  $('plannerUpperPct').addEventListener('input', (e) => {
    state.plannerUpperPct = Number(e.target.value);
    $('rangePresetChips').querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
    renderPlanner();
  });

  $('plannerFeeTier').addEventListener('change', (e) => {
    state.plannerFeeRate = Number(e.target.value);
    state.plannerFeeOverride = true;
    $('plannerFeeSourceLabel').textContent = 'User Override';
    renderPlanner();
  });

  $('plannerRebalance').addEventListener('change', (e) => {
    state.plannerRebalance = e.target.value;
    renderPlanner();
  });

  $('plannerPoolConc').addEventListener('input', (e) => {
    state.plannerPoolConc = Number(e.target.value);
    renderPlanner();
  });

  // View 2: Comparator controls
  $('compRangeSelect').addEventListener('change', (e) => {
    state.compRangePct = Number(e.target.value);
    renderComparator();
  });
  $('compShowFlagged').addEventListener('change', (e) => {
    state.compShowFlagged = e.target.checked;
    renderComparator();
  });
  $('btnCompLookupMint').addEventListener('click', handleLookupCustomMint);

  // View 3: Backtester controls
  $('btPoolSelect').addEventListener('change', (e) => {
    state.btPoolAddr = e.target.value;
    renderBacktester();
  });
  $('btStrategySelect').addEventListener('change', (e) => {
    state.btStrategy = e.target.value;
    renderBacktester();
  });
  $('btTradeSize').addEventListener('input', (e) => {
    state.btTradeSize = Number(e.target.value);
    renderBacktester();
  });
  $('btFeeBps').addEventListener('input', (e) => {
    state.btFeeBps = Number(e.target.value);
    renderBacktester();
  });
  $('btDepthScale').addEventListener('change', (e) => {
    state.btDepthScale = Number(e.target.value);
    renderBacktester();
  });
  $('btnExportCsv').addEventListener('click', exportBacktestCsv);
  $('btnExportMd').addEventListener('click', exportBacktestMarkdown);

  // View 4: RWA controls
  $('rwaPresetChips').querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $('rwaPresetChips').querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.rwaWeights = {
        SOL: Number(chip.dataset.sol),
        PAXG: Number(chip.dataset.paxg),
        USDY: Number(chip.dataset.usdy),
      };
      $('rwaWeightSol').value = String(state.rwaWeights.SOL);
      $('rwaWeightPaxg').value = String(state.rwaWeights.PAXG);
      $('rwaWeightUsdy').value = String(state.rwaWeights.USDY);
      renderRwaHedgeSimulation();
    });
  });

  const bindRwaSlider = (id, key) => {
    $(id).addEventListener('input', (e) => {
      state.rwaWeights[key] = Number(e.target.value);
      $('rwaPresetChips').querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      renderRwaHedgeSimulation();
    });
  };
  bindRwaSlider('rwaWeightSol', 'SOL');
  bindRwaSlider('rwaWeightPaxg', 'PAXG');
  bindRwaSlider('rwaWeightUsdy', 'USDY');
}

async function boot() {
  wireEvents();
  try {
    const res = await fetch('./snapshot_data.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.snapshot = await res.json();
    state.lastUpdatedIso = state.snapshot.generatedAt || new Date().toISOString();
    state.isLiveData = false;
    updateStatusPill();
    renderTicker();
    populatePoolSelectors();
    syncPlannerPoolDefaults(getPoolByAddress(state.plannerPoolAddr));
    renderPlanner();
    renderComparatorTokens();
    renderComparator();
    renderBacktester();
    renderRwaView();
  } catch (err) {
    $('statusText').textContent = 'Snapshot load error';
    showToast(`Failed to load snapshot_data.json: ${err.message}`);
  }
}

boot();
