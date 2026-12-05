/**
 * NarrativeAtlas — Keyless & Optional-BYOK CoinGecko + GeckoTerminal Client
 * Runs 100% keyless via CoinGecko Public API v3 and GeckoTerminal Solana API v2.
 * Optional Demo/Pro API keys are held strictly in memory and never persisted.
 *
 * Attribution: Data by CoinGecko API (https://www.coingecko.com/en/api)
 */

export const COINGECKO_PUBLIC_BASE = 'https://api.coingecko.com/api/v3';
export const COINGECKO_PRO_BASE = 'https://pro-api.coingecko.com/api/v3';
export const GECKOTERMINAL_BASE = 'https://api.geckoterminal.com/api/v2';

export const ATTRIBUTION = Object.freeze({
  label: 'Data by CoinGecko API',
  url: 'https://www.coingecko.com/en/api',
});

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildCoinGeckoHeaders(apiKey, tier = 'demo') {
  const headers = { Accept: 'application/json' };
  if (apiKey && typeof apiKey === 'string' && apiKey.trim()) {
    const clean = apiKey.trim();
    if (tier === 'pro') {
      headers['x-cg-pro-api-key'] = clean;
    } else {
      headers['x-cg-demo-api-key'] = clean;
    }
  }
  return headers;
}

export async function fetchJsonWithRetry(
  url,
  { headers = { Accept: 'application/json' }, retries = 2, retryDelayMs = 2400, timeoutMs = 15000, fetchImpl = globalThis.fetch } = {},
) {
  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetchImpl(url, {
        headers,
        signal: controller ? controller.signal : undefined,
      });
      if (timer) clearTimeout(timer);

      if (res.status === 429 && attempt < retries) {
        const retryAfter = Number(res.headers?.get?.('retry-after') || 0);
        const waitMs = retryAfter > 0 ? retryAfter * 1000 : retryDelayMs * (attempt + 1);
        await sleep(Math.min(waitMs, 10000));
        continue;
      }

      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return await res.json();
    } catch (err) {
      if (timer) clearTimeout(timer);
      lastError = err;
      if (attempt < retries) {
        await sleep(retryDelayMs * (attempt + 1));
      }
    }
  }
  throw lastError || new Error(`Request failed for ${url}`);
}

export async function fetchCoinGeckoCategories({ apiKey = '', tier = 'demo', fetchImpl = globalThis.fetch } = {}) {
  const base = apiKey && tier === 'pro' ? COINGECKO_PRO_BASE : COINGECKO_PUBLIC_BASE;
  const url = `${base}/coins/categories?order=market_cap_desc`;
  const data = await fetchJsonWithRetry(url, {
    headers: buildCoinGeckoHeaders(apiKey, tier),
    fetchImpl,
  });
  if (!Array.isArray(data)) {
    throw new Error('Unexpected CoinGecko categories payload');
  }
  return data;
}

export async function fetchSolanaEcosystemMarkets({
  apiKey = '',
  tier = 'demo',
  perPage = 20,
  fetchImpl = globalThis.fetch,
} = {}) {
  const base = apiKey && tier === 'pro' ? COINGECKO_PRO_BASE : COINGECKO_PUBLIC_BASE;
  const url = `${base}/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=${perPage}&page=1&price_change_percentage=24h,7d`;
  const data = await fetchJsonWithRetry(url, {
    headers: buildCoinGeckoHeaders(apiKey, tier),
    fetchImpl,
  });
  if (!Array.isArray(data)) {
    throw new Error('Unexpected CoinGecko markets payload');
  }
  return data;
}

export async function fetchCoinMarketChart(
  coinId = 'solana',
  { days = 30, apiKey = '', tier = 'demo', fetchImpl = globalThis.fetch } = {},
) {
  const base = apiKey && tier === 'pro' ? COINGECKO_PRO_BASE : COINGECKO_PUBLIC_BASE;
  const url = `${base}/coins/${encodeURIComponent(coinId)}/market_chart?vs_currency=usd&days=${days}`;
  return fetchJsonWithRetry(url, {
    headers: buildCoinGeckoHeaders(apiKey, tier),
    fetchImpl,
  });
}

export async function fetchSolanaNewPools({ page = 1, fetchImpl = globalThis.fetch } = {}) {
  const url = `${GECKOTERMINAL_BASE}/networks/solana/new_pools?page=${page}`;
  const json = await fetchJsonWithRetry(url, { fetchImpl });
  return Array.isArray(json?.data) ? json.data : [];
}

export async function fetchSolanaTrendingPools({ page = 1, fetchImpl = globalThis.fetch } = {}) {
  const url = `${GECKOTERMINAL_BASE}/networks/solana/trending_pools?page=${page}`;
  const json = await fetchJsonWithRetry(url, { fetchImpl });
  return Array.isArray(json?.data) ? json.data : [];
}

export async function fetchSolanaDexPools(dexId, { page = 1, fetchImpl = globalThis.fetch } = {}) {
  const url = `${GECKOTERMINAL_BASE}/networks/solana/dexes/${encodeURIComponent(dexId)}/pools?page=${page}`;
  const json = await fetchJsonWithRetry(url, { fetchImpl });
  return Array.isArray(json?.data) ? json.data : [];
}

export async function fetchSolanaPoolDetail(poolAddress, { fetchImpl = globalThis.fetch } = {}) {
  const url = `${GECKOTERMINAL_BASE}/networks/solana/pools/${encodeURIComponent(poolAddress)}`;
  const json = await fetchJsonWithRetry(url, { fetchImpl });
  return json?.data || null;
}

export async function fetchSolanaPoolOhlcv(
  poolAddress,
  { timeframe = 'day', limit = 30, fetchImpl = globalThis.fetch } = {},
) {
  const url = `${GECKOTERMINAL_BASE}/networks/solana/pools/${encodeURIComponent(poolAddress)}/ohlcv/${encodeURIComponent(timeframe)}?limit=${limit}`;
  const json = await fetchJsonWithRetry(url, { fetchImpl });
  const rawList = json?.data?.attributes?.ohlcv_list;
  if (!Array.isArray(rawList)) return [];
  // GeckoTerminal returns newest-first [timestamp, open, high, low, close, volume]
  return rawList
    .map(([ts, o, h, l, c, v]) => ({
      timestamp: Number(ts) * 1000,
      open: Number(o),
      high: Number(h),
      low: Number(l),
      close: Number(c),
      volume: Number(v),
    }))
    .filter((candle) => Number.isFinite(candle.timestamp) && Number.isFinite(candle.close))
    .sort((a, b) => a.timestamp - b.timestamp);
}

/**
 * Collects a balanced, deduplicated cross-venue Solana pool sample spanning
 * fresh launchpad listings (<24h), trending pools, and established DEX venues.
 */
export async function fetchSolanaSurvivalSample({
  paceMs = 1800,
  includeNewPages = [1, 2],
  dexIds = ['pumpswap', 'raydium', 'raydium-clmm', 'meteora', 'orca'],
  fetchImpl = globalThis.fetch,
  onProgress = null,
} = {}) {
  const byAddress = new Map();
  const tasks = [
    ...includeNewPages.map((page) => ({
      label: `new_pools p${page}`,
      run: () => fetchSolanaNewPools({ page, fetchImpl }),
    })),
    {
      label: 'trending_pools',
      run: () => fetchSolanaTrendingPools({ page: 1, fetchImpl }),
    },
    ...dexIds.map((dexId) => ({
      label: `dex:${dexId}`,
      run: () => fetchSolanaDexPools(dexId, { page: 1, fetchImpl }),
    })),
  ];

  const sourceStats = [];

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    if (i > 0 && paceMs > 0) await sleep(paceMs);
    try {
      const items = await task.run();
      let added = 0;
      for (const item of items) {
        const addr = item?.attributes?.address || item?.id;
        if (!addr) continue;
        if (!byAddress.has(addr)) {
          byAddress.set(addr, item);
          added++;
        }
      }
      sourceStats.push({ source: task.label, fetched: items.length, added, ok: true });
      if (onProgress) onProgress({ step: i + 1, total: tasks.length, source: task.label, totalPools: byAddress.size });
    } catch (err) {
      sourceStats.push({ source: task.label, fetched: 0, added: 0, ok: false, error: err.message });
    }
  }

  return {
    pools: Array.from(byAddress.values()),
    sourceStats,
    fetchedAt: new Date().toISOString(),
  };
}
