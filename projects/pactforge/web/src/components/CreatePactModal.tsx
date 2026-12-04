import React, { useMemo, useState } from 'react';
import { X, Plus, Trash2, ShieldCheck, AlertTriangle, Terminal, Sparkles } from 'lucide-react';
import {
  computeMilestonePayouts,
  formatBPS,
  formatGNOT,
  TOTAL_BPS,
  UGNOT_PER_GNOT,
} from '../lib/pactmath';
import { DEFAULT_ARBITERS, PERSONAS } from '../lib/sandboxEngine';
import { buildGnokeyCallSnippet } from '../lib/gnoRpc';

interface Props {
  open: boolean;
  onClose: () => void;
  callerAddress: string;
  mode: 'sandbox' | 'live';
  realmPath: string;
  rpcUrl: string;
  onSubmitSandbox: (payload: {
    builder: string;
    title: string;
    specHash: string;
    milestoneTitles: string[];
    milestoneBps: number[];
    arbiters: string[];
    deadlineBlocks: number;
    depositUgnot: number;
  }) => { error?: string };
  onSubmitAdena: (args: string[], depositUgnot: number) => Promise<void>;
}

export const CreatePactModal: React.FC<Props> = ({
  open,
  onClose,
  callerAddress,
  mode,
  realmPath,
  rpcUrl,
  onSubmitSandbox,
  onSubmitAdena,
}) => {
  const [title, setTitle] = useState('Cross-Realm Vault Security Audit');
  const [builder, setBuilder] = useState(PERSONAS[1].address);
  const [specHash, setSpecHash] = useState('sha256:6b86b273ff34fce19d6b804eff5a3f57');
  const [gnotAmount, setGnotAmount] = useState('6.0');
  const [deadlineBlocks, setDeadlineBlocks] = useState('15000');
  const [milestones, setMilestones] = useState<Array<{ title: string; bps: string }>>([
    { title: 'Threat Model & Spec Verification', bps: '3000' },
    { title: 'Invariant Fuzzing & Audit Report', bps: '4500' },
    { title: 'Remediation Sign-Off', bps: '2500' },
  ]);
  const [arbitersCSV, setArbitersCSV] = useState(DEFAULT_ARBITERS.join(', '));
  const [showCli, setShowCli] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const depositUgnot = useMemo(() => {
    const parsed = Number.parseFloat(gnotAmount);
    if (!Number.isFinite(parsed) || parsed <= 0) return 0;
    return Math.round(parsed * UGNOT_PER_GNOT);
  }, [gnotAmount]);

  const bpsList = useMemo(
    () => milestones.map((m) => Number.parseInt(m.bps, 10) || 0),
    [milestones]
  );
  const bpsSum = useMemo(() => bpsList.reduce((a, b) => a + b, 0), [bpsList]);

  const splitPreview = useMemo(
    () => computeMilestonePayouts(depositUgnot, bpsList),
    [depositUgnot, bpsList]
  );

  const arbiterList = useMemo(
    () =>
      arbitersCSV
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
    [arbitersCSV]
  );

  const gnokeySnippet = useMemo(
    () =>
      buildGnokeyCallSnippet({
        pkgPath: realmPath,
        func: 'CreatePact',
        args: [
          builder.trim(),
          title.trim(),
          specHash.trim(),
          milestones.map((m) => m.title.trim()).join(','),
          bpsList.join(','),
          arbiterList.join(','),
          deadlineBlocks.trim(),
        ],
        sendUgnot: depositUgnot,
        rpcUrl,
      }),
    [realmPath, builder, title, specHash, milestones, bpsList, arbiterList, deadlineBlocks, depositUgnot, rpcUrl]
  );

  if (!open) return null;

  const handleAddMilestone = () => {
    if (milestones.length >= 12) return;
    setMilestones([...milestones, { title: `Milestone #${milestones.length + 1}`, bps: '1000' }]);
  };

  const handleRemoveMilestone = (idx: number) => {
    if (milestones.length <= 1) return;
    setMilestones(milestones.filter((_, i) => i !== idx));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (splitPreview.error) {
      setError(splitPreview.error);
      return;
    }

    if (mode === 'sandbox') {
      const res = onSubmitSandbox({
        builder: builder.trim(),
        title: title.trim(),
        specHash: specHash.trim(),
        milestoneTitles: milestones.map((m) => m.title.trim()),
        milestoneBps: bpsList,
        arbiters: arbiterList,
        deadlineBlocks: Number.parseInt(deadlineBlocks, 10) || 0,
        depositUgnot,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      onClose();
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitAdena(
        [
          builder.trim(),
          title.trim(),
          specHash.trim(),
          milestones.map((m) => m.title.trim()).join(','),
          bpsList.join(','),
          arbiterList.join(','),
          String(Number.parseInt(deadlineBlocks, 10) || 0),
        ],
        depositUgnot
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transaction failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-obsidian-900 shadow-2xl shadow-emerald-950/40 overflow-hidden my-6">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-obsidian-850">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Fund New Milestone Escrow Pact</h2>
              <p className="text-xs text-slate-400">
                Client: <span className="font-mono text-emerald-300">{callerAddress.slice(0, 14)}…</span> · Atomic{' '}
                <code className="text-slate-300">ugnot</code> custody with zero-dust basis-point math
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span className="font-mono">{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Pact Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-700/80 bg-obsidian-950 px-3.5 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                placeholder="e.g. Onyx Telemetry Indexer & Audit"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Builder Address (g1...)</label>
              <input
                value={builder}
                onChange={(e) => setBuilder(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-700/80 bg-obsidian-950 px-3 py-2 font-mono text-xs text-emerald-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Spec Hash (SHA-256 / CID)</label>
              <input
                value={specHash}
                onChange={(e) => setSpecHash(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-700/80 bg-obsidian-950 px-3 py-2 font-mono text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Escrow Deposit (GNOT)</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.000001"
                  min="0.001"
                  value={gnotAmount}
                  onChange={(e) => setGnotAmount(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-700/80 bg-obsidian-950 px-3.5 py-2 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
                <span className="absolute right-3 top-2.5 text-xs font-mono text-emerald-400">
                  {depositUgnot.toLocaleString()} ugnot
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Deadline Window (Blocks)</label>
              <input
                type="number"
                min="10"
                max="10000000"
                value={deadlineBlocks}
                onChange={(e) => setDeadlineBlocks(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-700/80 bg-obsidian-950 px-3.5 py-2 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none tabular-nums"
              />
            </div>
          </div>

          {/* Milestones Builder */}
          <div className="rounded-xl border border-slate-800 bg-obsidian-950/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Milestone Schedule (`pactmath` Zero-Dust Split)
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Sum of shares must equal <code className="text-emerald-400">10,000 bps (100.00%)</code>
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-mono font-semibold ${
                  bpsSum === TOTAL_BPS
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                }`}
              >
                {bpsSum.toLocaleString()} / 10,000 bps
              </span>
            </div>

            <div className="space-y-2">
              {milestones.map((m, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-6">
                    <input
                      value={m.title}
                      onChange={(e) => {
                        const next = [...milestones];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setMilestones(next);
                      }}
                      placeholder={`Milestone #${idx + 1}`}
                      className="w-full rounded-lg border border-slate-800 bg-obsidian-900 px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      min="1"
                      max="10000"
                      value={m.bps}
                      onChange={(e) => {
                        const next = [...milestones];
                        next[idx] = { ...next[idx], bps: e.target.value };
                        setMilestones(next);
                      }}
                      className="w-full rounded-lg border border-slate-800 bg-obsidian-900 px-2.5 py-1.5 font-mono text-xs text-emerald-300 focus:border-emerald-500 focus:outline-none tabular-nums"
                    />
                  </div>
                  <div className="col-span-2 text-right font-mono text-[11px] text-slate-300 tabular-nums">
                    {splitPreview.payouts[idx] ? formatGNOT(splitPreview.payouts[idx]) : formatBPS(bpsList[idx] || 0)}
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={milestones.length <= 1}
                      onClick={() => handleRemoveMilestone(idx)}
                      className="p-1 text-slate-500 hover:text-rose-400 disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleAddMilestone}
              className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-medium"
            >
              <Plus className="w-3.5 h-3.5" /> Add Milestone Tranche
            </button>
          </div>

          {/* Arbiter Jury */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-slate-300">
                Independent Arbiter Jury CSV (odd count: 1 / 3 / 5 / 7)
              </label>
              <span className="text-[11px] font-mono text-slate-400">
                {arbiterList.length} arbiters · {Math.floor(arbiterList.length / 2) + 1}-of-{arbiterList.length} quorum
              </span>
            </div>
            <textarea
              rows={2}
              value={arbitersCSV}
              onChange={(e) => setArbitersCSV(e.target.value)}
              className="w-full rounded-lg border border-slate-700/80 bg-obsidian-950 px-3 py-2 font-mono text-[11px] text-slate-200 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Optional gnokey preview */}
          <div>
            <button
              type="button"
              onClick={() => setShowCli(!showCli)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-300 transition"
            >
              <Terminal className="w-3.5 h-3.5" />
              {showCli ? 'Hide' : 'Inspect'} exact `gnokey maketx call` payload
            </button>
            {showCli && (
              <pre className="mt-2 rounded-xl border border-slate-800 bg-black/70 p-3 text-[11px] font-mono text-emerald-300/90 overflow-x-auto leading-relaxed">
                {gnokeySnippet}
              </pre>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || bpsSum !== TOTAL_BPS || depositUgnot <= 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-obsidian-950 font-semibold text-xs shadow-lg shadow-emerald-500/20 transition"
            >
              <ShieldCheck className="w-4 h-4" />
              {mode === 'sandbox'
                ? `Lock ${formatGNOT(depositUgnot)} in Sandbox Escrow`
                : submitting
                  ? 'Signing in Adena…'
                  : `Sign & Lock ${formatGNOT(depositUgnot)} via Adena`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
