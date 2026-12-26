// Curated 60-champion pro competitive League of Legends catalog (Patch 16.24.1 Data Dragon IDs).
// Used for deterministic Bo5 Fearless Draft evaluation, role-pool depletion tracking,
// synergy/counter-pick scoring, and graceful offline portrait fallback.

export const DEFAULT_DDRAGON_PATCH = '16.24.1';

export const ROLES = Object.freeze(['TOP', 'JGL', 'MID', 'BOT', 'SUP']);

/**
 * Each champion entry carries:
 *   id: exact Riot Data Dragon champion key (for CDN portrait URLs)
 *   name: display name
 *   roles: ordered list of pro-viable roles ([primary, ...flex])
 *   tier: 'S' | 'A' | 'B'
 *   dmg: 'AD' | 'AP' | 'MIX'
 *   tags: archetype flags for comp evaluation
 *   profile: { engage, frontline, pick, scaling, objectives, waveclear } (0..100)
 *   counters: champion IDs this pick performs strongly into
 *   synergies: champion IDs that amplify this pick's teamfight/skirmish value
 */
export const CHAMPIONS = Object.freeze([
  // === TOP LANE (12) ===
  { id: 'KSante', name: "K'Sante", roles: ['TOP'], tier: 'S', dmg: 'AD', tags: ['tank', 'frontline', 'peel'], profile: { engage: 76, frontline: 96, pick: 72, scaling: 82, objectives: 74, waveclear: 65 }, counters: ['Aatrox', 'Renekton', 'Jax', 'Ambessa'], synergies: ['Orianna', 'Azir', 'Varus', 'Jinx'] },
  { id: 'Rumble', name: 'Rumble', roles: ['TOP', 'MID'], tier: 'S', dmg: 'AP', tags: ['ap_carry', 'teamfight', 'objective'], profile: { engage: 70, frontline: 52, pick: 60, scaling: 78, objectives: 95, waveclear: 88 }, counters: ['KSante', 'Ornn', 'Sion', 'Renekton'], synergies: ['JarvanIV', 'Maokai', 'Sejuani', 'Rell'] },
  { id: 'Renekton', name: 'Renekton', roles: ['TOP'], tier: 'S', dmg: 'AD', tags: ['bruiser', 'dive', 'early'], profile: { engage: 78, frontline: 78, pick: 82, scaling: 55, objectives: 80, waveclear: 76 }, counters: ['Jax', 'Gnar', 'Ambessa', 'Camille'], synergies: ['Nidalee', 'Taliyah', 'Ahri', 'Sejuani'] },
  { id: 'Gnar', name: 'Gnar', roles: ['TOP'], tier: 'S', dmg: 'AD', tags: ['frontline', 'teamfight', 'engage'], profile: { engage: 86, frontline: 80, pick: 66, scaling: 78, objectives: 84, waveclear: 72 }, counters: ['Sion', 'Ornn', 'KSante', 'Aatrox'], synergies: ['Orianna', 'Taliyah', 'Kaisa', 'Rakan'] },
  { id: 'Ambessa', name: 'Ambessa', roles: ['TOP', 'JGL'], tier: 'S', dmg: 'AD', tags: ['bruiser', 'dive', 'skirmish'], profile: { engage: 82, frontline: 72, pick: 84, scaling: 80, objectives: 78, waveclear: 70 }, counters: ['Gnar', 'Jayce', 'Rumble'], synergies: ['Orianna', 'Ahri', 'Rakan', 'Nautilus'] },
  { id: 'Jayce', name: 'Jayce', roles: ['TOP', 'MID'], tier: 'A', dmg: 'AD', tags: ['poke', 'flex', 'early'], profile: { engage: 35, frontline: 32, pick: 70, scaling: 68, objectives: 80, waveclear: 86 }, counters: ['Rumble', 'Gnar', 'Sion'], synergies: ['Maokai', 'Sejuani', 'Varus', 'Nidalee'] },
  { id: 'Jax', name: 'Jax', roles: ['TOP'], tier: 'A', dmg: 'MIX', tags: ['bruiser', 'sidelane', 'scaling'], profile: { engage: 72, frontline: 74, pick: 78, scaling: 90, objectives: 76, waveclear: 66 }, counters: ['Camille', 'Gnar', 'Jayce'], synergies: ['Orianna', 'Sejuani', 'Yone', 'Lulu'] },
  { id: 'Ornn', name: 'Ornn', roles: ['TOP'], tier: 'A', dmg: 'MIX', tags: ['tank', 'frontline', 'engage', 'scaling'], profile: { engage: 92, frontline: 96, pick: 65, scaling: 92, objectives: 82, waveclear: 68 }, counters: ['Renekton', 'Jayce', 'Ambessa'], synergies: ['Jinx', 'Azir', 'Orianna', 'Aphelios'] },
  { id: 'Aatrox', name: 'Aatrox', roles: ['TOP'], tier: 'A', dmg: 'AD', tags: ['bruiser', 'teamfight', 'drain'], profile: { engage: 70, frontline: 78, pick: 68, scaling: 74, objectives: 82, waveclear: 72 }, counters: ['Sion', 'Ornn', 'Rumble'], synergies: ['Sejuani', 'Maokai', 'Orianna', 'Rell'] },
  { id: 'Sion', name: 'Sion', roles: ['TOP'], tier: 'A', dmg: 'AD', tags: ['tank', 'frontline', 'engage'], profile: { engage: 84, frontline: 98, pick: 62, scaling: 80, objectives: 76, waveclear: 80 }, counters: ['Jayce', 'Rumble'], synergies: ['Azir', 'Jinx', 'Corki', 'Kaisa'] },
  { id: 'Gragas', name: 'Gragas', roles: ['TOP', 'JGL', 'SUP'], tier: 'A', dmg: 'AP', tags: ['flex', 'disengage', 'frontline'], profile: { engage: 78, frontline: 78, pick: 76, scaling: 70, objectives: 82, waveclear: 74 }, counters: ['Jax', 'Renekton', 'Camille', 'Ambessa'], synergies: ['Yone', 'Orianna', 'Varus', 'Ezreal'] },
  { id: 'Camille', name: 'Camille', roles: ['TOP'], tier: 'B', dmg: 'AD', tags: ['dive', 'pick', 'sidelane'], profile: { engage: 84, frontline: 58, pick: 94, scaling: 88, objectives: 68, waveclear: 62 }, counters: ['Gnar', 'Jayce', 'Sion'], synergies: ['Galio', 'Orianna', 'Ahri', 'Sejuani'] },

  // === JUNGLE (12) ===
  { id: 'Vi', name: 'Vi', roles: ['JGL'], tier: 'S', dmg: 'AD', tags: ['engage', 'pick', 'dive'], profile: { engage: 92, frontline: 74, pick: 95, scaling: 66, objectives: 82, waveclear: 64 }, counters: ['Zeri', 'Jinx', 'Kalista', 'Ahri'], synergies: ['Ahri', 'Orianna', 'Taliyah', 'Kaisa', 'Rakan'] },
  { id: 'Sejuani', name: 'Sejuani', roles: ['JGL'], tier: 'S', dmg: 'AP', tags: ['tank', 'frontline', 'engage'], profile: { engage: 90, frontline: 94, pick: 82, scaling: 72, objectives: 84, waveclear: 66 }, counters: ['Nidalee', 'Viego', 'LeeSin'], synergies: ['Renekton', 'Jax', 'Yone', 'Sylas', 'Aatrox'] },
  { id: 'Maokai', name: 'Maokai', roles: ['JGL', 'SUP'], tier: 'S', dmg: 'AP', tags: ['tank', 'vision', 'engage', 'flex'], profile: { engage: 88, frontline: 90, pick: 78, scaling: 76, objectives: 94, waveclear: 68 }, counters: ['LeeSin', 'Viego', 'XinZhao'], synergies: ['Jayce', 'Varus', 'Rumble', 'Corki'] },
  { id: 'Skarner', name: 'Skarner', roles: ['JGL', 'TOP'], tier: 'S', dmg: 'AD', tags: ['tank', 'frontline', 'pick', 'flex'], profile: { engage: 90, frontline: 95, pick: 90, scaling: 76, objectives: 86, waveclear: 68 }, counters: ['XinZhao', 'Vi', 'Viego'], synergies: ['Azir', 'Orianna', 'Varus', 'Rumble'] },
  { id: 'Viego', name: 'Viego', roles: ['JGL'], tier: 'S', dmg: 'AD', tags: ['skirmish', 'reset', 'carry'], profile: { engage: 62, frontline: 56, pick: 82, scaling: 84, objectives: 88, waveclear: 74 }, counters: ['Maokai', 'Sejuani', 'Nidalee'], synergies: ['Galio', 'Nautilus', 'Rell', 'Ahri'] },
  { id: 'XinZhao', name: 'Xin Zhao', roles: ['JGL'], tier: 'A', dmg: 'AD', tags: ['bruiser', 'early', 'skirmish'], profile: { engage: 82, frontline: 74, pick: 78, scaling: 58, objectives: 88, waveclear: 66 }, counters: ['Nidalee', 'Zyra', 'Viego'], synergies: ['Orianna', 'Ahri', 'Taliyah', 'Rell'] },
  { id: 'Poppy', name: 'Poppy', roles: ['JGL', 'SUP', 'TOP'], tier: 'A', dmg: 'AD', tags: ['flex', 'anti_dash', 'disengage', 'tank'], profile: { engage: 72, frontline: 88, pick: 80, scaling: 68, objectives: 84, waveclear: 62 }, counters: ['Vi', 'LeeSin', 'Ambessa', 'Rakan', 'Tristana', 'Kaisa'], synergies: ['Taliyah', 'Orianna', 'Varus', 'Jinx'] },
  { id: 'LeeSin', name: 'Lee Sin', roles: ['JGL'], tier: 'A', dmg: 'AD', tags: ['early', 'pick', 'skirmish'], profile: { engage: 80, frontline: 58, pick: 90, scaling: 54, objectives: 86, waveclear: 66 }, counters: ['Nidalee', 'Zyra', 'Viego'], synergies: ['Leblanc', 'Ahri', 'Orianna', 'Rakan'] },
  { id: 'JarvanIV', name: 'Jarvan IV', roles: ['JGL'], tier: 'A', dmg: 'AD', tags: ['engage', 'dive', 'early'], profile: { engage: 94, frontline: 74, pick: 84, scaling: 62, objectives: 82, waveclear: 64 }, counters: ['Jinx', 'Varus', 'Orianna', 'Syndra'], synergies: ['Rumble', 'Orianna', 'Kaisa', 'Galio'] },
  { id: 'Nidalee', name: 'Nidalee', roles: ['JGL'], tier: 'A', dmg: 'AP', tags: ['ap_carry', 'tempo', 'poke'], profile: { engage: 34, frontline: 28, pick: 78, scaling: 64, objectives: 88, waveclear: 82 }, counters: ['Maokai', 'Skarner', 'Poppy'], synergies: ['Renekton', 'Jayce', 'Taliyah', 'Nautilus'] },
  { id: 'Zyra', name: 'Zyra', roles: ['JGL'], tier: 'B', dmg: 'AP', tags: ['ap_carry', 'zone', 'objective'], profile: { engage: 58, frontline: 24, pick: 66, scaling: 74, objectives: 96, waveclear: 88 }, counters: ['Maokai', 'Sejuani', 'Skarner'], synergies: ['Varus', 'Ashe', 'KSante', 'Ornn'] },
  { id: 'MonkeyKing', name: 'Wukong', roles: ['JGL'], tier: 'A', dmg: 'AD', tags: ['bruiser', 'engage', 'teamfight'], profile: { engage: 88, frontline: 72, pick: 76, scaling: 74, objectives: 84, waveclear: 66 }, counters: ['Viego', 'LeeSin', 'XinZhao'], synergies: ['Orianna', 'Ahri', 'Yone', 'Rell'] },

  // === MID LANE (12) ===
  { id: 'Azir', name: 'Azir', roles: ['MID'], tier: 'S', dmg: 'AP', tags: ['ap_carry', 'scaling', 'dps', 'engage'], profile: { engage: 76, frontline: 32, pick: 74, scaling: 96, objectives: 90, waveclear: 94 }, counters: ['Orianna', 'Taliyah', 'Galio', 'Sylas'], synergies: ['Skarner', 'Ornn', 'KSante', 'Rell'] },
  { id: 'Orianna', name: 'Orianna', roles: ['MID'], tier: 'S', dmg: 'AP', tags: ['ap_carry', 'control', 'teamfight'], profile: { engage: 72, frontline: 30, pick: 66, scaling: 88, objectives: 86, waveclear: 94 }, counters: ['Ahri', 'Taliyah', 'Yone', 'Aurora'], synergies: ['JarvanIV', 'Vi', 'MonkeyKing', 'Ambessa', 'Rakan'] },
  { id: 'Taliyah', name: 'Taliyah', roles: ['MID', 'JGL'], tier: 'S', dmg: 'AP', tags: ['ap_carry', 'anti_dash', 'roam', 'flex'], profile: { engage: 72, frontline: 28, pick: 84, scaling: 80, objectives: 86, waveclear: 92 }, counters: ['Ahri', 'Sylas', 'Vi', 'Leblanc', 'Yone'], synergies: ['Renekton', 'Poppy', 'Nautilus', 'JarvanIV'] },
  { id: 'Aurora', name: 'Aurora', roles: ['MID', 'TOP'], tier: 'S', dmg: 'AP', tags: ['ap_carry', 'flex', 'teamfight'], profile: { engage: 78, frontline: 36, pick: 82, scaling: 84, objectives: 84, waveclear: 86 }, counters: ['Orianna', 'Syndra', 'Azir'], synergies: ['Rumble', 'JarvanIV', 'Rell', 'Kaisa'] },
  { id: 'Ahri', name: 'Ahri', roles: ['MID'], tier: 'S', dmg: 'AP', tags: ['ap_carry', 'pick', 'mobility'], profile: { engage: 70, frontline: 30, pick: 92, scaling: 76, objectives: 78, waveclear: 88 }, counters: ['Syndra', 'Corki', 'Aurora'], synergies: ['Vi', 'MonkeyKing', 'LeeSin', 'Kaisa'] },
  { id: 'Yone', name: 'Yone', roles: ['MID', 'TOP'], tier: 'S', dmg: 'MIX', tags: ['dive', 'scaling', 'flex'], profile: { engage: 84, frontline: 48, pick: 82, scaling: 92, objectives: 80, waveclear: 84 }, counters: ['Azir', 'Syndra', 'Corki'], synergies: ['Sejuani', 'Maokai', 'Rell', 'Lulu'] },
  { id: 'Sylas', name: 'Sylas', roles: ['MID', 'TOP'], tier: 'A', dmg: 'AP', tags: ['skirmish', 'dive', 'counter'], profile: { engage: 80, frontline: 58, pick: 84, scaling: 82, objectives: 78, waveclear: 76 }, counters: ['Maokai', 'Ornn', 'Gnar', 'Alistar', 'Rumble'], synergies: ['Sejuani', 'Vi', 'Nautilus', 'Kaisa'] },
  { id: 'Corki', name: 'Corki', roles: ['MID', 'BOT'], tier: 'A', dmg: 'AD', tags: ['ad_mid', 'flex', 'poke', 'early'], profile: { engage: 34, frontline: 28, pick: 62, scaling: 78, objectives: 86, waveclear: 90 }, counters: ['Azir', 'Orianna', 'Taliyah'], synergies: ['Maokai', 'Sejuani', 'Rumble', 'Nidalee'] },
  { id: 'Syndra', name: 'Syndra', roles: ['MID'], tier: 'A', dmg: 'AP', tags: ['ap_carry', 'burst', 'pick'], profile: { engage: 62, frontline: 22, pick: 90, scaling: 84, objectives: 80, waveclear: 90 }, counters: ['Taliyah', 'Azir', 'Orianna'], synergies: ['Skarner', 'Maokai', 'Varus', 'Rell'] },
  { id: 'Galio', name: 'Galio', roles: ['MID', 'SUP'], tier: 'A', dmg: 'AP', tags: ['anti_ap', 'frontline', 'global', 'flex'], profile: { engage: 86, frontline: 86, pick: 78, scaling: 72, objectives: 80, waveclear: 82 }, counters: ['Aurora', 'Sylas', 'Ahri', 'Leblanc', 'Rumble'], synergies: ['Camille', 'JarvanIV', 'Vi', 'Viego'] },
  { id: 'Leblanc', name: 'LeBlanc', roles: ['MID'], tier: 'A', dmg: 'AP', tags: ['assassin', 'pick', 'early'], profile: { engage: 60, frontline: 22, pick: 94, scaling: 66, objectives: 72, waveclear: 74 }, counters: ['Syndra', 'Orianna', 'Corki'], synergies: ['LeeSin', 'Vi', 'XinZhao'] },
  { id: 'Tristana', name: 'Tristana', roles: ['MID', 'BOT'], tier: 'B', dmg: 'AD', tags: ['ad_mid', 'turret', 'flex', 'scaling'], profile: { engage: 44, frontline: 26, pick: 68, scaling: 88, objectives: 90, waveclear: 88 }, counters: ['Azir', 'Sylas', 'Galio'], synergies: ['Sejuani', 'Maokai', 'Rumble', 'Lulu'] },

  // === BOT LANE / ADC (12) ===
  { id: 'Varus', name: 'Varus', roles: ['BOT'], tier: 'S', dmg: 'MIX', tags: ['lane_bully', 'pick', 'poke'], profile: { engage: 70, frontline: 20, pick: 84, scaling: 76, objectives: 88, waveclear: 88 }, counters: ['Kaisa', 'Kalista', 'Ezreal', 'Jinx'], synergies: ['Renata', 'Braum', 'Nautilus', 'Maokai', 'Rumble'] },
  { id: 'Kaisa', name: "Kai'Sa", roles: ['BOT'], tier: 'S', dmg: 'MIX', tags: ['dive', 'scaling', 'carry'], profile: { engage: 54, frontline: 24, pick: 84, scaling: 90, objectives: 84, waveclear: 76 }, counters: ['Ezreal', 'Jhin', 'Ziggs'], synergies: ['Nautilus', 'Rell', 'Rakan', 'Vi', 'Alistar'] },
  { id: 'Kalista', name: 'Kalista', roles: ['BOT'], tier: 'S', dmg: 'AD', tags: ['lane_bully', 'objective', 'early'], profile: { engage: 72, frontline: 22, pick: 78, scaling: 60, objectives: 98, waveclear: 74 }, counters: ['Ezreal', 'Kaisa', 'Zeri'], synergies: ['Renata', 'Neeko', 'Rell', 'Alistar', 'Nautilus'] },
  { id: 'Ashe', name: 'Ashe', roles: ['BOT'], tier: 'S', dmg: 'AD', tags: ['utility', 'engage', 'lane_bully'], profile: { engage: 86, frontline: 18, pick: 90, scaling: 76, objectives: 84, waveclear: 78 }, counters: ['Kalista', 'Kaisa', 'Lucian'], synergies: ['Braum', 'TahmKench', 'Zyra', 'Rumble'] },
  { id: 'Ezreal', name: 'Ezreal', roles: ['BOT'], tier: 'S', dmg: 'AD', tags: ['poke', 'safe', 'midgame'], profile: { engage: 24, frontline: 20, pick: 64, scaling: 80, objectives: 82, waveclear: 76 }, counters: ['Ashe', 'Jhin', 'Xayah'], synergies: ['Karma', 'Braum', 'Leona', 'Rumble'] },
  { id: 'Jinx', name: 'Jinx', roles: ['BOT'], tier: 'A', dmg: 'AD', tags: ['hypercarry', 'scaling', 'reset'], profile: { engage: 30, frontline: 16, pick: 52, scaling: 98, objectives: 90, waveclear: 92 }, counters: ['Xayah', 'Ezreal', 'Ziggs'], synergies: ['TahmKench', 'Lulu', 'Braum', 'Ornn', 'KSante'] },
  { id: 'Xayah', name: 'Xayah', roles: ['BOT'], tier: 'A', dmg: 'AD', tags: ['anti_dive', 'scaling', 'dps'], profile: { engage: 34, frontline: 22, pick: 62, scaling: 88, objectives: 86, waveclear: 86 }, counters: ['Kaisa', 'Vi', 'JarvanIV', 'Ambessa', 'Nautilus'], synergies: ['Rakan', 'Alistar', 'Maokai', 'Orianna'] },
  { id: 'Jhin', name: 'Jhin', roles: ['BOT'], tier: 'A', dmg: 'AD', tags: ['pick', 'utility', 'range'], profile: { engage: 64, frontline: 16, pick: 88, scaling: 72, objectives: 78, waveclear: 76 }, counters: ['Varus', 'Ashe', 'Kalista'], synergies: ['Nautilus', 'Leona', 'Karma', 'Zyra'] },
  { id: 'Zeri', name: 'Zeri', roles: ['BOT'], tier: 'A', dmg: 'AD', tags: ['hypercarry', 'scaling', 'mobility'], profile: { engage: 40, frontline: 20, pick: 60, scaling: 96, objectives: 84, waveclear: 86 }, counters: ['Jhin', 'Ashe', 'Ezreal'], synergies: ['Lulu', 'Rakan', 'Yone', 'Sejuani'] },
  { id: 'Lucian', name: 'Lucian', roles: ['BOT', 'MID'], tier: 'A', dmg: 'AD', tags: ['early', 'burst', 'skirmish'], profile: { engage: 34, frontline: 20, pick: 74, scaling: 68, objectives: 78, waveclear: 78 }, counters: ['Zeri', 'Jinx', 'Ezreal'], synergies: ['Nami', 'Braum', 'Lulu', 'Sejuani'] },
  { id: 'Ziggs', name: 'Ziggs', roles: ['BOT', 'MID'], tier: 'A', dmg: 'AP', tags: ['ap_bot', 'siege', 'waveclear', 'flex'], profile: { engage: 24, frontline: 16, pick: 48, scaling: 80, objectives: 94, waveclear: 98 }, counters: ['Kalista', 'Varus', 'Ashe'], synergies: ['Yone', 'Tristana', 'Corki', 'Jayce', 'Leona'] },
  { id: 'Aphelios', name: 'Aphelios', roles: ['BOT'], tier: 'B', dmg: 'AD', tags: ['hypercarry', 'scaling', 'teamfight'], profile: { engage: 36, frontline: 16, pick: 52, scaling: 96, objectives: 86, waveclear: 84 }, counters: ['Kaisa', 'Xayah'], synergies: ['Lulu', 'Nautilus', 'Braum', 'Ornn'] },

  // === SUPPORT (12) ===
  { id: 'Rell', name: 'Rell', roles: ['SUP'], tier: 'S', dmg: 'AP', tags: ['engage', 'frontline', 'teamfight'], profile: { engage: 96, frontline: 90, pick: 84, scaling: 72, objectives: 82, waveclear: 48 }, counters: ['Braum', 'TahmKench', 'Nautilus', 'Leona'], synergies: ['Kaisa', 'Rumble', 'Orianna', 'Kalista', 'Aurora'] },
  { id: 'Rakan', name: 'Rakan', roles: ['SUP'], tier: 'S', dmg: 'AP', tags: ['engage', 'mobility', 'playmaker'], profile: { engage: 94, frontline: 62, pick: 88, scaling: 78, objectives: 76, waveclear: 44 }, counters: ['Nautilus', 'Karma', 'Lulu'], synergies: ['Xayah', 'Kaisa', 'Orianna', 'Vi', 'Zeri'] },
  { id: 'Nautilus', name: 'Nautilus', roles: ['SUP'], tier: 'S', dmg: 'AP', tags: ['engage', 'pick', 'frontline'], profile: { engage: 92, frontline: 86, pick: 94, scaling: 62, objectives: 78, waveclear: 52 }, counters: ['Karma', 'Lulu', 'Jinx', 'Ashe'], synergies: ['Kaisa', 'Varus', 'Jhin', 'Kalista', 'Viego'] },
  { id: 'Alistar', name: 'Alistar', roles: ['SUP'], tier: 'S', dmg: 'AP', tags: ['engage', 'frontline', 'disengage'], profile: { engage: 90, frontline: 94, pick: 82, scaling: 72, objectives: 76, waveclear: 42 }, counters: ['Leona', 'Nautilus', 'Rell', 'Rakan'], synergies: ['Kaisa', 'Kalista', 'Xayah', 'Orianna'] },
  { id: 'Braum', name: 'Braum', roles: ['SUP'], tier: 'S', dmg: 'AP', tags: ['peel', 'frontline', 'disengage'], profile: { engage: 64, frontline: 90, pick: 70, scaling: 78, objectives: 80, waveclear: 42 }, counters: ['Nautilus', 'Ornn', 'Ashe', 'Ezreal', 'Lucian', 'Rumble'], synergies: ['Ashe', 'Lucian', 'Varus', 'Jinx', 'Ezreal'] },
  { id: 'Renata', name: 'Renata Glasc', roles: ['SUP'], tier: 'S', dmg: 'AP', tags: ['disengage', 'anti_dive', 'teamfight'], profile: { engage: 62, frontline: 42, pick: 72, scaling: 86, objectives: 84, waveclear: 48 }, counters: ['Vi', 'JarvanIV', 'MonkeyKing', 'Viego', 'Alistar', 'Rell'], synergies: ['Kalista', 'Varus', 'Ashe', 'Jinx'] },
  { id: 'Leona', name: 'Leona', roles: ['SUP'], tier: 'A', dmg: 'AP', tags: ['engage', 'frontline', 'pick'], profile: { engage: 94, frontline: 90, pick: 90, scaling: 66, objectives: 76, waveclear: 44 }, counters: ['Karma', 'Lulu', 'Jinx', 'Varus'], synergies: ['Ziggs', 'Jhin', 'Ezreal', 'Kaisa'] },
  { id: 'Lulu', name: 'Lulu', roles: ['SUP'], tier: 'A', dmg: 'AP', tags: ['enchanter', 'peel', 'scaling'], profile: { engage: 34, frontline: 30, pick: 62, scaling: 90, objectives: 72, waveclear: 56 }, counters: ['Vi', 'Ambessa', 'Leblanc', 'Camille'], synergies: ['Jinx', 'Zeri', 'Aphelios', 'Yone', 'Jax'] },
  { id: 'Karma', name: 'Karma', roles: ['SUP', 'MID'], tier: 'A', dmg: 'AP', tags: ['poke', 'lane_bully', 'flex', 'utility'], profile: { engage: 46, frontline: 32, pick: 58, scaling: 70, objectives: 78, waveclear: 76 }, counters: ['Braum', 'TahmKench', 'Alistar'], synergies: ['Ezreal', 'Varus', 'Jhin', 'Ashe'] },
  { id: 'TahmKench', name: 'Tahm Kench', roles: ['SUP'], tier: 'A', dmg: 'AP', tags: ['peel', 'frontline', 'save'], profile: { engage: 62, frontline: 92, pick: 64, scaling: 80, objectives: 74, waveclear: 44 }, counters: ['Vi', 'Nautilus', 'Syndra', 'Skarner'], synergies: ['Jinx', 'Ashe', 'Varus', 'Aphelios'] },
  { id: 'Neeko', name: 'Neeko', roles: ['SUP', 'MID'], tier: 'A', dmg: 'AP', tags: ['engage', 'flex', 'lane_bully'], profile: { engage: 88, frontline: 44, pick: 84, scaling: 70, objectives: 82, waveclear: 76 }, counters: ['Renata', 'Lulu', 'Karma'], synergies: ['Kalista', 'Varus', 'Rumble', 'Jhin'] },
  { id: 'Nami', name: 'Nami', roles: ['SUP'], tier: 'B', dmg: 'AP', tags: ['enchanter', 'peel', 'lane_bully'], profile: { engage: 64, frontline: 28, pick: 72, scaling: 78, objectives: 72, waveclear: 48 }, counters: ['Braum', 'TahmKench'], synergies: ['Lucian', 'Ezreal', 'Jhin', 'Varus'] },
]);

export const CHAMPION_BY_ID = new Map(CHAMPIONS.map((c) => [c.id, c]));

/** Build official Riot Data Dragon square portrait URL (zero API key required). */
export function championIconUrl(champId, patch = DEFAULT_DDRAGON_PATCH) {
  return `https://ddragon.leagueoflegends.com/cdn/${patch}/img/champion/${encodeURIComponent(champId)}.png`;
}

/** Deterministic monogram & role accent color for instant offline / fallback badge rendering. */
export function championFallbackColor(champ) {
  if (!champ) return '#00AEEF';
  if (champ.dmg === 'AP') return '#38BDF8';
  if (champ.dmg === 'MIX') return '#E5B94C';
  return '#F43F5E';
}
