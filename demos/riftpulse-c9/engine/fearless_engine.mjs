// RiftPulse C9 — Pure Deterministic League of Legends Bo5 Hard Fearless Draft Engine.
// Implements the exact 20-step competitive tournament draft order, cumulative Games 1..5
// Fearless lockouts (10 -> 40 locked champions), role-pool stress analytics, multi-factor
// counter/synergy/comfort recommendation scoring, comp archetype radar, and Markdown export.

import { CHAMPIONS, CHAMPION_BY_ID, ROLES } from './champions.mjs';
import { CLOUD9_BLUE_PROFILE, getSyntheticTeam } from './synthetic_fixture.mjs';

/** Exact 20-step official Pro Tournament Draft Sequence (10 bans + 10 picks). */
export const DRAFT_SEQUENCE = Object.freeze([
  { step: 1, phase: 1, side: 'blue', type: 'ban', label: 'Blue Ban 1' },
  { step: 2, phase: 1, side: 'red', type: 'ban', label: 'Red Ban 1' },
  { step: 3, phase: 1, side: 'blue', type: 'ban', label: 'Blue Ban 2' },
  { step: 4, phase: 1, side: 'red', type: 'ban', label: 'Red Ban 2' },
  { step: 5, phase: 1, side: 'blue', type: 'ban', label: 'Blue Ban 3' },
  { step: 6, phase: 1, side: 'red', type: 'ban', label: 'Red Ban 3' },
  { step: 7, phase: 1, side: 'blue', type: 'pick', label: 'Blue Pick 1 (B1)' },
  { step: 8, phase: 1, side: 'red', type: 'pick', label: 'Red Pick 1 (R1)' },
  { step: 9, phase: 1, side: 'red', type: 'pick', label: 'Red Pick 2 (R2)' },
  { step: 10, phase: 1, side: 'blue', type: 'pick', label: 'Blue Pick 2 (B2)' },
  { step: 11, phase: 1, side: 'blue', type: 'pick', label: 'Blue Pick 3 (B3)' },
  { step: 12, phase: 1, side: 'red', type: 'pick', label: 'Red Pick 3 (R3)' },
  { step: 13, phase: 2, side: 'red', type: 'ban', label: 'Red Ban 4' },
  { step: 14, phase: 2, side: 'blue', type: 'ban', label: 'Blue Ban 4' },
  { step: 15, phase: 2, side: 'red', type: 'ban', label: 'Red Ban 5' },
  { step: 16, phase: 2, side: 'blue', type: 'ban', label: 'Blue Ban 5' },
  { step: 17, phase: 2, side: 'red', type: 'pick', label: 'Red Pick 4 (R4)' },
  { step: 18, phase: 2, side: 'blue', type: 'pick', label: 'Blue Pick 4 (B4)' },
  { step: 19, phase: 2, side: 'blue', type: 'pick', label: 'Blue Pick 5 (B5)' },
  { step: 20, phase: 2, side: 'red', type: 'pick', label: 'Red Pick 5 (R5)' },
]);

/** Extract all Hard-Fearless locked champion IDs from completed prior games in a Bo5 series. */
export function computeFearlessLocked(priorGames = []) {
  const lockedMap = new Map();
  if (!Array.isArray(priorGames)) return lockedMap;
  for (const game of priorGames) {
    if (!game || typeof game !== 'object') continue;
    const gNum = Number(game.gameNumber ?? 1);
    const bluePicks = Array.isArray(game.bluePicks) ? game.bluePicks : [];
    const redPicks = Array.isArray(game.redPicks) ? game.redPicks : [];
    for (const entry of [...bluePicks, ...redPicks]) {
      const id = typeof entry === 'string' ? entry : entry?.id;
      if (id && CHAMPION_BY_ID.has(id) && !lockedMap.has(id)) {
        lockedMap.set(id, { id, gameNumber: gNum });
      }
    }
  }
  return lockedMap;
}

/** Assign picked champions cleanly onto the 5 roles (respecting primary & flex roles). */
export function assignRolesToPicks(pickIds) {
  const filled = new Map();
  const unassigned = [];

  for (const id of pickIds) {
    const champ = CHAMPION_BY_ID.get(id);
    if (!champ) continue;
    const primary = champ.roles[0];
    if (!filled.has(primary)) {
      filled.set(primary, champ);
    } else {
      const alt = champ.roles.find((r) => !filled.has(r));
      if (alt) filled.set(alt, champ);
      else unassigned.push(champ);
    }
  }

  for (const champ of unassigned) {
    const open = ROLES.find((r) => !filled.has(r));
    if (open) filled.set(open, champ);
  }
  return filled;
}

/** Determine which roles remain unfilled for a side. */
export function getOpenRoles(pickIds) {
  const assigned = assignRolesToPicks(pickIds);
  return ROLES.filter((r) => !assigned.has(r));
}

/** Compute 6-axis composition profile & AD/AP damage split for a side's picks. */
export function computeCompProfile(pickIds) {
  const champs = pickIds.map((id) => CHAMPION_BY_ID.get(id)).filter(Boolean);
  const axes = ['engage', 'frontline', 'pick', 'scaling', 'objectives', 'waveclear'];
  if (champs.length === 0) {
    return {
      axes: Object.fromEntries(axes.map((a) => [a, 0])),
      damageSplit: { adPct: 50, apPct: 50 },
      warnings: [],
    };
  }

  const outAxes = {};
  for (const axis of axes) {
    const avg = champs.reduce((sum, c) => sum + c.profile[axis], 0) / champs.length;
    outAxes[axis] = Math.round(avg);
  }

  let adWeight = 0;
  let apWeight = 0;
  for (const c of champs) {
    if (c.dmg === 'AD') adWeight += 1;
    else if (c.dmg === 'AP') apWeight += 1;
    else { adWeight += 0.5; apWeight += 0.5; }
  }
  const totalDmg = Math.max(1, adWeight + apWeight);
  const adPct = Math.round((adWeight / totalDmg) * 100);
  const apPct = 100 - adPct;

  const warnings = [];
  if (champs.length >= 3) {
    if (adPct >= 82) warnings.push('Heavy AD skew — enemy armor stacking spikes value');
    if (apPct >= 82) warnings.push('Heavy AP skew — enemy Magic Resist / Galio punishes');
    if (outAxes.frontline < 45) warnings.push('Low frontline durability — vulnerable to hard engage');
    if (outAxes.engage < 55) warnings.push('Limited hard engage — requires poke/pick discipline');
  }

  return {
    axes: outAxes,
    damageSplit: { adPct, apPct },
    warnings,
  };
}

/** Compute remaining S/A-tier role-pool health and opponent comfort pinch alerts under Fearless locks. */
export function computeRolePoolStress(unavailableSet, opponentTeam) {
  const rosterByRole = new Map((opponentTeam?.roster ?? []).map((r) => [r.role, r]));

  return ROLES.map((role) => {
    const totalMeta = CHAMPIONS.filter((c) => (c.tier === 'S' || c.tier === 'A') && c.roles.includes(role));
    const remainingMeta = totalMeta.filter((c) => !unavailableSet.has(c.id));
    const oppPlayer = rosterByRole.get(role);
    const oppTotal = oppPlayer?.pool ?? [];
    const oppRemaining = oppTotal.filter((p) => !unavailableSet.has(p.id));

    const metaRatio = totalMeta.length > 0 ? remainingMeta.length / totalMeta.length : 1;
    const oppRatio = oppTotal.length > 0 ? oppRemaining.length / oppTotal.length : 1;

    let severity = 'HEALTHY';
    if (oppRemaining.length <= 1 || metaRatio <= 0.42) severity = 'CRITICAL';
    else if (oppRemaining.length <= 2 || metaRatio <= 0.62) severity = 'PINCHED';

    return {
      role,
      metaTotal: totalMeta.length,
      metaRemaining: remainingMeta.length,
      metaPct: Math.round(metaRatio * 100),
      opponentHandle: oppPlayer?.handle ?? 'Opponent',
      opponentComfortTotal: oppTotal.length,
      opponentComfortRemaining: oppRemaining.length,
      opponentRemainingIds: oppRemaining.map((p) => p.id),
      opponentComfortPct: Math.round(oppRatio * 100),
      severity,
    };
  });
}

/** Build fast lookup sets of team comfort picks & win rates. */
function buildTeamComfortMap(teamProfile, isBlue) {
  const map = new Map();
  if (isBlue) {
    for (const player of CLOUD9_BLUE_PROFILE.roster) {
      player.comfort.forEach((id, idx) => {
        map.set(id, { handle: player.handle, role: player.role, score: Math.max(0.55, 0.92 - idx * 0.05), wr: 0.66 - idx * 0.02, games: 6 - Math.min(4, idx) });
      });
    }
    return map;
  }
  for (const player of teamProfile?.roster ?? []) {
    for (const entry of player.pool ?? []) {
      map.set(entry.id, {
        handle: player.handle,
        role: player.role,
        score: Math.min(1, 0.45 + entry.wr * 0.45 + Math.min(0.15, entry.games * 0.02)),
        wr: entry.wr,
        games: entry.games,
      });
    }
  }
  return map;
}

/**
 * Evaluate full Bo5 Fearless Draft state:
 * - Current turn metadata (`DRAFT_SEQUENCE[actions.length]`)
 * - Blue/Red bans, picks, role assignments, 6-axis comp profiles & warnings
 * - Win-probability model (`blueWinProb`, `redWinProb`)
 * - Role-pool stress & Fearless pinch alerts
 * - Top-5 ranked coach recommendations for the active turn (pick OR ban)
 */
export function evaluateDraftState({
  priorGames = [],
  actions = [],
  opponentTeamId = 'meridian-apex',
}) {
  const opponentTeam = getSyntheticTeam(opponentTeamId);
  const fearlessLocked = computeFearlessLocked(priorGames);

  const blueBans = [];
  const redBans = [];
  const bluePicks = [];
  const redPicks = [];
  const currentUsed = new Set();
  const validatedActions = [];

  for (const rawAction of actions) {
    if (validatedActions.length >= DRAFT_SEQUENCE.length) break;
    const champId = typeof rawAction === 'string' ? rawAction : rawAction?.id;
    if (!champId || !CHAMPION_BY_ID.has(champId)) continue;
    if (currentUsed.has(champId) || fearlessLocked.has(champId)) continue;

    const slot = DRAFT_SEQUENCE[validatedActions.length];
    currentUsed.add(champId);
    validatedActions.push({ ...slot, id: champId });
    if (slot.type === 'ban') {
      if (slot.side === 'blue') blueBans.push(champId);
      else redBans.push(champId);
    } else if (slot.side === 'blue') {
      bluePicks.push(champId);
    } else {
      redPicks.push(champId);
    }
  }

  const unavailable = new Set([...fearlessLocked.keys(), ...currentUsed]);
  const nextSlot = validatedActions.length < DRAFT_SEQUENCE.length
    ? DRAFT_SEQUENCE[validatedActions.length]
    : null;

  const blueComfort = buildTeamComfortMap(CLOUD9_BLUE_PROFILE, true);
  const redComfort = buildTeamComfortMap(opponentTeam, false);

  const blueProfile = computeCompProfile(bluePicks);
  const redProfile = computeCompProfile(redPicks);
  const roleStress = computeRolePoolStress(unavailable, opponentTeam);

  // Estimate Blue vs Red draft win probability from comp balance, counters, synergies, and comfort
  const scoreSidePower = (myPicks, enemyPicks, myComfort, myProfile) => {
    if (myPicks.length === 0) return 50;
    let total = 50;
    for (const id of myPicks) {
      const c = CHAMPION_BY_ID.get(id);
      if (!c) continue;
      if (c.tier === 'S') total += 2.2;
      else if (c.tier === 'A') total += 1.2;
      const conf = myComfort.get(id);
      if (conf) total += conf.score * 2.4;
      for (const eId of enemyPicks) {
        if (c.counters.includes(eId)) total += 2.1;
      }
      for (const aId of myPicks) {
        if (aId !== id && c.synergies.includes(aId)) total += 1.6;
      }
    }
    // Reward balanced damage profile and frontline presence
    const dmgBalancePenalty = Math.abs(myProfile.damageSplit.adPct - 50) > 30 ? 3.0 : 0;
    total -= dmgBalancePenalty;
    if (myPicks.length >= 3 && myProfile.axes.frontline >= 55) total += 1.8;
    if (myPicks.length >= 3 && myProfile.axes.engage >= 65) total += 1.5;
    return total;
  };

  const bluePower = scoreSidePower(bluePicks, redPicks, blueComfort, blueProfile);
  const redPower = scoreSidePower(redPicks, bluePicks, redComfort, redProfile);
  // Subtle historical Blue side first-pick advantage (+1.5 baseline)
  const diff = (bluePower - redPower) + 1.5;
  const blueWinProb = Math.max(22, Math.min(78, Number((50 + 28 * Math.tanh(diff / 18)).toFixed(1))));
  const redWinProb = Number((100 - blueWinProb).toFixed(1));

  // Generate Top-5 explainable recommendations for nextSlot
  const recommendations = [];
  if (nextSlot) {
    const actingBlue = nextSlot.side === 'blue';
    const myPicks = actingBlue ? bluePicks : redPicks;
    const enemyPicks = actingBlue ? redPicks : bluePicks;
    const myComfort = actingBlue ? blueComfort : redComfort;
    const enemyComfort = actingBlue ? redComfort : blueComfort;
    const myOpenRoles = new Set(getOpenRoles(myPicks));
    const enemyOpenRoles = new Set(getOpenRoles(enemyPicks));
    const myProfile = actingBlue ? blueProfile : redProfile;

    for (const champ of CHAMPIONS) {
      if (unavailable.has(champ.id)) continue;

      let score = 0;
      const badges = [];
      const reasons = [];

      if (nextSlot.type === 'ban') {
        const oppConf = enemyComfort.get(champ.id);
        const fitsOppOpen = champ.roles.some((r) => enemyOpenRoles.has(r));
        if (!fitsOppOpen && enemyPicks.length >= 3) continue;

        score += champ.tier === 'S' ? 28 : champ.tier === 'A' ? 18 : 8;
        if (oppConf) {
          const confPts = oppConf.score * 32;
          score += confPts;
          badges.push('TARGET BAN');
          reasons.push(`${oppConf.handle} ${Math.round(oppConf.wr * 100)}% WR (${oppConf.games}g)`);
        }

        // Check Fearless role pinch opportunity
        const primaryStress = roleStress.find((r) => r.role === champ.roles[0]);
        if (primaryStress && primaryStress.opponentRemainingIds.includes(champ.id) && primaryStress.opponentComfortRemaining <= 2) {
          score += 22;
          badges.push('FEARLESS PINCH');
          reasons.push(`Pinches ${primaryStress.role} pool (${primaryStress.opponentComfortRemaining} comfort left)`);
        }

        // Deny strong counter into our already-locked picks
        const threatHits = myPicks.filter((myId) => champ.counters.includes(myId));
        if (threatHits.length > 0) {
          score += threatHits.length * 16;
          badges.push('DENY COUNTER');
          reasons.push(`Blocks counter into ${threatHits.join(', ')}`);
        }

        // Deny synergy with opponent's already-picked champions
        const synHits = enemyPicks.filter((eId) => champ.synergies.includes(eId));
        if (synHits.length > 0) {
          score += synHits.length * 11;
          badges.push('BREAK SYNERGY');
          reasons.push(`Disrupts ${synHits.join(' + ')} combo`);
        }
      } else {
        // PICK RECOMMENDATION
        const fitsMyOpen = champ.roles.some((r) => myOpenRoles.has(r));
        if (!fitsMyOpen) continue;

        score += champ.tier === 'S' ? 26 : champ.tier === 'A' ? 17 : 9;

        // Multi-role flex bonus in Phase 1
        if (nextSlot.phase === 1 && champ.roles.length > 1) {
          score += 12;
          badges.push('FLEX');
          reasons.push(`Flexes ${champ.roles.join('/')}`);
        }

        const conf = myComfort.get(champ.id);
        if (conf) {
          score += conf.score * 20;
          badges.push('COMFORT');
          reasons.push(`${conf.handle} signature pool`);
        }

        // Counter-pick bonus against opponent locked picks
        const countered = enemyPicks.filter((eId) => champ.counters.includes(eId));
        if (countered.length > 0) {
          score += countered.length * 19;
          badges.push('COUNTER');
          reasons.push(`Counters ${countered.join(', ')}`);
        }

        // Synergy bonus with own locked picks
        const syn = myPicks.filter((aId) => champ.synergies.includes(aId));
        if (syn.length > 0) {
          score += syn.length * 15;
          badges.push('SYNERGY');
          reasons.push(`Pairs with ${syn.join(', ')}`);
        }

        // Damage profile balancing (avoid 85% AD/AP trap)
        if (myPicks.length >= 2) {
          if (myProfile.damageSplit.adPct >= 70 && champ.dmg === 'AP') {
            score += 14;
            badges.push('AP BALANCE');
            reasons.push('Balances heavy-AD damage profile');
          } else if (myProfile.damageSplit.apPct >= 70 && champ.dmg === 'AD') {
            score += 14;
            badges.push('AD BALANCE');
            reasons.push('Balances heavy-AP damage profile');
          }
          if (myProfile.axes.frontline < 52 && champ.profile.frontline >= 80) {
            score += 12;
            badges.push('FRONTLINE');
            reasons.push('Adds primary teamfight frontline');
          }
          if (myProfile.axes.engage < 60 && champ.profile.engage >= 82) {
            score += 11;
            badges.push('ENGAGE');
            reasons.push('Unlocks reliable teamfight initiation');
          }
        }
      }

      const deltaWinPct = Number(((score / 22) * (actingBlue ? 1 : -1)).toFixed(1));
      recommendations.push({
        id: champ.id,
        name: champ.name,
        roles: champ.roles,
        tier: champ.tier,
        dmg: champ.dmg,
        score: Number(score.toFixed(1)),
        estWinDelta: deltaWinPct,
        badges: badges.slice(0, 3),
        rationale: reasons.slice(0, 2).join(' · ') || `${champ.tier}-tier ${champ.roles[0]} meta priority`,
      });
    }

    recommendations.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

    // Game 4-5 Hard Fearless safety fallback: if strict open-role filtering leaves zero candidates,
    // score remaining available champions as emergency off-role flexes so Bo5 never stalls.
    if (recommendations.length === 0) {
      for (const champ of CHAMPIONS) {
        if (unavailable.has(champ.id)) continue;
        const baseScore = champ.tier === 'S' ? 20 : champ.tier === 'A' ? 14 : 8;
        const deltaWinPct = Number(((baseScore / 22) * (actingBlue ? 1 : -1)).toFixed(1));
        recommendations.push({
          id: champ.id,
          name: champ.name,
          roles: champ.roles,
          tier: champ.tier,
          dmg: champ.dmg,
          score: Number(baseScore.toFixed(1)),
          estWinDelta: deltaWinPct,
          badges: ['OFF-ROLE', 'FLEX'],
          rationale: `Deep Fearless pool exhausted — flex ${champ.name} (${champ.roles[0]}) into open role`,
        });
      }
      recommendations.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    }
  }

  return {
    gameNumber: priorGames.length + 1,
    opponent: { id: opponentTeam.id, name: opponentTeam.name, tag: opponentTeam.tag },
    nextSlot,
    complete: nextSlot === null,
    stepIndex: validatedActions.length,
    totalSteps: DRAFT_SEQUENCE.length,
    fearlessLockedCount: fearlessLocked.size,
    fearlessLocked: [...fearlessLocked.values()],
    blue: {
      name: CLOUD9_BLUE_PROFILE.name,
      tag: CLOUD9_BLUE_PROFILE.tag,
      bans: blueBans,
      picks: bluePicks,
      roleAssignments: Object.fromEntries([...assignRolesToPicks(bluePicks).entries()].map(([r, c]) => [r, c.id])),
      openRoles: getOpenRoles(bluePicks),
      profile: blueProfile,
      winProb: blueWinProb,
    },
    red: {
      name: opponentTeam.name,
      tag: opponentTeam.tag,
      bans: redBans,
      picks: redPicks,
      roleAssignments: Object.fromEntries([...assignRolesToPicks(redPicks).entries()].map(([r, c]) => [r, c.id])),
      openRoles: getOpenRoles(redPicks),
      profile: redProfile,
      winProb: redWinProb,
    },
    roleStress,
    recommendations: recommendations.slice(0, 5),
    actions: validatedActions,
  };
}

/** Generate a deterministic, coach-ready Markdown Draft Sheet export. */
export function buildDraftMarkdown(evaluation, priorGames = []) {
  const lines = [
    `# RiftPulse C9 — Bo5 Fearless Draft Sheet (Game ${evaluation.gameNumber})`,
    '',
    `- **Matchup:** ${evaluation.blue.name} (${evaluation.blue.tag}, Blue) vs. ${evaluation.red.name} (${evaluation.red.tag}, Red)`,
    `- **Fearless Locked Pool:** ${evaluation.fearlessLockedCount} champions permanently unavailable from Games 1–${Math.max(1, evaluation.gameNumber - 1)}`,
    `- **Estimated Draft Win Probability:** Blue **${evaluation.blue.winProb}%** vs. Red **${evaluation.red.winProb}%**`,
    '',
    '## Current Game Bans & Picks',
    `- **Blue Bans:** ${evaluation.blue.bans.join(', ') || 'None'}`,
    `- **Red Bans:** ${evaluation.red.bans.join(', ') || 'None'}`,
    '',
    '| Role | Blue Side (Cloud9) | Red Side (' + evaluation.red.name + ') |',
    '| :--- | :--- | :--- |',
  ];

  for (const role of ROLES) {
    const bId = evaluation.blue.roleAssignments[role] ?? '—';
    const rId = evaluation.red.roleAssignments[role] ?? '—';
    lines.push(`| ${role} | ${CHAMPION_BY_ID.get(bId)?.name ?? bId} | ${CHAMPION_BY_ID.get(rId)?.name ?? rId} |`);
  }

  lines.push('', '## Role-Pool Fearless Stress');
  for (const rs of evaluation.roleStress) {
    lines.push(`- **${rs.role} [${rs.severity}]:** ${rs.metaRemaining}/${rs.metaTotal} S/A-tier meta left · ${rs.opponentHandle} comfort left: ${rs.opponentRemainingIds.join(', ') || 'Exhausted'}`);
  }

  if (evaluation.recommendations.length > 0 && evaluation.nextSlot) {
    lines.push('', `## Coach Recommendations (${evaluation.nextSlot.label})`);
    for (const rec of evaluation.recommendations) {
      lines.push(`1. **${rec.name}** (${rec.roles.join('/')}, ${rec.tier}-tier) — ${rec.rationale}`);
    }
  }

  if (priorGames.length > 0) {
    lines.push('', '## Fearless Lockout Archive');
    for (const g of priorGames) {
      const bStr = (g.bluePicks ?? []).map((p) => (typeof p === 'string' ? p : p.id)).join(', ');
      const rStr = (g.redPicks ?? []).map((p) => (typeof p === 'string' ? p : p.id)).join(', ');
      lines.push(`- **Game ${g.gameNumber} (${g.winner === 'blue' ? 'Blue Win' : 'Red Win'}):** Blue [${bStr}] · Red [${rStr}]`);
    }
  }

  return `${lines.join('\n')}\n`;
}
