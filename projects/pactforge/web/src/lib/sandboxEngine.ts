// Exact 1:1 TypeScript mirror of gno.land/r/pactforge/escrow (types, state machine,
// security guards, chain.Emit events, and gnoweb Markdown Render(path)).

import {
  computeMilestonePayouts,
  computeTrustScore,
  formatBPS,
  formatGNOT,
  progressBar,
  quorumThreshold,
  resolveArbiterQuorum,
  shortAddr,
  trustTier,
  type TrustTier,
} from './pactmath';

export type MilestoneStatus = 'Pending' | 'Submitted' | 'Released' | 'Disputed' | 'Refunded';
export type PactStatus = 'Active' | 'Completed';
export type DisputeOutcome = 'Awaiting Quorum' | 'Released to Builder' | 'Refunded to Client';

export interface ArbiterVote {
  arbiter: string;
  releaseToBuilder: boolean;
  rationale: string;
  height: number;
}

export interface Dispute {
  openedBy: string;
  reason: string;
  openedHeight: number;
  resolvedHeight: number;
  resolved: boolean;
  outcome: DisputeOutcome;
  yesVotes: number;
  noVotes: number;
  votes: ArbiterVote[];
}

export interface Milestone {
  index: number;
  title: string;
  bps: number;
  amount: number;
  status: MilestoneStatus;
  proofHash: string;
  proofURI: string;
  submittedHeight: number;
  settledHeight: number;
  dispute: Dispute | null;
}

export interface Pact {
  id: number;
  client: string;
  builder: string;
  title: string;
  specHash: string;
  totalAmount: number;
  releasedAmount: number;
  refundedAmount: number;
  createdHeight: number;
  deadlineHeight: number;
  status: PactStatus;
  arbiters: string[];
  milestones: Milestone[];
}

export interface BuilderProfile {
  address: string;
  label: string;
  pactsCreated: number;
  pactsCompleted: number;
  milestonesCompleted: number;
  onTimeMilestones: number;
  disputesWon: number;
  disputesLost: number;
  completedVolume: number;
}

export interface ArbiterProfile {
  address: string;
  label: string;
  pactsAssigned: number;
  votesCast: number;
  disputesResolved: number;
}

export interface ChainEvent {
  id: string;
  height: number;
  type:
    | 'PactCreated'
    | 'DeliverableSubmitted'
    | 'MilestoneApproved'
    | 'DisputeOpened'
    | 'DisputeVoteCast'
    | 'DisputeResolved'
    | 'ExpiredRefundClaimed';
  attrs: Record<string, string>;
}

export interface Persona {
  id: string;
  label: string;
  role: 'Client' | 'Builder' | 'Arbiter' | 'Keeper';
  address: string;
}

export const SANDBOX_REALM_ADDR = 'g1q83kdqftpyktz9lt7agql4uxe6ec7qlpa0fncv';

export const PERSONAS: Persona[] = [
  { id: 'client', label: 'DAO Treasury (Client)', role: 'Client', address: 'g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq' },
  { id: 'builder1', label: 'Kestrel Labs (Builder)', role: 'Builder', address: 'g18sv8t2a6u3etun6r48gdlzfseg8y8cwnh4cf9j' },
  { id: 'builder2', label: 'Vanguard ZK (Builder)', role: 'Builder', address: 'g1vfhkyhmzw45kcer9wf047h6lta047h6lyk0g80' },
  { id: 'arb1', label: 'Arbiter #1 — Sentinel', role: 'Arbiter', address: 'g1ph6jc2uup0qy5q5hnffm08twduftd3tx2rz8cc' },
  { id: 'arb2', label: 'Arbiter #2 — Verifier', role: 'Arbiter', address: 'g1zuqea7685xnu6aseafccr6z5fklwtwfm5vc3cf' },
  { id: 'arb3', label: 'Arbiter #3 — Auditor', role: 'Arbiter', address: 'g1msq80f538fzlt75septtgyy86vejddenjzzgsz' },
  { id: 'keeper', label: 'Keeper Bot (Permissionless)', role: 'Keeper', address: 'g1kafpas90vmvsd6nudycklcaekuxpu7xsa3qjqf' },
];

export const DEFAULT_ARBITERS = [PERSONAS[3].address, PERSONAS[4].address, PERSONAS[5].address];

export function labelForAddress(addr: string): string {
  const p = PERSONAS.find((x) => x.address === addr);
  return p ? p.label : shortAddr(addr);
}

export interface ProtocolStats {
  totalPacts: number;
  activePacts: number;
  completedPacts: number;
  totalFunded: number;
  totalReleased: number;
  totalRefunded: number;
  totalLocked: number;
  activeDisputes: number;
  resolvedDisputes: number;
  milestonesSettled: number;
  uniqueBuilders: number;
  uniqueArbiters: number;
}

export interface SandboxState {
  chainId: string;
  height: number;
  nextPactID: number;
  realmBalance: number;
  balances: Record<string, number>;
  pacts: Pact[];
  builders: Record<string, BuilderProfile>;
  arbiters: Record<string, ArbiterProfile>;
  events: ChainEvent[];
}

export function getLockedAmount(p: Pact): number {
  return p.totalAmount - p.releasedAmount - p.refundedAmount;
}

export function getSettledCount(p: Pact): number {
  return p.milestones.filter((m) => m.status === 'Released' || m.status === 'Refunded').length;
}

export function getBuilderTrust(bp: BuilderProfile): { score: number; tier: TrustTier; onTimePct: number } {
  const score = computeTrustScore(
    bp.milestonesCompleted,
    bp.onTimeMilestones,
    bp.disputesWon,
    bp.disputesLost,
    bp.completedVolume
  );
  const onTimePct =
    bp.milestonesCompleted === 0 ? 100 : Math.floor((bp.onTimeMilestones * 100) / bp.milestonesCompleted);
  return { score, tier: trustTier(score), onTimePct };
}

export function computeProtocolStats(state: SandboxState): ProtocolStats {
  let activePacts = 0;
  let completedPacts = 0;
  let totalFunded = 0;
  let totalReleased = 0;
  let totalRefunded = 0;
  let totalLocked = 0;
  let activeDisputes = 0;
  let resolvedDisputes = 0;
  let milestonesSettled = 0;

  for (const p of state.pacts) {
    if (p.status === 'Active') activePacts++;
    else completedPacts++;
    totalFunded += p.totalAmount;
    totalReleased += p.releasedAmount;
    totalRefunded += p.refundedAmount;
    totalLocked += getLockedAmount(p);
    for (const m of p.milestones) {
      if (m.status === 'Released' || m.status === 'Refunded') milestonesSettled++;
      if (m.dispute) {
        if (m.dispute.resolved) resolvedDisputes++;
        else activeDisputes++;
      }
    }
  }

  return {
    totalPacts: state.pacts.length,
    activePacts,
    completedPacts,
    totalFunded,
    totalReleased,
    totalRefunded,
    totalLocked,
    activeDisputes,
    resolvedDisputes,
    milestonesSettled,
    uniqueBuilders: Object.keys(state.builders).length,
    uniqueArbiters: Object.keys(state.arbiters).length,
  };
}

function cloneState(s: SandboxState): SandboxState {
  return JSON.parse(JSON.stringify(s)) as SandboxState;
}

function ensureBuilder(s: SandboxState, addr: string): BuilderProfile {
  if (!s.builders[addr]) {
    s.builders[addr] = {
      address: addr,
      label: labelForAddress(addr),
      pactsCreated: 0,
      pactsCompleted: 0,
      milestonesCompleted: 0,
      onTimeMilestones: 0,
      disputesWon: 0,
      disputesLost: 0,
      completedVolume: 0,
    };
  }
  return s.builders[addr];
}

function ensureArbiter(s: SandboxState, addr: string): ArbiterProfile {
  if (!s.arbiters[addr]) {
    s.arbiters[addr] = {
      address: addr,
      label: labelForAddress(addr),
      pactsAssigned: 0,
      votesCast: 0,
      disputesResolved: 0,
    };
  }
  return s.arbiters[addr];
}

function finalizeIfDone(p: Pact, bp: BuilderProfile) {
  if (p.status === 'Completed') return;
  if (getSettledCount(p) === p.milestones.length) {
    p.status = 'Completed';
    if (p.milestones.some((m) => m.status === 'Released')) {
      bp.pactsCompleted++;
    }
  }
}

function pushEvent(s: SandboxState, type: ChainEvent['type'], attrs: Record<string, string>) {
  s.events.unshift({
    id: `${s.height}-${s.events.length + 1}-${type}`,
    height: s.height,
    type,
    attrs,
  });
}

export function createPactAction(
  prev: SandboxState,
  caller: string,
  params: {
    builder: string;
    title: string;
    specHash: string;
    milestoneTitles: string[];
    milestoneBps: number[];
    arbiters: string[];
    deadlineBlocks: number;
    depositUgnot: number;
  }
): { state: SandboxState; pactId?: number; error?: string } {
  const s = cloneState(prev);
  const title = params.title.trim();
  const specHash = params.specHash.trim();
  const builder = params.builder.trim();

  if (!builder.startsWith('g1') || builder.length < 15) {
    return { state: prev, error: 'escrow: invalid builder bech32 address' };
  }
  if (builder === caller) {
    return { state: prev, error: 'escrow: client and builder must be distinct' };
  }
  if (!title || title.length > 140) {
    return { state: prev, error: 'escrow: invalid pact title' };
  }
  if (!specHash || specHash.length > 128) {
    return { state: prev, error: 'escrow: invalid spec hash' };
  }
  if (params.deadlineBlocks <= 0 || params.deadlineBlocks > 10_000_000) {
    return { state: prev, error: 'escrow: invalid deadline blocks' };
  }
  if (params.milestoneTitles.length !== params.milestoneBps.length) {
    return { state: prev, error: 'escrow: milestone titles and bps count mismatch' };
  }
  if (params.milestoneTitles.some((t) => !t.trim())) {
    return { state: prev, error: 'escrow: every milestone requires a title' };
  }

  const { payouts, error: payoutErr } = computeMilestonePayouts(params.depositUgnot, params.milestoneBps);
  if (payoutErr) return { state: prev, error: `escrow: ${payoutErr}` };

  const cleanArbs = params.arbiters.map((a) => a.trim()).filter(Boolean);
  if (cleanArbs.length < 1 || cleanArbs.length > 7 || cleanArbs.length % 2 === 0) {
    return { state: prev, error: 'escrow: arbiter count must be odd (1, 3, 5, or 7)' };
  }
  const seen = new Set<string>();
  for (const a of cleanArbs) {
    if (!a.startsWith('g1') || a.length < 15) return { state: prev, error: `escrow: invalid arbiter address ${a}` };
    if (a === caller || a === builder) return { state: prev, error: 'escrow: arbiter cannot be client or builder' };
    if (seen.has(a)) return { state: prev, error: `escrow: duplicate arbiter ${a}` };
    seen.add(a);
  }

  const clientBal = s.balances[caller] ?? 50_000_000;
  if (clientBal < params.depositUgnot) {
    return { state: prev, error: `escrow: insufficient client balance (${formatGNOT(clientBal)})` };
  }

  s.height += 1;
  s.nextPactID += 1;
  const id = s.nextPactID;

  s.balances[caller] = clientBal - params.depositUgnot;
  s.realmBalance += params.depositUgnot;

  const pact: Pact = {
    id,
    client: caller,
    builder,
    title,
    specHash,
    totalAmount: params.depositUgnot,
    releasedAmount: 0,
    refundedAmount: 0,
    createdHeight: s.height,
    deadlineHeight: s.height + params.deadlineBlocks,
    status: 'Active',
    arbiters: cleanArbs,
    milestones: params.milestoneTitles.map((mt, idx) => ({
      index: idx,
      title: mt.trim(),
      bps: params.milestoneBps[idx],
      amount: payouts[idx],
      status: 'Pending',
      proofHash: '',
      proofURI: '',
      submittedHeight: 0,
      settledHeight: 0,
      dispute: null,
    })),
  };

  s.pacts.push(pact);
  ensureBuilder(s, builder).pactsCreated += 1;
  for (const arb of cleanArbs) ensureArbiter(s, arb).pactsAssigned += 1;

  pushEvent(s, 'PactCreated', {
    pact_id: String(id),
    client: shortAddr(caller),
    builder: shortAddr(builder),
    amount: `${params.depositUgnot}ugnot`,
    milestones: String(pact.milestones.length),
    deadline_height: `#${pact.deadlineHeight}`,
  });

  return { state: s, pactId: id };
}

export function submitDeliverableAction(
  prev: SandboxState,
  caller: string,
  pactId: number,
  milestoneIdx: number,
  proofHash: string,
  proofURI: string
): { state: SandboxState; error?: string } {
  const s = cloneState(prev);
  const p = s.pacts.find((x) => x.id === pactId);
  if (!p) return { state: prev, error: `escrow: pact ${pactId} not found` };
  if (p.status !== 'Active') return { state: prev, error: 'escrow: pact is not active' };
  if (caller !== p.builder) return { state: prev, error: 'escrow: only pact builder can submit deliverable' };
  if (s.height > p.deadlineHeight) return { state: prev, error: 'escrow: pact deadline has expired' };

  const ms = p.milestones[milestoneIdx];
  if (!ms) return { state: prev, error: 'escrow: milestone index out of range' };
  if (ms.status !== 'Pending' && ms.status !== 'Submitted') {
    return { state: prev, error: `escrow: milestone cannot accept deliverable in status ${ms.status}` };
  }
  const ph = proofHash.trim();
  const pu = proofURI.trim();
  if (!ph || !pu) return { state: prev, error: 'escrow: proof hash and proof URI are required' };

  s.height += 1;
  ms.proofHash = ph;
  ms.proofURI = pu;
  ms.submittedHeight = s.height;
  ms.status = 'Submitted';

  pushEvent(s, 'DeliverableSubmitted', {
    pact_id: String(pactId),
    milestone_idx: String(milestoneIdx),
    builder: shortAddr(caller),
    proof_hash: ph,
    proof_uri: pu,
  });

  return { state: s };
}

export function approveMilestoneAction(
  prev: SandboxState,
  caller: string,
  pactId: number,
  milestoneIdx: number
): { state: SandboxState; error?: string } {
  const s = cloneState(prev);
  const p = s.pacts.find((x) => x.id === pactId);
  if (!p) return { state: prev, error: `escrow: pact ${pactId} not found` };
  if (caller !== p.client) return { state: prev, error: 'escrow: only pact client can approve milestone' };

  const ms = p.milestones[milestoneIdx];
  if (!ms) return { state: prev, error: 'escrow: milestone index out of range' };
  if (ms.status !== 'Submitted') return { state: prev, error: 'escrow: milestone must be Submitted before approval' };

  s.height += 1;
  ms.status = 'Released';
  ms.settledHeight = s.height;
  p.releasedAmount += ms.amount;
  s.realmBalance -= ms.amount;
  s.balances[p.builder] = (s.balances[p.builder] ?? 0) + ms.amount;

  const bp = ensureBuilder(s, p.builder);
  bp.milestonesCompleted += 1;
  bp.completedVolume += ms.amount;
  if (ms.submittedHeight > 0 && ms.submittedHeight <= p.deadlineHeight) {
    bp.onTimeMilestones += 1;
  }
  finalizeIfDone(p, bp);

  pushEvent(s, 'MilestoneApproved', {
    pact_id: String(pactId),
    milestone_idx: String(milestoneIdx),
    client: shortAddr(caller),
    builder: shortAddr(p.builder),
    amount: `${ms.amount}ugnot`,
  });

  return { state: s };
}

export function openDisputeAction(
  prev: SandboxState,
  caller: string,
  pactId: number,
  milestoneIdx: number,
  reason: string
): { state: SandboxState; error?: string } {
  const s = cloneState(prev);
  const p = s.pacts.find((x) => x.id === pactId);
  if (!p) return { state: prev, error: `escrow: pact ${pactId} not found` };
  if (p.status !== 'Active') return { state: prev, error: 'escrow: pact is not active' };
  if (caller !== p.client && caller !== p.builder) {
    return { state: prev, error: 'escrow: only client or builder can open a dispute' };
  }
  const ms = p.milestones[milestoneIdx];
  if (!ms) return { state: prev, error: 'escrow: milestone index out of range' };
  if (ms.status !== 'Pending' && ms.status !== 'Submitted') {
    return { state: prev, error: `escrow: milestone cannot be disputed in status ${ms.status}` };
  }
  const r = reason.trim();
  if (!r) return { state: prev, error: 'escrow: dispute reason is required' };

  s.height += 1;
  ms.status = 'Disputed';
  ms.dispute = {
    openedBy: caller,
    reason: r,
    openedHeight: s.height,
    resolvedHeight: 0,
    resolved: false,
    outcome: 'Awaiting Quorum',
    yesVotes: 0,
    noVotes: 0,
    votes: [],
  };

  pushEvent(s, 'DisputeOpened', {
    pact_id: String(pactId),
    milestone_idx: String(milestoneIdx),
    opened_by: shortAddr(caller),
    reason: r,
  });

  return { state: s };
}

export function voteDisputeAction(
  prev: SandboxState,
  caller: string,
  pactId: number,
  milestoneIdx: number,
  releaseToBuilder: boolean,
  rationale: string
): { state: SandboxState; resolved?: boolean; error?: string } {
  const s = cloneState(prev);
  const p = s.pacts.find((x) => x.id === pactId);
  if (!p) return { state: prev, error: `escrow: pact ${pactId} not found` };
  if (!p.arbiters.includes(caller)) {
    return { state: prev, error: 'escrow: caller is not a registered arbiter for this pact' };
  }
  const ms = p.milestones[milestoneIdx];
  if (!ms || ms.status !== 'Disputed' || !ms.dispute || ms.dispute.resolved) {
    return { state: prev, error: 'escrow: milestone does not have an open dispute' };
  }
  if (ms.dispute.votes.some((v) => v.arbiter === caller)) {
    return { state: prev, error: 'escrow: arbiter has already voted on this dispute' };
  }
  const rat = rationale.trim();
  if (!rat) return { state: prev, error: 'escrow: vote rationale is required' };

  s.height += 1;
  const d = ms.dispute;
  d.votes.push({ arbiter: caller, releaseToBuilder, rationale: rat, height: s.height });
  if (releaseToBuilder) d.yesVotes += 1;
  else d.noVotes += 1;

  ensureArbiter(s, caller).votesCast += 1;

  pushEvent(s, 'DisputeVoteCast', {
    pact_id: String(pactId),
    milestone_idx: String(milestoneIdx),
    arbiter: shortAddr(caller),
    release_to_builder: String(releaseToBuilder),
    tally: `${d.yesVotes}Y/${d.noVotes}N`,
  });

  const q = resolveArbiterQuorum(p.arbiters.length, d.yesVotes, d.noVotes);
  if (!q.resolved) {
    return { state: s, resolved: false };
  }

  d.resolved = true;
  d.resolvedHeight = s.height;
  ms.settledHeight = s.height;

  for (const v of d.votes) ensureArbiter(s, v.arbiter).disputesResolved += 1;

  const bp = ensureBuilder(s, p.builder);
  let recipient: string;
  let outcomeStr: string;

  if (q.releaseToBuilder) {
    d.outcome = 'Released to Builder';
    ms.status = 'Released';
    p.releasedAmount += ms.amount;
    bp.milestonesCompleted += 1;
    bp.completedVolume += ms.amount;
    bp.disputesWon += 1;
    if (ms.submittedHeight > 0 && ms.submittedHeight <= p.deadlineHeight) {
      bp.onTimeMilestones += 1;
    }
    recipient = p.builder;
    outcomeStr = 'released_to_builder';
  } else {
    d.outcome = 'Refunded to Client';
    ms.status = 'Refunded';
    p.refundedAmount += ms.amount;
    bp.disputesLost += 1;
    recipient = p.client;
    outcomeStr = 'refunded_to_client';
  }

  s.realmBalance -= ms.amount;
  s.balances[recipient] = (s.balances[recipient] ?? 0) + ms.amount;
  finalizeIfDone(p, bp);

  pushEvent(s, 'DisputeResolved', {
    pact_id: String(pactId),
    milestone_idx: String(milestoneIdx),
    outcome: outcomeStr,
    recipient: shortAddr(recipient),
    amount: `${ms.amount}ugnot`,
  });

  return { state: s, resolved: true };
}

export function claimExpiredRefundAction(
  prev: SandboxState,
  caller: string,
  pactId: number
): { state: SandboxState; refundedAmount?: number; error?: string } {
  const s = cloneState(prev);
  const p = s.pacts.find((x) => x.id === pactId);
  if (!p) return { state: prev, error: `escrow: pact ${pactId} not found` };
  if (s.height <= p.deadlineHeight) {
    return {
      state: prev,
      error: `escrow: pact deadline (#${p.deadlineHeight}) has not expired yet (current #${s.height})`,
    };
  }

  let refundAmount = 0;
  let refundedCount = 0;
  for (const ms of p.milestones) {
    if (ms.status === 'Pending') {
      ms.status = 'Refunded';
      ms.settledHeight = s.height + 1;
      refundAmount += ms.amount;
      refundedCount += 1;
    }
  }
  if (refundAmount === 0) {
    return { state: prev, error: 'escrow: no expired unsubmitted milestones to refund' };
  }

  s.height += 1;
  p.refundedAmount += refundAmount;
  s.realmBalance -= refundAmount;
  s.balances[p.client] = (s.balances[p.client] ?? 0) + refundAmount;
  finalizeIfDone(p, ensureBuilder(s, p.builder));

  pushEvent(s, 'ExpiredRefundClaimed', {
    pact_id: String(pactId),
    claimer: shortAddr(caller),
    client: shortAddr(p.client),
    refund_amount: `${refundAmount}ugnot`,
    milestones_refunded: String(refundedCount),
  });

  return { state: s, refundedAmount: refundAmount };
}

export function advanceHeightAction(prev: SandboxState, blocks: number): SandboxState {
  const s = cloneState(prev);
  s.height += Math.max(1, Math.trunc(blocks));
  return s;
}

// 1:1 mirror of contracts/r/escrow/render.gno for instant gnoweb Render() inspection!
export function renderSandboxMarkdown(state: SandboxState, route: string): string {
  const stats = computeProtocolStats(state);
  const clean = route.trim();
  let view = 'home';
  let idStr = '';

  if (clean.startsWith('?') || clean.includes('=')) {
    const q = clean.replace(/^\?/, '');
    for (const pair of q.split('&')) {
      const [k, v] = pair.split('=');
      if (k === 'view') view = v || 'home';
      if (k === 'id') idStr = v || '';
    }
  } else if (clean) {
    const parts = clean.replace(/^\//, '').split('/');
    if (parts[0] === 'pact' && parts[1]) {
      view = 'pact';
      idStr = parts[1];
    } else {
      view = parts[0];
    }
  }

  const nav = (active: string) => {
    const item = (label: string, key: string, href: string) => (key === active ? `**${label}**` : `[${label}](${href})`);
    return [
      '# ⚒️ PactForge — Decentralized Milestone Escrow & Arbiter Ledger',
      '',
      `${item('Dashboard', 'home', '?')} · ${item('Pacts', 'pacts', '?view=pacts')} · ${item('Builder Reputation', 'builders', '?view=builders')} · ${item('Arbiter Disputes', 'disputes', '?view=disputes')} · ${item('Protocol Stats', 'stats', '?view=stats')}`,
      '',
      '---',
      '',
    ].join('\n');
  };

  if (view === 'home' || view === '') {
    const recent = [...state.pacts]
      .reverse()
      .slice(0, 6)
      .map(
        (p) =>
          `| [#${p.id}](?view=pact&id=${p.id}) | [${p.title}](?view=pact&id=${p.id}) | \`${shortAddr(p.builder)}\` | ${formatGNOT(p.totalAmount)} | \`${progressBar(getSettledCount(p), p.milestones.length, 8)}\` | ${p.status} |`
      )
      .join('\n');

    return (
      nav('home') +
      [
        'Trust-minimized milestone custody in native `ugnot`, verifiable proof-of-delivery hashes, independent 2-of-3 / majority arbiter juries, and deterministic on-chain Builder Trust Scores (`0–1000`).',
        '',
        '## Live Protocol Telemetry',
        '',
        '| Active TVL (Locked) | Total Released | Total Refunded | Pacts (Active / Total) | Open Disputes | Builders |',
        '| :--- | :--- | :--- | :---: | :---: | :---: |',
        `| **${formatGNOT(stats.totalLocked)}** | **${formatGNOT(stats.totalReleased)}** | ${formatGNOT(stats.totalRefunded)} | ${stats.activePacts} / ${stats.totalPacts} | ${stats.activeDisputes} | ${stats.uniqueBuilders} |`,
        '',
        '## Recent Pacts',
        '',
        '| ID | Pact | Builder | Funded | Progress | Status |',
        '| :---: | :--- | :--- | :---: | :--- | :---: |',
        recent,
      ].join('\n')
    );
  }

  if (view === 'pacts') {
    const rows = [...state.pacts]
      .reverse()
      .map(
        (p) =>
          `| [#${p.id}](?view=pact&id=${p.id}) | [${p.title}](?view=pact&id=${p.id}) | \`${shortAddr(p.client)}\` | \`${shortAddr(p.builder)}\` | ${formatGNOT(getLockedAmount(p))} / ${formatGNOT(p.totalAmount)} | \`${progressBar(getSettledCount(p), p.milestones.length, 8)}\` | #${p.deadlineHeight} | ${p.status} |`
      )
      .join('\n');

    return (
      nav('pacts') +
      [
        `## All Escrow Pacts (${state.pacts.length})`,
        '',
        '| ID | Title | Client | Builder | Locked / Total | Progress | Deadline | Status |',
        '| :---: | :--- | :--- | :--- | :---: | :--- | :---: | :---: |',
        rows,
      ].join('\n')
    );
  }

  if (view === 'pact') {
    const p = state.pacts.find((x) => x.id === Number(idStr));
    if (!p) return nav('pacts') + `\n## Pact #${idStr} Not Found\n`;
    const q = quorumThreshold(p.arbiters.length);
    const msRows = p.milestones
      .map(
        (m) =>
          `| ${m.index} | ${m.title} | ${formatBPS(m.bps)} | ${formatGNOT(m.amount)} | ${m.status} | ${m.proofHash ? `\`${m.proofHash}\` (${m.proofURI})` : '—'} |`
      )
      .join('\n');
    return (
      nav('pacts') +
      [
        `## Pact #${p.id} — ${p.title}`,
        '',
        `**Progress:** \`${progressBar(getSettledCount(p), p.milestones.length, 12)}\` (${getSettledCount(p)}/${p.milestones.length} milestones settled) · **Status:** \`${p.status}\``,
        '',
        '| Field | Value |',
        '| :--- | :--- |',
        `| **Client** | \`${p.client}\` |`,
        `| **Builder** | \`${p.builder}\` |`,
        `| **Spec Hash** | \`${p.specHash}\` |`,
        `| **Total Escrow** | **${formatGNOT(p.totalAmount)}** (\`${p.totalAmount} ugnot\`) |`,
        `| **Released / Refunded / Locked** | ${formatGNOT(p.releasedAmount)} / ${formatGNOT(p.refundedAmount)} / **${formatGNOT(getLockedAmount(p))}** |`,
        `| **Deadline Height** | Block \`#${p.deadlineHeight}\` (current \`#${state.height}\`) |`,
        `| **Arbiter Jury** | ${p.arbiters.length} arbiters (${q}-of-${p.arbiters.length} majority quorum) |`,
        '',
        '### Milestone Schedule & Proof Ledger',
        '',
        '| # | Milestone | Share | Payout | Status | Deliverable Proof |',
        '| :---: | :--- | :---: | :---: | :---: | :--- |',
        msRows,
      ].join('\n')
    );
  }

  if (view === 'builders') {
    const list = Object.values(state.builders).sort((a, b) => {
      const sa = getBuilderTrust(a).score;
      const sb = getBuilderTrust(b).score;
      return sb - sa || b.completedVolume - a.completedVolume;
    });
    const rows = list
      .map((bp, i) => {
        const t = getBuilderTrust(bp);
        return `| #${i + 1} | \`${shortAddr(bp.address)}\` | **${t.score} / 1000** | ${t.tier} | ${formatGNOT(bp.completedVolume)} | ${bp.milestonesCompleted} | ${t.onTimePct}% | ${bp.disputesWon} / ${bp.disputesLost} |`;
      })
      .join('\n');

    return (
      nav('builders') +
      [
        `## Builder Reputation Leaderboard (${list.length} Builders)`,
        '',
        '| Rank | Builder | Trust Score | Tier | Completed Volume | Milestones | On-Time | Disputes (W/L) |',
        '| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: |',
        rows,
      ].join('\n')
    );
  }

  if (view === 'disputes') {
    const rows: string[] = [];
    for (const p of [...state.pacts].reverse()) {
      const q = quorumThreshold(p.arbiters.length);
      for (const ms of p.milestones) {
        if (!ms.dispute) continue;
        rows.push(
          `| [#${p.id}](?view=pact&id=${p.id}) | #${ms.index} ${ms.title} | ${formatGNOT(ms.amount)} | \`${shortAddr(ms.dispute.openedBy)}\` | ${ms.dispute.yesVotes}Y / ${ms.dispute.noVotes}N (q=${q}) | **${ms.dispute.outcome}** |`
        );
      }
    }
    return (
      nav('disputes') +
      [
        `## Arbiter Jury Dispute Docket (Open: ${stats.activeDisputes} · Resolved: ${stats.resolvedDisputes})`,
        '',
        rows.length
          ? '| Pact | Milestone | Locked Amount | Opened By | Jury Tally | Verdict |\n| :---: | :--- | :---: | :--- | :---: | :---: |\n' +
            rows.join('\n')
          : '_Zero disputes filed._',
      ].join('\n')
    );
  }

  // ?view=stats
  const solvent = state.realmBalance >= stats.totalLocked;
  return (
    nav('stats') +
    [
      '## Protocol Telemetry & Invariant Audit',
      '',
      '| Metric | Value |',
      '| :--- | :--- |',
      `| **Chain ID / Height** | \`${state.chainId}\` / \`#${state.height}\` |`,
      `| **Realm Custody Address** | \`${SANDBOX_REALM_ADDR}\` |`,
      `| **Total Escrow Funded** | **${formatGNOT(stats.totalFunded)}** (\`${stats.totalFunded} ugnot\`) |`,
      `| **Active Locked TVL** | **${formatGNOT(stats.totalLocked)}** (\`${stats.totalLocked} ugnot\`) |`,
      `| **Total Released to Builders** | ${formatGNOT(stats.totalReleased)} (\`${stats.totalReleased} ugnot\`) |`,
      `| **Total Refunded to Clients** | ${formatGNOT(stats.totalRefunded)} (\`${stats.totalRefunded} ugnot\`) |`,
      `| **Live Realm Bank Balance** | **${formatGNOT(state.realmBalance)}** (\`${state.realmBalance} ugnot\`) |`,
      `| **Solvency Invariant (\`Bank >= Locked\`)** | **${solvent ? '✅ PASS (100% Backed)' : '⚠️ MISMATCH'}** |`,
      `| **Conservation Check (\`Funded == Locked + Released + Refunded\`)** | **${stats.totalFunded === stats.totalLocked + stats.totalReleased + stats.totalRefunded}** |`,
      `| **Pacts (Active / Completed / Total)** | ${stats.activePacts} / ${stats.completedPacts} / ${stats.totalPacts} |`,
      `| **Disputes (Open / Resolved)** | ${stats.activeDisputes} / ${stats.resolvedDisputes} |`,
    ].join('\n')
  );
}

export function createInitialSandboxState(): SandboxState {
  const client = PERSONAS[0].address;
  const builder1 = PERSONAS[1].address;
  const builder2 = PERSONAS[2].address;
  const [arb1, arb2, arb3] = DEFAULT_ARBITERS;

  let s: SandboxState = {
    chainId: 'onyx-1 (sandbox)',
    height: 1_609_880,
    nextPactID: 0,
    realmBalance: 0,
    balances: {
      [client]: 85_000_000,
      [builder1]: 4_200_000,
      [builder2]: 2_800_000,
      [arb1]: 5_000_000,
      [arb2]: 5_000_000,
      [arb3]: 5_000_000,
      [PERSONAS[6].address]: 3_000_000,
    },
    pacts: [],
    builders: {},
    arbiters: {},
    events: [],
  };

  // Pact #1 — Completed Grant (boosts Kestrel Labs to Verified/Apex reputation)
  s = createPactAction(s, client, {
    builder: builder1,
    title: 'Gnome Tavern Grant Registry & Audit',
    specHash: 'sha256:4a7f9c12e8b031d4c6f20a9918b3c10e',
    milestoneTitles: ['Architecture & Threat Model', 'AVL Ledger Realm & Tests', 'gnoweb UX & Invariant Audit'],
    milestoneBps: [2500, 5000, 2500],
    arbiters: [arb1, arb2, arb3],
    deadlineBlocks: 12000,
    depositUgnot: 15_000_000,
  }).state;
  s = submitDeliverableAction(s, builder1, 1, 0, 'sha256:9c1d4f0a8e72b3c1', 'ipfs://QmTavernSpecV1').state;
  s = approveMilestoneAction(s, client, 1, 0).state;
  s = submitDeliverableAction(s, builder1, 1, 1, 'sha256:2b8e5a7c1d90f412', 'ipfs://QmTavernRealmV2').state;
  s = approveMilestoneAction(s, client, 1, 1).state;
  s = submitDeliverableAction(s, builder1, 1, 2, 'sha256:7f3a1b9e4c82d605', 'ipfs://QmTavernAuditFinal').state;
  s = approveMilestoneAction(s, client, 1, 2).state;

  // Pact #2 — Active Multi-Milestone Escrow (M0 Released, M1 Submitted ready to approve, M2 Pending)
  s = createPactAction(s, client, {
    builder: builder1,
    title: 'Onyx Telemetry Indexer & GraphQL API',
    specHash: 'sha256:8d969eef6ecad3c29a3a629280e686cf',
    milestoneTitles: ['ABCI Event Decoder', 'Real-Time GraphQL Subgraph', 'Load & Failover Benchmarks'],
    milestoneBps: [3000, 4000, 3000],
    arbiters: [arb1, arb2, arb3],
    deadlineBlocks: 25000,
    depositUgnot: 12_500_000,
  }).state;
  s = submitDeliverableAction(s, builder1, 2, 0, 'sha256:ab12cd34ef567890', 'ipfs://QmOnyxDecoderV1').state;
  s = approveMilestoneAction(s, client, 2, 0).state;
  s = submitDeliverableAction(s, builder1, 2, 1, 'sha256:f1e2d3c4b5a69788', 'ipfs://QmOnyxSubgraphRC1').state;

  // Pact #3 — Active 2-of-3 Arbiter Jury Dispute (1/2 Release vote cast, awaiting deciding ballot!)
  s = createPactAction(s, client, {
    builder: builder2,
    title: 'IBC Relayer Light-Client Prover',
    specHash: 'sha256:3c9909afec25354d551dae21590bb26e',
    milestoneTitles: ['Header Verification Circuit', 'Proof Verifier & Fuzz Suite', 'Testnet Relayer Integration'],
    milestoneBps: [2000, 6000, 2000],
    arbiters: [arb1, arb2, arb3],
    deadlineBlocks: 18000,
    depositUgnot: 8_000_000,
  }).state;
  s = submitDeliverableAction(s, builder2, 3, 0, 'sha256:1122aabbccddeeff', 'ipfs://QmLightClientHeader').state;
  s = approveMilestoneAction(s, client, 3, 0).state;
  s = submitDeliverableAction(s, builder2, 3, 1, 'sha256:9988776655443322', 'ipfs://QmFuzzSuiteV09').state;
  s = openDisputeAction(
    s,
    client,
    3,
    1,
    'Deliverable passes unit tests, but fuzz corpus covers 68% of header mutation vectors instead of 90% specified in specHash.'
  ).state;
  s = voteDisputeAction(
    s,
    arb1,
    3,
    1,
    true,
    'Re-ran fuzz suite against Onyx v1.8.1 headers: zero soundness breaks; core verifier matches specHash commit.'
  ).state;

  // Pact #4 — Short Deadline Pact (for testing permissionless ClaimExpiredRefund!)
  s = createPactAction(s, client, {
    builder: builder2,
    title: 'Hardware Keyring Signing Adapter',
    specHash: 'sha256:7712e9a4f00b8c321190df5a67e8b123',
    milestoneTitles: ['Amino SignDoc Bridge', 'Ledger E2E QA Harness'],
    milestoneBps: [5000, 5000],
    arbiters: [arb1, arb2, arb3],
    deadlineBlocks: 250,
    depositUgnot: 4_000_000,
  }).state;

  return s;
}
