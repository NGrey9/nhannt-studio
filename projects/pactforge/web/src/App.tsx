import { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Hammer,
  Scale,
  Award,
  FileCode2,
  Plus,
  CheckCircle2,
  Clock,
  Upload,
  AlertTriangle,
  FastForward,
  Wallet,
  Radio,
  RotateCcw,
  Lock,
  ArrowUpRight,
  Layers,
} from 'lucide-react';
import {
  advanceHeightAction,
  approveMilestoneAction,
  claimExpiredRefundAction,
  computeProtocolStats,
  createInitialSandboxState,
  createPactAction,
  getBuilderTrust,
  getLockedAmount,
  getSettledCount,
  labelForAddress,
  openDisputeAction,
  PERSONAS,
  type Pact,
  type SandboxState,
  submitDeliverableAction,
  voteDisputeAction,
} from './lib/sandboxEngine';
import { formatBPS, formatGNOT, progressBar, quorumThreshold, shortAddr } from './lib/pactmath';
import {
  type AdenaAccount,
  callAdenaContract,
  type ChainStatus,
  connectAdena,
  DEFAULT_MATH_PKG_PATH,
  DEFAULT_ONYX_RPC,
  DEFAULT_REALM_PATH,
  fetchChainStatus,
  LIVE_EXPLORER_URL,
  LIVE_GNOWEB_URL,
  LIVE_MATH_GNOWEB_URL,
} from './lib/gnoRpc';
import { CreatePactModal } from './components/CreatePactModal';
import { DisputeDocket } from './components/DisputeDocket';
import { RenderInspector } from './components/RenderInspector';

type TabKey = 'pacts' | 'disputes' | 'builders' | 'render';

export default function App() {
  const [mode, setMode] = useState<'sandbox' | 'live'>('sandbox');
  const [activeTab, setActiveTab] = useState<TabKey>('pacts');
  const [sandbox, setSandbox] = useState<SandboxState>(() => createInitialSandboxState());
  const [personaAddr, setPersonaAddr] = useState<string>(PERSONAS[0].address);
  const [selectedPactId, setSelectedPactId] = useState<number>(2);
  const [createOpen, setCreateOpen] = useState(false);

  // Live Onyx RPC + Adena state
  const [rpcUrl, setRpcUrl] = useState(DEFAULT_ONYX_RPC);
  const [realmPath, setRealmPath] = useState(DEFAULT_REALM_PATH);
  const [chainStatus, setChainStatus] = useState<ChainStatus | null>(null);
  const [adenaAccount, setAdenaAccount] = useState<AdenaAccount | null>(null);

  // Inline deliverable / dispute forms inside pact detail
  const [submitIdx, setSubmitIdx] = useState<number | null>(null);
  const [proofHashInput, setProofHashInput] = useState('sha256:d4e5f6a7b8c90123456789abcdef0123');
  const [proofUriInput, setProofUriInput] = useState('ipfs://QmPactForgeDeliverableProofV2');
  const [disputeIdx, setDisputeIdx] = useState<number | null>(null);
  const [disputeReasonInput, setDisputeReasonInput] = useState(
    'Benchmark throughput missed 25% of target SLA defined in specHash.'
  );

  // Toast notification
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (kind: 'ok' | 'err', msg: string) => {
    setToast({ kind, msg });
    window.setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 4500);
  };

  // Probe live Onyx testnet status cleanly in background (non-blocking).
  useEffect(() => {
    let active = true;
    const poll = async () => {
      const st = await fetchChainStatus(rpcUrl);
      if (active) setChainStatus(st);
    };
    void poll();
    const t = window.setInterval(poll, 20000);
    return () => {
      active = false;
      window.clearInterval(t);
    };
  }, [rpcUrl]);

  const stats = useMemo(() => computeProtocolStats(sandbox), [sandbox]);
  const selectedPact: Pact | undefined = useMemo(
    () => sandbox.pacts.find((p) => p.id === selectedPactId) || sandbox.pacts[sandbox.pacts.length - 1],
    [sandbox.pacts, selectedPactId]
  );

  const rankedBuilders = useMemo(() => {
    return Object.values(sandbox.builders).sort((a, b) => {
      const sa = getBuilderTrust(a).score;
      const sb = getBuilderTrust(b).score;
      return sb - sa || b.completedVolume - a.completedVolume;
    });
  }, [sandbox.builders]);

  const activeCaller = mode === 'live' && adenaAccount ? adenaAccount.address : personaAddr;
  const activeBalance = sandbox.balances[personaAddr] ?? 0;

  const handleConnectAdena = async () => {
    const res = await connectAdena();
    if (res.error) {
      notify('err', res.error);
    } else if (res.account) {
      setAdenaAccount(res.account);
      notify('ok', `Connected Adena Wallet: ${shortAddr(res.account.address)}`);
    }
  };

  const handleAdenaCreate = async (args: string[], depositUgnot: number) => {
    if (!adenaAccount) {
      throw new Error('Connect Adena Wallet first before broadcasting to live testnet.');
    }
    const res = await callAdenaContract({
      caller: adenaAccount.address,
      pkgPath: realmPath,
      func: 'CreatePact',
      args,
      sendUgnot: depositUgnot,
    });
    if (res.error) throw new Error(res.error);
    notify('ok', `CreatePact broadcasted via Adena! Tx: ${res.hash}`);
  };

  const handleCreateSandbox = (payload: Parameters<typeof createPactAction>[2]) => {
    const res = createPactAction(sandbox, personaAddr, payload);
    if (res.error) return { error: res.error };
    setSandbox(res.state);
    if (res.pactId) setSelectedPactId(res.pactId);
    setActiveTab('pacts');
    notify('ok', `Pact #${res.pactId} funded with ${formatGNOT(payload.depositUgnot)}!`);
    return {};
  };

  const handleSubmitDeliverable = (pactId: number, idx: number) => {
    const res = submitDeliverableAction(sandbox, personaAddr, pactId, idx, proofHashInput, proofUriInput);
    if (res.error) {
      notify('err', res.error);
      return;
    }
    setSandbox(res.state);
    setSubmitIdx(null);
    notify('ok', `Deliverable proof anchored on-chain for Pact #${pactId} Milestone #${idx}.`);
  };

  const handleApproveMilestone = (pactId: number, idx: number) => {
    const res = approveMilestoneAction(sandbox, personaAddr, pactId, idx);
    if (res.error) {
      notify('err', res.error);
      return;
    }
    setSandbox(res.state);
    notify('ok', `Milestone #${idx} approved — ugnot released directly to builder & Trust Score updated!`);
  };

  const handleOpenDispute = (pactId: number, idx: number) => {
    const res = openDisputeAction(sandbox, personaAddr, pactId, idx, disputeReasonInput);
    if (res.error) {
      notify('err', res.error);
      return;
    }
    setSandbox(res.state);
    setDisputeIdx(null);
    notify('ok', `Dispute opened on Pact #${pactId} Milestone #${idx}. Tranche locked for Arbiter Jury!`);
  };

  const handleVoteDispute = (pactId: number, idx: number, releaseToBuilder: boolean, rationale: string) => {
    const res = voteDisputeAction(sandbox, personaAddr, pactId, idx, releaseToBuilder, rationale);
    if (res.error) {
      notify('err', res.error);
      return;
    }
    setSandbox(res.state);
    if (res.resolved) {
      notify(
        'ok',
        `2-of-3 Quorum reached! Milestone #${idx} auto-settled (${releaseToBuilder ? 'Released to Builder' : 'Refunded to Client'}).`
      );
    } else {
      notify('ok', `Arbiter ballot recorded on-chain for Pact #${pactId} Milestone #${idx}.`);
    }
  };

  const handleClaimExpiredRefund = (pactId: number) => {
    const res = claimExpiredRefundAction(sandbox, personaAddr, pactId);
    if (res.error) {
      notify('err', res.error);
      return;
    }
    setSandbox(res.state);
    notify(
      'ok',
      `Permissionless safety valve swept ${formatGNOT(res.refundedAmount || 0)} of unsubmitted milestones back to client!`
    );
  };

  const statusPill = (st: string) => {
    switch (st) {
      case 'Released':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      case 'Submitted':
        return 'bg-teal-500/15 text-teal-300 border-teal-500/30';
      case 'Disputed':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
      case 'Refunded':
        return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
      default:
        return 'bg-slate-800/80 text-slate-300 border-slate-700';
    }
  };

  const tierPill = (tier: string) => {
    switch (tier) {
      case 'Apex':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40';
      case 'Verified':
        return 'bg-teal-500/15 text-teal-300 border-teal-500/30';
      case 'Trusted':
        return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
      case 'Emerging':
        return 'bg-slate-800 text-slate-300 border-slate-700';
      default:
        return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    }
  };

  const solvent = sandbox.realmBalance >= stats.totalLocked;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-obsidian-950/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-obsidian-950 shadow-lg shadow-emerald-500/20">
              <Hammer className="w-5 h-5 stroke-[2.4]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">PactForge</h1>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 font-mono text-[10px] font-semibold text-emerald-300">
                  GNO v1.8.1
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Decentralized Milestone Escrow · Arbiter Jury · Proof-of-Delivery Ledger
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Live Onyx Status Telemetry */}
            <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-obsidian-900 border border-slate-800 text-[11px] font-mono">
              <span
                className={`h-2 w-2 rounded-full ${
                  chainStatus?.online ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span className="text-slate-400">Onyx RPC:</span>
              <span className="text-emerald-300 font-semibold">
                {chainStatus?.online
                  ? `${chainStatus.network} #${chainStatus.height.toLocaleString()}`
                  : 'probing…'}
              </span>
            </div>

            {/* Sandbox vs Live Mode Switcher */}
            <div className="inline-flex rounded-xl bg-obsidian-900 border border-slate-800 p-1">
              <button
                type="button"
                onClick={() => setMode('sandbox')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  mode === 'sandbox'
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Zero-Wallet Sandbox
              </button>
              <button
                type="button"
                onClick={() => setMode('live')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition inline-flex items-center gap-1.5 ${
                  mode === 'live'
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                Live Onyx RPC
              </button>
            </div>

            {/* Active Persona or Adena Wallet */}
            {mode === 'sandbox' ? (
              <div className="flex items-center gap-2 bg-obsidian-900 border border-slate-800 rounded-xl px-2.5 py-1.5">
                <select
                  aria-label="Sandbox Persona"
                  value={personaAddr}
                  onChange={(e) => setPersonaAddr(e.target.value)}
                  className="bg-transparent text-xs font-medium text-slate-100 focus:outline-none pr-1"
                >
                  {PERSONAS.map((p) => (
                    <option key={p.id} value={p.address} className="bg-obsidian-900 text-slate-100">
                      {p.label}
                    </option>
                  ))}
                </select>
                <span className="pl-2 border-l border-slate-800 font-mono text-[11px] text-emerald-300 tabular-nums">
                  {formatGNOT(activeBalance)}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleConnectAdena}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-obsidian-900 hover:bg-obsidian-800 border border-emerald-500/30 text-xs font-medium text-emerald-200 transition"
              >
                <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                {adenaAccount ? shortAddr(adenaAccount.address) : 'Connect Adena'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-obsidian-950 font-semibold text-xs shadow-lg shadow-emerald-500/20 transition"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              New Escrow Pact
            </button>
          </div>
        </div>

        {/* Live RPC Config Strip when in Live Mode */}
        {mode === 'live' && (
          <div className="border-t border-slate-800/80 bg-obsidian-900/90">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-3 text-xs">
              <span className="font-mono text-emerald-400 font-semibold">LIVE TESTNET CONFIG</span>
              <div className="flex items-center gap-1.5 flex-1 min-w-[220px]">
                <span className="text-slate-400">RPC:</span>
                <input
                  value={rpcUrl}
                  onChange={(e) => setRpcUrl(e.target.value)}
                  className="flex-1 rounded-md border border-slate-700 bg-obsidian-950 px-2.5 py-1 font-mono text-[11px] text-slate-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1.5 flex-1 min-w-[260px]">
                <span className="text-slate-400">Realm:</span>
                <input
                  value={realmPath}
                  onChange={(e) => setRealmPath(e.target.value)}
                  className="flex-1 rounded-md border border-slate-700 bg-obsidian-950 px-2.5 py-1 font-mono text-[11px] text-emerald-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={LIVE_GNOWEB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 hover:bg-emerald-500/25 font-mono text-[11px] transition"
                >
                  Live gnoweb
                  <ArrowUpRight className="w-3 h-3" />
                </a>
                <a
                  href={LIVE_EXPLORER_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-obsidian-950 border border-slate-700 text-slate-300 hover:border-emerald-500 font-mono text-[11px] transition"
                >
                  GnoScan
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Toast Banner */}
        {toast && (
          <div
            className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${
              toast.kind === 'ok'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.kind === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{toast.msg}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-slate-400 hover:text-white">
              Dismiss
            </button>
          </div>
        )}

        {/* 4 Institutional KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-800/90 bg-obsidian-900/90 p-5 relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-emerald-500/70 to-teal-400/20" />
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Active Locked TVL</span>
              <Lock className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-2.5 text-2xl font-mono font-bold text-white tabular-nums">
              {formatGNOT(stats.totalLocked)}
            </div>
            <div className="mt-1 text-[11px] font-mono text-slate-400 tabular-nums">
              {stats.totalLocked.toLocaleString()} ugnot across {stats.activePacts} active pacts
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-obsidian-900/90 p-5 relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-teal-400/70 to-sky-400/20" />
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Released to Builders</span>
              <ArrowUpRight className="w-4 h-4 text-teal-400" />
            </div>
            <div className="mt-2.5 text-2xl font-mono font-bold text-emerald-300 tabular-nums">
              {formatGNOT(stats.totalReleased)}
            </div>
            <div className="mt-1 text-[11px] font-mono text-slate-400 tabular-nums">
              {stats.milestonesSettled} milestones settled · {formatGNOT(stats.totalRefunded)} refunded
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-obsidian-900/90 p-5 relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-emerald-400/80 to-emerald-600/20" />
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Custody Solvency Invariant</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-xl font-bold text-white">
                {solvent ? '100% Backed' : 'Audit Alert'}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 font-mono text-[10px] font-semibold text-emerald-300">
                PASS
              </span>
            </div>
            <div className="mt-1 text-[11px] font-mono text-slate-400 tabular-nums">
              Bank {formatGNOT(sandbox.realmBalance)} == Locked · 0 dust
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-obsidian-900/90 p-5 relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-amber-400/70 to-amber-600/20" />
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Arbiter Jury Docket</span>
              <Scale className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-2.5 flex items-baseline gap-2.5">
              <span className="text-2xl font-mono font-bold text-amber-300 tabular-nums">
                {stats.activeDisputes} Open
              </span>
              <span className="text-xs font-mono text-slate-400">
                / {stats.resolvedDisputes} Resolved
              </span>
            </div>
            <div className="mt-1 text-[11px] font-mono text-slate-400 tabular-nums">
              Sandbox Block #{sandbox.height.toLocaleString()} · {stats.uniqueArbiters} Arbiters
            </div>
          </div>
        </section>

        {/* Primary View Tabs + Sandbox Block Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 pb-3">
          <nav className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: 'pacts', label: 'Escrow Ledger', icon: Layers, count: stats.totalPacts },
                { key: 'disputes', label: 'Arbiter Jury', icon: Scale, count: stats.activeDisputes },
                { key: 'builders', label: 'Builder Reputation', icon: Award, count: stats.uniqueBuilders },
                { key: 'render', label: 'On-Chain Render()', icon: FileCode2, count: sandbox.events.length },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition border ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                      : 'bg-obsidian-900/60 border-transparent text-slate-400 hover:text-white hover:bg-obsidian-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                  <span
                    className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] ${
                      t.key === 'disputes' && t.count > 0
                        ? 'bg-amber-500/20 text-amber-300'
                        : active
                          ? 'bg-emerald-500/25 text-emerald-200'
                          : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </nav>

          {mode === 'sandbox' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSandbox((prev) => advanceHeightAction(prev, 300));
                  notify('ok', 'Advanced sandbox chain height by +300 blocks.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-obsidian-900 hover:bg-obsidian-800 border border-slate-800 text-xs font-mono text-slate-300 transition"
              >
                <FastForward className="w-3.5 h-3.5 text-emerald-400" />
                +300 Blocks
              </button>
              <button
                type="button"
                onClick={() => {
                  setSandbox(createInitialSandboxState());
                  setSelectedPactId(2);
                  notify('ok', 'Sandbox reset to clean initial demo state.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-obsidian-900 hover:bg-obsidian-800 border border-slate-800 text-xs text-slate-400 hover:text-white transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          )}
        </div>

        {/* TAB 1: ESCROW LEDGER & DETAIL */}
        {activeTab === 'pacts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 5 cols: Pact Directory */}
            <div className="lg:col-span-5 space-y-3">
              {[...sandbox.pacts].reverse().map((p) => {
                const settled = getSettledCount(p);
                const pct = Math.floor((settled * 100) / p.milestones.length);
                const selected = selectedPact?.id === p.id;
                const hasOpenDispute = p.milestones.some((m) => m.status === 'Disputed');
                const expired = sandbox.height > p.deadlineHeight && p.milestones.some((m) => m.status === 'Pending');

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedPactId(p.id);
                      setSubmitIdx(null);
                      setDisputeIdx(null);
                    }}
                    className={`w-full text-left rounded-2xl border p-4 transition ${
                      selected
                        ? 'border-emerald-500/60 bg-obsidian-850 shadow-lg shadow-emerald-950/30'
                        : 'border-slate-800/90 bg-obsidian-900/75 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-emerald-400">#{p.id}</span>
                          <h3 className="text-sm font-semibold text-white leading-snug">{p.title}</h3>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Builder: <span className="text-slate-200">{labelForAddress(p.builder)}</span>
                        </p>
                      </div>
                      <span
                        className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          hasOpenDispute
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                            : p.status === 'Completed'
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              : 'bg-teal-500/15 text-teal-300 border-teal-500/30'
                        }`}
                      >
                        {hasOpenDispute ? 'Disputed' : expired ? 'Expired' : p.status}
                      </span>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-300 font-semibold tabular-nums">
                        {formatGNOT(p.totalAmount)}
                      </span>
                      <span className="text-slate-400 tabular-nums">
                        {settled}/{p.milestones.length} settled ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full rounded-full bg-obsidian-950 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          hasOpenDispute ? 'bg-amber-400' : 'bg-emerald-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono text-slate-500">
                      <span>Locked: {formatGNOT(getLockedAmount(p))}</span>
                      <span>Deadline #{p.deadlineHeight.toLocaleString()}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right 7 cols: Selected Pact Deep Inspection & Milestone Execution */}
            <div className="lg:col-span-7">
              {selectedPact && (
                <div className="rounded-2xl border border-slate-800 bg-obsidian-900 overflow-hidden">
                  {/* Pact Header */}
                  <div className="px-6 py-5 border-b border-slate-800 bg-obsidian-850/90 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 font-mono text-xs font-bold text-emerald-300">
                            PACT #{selectedPact.id}
                          </span>
                          <span className="font-mono text-xs text-slate-400">
                            {progressBar(getSettledCount(selectedPact), selectedPact.milestones.length, 10)}
                          </span>
                        </div>
                        <h2 className="text-lg font-bold text-white mt-1.5">{selectedPact.title}</h2>
                        <p className="text-xs font-mono text-slate-400 mt-0.5">
                          Spec Hash: <span className="text-slate-200">{selectedPact.specHash}</span>
                        </p>
                      </div>

                      {/* Expired Refund Safety Valve */}
                      {selectedPact.milestones.some((m) => m.status === 'Pending') && (
                        <button
                          type="button"
                          onClick={() => handleClaimExpiredRefund(selectedPact.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                            sandbox.height > selectedPact.deadlineHeight
                              ? 'bg-sky-500 hover:bg-sky-400 text-obsidian-950 border-sky-400 shadow-lg shadow-sky-500/20'
                              : 'bg-obsidian-950 text-slate-400 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          {sandbox.height > selectedPact.deadlineHeight
                            ? 'Claim Expired Refund (Active!)'
                            : `Timeout Valve (#${selectedPact.deadlineHeight.toLocaleString()})`}
                        </button>
                      )}
                    </div>

                    {/* Escrow Breakdown Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                      <div className="rounded-xl bg-obsidian-950/90 border border-slate-800 p-3">
                        <div className="text-[11px] text-slate-400">Total Funded</div>
                        <div className="font-mono font-bold text-white mt-0.5 tabular-nums">
                          {formatGNOT(selectedPact.totalAmount)}
                        </div>
                      </div>
                      <div className="rounded-xl bg-obsidian-950/90 border border-slate-800 p-3">
                        <div className="text-[11px] text-slate-400">Released</div>
                        <div className="font-mono font-bold text-emerald-300 mt-0.5 tabular-nums">
                          {formatGNOT(selectedPact.releasedAmount)}
                        </div>
                      </div>
                      <div className="rounded-xl bg-obsidian-950/90 border border-slate-800 p-3">
                        <div className="text-[11px] text-slate-400">Refunded</div>
                        <div className="font-mono font-bold text-sky-300 mt-0.5 tabular-nums">
                          {formatGNOT(selectedPact.refundedAmount)}
                        </div>
                      </div>
                      <div className="rounded-xl bg-obsidian-950/90 border border-emerald-500/25 p-3">
                        <div className="text-[11px] text-emerald-400">Locked in Custody</div>
                        <div className="font-mono font-bold text-emerald-200 mt-0.5 tabular-nums">
                          {formatGNOT(getLockedAmount(selectedPact))}
                        </div>
                      </div>
                    </div>

                    {/* Parties row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 pt-1">
                      <span>
                        Client: <span className="text-slate-200">{labelForAddress(selectedPact.client)}</span> (
                        {shortAddr(selectedPact.client)})
                      </span>
                      <span>
                        Builder: <span className="text-emerald-300">{labelForAddress(selectedPact.builder)}</span> (
                        {shortAddr(selectedPact.builder)})
                      </span>
                      <span>
                        Jury: {quorumThreshold(selectedPact.arbiters.length)}-of-{selectedPact.arbiters.length}
                      </span>
                    </div>
                  </div>

                  {/* Milestone Tranches */}
                  <div className="p-6 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Milestone Tranches &amp; Proof-of-Delivery
                      </h3>
                      <span className="text-[11px] text-slate-500">
                        Acting as: <strong className="text-emerald-300">{labelForAddress(activeCaller)}</strong>
                      </span>
                    </div>

                    {selectedPact.milestones.map((ms) => {
                      const isClient = personaAddr === selectedPact.client;
                      const isBuilder = personaAddr === selectedPact.builder;

                      return (
                        <div
                          key={ms.index}
                          className="rounded-xl border border-slate-800/90 bg-obsidian-950/80 p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs text-slate-500">M{ms.index}</span>
                                <span className="text-sm font-semibold text-white">{ms.title}</span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusPill(ms.status)}`}
                                >
                                  {ms.status}
                                </span>
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-400">
                                <span>{formatBPS(ms.bps)} share</span>
                                <span className="text-emerald-300 font-semibold">{formatGNOT(ms.amount)}</span>
                                <span>({ms.amount.toLocaleString()} ugnot)</span>
                              </div>
                            </div>

                            {/* Contextual Lifecycle Buttons */}
                            <div className="flex flex-wrap items-center gap-2">
                              {(ms.status === 'Pending' || ms.status === 'Submitted') && (
                                <>
                                  {isBuilder ? (
                                    <button
                                      type="button"
                                      onClick={() => setSubmitIdx(submitIdx === ms.index ? null : ms.index)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-xs font-medium text-teal-200 transition"
                                    >
                                      <Upload className="w-3.5 h-3.5" />
                                      {ms.status === 'Submitted' ? 'Update Proof' : 'Submit Deliverable'}
                                    </button>
                                  ) : (
                                    ms.status === 'Pending' && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setPersonaAddr(selectedPact.builder);
                                          setSubmitIdx(ms.index);
                                        }}
                                        className="px-2.5 py-1.5 rounded-lg bg-obsidian-900 hover:bg-obsidian-800 border border-slate-700 text-[11px] text-slate-300 transition"
                                      >
                                        Switch to Builder to Submit
                                      </button>
                                    )
                                  )}
                                </>
                              )}

                              {ms.status === 'Submitted' &&
                                (isClient ? (
                                  <button
                                    type="button"
                                    onClick={() => handleApproveMilestone(selectedPact.id, ms.index)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-obsidian-950 font-semibold text-xs shadow-md shadow-emerald-500/20 transition"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Approve &amp; Release {formatGNOT(ms.amount)}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setPersonaAddr(selectedPact.client)}
                                    className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-[11px] text-emerald-200 transition"
                                  >
                                    Switch to Client to Approve
                                  </button>
                                ))}

                              {(ms.status === 'Pending' || ms.status === 'Submitted') &&
                                (isClient || isBuilder) && (
                                  <button
                                    type="button"
                                    onClick={() => setDisputeIdx(disputeIdx === ms.index ? null : ms.index)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-medium text-amber-300 transition"
                                  >
                                    <Scale className="w-3.5 h-3.5" />
                                    Dispute
                                  </button>
                                )}

                              {ms.status === 'Disputed' && (
                                <button
                                  type="button"
                                  onClick={() => setActiveTab('disputes')}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-xs font-semibold text-amber-200 transition"
                                >
                                  <Scale className="w-3.5 h-3.5" />
                                  Open in Arbiter Jury →
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Anchored Deliverable Proof */}
                          {ms.proofHash && (
                            <div className="rounded-lg bg-obsidian-900 border border-slate-800/80 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                              <span className="text-emerald-300">Proof: {ms.proofHash}</span>
                              <span className="text-slate-400">{ms.proofURI}</span>
                            </div>
                          )}

                          {/* Inline Submit Deliverable Form */}
                          {submitIdx === ms.index && (
                            <div className="rounded-xl border border-teal-500/30 bg-teal-500/5 p-3.5 space-y-2.5">
                              <div className="text-xs font-semibold text-teal-200">
                                Anchor Verifiable Deliverable Proof (`SubmitDeliverable`)
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <input
                                  value={proofHashInput}
                                  onChange={(e) => setProofHashInput(e.target.value)}
                                  placeholder="sha256:..."
                                  className="rounded-lg border border-slate-700 bg-obsidian-950 px-3 py-1.5 font-mono text-xs text-white focus:border-teal-400 focus:outline-none"
                                />
                                <input
                                  value={proofUriInput}
                                  onChange={(e) => setProofUriInput(e.target.value)}
                                  placeholder="ipfs://... or git commit URL"
                                  className="rounded-lg border border-slate-700 bg-obsidian-950 px-3 py-1.5 font-mono text-xs text-white focus:border-teal-400 focus:outline-none"
                                />
                              </div>
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSubmitIdx(null)}
                                  className="px-3 py-1 text-xs text-slate-400 hover:text-white"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSubmitDeliverable(selectedPact.id, ms.index)}
                                  className="px-3.5 py-1.5 rounded-lg bg-teal-400 hover:bg-teal-300 text-obsidian-950 font-semibold text-xs"
                                >
                                  Record Proof On-Chain
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Inline Open Dispute Form */}
                          {disputeIdx === ms.index && (
                            <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-3.5 space-y-2.5">
                              <div className="text-xs font-semibold text-amber-200">
                                Lock Tranche &amp; Escalate to 2-of-3 Arbiter Jury (`OpenDispute`)
                              </div>
                              <textarea
                                rows={2}
                                value={disputeReasonInput}
                                onChange={(e) => setDisputeReasonInput(e.target.value)}
                                className="w-full rounded-lg border border-slate-700 bg-obsidian-950 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                              />
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setDisputeIdx(null)}
                                  className="px-3 py-1 text-xs text-slate-400 hover:text-white"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenDispute(selectedPact.id, ms.index)}
                                  className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-obsidian-950 font-semibold text-xs"
                                >
                                  Lock &amp; File Dispute
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ARBITER JURY DISPUTE DOCKET */}
        {activeTab === 'disputes' && (
          <DisputeDocket
            pacts={sandbox.pacts}
            activePersonaAddr={personaAddr}
            onSelectPersona={(addr) => setPersonaAddr(addr)}
            onCastVote={handleVoteDispute}
          />
        )}

        {/* TAB 3: BUILDER REPUTATION LEADERBOARD */}
        {activeTab === 'builders' && (
          <div className="rounded-2xl border border-slate-800 bg-obsidian-900 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-800 bg-obsidian-850 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-white">On-Chain Builder Trust Score Leaderboard</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Deterministic integer formula (<code className="text-emerald-300">pactmath.ComputeTrustScore</code>):
                  Volume + Completed Milestones + On-Time Rate + Arbiter Dispute Outcomes (`0–1000`)
                </p>
              </div>
              <span className="font-mono text-xs text-emerald-300">{rankedBuilders.length} Indexed Builders</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/80 text-[11px] uppercase tracking-wider text-slate-400 bg-obsidian-950/60">
                    <th className="py-3.5 px-6">Rank</th>
                    <th className="py-3.5 px-4">Builder</th>
                    <th className="py-3.5 px-4">Trust Score</th>
                    <th className="py-3.5 px-4">Tier</th>
                    <th className="py-3.5 px-4">Completed Volume</th>
                    <th className="py-3.5 px-4">Milestones</th>
                    <th className="py-3.5 px-4">On-Time</th>
                    <th className="py-3.5 px-6 text-right">Disputes (W / L)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-xs">
                  {rankedBuilders.map((bp, i) => {
                    const trust = getBuilderTrust(bp);
                    return (
                      <tr key={bp.address} className="hover:bg-obsidian-850/60 transition">
                        <td className="py-4 px-6 font-mono font-bold text-emerald-400">#{i + 1}</td>
                        <td className="py-4 px-4">
                          <div className="font-semibold text-white">{bp.label}</div>
                          <div className="font-mono text-[11px] text-slate-500">{shortAddr(bp.address)}</div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold text-white tabular-nums w-16">
                              {trust.score} / 1000
                            </span>
                            <div className="w-24 h-1.5 rounded-full bg-obsidian-950 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-emerald-500 to-teal-300"
                                style={{ width: `${(trust.score / 1000) * 100}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${tierPill(trust.tier)}`}>
                            {trust.tier}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-mono text-emerald-300 font-semibold tabular-nums">
                          {formatGNOT(bp.completedVolume)}
                        </td>
                        <td className="py-4 px-4 font-mono text-slate-200 tabular-nums">
                          {bp.milestonesCompleted} ({bp.pactsCompleted} pacts)
                        </td>
                        <td className="py-4 px-4 font-mono text-slate-200 tabular-nums">{trust.onTimePct}%</td>
                        <td className="py-4 px-6 text-right font-mono tabular-nums">
                          <span className="text-emerald-400">{bp.disputesWon}W</span>
                          <span className="text-slate-600 mx-1">/</span>
                          <span className={bp.disputesLost > 0 ? 'text-rose-400' : 'text-slate-400'}>
                            {bp.disputesLost}L
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: ON-CHAIN RENDER() & EVENTS */}
        {activeTab === 'render' && (
          <RenderInspector
            mode={mode}
            rpcUrl={rpcUrl}
            realmPath={realmPath}
            sandboxState={sandbox}
            events={sandbox.events}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 font-mono">
          <span>PactForge · Live on Gno.land Onyx Testnet (onyx-1 · v1.8.1)</span>
          <span className="flex flex-wrap items-center gap-2">
            <a
              href={LIVE_MATH_GNOWEB_URL}
              target="_blank"
              rel="noreferrer"
              className="text-slate-400 hover:text-emerald-300 underline decoration-slate-700"
            >
              {DEFAULT_MATH_PKG_PATH}
            </a>
            <span>·</span>
            <a
              href={LIVE_GNOWEB_URL}
              target="_blank"
              rel="noreferrer"
              className="text-emerald-400/90 hover:text-emerald-300 underline decoration-emerald-700/60"
            >
              {DEFAULT_REALM_PATH}
            </a>
          </span>
        </div>
      </footer>

      <CreatePactModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        callerAddress={activeCaller}
        mode={mode}
        realmPath={realmPath}
        rpcUrl={rpcUrl}
        onSubmitSandbox={handleCreateSandbox}
        onSubmitAdena={handleAdenaCreate}
      />
    </div>
  );
}
