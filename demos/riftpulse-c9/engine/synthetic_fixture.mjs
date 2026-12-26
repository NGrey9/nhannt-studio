// 100% Synthetic Pro-Scrim League of Legends Scouting Fixture for RiftPulse C9.
// Strictly contains ZERO proprietary GRID tournament files (GRID Data License Firewall).
// Used automatically when STL_DATA_DIR / GRID_API_KEY are absent or in GitHub Pages static mode.

export const SYNTHETIC_TEAMS = Object.freeze([
  {
    id: 'meridian-apex',
    name: 'Meridian Apex',
    tag: 'MRX',
    region: 'LTA North (Synthetic Scrim)',
    sampleSeries: 6,
    sampleGames: 18,
    blueWinRate: 0.67,
    redWinRate: 0.56,
    avgGameDurationMin: 31.4,
    firstBloodRate: 0.61,
    firstTowerRate: 0.67,
    firstDragonRate: 0.72,
    voidgrubControlRate: 0.58,
    heraldRate: 0.61,
    baronRate: 0.64,
    avgGoldDiff5: 320,
    avgGoldDiff10: 940,
    avgGoldDiff15: 1860,
    avgXpDiff15: 1120,
    avgCsDiff15: 24,
    objectiveSetupLeadSec: {
      voidgrubs: 38,
      drake1: 44,
      herald: 31,
      baron: 52,
    },
    roster: [
      { role: 'TOP', handle: 'Kestrel', pool: [
        { id: 'KSante', games: 4, wr: 0.75 }, { id: 'Rumble', games: 3, wr: 0.67 }, { id: 'Renekton', games: 3, wr: 0.67 }, { id: 'Gnar', games: 3, wr: 0.67 }, { id: 'Jax', games: 3, wr: 0.67 }, { id: 'Aatrox', games: 2, wr: 0.50 },
      ] },
      { role: 'JGL', handle: 'Vortex', pool: [
        { id: 'Vi', games: 7, wr: 0.86 }, { id: 'Skarner', games: 5, wr: 0.60 }, { id: 'Maokai', games: 4, wr: 0.75 }, { id: 'XinZhao', games: 2, wr: 0.50 },
      ] },
      { role: 'MID', handle: 'Solstice', pool: [
        { id: 'Azir', games: 5, wr: 0.80 }, { id: 'Orianna', games: 4, wr: 0.75 }, { id: 'Aurora', games: 3, wr: 0.67 }, { id: 'Syndra', games: 3, wr: 0.67 }, { id: 'Corki', games: 3, wr: 0.33 },
      ] },
      { role: 'BOT', handle: 'Cinder', pool: [
        { id: 'Varus', games: 7, wr: 0.86 }, { id: 'Kalista', games: 5, wr: 0.80 }, { id: 'Kaisa', games: 4, wr: 0.50 }, { id: 'Ezreal', games: 2, wr: 0.50 },
      ] },
      { role: 'SUP', handle: 'Aegis', pool: [
        { id: 'Rell', games: 4, wr: 0.75 }, { id: 'Nautilus', games: 3, wr: 0.67 }, { id: 'Renata', games: 3, wr: 0.67 }, { id: 'Alistar', games: 3, wr: 0.67 }, { id: 'Leona', games: 3, wr: 0.67 }, { id: 'Karma', games: 2, wr: 0.50 },
      ] },
    ],
    junglePaths: [
      {
        id: 'bot-to-top-grubs',
        label: 'Bot→Top 6-Camp into Top Scuttle & 6:00 Grubs',
        share: 0.56,
        avgArrivalSec: 204,
        winRate: 0.70,
        side: 'blue',
        points: [
          { x: 520, y: 740, tSec: 90, label: 'Red Buff (1:30)' },
          { x: 465, y: 670, tSec: 112, label: 'Krugs/Raptors (1:52)' },
          { x: 310, y: 540, tSec: 150, label: 'Wolves (2:30)' },
          { x: 265, y: 450, tSec: 174, label: 'Blue + Gromp (2:54)' },
          { x: 345, y: 345, tSec: 204, label: 'Top Scuttle (3:24)' },
          { x: 380, y: 310, tSec: 360, label: 'Voidgrubs Setup (6:00)' },
        ],
      },
      {
        id: 'raptor-mid-bot-dive',
        label: 'Raptor Start → Level-3 Bot Lane Dive Sequence',
        share: 0.28,
        avgArrivalSec: 188,
        winRate: 0.60,
        side: 'red',
        points: [
          { x: 540, y: 350, tSec: 90, label: 'Raptors Start (1:30)' },
          { x: 645, y: 420, tSec: 118, label: 'Red Buff (1:58)' },
          { x: 745, y: 595, tSec: 156, label: 'Blue Side Transition (2:36)' },
          { x: 805, y: 760, tSec: 188, label: '3v2 Bot Dive (3:08)' },
          { x: 675, y: 690, tSec: 325, label: 'First Drake Setup (5:25)' },
        ],
      },
      {
        id: 'vertical-invade-mid',
        label: '3-Camp Vertical Mid/Top Split Invade',
        share: 0.16,
        avgArrivalSec: 172,
        winRate: 0.33,
        side: 'blue',
        points: [
          { x: 520, y: 740, tSec: 90, label: 'Red Buff (1:30)' },
          { x: 470, y: 550, tSec: 135, label: 'Mid Hover (2:15)' },
          { x: 560, y: 340, tSec: 172, label: 'Enemy Raptor Invade (2:52)' },
        ],
      },
    ],
    wards: [
      { x: 640, y: 660, tSec: 295, side: 'blue', type: 'control', density: 0.92, label: 'Drake Pixel Brush (4:55)' },
      { x: 710, y: 725, tSec: 310, side: 'red', type: 'stealth', density: 0.85, label: 'Tri-Brush Flank Ward' },
      { x: 385, y: 335, tSec: 335, side: 'blue', type: 'control', density: 0.88, label: 'Grubs River Control' },
      { x: 455, y: 420, tSec: 240, side: 'blue', type: 'stealth', density: 0.74, label: 'Mid Topside River' },
      { x: 545, y: 575, tSec: 255, side: 'red', type: 'stealth', density: 0.78, label: 'Mid Botside River' },
      { x: 345, y: 270, tSec: 1180, side: 'blue', type: 'control', density: 0.95, label: 'Baron Pit Back Wall' },
      { x: 430, y: 235, tSec: 1210, side: 'red', type: 'control', density: 0.82, label: 'Red Top Entrance' },
      { x: 745, y: 615, tSec: 890, side: 'blue', type: 'stealth', density: 0.69, label: 'Deep Blue Buff Tracking' },
    ],
    skirmishes: [
      { x: 675, y: 690, tSec: 330, side: 'blue', outcome: 'win', count: 5, label: '5:30 First Drake Contest (4-1)' },
      { x: 370, y: 315, tSec: 375, side: 'blue', outcome: 'win', count: 4, label: '6:15 Voidgrub Skirmish (3-1)' },
      { x: 820, y: 790, tSec: 205, side: 'red', outcome: 'win', count: 3, label: '3:25 Bot Dive Window (2-1)' },
      { x: 500, y: 500, tSec: 690, side: 'red', outcome: 'loss', count: 3, label: '11:30 Mid Wave Overextend (1-2)' },
      { x: 355, y: 295, tSec: 1480, side: 'blue', outcome: 'win', count: 4, label: '24:40 Baron Vision Trap (3-1)' },
    ],
    goldCurve: [
      { min: 0, gd: 0 }, { min: 5, gd: 320 }, { min: 10, gd: 940 }, { min: 15, gd: 1860 },
      { min: 20, gd: 2410 }, { min: 25, gd: 3150 }, { min: 30, gd: 3980 },
    ],
  },
  {
    id: 'northstar-five',
    name: 'Northstar Five',
    tag: 'NSF',
    region: 'LTA North (Synthetic Scrim)',
    sampleSeries: 5,
    sampleGames: 15,
    blueWinRate: 0.60,
    redWinRate: 0.47,
    avgGameDurationMin: 34.8,
    firstBloodRate: 0.40,
    firstTowerRate: 0.47,
    firstDragonRate: 0.53,
    voidgrubControlRate: 0.73,
    heraldRate: 0.67,
    baronRate: 0.53,
    avgGoldDiff5: -180,
    avgGoldDiff10: -210,
    avgGoldDiff15: 290,
    avgXpDiff15: 680,
    avgCsDiff15: 19,
    objectiveSetupLeadSec: {
      voidgrubs: 48,
      drake1: 24,
      herald: 42,
      baron: 37,
    },
    roster: [
      { role: 'TOP', handle: 'Boreal', pool: [
        { id: 'Ornn', games: 5, wr: 0.80 }, { id: 'Gnar', games: 4, wr: 0.50 }, { id: 'Sion', games: 3, wr: 0.67 }, { id: 'KSante', games: 3, wr: 0.33 },
      ] },
      { role: 'JGL', handle: 'Glacier', pool: [
        { id: 'Sejuani', games: 5, wr: 0.80 }, { id: 'Maokai', games: 4, wr: 0.50 }, { id: 'Poppy', games: 3, wr: 0.67 }, { id: 'XinZhao', games: 3, wr: 0.33 },
      ] },
      { role: 'MID', handle: 'Polaris', pool: [
        { id: 'Orianna', games: 5, wr: 0.60 }, { id: 'Yone', games: 4, wr: 0.75 }, { id: 'Azir', games: 3, wr: 0.67 }, { id: 'Corki', games: 3, wr: 0.33 },
      ] },
      { role: 'BOT', handle: 'Vesper', pool: [
        { id: 'Jinx', games: 5, wr: 0.80 }, { id: 'Zeri', games: 4, wr: 0.75 }, { id: 'Xayah', games: 3, wr: 0.33 }, { id: 'Aphelios', games: 3, wr: 0.33 },
      ] },
      { role: 'SUP', handle: 'Lumen', pool: [
        { id: 'Lulu', games: 5, wr: 0.80 }, { id: 'Braum', games: 4, wr: 0.50 }, { id: 'TahmKench', games: 3, wr: 0.67 }, { id: 'Rakan', games: 3, wr: 0.33 },
      ] },
    ],
    junglePaths: [
      {
        id: 'scaling-top-grubs',
        label: 'Safe Full-Clear Topside → Double Voidgrub Priority',
        share: 0.67,
        avgArrivalSec: 212,
        winRate: 0.70,
        side: 'blue',
        points: [
          { x: 520, y: 740, tSec: 90, label: 'Red Buff (1:30)' },
          { x: 315, y: 545, tSec: 152, label: 'Wolves (2:32)' },
          { x: 260, y: 435, tSec: 185, label: 'Blue + Gromp (3:05)' },
          { x: 350, y: 335, tSec: 212, label: 'Top Scuttle (3:32)' },
          { x: 380, y: 310, tSec: 365, label: '6:05 Voidgrubs Take' },
        ],
      },
      {
        id: 'bot-peel-countergank',
        label: 'Top→Bot Defensive Clear (Protect Scaling ADC)',
        share: 0.33,
        avgArrivalSec: 218,
        winRate: 0.40,
        side: 'red',
        points: [
          { x: 485, y: 265, tSec: 90, label: 'Blue Buff (1:30)' },
          { x: 645, y: 420, tSec: 155, label: 'Red Buff (2:35)' },
          { x: 750, y: 690, tSec: 218, label: 'Bot Countergank Hover (3:38)' },
        ],
      },
    ],
    wards: [
      { x: 380, y: 325, tSec: 312, side: 'blue', type: 'control', density: 0.96, label: 'Grubs Early Control (5:12)' },
      { x: 315, y: 245, tSec: 810, side: 'blue', type: 'control', density: 0.89, label: 'Herald Pit Anchor' },
      { x: 775, y: 780, tSec: 195, side: 'red', type: 'stealth', density: 0.84, label: 'Anti-Dive Bot Tri-Brush' },
      { x: 655, y: 685, tSec: 345, side: 'red', type: 'stealth', density: 0.54, label: 'Late Drake Sweep (Weak)' },
      { x: 365, y: 290, tSec: 1420, side: 'blue', type: 'control', density: 0.86, label: 'Baron Scaling Perimeter' },
    ],
    skirmishes: [
      { x: 380, y: 315, tSec: 370, side: 'blue', outcome: 'win', count: 6, label: '6:10 Grubs Front-to-Back (5-1)' },
      { x: 670, y: 695, tSec: 340, side: 'red', outcome: 'loss', count: 4, label: '5:40 Early Drake Concede/Loss (1-3)' },
      { x: 350, y: 290, tSec: 1710, side: 'blue', outcome: 'win', count: 4, label: '28:30 Hypercarry Teamfight (3-1)' },
    ],
    goldCurve: [
      { min: 0, gd: 0 }, { min: 5, gd: -180 }, { min: 10, gd: -210 }, { min: 15, gd: 290 },
      { min: 20, gd: 1120 }, { min: 25, gd: 2240 }, { min: 30, gd: 3650 },
    ],
  },
  {
    id: 'tempest-esports',
    name: 'Tempest Esports',
    tag: 'TMP',
    region: 'LEC Scrim Block (Synthetic)',
    sampleSeries: 5,
    sampleGames: 16,
    blueWinRate: 0.75,
    redWinRate: 0.50,
    avgGameDurationMin: 28.9,
    firstBloodRate: 0.75,
    firstTowerRate: 0.69,
    firstDragonRate: 0.63,
    voidgrubControlRate: 0.69,
    heraldRate: 0.75,
    baronRate: 0.69,
    avgGoldDiff5: 590,
    avgGoldDiff10: 1480,
    avgGoldDiff15: 2340,
    avgXpDiff15: 1380,
    avgCsDiff15: 28,
    objectiveSetupLeadSec: {
      voidgrubs: 42,
      drake1: 35,
      herald: 46,
      baron: 49,
    },
    roster: [
      { role: 'TOP', handle: 'Rivenor', pool: [
        { id: 'Ambessa', games: 5, wr: 0.80 }, { id: 'Jayce', games: 4, wr: 0.75 }, { id: 'Renekton', games: 4, wr: 0.75 }, { id: 'Aatrox', games: 3, wr: 0.33 },
      ] },
      { role: 'JGL', handle: 'Kite', pool: [
        { id: 'LeeSin', games: 5, wr: 0.80 }, { id: 'Nidalee', games: 4, wr: 0.75 }, { id: 'JarvanIV', games: 4, wr: 0.50 }, { id: 'MonkeyKing', games: 3, wr: 0.67 },
      ] },
      { role: 'MID', handle: 'Zephyr', pool: [
        { id: 'Ahri', games: 5, wr: 0.80 }, { id: 'Leblanc', games: 4, wr: 0.75 }, { id: 'Sylas', games: 4, wr: 0.50 }, { id: 'Taliyah', games: 3, wr: 0.67 },
      ] },
      { role: 'BOT', handle: 'Flare', pool: [
        { id: 'Kaisa', games: 5, wr: 0.80 }, { id: 'Lucian', games: 4, wr: 0.75 }, { id: 'Kalista', games: 4, wr: 0.50 }, { id: 'Varus', games: 3, wr: 0.67 },
      ] },
      { role: 'SUP', handle: 'Drift', pool: [
        { id: 'Rakan', games: 5, wr: 0.80 }, { id: 'Nautilus', games: 4, wr: 0.75 }, { id: 'Neeko', games: 4, wr: 0.50 }, { id: 'Leona', games: 3, wr: 0.67 },
      ] },
    ],
    junglePaths: [
      {
        id: 'lvl3-mid-gank',
        label: '3-Camp Red→Raptors→Gromp into Level-3 Mid Gank',
        share: 0.50,
        avgArrivalSec: 168,
        winRate: 0.75,
        side: 'blue',
        points: [
          { x: 520, y: 740, tSec: 90, label: 'Red Buff (1:30)' },
          { x: 465, y: 645, tSec: 112, label: 'Raptors (1:52)' },
          { x: 280, y: 450, tSec: 145, label: 'Gromp (2:25)' },
          { x: 495, y: 495, tSec: 168, label: 'Mid Level-3 Gank (2:48)' },
          { x: 380, y: 315, tSec: 360, label: 'Herald/Grubs Tempo' },
        ],
      },
      {
        id: 'top-dive-herald',
        label: 'Bot→Top Aggressive Level-3 Top Dive',
        share: 0.50,
        avgArrivalSec: 192,
        winRate: 0.62,
        side: 'red',
        points: [
          { x: 740, y: 585, tSec: 90, label: 'Blue Buff (1:30)' },
          { x: 645, y: 420, tSec: 145, label: 'Red Buff (2:25)' },
          { x: 245, y: 215, tSec: 192, label: 'Top 2v1 Dive (3:12)' },
        ],
      },
    ],
    wards: [
      { x: 460, y: 445, tSec: 155, side: 'blue', type: 'stealth', density: 0.91, label: 'Mid Flank Setup (2:35)' },
      { x: 295, y: 280, tSec: 185, side: 'red', type: 'control', density: 0.86, label: 'Top Dive Isolation Ward' },
      { x: 375, y: 315, tSec: 340, side: 'blue', type: 'control', density: 0.89, label: 'Grubs Control' },
      { x: 660, y: 680, tSec: 355, side: 'blue', type: 'stealth', density: 0.72, label: 'Drake River Sweep' },
    ],
    skirmishes: [
      { x: 500, y: 500, tSec: 175, side: 'blue', outcome: 'win', count: 6, label: '2:55 Mid 2v2 Skirmish (5-1)' },
      { x: 240, y: 215, tSec: 200, side: 'red', outcome: 'win', count: 5, label: '3:20 Top Dive Execution (4-1)' },
      { x: 675, y: 690, tSec: 920, side: 'red', outcome: 'loss', count: 3, label: '15:20 Midgame Overchase (1-2)' },
    ],
    goldCurve: [
      { min: 0, gd: 0 }, { min: 5, gd: 590 }, { min: 10, gd: 1480 }, { min: 15, gd: 2340 },
      { min: 20, gd: 2620 }, { min: 25, gd: 2180 }, { min: 30, gd: 1890 },
    ],
  },
]);

export const CLOUD9_BLUE_PROFILE = Object.freeze({
  id: 'cloud9-blue',
  name: 'Cloud9',
  tag: 'C9',
  roster: [
    { role: 'TOP', handle: 'Thanatos', comfort: ['KSante', 'Ambessa', 'Rumble', 'Gnar', 'Jax', 'Renekton', 'Ornn'] },
    { role: 'JGL', handle: 'Blaber', comfort: ['Vi', 'Viego', 'Skarner', 'XinZhao', 'LeeSin', 'MonkeyKing', 'Sejuani', 'JarvanIV', 'Maokai'] },
    { role: 'MID', handle: 'Loki', comfort: ['Azir', 'Orianna', 'Ahri', 'Yone', 'Aurora', 'Taliyah', 'Sylas', 'Corki'] },
    { role: 'BOT', handle: 'Zven', comfort: ['Varus', 'Kaisa', 'Ezreal', 'Ashe', 'Jinx', 'Xayah', 'Kalista', 'Jhin'] },
    { role: 'SUP', handle: 'Vulcan', comfort: ['Rell', 'Rakan', 'Nautilus', 'Alistar', 'Braum', 'Renata', 'Leona', 'Poppy'] },
  ],
});

/** Pre-built realistic Game 1 & Game 2 completed Fearless history so judges see active G3 Fearless lockouts immediately! */
export const DEFAULT_DEMO_SERIES_HISTORY = Object.freeze([
  {
    gameNumber: 1,
    winner: 'blue',
    durationMin: 30.8,
    blueBans: ['Azir', 'Kalista', 'Rell', 'Orianna', 'Braum'],
    redBans: ['KSante', 'Vi', 'Aurora', 'Xayah', 'Nautilus'],
    bluePicks: [
      { role: 'TOP', id: 'Rumble' },
      { role: 'JGL', id: 'Skarner' },
      { role: 'MID', id: 'Taliyah' },
      { role: 'BOT', id: 'Varus' },
      { role: 'SUP', id: 'Renata' },
    ],
    redPicks: [
      { role: 'TOP', id: 'Renekton' },
      { role: 'JGL', id: 'Maokai' },
      { role: 'MID', id: 'Ahri' },
      { role: 'BOT', id: 'Kaisa' },
      { role: 'SUP', id: 'Rakan' },
    ],
  },
  {
    gameNumber: 2,
    winner: 'red',
    durationMin: 33.4,
    blueBans: ['Gnar', 'Yone', 'Alistar', 'Ziggs', 'Poppy'],
    redBans: ['Ambessa', 'Viego', 'Orianna', 'Ezreal', 'Leona'],
    bluePicks: [
      { role: 'TOP', id: 'KSante' },
      { role: 'JGL', id: 'Vi' },
      { role: 'MID', id: 'Aurora' },
      { role: 'BOT', id: 'Ashe' },
      { role: 'SUP', id: 'Braum' },
    ],
    redPicks: [
      { role: 'TOP', id: 'Ornn' },
      { role: 'JGL', id: 'Sejuani' },
      { role: 'MID', id: 'Azir' },
      { role: 'BOT', id: 'Jinx' },
      { role: 'SUP', id: 'Lulu' },
    ],
  },
]);

export function getSyntheticTeam(teamId) {
  return SYNTHETIC_TEAMS.find((t) => t.id === teamId) ?? SYNTHETIC_TEAMS[0];
}
