import React, { useState } from 'react';
import {
  Scale,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ShieldAlert,
  Gavel,
  Users,
  Sparkles,
} from 'lucide-react';
import {
  type Milestone,
  type Pact,
  PERSONAS,
  labelForAddress,
} from '../lib/sandboxEngine';
import { formatGNOT, quorumThreshold, shortAddr } from '../lib/pactmath';

interface DisputeItem {
  pact: Pact;
  milestone: Milestone;
}

interface Props {
  pacts: Pact[];
  activePersonaAddr: string;
  onSelectPersona: (addr: string) => void;
  onCastVote: (pactId: number, milestoneIdx: number, releaseToBuilder: boolean, rationale: string) => void;
}

export const DisputeDocket: React.FC<Props> = ({
  pacts,
  activePersonaAddr,
  onSelectPersona,
  onCastVote,
}) => {
  const [rationales, setRationales] = useState<Record<string, string>>({});

  const items: DisputeItem[] = [];
  for (const p of [...pacts].reverse()) {
    for (const ms of p.milestones) {
      if (ms.dispute) {
        items.push({ pact: p, milestone: ms });
      }
    }
  }

  const openCount = items.filter((x) => !x.milestone.dispute?.resolved).length;
  const resolvedCount = items.length - openCount;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-2xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 via-obsidian-900 to-obsidian-900 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="h-11 w-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Independent Arbiter Jury Docket</h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Disputed milestones freeze funds against both client approval and timeout sweeps. Registered arbiters
              review on-chain SHA-256 / IPFS proofs and cast binding ballots — reaching strict majority quorum (
              <code className="text-amber-300">2-of-3</code>) automatically settles native <code className="text-emerald-300">ugnot</code> and updates Trust Scores.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="px-3.5 py-2 rounded-xl bg-obsidian-950 border border-slate-800 text-center">
            <div className="text-xs text-slate-400">Open</div>
            <div className="text-lg font-mono font-bold text-amber-400 tabular-nums">{openCount}</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-obsidian-950 border border-slate-800 text-center">
            <div className="text-xs text-slate-400">Resolved</div>
            <div className="text-lg font-mono font-bold text-emerald-400 tabular-nums">{resolvedCount}</div>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-obsidian-900/70 p-12 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3 opacity-80" />
          <p className="text-sm font-medium text-slate-200">Zero disputes on the docket</p>
          <p className="text-xs text-slate-400 mt-1">All active escrows are settling smoothly without arbitration.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {items.map(({ pact, milestone }) => {
            const d = milestone.dispute!;
            const key = `${pact.id}-${milestone.index}`;
            const quorum = quorumThreshold(pact.arbiters.length);
            const isArbiter = pact.arbiters.includes(activePersonaAddr);
            const hasVoted = d.votes.some((v) => v.arbiter === activePersonaAddr);
            const rationaleVal =
              rationales[key] ??
              'Verified deliverable commit against specHash and reproduced test suite cleanly.';

            const arbitersWhoCanVote = pact.arbiters.filter(
              (a) => !d.votes.some((v) => v.arbiter === a)
            );

            return (
              <div
                key={key}
                className={`rounded-2xl border overflow-hidden transition ${
                  d.resolved
                    ? 'border-slate-800 bg-obsidian-900/70'
                    : 'border-amber-500/35 bg-obsidian-900 shadow-lg shadow-amber-950/20'
                }`}
              >
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-800/80 bg-obsidian-850/90 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        d.resolved
                          ? d.outcome === 'Released to Builder'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                          : 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                      }`}
                    >
                      <Gavel className="w-3.5 h-3.5" />
                      {d.outcome}
                    </span>
                    <h3 className="text-sm font-semibold text-white">
                      Pact #{pact.id} · Milestone #{milestone.index}: {milestone.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-mono">
                    <span className="text-slate-400">
                      Locked Tranche:{' '}
                      <strong className="text-emerald-300">{formatGNOT(milestone.amount)}</strong>
                    </span>
                    <span className="text-slate-500">Opened at #{d.openedHeight.toLocaleString()}</span>
                  </div>
                </div>

                {/* Body grid */}
                <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left: Evidence & Ballots */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="rounded-xl border border-slate-800 bg-obsidian-950/70 p-4 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-amber-300 flex items-center gap-1.5">
                          <ShieldAlert className="w-3.5 h-3.5" /> Dispute Claim
                        </span>
                        <span className="font-mono text-slate-400">
                          Filed by {labelForAddress(d.openedBy)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed">{d.reason}</p>
                      <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="text-slate-400">
                          Spec: <span className="text-slate-200">{pact.specHash}</span>
                        </span>
                        {milestone.proofHash ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-300">
                            Proof: {milestone.proofHash} ({milestone.proofURI})
                            <ExternalLink className="w-3 h-3 opacity-70" />
                          </span>
                        ) : (
                          <span className="text-rose-300">No deliverable proof submitted</span>
                        )}
                      </div>
                    </div>

                    {/* Cast ballots */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-emerald-400" />
                          On-Chain Jury Ballots ({d.votes.length} / {pact.arbiters.length} cast)
                        </span>
                        <span className="font-mono text-slate-400">
                          Quorum Required: {quorum}-of-{pact.arbiters.length}
                        </span>
                      </div>

                      {/* Quorum progress split bar */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-emerald-300 font-medium">Release to Builder</span>
                            <span className="font-mono text-emerald-200 font-bold">
                              {d.yesVotes} / {quorum}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-emerald-400 transition-all duration-300"
                              style={{ width: `${Math.min(100, (d.yesVotes / quorum) * 100)}%` }}
                            />
                          </div>
                        </div>

                        <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 px-3 py-2">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-sky-300 font-medium">Refund to Client</span>
                            <span className="font-mono text-sky-200 font-bold">
                              {d.noVotes} / {quorum}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-sky-400 transition-all duration-300"
                              style={{ width: `${Math.min(100, (d.noVotes / quorum) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {d.votes.map((v, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-800 bg-obsidian-950/60 p-3.5 flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-medium text-white">{labelForAddress(v.arbiter)}</span>
                              <span className="font-mono text-[11px] text-slate-500">{shortAddr(v.arbiter)}</span>
                              <span className="text-[11px] text-slate-500">· Block #{v.height.toLocaleString()}</span>
                            </div>
                            <p className="text-xs text-slate-300 italic">"{v.rationale}"</p>
                          </div>
                          <span
                            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                              v.releaseToBuilder
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                            }`}
                          >
                            {v.releaseToBuilder ? (
                              <>
                                <CheckCircle2 className="w-3 h-3" /> Release Builder
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3 h-3" /> Refund Client
                              </>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Interactive Arbiter Voting Console */}
                  <div className="lg:col-span-5">
                    <div className="rounded-xl border border-slate-800 bg-obsidian-950 p-4 space-y-4 h-full flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                            Arbiter Voting Console
                          </h4>
                          <span className="text-[11px] font-mono text-emerald-400">VoteDispute()</span>
                        </div>

                        {d.resolved ? (
                          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200 space-y-1.5">
                            <div className="font-semibold flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                              Quorum Settled at Block #{d.resolvedHeight.toLocaleString()}
                            </div>
                            <p className="text-emerald-100/80">
                              Verdict: <strong>{d.outcome}</strong> ({formatGNOT(milestone.amount)} transferred
                              atomically via <code className="text-emerald-300">banker.SendCoins</code>).
                            </p>
                          </div>
                        ) : (
                          <>
                            {/* Quick Persona Switcher for Arbiters */}
                            <div className="space-y-1.5">
                              <div className="text-[11px] text-slate-400">
                                Quick-switch Sandbox Persona to an eligible Arbiter:
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {pact.arbiters.map((arbAddr, i) => {
                                  const voted = d.votes.some((v) => v.arbiter === arbAddr);
                                  const selected = activePersonaAddr === arbAddr;
                                  const pInfo = PERSONAS.find((p) => p.address === arbAddr);
                                  return (
                                    <button
                                      key={arbAddr}
                                      type="button"
                                      onClick={() => onSelectPersona(arbAddr)}
                                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                                        selected
                                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                                          : voted
                                            ? 'bg-slate-900 border-slate-800 text-slate-500'
                                            : 'bg-obsidian-850 border-slate-700 text-slate-200 hover:border-emerald-500/50'
                                      }`}
                                    >
                                      {pInfo ? pInfo.label.split(' — ')[0] : `Arbiter #${i + 1}`}
                                      {voted ? ' ✓' : ''}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {!isArbiter ? (
                              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200 flex items-start gap-2">
                                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                <span>
                                  Active persona is <strong>{labelForAddress(activePersonaAddr)}</strong>. Click an
                                  eligible Arbiter pill above ({arbitersWhoCanVote.length} remaining) to cast a binding
                                  ballot.
                                </span>
                              </div>
                            ) : hasVoted ? (
                              <div className="rounded-lg border border-slate-700 bg-obsidian-900 p-3 text-xs text-slate-300">
                                <strong>{labelForAddress(activePersonaAddr)}</strong> already voted (double-voting is
                                blocked on-chain). Select another Arbiter above to reach quorum!
                              </div>
                            ) : (
                              <>
                                <div>
                                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                                    On-Chain Verdict Rationale (stored in AVL state &amp; emitted in event)
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={rationaleVal}
                                    onChange={(e) =>
                                      setRationales({ ...rationales, [key]: e.target.value })
                                    }
                                    className="w-full rounded-lg border border-slate-700 bg-obsidian-900 px-3 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-2.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onCastVote(pact.id, milestone.index, true, rationaleVal)
                                    }
                                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-obsidian-950 font-semibold text-xs transition shadow-md shadow-emerald-500/20"
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                    Vote Release
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onCastVote(pact.id, milestone.index, false, rationaleVal)
                                    }
                                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-obsidian-950 font-semibold text-xs transition shadow-md shadow-sky-500/20"
                                  >
                                    <XCircle className="w-4 h-4" />
                                    Vote Refund
                                  </button>
                                </div>
                              </>
                            )}
                          </>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-800/80 text-[11px] text-slate-500 font-mono flex items-center justify-between">
                        <span>Pact Client: {shortAddr(pact.client)}</span>
                        <span>Builder: {shortAddr(pact.builder)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
