// SkyStrike 9 — Interactive Event Booth Mini-Game Controller.
// Zero external CDN calls; automatic localStorage fallback on static GitHub Pages (zero 404 console errors).
import {
  computeEsportsRank,
  createExecuteRound,
  createPrng,
  GAME_MODES,
  pickFlickSpawn,
  pruneLeaderboardPerMode,
  rankLeaderboard,
  sanitizeLeaderboardEntries,
  sanitizeTag,
  scoreFlickHit,
  SEED_LEADERBOARD,
  stepExecuteRound,
  streakMultiplier,
  TARGET_TYPES,
  triggerPlayerExecute,
  validateScoreSubmission,
} from '../engine/game_rules.mjs';
import { SYNTHETIC_BENCHMARKS } from '../engine/benchmarks.mjs';
import { createArena3D } from './arena3d.mjs';
import { createAudioEngine } from './audio.mjs';

const LOCAL_STORAGE_KEY = 'skystrike9_booth_leaderboard_v1';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

function isLocalApiHost() {
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '::1';
}

const MODE_COPY = {
  flick: {
    title: 'FLICK GRID 3D',
    desc: '45-second holographic stadium aim trial. Shatter Cyan Cores, double-tap Gold Armored Prisms, track Violet Strafe Drones, and avoid Crimson Decoys.',
    legend: [
      { cls: 'cyan', label: 'CORE', val: '+160' },
      { cls: 'gold', label: 'ARMOR (2x)', val: '+340' },
      { cls: 'violet', label: 'STRAFE', val: '+250' },
      { cls: 'crimson', label: 'DECOY', val: '-220' },
    ],
  },
  execute: {
    title: 'APEX EXECUTE PIT',
    desc: '5-round objective steal duel against a live-escalating Rival AI. Read the chaotic HP burn and hit SPACE or CLICK the split-second HP crosses 900 DMG.',
    legend: [
      { cls: 'gold', label: 'EXECUTE DMG', val: '900 HP' },
      { cls: 'cyan', label: 'CLUTCH <=55ms', val: '+1500' },
      { cls: 'violet', label: 'ROUNDS', val: '5 ESCALATING' },
      { cls: 'crimson', label: 'EARLY / LATE', val: 'STOLEN' },
    ],
  },
  gauntlet: {
    title: '60s CLUTCH TRI-GAUNTLET',
    desc: 'Full Cloud9 Booth Championship: 20s Flick Grid 3D → 20s Plasma Surge Dodge & Collect → 3 Sudden-Death Apex Executes for one unified booth score.',
    legend: [
      { cls: 'cyan', label: 'STAGE 1', val: '20s FLICK' },
      { cls: 'violet', label: 'STAGE 2', val: '20s SURGE' },
      { cls: 'gold', label: 'STAGE 3', val: '3x EXEC' },
      { cls: 'crimson', label: 'TOP RANK', val: 'S+ 7600+' },
    ],
  },
};

const dom = {
  appShell: document.getElementById('appShell'),
  canvas: document.getElementById('arenaCanvas'),
  viewport: document.getElementById('arenaViewport'),
  reticle: document.getElementById('reticle'),
  calloutLayer: document.getElementById('calloutLayer'),
  phaseBanner: document.getElementById('phaseBanner'),
  hudScore: document.getElementById('hudScore'),
  hudStreak: document.getElementById('hudStreak'),
  hudTimer: document.getElementById('hudTimer'),
  hudReaction: document.getElementById('hudReaction'),
  hudAccuracy: document.getElementById('hudAccuracy'),
  executeHud: document.getElementById('executeHud'),
  execRoundTitle: document.getElementById('execRoundTitle'),
  execRivalBadge: document.getElementById('execRivalBadge'),
  hpFill: document.getElementById('hpFill'),
  execZoneMarker: document.getElementById('execZoneMarker'),
  hpReadout: document.getElementById('hpReadout'),
  execOutcomeBanner: document.getElementById('execOutcomeBanner'),
  btnExecuteStrike: document.getElementById('btnExecuteStrike'),
  surgeHud: document.getElementById('surgeHud'),
  attractOverlay: document.getElementById('attractOverlay'),
  attractTitle: document.getElementById('attractTitle'),
  attractDesc: document.getElementById('attractDesc'),
  attractLegend: document.getElementById('attractLegend'),
  playerTagInput: document.getElementById('playerTagInput'),
  btnPlay: document.getElementById('btnPlay'),
  resultOverlay: document.getElementById('resultOverlay'),
  resultModeLabel: document.getElementById('resultModeLabel'),
  resultRankTitle: document.getElementById('resultRankTitle'),
  resultGrade: document.getElementById('resultGrade'),
  resScore: document.getElementById('resScore'),
  resReaction: document.getElementById('resReaction'),
  resAccuracy: document.getElementById('resAccuracy'),
  resStreak: document.getElementById('resStreak'),
  resBreakdown: document.getElementById('resBreakdown'),
  resSaveNotice: document.getElementById('resSaveNotice'),
  btnSaveScore: document.getElementById('btnSaveScore'),
  btnCopyCard: document.getElementById('btnCopyCard'),
  btnReplay: document.getElementById('btnReplay'),
  leaderboardBody: document.getElementById('leaderboardBody'),
  boardStorageNote: document.getElementById('boardStorageNote'),
  telemetryPill: document.getElementById('telemetryPill'),
  benchSourceSub: document.getElementById('benchSourceSub'),
  benchModeChip: document.getElementById('benchModeChip'),
  benchmarkTiers: document.getElementById('benchmarkTiers'),
  btnMute: document.getElementById('btnMute'),
  btnKiosk: document.getElementById('btnKiosk'),
  modeTabs: Array.from(document.querySelectorAll('.mode-tab')),
  filterPills: Array.from(document.querySelectorAll('.filter-pill')),
};

const arena = createArena3D(dom.canvas);
const audio = createAudioEngine();

const state = {
  selectedMode: 'flick',
  boardFilter: 'all',
  boardEntries: SEED_LEADERBOARD.map((e) => ({ ...e })),
  benchmarks: SYNTHETIC_BENCHMARKS,
  useLocalApi: isLocalApiHost(),
  phase: 'attract', // 'attract' | 'playing' | 'result'
  activeSubMode: 'flick', // 'flick' | 'execute' | 'surge'
  gauntletStage: 0, // 0=flick, 1=surge, 2=execute
  prng: createPrng(9009),
  nextId: 1,
  score: 0,
  streak: 0,
  bestStreak: 0,
  shotsFired: 0,
  shotsHit: 0,
  reactionsMs: [],
  timeRemaining: 45,
  stageDuration: 45,
  // Flick state
  targets: [],
  spawnCooldown: 0,
  // Execute state
  execRound: null,
  execRoundNum: 0,
  execTotalRounds: 5,
  execPauseSec: 0,
  execSecured: 0,
  execHistory: [],
  // Surge state
  ship: { x: 0, z: -5.5, targetX: 0, targetZ: -5.5 },
  keys: new Set(),
  orbs: [],
  beams: [],
  beamTimer: 0,
  shieldCooldown: 0,
  surgeCoresCollected: 0,
  surgeHitsTaken: 0,
  // Attract preview orbs
  attractTargets: [],
  // Last finished summary
  lastSummary: null,
  savedLastRun: false,
};

function spawnCallout(text, cls = 'good', xPct = 50, yPct = 42) {
  const existingCount = dom.calloutLayer.children.length;
  const staggerY = existingCount > 0 ? -5.5 * Math.min(3, existingCount) : 0;
  const el = document.createElement('div');
  el.className = `float-callout ${cls}`;
  el.textContent = text;
  el.style.left = `${Math.max(12, Math.min(88, xPct))}%`;
  el.style.top = `${Math.max(14, Math.min(82, yPct + staggerY))}%`;
  dom.calloutLayer.appendChild(el);
  setTimeout(() => el.remove(), 760);
}

function loadLocalBoard() {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const clean = sanitizeLeaderboardEntries(parsed);
      if (clean.length > 0) return clean;
    }
  } catch {
    // Ignore storage access errors
  }
  return SEED_LEADERBOARD.map((e) => ({ ...e }));
}

function saveLocalBoard(entries) {
  try {
    const pruned = pruneLeaderboardPerMode(entries, 20);
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(pruned));
  } catch {
    // Ignore quota/privacy errors
  }
}

function renderLeaderboard() {
  const ranked = rankLeaderboard(state.boardEntries, state.boardFilter, 10);
  dom.leaderboardBody.innerHTML = ranked
    .map((row) => {
      const topCls = row.position <= 3 ? 'is-top' : '';
      const liveCls = row.source === 'BOOTH LIVE' ? 'is-live' : '';
      const modeLbl = row.mode === 'execute' ? 'EXEC' : row.mode === 'gauntlet' ? '60S' : 'FLICK';
      const safeScore = Number.isFinite(Number(row.score)) ? Math.round(Number(row.score)).toLocaleString() : '0';
      const reactNum = Number(row.avgReactionMs);
      const safeReact = Number.isFinite(reactNum) && reactNum > 0 ? `${Math.round(reactNum)}ms` : '--';
      return `<tr class="${topCls} ${liveCls}">
        <td>#${esc(row.position)}</td>
        <td>${esc(row.tag)}</td>
        <td><span class="mode-badge ${esc(row.mode)}">${esc(modeLbl)}</span></td>
        <td>${esc(safeScore)}</td>
        <td>${esc(safeReact)}</td>
      </tr>`;
    })
    .join('');
}

function renderBenchmarks(b) {
  state.benchmarks = b || SYNTHETIC_BENCHMARKS;
  dom.telemetryPill.textContent = state.benchmarks.sourceLabel;
  dom.telemetryPill.classList.toggle('live-grid', Boolean(state.benchmarks.gridConnected));
  dom.benchSourceSub.textContent = state.benchmarks.gridConnected
    ? `Live GRID Series · ${state.benchmarks.eventMeta?.venue || 'Pro Feed'}`
    : 'Zero-Key Synthetic Event Floor Benchmarks';
  dom.benchModeChip.textContent = state.benchmarks.gridConnected ? 'LIVE GRID' : 'DEMO';

  dom.benchmarkTiers.innerHTML = (state.benchmarks.tiers || [])
    .map((t) => {
      const pts = Number.isFinite(Number(t.flickTargetScore)) ? Number(t.flickTargetScore).toLocaleString() : '0';
      const ms = Number.isFinite(Number(t.executeReactionMs)) ? Math.round(Number(t.executeReactionMs)) : 0;
      const acc = Number.isFinite(Number(t.accuracyPct)) ? Number(t.accuracyPct) : 0;
      return `<div class="tier-row">
        <div class="tier-row-top">
          <span>${esc(t.label)}</span>
          <span class="sky">${esc(pts)} pts</span>
        </div>
        <div class="tier-row-meta">
          <span>Execute Window: ${esc(ms)}ms</span>
          <span>Accuracy: ${esc(acc)}%</span>
        </div>
      </div>`;
    })
    .join('');
}

async function syncBackendData() {
  if (!state.useLocalApi) {
    state.boardEntries = loadLocalBoard();
    dom.boardStorageNote.textContent = 'Browser Local Booth Board (Static Pages)';
    renderLeaderboard();
    renderBenchmarks(SYNTHETIC_BENCHMARKS);
    return;
  }
  try {
    const [lbRes, bmRes] = await Promise.all([fetch('./api/leaderboard?mode=all'), fetch('./api/benchmarks')]);
    if (lbRes.ok) {
      const data = await lbRes.json();
      if (Array.isArray(data.entries)) state.boardEntries = data.entries;
      dom.boardStorageNote.textContent = 'Live Local Booth Server API';
    } else {
      state.useLocalApi = false;
      state.boardEntries = loadLocalBoard();
      dom.boardStorageNote.textContent = 'Browser Local Booth Board';
    }
    if (bmRes.ok) {
      renderBenchmarks(await bmRes.json());
    } else {
      renderBenchmarks(SYNTHETIC_BENCHMARKS);
    }
  } catch {
    state.useLocalApi = false;
    state.boardEntries = loadLocalBoard();
    dom.boardStorageNote.textContent = 'Browser Local Booth Board';
    renderBenchmarks(SYNTHETIC_BENCHMARKS);
  }
  renderLeaderboard();
}

function updateModeBriefing() {
  const copy = MODE_COPY[state.selectedMode];
  dom.attractTitle.textContent = copy.title;
  dom.attractDesc.textContent = copy.desc;
  dom.attractLegend.innerHTML = copy.legend
    .map((item) => `<span class="legend-chip ${esc(item.cls)}"><b>${esc(item.label)}</b> ${esc(item.val)}</span>`)
    .join('');
  dom.modeTabs.forEach((btn) => btn.classList.toggle('active', btn.dataset.mode === state.selectedMode));

  if (state.phase === 'attract') {
    if (state.selectedMode === 'execute') {
      arena.setViewMode('execute');
      arena.updateBoss(0.78, false, false);
    } else {
      arena.setViewMode('attract');
      seedAttractPreview();
    }
    updateHud();
  }
}

function seedAttractPreview() {
  // Showcase arc cleanly above the lower attract briefing card so every holographic target is visible
  const arc = [
    { typeId: 'core', x: -3.55, y: 3.15, z: -6.3 },
    { typeId: 'armor', x: -1.75, y: 3.72, z: -6.8 },
    { typeId: 'core', x: 0.0, y: 3.35, z: -6.1 },
    { typeId: 'strafe', x: 1.95, y: 3.75, z: -6.7 },
    { typeId: 'decoy', x: 3.65, y: 3.12, z: -6.2 },
  ];
  const demo = arc.map((p, i) => {
    const spec = TARGET_TYPES[p.typeId];
    return {
      ...p,
      id: 9000 + i,
      hp: spec.hp,
      maxHp: spec.hp,
      radius: spec.radius,
      ttlSec: 99,
      vx: 0,
      vy: 0,
      ageSec: 1.0,
      remainingSec: 99,
    };
  });
  state.attractTargets = demo;
  arena.syncFlickTargets(demo);
}

function updateHud() {
  dom.hudScore.textContent = state.score.toLocaleString();
  dom.hudStreak.textContent = `${state.streak} · ${streakMultiplier(state.streak).toFixed(2)}x`;
  if (state.activeSubMode === 'execute' && state.phase === 'playing') {
    dom.hudTimer.textContent = `R${state.execRoundNum + 1} / ${state.execTotalRounds}`;
  } else if (state.phase === 'attract') {
    dom.hudTimer.textContent =
      state.selectedMode === 'execute'
        ? '5 ROUNDS'
        : state.selectedMode === 'gauntlet'
          ? '60.0s'
          : `${GAME_MODES.flick.durationSec}.0s`;
  } else {
    dom.hudTimer.textContent = `${Math.max(0, state.timeRemaining).toFixed(1)}s`;
  }
  const avgMs =
    state.reactionsMs.length > 0
      ? Math.round(state.reactionsMs.reduce((a, b) => a + b, 0) / state.reactionsMs.length)
      : 0;
  dom.hudReaction.textContent = avgMs > 0 ? `${avgMs} ms` : '-- ms';
  const acc =
    state.selectedMode === 'execute' && state.execHistory.length > 0
      ? Math.round((state.execSecured / state.execHistory.length) * 100)
      : state.shotsFired > 0
        ? Math.round((state.shotsHit / state.shotsFired) * 100)
        : 100;
  dom.hudAccuracy.textContent = `${acc}%`;
}

function initFlickStage(durationSec) {
  state.activeSubMode = 'flick';
  state.timeRemaining = durationSec;
  state.stageDuration = durationSec;
  state.targets = [];
  state.spawnCooldown = 0;
  arena.setViewMode('flick');
  dom.viewport.classList.add('playing-flick');
  dom.executeHud.classList.add('hidden');
  dom.surgeHud.classList.add('hidden');
  // Welcoming opening formation right in the player's natural stadium sightline
  const opening = [
    { typeId: 'core', x: 0.0, y: 2.45, z: -6.0 },
    { typeId: 'armor', x: -2.35, y: 2.75, z: -6.4 },
    { typeId: 'strafe', x: 2.35, y: 2.65, z: -6.2 },
  ];
  for (const pos of opening) {
    const spec = TARGET_TYPES[pos.typeId];
    state.targets.push({
      typeId: pos.typeId,
      hp: spec.hp,
      maxHp: spec.hp,
      radius: spec.radius,
      ttlSec: spec.ttlSec,
      x: pos.x,
      y: pos.y,
      z: pos.z,
      vx: pos.typeId === 'strafe' ? -1.4 : 0,
      vy: 0,
      id: state.nextId++,
      ageSec: 0,
      remainingSec: spec.ttlSec,
    });
  }
  spawnFlickTarget();
  arena.syncFlickTargets(state.targets);
}

function spawnFlickTarget() {
  const progress = 1 - Math.max(0, state.timeRemaining) / Math.max(1, state.stageDuration);
  const sp = pickFlickSpawn(state.prng, state.targets, progress);
  state.targets.push({
    ...sp,
    id: state.nextId++,
    ageSec: 0,
    remainingSec: sp.ttlSec,
  });
}

function initExecuteStage(totalRounds) {
  state.activeSubMode = 'execute';
  state.execTotalRounds = totalRounds;
  state.execRoundNum = 0;
  state.execPauseSec = 0;
  dom.viewport.classList.remove('playing-flick');
  dom.reticle.classList.add('hidden');
  dom.surgeHud.classList.add('hidden');
  dom.executeHud.classList.remove('hidden');
  arena.setViewMode('execute');
  startNextExecuteRound();
}

function startNextExecuteRound() {
  const roundIdx = state.selectedMode === 'gauntlet' ? state.execRoundNum + 2 : state.execRoundNum;
  state.execRound = createExecuteRound(roundIdx, state.prng);
  dom.execRoundTitle.textContent = state.execRound.title;
  dom.execRivalBadge.textContent = `RIVAL LOCK: ${state.execRound.rivalDelayMs}ms`;
  const markerPct = (state.execRound.executeDmg / state.execRound.maxHp) * 100;
  dom.execZoneMarker.style.left = `${markerPct.toFixed(1)}%`;
  dom.execOutcomeBanner.className = 'exec-outcome';
  dom.execOutcomeBanner.textContent = 'HOLD FIRE — STRIKE WHEN HP DROPS TO <= 900';
  dom.btnExecuteStrike.disabled = false;
  syncExecuteUi();
}

function syncExecuteUi() {
  const r = state.execRound;
  if (!r) return;
  const pct = Math.max(0, Math.min(100, (r.hp / r.maxHp) * 100));
  const inZone = !r.resolved && r.hp <= r.executeDmg;
  dom.hpFill.style.width = `${pct.toFixed(1)}%`;
  dom.hpFill.classList.toggle('execute-ready', inZone);
  dom.hpReadout.textContent = `${Math.round(r.hp)} / ${r.maxHp} HP`;
  arena.updateBoss(r.hp / r.maxHp, inZone, false);
}

function initSurgeStage(durationSec) {
  state.activeSubMode = 'surge';
  state.timeRemaining = durationSec;
  state.stageDuration = durationSec;
  state.ship = { x: 0, z: -5.5, targetX: 0, targetZ: -5.5 };
  state.orbs = [];
  state.beams = [];
  state.beamTimer = 0.7;
  state.shieldCooldown = 0;
  dom.viewport.classList.remove('playing-flick');
  dom.reticle.classList.add('hidden');
  dom.executeHud.classList.add('hidden');
  dom.surgeHud.classList.remove('hidden');
  arena.setViewMode('surge');
  for (let i = 0; i < 3; i++) spawnSurgeOrb();
  arena.syncSurge(state.ship, state.orbs, state.beams, false);
}

function spawnSurgeOrb() {
  const x = (state.prng() * 2 - 1) * 3.8;
  const z = -8.2 + state.prng() * 5.4;
  state.orbs.push({ id: state.nextId++, x, z });
}

function spawnSurgeBeam() {
  const axis = state.prng() < 0.5 ? 'x' : 'z';
  const pos = axis === 'x' ? -8.4 + state.prng() * 5.8 : (state.prng() * 2 - 1) * 3.7;
  state.beams.push({
    id: state.nextId++,
    axis,
    pos,
    width: 0.92,
    age: 0,
    warnSec: 0.85,
    activeSec: 0.65,
    active: false,
  });
}

function startMatch() {
  state.phase = 'playing';
  state.prng = createPrng((Date.now() & 0xfffffff) ^ 0x9c99);
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.shotsFired = 0;
  state.shotsHit = 0;
  state.reactionsMs = [];
  state.execSecured = 0;
  state.execHistory = [];
  state.surgeCoresCollected = 0;
  state.surgeHitsTaken = 0;
  state.gauntletStage = 0;
  state.lastSummary = null;
  state.savedLastRun = false;

  dom.attractOverlay.classList.add('hidden');
  dom.resultOverlay.classList.add('hidden');
  audio.countdown(true);

  if (state.selectedMode === 'flick') {
    dom.phaseBanner.classList.add('hidden');
    initFlickStage(GAME_MODES.flick.durationSec);
  } else if (state.selectedMode === 'execute') {
    dom.phaseBanner.classList.add('hidden');
    initExecuteStage(GAME_MODES.execute.rounds);
  } else {
    dom.phaseBanner.textContent = 'GAUNTLET STAGE 1 / 3 · FLICK GRID';
    dom.phaseBanner.classList.remove('hidden');
    initFlickStage(GAME_MODES.gauntlet.flickSec);
  }
  updateHud();
}

function finishMatch() {
  state.phase = 'result';
  dom.viewport.classList.remove('playing-flick');
  dom.reticle.classList.add('hidden');
  dom.executeHud.classList.add('hidden');
  dom.surgeHud.classList.add('hidden');
  dom.phaseBanner.classList.add('hidden');
  audio.victory();

  const avgReactionMs =
    state.reactionsMs.length > 0
      ? Math.round(state.reactionsMs.reduce((a, b) => a + b, 0) / state.reactionsMs.length)
      : 0;
  const accuracy =
    state.selectedMode === 'execute'
      ? Number(((state.execSecured / Math.max(1, state.execHistory.length)) * 100).toFixed(1))
      : state.shotsFired > 0
        ? Number(((state.shotsHit / state.shotsFired) * 100).toFixed(1))
        : 100;
  const rank = computeEsportsRank(state.selectedMode, state.score);
  const tag = sanitizeTag(dom.playerTagInput.value);
  dom.playerTagInput.value = tag;

  state.lastSummary = {
    tag,
    mode: state.selectedMode,
    score: Math.max(0, Math.round(state.score)),
    accuracy,
    avgReactionMs,
    bestStreak: state.bestStreak,
    rank,
  };

  dom.resultModeLabel.textContent = `${GAME_MODES[state.selectedMode].name.toUpperCase()} · COMPLETE`;
  dom.resultRankTitle.textContent = `${rank.title} · TOP ${100 - rank.percentile}%`;
  dom.resultGrade.textContent = rank.grade;
  dom.resScore.textContent = state.lastSummary.score.toLocaleString();
  dom.resReaction.textContent = avgReactionMs > 0 ? `${avgReactionMs} ms` : '-- ms';
  dom.resAccuracy.textContent = `${accuracy}%`;
  dom.resStreak.textContent = String(state.bestStreak);

  if (state.selectedMode === 'execute') {
    const lines = state.execHistory.map((h, i) => `R${i + 1}: ${h.label} (+${h.points})`);
    dom.resBreakdown.textContent = `Secured ${state.execSecured}/${state.execHistory.length} Objectives · ${lines.join(' | ')}`;
  } else if (state.selectedMode === 'gauntlet') {
    dom.resBreakdown.textContent = `Flick Hits: ${state.shotsHit}/${state.shotsFired} · Surge Cores: ${state.surgeCoresCollected} (Hits Taken: ${state.surgeHitsTaken}) · Sudden-Death Execute: ${state.execSecured}/${state.execHistory.length}`;
  } else {
    const tps = (state.shotsHit / GAME_MODES.flick.durationSec).toFixed(2);
    dom.resBreakdown.textContent = `Targets Eliminated: ${state.shotsHit} (${tps}/sec) · Total Shots: ${state.shotsFired} · Peak Multiplier: ${streakMultiplier(state.bestStreak).toFixed(2)}x`;
  }

  dom.btnSaveScore.disabled = false;
  dom.btnSaveScore.textContent = 'SAVE TO BOOTH BOARD';
  dom.resSaveNotice.textContent = `Tag "${tag}" ready for the live Cloud9 × JetBrains Booth Leaderboard.`;
  dom.resultOverlay.classList.remove('hidden');
  updateHud();
}

function handleFlickPointerDown(ev) {
  if (state.phase !== 'playing' || state.activeSubMode !== 'flick') return;
  const hit = arena.raycastFlick(ev.clientX, ev.clientY);
  const rect = dom.viewport.getBoundingClientRect();
  const xPct = ((ev.clientX - rect.left) / rect.width) * 100;
  const yPct = ((ev.clientY - rect.top) / rect.height) * 100;
  state.shotsFired += 1;

  if (!hit.targetId) {
    state.streak = 0;
    arena.fireLaserAt(hit.point, 0x3b678a, false);
    audio.miss();
    updateHud();
    return;
  }

  const idx = state.targets.findIndex((t) => t.id === hit.targetId);
  if (idx === -1) return;
  const target = state.targets[idx];
  const color = TARGET_TYPES[target.typeId].color;
  target.hp -= 1;

  if (target.hp > 0) {
    state.shotsHit += 1;
    arena.fireLaserAt(hit.point, 0xffd363, true);
    audio.armorCrack();
    spawnCallout('SHIELD CRACKED!', 'gold', xPct, yPct);
    arena.syncFlickTargets(state.targets);
    updateHud();
    return;
  }

  const reactionMs = Math.round(target.ageSec * 1000);
  const res = scoreFlickHit(target.typeId, reactionMs, state.streak);
  state.score = Math.max(0, state.score + res.delta);
  state.streak = res.nextStreak;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  if (target.typeId !== 'decoy') {
    state.shotsHit += 1;
    state.reactionsMs.push(reactionMs);
    audio.hit(state.streak);
    spawnCallout(`+${res.delta} ${res.callout}`, target.typeId === 'armor' ? 'gold' : 'good', xPct, yPct);
  } else {
    audio.decoyBuzz();
    spawnCallout(`${res.delta} DECOY!`, 'bad', xPct, yPct);
  }

  arena.fireLaserAt(hit.point, color, true);
  state.targets.splice(idx, 1);
  if (state.targets.length < 4) spawnFlickTarget();
  arena.syncFlickTargets(state.targets);
  updateHud();
}

function handleExecuteStrike() {
  if (state.phase !== 'playing' || state.activeSubMode !== 'execute' || !state.execRound || state.execRound.resolved) {
    return;
  }
  const outcome = triggerPlayerExecute(state.execRound);
  resolveExecuteOutcome(outcome);
}

function resolveExecuteOutcome(outcome) {
  dom.btnExecuteStrike.disabled = true;
  state.execHistory.push(outcome);
  state.execPauseSec = 1.25;
  if (outcome.status === 'secured') {
    state.execSecured += 1;
    state.score += outcome.points;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.reactionsMs.push(outcome.reactionMs);
    audio.executeSuccess(outcome.reactionMs <= 55);
    arena.triggerExecuteBeam(true);
    dom.execOutcomeBanner.className = 'exec-outcome secured';
    dom.execOutcomeBanner.textContent = `${outcome.label} · +${outcome.points} PTS`;
    spawnCallout(`+${outcome.points} ${outcome.label}`, outcome.reactionMs <= 55 ? 'gold' : 'good', 50, 36);
  } else {
    state.streak = 0;
    audio.executeFail();
    arena.triggerExecuteBeam(false);
    dom.execOutcomeBanner.className = 'exec-outcome failed';
    dom.execOutcomeBanner.textContent = `${outcome.label} · 0 PTS`;
    spawnCallout(outcome.label, 'bad', 50, 36);
  }
  syncExecuteUi();
  updateHud();
}

function stepSimulation(dt) {
  if (state.phase !== 'playing') return;

  if (state.activeSubMode === 'flick') {
    state.timeRemaining -= dt;
    for (let i = state.targets.length - 1; i >= 0; i--) {
      const t = state.targets[i];
      t.ageSec += dt;
      t.remainingSec -= dt;
      if (t.vx || t.vy) {
        t.x += t.vx * dt;
        t.y += t.vy * dt;
        if (t.x < -4.5 || t.x > 4.5) t.vx = -t.vx;
        if (t.y < 1.0 || t.y > 4.1) t.vy = -t.vy;
      }
      if (t.remainingSec <= 0) {
        if (t.typeId !== 'decoy') state.streak = 0;
        state.targets.splice(i, 1);
      }
    }
    state.spawnCooldown -= dt;
    if (state.targets.length < 4 && state.spawnCooldown <= 0) {
      spawnFlickTarget();
      state.spawnCooldown = 0.12;
    }
    arena.syncFlickTargets(state.targets);
    updateHud();

    if (state.timeRemaining <= 0) {
      if (state.selectedMode === 'gauntlet' && state.gauntletStage === 0) {
        state.gauntletStage = 1;
        dom.phaseBanner.textContent = 'GAUNTLET STAGE 2 / 3 · PLASMA SURGE DODGE';
        audio.countdown(true);
        spawnCallout('STAGE 2: PLASMA SURGE!', 'good', 50, 30);
        initSurgeStage(GAME_MODES.gauntlet.surgeSec);
      } else {
        finishMatch();
      }
    }
    return;
  }

  if (state.activeSubMode === 'surge') {
    state.timeRemaining -= dt;
    const moveSpd = 6.2;
    if (state.keys.has('KeyW') || state.keys.has('ArrowUp')) state.ship.targetZ -= moveSpd * dt;
    if (state.keys.has('KeyS') || state.keys.has('ArrowDown')) state.ship.targetZ += moveSpd * dt;
    if (state.keys.has('KeyA') || state.keys.has('ArrowLeft')) state.ship.targetX -= moveSpd * dt;
    if (state.keys.has('KeyD') || state.keys.has('ArrowRight')) state.ship.targetX += moveSpd * dt;
    state.ship.targetX = Math.max(-4.3, Math.min(4.3, state.ship.targetX));
    state.ship.targetZ = Math.max(-8.7, Math.min(-2.3, state.ship.targetZ));
    state.ship.x += (state.ship.targetX - state.ship.x) * Math.min(1, dt * 14);
    state.ship.z += (state.ship.targetZ - state.ship.z) * Math.min(1, dt * 14);

    if (state.shieldCooldown > 0) state.shieldCooldown = Math.max(0, state.shieldCooldown - dt);

    // Collect orbs
    for (let i = state.orbs.length - 1; i >= 0; i--) {
      const o = state.orbs[i];
      const dx = state.ship.x - o.x;
      const dz = state.ship.z - o.z;
      if (dx * dx + dz * dz <= 0.92 * 0.92) {
        state.streak += 1;
        state.bestStreak = Math.max(state.bestStreak, state.streak);
        state.surgeCoresCollected += 1;
        const pts = Math.round(180 * streakMultiplier(state.streak));
        state.score += pts;
        audio.pickup();
        arena.burstAt(o.x, 0.65, o.z, 0x5ce1ff);
        spawnCallout(`+${pts} DATA CORE`, 'good', 50 + o.x * 7, 50 + (o.z + 5.5) * 7);
        state.orbs.splice(i, 1);
        spawnSurgeOrb();
      }
    }

    // Spawn & advance telegraphed plasma beams
    state.beamTimer -= dt;
    if (state.beamTimer <= 0) {
      spawnSurgeBeam();
      state.beamTimer = Math.max(0.52, 0.95 - (1 - state.timeRemaining / state.stageDuration) * 0.35);
    }
    for (let i = state.beams.length - 1; i >= 0; i--) {
      const b = state.beams[i];
      b.age += dt;
      b.active = b.age >= b.warnSec;
      if (b.active && state.shieldCooldown <= 0) {
        const dist = b.axis === 'x' ? Math.abs(state.ship.z - b.pos) : Math.abs(state.ship.x - b.pos);
        if (dist <= b.width * 0.55 + 0.35) {
          state.shieldCooldown = 0.9;
          state.streak = 0;
          state.surgeHitsTaken += 1;
          state.score = Math.max(0, state.score - 240);
          audio.decoyBuzz();
          arena.burstAt(state.ship.x, 0.6, state.ship.z, 0xfe315d);
          spawnCallout('-240 PLASMA HIT!', 'bad', 50, 44);
        }
      }
      if (b.age >= b.warnSec + b.activeSec) state.beams.splice(i, 1);
    }

    arena.syncSurge(state.ship, state.orbs, state.beams, state.shieldCooldown > 0.3);
    updateHud();

    if (state.timeRemaining <= 0) {
      state.gauntletStage = 2;
      dom.phaseBanner.textContent = 'GAUNTLET STAGE 3 / 3 · SUDDEN-DEATH EXECUTE';
      audio.countdown(true);
      spawnCallout('FINAL STAGE: APEX EXECUTE!', 'gold', 50, 30);
      initExecuteStage(GAME_MODES.gauntlet.executeRounds);
    }
    return;
  }

  if (state.activeSubMode === 'execute' && state.execRound) {
    if (state.execRound.resolved) {
      state.execPauseSec -= dt;
      if (state.execPauseSec <= 0) {
        state.execRoundNum += 1;
        if (state.execRoundNum >= state.execTotalRounds) {
          finishMatch();
        } else {
          startNextExecuteRound();
        }
      }
      return;
    }
    const { triggered, rivalStole } = stepExecuteRound(state.execRound, dt);
    if (triggered.length > 0) {
      for (const ev of triggered) {
        if (ev.kind === 'feint') {
          spawnCallout('FEINT STALL!', 'gold', 50, 28);
        } else {
          arena.updateBoss(state.execRound.hp / state.execRound.maxHp, state.execRound.hp <= state.execRound.executeDmg, true);
        }
      }
    }
    syncExecuteUi();
    if (rivalStole) {
      resolveExecuteOutcome(state.execRound.outcome);
    }
  }
}

async function saveScoreToBoard() {
  if (!state.lastSummary || state.savedLastRun) return;
  dom.btnSaveScore.disabled = true;
  const payload = {
    tag: state.lastSummary.tag,
    mode: state.lastSummary.mode,
    score: state.lastSummary.score,
    accuracy: state.lastSummary.accuracy,
    avgReactionMs: state.lastSummary.avgReactionMs,
    bestStreak: state.lastSummary.bestStreak,
  };

  if (state.useLocalApi) {
    try {
      const res = await fetch('./api/leaderboard', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        const lbRes = await fetch('./api/leaderboard?mode=all');
        if (lbRes.ok) {
          const lb = await lbRes.json();
          if (Array.isArray(lb.entries)) state.boardEntries = lb.entries;
        }
        state.savedLastRun = true;
        dom.btnSaveScore.textContent = `RANKED #${data.position || 1} ON BOARD`;
        dom.resSaveNotice.textContent = `Saved to live Booth Server! Ranked #${data.position || 1} in ${GAME_MODES[payload.mode].shortName}.`;
        renderLeaderboard();
        return;
      }
    } catch {
      // Fall through to browser local persistence
    }
  }

  const check = validateScoreSubmission(payload);
  if (!check.ok) {
    dom.resSaveNotice.textContent = check.error;
    dom.btnSaveScore.disabled = false;
    return;
  }
  const item = { id: `local-${Date.now()}`, ...check.entry };
  state.boardEntries = pruneLeaderboardPerMode([...state.boardEntries, item], 20);
  saveLocalBoard(state.boardEntries);
  const ranked = rankLeaderboard(state.boardEntries, payload.mode, 15);
  const pos = ranked.find((r) => r.id === item.id)?.position || 1;
  state.savedLastRun = true;
  dom.btnSaveScore.textContent = `RANKED #${pos} ON BOARD`;
  dom.resSaveNotice.textContent = `Saved to Local Booth Leaderboard! Ranked #${pos} in ${GAME_MODES[payload.mode].shortName}.`;
  renderLeaderboard();
}

function copyShareCard() {
  if (!state.lastSummary) return;
  const s = state.lastSummary;
  const text = `SKYSTRIKE 9 · ${GAME_MODES[s.mode].name} | Tag: ${s.tag} | Rank: ${s.rank.grade} (${s.rank.title}) | Score: ${s.score.toLocaleString()} | Reaction: ${s.avgReactionMs}ms | Accuracy: ${s.accuracy}%`;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(text).then(
      () => { dom.resSaveNotice.textContent = 'Booth score card copied to clipboard!'; },
      () => { dom.resSaveNotice.textContent = text; }
    );
  } else {
    dom.resSaveNotice.textContent = text;
  }
}

// ---- EVENT LISTENERS ----
dom.modeTabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    const next = btn.dataset.mode;
    if (!GAME_MODES[next]) return;
    state.selectedMode = next;
    state.phase = 'attract';
    dom.viewport.classList.remove('playing-flick');
    dom.reticle.classList.add('hidden');
    dom.executeHud.classList.add('hidden');
    dom.surgeHud.classList.add('hidden');
    dom.phaseBanner.classList.add('hidden');
    dom.resultOverlay.classList.add('hidden');
    dom.attractOverlay.classList.remove('hidden');
    updateModeBriefing();
  });
});

dom.filterPills.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.boardFilter = btn.dataset.filter || 'all';
    dom.filterPills.forEach((p) => p.classList.toggle('active', p === btn));
    renderLeaderboard();
  });
});

dom.btnPlay.addEventListener('click', startMatch);
dom.btnReplay.addEventListener('click', startMatch);
dom.btnSaveScore.addEventListener('click', saveScoreToBoard);
dom.btnCopyCard.addEventListener('click', copyShareCard);
dom.btnExecuteStrike.addEventListener('click', handleExecuteStrike);

dom.btnMute.addEventListener('click', () => {
  const muted = audio.toggleMute();
  dom.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
});

dom.btnKiosk.addEventListener('click', () => {
  dom.appShell.classList.toggle('kiosk-mode');
  setTimeout(() => arena.resize(), 40);
});

dom.viewport.addEventListener('pointerdown', (ev) => {
  if (ev.target.closest('button, input')) return;
  if (state.phase === 'playing' && state.activeSubMode === 'flick') {
    handleFlickPointerDown(ev);
  } else if (state.phase === 'playing' && state.activeSubMode === 'execute') {
    handleExecuteStrike();
  } else if (state.phase === 'playing' && state.activeSubMode === 'surge') {
    const world = arena.screenToSurgeWorld(ev.clientX, ev.clientY);
    state.ship.targetX = world.x;
    state.ship.targetZ = world.z;
  }
});

dom.viewport.addEventListener('pointermove', (ev) => {
  if (state.phase !== 'playing') return;
  if (state.activeSubMode === 'flick') {
    const rect = dom.viewport.getBoundingClientRect();
    dom.reticle.style.left = `${ev.clientX - rect.left}px`;
    dom.reticle.style.top = `${ev.clientY - rect.top}px`;
    dom.reticle.classList.remove('hidden');
  } else if (state.activeSubMode === 'surge') {
    const world = arena.screenToSurgeWorld(ev.clientX, ev.clientY);
    state.ship.targetX = world.x;
    state.ship.targetZ = world.z;
  }
});

dom.viewport.addEventListener('pointerleave', () => {
  dom.reticle.classList.add('hidden');
});

window.addEventListener('keydown', (ev) => {
  const inInput = document.activeElement === dom.playerTagInput;
  if (ev.code === 'Space') {
    if (state.phase === 'playing' && state.activeSubMode === 'execute') {
      ev.preventDefault();
      handleExecuteStrike();
    }
    return;
  }
  if (ev.code === 'Enter' && state.phase === 'attract') {
    ev.preventDefault();
    startMatch();
    return;
  }
  if (inInput) return;
  if (ev.code === 'KeyR' && state.phase !== 'attract') {
    startMatch();
    return;
  }
  if (ev.code === 'KeyM') {
    const muted = audio.toggleMute();
    dom.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
    return;
  }
  if (ev.code === 'KeyK') {
    dom.appShell.classList.toggle('kiosk-mode');
    setTimeout(() => arena.resize(), 40);
    return;
  }
  state.keys.add(ev.code);
});

window.addEventListener('keyup', (ev) => {
  state.keys.delete(ev.code);
});

window.addEventListener('resize', () => arena.resize());

// ---- MAIN LOOP ----
let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
  lastTs = ts;
  stepSimulation(dt);
  arena.render(dt);
  requestAnimationFrame(loop);
}

updateModeBriefing();
renderLeaderboard();
renderBenchmarks(SYNTHETIC_BENCHMARKS);
syncBackendData();
requestAnimationFrame(loop);
