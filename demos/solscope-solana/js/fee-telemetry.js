// Deterministic Priority Fee percentile statistics and Solana tx cost calculator.

export function percentile(sortedNums, p) {
  if (!sortedNums.length) return 0;
  const idx = Math.min(sortedNums.length - 1, Math.max(0, Math.floor((p / 100) * (sortedNums.length - 1))));
  return sortedNums[idx];
}

export function summarizePriorityFees(recentFees, computeUnits = 200_000) {
  const entries = (Array.isArray(recentFees) ? recentFees : [])
    .filter((e) => e && Number.isFinite(Number(e.prioritizationFee)))
    .sort((a, b) => Number(a.slot || 0) - Number(b.slot || 0));

  const values = entries.map((e) => Math.max(0, Number(e.prioritizationFee)));
  const sorted = [...values].sort((a, b) => a - b);
  const nonZeroSorted = sorted.filter((v) => v > 0);

  const p25 = percentile(sorted, 25);
  const p50 = percentile(sorted, 50);
  const p75 = percentile(sorted, 75);
  const p90 = percentile(sorted, 90);
  const max = sorted.length ? sorted[sorted.length - 1] : 0;
  const nonZeroSlots = nonZeroSorted.length;
  const activeMedian = nonZeroSorted.length ? percentile(nonZeroSorted, 50) : 0;

  const cu = Math.max(1000, Math.min(1_400_000, Number(computeUnits) || 200_000));
  const estTotalLamports = (microLamportsPerCu) => 5000 + Math.ceil((cu * microLamportsPerCu) / 1_000_000);

  return {
    sampleSlots: entries.length,
    nonZeroSlots,
    p25,
    p50,
    p75,
    p90,
    activeMedian,
    max,
    computeUnits: cu,
    recommendedStandardLamports: estTotalLamports(p50),
    recommendedFastLamports: estTotalLamports(p90),
    recommendedStandardSol: Number((estTotalLamports(p50) / 1e9).toFixed(7)),
    recommendedFastSol: Number((estTotalLamports(p90) / 1e9).toFixed(7)),
    recentSeries: entries.slice(-60).map((e) => ({
      slot: Number(e.slot || 0),
      fee: Math.max(0, Number(e.prioritizationFee)),
    })),
  };
}
