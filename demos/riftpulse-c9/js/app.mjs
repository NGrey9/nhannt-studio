// RiftPulse C9 — Interactive Esports Coaching Workbench Controller.
// Seamlessly operates in BOTH modes:
//   - Full-stack Node.js backend (/api/*) when running `npm start` or JetBrains WebStorm Run Config
//   - Zero-404 standalone static mode (GitHub Pages) powered by the exact same shared ES engine modules!

import {
  CHAMPIONS,
  CHAMPION_BY_ID,
  DEFAULT_DDRAGON_PATCH,
  ROLES,
  championFallbackColor,
  championIconUrl,
} from '../engine/champions.mjs';
import {
  DRAFT_SEQUENCE,
  buildDraftMarkdown,
  evaluateDraftState,
} from '../engine/fearless_engine.mjs';
import {
  buildScoutingMarkdown,
  buildScoutingReport,
} from '../engine/macro_engine.mjs';
import {
  CLOUD9_BLUE_PROFILE,
  DEFAULT_DEMO_SERIES_HISTORY,
  SYNTHETIC_TEAMS,
} from '../engine/synthetic_fixture.mjs';
import {
  escapeSvgText as esc,
  renderCompRadarSvg,
  renderGoldCurveSvg,
  renderRiftMapSvg,
} from './visuals.mjs';

// Pre-staged Game 3 opening (6 Phase-1 bans + B1, R1, R2) so coaches land straight on live Blue Pick 2 (B2)
const INITIAL_G3_ACTIONS = [
  'Rell', 'Ambessa', 'Viego', 'Kalista', 'Nautilus', 'Yone', // 6 Phase-1 Bans
  'Orianna', 'Gnar', 'Poppy', // B1, R1, R2 -> currently Blue Pick 2 (Step 10/20)!
];

const state = {
  view: 'draft',
  patch: DEFAULT_DDRAGON_PATCH,
  backendOnline: false,
  pipeline: {
    activeMode: 'synthetic_demo',
    gridApiConfigured: false,
    externalDirAvailable: false,
    externalSeriesFiles: 0,
    licenseFirewall: 'ACTIVE — zero raw GRID telemetry files committed in repository',
    supportedTitle: 'League of Legends (GRID titleId=3)',
  },
  opponentTeamId: SYNTHETIC_TEAMS[0].id,
  priorGames: structuredClone(DEFAULT_DEMO_SERIES_HISTORY),
  actions: [...INITIAL_G3_ACTIONS],
  roleFilter: 'ALL',
  searchQuery: '',
  onlyAvailable: false,
  mapSide: 'all',
  mapClockSec: 1800,
  layerPaths: true,
  layerWards: true,
  layerSkirmish: true,
  evaluation: null,
  scouting: null,
};

function portraitHtml(champId, sizeClass = '') {
  const champ = CHAMPION_BY_ID.get(champId);
  const label = champ ? champ.name.slice(0, 2).toUpperCase() : '--';
  const color = championFallbackColor(champ);
  const src = championIconUrl(champId, state.patch);
  return `<img src="${esc(src)}" alt="${esc(champ?.name ?? champId)}" loading="lazy" data-fallback-label="${esc(label)}" data-fallback-color="${esc(color)}" class="${esc(sizeClass)}" />`;
}

function attachImageFallbacks(root) {
  root.querySelectorAll('img[data-fallback-label]').forEach((img) => {
    if (img.dataset.boundFallback) return;
    img.dataset.boundFallback = '1';
    img.addEventListener('error', () => {
      const parent = img.parentElement;
      if (!parent) return;
      parent.textContent = img.dataset.fallbackLabel || '??';
      parent.style.background = img.dataset.fallbackColor || '#1e293b';
      parent.style.color = '#070c15';
    }, { once: true });
  });
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-open');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-open'), 2600);
}

let requestSeq = 0;

function downloadMarkdown(filename, content) {
  const preview = document.getElementById('markdownPreview');
  if (preview) preview.textContent = content;
  try {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    // Fallback preview already populated
  }
  showToast(`Exported ${filename}`);
}

const PATCH_RE = /^\d+\.\d+\.\d+$/;

async function detectBackend() {
  const host = window.location.hostname;
  const allowApiProbe = host === '127.0.0.1' || host === 'localhost' || new URLSearchParams(window.location.search).get('api') === '1';

  if (allowApiProbe) {
    try {
      const res = await fetch('./api/catalog', { headers: { accept: 'application/json' } });
      if (res.ok) {
        const data = await res.json();
        if (typeof data?.patch === 'string' && PATCH_RE.test(data.patch)) state.patch = data.patch;
        if (data?.pipeline) state.pipeline = data.pipeline;
        state.backendOnline = true;
      }
    } catch {
      // Fall through cleanly to static engine mode
    }
  }

  if (!state.backendOnline) {
    // Static GitHub Pages mode (zero /api 404s): read live Riot Data Dragon patch directly
    try {
      const vr = await fetch('https://ddragon.leagueoflegends.com/api/versions.json');
      if (vr.ok) {
        const vers = await vr.json();
        if (Array.isArray(vers) && typeof vers[0] === 'string' && PATCH_RE.test(vers[0])) state.patch = vers[0];
      }
    } catch {
      // Offline fallback to DEFAULT_DDRAGON_PATCH
    }
  }

  const badge = document.getElementById('modeBadgeText');
  if (badge) {
    const modeTag = state.pipeline.activeMode === 'live_grid_graphql'
      ? 'LIVE GRID API'
      : state.pipeline.activeMode === 'external_stl_dir'
        ? 'LOCAL GRID STL'
        : 'SYNTHETIC DEMO';
    badge.textContent = `${modeTag} · PATCH ${state.patch}`;
  }
}

async function computeState() {
  const seq = ++requestSeq;
  if (state.backendOnline) {
    try {
      const [dRes, sRes] = await Promise.all([
        fetch('./api/draft/evaluate', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            priorGames: state.priorGames,
            actions: state.actions,
            opponentTeamId: state.opponentTeamId,
          }),
        }),
        fetch(`./api/scouting?team=${encodeURIComponent(state.opponentTeamId)}&side=${encodeURIComponent(state.mapSide)}&clock=${state.mapClockSec}`),
      ]);
      if (dRes.ok && sRes.ok) {
        const [evData, scData] = await Promise.all([dRes.json(), sRes.json()]);
        if (seq !== requestSeq) return false;
        state.evaluation = evData;
        state.scouting = scData;
        return true;
      }
    } catch {
      state.backendOnline = false;
    }
  }

  if (seq !== requestSeq) return false;
  state.evaluation = evaluateDraftState({
    priorGames: state.priorGames,
    actions: state.actions,
    opponentTeamId: state.opponentTeamId,
  });
  state.scouting = buildScoutingReport(state.opponentTeamId, {
    side: state.mapSide,
    maxClockSec: state.mapClockSec,
    sourceMode: state.pipeline.activeMode,
  });
  return true;
}

function renderDraftView() {
  const ev = state.evaluation;
  if (!ev) return;

  // Game Pills (G1..G5)
  const pillsEl = document.getElementById('gamePills');
  pillsEl.innerHTML = [1, 2, 3, 4, 5].map((gNum) => {
    const past = state.priorGames.find((g) => g.gameNumber === gNum);
    if (past) {
      const cls = past.winner === 'blue' ? 'done-blue' : 'done-red';
      return `<span class="game-pill ${cls}">G${gNum} ${past.winner === 'blue' ? 'C9' : ev.red.tag}</span>`;
    }
    if (gNum === ev.gameNumber) {
      return `<span class="game-pill is-live">G${gNum} LIVE</span>`;
    }
    return `<span class="game-pill">G${gNum}</span>`;
  }).join('');

  document.getElementById('fearlessCounterText').textContent = `${ev.fearlessLockedCount} FEARLESS LOCKED`;

  // Active Turn Banner
  const banner = document.getElementById('turnBanner');
  banner.classList.remove('is-red', 'is-done');
  if (ev.complete) {
    banner.classList.add('is-done');
    document.getElementById('turnPhase').textContent = 'DRAFT COMPLETE';
    document.getElementById('turnLabel').textContent = `Game ${ev.gameNumber} Locked · Ready for Next Game`;
    document.getElementById('turnStep').textContent = '20 / 20';
  } else {
    if (ev.nextSlot.side === 'red') banner.classList.add('is-red');
    document.getElementById('turnPhase').textContent = `PHASE ${ev.nextSlot.phase} ${ev.nextSlot.type.toUpperCase()}`;
    document.getElementById('turnLabel').textContent = ev.nextSlot.label;
    document.getElementById('turnStep').textContent = `STEP ${ev.nextSlot.step} / ${ev.totalSteps}`;
  }

  document.getElementById('btnSimStep').disabled = ev.complete;
  document.getElementById('btnAutoFinish').disabled = ev.complete;
  document.getElementById('btnNextGame').disabled = !ev.complete || ev.gameNumber >= 5;
  document.getElementById('btnUndo').disabled = state.actions.length === 0;

  // Win Probability
  document.getElementById('blueTeamName').textContent = ev.blue.name;
  document.getElementById('redTeamName').textContent = ev.red.name;
  document.getElementById('blueProbChip').textContent = `${ev.blue.winProb.toFixed(1)}%`;
  document.getElementById('redProbChip').textContent = `${ev.red.winProb.toFixed(1)}%`;
  document.getElementById('wpBlueTag').textContent = ev.blue.tag;
  document.getElementById('wpRedTag').textContent = ev.red.tag;
  document.getElementById('wpBluePct').textContent = `${ev.blue.winProb.toFixed(1)}%`;
  document.getElementById('wpRedPct').textContent = `${ev.red.winProb.toFixed(1)}%`;
  document.getElementById('wpBlueFill').style.width = `${ev.blue.winProb}%`;
  document.getElementById('wpRedFill').style.width = `${ev.red.winProb}%`;

  // Bans
  const renderBans = (elId, bans) => {
    const el = document.getElementById(elId);
    el.innerHTML = [0, 1, 2, 3, 4].map((i) => {
      const id = bans[i];
      if (!id) return `<div class="ban-slot">B${i + 1}</div>`;
      return `<div class="ban-slot is-filled" title="Banned: ${esc(CHAMPION_BY_ID.get(id)?.name ?? id)}">${portraitHtml(id)}</div>`;
    }).join('');
    attachImageFallbacks(el);
  };
  renderBans('blueBans', ev.blue.bans);
  renderBans('redBans', ev.red.bans);

  // Picks by Role
  const oppRoster = state.scouting?.team?.roster ?? [];
  const renderPicks = (elId, sideObj, roster, isBlue) => {
    const el = document.getElementById(elId);
    const activeTurnSide = !ev.complete && ev.nextSlot.type === 'pick' && ((isBlue && ev.nextSlot.side === 'blue') || (!isBlue && ev.nextSlot.side === 'red'));
    let highlightedOpen = false;

    el.innerHTML = ROLES.map((role) => {
      const champId = sideObj.roleAssignments[role];
      const champ = champId ? CHAMPION_BY_ID.get(champId) : null;
      const player = roster.find((r) => r.role === role);
      const isHighlight = activeTurnSide && !champ && !highlightedOpen;
      if (isHighlight) highlightedOpen = true;

      return `
        <div class="pick-slot ${isHighlight ? 'is-active-turn' : ''}">
          <div class="portrait-box">${champ ? portraitHtml(champ.id) : esc(role)}</div>
          <div class="pick-meta">
            <div class="pick-role-row">
              <span class="role-tag">${esc(role)}</span>
              <span class="player-handle">${esc(player?.handle ?? '')}</span>
            </div>
            <div class="pick-champ-name ${champ ? '' : 'empty'}">${champ ? esc(champ.name) : (isHighlight ? 'Selecting now...' : 'Open slot')}</div>
          </div>
          ${champ ? `<span class="dmg-badge ${esc(champ.dmg)}">${esc(champ.dmg)}</span>` : ''}
        </div>
      `;
    }).join('');
    attachImageFallbacks(el);
  };
  renderPicks('bluePicks', ev.blue, CLOUD9_BLUE_PROFILE.roster, true);
  renderPicks('redPicks', ev.red, oppRoster, false);

  // Blue AD/AP split & warnings (hide zero-width slice cleanly to avoid vertical text wrap)
  const { adPct, apPct } = ev.blue.profile.damageSplit;
  const adEl = document.getElementById('blueAdBar');
  const apEl = document.getElementById('blueApBar');
  adEl.style.display = adPct > 0 ? 'flex' : 'none';
  adEl.style.width = `${adPct}%`;
  adEl.textContent = adPct >= 18 ? `AD ${adPct}%` : '';
  apEl.style.display = apPct > 0 ? 'flex' : 'none';
  apEl.style.width = `${apPct}%`;
  apEl.textContent = apPct >= 18 ? `AP ${apPct}%` : '';
  document.getElementById('blueWarnings').innerHTML = ev.blue.profile.warnings
    .map((w) => `<div class="warn-item">&#9888; ${esc(w)}</div>`)
    .join('');

  // Top-5 Recommendations
  const recHeading = document.getElementById('recHeading');
  recHeading.textContent = ev.nextSlot
    ? `Top 5 for ${ev.nextSlot.label}`
    : `Game ${ev.gameNumber} Complete`;

  const recList = document.getElementById('recommendationsList');
  if (ev.complete || ev.recommendations.length === 0) {
    recList.innerHTML = `<div class="warn-item">All 20 picks &amp; bans locked. Click <strong>Lock &amp; Next Game</strong> to push these 10 picks into Hard Fearless Game ${Math.min(5, ev.gameNumber + 1)}!</div>`;
  } else {
    recList.innerHTML = ev.recommendations.map((rec, idx) => {
      const badgesHtml = rec.badges.map((b) => {
        const cls = b.split(' ')[0];
        return `<span class="factor-badge ${esc(cls)}">${esc(b)}</span>`;
      }).join('');
      const deltaStr = `${rec.estWinDelta >= 0 ? '+' : ''}${rec.estWinDelta.toFixed(1)}%`;
      return `
        <button class="rec-row" data-pick-id="${esc(rec.id)}">
          <span class="rec-rank">#${idx + 1}</span>
          <div class="portrait-box" style="width:34px;height:34px">${portraitHtml(rec.id)}</div>
          <div class="rec-info">
            <div class="rec-top">
              <span class="rec-name">${esc(rec.name)}</span>
              ${badgesHtml}
            </div>
            <div class="rec-rationale">${esc(rec.rationale)}</div>
          </div>
          <span class="rec-score">${esc(deltaStr)}</span>
        </button>
      `;
    }).join('');
    attachImageFallbacks(recList);
  }

  // 6-Axis Radar SVG
  document.getElementById('compRadarWrap').innerHTML = renderCompRadarSvg(ev.blue.profile.axes, ev.red.profile.axes);

  // Role-Pool Fearless Stress Panel
  document.getElementById('roleStressList').innerHTML = ev.roleStress.map((rs) => `
    <div class="stress-row">
      <div class="stress-top">
        <strong>${esc(rs.role)} · ${esc(rs.opponentHandle)}</strong>
        <span class="sev-pill ${esc(rs.severity)}">${esc(rs.severity)}</span>
      </div>
      <div class="stress-bar">
        <div class="stress-bar-fill ${esc(rs.severity)}" style="width:${Math.max(8, rs.opponentComfortPct)}%"></div>
      </div>
      <div class="stress-sub">Comfort left: <strong>${rs.opponentComfortRemaining}/${rs.opponentComfortTotal}</strong> · Meta S/A: ${rs.metaRemaining}/${rs.metaTotal}</div>
    </div>
  `).join('');

  // Champion Pool Grid
  const fearlessMap = new Map(ev.fearlessLocked.map((f) => [f.id, f.gameNumber]));
  const currentUsed = new Set([...ev.blue.bans, ...ev.red.bans, ...ev.blue.picks, ...ev.red.picks]);
  const q = state.searchQuery.trim().toLowerCase();

  const filtered = CHAMPIONS.filter((c) => {
    if (state.roleFilter !== 'ALL' && !c.roles.includes(state.roleFilter)) return false;
    if (q && !c.name.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q)) return false;
    if (state.onlyAvailable && (fearlessMap.has(c.id) || currentUsed.has(c.id))) return false;
    return true;
  });

  const gridEl = document.getElementById('championGrid');
  gridEl.innerHTML = filtered.map((c) => {
    const fGame = fearlessMap.get(c.id);
    const used = currentUsed.has(c.id);
    const disabled = Boolean(fGame || used || ev.complete);
    const cls = fGame ? 'is-fearless' : used ? 'is-used' : '';
    const badge = fGame
      ? `<span class="tile-badge fearless">G${fGame}</span>`
      : used
        ? '<span class="tile-badge used">OUT</span>'
        : c.tier === 'S'
          ? '<span class="tile-badge tier-s">S</span>'
          : '';
    return `
      <button class="champ-tile ${cls}" data-pick-id="${esc(c.id)}" ${disabled ? 'disabled' : ''} title="${esc(`${c.name} (${c.roles.join('/')}, ${c.tier}-tier, ${c.dmg})`)}">
        ${badge}
        <div class="tile-img">${portraitHtml(c.id)}</div>
        <span class="tile-name">${esc(c.name)}</span>
      </button>
    `;
  }).join('');
  attachImageFallbacks(gridEl);

  // Bottom Hard-Fearless Graveyard Archive
  document.getElementById('graveyardSummary').textContent = state.priorGames.length > 0
    ? `Games 1–${state.priorGames.length} · ${ev.fearlessLockedCount} Champions Permanently Exhausted`
    : 'Game 1 — Full Champion Pool Open';

  const graveEl = document.getElementById('graveyardRows');
  graveEl.innerHTML = state.priorGames.map((g) => {
    const picks = [...(g.bluePicks ?? []), ...(g.redPicks ?? [])].map((p) => (typeof p === 'string' ? p : p.id));
    return `
      <div class="grave-row">
        <span class="grave-label">GAME ${g.gameNumber} (${g.winner === 'blue' ? 'C9 WIN' : `${esc(ev.red.tag)} WIN`})</span>
        <div class="grave-chips">
          ${picks.map((id) => `<span class="grave-chip">${portraitHtml(id)}<span>${esc(CHAMPION_BY_ID.get(id)?.name ?? id)}</span></span>`).join('')}
        </div>
      </div>
    `;
  }).join('');
  attachImageFallbacks(graveEl);
}

function renderMacroView() {
  const sc = state.scouting;
  if (!sc) return;
  const t = sc.team;

  document.getElementById('mapTeamTitle').textContent = `${t.name} (${t.tag}) — Early Pathing & Objective Vision`;
  const mins = Math.floor(state.mapClockSec / 60);
  const secs = String(state.mapClockSec % 60).padStart(2, '0');
  document.getElementById('clockDisplay').textContent = `${mins}:${secs}`;

  const mapWrap = document.getElementById('riftMapWrap');
  mapWrap.innerHTML = renderRiftMapSvg(sc.mapOverlay, {
    showPaths: state.layerPaths,
    showWards: state.layerWards,
    showSkirmish: state.layerSkirmish,
  });

  mapWrap.querySelectorAll('.map-hit').forEach((node) => {
    node.addEventListener('mouseenter', () => {
      document.getElementById('mapHoverCaption').textContent = node.getAttribute('data-caption') || '';
    });
  });

  // KPI Grid
  document.getElementById('macroKpis').innerHTML = `
    <div class="kpi-box">
      <div class="micro-label">FIRST DRAGON CONTROL</div>
      <div class="kpi-val cyan">${Math.round(t.firstDragonRate * 100)}%</div>
      <div class="kpi-sub">${t.objectiveSetupLeadSec.drake1}s avg pre-spawn ward lead · n=${t.sampleGames}</div>
    </div>
    <div class="kpi-box">
      <div class="micro-label">VOIDGRUBS CONTROL</div>
      <div class="kpi-val gold">${Math.round(t.voidgrubControlRate * 100)}%</div>
      <div class="kpi-sub">${t.objectiveSetupLeadSec.voidgrubs}s pre-spawn setup · Herald ${Math.round(t.heraldRate * 100)}%</div>
    </div>
    <div class="kpi-box">
      <div class="micro-label">SIDE WIN RATE</div>
      <div class="kpi-val emerald">${Math.round(t.blueWinRate * 100)}% / ${Math.round(t.redWinRate * 100)}%</div>
      <div class="kpi-sub">Blue vs Red · Avg game ${t.avgGameDurationMin} min</div>
    </div>
    <div class="kpi-box">
      <div class="micro-label">EARLY TEMPO (FB / FT)</div>
      <div class="kpi-val">${Math.round(t.firstBloodRate * 100)}% / ${Math.round(t.firstTowerRate * 100)}%</div>
      <div class="kpi-sub">XP@15 +${t.avgXpDiff15} · CS@15 +${t.avgCsDiff15}</div>
    </div>
  `;

  document.getElementById('gd15Pill').textContent = `${t.avgGoldDiff15 >= 0 ? '+' : ''}${t.avgGoldDiff15.toLocaleString()}g @15`;
  document.getElementById('goldCurveWrap').innerHTML = renderGoldCurveSvg(t.goldCurve);

  document.getElementById('junglePathsList').innerHTML = (sc.mapOverlay.junglePaths.length > 0
    ? sc.mapOverlay.junglePaths
    : [{ label: 'No pathing routes active under current side/clock filter', share: 0, avgArrivalSec: 0, winRate: 0 }]
  ).map((p) => {
    const aMin = Math.floor((p.avgArrivalSec || 0) / 60);
    const aSec = String((p.avgArrivalSec || 0) % 60).padStart(2, '0');
    return `
      <div class="path-row">
        <div class="path-top">
          <span>${esc(p.label)}</span>
          <span style="color:#7dd3fc;font-family:var(--font-mono)">${Math.round((p.share || 0) * 100)}%</span>
        </div>
        <div class="stress-bar"><div class="stress-bar-fill HEALTHY" style="width:${Math.round((p.share || 0) * 100)}%"></div></div>
        <div class="path-meta">Avg arrival ${aMin}:${aSec} · Uncontested WR ${Math.round((p.winRate || 0) * 100)}%</div>
      </div>
    `;
  }).join('');

  const leads = t.objectiveSetupLeadSec;
  document.getElementById('objectiveLeadList').innerHTML = [
    ['Voidgrubs (6:00)', leads.voidgrubs],
    ['First Drake (5:00)', leads.drake1],
    ['Rift Herald (14:00)', leads.herald],
    ['Baron Nashor (25:00)', leads.baron],
  ].map(([name, sec]) => `
    <div class="obj-tile">
      <span class="obj-name">${esc(name)}</span>
      <span class="obj-sec">-${sec}s</span>
    </div>
  `).join('');
}

function renderBriefView() {
  const sc = state.scouting;
  if (!sc) return;
  const t = sc.team;

  document.getElementById('briefTeamTitle').textContent = `Anti-Strat Preparation Brief — ${t.name} (${t.tag})`;

  document.getElementById('antiStratGrid').innerHTML = sc.antiStrat.map((card) => `
    <article class="strat-card ${esc(card.priority)}">
      <div class="strat-top">
        <span class="micro-label" style="margin:0">${esc(card.category)}</span>
        <span class="sev-pill ${card.priority === 'CRITICAL' ? 'CRITICAL' : card.priority === 'HIGH' ? 'PINCHED' : 'HEALTHY'}">${esc(card.priority)}</span>
      </div>
      <h3 class="strat-title">${esc(card.title)}</h3>
      <div class="strat-ev">${esc(card.evidence)}</div>
      <p class="strat-act">${esc(card.action)}</p>
    </article>
  `).join('');

  const stressByRole = new Map((state.evaluation?.roleStress ?? []).map((rs) => [rs.role, rs]));
  document.getElementById('rosterTableBody').innerHTML = t.roster.map((p) => {
    const top2Games = (p.pool[0]?.games ?? 0) + (p.pool[1]?.games ?? 0);
    const concentration = Math.round((top2Games / Math.max(1, t.sampleGames)) * 100);
    const concTier = concentration >= 60 ? 'NARROW' : concentration >= 48 ? 'MODERATE' : 'DEEP';
    const liveStress = stressByRole.get(p.role);
    const liveSev = liveStress?.severity ?? 'HEALTHY';
    const liveLeft = liveStress ? `${liveStress.opponentComfortRemaining}/${liveStress.opponentComfortTotal}` : `${p.pool.length}/${p.pool.length}`;
    const poolSummary = p.pool
      .map((c) => `${CHAMPION_BY_ID.get(c.id)?.name ?? c.id} (${c.games}g · ${Math.round(c.wr * 100)}%)`)
      .join(', ');
    return `
      <tr>
        <td><strong>${esc(p.role)}</strong></td>
        <td>${esc(p.handle)}</td>
        <td>${esc(poolSummary)}</td>
        <td><span class="sev-pill ${esc(liveSev)}">${esc(liveSev)} (${esc(liveLeft)})</span> <span style="color:var(--text-dim);font-family:var(--font-mono);font-size:10px">${esc(concTier)} ${concentration}%</span></td>
      </tr>
    `;
  }).join('');

  const p = state.pipeline;
  document.getElementById('pipelineDetails').innerHTML = [
    ['Active Mode', p.activeMode],
    ['Backend API', state.backendOnline ? 'CONNECTED (Node HTTP)' : 'STATIC ENGINE (Zero-404)'],
    ['GRID GraphQL Key', p.gridApiConfigured ? 'CONFIGURED' : 'OPTIONAL (Demo Ready)'],
    ['External STL_DATA_DIR', p.externalDirAvailable ? `${p.externalSeriesFiles} series files` : 'NOT ATTACHED'],
    ['Data Dragon Patch', state.patch],
    ['License Firewall', 'ENFORCED (0 GRID files in repo)'],
  ].map(([k, v]) => `
    <div class="pipe-row">
      <span class="pipe-key">${esc(k)}</span>
      <span class="pipe-val">${esc(v)}</span>
    </div>
  `).join('');
}

async function refreshAll() {
  const isLatest = await computeState();
  if (!isLatest) return;
  renderDraftView();
  renderMacroView();
  renderBriefView();
}

function switchView(viewName) {
  state.view = viewName;
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const active = btn.dataset.view === viewName;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.view-pane').forEach((pane) => {
    pane.classList.toggle('is-active', pane.id === `view-${viewName}`);
  });
}

async function applyChampionAction(champId) {
  if (!state.evaluation || state.evaluation.complete) return;
  const locked = new Set(state.evaluation.fearlessLocked.map((f) => f.id));
  const used = new Set([
    ...state.evaluation.blue.bans,
    ...state.evaluation.red.bans,
    ...state.evaluation.blue.picks,
    ...state.evaluation.red.picks,
  ]);
  if (locked.has(champId) || used.has(champId)) return;
  state.actions.push(champId);
  await refreshAll();
}

function wireEvents() {
  // Topbar Opponent Dropdown
  const sel = document.getElementById('opponentSelect');
  sel.innerHTML = SYNTHETIC_TEAMS.map((t) => `<option value="${esc(t.id)}">${esc(t.name)} (${esc(t.tag)})</option>`).join('');
  sel.value = state.opponentTeamId;
  sel.addEventListener('change', async () => {
    state.opponentTeamId = sel.value;
    await refreshAll();
    showToast(`Switched scouting profile to ${state.scouting.team.name}`);
  });

  // Navigation Tabs
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  // Click delegation for recommendations & champion grid
  const onPickClick = async (e) => {
    const target = e.target.closest('[data-pick-id]');
    if (!target || target.disabled) return;
    await applyChampionAction(target.dataset.pickId);
  };
  document.getElementById('recommendationsList').addEventListener('click', onPickClick);
  document.getElementById('championGrid').addEventListener('click', onPickClick);

  // Series Controls
  document.getElementById('btnSimStep').addEventListener('click', async () => {
    const top = state.evaluation?.recommendations?.[0];
    if (!top) return;
    await applyChampionAction(top.id);
  });

  document.getElementById('btnAutoFinish').addEventListener('click', async () => {
    while (state.actions.length < DRAFT_SEQUENCE.length) {
      const localEval = evaluateDraftState({
        priorGames: state.priorGames,
        actions: state.actions,
        opponentTeamId: state.opponentTeamId,
      });
      if (localEval.complete || localEval.recommendations.length === 0) break;
      state.actions.push(localEval.recommendations[0].id);
    }
    await refreshAll();
    showToast(`Simulated full Game ${state.evaluation.gameNumber} Fearless draft`);
  });

  document.getElementById('btnNextGame').addEventListener('click', async () => {
    const ev = state.evaluation;
    if (!ev || !ev.complete || ev.gameNumber >= 5) return;
    const winner = ev.blue.winProb >= 50 ? 'blue' : 'red';
    state.priorGames.push({
      gameNumber: ev.gameNumber,
      winner,
      durationMin: 31.2,
      blueBans: [...ev.blue.bans],
      redBans: [...ev.red.bans],
      bluePicks: ev.blue.picks.map((id) => ({ id })),
      redPicks: ev.red.picks.map((id) => ({ id })),
    });
    state.actions = [];
    await refreshAll();
    showToast(`Locked Game ${ev.gameNumber} into Hard Fearless Pool (${state.evaluation.fearlessLockedCount} locked for Game ${state.evaluation.gameNumber})`);
  });

  document.getElementById('btnUndo').addEventListener('click', async () => {
    if (state.actions.length === 0) return;
    state.actions.pop();
    await refreshAll();
  });

  document.getElementById('btnResetSeries').addEventListener('click', async () => {
    state.priorGames = structuredClone(DEFAULT_DEMO_SERIES_HISTORY);
    state.actions = [...INITIAL_G3_ACTIONS];
    await refreshAll();
    showToast('Reset Bo5 Fearless series to Game 3 live state');
  });

  document.getElementById('btnExportDraft').addEventListener('click', () => {
    const md = buildDraftMarkdown(state.evaluation, state.priorGames);
    downloadMarkdown(`riftpulse-c9-game${state.evaluation.gameNumber}-draft.md`, md);
  });

  document.getElementById('btnExportScouting').addEventListener('click', () => {
    const md = buildScoutingMarkdown(state.scouting);
    downloadMarkdown(`riftpulse-c9-${state.scouting.team.id}-scouting.md`, md);
  });

  // Champion Pool Filters
  document.getElementById('roleFilters').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-role]');
    if (!btn) return;
    state.roleFilter = btn.dataset.role;
    document.querySelectorAll('#roleFilters .role-chip').forEach((c) => c.classList.toggle('is-active', c === btn));
    renderDraftView();
  });

  document.getElementById('champSearch').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderDraftView();
  });

  document.getElementById('toggleOnlyAvail').addEventListener('change', (e) => {
    state.onlyAvailable = e.target.checked;
    renderDraftView();
  });

  // Macro Map Controls
  document.getElementById('mapSideFilter').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-side]');
    if (!btn) return;
    state.mapSide = btn.dataset.side;
    document.querySelectorAll('#mapSideFilter .chip-btn').forEach((c) => c.classList.toggle('is-active', c === btn));
    await refreshAll();
  });

  document.getElementById('clockRange').addEventListener('input', async (e) => {
    state.mapClockSec = Number(e.target.value);
    await refreshAll();
  });

  for (const [id, key] of [['layerPaths', 'layerPaths'], ['layerWards', 'layerWards'], ['layerSkirmish', 'layerSkirmish']]) {
    document.getElementById(id).addEventListener('change', (e) => {
      state[key] = e.target.checked;
      renderMacroView();
    });
  }
}

async function boot() {
  wireEvents();
  await detectBackend();
  await refreshAll();
}

boot();
