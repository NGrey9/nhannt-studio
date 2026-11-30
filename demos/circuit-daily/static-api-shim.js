/**
 * Circuit Daily — Standalone Static API & localStorage Shim
 * Reuses the exact deterministic Backbite puzzle generator & validation engine
 * from src/shared/puzzle.ts so the entire Devvit Web UI runs 100% statically
 * on GitHub Pages with zero backend requests or console errors.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'circuit-daily:static-demo:v1';
  const DEMO_USERNAME = 'neon_architect';
  const DEMO_SUBREDDIT = 'CircuitDaily';
  const EPOCH_UTC_MS = Date.UTC(2026, 9, 20); // 2026-10-20T00:00:00Z -> 2026-11-30 is #42
  const MS_PER_DAY = 86_400_000;

  const CIRCUIT_PALETTE = [
    { id: 0, name: 'Ember', hex: '#FF6B2B', softHex: '#FF9E6D', glow: 'rgba(255, 107, 43, 0.58)', emoji: '🟠', symbol: '⚡' },
    { id: 1, name: 'Cyan', hex: '#22D3EE', softHex: '#80ECFC', glow: 'rgba(34, 211, 238, 0.56)', emoji: '🔵', symbol: '💧' },
    { id: 2, name: 'Coral', hex: '#FB7185', softHex: '#FDA4AF', glow: 'rgba(251, 113, 133, 0.56)', emoji: '🔴', symbol: '✦' },
    { id: 3, name: 'Emerald', hex: '#34D399', softHex: '#86EFAC', glow: 'rgba(52, 211, 153, 0.55)', emoji: '🟢', symbol: '◆' },
    { id: 4, name: 'Violet', hex: '#A78BFA', softHex: '#DDD6FE', glow: 'rgba(167, 139, 250, 0.58)', emoji: '🟣', symbol: '●' },
    { id: 5, name: 'Solar', hex: '#FACC15', softHex: '#FEF08A', glow: 'rgba(250, 204, 21, 0.54)', emoji: '🟡', symbol: '▲' },
    { id: 6, name: 'Magenta', hex: '#F472B6', softHex: '#FBCFE8', glow: 'rgba(244, 114, 182, 0.56)', emoji: '🩷', symbol: '⬢' },
  ];

  function getUtcDateKey(date = new Date()) {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function isValidDateKey(dateKey) {
    if (typeof dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  function parseDateKeyUtcMs(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  }

  function shiftDateKey(dateKey, deltaDays) {
    return getUtcDateKey(new Date(parseDateKeyUtcMs(dateKey) + deltaDays * MS_PER_DAY));
  }

  function getPuzzleNumber(dateKey) {
    const diff = Math.floor((parseDateKeyUtcMs(dateKey) - EPOCH_UTC_MS) / MS_PER_DAY);
    return Math.max(1, diff + 1);
  }

  function getRecentDateKeys(todayDateKey, count = 7) {
    const keys = [];
    for (let i = 0; i < count; i++) keys.push(shiftDateKey(todayDateKey, -i));
    return keys;
  }

  function getDailyBoardSpec(dateKey) {
    const dayOfWeek = new Date(parseDateKeyUtcMs(dateKey)).getUTCDay();
    if (dayOfWeek === 0) return { size: 7, pairCount: 7, difficulty: 'MASTER' };
    if (dayOfWeek === 5 || dayOfWeek === 6) return { size: 6, pairCount: 6, difficulty: 'OVERCLOCK' };
    return { size: 6, pairCount: 5, difficulty: 'STANDARD' };
  }

  function hashStringFNV1a(input) {
    let h = 0x811c9dc5;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  function createMulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function cellIndex(r, c, size) {
    return r * size + c;
  }

  function reverseRange(arr, start, end) {
    let i = start;
    let j = end;
    while (i < j) {
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
      i++;
      j--;
    }
  }

  function buildHamiltonianPath(size, rand) {
    const total = size * size;
    const path = [];
    for (let r = 0; r < size; r++) {
      if (r % 2 === 0) {
        for (let c = 0; c < size; c++) path.push({ r, c });
      } else {
        for (let c = size - 1; c >= 0; c--) path.push({ r, c });
      }
    }

    const posOfCell = new Int32Array(total);
    for (let i = 0; i < total; i++) {
      posOfCell[cellIndex(path[i].r, path[i].c, size)] = i;
    }

    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const iterations = total * 16;
    const candidates = [];

    for (let step = 0; step < iterations; step++) {
      const useHead = rand() < 0.5;
      const endIdx = useHead ? 0 : total - 1;
      const adjIdx = useHead ? 1 : total - 2;
      const endCell = path[endIdx];

      candidates.length = 0;
      for (const [dr, dc] of dirs) {
        const nr = endCell.r + dr;
        const nc = endCell.c + dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        const nIdx = posOfCell[cellIndex(nr, nc, size)];
        if (nIdx !== adjIdx) candidates.push(nIdx);
      }

      if (candidates.length === 0) continue;
      const pick = candidates[Math.floor(rand() * candidates.length)];

      if (useHead) {
        reverseRange(path, 0, pick - 1);
        for (let i = 0; i <= pick - 1; i++) {
          posOfCell[cellIndex(path[i].r, path[i].c, size)] = i;
        }
      } else {
        reverseRange(path, pick + 1, total - 1);
        for (let i = pick + 1; i < total; i++) {
          posOfCell[cellIndex(path[i].r, path[i].c, size)] = i;
        }
      }
    }

    return path;
  }

  function manhattan(a, b) {
    return Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
  }

  function countBends(cells) {
    let bends = 0;
    for (let i = 1; i < cells.length - 1; i++) {
      const prev = cells[i - 1];
      const curr = cells[i];
      const next = cells[i + 1];
      if (curr.r - prev.r !== next.r - curr.r || curr.c - prev.c !== next.c - curr.c) {
        bends++;
      }
    }
    return bends;
  }

  function isInterior(cell, size) {
    return cell.r > 0 && cell.r < size - 1 && cell.c > 0 && cell.c < size - 1;
  }

  function slicePathIntoCircuits(path, pairCount, rand) {
    const total = path.length;
    const minLen = 4;
    const maxLen = Math.max(minLen + 3, Math.ceil(total / pairCount) + 4);
    if (pairCount * minLen > total) return null;

    const lengths = [];
    let remaining = total;
    for (let i = 0; i < pairCount; i++) {
      const pairsLeft = pairCount - i - 1;
      if (pairsLeft === 0) {
        if (remaining < minLen || remaining > maxLen + 2) return null;
        lengths.push(remaining);
        break;
      }
      const lo = Math.max(minLen, remaining - pairsLeft * maxLen);
      const hi = Math.min(maxLen, remaining - pairsLeft * minLen);
      if (lo > hi) return null;
      const chosen = lo + Math.floor(rand() * (hi - lo + 1));
      lengths.push(chosen);
      remaining -= chosen;
    }

    const segments = [];
    let offset = 0;
    for (const len of lengths) {
      segments.push(path.slice(offset, offset + len));
      offset += len;
    }
    return segments;
  }

  function scoreCandidate(segments, size) {
    let score = 0;
    let interiorTerminals = 0;
    for (const seg of segments) {
      const start = seg[0];
      const end = seg[seg.length - 1];
      const dist = manhattan(start, end);
      if (dist <= 1) return -10_000;
      const bends = countBends(seg);
      if (bends === 0) score -= 25;
      else score += Math.min(bends, 5) * 9;
      score += Math.min(dist, size) * 5;
      if (seg.length >= 5 && seg.length <= 10) score += 8;
      if (isInterior(start, size)) interiorTerminals++;
      if (isInterior(end, size)) interiorTerminals++;
    }
    const totalTerminals = segments.length * 2;
    const idealInterior = Math.round(totalTerminals * 0.45);
    score -= Math.abs(interiorTerminals - idealInterior) * 4;
    return score;
  }

  function buildPuzzleFromSeed(seedStr, meta) {
    const rand = createMulberry32(hashStringFNV1a(seedStr));
    let bestSegments = null;
    let bestScore = -Infinity;

    for (let attempt = 0; attempt < 56; attempt++) {
      const ham = buildHamiltonianPath(meta.size, rand);
      for (let sliceTry = 0; sliceTry < 4; sliceTry++) {
        const segs = slicePathIntoCircuits(ham, meta.pairCount, rand);
        if (!segs) continue;
        const sc = scoreCandidate(segs, meta.size);
        if (sc > bestScore) {
          bestScore = sc;
          bestSegments = segs;
        }
      }
      if (bestScore >= meta.pairCount * 30) break;
    }

    if (!bestSegments) {
      const ham = buildHamiltonianPath(meta.size, rand);
      const total = ham.length;
      bestSegments = [];
      const base = Math.floor(total / meta.pairCount);
      const rem = total % meta.pairCount;
      let offset = 0;
      for (let i = 0; i < meta.pairCount; i++) {
        const len = base + (i < rem ? 1 : 0);
        bestSegments.push(ham.slice(offset, offset + len));
        offset += len;
      }
    }

    const paletteIndices = CIRCUIT_PALETTE.slice(0, meta.pairCount).map((_, idx) => idx);
    for (let i = paletteIndices.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = paletteIndices[i];
      paletteIndices[i] = paletteIndices[j];
      paletteIndices[j] = tmp;
    }

    const pairs = [];
    const solution = {};
    bestSegments.forEach((seg, idx) => {
      const colorIdx = paletteIndices[idx] ?? idx;
      const color = CIRCUIT_PALETTE[colorIdx];
      pairs.push({ id: idx, color, start: seg[0], end: seg[seg.length - 1] });
      solution[idx] = seg;
    });

    return {
      id: meta.id,
      dateKey: meta.dateKey,
      puzzleNumber: meta.puzzleNumber,
      mode: meta.mode,
      size: meta.size,
      difficulty: meta.difficulty,
      parMoves: pairs.length,
      pairs,
      solution,
    };
  }

  function generateDailyPuzzle(dateKey) {
    const safeKey = isValidDateKey(dateKey) ? dateKey : getUtcDateKey();
    const spec = getDailyBoardSpec(safeKey);
    const puzzleNumber = getPuzzleNumber(safeKey);
    return buildPuzzleFromSeed(`circuit-daily:v1:${safeKey}`, {
      id: `daily-${safeKey}`,
      dateKey: safeKey,
      puzzleNumber,
      mode: 'daily',
      size: spec.size,
      pairCount: spec.pairCount,
      difficulty: spec.difficulty,
    });
  }

  function cellsEqual(a, b) {
    return a.r === b.r && a.c === b.c;
  }

  function isOrthogonallyAdjacent(a, b) {
    return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
  }

  function isPairConnected(pair, path) {
    if (!path || path.length < 2) return false;
    const first = path[0];
    const last = path[path.length - 1];
    const matchForward = cellsEqual(first, pair.start) && cellsEqual(last, pair.end);
    const matchBackward = cellsEqual(first, pair.end) && cellsEqual(last, pair.start);
    if (!matchForward && !matchBackward) return false;
    for (let i = 1; i < path.length; i++) {
      if (!isOrthogonallyAdjacent(path[i - 1], path[i])) return false;
    }
    return true;
  }

  function validateSolution(puzzle, paths) {
    const totalCells = puzzle.size * puzzle.size;
    const occupied = new Set();
    let connectedCount = 0;

    for (const pair of puzzle.pairs) {
      const path = paths[pair.id];
      if (!path || path.length === 0) continue;
      for (let i = 0; i < path.length; i++) {
        const cell = path[i];
        if (cell.r < 0 || cell.r >= puzzle.size || cell.c < 0 || cell.c >= puzzle.size) {
          return { valid: false, connectedCount, filledCells: occupied.size, totalCells, reason: 'Cell out of bounds' };
        }
        if (i > 0 && !isOrthogonallyAdjacent(path[i - 1], cell)) {
          return { valid: false, connectedCount, filledCells: occupied.size, totalCells, reason: 'Path is not orthogonally contiguous' };
        }
        const key = `${cell.r},${cell.c}`;
        if (occupied.has(key)) {
          return { valid: false, connectedCount, filledCells: occupied.size, totalCells, reason: 'Overlapping circuit trace detected' };
        }
        occupied.add(key);
      }
      if (isPairConnected(pair, path)) connectedCount++;
    }

    const valid = connectedCount === puzzle.pairs.length && occupied.size === totalCells;
    return {
      valid,
      connectedCount,
      filledCells: occupied.size,
      totalCells,
      ...(valid ? {} : { reason: 'Incomplete board or disconnected pair' }),
    };
  }

  function calculateStars(parMoves, moves, hintsUsed) {
    if (hintsUsed === 0 && moves <= parMoves + 2) return 3;
    if (hintsUsed <= 1 && moves <= parMoves + 6) return 2;
    return 1;
  }

  function computeLeaderboardScore(stars, moves, timeMs) {
    const starPenalty = (3 - stars) * 1_000_000;
    const movePenalty = Math.min(99, Math.max(1, moves)) * 10_000;
    const tenths = Math.min(9_999, Math.max(1, Math.round(timeMs / 100)));
    return starPenalty + movePenalty + tenths;
  }

  function formatDuration(timeMs) {
    const totalSeconds = Math.max(0, timeMs / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = (totalSeconds % 60).toFixed(1).padStart(4, '0');
    return `${mins}:${secs}`;
  }

  function formatStarLabel(stars) {
    if (stars === 3) return 'PERFECT CIRCUIT';
    if (stars === 2) return 'CLEAN TRACE';
    return 'CIRCUIT CLOSED';
  }

  function formatShareCard({ puzzle, result, streak, percentile }) {
    const starGlyphs = '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars);
    const rankBadge = percentile !== null ? ` · Top ${Math.max(1, percentile)}%` : '';
    const hintLabel = result.hintsUsed === 0 ? '0 Hints' : `${result.hintsUsed} Hint${result.hintsUsed === 1 ? '' : 's'}`;
    const traceRow = puzzle.pairs.map((p) => `${p.color.emoji}━━${p.color.symbol}`).join(' ');
    return [
      `⚡ CIRCUIT DAILY #${puzzle.puzzleNumber} (${puzzle.dateKey}) · ${puzzle.size}×${puzzle.size} ${puzzle.difficulty}`,
      `${starGlyphs} ${formatStarLabel(result.stars)} · ${result.moves} moves · ${formatDuration(result.timeMs)}${rankBadge}`,
      `🔥 ${streak}-Day Streak · ${hintLabel} · 100% Energized`,
      traceRow,
    ].join('\n');
  }

  // --- Persistent State + Realistic Seeded Community Data ---
  function createDefaultState() {
    const today = getUtcDateKey();
    const y1 = shiftDateKey(today, -1);
    const y2 = shiftDateKey(today, -2);
    const history = {};
    for (const [dk, stars, extraMoves, timeMs] of [
      [y1, 3, 1, 26400],
      [y2, 2, 4, 41200],
    ]) {
      const p = generateDailyPuzzle(dk);
      history[dk] = {
        dateKey: dk,
        puzzleNumber: p.puzzleNumber,
        stars,
        moves: p.parMoves + extraMoves,
        parMoves: p.parMoves,
        timeMs,
        hintsUsed: 0,
        completedAt: `${dk}T14:12:00.000Z`,
      };
    }
    return {
      userStats: {
        streak: 3,
        bestStreak: 6,
        totalSolved: 14,
        lastSolvedDate: y1,
      },
      history,
    };
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.userStats && parsed.history) return parsed;
      }
    } catch {
      // Ignore storage failures
    }
    const fresh = createDefaultState();
    saveState(fresh);
    return fresh;
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage failures
    }
  }

  function buildCommunity(dateKey, userResult) {
    const puzzle = generateDailyPuzzle(dateKey);
    const par = puzzle.parMoves;
    const seedPlayers = [
      { username: 'solder_sage', moves: par, timeMs: 18400, hintsUsed: 0 },
      { username: 'voltage_fox', moves: par, timeMs: 21900, hintsUsed: 0 },
      { username: 'trace_runner', moves: par + 1, timeMs: 24100, hintsUsed: 0 },
      { username: 'byte_lantern', moves: par + 1, timeMs: 27600, hintsUsed: 0 },
      { username: 'pcb_pixel', moves: par + 2, timeMs: 29800, hintsUsed: 0 },
      { username: 'grid_nomad', moves: par + 2, timeMs: 33400, hintsUsed: 0 },
      { username: 'copper_loop', moves: par + 3, timeMs: 36900, hintsUsed: 0 },
      { username: 'flux_capacitor', moves: par + 4, timeMs: 42500, hintsUsed: 0 },
      { username: 'ampere_owl', moves: par + 5, timeMs: 48100, hintsUsed: 1 },
      { username: 'spark_drift', moves: par + 7, timeMs: 56200, hintsUsed: 1 },
    ];

    const entries = new Map();
    const moveHist = new Map();
    let totalSolves = 0;
    let movesSum = 0;
    let stars3 = 0;

    for (const sp of seedPlayers) {
      const stars = calculateStars(par, sp.moves, sp.hintsUsed);
      entries.set(sp.username, {
        username: sp.username,
        stars,
        moves: sp.moves,
        timeMs: sp.timeMs,
        hintsUsed: sp.hintsUsed,
        score: computeLeaderboardScore(stars, sp.moves, sp.timeMs),
      });
      moveHist.set(sp.moves, (moveHist.get(sp.moves) || 0) + 1);
      totalSolves += 1;
      movesSum += sp.moves;
      if (stars === 3) stars3 += 1;
    }

    const extraDist = [
      [par, 8],
      [par + 1, 14],
      [par + 2, 17],
      [par + 3, 13],
      [par + 4, 9],
      [par + 5, 6],
      [par + 6, 4],
      [par + 8, 3],
    ];
    for (const [m, count] of extraDist) {
      moveHist.set(m, (moveHist.get(m) || 0) + count);
      totalSolves += count;
      movesSum += m * count;
      if (m <= par + 2) stars3 += count;
    }

    if (userResult) {
      entries.set(DEMO_USERNAME, {
        username: DEMO_USERNAME,
        stars: userResult.stars,
        moves: userResult.moves,
        timeMs: userResult.timeMs,
        hintsUsed: userResult.hintsUsed,
        score: computeLeaderboardScore(userResult.stars, userResult.moves, userResult.timeMs),
      });
      moveHist.set(userResult.moves, (moveHist.get(userResult.moves) || 0) + 1);
      totalSolves += 1;
      movesSum += userResult.moves;
      if (userResult.stars === 3) stars3 += 1;
    }

    const sorted = [...entries.values()].sort((a, b) => a.score - b.score);
    const leaderboard = sorted.slice(0, 10).map((item, idx) => ({
      rank: idx + 1,
      username: item.username,
      stars: item.stars,
      moves: item.moves,
      timeMs: item.timeMs,
      hintsUsed: item.hintsUsed,
      isCurrentUser: item.username === DEMO_USERNAME,
    }));

    const userIdx = sorted.findIndex((x) => x.username === DEMO_USERNAME);
    const userRank = userIdx >= 0 ? userIdx + 1 : null;
    const userMoves = userResult ? userResult.moves : null;
    let userPercentile = null;
    if (userMoves !== null) {
      let betterOrEqual = 0;
      for (const [m, c] of moveHist.entries()) {
        if (m <= userMoves) betterOrEqual += c;
      }
      userPercentile = Math.max(1, Math.min(100, Math.ceil((betterOrEqual / Math.max(1, totalSolves)) * 100)));
    }

    const bucketDefs = [
      { label: `≤${par}`, minMoves: 1, maxMoves: par },
      { label: `${par + 1}–${par + 2}`, minMoves: par + 1, maxMoves: par + 2 },
      { label: `${par + 3}–${par + 4}`, minMoves: par + 3, maxMoves: par + 4 },
      { label: `${par + 5}–${par + 7}`, minMoves: par + 5, maxMoves: par + 7 },
      { label: `${par + 8}+`, minMoves: par + 8, maxMoves: 999 },
    ];
    const moveDistribution = bucketDefs.map((b) => {
      let count = 0;
      for (const [m, c] of moveHist.entries()) {
        if (m >= b.minMoves && m <= b.maxMoves) count += c;
      }
      return {
        ...b,
        count,
        isUserBucket: userMoves !== null && userMoves >= b.minMoves && userMoves <= b.maxMoves,
      };
    });

    return {
      totalSolves,
      avgMoves: Math.round((movesSum / Math.max(1, totalSolves)) * 10) / 10,
      threeStarPct: Math.round((stars3 / Math.max(1, totalSolves)) * 100),
      userPercentile,
      userRank,
      moveDistribution,
      leaderboard,
    };
  }

  function buildArchive(todayDateKey, history) {
    return getRecentDateKeys(todayDateKey, 7).map((dk) => {
      const spec = getDailyBoardSpec(dk);
      return {
        dateKey: dk,
        puzzleNumber: getPuzzleNumber(dk),
        size: spec.size,
        difficulty: spec.difficulty,
        result: history[dk] ?? null,
      };
    });
  }

  function jsonResponse(payload, status = 200) {
    return new Response(JSON.stringify(payload), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  // Expose helper for automated testing / parity checks
  if (typeof window !== 'undefined') {
    window.__CIRCUIT_STATIC_SHIM__ = { generateDailyPuzzle, getUtcDateKey, validateSolution };
  }
  if (typeof globalThis !== 'undefined') {
    globalThis.__CIRCUIT_STATIC_SHIM__ = { generateDailyPuzzle, getUtcDateKey, validateSolution };
  }

  if (typeof window === 'undefined' || typeof window.fetch !== 'function') return;

  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const rawUrl = typeof input === 'string' ? input : (input && input.url) || '';
    let parsed;
    try {
      parsed = new URL(rawUrl, window.location.href);
    } catch {
      return nativeFetch(input, init);
    }

    const pathname = parsed.pathname;
    const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();

    if (pathname.endsWith('/api/bootstrap') && method === 'GET') {
      const state = loadState();
      const todayDateKey = getUtcDateKey();
      const requested = parsed.searchParams.get('date');
      const activeDateKey = requested && isValidDateKey(requested) ? requested : todayDateKey;
      const puzzle = generateDailyPuzzle(activeDateKey);
      const userResult = state.history[activeDateKey] ?? null;

      return jsonResponse({
        username: DEMO_USERNAME,
        subredditName: DEMO_SUBREDDIT,
        postId: 't3_static_web_demo',
        todayDateKey,
        activeDateKey,
        puzzleNumber: puzzle.puzzleNumber,
        userStats: state.userStats,
        userResult,
        community: buildCommunity(activeDateKey, userResult),
        archive: buildArchive(todayDateKey, state.history),
        isStandalonePreview: true,
      });
    }

    if (pathname.endsWith('/api/submit') && method === 'POST') {
      let body = {};
      try {
        body = JSON.parse(typeof init.body === 'string' ? init.body : '{}');
      } catch {
        return jsonResponse({ status: 'error', message: 'Invalid JSON body' }, 400);
      }

      const todayDateKey = getUtcDateKey();
      const dateKey = body.dateKey && isValidDateKey(body.dateKey) ? body.dateKey : todayDateKey;
      const puzzle = generateDailyPuzzle(dateKey);
      const check = validateSolution(puzzle, body.paths || {});
      if (!check.valid) {
        return jsonResponse({ status: 'error', message: check.reason || 'Invalid solution' }, 400);
      }

      const moves = Math.max(puzzle.parMoves, Math.min(99, Math.round(Number(body.moves) || puzzle.parMoves)));
      const timeMs = Math.max(1000, Math.min(3_600_000, Math.round(Number(body.timeMs) || 12000)));
      const hintsUsed = Math.max(0, Math.min(puzzle.pairs.length, Math.round(Number(body.hintsUsed) || 0)));
      const stars = calculateStars(puzzle.parMoves, moves, hintsUsed);

      const state = loadState();
      let alreadySolved = false;
      let savedResult = state.history[dateKey];

      if (savedResult) {
        alreadySolved = true;
      } else {
        savedResult = {
          dateKey,
          puzzleNumber: puzzle.puzzleNumber,
          stars,
          moves,
          parMoves: puzzle.parMoves,
          timeMs,
          hintsUsed,
          completedAt: new Date().toISOString(),
        };
        state.history[dateKey] = savedResult;

        if (dateKey === todayDateKey) {
          const yesterday = shiftDateKey(todayDateKey, -1);
          const nextStreak = state.userStats.lastSolvedDate === yesterday ? state.userStats.streak + 1 : 1;
          state.userStats = {
            streak: nextStreak,
            bestStreak: Math.max(state.userStats.bestStreak, nextStreak),
            totalSolved: state.userStats.totalSolved + 1,
            lastSolvedDate: todayDateKey,
          };
        } else {
          state.userStats = {
            ...state.userStats,
            totalSolved: state.userStats.totalSolved + 1,
          };
        }
        saveState(state);
      }

      const community = buildCommunity(dateKey, savedResult);
      const shareText = formatShareCard({
        puzzle,
        result: savedResult,
        streak: state.userStats.streak,
        percentile: community.userPercentile,
      });

      return jsonResponse({
        ok: true,
        result: savedResult,
        userStats: state.userStats,
        community,
        shareText,
        alreadySolved,
      });
    }

    if (pathname.endsWith('/api/share-comment') && method === 'POST') {
      let body = {};
      try {
        body = JSON.parse(typeof init.body === 'string' ? init.body : '{}');
      } catch {
        return jsonResponse({ ok: false, message: 'Invalid share payload' }, 400);
      }
      if (!body.text || typeof body.text !== 'string') {
        return jsonResponse({ ok: false, message: 'Missing share text' }, 400);
      }
      return jsonResponse({
        ok: true,
        commentId: 't1_static_demo',
        message: 'Posted spoiler-free score to thread! (Static Web Preview)',
      });
    }

    return nativeFetch(input, init);
  };
})();
