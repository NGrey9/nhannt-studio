// RiftPulse C9 — Pure Deterministic League of Legends Macro Scouting & Anti-Strat Engine.
// Generates evidence-first coaching action cards, side-filtered Rift map overlays,
// early-game snowball telemetry, and deterministic Markdown scouting packets.

import { CHAMPION_BY_ID } from './champions.mjs';
import { getSyntheticTeam } from './synthetic_fixture.mjs';

/**
 * Build evidence-first priority-ranked anti-strat brief for a scouted opponent.
 * Every recommendation cites exact sample counts (n) and measurable metric deltas.
 */
export function generateAntiStratBrief(team) {
  const cards = [];
  const n = team.sampleGames;

  // 1. Primary jungle pathing / early clock counter-strat
  const topPath = [...(team.junglePaths ?? [])].sort((a, b) => b.share - a.share)[0];
  if (topPath) {
    const arrivalMin = Math.floor(topPath.avgArrivalSec / 60);
    const arrivalSec = String(topPath.avgArrivalSec % 60).padStart(2, '0');
    cards.push({
      priority: topPath.share >= 0.5 ? 'CRITICAL' : 'HIGH',
      category: 'JUNGLE TEMPO',
      title: `Pre-Ward & Counter ${topPath.label}`,
      evidence: `${Math.round(topPath.share * 100)}% frequency (n=${n} games) · avg arrival ${arrivalMin}:${arrivalSec} · ${Math.round(topPath.winRate * 100)}% WR when uncontested`,
      action: `Drop level-1 raptor/entrance ward at 1:18 and synchronize mid wave crash at ${arrivalMin}:${arrivalSec} to deny ${team.roster.find((r) => r.role === 'JGL')?.handle ?? 'enemy jungler'}'s default tempo window.`,
      focusPoint: topPath.points[topPath.points.length - 1] ?? { x: 380, y: 315 },
    });
  }

  // 2. Objective setup lead-time vulnerability or contest warning
  const leads = team.objectiveSetupLeadSec ?? {};
  if ((leads.drake1 ?? 0) >= 40 || team.firstDragonRate >= 0.65) {
    cards.push({
      priority: 'CRITICAL',
      category: 'OBJECTIVE CONTROL',
      title: 'Match 45-Second Pre-Drake Vision Cycle',
      evidence: `${Math.round(team.firstDragonRate * 100)}% First Dragon rate (n=${n}) · wards drop ${leads.drake1}s pre-spawn`,
      action: 'Recall Support + Jungle at 4:05 (not 4:35) to secure river pixel brush first; force opponent to face-check into Cloud9 engage.',
      focusPoint: { x: 675, y: 690 },
    });
  } else {
    cards.push({
      priority: 'HIGH',
      category: 'OBJECTIVE EXPLOIT',
      title: 'Punish Late First-Dragon Setup Window',
      evidence: `Opponent only establishes Drake vision ${leads.drake1 ?? 24}s pre-spawn (${Math.round(team.firstDragonRate * 100)}% First Drake rate, n=${n})`,
      action: 'Stack wave 6 bot lane and start Drake on spawn (5:00) while enemy jungle prioritizes topside Voidgrubs.',
      focusPoint: { x: 675, y: 690 },
    });
  }

  // 3. Voidgrubs vs Herald tempo
  if (team.voidgrubControlRate >= 0.65) {
    cards.push({
      priority: 'HIGH',
      category: 'TOPSIDE MACRO',
      title: 'Contest 6:00 Voidgrubs or Cross-Map Bot Dive',
      evidence: `${Math.round(team.voidgrubControlRate * 100)}% Voidgrub share · ${leads.voidgrubs ?? 40}s pre-spawn ward lead (n=${n})`,
      action: 'Either draft top/mid lane priority for a 5:35 topside move, or trade decisively for 3-plate bot tower + First Drake.',
      focusPoint: { x: 380, y: 310 },
    });
  }

  // 4. Fearless Draft narrow-pool target pinch
  const narrowest = [...(team.roster ?? [])].sort((a, b) => {
    const topTwoShare = (p) => ((p.pool[0]?.games ?? 0) + (p.pool[1]?.games ?? 0)) / Math.max(1, n);
    return topTwoShare(b) - topTwoShare(a);
  })[0];

  if (narrowest && narrowest.pool?.length >= 2) {
    const p1 = CHAMPION_BY_ID.get(narrowest.pool[0].id)?.name ?? narrowest.pool[0].id;
    const p2 = CHAMPION_BY_ID.get(narrowest.pool[1].id)?.name ?? narrowest.pool[1].id;
    const combinedGames = narrowest.pool[0].games + narrowest.pool[1].games;
    const sharePct = Math.round((combinedGames / Math.max(1, n)) * 100);
    cards.push({
      priority: 'CRITICAL',
      category: 'FEARLESS PINCH',
      title: `Exhaust ${narrowest.handle}'s (${narrowest.role}) Top-2 Signature Pool`,
      evidence: `${p1} + ${p2} account for ${sharePct}% of games (${combinedGames}/${n}) with ${Math.round(((narrowest.pool[0].wr + narrowest.pool[1].wr) / 2) * 100)}% avg WR`,
      action: `Trade away ${p1} early in Game 1–2 or pinch ${p2} in Phase 1 Bans of Games 3–5 to force ${narrowest.handle} onto lower-win-rate Tier-3 fallbacks.`,
      focusPoint: { x: 500, y: 500 },
      targetChampions: [narrowest.pool[0].id, narrowest.pool[1].id],
    });
  }

  // 5. Early vs Late game trajectory
  if (team.avgGoldDiff15 >= 1500) {
    cards.push({
      priority: 'MED',
      category: 'GAME STATE TEMPO',
      title: 'Neutralize Early Snowball (GD@15 Spike)',
      evidence: `Opponent averages +${team.avgGoldDiff15}g at 15:00 (n=${n}), ${Math.round(team.firstTowerRate * 100)}% First Tower rate`,
      action: 'Prioritize waveclear mid (Orianna/Azir/Taliyah) and disengage support (Renata/Braum) to neutralize 10–16m tower dives and outscale at 25:00.',
      focusPoint: { x: 500, y: 500 },
    });
  } else {
    cards.push({
      priority: 'MED',
      category: 'GAME STATE TEMPO',
      title: 'Accelerate 0–15m Tempo Against Scaling Comp',
      evidence: `Opponent averages ${team.avgGoldDiff10 >= 0 ? '+' : ''}${team.avgGoldDiff10}g at 10:00 and ${team.avgGameDurationMin}m avg duration (n=${n})`,
      action: 'Draft aggressive bot-dive or mid-jungle skirmish pair (Vi + Ahri / Kalista + Renata) to break outer towers before 14:00 plates expire.',
      focusPoint: { x: 805, y: 760 },
    });
  }

  return cards;
}

/**
 * Filter scouting telemetry cleanly by side ('all' | 'blue' | 'red') and max clock seconds.
 */
export function buildScoutingReport(teamId, { side = 'all', maxClockSec = 1800, sourceMode = 'synthetic_demo' } = {}) {
  const team = getSyntheticTeam(teamId);
  const sideNorm = side === 'blue' || side === 'red' ? side : 'all';
  const rawClock = Number(maxClockSec);
  const clockCap = Number.isFinite(rawClock) ? Math.max(90, Math.min(2400, rawClock)) : 1800;

  const matchSide = (item) => sideNorm === 'all' || item.side === sideNorm;

  const junglePaths = (team.junglePaths ?? [])
    .filter(matchSide)
    .map((path) => ({
      ...path,
      points: path.points.filter((pt) => pt.tSec <= clockCap),
    }))
    .filter((p) => p.points.length > 0);

  const wards = (team.wards ?? []).filter((w) => matchSide(w) && w.tSec <= clockCap);
  const skirmishes = (team.skirmishes ?? []).filter((s) => matchSide(s) && s.tSec <= clockCap);
  const antiStrat = generateAntiStratBrief(team);

  return {
    sourceMode,
    side: sideNorm,
    maxClockSec: clockCap,
    team: {
      id: team.id,
      name: team.name,
      tag: team.tag,
      region: team.region,
      sampleSeries: team.sampleSeries,
      sampleGames: team.sampleGames,
      blueWinRate: team.blueWinRate,
      redWinRate: team.redWinRate,
      avgGameDurationMin: team.avgGameDurationMin,
      firstBloodRate: team.firstBloodRate,
      firstTowerRate: team.firstTowerRate,
      firstDragonRate: team.firstDragonRate,
      voidgrubControlRate: team.voidgrubControlRate,
      heraldRate: team.heraldRate,
      baronRate: team.baronRate,
      avgGoldDiff5: team.avgGoldDiff5,
      avgGoldDiff10: team.avgGoldDiff10,
      avgGoldDiff15: team.avgGoldDiff15,
      avgXpDiff15: team.avgXpDiff15,
      avgCsDiff15: team.avgCsDiff15,
      objectiveSetupLeadSec: team.objectiveSetupLeadSec,
      roster: team.roster,
      goldCurve: team.goldCurve,
    },
    mapOverlay: {
      junglePaths,
      wards,
      skirmishes,
    },
    antiStrat,
  };
}

/** Export complete Coach Macro Scouting Packet as Markdown. */
export function buildScoutingMarkdown(report) {
  const t = report.team;
  const lines = [
    `# RiftPulse C9 — Coach Macro Scouting Packet: ${t.name} (${t.tag})`,
    '',
    `- **Data Mode:** \`${report.sourceMode}\` · Sample: **${t.sampleSeries} series / ${t.sampleGames} games** (${t.region})`,
    `- **Side Win Rates:** Blue **${Math.round(t.blueWinRate * 100)}%** · Red **${Math.round(t.redWinRate * 100)}%** · Avg Duration **${t.avgGameDurationMin} min**`,
    `- **Early-Game Deltas:** GD@5 **${t.avgGoldDiff5 >= 0 ? '+' : ''}${t.avgGoldDiff5}g** · GD@10 **${t.avgGoldDiff10 >= 0 ? '+' : ''}${t.avgGoldDiff10}g** · GD@15 **${t.avgGoldDiff15 >= 0 ? '+' : ''}${t.avgGoldDiff15}g** · XP@15 **+${t.avgXpDiff15}**`,
    `- **Objective Control:** First Drake **${Math.round(t.firstDragonRate * 100)}%** (${t.objectiveSetupLeadSec.drake1}s ward lead) · Voidgrubs **${Math.round(t.voidgrubControlRate * 100)}%** (${t.objectiveSetupLeadSec.voidgrubs}s lead) · Baron **${Math.round(t.baronRate * 100)}%** (${t.objectiveSetupLeadSec.baron}s lead)`,
    '',
    '## Priority Anti-Strat Recommendations',
  ];

  for (const card of report.antiStrat) {
    lines.push(`### [${card.priority}] ${card.category} — ${card.title}`);
    lines.push(`- **Evidence:** ${card.evidence}`);
    lines.push(`- **Action:** ${card.action}`);
    lines.push('');
  }

  lines.push('## Roster Champion Pool & Fearless Exposure');
  lines.push('| Role | Player | Top Signature Champions (Games / WR) |');
  lines.push('| :--- | :--- | :--- |');
  for (const p of t.roster) {
    const poolStr = p.pool.map((c) => `${CHAMPION_BY_ID.get(c.id)?.name ?? c.id} (${c.games}g, ${Math.round(c.wr * 100)}%)`).join(', ');
    lines.push(`| ${p.role} | ${p.handle} | ${poolStr} |`);
  }

  return `${lines.join('\n')}\n`;
}
