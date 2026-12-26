// Pure deterministic esports mini-game rules, scoring, execute physics, and leaderboard validation.
// Zero external dependencies; shared across browser runtime and Node.js automated tests.

export const GAME_MODES = Object.freeze({
  flick: Object.freeze({
    id: 'flick',
    name: 'Flick Grid 3D',
    shortName: 'Flick 3D',
    durationSec: 45,
    maxPlausibleScore: 22000,
    tagline: '45s precision target arena — core orbs, armored prisms, strafe drones & decoys',
  }),
  execute: Object.freeze({
    id: 'execute',
    name: 'Apex Execute',
    shortName: 'Apex Exec',
    rounds: 5,
    executeDamage: 900,
    maxPlausibleScore: 12000,
    tagline: '5-round objective pit steal — strike the split-second HP crosses 900 DMG',
  }),
  gauntlet: Object.freeze({
    id: 'gauntlet',
    name: 'Tri-Gauntlet',
    shortName: 'Gauntlet 60s',
    durationSec: 60,
    flickSec: 20,
    surgeSec: 20,
    executeRounds: 3,
    maxPlausibleScore: 16000,
    tagline: '60s booth championship — Flick Wave, Plasma Surge Dodge & Sudden-Death Execute',
  }),
});

export const VALID_MODES = new Set(Object.keys(GAME_MODES));

export const TARGET_TYPES = Object.freeze({
  core: Object.freeze({ id: 'core', label: 'CORE', hp: 1, points: 160, radius: 0.56, ttlSec: 2.35, color: 0x00aeef }),
  armor: Object.freeze({ id: 'armor', label: 'ARMOR', hp: 2, points: 340, radius: 0.64, ttlSec: 2.9, color: 0xffc845 }),
  strafe: Object.freeze({ id: 'strafe', label: 'STRAFE', hp: 1, points: 250, radius: 0.52, ttlSec: 2.55, color: 0x9b6bff }),
  decoy: Object.freeze({ id: 'decoy', label: 'DECOY', hp: 1, points: -220, radius: 0.54, ttlSec: 2.0, color: 0xfe315d }),
});

/** Deterministic Mulberry32 PRNG for reproducible tests and balanced arcade waves. */
export function createPrng(seed = 9009) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Streak multiplier climbs cleanly from 1.0x up to 3.0x without runaway inflation. */
export function streakMultiplier(streak) {
  const s = Math.max(0, Math.floor(Number(streak) || 0));
  return Math.min(3.0, Number((1 + Math.floor(s / 3) * 0.25).toFixed(2)));
}

/** Score a single Flick Grid target elimination given archetype, reaction ms, and active streak. */
export function scoreFlickHit(typeId, reactionMs, streak) {
  const spec = TARGET_TYPES[typeId];
  if (!spec) throw new Error(`Unknown target type: ${typeId}`);
  if (typeId === 'decoy') {
    return { delta: spec.points, nextStreak: 0, speedBonus: 0, mult: 1, callout: 'DECOY PENALTY' };
  }
  const nextStreak = Math.max(0, Math.floor(Number(streak) || 0)) + 1;
  const mult = streakMultiplier(nextStreak);
  const clampedMs = Math.max(80, Math.min(3000, Number(reactionMs) || 650));
  const speedBonus = clampedMs <= 280 ? 95 : clampedMs <= 420 ? 55 : clampedMs <= 620 ? 25 : 0;
  const delta = Math.round((spec.points + speedBonus) * mult);
  const callout =
    clampedMs <= 260 ? 'PRO FLICK!' : typeId === 'armor' ? 'SHIELD BREAK' : typeId === 'strafe' ? 'LOCKED ON' : nextStreak >= 6 ? `x${mult} STREAK` : 'DIRECT HIT';
  return { delta, nextStreak, speedBonus, mult, callout };
}

/** Generate a deterministic non-overlapping 3D arena spawn position within camera frustum. */
export function pickFlickSpawn(rng, existing, waveProgress = 0) {
  const roll = rng();
  const decoyChance = 0.1 + 0.08 * waveProgress;
  const strafeChance = 0.16 + 0.12 * waveProgress;
  const armorChance = 0.18 + 0.06 * waveProgress;
  let typeId = 'core';
  if (roll < decoyChance) typeId = 'decoy';
  else if (roll < decoyChance + strafeChance) typeId = 'strafe';
  else if (roll < decoyChance + strafeChance + armorChance) typeId = 'armor';

  const spec = TARGET_TYPES[typeId];
  let best = { x: 0, y: 2.3, z: -6.5 };
  for (let attempt = 0; attempt < 24; attempt++) {
    const x = (rng() * 2 - 1) * 4.4;
    const y = 1.15 + rng() * 2.85;
    const z = -5.2 - rng() * 3.0;
    const ok = existing.every((t) => {
      const dx = t.x - x;
      const dy = t.y - y;
      return dx * dx + dy * dy >= 1.55 * 1.55;
    });
    best = { x, y, z };
    if (ok) break;
  }
  const vx = typeId === 'strafe' ? (rng() < 0.5 ? -1 : 1) * (1.8 + rng() * 1.4) : 0;
  const vy = typeId === 'strafe' ? (rng() - 0.5) * 0.7 : 0;
  return {
    typeId,
    hp: spec.hp,
    maxHp: spec.hp,
    radius: spec.radius,
    ttlSec: Math.max(1.45, spec.ttlSec - 0.35 * waveProgress),
    x: best.x,
    y: best.y,
    z: best.z,
    vx,
    vy,
  };
}

/** Build an escalating 5-round Apex Execute boss pit encounter schedule. */
export function createExecuteRound(roundIndex, rng) {
  const idx = Math.max(0, Math.min(4, Math.floor(roundIndex)));
  const names = [
    'ROUND 1 · SKYWARD SENTINEL PIT',
    'ROUND 2 · STRATOS PRISM CONTEST',
    'ROUND 3 · FEINT BURST SKIRMISH',
    'ROUND 4 · HIGH-DPS FRENZY',
    'ROUND 5 · CHAMPIONSHIP APEX TITAN',
  ];
  const maxHp = 4400 + idx * 550;
  const baseDps = 620 + idx * 145;
  const rivalDelayMs = Math.round(185 - idx * 20 + (rng() * 26 - 13)); // 185ms down to ~95ms
  const executeDmg = GAME_MODES.execute.executeDamage;

  // Build chaotic burst pulses + fakeout stalls so players must read real HP, not count seconds
  const events = [];
  const count = 4 + idx;
  for (let i = 0; i < count; i++) {
    const atSec = 0.75 + i * (0.68 - idx * 0.05) + rng() * 0.35;
    const isFeint = idx >= 2 && i === 1 && rng() < 0.75;
    events.push({
      atSec: Number(atSec.toFixed(2)),
      kind: isFeint ? 'feint' : 'burst',
      damage: isFeint ? 0 : Math.round(240 + rng() * (280 + idx * 70)),
      stallSec: isFeint ? 0.55 : 0,
      fired: false,
    });
  }
  return {
    roundIndex: idx,
    title: names[idx],
    maxHp,
    hp: maxHp,
    baseDps,
    executeDmg,
    rivalDelayMs: Math.max(85, rivalDelayMs),
    events,
    elapsedSec: 0,
    stallRemainingSec: 0,
    enteredWindowAtMs: null,
    resolved: false,
    outcome: null,
  };
}

/** Advance Apex Execute boss HP by dtSec; returns burst events triggered and rival-steal state. */
export function stepExecuteRound(round, dtSec) {
  if (round.resolved) return { triggered: [], rivalStole: false };
  const dt = Math.max(0, Math.min(0.05, Number(dtSec) || 0));
  round.elapsedSec += dt;
  const triggered = [];

  if (round.stallRemainingSec > 0) {
    round.stallRemainingSec = Math.max(0, round.stallRemainingSec - dt);
  } else {
    const variance = 0.85 + 0.3 * Math.sin(round.elapsedSec * 7.3 + round.roundIndex * 1.9);
    round.hp = Math.max(0, round.hp - round.baseDps * variance * dt);
  }

  for (const ev of round.events) {
    if (!ev.fired && round.elapsedSec >= ev.atSec) {
      ev.fired = true;
      triggered.push(ev);
      if (ev.kind === 'feint') {
        round.stallRemainingSec = ev.stallSec;
      } else {
        // Avoid skipping straight past the execute zone in a single burst before player can react
        const floor = round.hp > round.executeDmg + 120 ? Math.max(round.executeDmg - 180, round.hp - ev.damage) : Math.max(0, round.hp - ev.damage);
        round.hp = floor;
      }
    }
  }

  const nowMs = round.elapsedSec * 1000;
  if (round.hp <= round.executeDmg && round.enteredWindowAtMs === null) {
    round.enteredWindowAtMs = nowMs;
  }

  // Rival steals if player waits past rivalDelayMs after crossing 900 HP OR boss reaches 0
  let rivalStole = false;
  if (round.hp <= 0 || (round.enteredWindowAtMs !== null && nowMs - round.enteredWindowAtMs >= round.rivalDelayMs)) {
    round.resolved = true;
    round.hp = 0;
    rivalStole = true;
    const lateMs = round.enteredWindowAtMs === null ? round.rivalDelayMs : Math.round(nowMs - round.enteredWindowAtMs);
    round.outcome = {
      status: 'stolen',
      points: 0,
      hpAtStrike: 0,
      reactionMs: lateMs,
      label: `RIVAL STOLE (+${lateMs}ms)`,
    };
  }
  return { triggered, rivalStole };
}

/** Evaluate player's manual Execute strike at the current boss state. */
export function triggerPlayerExecute(round) {
  if (round.resolved) return round.outcome;
  const hpAtStrike = Math.round(round.hp);
  const nowMs = round.elapsedSec * 1000;
  round.resolved = true;

  if (hpAtStrike > round.executeDmg) {
    const leftHp = hpAtStrike - round.executeDmg;
    round.hp = leftHp;
    round.outcome = {
      status: 'early',
      points: 0,
      hpAtStrike,
      remainingHp: leftHp,
      reactionMs: -Math.round((leftHp / Math.max(1, round.baseDps)) * 1000),
      label: `TOO EARLY! (${leftHp} HP LEFT)`,
    };
    return round.outcome;
  }

  const reactionMs = Math.max(1, Math.round(nowMs - (round.enteredWindowAtMs ?? nowMs)));
  round.hp = 0;
  const speedScore = Math.max(0, Math.round((round.rivalDelayMs - reactionMs) * 4.2));
  const roundBonus = round.roundIndex * 110;
  const points = 950 + speedScore + roundBonus;
  const isClutch = reactionMs <= 55;
  round.outcome = {
    status: 'secured',
    points,
    hpAtStrike,
    remainingHp: 0,
    reactionMs,
    label: isClutch ? `PERFECT CLUTCH! (${reactionMs}ms)` : `OBJECTIVE SECURED (${reactionMs}ms)`,
  };
  return round.outcome;
}

/** Compute esports tier badge & percentile from mode and score. */
export function computeEsportsRank(modeId, score) {
  const s = Math.max(0, Number(score) || 0);
  const thresholds =
    modeId === 'execute'
      ? [
          { min: 5600, grade: 'S+', title: 'CLOUD9 PRO FLOOR', percentile: 99, color: '#00aeef' },
          { min: 4400, grade: 'S', title: 'MAINSTAGE CLUTCH', percentile: 93, color: '#58d6ff' },
          { min: 3000, grade: 'A', title: 'CHALLENGER', percentile: 78, color: '#a882ff' },
          { min: 1600, grade: 'B', title: 'CONTENDER', percentile: 54, color: '#ffc845' },
          { min: 0, grade: 'C', title: 'BOOTH ROOKIE', percentile: 25, color: '#9fb4cc' },
        ]
      : modeId === 'gauntlet'
        ? [
            { min: 7600, grade: 'S+', title: 'CLOUD9 PRO FLOOR', percentile: 99, color: '#00aeef' },
            { min: 5800, grade: 'S', title: 'MAINSTAGE MVP', percentile: 94, color: '#58d6ff' },
            { min: 4000, grade: 'A', title: 'CHALLENGER', percentile: 80, color: '#a882ff' },
            { min: 2200, grade: 'B', title: 'CONTENDER', percentile: 52, color: '#ffc845' },
            { min: 0, grade: 'C', title: 'BOOTH ROOKIE', percentile: 24, color: '#9fb4cc' },
          ]
        : [
            { min: 8200, grade: 'S+', title: 'CLOUD9 PRO FLOOR', percentile: 99, color: '#00aeef' },
            { min: 6200, grade: 'S', title: 'MAINSTAGE APEX PACE', percentile: 93, color: '#58d6ff' },
            { min: 4200, grade: 'A', title: 'CHALLENGER', percentile: 77, color: '#a882ff' },
            { min: 2400, grade: 'B', title: 'CONTENDER', percentile: 50, color: '#ffc845' },
            { min: 0, grade: 'C', title: 'BOOTH ROOKIE', percentile: 22, color: '#9fb4cc' },
          ];
  return thresholds.find((t) => s >= t.min) || thresholds[thresholds.length - 1];
}

/** Sanitize arcade player tag to 2-10 uppercase alphanumeric/hyphen/underscore chars. */
export function sanitizeTag(raw) {
  const cleaned = String(raw ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 10);
  return cleaned.length >= 2 ? cleaned : 'FAN9';
}

/** Validate and normalize a leaderboard score submission (anti-cheat & contract safety). */
export function validateScoreSubmission(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: 'Body must be a JSON object' };
  }
  const mode = String(payload.mode ?? '').toLowerCase();
  if (!VALID_MODES.has(mode)) {
    return { ok: false, error: 'mode must be flick, execute, or gauntlet' };
  }
  const spec = GAME_MODES[mode];
  const score = typeof payload.score === 'number' ? payload.score : Number.NaN;
  if (!Number.isFinite(score) || !Number.isInteger(score) || score < 0 || score > spec.maxPlausibleScore) {
    return { ok: false, error: `score must be an integer in [0, ${spec.maxPlausibleScore}]` };
  }
  const accuracy = payload.accuracy === undefined ? 0 : typeof payload.accuracy === 'number' ? payload.accuracy : Number.NaN;
  if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100) {
    return { ok: false, error: 'accuracy must be between 0 and 100' };
  }
  const avgReactionMs = payload.avgReactionMs === undefined ? 0 : typeof payload.avgReactionMs === 'number' ? payload.avgReactionMs : Number.NaN;
  if (!Number.isFinite(avgReactionMs) || avgReactionMs < 0 || avgReactionMs > 10000) {
    return { ok: false, error: 'avgReactionMs must be between 0 and 10000' };
  }
  if (payload.tag !== undefined && typeof payload.tag !== 'string') {
    return { ok: false, error: 'tag must be a string' };
  }
  const rawStreak = payload.bestStreak === undefined ? 0 : typeof payload.bestStreak === 'number' ? payload.bestStreak : Number.NaN;
  if (!Number.isFinite(rawStreak) || !Number.isInteger(rawStreak) || rawStreak < 0 || rawStreak > 200) {
    return { ok: false, error: 'bestStreak must be an integer in [0, 200]' };
  }
  const bestStreak = rawStreak;
  const tag = sanitizeTag(payload.tag);
  const rank = computeEsportsRank(mode, score);
  return {
    ok: true,
    entry: {
      tag,
      mode,
      score,
      accuracy: Number(accuracy.toFixed(1)),
      avgReactionMs: Math.round(avgReactionMs),
      bestStreak,
      grade: rank.grade,
      source: 'BOOTH LIVE',
    },
  };
}

/** Sort leaderboard entries deterministically by score desc, reaction asc, accuracy desc. */
export function rankLeaderboard(entries, modeFilter = 'all', limit = 15) {
  const filtered = modeFilter === 'all' ? entries : entries.filter((e) => e.mode === modeFilter);
  const sorted = [...filtered].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const ar = a.avgReactionMs > 0 ? a.avgReactionMs : 9999;
    const br = b.avgReactionMs > 0 ? b.avgReactionMs : 9999;
    if (ar !== br) return ar - br;
    return (b.accuracy || 0) - (a.accuracy || 0);
  });
  return sorted.slice(0, limit).map((e, i) => ({ ...e, position: i + 1 }));
}

/** Keep the top N entries per mode so high-scoring runs in one mode never starve or drop others. */
export function pruneLeaderboardPerMode(entries, perModeLimit = 20) {
  const safe = Array.isArray(entries) ? entries : [];
  const kept = [];
  for (const m of VALID_MODES) {
    kept.push(...rankLeaderboard(safe, m, perModeLimit).map(({ position: _p, ...rest }) => rest));
  }
  return kept;
}

/** Strictly sanitize untrusted persisted leaderboard entries (e.g. from localStorage or disk). */
export function sanitizeLeaderboardEntries(rawList) {
  if (!Array.isArray(rawList)) return [];
  const clean = [];
  for (let i = 0; i < rawList.length; i++) {
    const raw = rawList[i];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const mode = String(raw.mode ?? '').toLowerCase();
    if (!VALID_MODES.has(mode)) continue;
    const spec = GAME_MODES[mode];
    const score = typeof raw.score === 'number' ? raw.score : Number.NaN;
    if (!Number.isFinite(score) || score < 0 || score > spec.maxPlausibleScore) continue;
    const accuracy = raw.accuracy === undefined ? 0 : typeof raw.accuracy === 'number' ? raw.accuracy : Number.NaN;
    const avgReactionMs = raw.avgReactionMs === undefined ? 0 : typeof raw.avgReactionMs === 'number' ? raw.avgReactionMs : Number.NaN;
    const bestStreak = raw.bestStreak === undefined ? 0 : typeof raw.bestStreak === 'number' ? raw.bestStreak : Number.NaN;
    if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100) continue;
    if (!Number.isFinite(avgReactionMs) || avgReactionMs < 0 || avgReactionMs > 10000) continue;
    if (!Number.isFinite(bestStreak) || bestStreak < 0 || bestStreak > 200) continue;
    const roundedScore = Math.round(score);
    clean.push({
      id: typeof raw.id === 'string' && raw.id.length <= 64 ? raw.id : `restored-${i}`,
      tag: sanitizeTag(typeof raw.tag === 'string' ? raw.tag : ''),
      mode,
      score: roundedScore,
      accuracy: Number(accuracy.toFixed(1)),
      avgReactionMs: Math.round(avgReactionMs),
      bestStreak: Math.round(bestStreak),
      grade: computeEsportsRank(mode, roundedScore).grade,
      source: raw.source === 'BOOTH DEMO' ? 'BOOTH DEMO' : 'BOOTH LIVE',
    });
  }
  return pruneLeaderboardPerMode(clean, 20);
}

export const SEED_LEADERBOARD = Object.freeze([
  { id: 'seed-1', tag: 'SKY_ACE', mode: 'gauntlet', score: 8420, accuracy: 91.4, avgReactionMs: 248, bestStreak: 16, grade: 'S+', source: 'BOOTH DEMO' },
  { id: 'seed-2', tag: 'JET_PULSE', mode: 'flick', score: 8650, accuracy: 93.2, avgReactionMs: 262, bestStreak: 19, grade: 'S+', source: 'BOOTH DEMO' },
  { id: 'seed-3', tag: 'APEX_K9', mode: 'execute', score: 6140, accuracy: 100.0, avgReactionMs: 39, bestStreak: 5, grade: 'S+', source: 'BOOTH DEMO' },
  { id: 'seed-4', tag: 'C9_FAN27', mode: 'gauntlet', score: 6390, accuracy: 84.0, avgReactionMs: 312, bestStreak: 11, grade: 'S', source: 'BOOTH DEMO' },
  { id: 'seed-5', tag: 'SKY_NOVA', mode: 'flick', score: 6780, accuracy: 88.5, avgReactionMs: 304, bestStreak: 14, grade: 'S', source: 'BOOTH DEMO' },
  { id: 'seed-6', tag: 'RIDER_DEV', mode: 'execute', score: 4820, accuracy: 80.0, avgReactionMs: 64, bestStreak: 4, grade: 'S', source: 'BOOTH DEMO' },
  { id: 'seed-7', tag: 'LAN_HERO', mode: 'gauntlet', score: 4710, accuracy: 76.8, avgReactionMs: 378, bestStreak: 8, grade: 'A', source: 'BOOTH DEMO' },
  { id: 'seed-8', tag: 'AERO_88', mode: 'flick', score: 4920, accuracy: 81.2, avgReactionMs: 356, bestStreak: 9, grade: 'A', source: 'BOOTH DEMO' },
]);
