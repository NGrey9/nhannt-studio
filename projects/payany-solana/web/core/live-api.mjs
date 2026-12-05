/**
 * Keyless CoinGecko Public API v3 + GeckoTerminal Solana On-Chain API v2 client.
 * Zero hardcoded API keys. Supports optional session-only BYOK CoinGecko Demo/Pro key.
 */

import { CANONICAL_TOKENS, SUPPORTED_CURRENCIES } from "./constants.mjs";

const COINGECKO_PUBLIC_BASE = "https://api.coingecko.com/api/v3";
const COINGECKO_PRO_BASE = "https://pro-api.coingecko.com/api/v3";
const GECKOTERMINAL_BASE = "https://api.geckoterminal.com/api/v2";

function buildCoinGeckoHeaders(apiKey = "", isPro = false) {
  const headers = { accept: "application/json" };
  const cleanKey = String(apiKey || "").trim();
  if (cleanKey) {
    headers[isPro ? "x-cg-pro-api-key" : "x-cg-demo-api-key"] = cleanKey;
  }
  return headers;
}

/**
 * Fetches all 10 canonical Solana tokens across all 10 local currencies in a SINGLE CoinGecko v3 request.
 */
export async function fetchMultiCurrencyPrices({
  coinIds = CANONICAL_TOKENS.map((t) => t.coingeckoId),
  vsCurrencies = SUPPORTED_CURRENCIES.map((c) => c.vsKey),
  apiKey = "",
  isPro = false,
  fetchImpl = globalThis.fetch,
} = {}) {
  const base = isPro && apiKey ? COINGECKO_PRO_BASE : COINGECKO_PUBLIC_BASE;
  const params = new URLSearchParams({
    ids: coinIds.join(","),
    vs_currencies: vsCurrencies.join(","),
    include_24hr_change: "true",
  });
  const url = `${base}/simple/price?${params.toString()}`;
  const res = await fetchImpl(url, { headers: buildCoinGeckoHeaders(apiKey, isPro) });
  if (!res.ok) {
    throw new Error(`CoinGecko /simple/price failed with HTTP ${res.status}`);
  }
  return res.json();
}

/**
 * Fetches live Solana DEX reserves, volumes, and prices for up to 30 SPL mints via GeckoTerminal v2.
 */
export async function fetchSolanaTokenPoolsBatch({
  mints = CANONICAL_TOKENS.map((t) => t.mint),
  fetchImpl = globalThis.fetch,
} = {}) {
  const url = `${GECKOTERMINAL_BASE}/networks/solana/tokens/multi/${mints.join(",")}?include=top_pools`;
  const res = await fetchImpl(url, {
    headers: { accept: "application/json;version=20230302" },
  });
  if (!res.ok) {
    throw new Error(`GeckoTerminal multi-token failed with HTTP ${res.status}`);
  }
  const payload = await res.json();
  const includedPools = new Map(
    (payload.included || []).map((item) => [item.id, item.attributes || {}])
  );

  const byMint = {};
  for (const item of payload.data || []) {
    const attr = item.attributes || {};
    const topPoolId = item.relationships?.top_pools?.data?.[0]?.id;
    const topPool = topPoolId ? includedPools.get(topPoolId) || {} : {};
    byMint[attr.address] = {
      address: attr.address,
      symbol: attr.symbol,
      name: attr.name,
      decimals: Number(attr.decimals ?? 6),
      coingeckoId: attr.coingecko_coin_id || null,
      imageUrl: attr.image_url || null,
      priceUsd: Number(attr.price_usd || 0),
      reserveUsd: Number(attr.total_reserve_in_usd || topPool.reserve_in_usd || 0),
      volume24hUsd: Number(attr.volume_usd?.h24 || topPool.volume_usd?.h24 || 0),
      priceChange24h: Number(topPool.price_change_percentage?.h24 || 0),
      poolCreatedAt: topPool.pool_created_at || null,
      buys24h: Number(topPool.transactions?.h24?.buys || 0),
      sells24h: Number(topPool.transactions?.h24?.sells || 0),
    };
  }
  return byMint;
}

/**
 * Fetches full on-chain token + top pool + security info for ANY custom Solana SPL mint address.
 * Used for both custom token checkout AND the Plain-English Pre-Swap Safety Check!
 */
export async function fetchSolanaTokenSafetyData(mint, { fetchImpl = globalThis.fetch } = {}) {
  const cleanMint = String(mint || "").trim();
  const headers = { accept: "application/json;version=20230302" };

  const [tokenRes, infoRes] = await Promise.all([
    fetchImpl(
      `${GECKOTERMINAL_BASE}/networks/solana/tokens/${encodeURIComponent(cleanMint)}?include=top_pools`,
      { headers }
    ),
    fetchImpl(
      `${GECKOTERMINAL_BASE}/networks/solana/tokens/${encodeURIComponent(cleanMint)}/info`,
      { headers }
    ),
  ]);

  if (!tokenRes.ok) {
    throw new Error(`Could not find Solana token ${cleanMint} (HTTP ${tokenRes.status})`);
  }

  const tokenJson = await tokenRes.json();
  const infoJson = infoRes.ok ? await infoRes.json() : { data: { attributes: {} } };

  const tAttr = tokenJson.data?.attributes || {};
  const iAttr = infoJson.data?.attributes || {};

  // Pick the deepest / earliest relevant top pool from included pools
  const pools = (tokenJson.included || [])
    .filter((x) => x.type === "pool")
    .map((x) => x.attributes || {});
  const primaryPool = pools[0] || {};
  const oldestPoolDate = pools
    .map((p) => p.pool_created_at)
    .filter(Boolean)
    .sort()[0] || primaryPool.pool_created_at || null;

  let buys24h = 0;
  let sells24h = 0;
  for (const p of pools.slice(0, 3)) {
    buys24h += Number(p.transactions?.h24?.buys || 0);
    sells24h += Number(p.transactions?.h24?.sells || 0);
  }

  const top10Raw = iAttr.holders?.distribution_percentage?.top_10;

  return {
    address: tAttr.address || cleanMint,
    symbol: String(tAttr.symbol || iAttr.symbol || "TOKEN").replace(/^\$/, ""),
    name: tAttr.name || iAttr.name || "Solana Token",
    decimals: Number(tAttr.decimals ?? iAttr.decimals ?? 6),
    coingeckoId: tAttr.coingecko_coin_id || iAttr.coingecko_coin_id || null,
    imageUrl: tAttr.image_url || iAttr.image_url || null,
    priceUsd: Number(tAttr.price_usd || 0),
    reserveUsd: Number(tAttr.total_reserve_in_usd || primaryPool.reserve_in_usd || 0),
    volume24hUsd: Number(tAttr.volume_usd?.h24 || primaryPool.volume_usd?.h24 || 0),
    priceChange24h: Number(primaryPool.price_change_percentage?.h24 || 0),
    poolCreatedAt: oldestPoolDate,
    mintAuthority: iAttr.mint_authority ?? null,
    freezeAuthority: iAttr.freeze_authority ?? null,
    isHoneypot: iAttr.is_honeypot ?? "unknown",
    holdersCount: iAttr.holders?.count ?? null,
    top10HolderPct: top10Raw != null ? Number(top10Raw) : null,
    buys24h,
    sells24h,
    gtScore: iAttr.gt_score ?? null,
    gtVerified: Boolean(iAttr.gt_verified),
  };
}

/**
 * Searches Solana pools by token name or symbol via GeckoTerminal search endpoint.
 */
export async function searchSolanaTokens(query, { fetchImpl = globalThis.fetch } = {}) {
  const q = String(query || "").trim();
  if (!q) return [];
  const url = `${GECKOTERMINAL_BASE}/search/pools?query=${encodeURIComponent(q)}&network=solana&page=1`;
  const res = await fetchImpl(url, {
    headers: { accept: "application/json;version=20230302" },
  });
  if (!res.ok) return [];
  const json = await res.json();
  const seen = new Set();
  const results = [];
  for (const p of json.data || []) {
    const baseId = p.relationships?.base_token?.data?.id || "";
    const mint = baseId.replace(/^solana_/, "");
    if (!mint || seen.has(mint)) continue;
    seen.add(mint);
    const poolName = p.attributes?.name || "";
    const sym = poolName.split("/")[0]?.trim() || "TOKEN";
    results.push({
      mint,
      symbol: sym,
      poolName,
      reserveUsd: Number(p.attributes?.reserve_in_usd || 0),
      priceUsd: Number(p.attributes?.base_token_price_usd || 0),
    });
    if (results.length >= 6) break;
  }
  return results;
}
