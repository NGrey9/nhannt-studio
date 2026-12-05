import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CANONICAL_TOKENS,
  TOKEN_MAP,
  COINGECKO_ATTRIBUTION,
} from "../core/constants.mjs";
import {
  fetchMultiCurrencyPrices,
  fetchSolanaTokenPoolsBatch,
  fetchSolanaTokenSafetyData,
} from "../core/live-api.mjs";
import { evaluatePlainEnglishCheck } from "../core/plain-check.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outPath = join(root, "web", "snapshot_data.json");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withRetry(fn, label, attempts = 4) {
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === attempts - 1) throw err;
      const waitMs = 3500 * (i + 1);
      console.log(`  [${label}] retrying in ${waitMs}ms (${err.message})`);
      await sleep(waitMs);
    }
  }
}

async function pickRealNewRiskyMint() {
  return withRetry(async () => {
    const res = await fetch(
      "https://api.geckoterminal.com/api/v2/networks/solana/new_pools?page=1",
      { headers: { accept: "application/json;version=20230302" } }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    for (const pool of json.data || []) {
      const reserve = Number(pool.attributes?.reserve_in_usd || 0);
      const baseId = pool.relationships?.base_token?.data?.id || "";
      const mint = baseId.replace(/^solana_/, "");
      if (mint && reserve > 1000 && reserve < 40000) {
        return mint;
      }
    }
    return null;
  }, "new_pools").catch(() => null);
}

async function main() {
  console.log("Fetching live CoinGecko v3 multi-currency prices (10 currencies x 10 tokens)...");
  const pricesByCoinId = await withRetry(() => fetchMultiCurrencyPrices(), "CoinGecko simple/price");

  await sleep(1500);
  console.log("Fetching live GeckoTerminal Solana pool reserves & volume...");
  const poolMetricsByMint = await withRetry(
    () => fetchSolanaTokenPoolsBatch(),
    "GeckoTerminal multi-token"
  );

  await sleep(2000);
  const riskyMint = await pickRealNewRiskyMint();

  const sampleMints = [
    { mint: TOKEN_MAP.USDC.mint, tag: "Digital Dollar" },
    { mint: TOKEN_MAP.USDY.mint, tag: "Yield Dollar" },
    { mint: TOKEN_MAP.JUP.mint, tag: "Popular Ecosystem" },
    { mint: TOKEN_MAP.PAXG.mint, tag: "Tokenized Gold" },
    { mint: TOKEN_MAP.BONK.mint, tag: "Community Meme" },
  ];
  if (riskyMint) {
    sampleMints.push({ mint: riskyMint, tag: "Brand-New Launch" });
  }

  const precheckedCoins = [];
  for (const item of sampleMints) {
    await sleep(2600);
    try {
      const raw = await withRetry(
        () => fetchSolanaTokenSafetyData(item.mint),
        `safety:${item.tag}`
      );
      const canonical = CANONICAL_TOKENS.find((t) => t.mint === item.mint);
      const report = evaluatePlainEnglishCheck({
        ...raw,
        isStablecoin: canonical?.isStable || false,
      });
      precheckedCoins.push({
        tag: item.tag,
        raw,
        report,
      });
      console.log(
        `  Checked ${report.symbol} (${item.tag}): ${report.verdict.badge} | reserve=$${Math.round(report.reserveUsd).toLocaleString()} | age=${report.ageLabel}`
      );
    } catch (err) {
      console.warn(`  Skipped ${item.mint}:`, err.message);
    }
  }

  const snapshot = {
    generatedAt: new Date().toISOString(),
    attribution: COINGECKO_ATTRIBUTION,
    pricesByCoinId,
    poolMetricsByMint,
    precheckedCoins,
  };

  mkdirSync(join(root, "web"), { recursive: true });
  writeFileSync(outPath, JSON.stringify(snapshot, null, 2));
  console.log(`Wrote live snapshot to ${outPath} (${precheckedCoins.length} pre-checked coins)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
