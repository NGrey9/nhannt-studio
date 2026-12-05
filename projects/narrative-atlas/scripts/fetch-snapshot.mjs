/**
 * NarrativeAtlas — Live Data Snapshot Builder
 * Fetches fresh real-time market & on-chain Solana pool data from CoinGecko Public API v3
 * and GeckoTerminal Solana API v2 (100% keyless) and writes `web/data/snapshot_data.json`.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ATTRIBUTION,
  fetchCoinGeckoCategories,
  fetchSolanaEcosystemMarkets,
  fetchSolanaPoolOhlcv,
  fetchSolanaSurvivalSample,
} from '../analytics/coingecko-client.mjs';
import { analyzeSurvivalStudy, normalizePool } from '../analytics/survival-study.mjs';
import { TRACKED_NARRATIVES, analyzeNarrativeRotation } from '../analytics/narrative-rotation.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_PATH = path.join(ROOT, 'web', 'data', 'snapshot_data.json');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const apiKey = process.env.COINGECKO_PRO_API_KEY || process.env.COINGECKO_DEMO_API_KEY || '';
  const tier = process.env.COINGECKO_PRO_API_KEY ? 'pro' : 'demo';

  console.log('1/4 Fetching CoinGecko live categories...');
  const allCategories = await fetchCoinGeckoCategories({ apiKey, tier });
  const wantedIds = new Set([
    ...TRACKED_NARRATIVES.map((n) => n.id),
    'stablecoins',
    'layer-1',
    'liquid-staking',
    'solana-ecosystem',
  ]);
  const categories = allCategories
    .filter((c) => wantedIds.has(c.id))
    .map((c) => ({
      id: c.id,
      name: c.name,
      market_cap: c.market_cap,
      market_cap_change_24h: c.market_cap_change_24h,
      volume_24h: c.volume_24h,
      top_3_coins_id: c.top_3_coins_id,
      updated_at: c.updated_at,
    }));
  console.log(`   Captured ${categories.length} tracked categories from ${allCategories.length} total.`);

  await sleep(1600);
  console.log('2/4 Fetching CoinGecko Solana ecosystem market leaders...');
  const rawMarkets = await fetchSolanaEcosystemMarkets({ apiKey, tier, perPage: 20 });
  const solanaLeaders = rawMarkets.map((c) => ({
    id: c.id,
    symbol: c.symbol,
    name: c.name,
    current_price: c.current_price,
    market_cap: c.market_cap,
    total_volume: c.total_volume,
    price_change_percentage_24h: c.price_change_percentage_24h,
    price_change_percentage_7d_in_currency: c.price_change_percentage_7d_in_currency ?? null,
    image: c.image,
  }));
  console.log(`   Captured ${solanaLeaders.length} Solana ecosystem assets.`);

  await sleep(2200);
  console.log('3/4 Fetching cross-venue Solana DEX pools from GeckoTerminal v2...');
  const sample = await fetchSolanaSurvivalSample({
    paceMs: 2500,
    includeNewPages: [1, 2, 3],
    dexIds: ['pumpswap', 'raydium', 'raydium-clmm', 'meteora', 'meteora-damm-v2', 'orca'],
    onProgress: ({ step, total, source, totalPools }) => {
      console.log(`   [${step}/${total}] ${source} -> ${totalPools} unique Solana pools`);
    },
  });

  const nowMs = Date.now();
  const normalizedPools = sample.pools.map((p) => normalizePool(p, nowMs)).filter(Boolean);
  console.log(`   Total deduplicated Solana pools: ${normalizedPools.length}`);

  // Pick 4 featured diverse pools (Orca, Raydium, Meteora, PumpSwap) with solid reserves for 30D OHLCV embeds
  const pickVenuePool = (venue) =>
    normalizedPools
      .filter((p) => p.venue === venue && p.reserveUsd >= 25_000)
      .sort((a, b) => b.volume24h - a.volume24h)[0] ||
    normalizedPools.filter((p) => p.venue === venue).sort((a, b) => b.reserveUsd - a.reserveUsd)[0];

  const featuredCandidates = ['Orca', 'Raydium', 'Meteora', 'PumpSwap']
    .map((v) => pickVenuePool(v))
    .filter(Boolean);

  // Add a 5th interesting non-SOL/USDC pool if available
  const altPool = normalizedPools
    .filter(
      (p) =>
        p.reserveUsd >= 100_000 &&
        !/^SOL\s*\/\s*USDC/i.test(p.name) &&
        !featuredCandidates.some((f) => f.address === p.address),
    )
    .sort((a, b) => b.volume24h - a.volume24h)[0];
  if (altPool) featuredCandidates.push(altPool);

  console.log(`4/4 Fetching 30D OHLCV candles for ${featuredCandidates.length} featured Solana pools...`);
  const featuredOhlcv = {};
  for (let i = 0; i < featuredCandidates.length; i++) {
    const pool = featuredCandidates[i];
    await sleep(2800);
    try {
      const candles = await fetchSolanaPoolOhlcv(pool.address, { timeframe: 'day', limit: 30 });
      if (candles.length >= 2) {
        featuredOhlcv[pool.address] = {
          address: pool.address,
          name: pool.name,
          venue: pool.venue,
          dexId: pool.dexId,
          reserveUsd: pool.reserveUsd,
          volume24h: pool.volume24h,
          priceUsd: pool.priceUsd,
          priceChange24h: pool.priceChange24h,
          asOfIso: new Date().toISOString(),
          candles,
        };
        console.log(`   OHLCV ${pool.venue} ${pool.name} (${pool.address.slice(0, 8)}): ${candles.length} daily candles`);
      } else {
        console.log(`   OHLCV ${pool.venue} ${pool.name}: skipped (${candles.length} candles)`);
      }
    } catch (err) {
      console.warn(`   OHLCV failed for ${pool.name}: ${err.message}`);
    }
  }

  // Run verification summaries
  const survivalSummary = analyzeSurvivalStudy(normalizedPools, { nowMs });
  const narrativeSummary = analyzeNarrativeRotation(categories, { asOfIso: new Date(nowMs).toISOString() });

  const snapshot = {
    schemaVersion: 1,
    generatedAt: new Date(nowMs).toISOString(),
    attribution: ATTRIBUTION,
    sourceStats: sample.sourceStats,
    categories,
    solanaLeaders,
    pools: normalizedPools,
    featuredPools: Object.keys(featuredOhlcv),
    featuredOhlcv,
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, JSON.stringify(snapshot, null, 2), 'utf8');

  console.log('\n=== VERIFIED LIVE SNAPSHOT SUMMARY ===');
  console.log(`Saved: ${OUT_PATH}`);
  console.log(`Pools: ${survivalSummary.overall.poolCount} | <24h surv: ${survivalSummary.highlights.freshSurvivalPct}% | 30d+ surv: ${survivalSummary.highlights.matureSurvivalPct}%`);
  console.log(`Cohorts:`, survivalSummary.byCohort.map((c) => `${c.cohortId}: n=${c.poolCount} (${c.survivalRatePct}%)`).join(' | '));
  console.log(`Venues:`, survivalSummary.byVenue.map((v) => `${v.venue}: n=${v.poolCount} (${v.survivalRatePct}%)`).join(' | '));
  console.log(`Narratives: ${narrativeSummary.sectors.length} sectors | Share sum: ${narrativeSummary.shareSumPct}% | Regime: ${narrativeSummary.rotationRegime} (${narrativeSummary.rotationScore})`);
  console.log(`OHLCV series cached: ${Object.keys(featuredOhlcv).length}`);
}

main().catch((err) => {
  console.error('Snapshot build failed:', err);
  process.exit(1);
});
