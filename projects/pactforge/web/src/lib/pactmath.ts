// 1:1 TypeScript mirror of gno.land/p/pactforge/pactmath (pure integer math).

export const TOTAL_BPS = 10_000;
export const MAX_MILESTONES = 12;
export const MAX_ARBITERS = 7;
export const UGNOT_PER_GNOT = 1_000_000;
export const DEFAULT_TRUST_SCORE = 500;

export function validateMilestoneBPS(bps: number[]): string | null {
  if (bps.length === 0) return 'At least one milestone is required.';
  if (bps.length > MAX_MILESTONES) return `Maximum ${MAX_MILESTONES} milestones allowed.`;
  let sum = 0;
  for (const b of bps) {
    if (!Number.isInteger(b) || b <= 0 || b > TOTAL_BPS) {
      return 'Each milestone share must be between 1 and 10,000 bps.';
    }
    sum += b;
  }
  if (sum !== TOTAL_BPS) {
    return `Milestone basis points must sum to exactly 10,000 (currently ${sum}).`;
  }
  return null;
}

export function computeMilestonePayouts(totalUgnot: number, bps: number[]): { payouts: number[]; error: string | null } {
  if (!Number.isInteger(totalUgnot) || totalUgnot <= 0) {
    return { payouts: [], error: 'Deposit must be a positive integer ugnot amount.' };
  }
  const err = validateMilestoneBPS(bps);
  if (err) return { payouts: [], error: err };

  const q = Math.floor(totalUgnot / TOTAL_BPS);
  const r = totalUgnot % TOTAL_BPS;
  const payouts = bps.map((b) => q * b + Math.floor((r * b) / TOTAL_BPS));
  const allocated = payouts.reduce((acc, v) => acc + v, 0);
  payouts[payouts.length - 1] += totalUgnot - allocated;

  if (payouts.some((p) => p <= 0)) {
    return { payouts: [], error: 'Total deposit is too small for positive payouts on all milestones.' };
  }
  return { payouts, error: null };
}

export function quorumThreshold(arbiterCount: number): number {
  return Math.floor(arbiterCount / 2) + 1;
}

export function resolveArbiterQuorum(
  arbiterCount: number,
  yesVotes: number,
  noVotes: number
): { resolved: boolean; releaseToBuilder: boolean; quorum: number } {
  if (arbiterCount < 1 || arbiterCount > MAX_ARBITERS || arbiterCount % 2 === 0) {
    return { resolved: false, releaseToBuilder: false, quorum: 0 };
  }
  const quorum = quorumThreshold(arbiterCount);
  if (yesVotes >= quorum) return { resolved: true, releaseToBuilder: true, quorum };
  if (noVotes >= quorum) return { resolved: true, releaseToBuilder: false, quorum };
  return { resolved: false, releaseToBuilder: false, quorum };
}

export function computeTrustScore(
  completedMilestones: number,
  onTimeMilestones: number,
  disputesWon: number,
  disputesLost: number,
  completedVolumeUgnot: number
): number {
  const cm = Math.max(0, completedMilestones);
  const ot = Math.min(cm, Math.max(0, onTimeMilestones));
  const dw = Math.max(0, disputesWon);
  const dl = Math.max(0, disputesLost);
  const vol = Math.max(0, completedVolumeUgnot);

  if (cm === 0 && dw === 0 && dl === 0) return DEFAULT_TRUST_SCORE;

  let score = 450;
  score += Math.min(200, Math.floor(vol / 100_000));
  score += Math.min(100, cm * 20);
  if (cm > 0) score += Math.floor((ot * 150) / cm);
  score += Math.min(100, dw * 25);
  score -= dl * 120;

  return Math.max(0, Math.min(1000, score));
}

export type TrustTier = 'Apex' | 'Verified' | 'Trusted' | 'Emerging' | 'At Risk';

export function trustTier(score: number): TrustTier {
  if (score >= 850) return 'Apex';
  if (score >= 700) return 'Verified';
  if (score >= 550) return 'Trusted';
  if (score >= 400) return 'Emerging';
  return 'At Risk';
}

export function progressBar(done: number, total: number, width = 10): string {
  if (total <= 0) return '░'.repeat(width) + ' 0%';
  const clamped = Math.max(0, Math.min(total, done));
  const pct = Math.floor((clamped * 100) / total);
  const filled = Math.min(width, Math.floor((clamped * width) / total));
  return '█'.repeat(filled) + '░'.repeat(width - filled) + ` ${pct}%`;
}

export function formatGNOT(ugnot: number): string {
  const neg = ugnot < 0;
  const v = Math.abs(Math.trunc(ugnot));
  const whole = Math.floor(v / UGNOT_PER_GNOT);
  const frac = v % UGNOT_PER_GNOT;
  let fracStr = String(frac).padStart(6, '0');
  while (fracStr.length > 2 && fracStr.endsWith('0')) {
    fracStr = fracStr.slice(0, -1);
  }
  return `${neg ? '-' : ''}${whole.toLocaleString('en-US')}.${fracStr} GNOT`;
}

export function formatBPS(bps: number): string {
  const whole = Math.floor(bps / 100);
  const frac = String(bps % 100).padStart(2, '0');
  return `${whole}.${frac}%`;
}

export function shortAddr(addr: string): string {
  if (addr.length <= 14) return addr;
  return `${addr.slice(0, 8)}…${addr.slice(-4)}`;
}
