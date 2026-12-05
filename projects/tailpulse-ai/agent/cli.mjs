#!/usr/bin/env node
/**
 * TailPulse AI — Command-Line Interface & Live Snapshot Generator
 *
 * Usage:
 *   node agent/cli.mjs radar
 *   node agent/cli.mjs inspect <solanaPoolOrMintAddress>
 *   node agent/cli.mjs wallet <solanaPublicKey>
 *   node agent/cli.mjs snapshot [outputPath]
 *
 * Attribution: Data by CoinGecko API (https://www.coingecko.com/en/api)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TailPulseAgent } from './pipeline.mjs';
import { round } from './scoring.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const CURATED_MAINNET_WALLETS = [
  {
    id: 'jupiter-router',
    label: 'Jupiter v6 Aggregator Vault',
    tag: 'DeFi Protocol Treasury',
    address: 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4',
    description: 'Real mainnet Solana protocol address holding diverse long-tail SPL fee & routing balances.',
  },
  {
    id: 'vines-ecosystem',
    label: 'Anatoly / Vines Ecosystem Wallet',
    tag: 'Solana Builder Wallet',
    address: 'vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg',
    description: 'Public Solana mainnet ecosystem wallet mixing USDC, native SOL, and long-tail SPL tokens.',
  },
  {
    id: 'active-longtail',
    label: 'High-Beta Long-Tail Collector',
    tag: 'Memecoin & Micro-Cap Heavy',
    address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
    description: 'Active Solana mainnet address with 70+ SPL tokens including pump.fun & thin-liquidity micro-caps.',
  },
];

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function cmdRadar(agent) {
  console.log('\n[TailPulse AI] Scanning live Solana long-tail pools (Data by CoinGecko API)...\n');
  const radar = await agent.scanLongTailRadar();
  console.log(`Regime (${radar.regimeSource}): ${radar.regime.label}`);
  console.log(`  SOL $${radar.regime.solPriceUsd} (${radar.regime.solChange24h}%) | DeFi avg ${radar.regime.defiAvg24h}% | RWA/Gold avg ${radar.regime.rwaAvg24h}%\n`);

  const rows = radar.pools.slice(0, 15).map((p) => ({
    Pool: p.name.slice(0, 20),
    DEX: p.dexId,
    Feed: p.feed,
    'Reserve $': Math.round(p.reserveUsd).toLocaleString(),
    'Vol24h $': Math.round(p.volumeUsd.h24).toLocaleString(),
    '24h %': `${round(p.priceChange.h24, 1)}%`,
    Score: `${p.evaluation.safetyScore}/100`,
    Verdict: p.evaluation.verdict,
    Flags: p.evaluation.redFlags.length,
  }));
  console.table(rows);
  console.log(`\nScanned ${radar.poolCount} unique Solana pools. Attribution: ${radar.attribution}`);
}

async function cmdInspect(agent, target) {
  if (!target) {
    const radar = await agent.scanLongTailRadar();
    target = radar.pools[0]?.poolAddress;
    console.log(`[TailPulse AI] No address specified — inspecting top trending Solana pool: ${target}\n`);
  }
  const dossier = await agent.inspectPool(target, {
    onStep: (s) => console.log(`  [Step ${s.step}/6 · ${s.latencyMs}ms] ${s.title} -> ${s.summary}`),
  });
  console.log('\n' + dossier.markdownReport + '\n');
}

async function cmdWallet(agent, walletAddress) {
  const addr = walletAddress || CURATED_MAINNET_WALLETS[0].address;
  console.log(`\n[TailPulse AI] Scanning Solana Mainnet Wallet ${addr} (Data by CoinGecko API)...\n`);
  const scan = await agent.scanSolanaWallet(addr);
  console.log(`Portfolio Value: $${scan.summary.totalValueUsd.toLocaleString()} | Safety Score: ${scan.summary.portfolioSafetyScore}/100 (${scan.summary.portfolioTier})`);
  console.log(`Long-Tail Exposure: ${scan.summary.longTailExposurePct}% | Thin-Book (<$50k liq): ${scan.summary.thinBookExposurePct}% | Critical Risk: ${scan.summary.criticalRiskExposurePct}%\n`);
  console.table(
    scan.holdings.slice(0, 15).map((h) => ({
      Symbol: h.symbol,
      Balance: h.balance,
      'Value $': h.valueUsd,
      'Pool Liq $': Math.round(h.reserveUsd).toLocaleString(),
      Score: `${h.safetyScore}/100`,
      Tier: h.riskTier,
    }))
  );
}

async function cmdSnapshot(agent, outPath) {
  const targetFile = outPath
    ? path.resolve(outPath)
    : path.join(ROOT, 'web', 'data', 'snapshot_data.json');
  console.log(`[TailPulse AI] Generating fresh live snapshot -> ${targetFile}`);

  const radar = await agent.scanLongTailRadar();
  console.log(`  Fetched ${radar.poolCount} live Solana pools (regime via ${radar.regimeSource})`);

  // Pre-build 4 real deep dossiers (top 2 trending + 1 high-score + 1 high-risk new pool)
  const sortedByScore = [...radar.pools].sort((a, b) => b.evaluation.safetyScore - a.evaluation.safetyScore);
  const newPools = radar.pools.filter((p) => p.feed === 'new');
  const inspectTargets = [];
  const addTarget = (p) => {
    if (p && !inspectTargets.some((x) => x.poolAddress === p.poolAddress)) {
      inspectTargets.push(p);
    }
  };
  addTarget(radar.pools[0]);
  addTarget(radar.pools[1]);
  addTarget(sortedByScore[0]);
  addTarget(newPools[0] || radar.pools[2]);

  const sampleDossiers = {};
  for (const p of inspectTargets) {
    try {
      await sleep(2600); // stay well under public GeckoTerminal 30 req/min limit
      const dossier = await agent.inspectPool(p.poolAddress, { preloadedPool: p });
      sampleDossiers[p.poolAddress] = dossier;
      console.log(`  Deep dossier built: ${p.name} -> ${dossier.evaluation.safetyScore}/100 (${dossier.evaluation.verdict})`);
    } catch (err) {
      console.warn(`  Warning: skipped deep dossier for ${p.name}: ${err.message}`);
    }
  }

  // Scan the 3 curated real Solana Mainnet wallets live via Solana RPC + GeckoTerminal
  const sampleWallets = [];
  for (const meta of CURATED_MAINNET_WALLETS) {
    try {
      await sleep(2600);
      const scan = await agent.scanSolanaWallet(meta.address);
      sampleWallets.push({ ...meta, scan });
      console.log(`  Wallet scanned: ${meta.label} -> ${scan.holdings.length} tokens, $${scan.summary.totalValueUsd}, score ${scan.summary.portfolioSafetyScore}/100`);
    } catch (err) {
      console.warn(`  Warning: wallet scan failed for ${meta.label}: ${err.message}`);
    }
  }

  // Also capture a real CoinGecko MCP tools/list metadata proof
  let mcpProof = null;
  try {
    const toolsRes = await agent.mcp.listTools();
    mcpProof = {
      endpoint: agent.mcp.endpoint,
      serverInfo: agent.mcp.serverInfo,
      tools: toolsRes.tools.map((t) => ({ name: t.name, description: (t.description || '').slice(0, 260) })),
      capturedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.warn(`  Warning: MCP tools/list skipped: ${err.message}`);
  }

  const snapshot = {
    schemaVersion: '1.0.0',
    generatedAt: new Date().toISOString(),
    attribution: radar.attribution,
    attributionUrl: radar.attributionUrl,
    regime: radar.regime,
    regimeSource: radar.regimeSource,
    mcpProof,
    pools: radar.pools,
    sampleDossiers,
    sampleWallets,
  };

  fs.mkdirSync(path.dirname(targetFile), { recursive: true });
  fs.writeFileSync(targetFile, JSON.stringify(snapshot, null, 2), 'utf8');
  console.log(`\nSnapshot written (${(fs.statSync(targetFile).size / 1024).toFixed(1)} KB) -> ${targetFile}`);
}

const [, , cmd = 'radar', arg1] = process.argv;
const agent = new TailPulseAgent();

try {
  if (cmd === 'radar') await cmdRadar(agent);
  else if (cmd === 'inspect') await cmdInspect(agent, arg1);
  else if (cmd === 'wallet') await cmdWallet(agent, arg1);
  else if (cmd === 'snapshot') await cmdSnapshot(agent, arg1);
  else {
    console.error(`Unknown command "${cmd}". Use: radar | inspect [address] | wallet [address] | snapshot [path]`);
    process.exit(1);
  }
} catch (err) {
  console.error(`[TailPulse AI Error] ${err.message}`);
  process.exit(1);
}
