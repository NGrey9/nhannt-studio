#!/usr/bin/env node
/**
 * Fetches a fresh, 100% live-verified snapshot from GeckoTerminal Solana API v2
 * and CoinGecko Public API v3 into web/snapshot_data.json.
 *
 * Pass `--fill-missing` to top up any rate-limited items without re-fetching
 * already-populated pools or market charts.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  RangeForgeDataClient,
  CANONICAL_SOLANA_TOKENS,
  RWA_HEDGE_ASSETS,
} from '../engine/data-client.mjs';
import { assessPoolHygiene } from '../engine/cross-asset.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outPath = path.join(rootDir, 'web', 'snapshot_data.json');
const fillMissing = process.argv.includes('--fill-missing');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const gtClient = new RangeForgeDataClient({
  demoApiKey: process.env.COINGECKO_DEMO_API_KEY || '',
  proApiKey: process.env.COINGECKO_PRO_API_KEY || '',
  minIntervalMs: 2600,
});

const cgClient = new RangeForgeDataClient({
  demoApiKey: process.env.COINGECKO_DEMO_API_KEY || '',
  proApiKey: process.env.COINGECKO_PRO_API_KEY || '',
  minIntervalMs: process.env.COINGECKO_DEMO_API_KEY || process.env.COINGECKO_PRO_API_KEY ? 1500 : 13500,
});

const CANONICAL_QUOTES = new Set(['SOL', 'USDC', 'USDT', 'JITOSOL', 'MSOL']);

function isCanonicalPair(poolName = '') {
  const parts = poolName.toUpperCase().replace(/\d+(?:\.\d+)?%/g, '').split('/').map((s) => s.trim());
  if (parts.length !== 2) return false;
  const known = new Set([...CANONICAL_SOLANA_TOKENS.map((t) => t.symbol.toUpperCase()), ...CANONICAL_QUOTES, 'WETH', 'WBTC', 'BONK']);
  return known.has(parts[0]) && known.has(parts[1]);
}

async function main() {
  let existing = {};
  if (fillMissing) {
    try {
      existing = JSON.parse(await fs.readFile(outPath, 'utf8'));
      console.log('[RangeForge] Loaded existing snapshot for incremental --fill-missing.');
    } catch {
      existing = {};
    }
  }

  const poolsByToken = { ...(existing.poolsByToken || {}) };
  const ohlcvHour = { ...(existing.ohlcvHour || {}) };
  const ohlcvDay = { ...(existing.ohlcvDay || {}) };
  const rwaSeries = { ...(existing.rwaSeries || {}) };
  let simplePrices = existing.simplePrices || {};
  let trendingPools = existing.trendingPools || [];

  for (const tok of CANONICAL_SOLANA_TOKENS) {
    if (fillMissing && Array.isArray(poolsByToken[tok.symbol]) && poolsByToken[tok.symbol].length >= 3) {
      continue;
    }
    try {
      console.log(`  -> Fetching top Solana pools for ${tok.symbol}...`);
      const pools = await gtClient.fetchTokenPools(tok.mint, {
        sort: 'h24_volume_usd_desc',
        page: 1,
      });
      const clean = [];
      const flagged = [];
      for (const p of pools) {
        const h = assessPoolHygiene(p);
        if (h.suspicious) flagged.push(p);
        else clean.push(p);
      }
      poolsByToken[tok.symbol] = [...clean.slice(0, 10), ...flagged.slice(0, 2)];
    } catch (err) {
      console.warn(`  !! Failed pools for ${tok.symbol}:`, err.message);
      poolsByToken[tok.symbol] = poolsByToken[tok.symbol] || [];
    }
  }

  // Ensure a canonical Meteora SOL/USDC pool is also included if present on Solana
  const solPools = poolsByToken.SOL || [];
  if (!solPools.some((p) => p.dex === 'meteora' && p.name.toUpperCase().includes('SOL') && p.name.toUpperCase().includes('USDC'))) {
    try {
      console.log('  -> Looking up canonical Meteora DLMM SOL/USDC pool...');
      // Canonical Meteora DLMM SOL/USDC pool: BGm1tav58oGcsQJehL9WXBFXF7D27vZsKefj4xJKD5Y or 5rCf1DM8LjKTw4YqhnoLcngyZYeNnQqztScTogYHAS6
      const meteoraCandidates = [
        '5rCf1DM8LjKTw4YqhnoLcngyZYeNnQqztScTogYHAS6',
        'BGm1tav58oGcsQJehL9WXBFXF7D27vZsKefj4xJKD5Y',
      ];
      for (const addr of meteoraCandidates) {
        try {
          const mp = await gtClient.fetchPoolByAddress(addr);
          if (mp && mp.tvlUsd > 25000) {
            solPools.push(mp);
            console.log(`     Added Meteora ${mp.name} (TVL $${Math.round(mp.tvlUsd).toLocaleString()}, 24h Vol $${Math.round(mp.volume24hUsd).toLocaleString()})`);
            break;
          }
        } catch {
          // Try next candidate
        }
      }
      poolsByToken.SOL = solPools;
    } catch {
      // Optional enrichment
    }
  }

  // Build curated canonical featured pools across Orca, Raydium CLMM, Meteora, Raydium
  const featuredMap = new Map();
  for (const tok of CANONICAL_SOLANA_TOKENS) {
    const list = (poolsByToken[tok.symbol] || []).filter(
      (p) => !assessPoolHygiene(p).suspicious && isCanonicalPair(p.name)
    );
    const seenDex = new Set();
    let count = 0;
    for (const p of list) {
      if (count >= (tok.symbol === 'SOL' ? 3 : 2)) break;
      if (seenDex.has(p.dex) && list.some((x) => !seenDex.has(x.dex))) continue;
      seenDex.add(p.dex);
      featuredMap.set(p.address, { ...p, tokenSymbol: tok.symbol });
      count++;
    }
  }
  const featuredPools = Array.from(featuredMap.values()).sort(
    (a, b) => b.volume24hUsd - a.volume24hUsd
  );

  // Fetch OHLCV for any featured pool missing candles
  for (let i = 0; i < featuredPools.length; i++) {
    const p = featuredPools[i];
    if (!ohlcvHour[p.address] || ohlcvHour[p.address].length < 12) {
      try {
        console.log(`  -> Fetching 7D hourly OHLCV for ${p.name} [${p.dex}]...`);
        const h = await gtClient.fetchPoolOhlcv(p.address, {
          timeframe: 'hour',
          aggregate: 1,
          limit: 168,
        });
        if (h.ohlcvList.length >= 12) ohlcvHour[p.address] = h.ohlcvList;
      } catch (err) {
        console.warn(`  !! Failed hourly OHLCV for ${p.address}:`, err.message);
      }
    }
    if (i < 6 && (!ohlcvDay[p.address] || ohlcvDay[p.address].length < 7)) {
      try {
        console.log(`  -> Fetching 30D daily OHLCV for ${p.name} [${p.dex}]...`);
        const d = await gtClient.fetchPoolOhlcv(p.address, {
          timeframe: 'day',
          aggregate: 1,
          limit: 30,
        });
        if (d.ohlcvList.length >= 7) ohlcvDay[p.address] = d.ohlcvList;
      } catch (err) {
        console.warn(`  !! Failed daily OHLCV for ${p.address}:`, err.message);
      }
    }
  }

  // Refresh simple prices if missing
  if (!simplePrices || Object.keys(simplePrices).length < RWA_HEDGE_ASSETS.length) {
    try {
      simplePrices = await cgClient.fetchSimplePrices(
        RWA_HEDGE_ASSETS.map((a) => a.coingeckoId)
      );
    } catch (err) {
      console.warn('  !! Failed simple prices:', err.message);
    }
  }

  // Fetch any missing 30D CoinGecko market charts politely
  for (const asset of RWA_HEDGE_ASSETS) {
    if (fillMissing && Array.isArray(rwaSeries[asset.symbol]) && rwaSeries[asset.symbol].length >= 15) {
      continue;
    }
    try {
      console.log(`  -> Fetching 30D CoinGecko market_chart for ${asset.symbol} (${asset.coingeckoId})...`);
      const prices = await cgClient.fetchCoinMarketChart(asset.coingeckoId, { days: 30 });
      if (prices.length >= 10) {
        const byDay = new Map();
        for (const [ts, px] of prices) {
          byDay.set(new Date(ts).toISOString().slice(0, 10), [ts, px]);
        }
        rwaSeries[asset.symbol] = Array.from(byDay.values()).sort((a, b) => a[0] - b[0]);
      }
    } catch (err) {
      console.warn(`  !! Failed CoinGecko chart for ${asset.symbol}:`, err.message);
      await sleep(15000);
    }
  }

  const snapshot = {
    generatedAt: new Date().toISOString(),
    source: 'CoinGecko API v3 & GeckoTerminal Solana On-Chain API v2',
    attribution: 'Data by CoinGecko API',
    tokens: CANONICAL_SOLANA_TOKENS,
    rwaAssets: RWA_HEDGE_ASSETS,
    simplePrices,
    featuredPools: featuredPools.filter((p) => ohlcvHour[p.address]?.length >= 12),
    poolsByToken,
    trendingPools,
    ohlcvHour,
    ohlcvDay,
    rwaSeries,
  };

  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(snapshot, null, 2), 'utf8');

  console.log('\n[RangeForge] Snapshot complete ->', outPath);
  console.log('  Featured canonical pools:', snapshot.featuredPools.map((p) => `${p.name} [${p.dex}]`).join(', '));
  console.log('  Hourly OHLCV pools:', Object.keys(ohlcvHour).length);
  console.log('  Daily OHLCV pools:', Object.keys(ohlcvDay).length);
  console.log('  RWA/Crypto 30D assets:', Object.keys(rwaSeries).join(', '));
}

main().catch((err) => {
  console.error('[RangeForge] Snapshot fetch failed:', err);
  process.exit(1);
});
