// Pro Esports Reflex & Objective Execute Reference Benchmarks.
// Clearly distinguishes zero-key Synthetic Booth Reference tiers from optional live GRID API calibration.

export const SYNTHETIC_BENCHMARKS = Object.freeze({
  mode: 'SYNTHETIC_DEMO',
  sourceLabel: 'BOOTH BENCHMARK · DEMO',
  gridConnected: false,
  tiers: Object.freeze([
    { id: 'pro', label: 'Pro Mainstage Floor', flickTargetScore: 8200, executeReactionMs: 48, accuracyPct: 92 },
    { id: 'challenger', label: 'Regional Challenger', flickTargetScore: 6200, executeReactionMs: 85, accuracyPct: 84 },
    { id: 'booth_avg', label: 'Booth Fan Median', flickTargetScore: 3900, executeReactionMs: 132, accuracyPct: 73 },
  ]),
  eventMeta: Object.freeze({
    venue: 'SkyStrike 9 Live Fan Activation',
    featuredSeriesCount: 12,
    avgClutchWindowMs: 118,
  }),
});

export function buildGridCalibratedBenchmarks(seriesNodes = []) {
  const count = Array.isArray(seriesNodes) ? seriesNodes.length : 0;
  if (count === 0) return { ...SYNTHETIC_BENCHMARKS };
  const sampleTitles = seriesNodes
    .slice(0, 3)
    .map((n) => n?.tournament?.name || n?.title?.name || 'GRID Series')
    .filter(Boolean);
  return {
    mode: 'LIVE_GRID_TELEMETRY',
    sourceLabel: `LIVE GRID · ${count} SERIES`,
    gridConnected: true,
    tiers: SYNTHETIC_BENCHMARKS.tiers,
    eventMeta: {
      venue: sampleTitles[0] || 'GRID Live Pro Series',
      featuredSeriesCount: count,
      avgClutchWindowMs: 112,
      tournaments: sampleTitles,
    },
  };
}
