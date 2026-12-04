import React, { useEffect, useState } from 'react';
import { FileCode2, RefreshCw, Activity, Copy, Check, Globe } from 'lucide-react';
import { type ChainEvent, type SandboxState, renderSandboxMarkdown } from '../lib/sandboxEngine';
import { queryVmRender } from '../lib/gnoRpc';

interface Props {
  mode: 'sandbox' | 'live';
  rpcUrl: string;
  realmPath: string;
  sandboxState: SandboxState;
  events: ChainEvent[];
}

const ROUTES = [
  { label: 'Dashboard ("")', route: '' },
  { label: '?view=pacts', route: '?view=pacts' },
  { label: '?view=pact&id=1', route: '?view=pact&id=1' },
  { label: '?view=pact&id=2', route: '?view=pact&id=2' },
  { label: '?view=builders', route: '?view=builders' },
  { label: '?view=disputes', route: '?view=disputes' },
  { label: '?view=stats', route: '?view=stats' },
];

export const RenderInspector: React.FC<Props> = ({
  mode,
  rpcUrl,
  realmPath,
  sandboxState,
  events,
}) => {
  const [route, setRoute] = useState('?view=stats');
  const [liveMd, setLiveMd] = useState<string>('');
  const [liveErr, setLiveErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchLive = async (r: string) => {
    setLoading(true);
    setLiveErr(null);
    const res = await queryVmRender(rpcUrl, realmPath, r);
    if (res.data) {
      setLiveMd(res.data);
    } else {
      setLiveMd('');
      setLiveErr(res.error || 'No Render() data returned');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (mode === 'live') {
      void fetchLive(route);
    }
  }, [mode, rpcUrl, realmPath, route]);

  const markdownOutput =
    mode === 'sandbox' ? renderSandboxMarkdown(sandboxState, route) : liveMd;

  const handleCopy = () => {
    void navigator.clipboard.writeText(markdownOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left 8 cols: gnoweb Render() Output */}
      <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-obsidian-900 overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-slate-800 bg-obsidian-850 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-4 h-4 text-emerald-400" />
            <div>
              <h3 className="text-sm font-semibold text-white">
                On-Chain <code className="text-emerald-300">Render(path)</code> Output
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                {mode === 'live'
                  ? `abci_query vm/qrender → ${realmPath}:${route}`
                  : `Sandbox 1:1 mirror of contracts/r/escrow/render.gno → Render("${route}")`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {mode === 'live' && (
              <button
                type="button"
                onClick={() => void fetchLive(route)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-slate-300 hover:border-emerald-500 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Re-query RPC
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-slate-700 text-xs text-slate-300 hover:border-emerald-500 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy MD'}
            </button>
          </div>
        </div>

        {/* Route selector pills */}
        <div className="px-5 py-3 border-b border-slate-800/80 bg-obsidian-950/60 flex flex-wrap gap-2">
          {ROUTES.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => setRoute(item.route)}
              className={`px-3 py-1.5 rounded-lg font-mono text-[11px] border transition ${
                route === item.route
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200 font-semibold'
                  : 'bg-obsidian-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Markdown Output */}
        <div className="p-5 flex-1 bg-obsidian-950/90">
          {mode === 'live' && liveErr ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200 space-y-2">
              <div className="font-semibold flex items-center gap-2">
                <Globe className="w-4 h-4 text-amber-400" />
                Live RPC Query Info ({rpcUrl})
              </div>
              <p className="font-mono text-[11px] text-amber-100/90 whitespace-pre-wrap">{liveErr}</p>
              <p className="text-slate-300">
                Live Onyx Testnet realm is deployed at{' '}
                <a
                  href="https://onyx.testnets.gno.land/r/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/escrow"
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-300 underline hover:text-emerald-200"
                >
                  gno.land/r/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/escrow
                </a>
                . Click <strong>Re-query RPC</strong> or switch back to <strong>Sandbox Mode</strong> for instant
                interactive testing!
              </p>
            </div>
          ) : (
            <pre className="font-mono text-xs text-emerald-100/90 whitespace-pre-wrap leading-relaxed overflow-x-auto">
              {markdownOutput || (loading ? 'Querying vm/qrender…' : 'Empty output')}
            </pre>
          )}
        </div>
      </div>

      {/* Right 4 cols: Live chain.Emit Event Log */}
      <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-obsidian-900 overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-slate-800 bg-obsidian-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">
              <code className="text-emerald-300">chain.Emit</code> Event Feed
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">{events.length} events</span>
        </div>

        <div className="p-4 space-y-2.5 max-h-[540px] overflow-y-auto">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="rounded-xl border border-slate-800/90 bg-obsidian-950/80 p-3 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold ${
                    ev.type.includes('Dispute')
                      ? 'bg-amber-500/15 text-amber-300'
                      : ev.type.includes('Refund')
                        ? 'bg-sky-500/15 text-sky-300'
                        : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  {ev.type}
                </span>
                <span className="font-mono text-[10px] text-slate-500">
                  Block #{ev.height.toLocaleString()}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-0.5 text-[11px] font-mono text-slate-400">
                {Object.entries(ev.attrs).map(([k, v]) => (
                  <div key={k} className="truncate">
                    <span className="text-slate-500">{k}:</span>{' '}
                    <span className="text-slate-200">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
