/**
 * RangeForge LP — Keyless CoinGecko v3 & GeckoTerminal Solana v2 Data Client
 *
 * Zero hardcoded API keys. Uses public endpoints by default and accepts optional
 * in-memory BYOK CoinGecko Demo/Pro keys (from env vars in Node or session-only
 * input in the browser). Includes polite pacing, HTTP 429 exponential backoff,
 * and in-memory TTL caching.
 */

const GECKOTERMINAL_BASE = 'https://api.geckoterminal.com/api/v2';
const COINGECKO_PUBLIC_BASE = 'https://api.coingecko.com/api/v3';
const COINGECKO_PRO_BASE = 'https://pro-api.coingecko.com/api/v3';

export const CANONICAL_SOLANA_TOKENS = [
  {
    symbol: 'SOL',
    name: 'Solana',
    mint: 'So11111111111111111111111111111111111111112',
    coingeckoId: 'solana',
    category: 'L1',
  },
  {
    symbol: 'JUP',
    name: 'Jupiter',
    mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
    coingeckoId: 'jupiter-exchange-solana',
    category: 'DeFi',
  },
  {
    symbol: 'RAY',
    name: 'Raydium',
    mint: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R',
    coingeckoId: 'raydium',
    category: 'DEX',
  },
  {
    symbol: 'BONK',
    name: 'Bonk',
    mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
    coingeckoId: 'bonk',
    category: 'Meme',
  },
  {
    symbol: 'JTO',
    name: 'Jito',
    mint: 'jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL',
    coingeckoId: 'jito-governance-token',
    category: 'LST/MEV',
  },
  {
    symbol: 'ORCA',
    name: 'Orca',
    mint: 'orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE',
    coingeckoId: 'orca',
    category: 'DEX',
  },
];

export const RWA_HEDGE_ASSETS = [
  { symbol: 'SOL', name: 'Solana', coingeckoId: 'solana', assetClass: 'Solana L1' },
  { symbol: 'JUP', name: 'Jupiter', coingeckoId: 'jupiter-exchange-solana', assetClass: 'Solana DeFi' },
  { symbol: 'RAY', name: 'Raydium', coingeckoId: 'raydium', assetClass: 'Solana DEX' },
  { symbol: 'BONK', name: 'Bonk', coingeckoId: 'bonk', assetClass: 'Solana Long-Tail' },
  { symbol: 'PAXG', name: 'PAX Gold (Tokenized Gold)', coingeckoId: 'pax-gold', assetClass: 'Tokenized Commodity' },
  { symbol: 'XAUT', name: 'Tether Gold (Tokenized Gold)', coingeckoId: 'tether-gold', assetClass: 'Tokenized Commodity' },
  { symbol: 'USDY', name: 'Ondo US Dollar Yield (T-Bills)', coingeckoId: 'ondo-us-dollar-yield', assetClass: 'Tokenized Treasury' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function normalizePoolResource(item) {
  const attrs = item?.attributes || {};
  const dexId = item?.relationships?.dex?.data?.id || 'unknown';
  const baseId = item?.relationships?.base_token?.data?.id || '';
  const quoteId = item?.relationships?.quote_token?.data?.id || '';
  const stripNet = (id) => (id.startsWith('solana_') ? id.slice(7) : id);

  return {
    id: item?.id || `solana_${attrs.address}`,
    address: attrs.address,
    name: attrs.name || attrs.pool_name || 'Unknown Pool',
    dex: dexId,
    baseTokenMint: stripNet(baseId),
    quoteTokenMint: stripNet(quoteId),
    baseTokenPriceUsd: Number(attrs.base_token_price_usd || 0),
    quoteTokenPriceUsd: Number(attrs.quote_token_price_usd || 0),
    baseTokenPriceQuote: Number(attrs.base_token_price_quote_token || 0),
    tvlUsd: Number(attrs.reserve_in_usd || 0),
    volume24hUsd: Number(attrs.volume_usd?.h24 || 0),
    volume6hUsd: Number(attrs.volume_usd?.h6 || 0),
    volume1hUsd: Number(attrs.volume_usd?.h1 || 0),
    priceChange24hPct: Number(attrs.price_change_percentage?.h24 || 0),
    priceChange6hPct: Number(attrs.price_change_percentage?.h6 || 0),
    priceChange1hPct: Number(attrs.price_change_percentage?.h1 || 0),
    txns24h: attrs.transactions?.h24 || null,
    poolFeePercentage:
      attrs.pool_fee_percentage !== null && attrs.pool_fee_percentage !== undefined
        ? Number(attrs.pool_fee_percentage)
        : null,
    createdAt: attrs.pool_created_at || null,
  };
}

export class RangeForgeDataClient {
  constructor({
    demoApiKey = '',
    proApiKey = '',
    cacheTtlMs = 90_000,
    minIntervalMs = 2100,
    fetchImpl = globalThis.fetch.bind(globalThis),
  } = {}) {
    this.demoApiKey = demoApiKey || '';
    this.proApiKey = proApiKey || '';
    this.cacheTtlMs = cacheTtlMs;
    this.minIntervalMs = minIntervalMs;
    this.fetchImpl = fetchImpl;
    this.cache = new Map();
    this.lastRequestAt = 0;
  }

  setApiKey({ demoApiKey = '', proApiKey = '' } = {}) {
    this.demoApiKey = demoApiKey.trim();
    this.proApiKey = proApiKey.trim();
  }

  async _fetchJson(url, { isCoinGecko = false, retries = 3 } = {}) {
    const cached = this.cache.get(url);
    if (cached && Date.now() - cached.at < this.cacheTtlMs) {
      return cached.data;
    }

    const headers = { Accept: 'application/json' };
    let finalUrl = url;
    if (isCoinGecko) {
      if (this.proApiKey) {
        headers['x-cg-pro-api-key'] = this.proApiKey;
        finalUrl = url.replace(COINGECKO_PUBLIC_BASE, COINGECKO_PRO_BASE);
      } else if (this.demoApiKey) {
        headers['x-cg-demo-api-key'] = this.demoApiKey;
      }
    }

    for (let attempt = 0; attempt <= retries; attempt++) {
      const waitMs = Math.max(0, this.minIntervalMs - (Date.now() - this.lastRequestAt));
      if (waitMs > 0) await sleep(waitMs);
      this.lastRequestAt = Date.now();

      const res = await this.fetchImpl(finalUrl, { headers });
      if (res.status === 429 && attempt < retries) {
        const backoff = 2500 * Math.pow(2, attempt);
        await sleep(backoff);
        continue;
      }
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status} from ${finalUrl}: ${body.slice(0, 140)}`);
      }
      const data = await res.json();
      this.cache.set(url, { at: Date.now(), data });
      return data;
    }
    throw new Error(`Rate-limited after retries: ${url}`);
  }

  async fetchTrendingSolanaPools(page = 1) {
    const json = await this._fetchJson(
      `${GECKOTERMINAL_BASE}/networks/solana/trending_pools?page=${page}`
    );
    return (json.data || []).map(normalizePoolResource);
  }

  async fetchTokenPools(mintAddress, { page = 1, sort = 'h24_volume_usd_desc' } = {}) {
    const json = await this._fetchJson(
      `${GECKOTERMINAL_BASE}/networks/solana/tokens/${encodeURIComponent(mintAddress)}/pools?sort=${sort}&page=${page}`
    );
    return (json.data || []).map(normalizePoolResource);
  }

  async fetchPoolByAddress(poolAddress) {
    const json = await this._fetchJson(
      `${GECKOTERMINAL_BASE}/networks/solana/pools/${encodeURIComponent(poolAddress)}`
    );
    return normalizePoolResource(json.data);
  }

  async fetchPoolOhlcv(
    poolAddress,
    { timeframe = 'hour', aggregate = 1, limit = 168, currency = 'usd' } = {}
  ) {
    const url = `${GECKOTERMINAL_BASE}/networks/solana/pools/${encodeURIComponent(
      poolAddress
    )}/ohlcv/${timeframe}?aggregate=${aggregate}&limit=${limit}&currency=${currency}`;
    const json = await this._fetchJson(url);
    return {
      poolAddress,
      timeframe,
      ohlcvList: json?.data?.attributes?.ohlcv_list || [],
      meta: json?.meta || {},
    };
  }

  async fetchCoinMarketChart(coingeckoId, { days = 30, vsCurrency = 'usd' } = {}) {
    const url = `${COINGECKO_PUBLIC_BASE}/coins/${encodeURIComponent(
      coingeckoId
    )}/market_chart?vs_currency=${vsCurrency}&days=${days}`;
    const json = await this._fetchJson(url, { isCoinGecko: true });
    return json.prices || [];
  }

  async fetchSimplePrices(coingeckoIds = []) {
    const url = `${COINGECKO_PUBLIC_BASE}/simple/price?ids=${encodeURIComponent(
      coingeckoIds.join(',')
    )}&vs_currencies=usd&include_24hr_change=true`;
    return this._fetchJson(url, { isCoinGecko: true });
  }
}
