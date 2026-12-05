/**
 * TailPulse AI — GeckoTerminal Solana On-Chain + CoinGecko REST + Solana RPC Client
 *
 * Uses free public endpoints by default with zero embedded secrets.
 * Optional BYOK via env (`COINGECKO_API_KEY`, `COINGECKO_PRO_API_KEY`, `SOLANA_RPC_URL`)
 * or constructor options.
 *
 * Attribution: Data by CoinGecko API (https://www.coingecko.com/en/api)
 */

import { ATTRIBUTION_TEXT } from './mcp-client.mjs';

export const GECKOTERMINAL_BASE = 'https://api.geckoterminal.com/api/v2';
export const COINGECKO_PUBLIC_BASE = 'https://api.coingecko.com/api/v3';
export const COINGECKO_PRO_BASE = 'https://pro-api.coingecko.com/api/v3';
export const DEFAULT_SOLANA_RPC = 'https://api.mainnet-beta.solana.com';
export const SPL_TOKEN_PROGRAM_ID = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
export const SOL_NATIVE_MINT = 'So11111111111111111111111111111111111111112';

export const BLUECHIP_SOLANA_MINTS = new Set([
  'So11111111111111111111111111111111111111112', // wSOL
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', // USDT
  'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', // JUP
  '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R', // RAY
  'orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE', // ORCA
  'jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL', // JTO
  'mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So', // mSOL
  'J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn', // JitoSOL
]);

export class OnchainDataClient {
  /**
   * @param {{ apiKey?: string, isPro?: boolean, solanaRpcUrl?: string, timeoutMs?: number }} [opts]
   */
  constructor(opts = {}) {
    const envPro = typeof process !== 'undefined' ? process.env?.COINGECKO_PRO_API_KEY : undefined;
    const envDemo = typeof process !== 'undefined' ? process.env?.COINGECKO_API_KEY : undefined;
    const envRpc = typeof process !== 'undefined' ? process.env?.SOLANA_RPC_URL : undefined;

    this.apiKey = opts.apiKey || envPro || envDemo || '';
    this.isPro = opts.isPro ?? Boolean(envPro && !opts.apiKey);
    this.solanaRpcUrl = opts.solanaRpcUrl || envRpc || DEFAULT_SOLANA_RPC;
    this.timeoutMs = opts.timeoutMs || 18000;
  }

  async _getJson(url, extraHeaders = {}, maxRetries = 2) {
    let lastError = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const started = Date.now();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        const headers = {
          Accept: 'application/json',
          ...extraHeaders,
        };
        const res = await fetch(url, { headers, signal: controller.signal });
        const latencyMs = Date.now() - started;
        if (res.status === 429 && attempt < maxRetries) {
          const retryAfterSec = Number(res.headers.get('retry-after') || 0);
          const waitMs = Math.max(retryAfterSec * 1000, 3000 * (attempt + 1));
          clearTimeout(timer);
          await new Promise((r) => setTimeout(r, Math.min(waitMs, 12000)));
          continue;
        }
        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          throw new Error(`HTTP ${res.status} for ${url}: ${errText.slice(0, 160)}`);
        }
        const data = await res.json();
        return { data, latencyMs, status: res.status, endpoint: url, attribution: ATTRIBUTION_TEXT };
      } catch (err) {
        lastError = err;
        if (attempt >= maxRetries) throw err;
      } finally {
        clearTimeout(timer);
      }
    }
    throw lastError;
  }

  _cgHeaders() {
    if (!this.apiKey) return {};
    return this.isPro
      ? { 'x-cg-pro-api-key': this.apiKey }
      : { 'x-cg-demo-api-key': this.apiKey };
  }

  async getTrendingSolanaPools(page = 1) {
    const url = `${GECKOTERMINAL_BASE}/networks/solana/trending_pools?include=base_token,quote_token,dex&page=${page}`;
    return this._getJson(url);
  }

  async getNewSolanaPools(page = 1) {
    const url = `${GECKOTERMINAL_BASE}/networks/solana/new_pools?include=base_token,quote_token,dex&page=${page}`;
    return this._getJson(url);
  }

  async getSolanaPool(poolAddress) {
    const url = `${GECKOTERMINAL_BASE}/networks/solana/pools/${encodeURIComponent(poolAddress)}?include=base_token,quote_token,dex`;
    return this._getJson(url);
  }

  async getSolanaTokenInfo(mintAddress) {
    const url = `${GECKOTERMINAL_BASE}/networks/solana/tokens/${encodeURIComponent(mintAddress)}/info`;
    return this._getJson(url);
  }

  async getSolanaTokenPools(mintAddress, page = 1) {
    const url = `${GECKOTERMINAL_BASE}/networks/solana/tokens/${encodeURIComponent(mintAddress)}/pools?include=base_token,quote_token,dex&page=${page}`;
    return this._getJson(url);
  }

  async getSolanaPoolOhlcv(poolAddress, timeframe = 'hour', limit = 24) {
    const url = `${GECKOTERMINAL_BASE}/networks/solana/pools/${encodeURIComponent(poolAddress)}/ohlcv/${timeframe}?limit=${limit}`;
    return this._getJson(url);
  }

  /**
   * Batch lookup up to 30 Solana SPL token mints via GeckoTerminal `tokens/multi`.
   * @param {string[]} mints
   */
  async getSolanaTokensMulti(mints = []) {
    const clean = [...new Set(mints.filter(Boolean))].slice(0, 30);
    if (clean.length === 0) return { data: { data: [], included: [] }, latencyMs: 0, status: 200 };
    const url = `${GECKOTERMINAL_BASE}/networks/solana/tokens/multi/${clean.join(',')}?include=top_pools`;
    return this._getJson(url);
  }

  async searchSolanaPools(query) {
    const url = `${GECKOTERMINAL_BASE}/search/pools?query=${encodeURIComponent(query)}&network=solana&include=base_token,quote_token,dex&page=1`;
    return this._getJson(url);
  }

  /**
   * CoinGecko REST fallback for cross-asset SOL + DeFi + Tokenized RWA benchmarks.
   */
  async getMacroBenchmarksRest() {
    const base = this.isPro ? COINGECKO_PRO_BASE : COINGECKO_PUBLIC_BASE;
    const ids =
      'solana,usd-coin,raydium,jupiter-exchange-solana,orca,jito-governance-token,pax-gold,tether-gold,ondo-us-dollar-yield';
    const url = `${base}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true`;
    return this._getJson(url, this._cgHeaders());
  }

  /**
   * Fetch native SOL balance + SPL Token accounts for any Solana public key via JSON-RPC.
   * @param {string} walletAddress
   */
  async fetchSolanaWalletHoldings(walletAddress) {
    const started = Date.now();
    const rpcPost = async (method, params) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        const res = await fetch(this.solanaRpcUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`Solana RPC HTTP ${res.status}`);
        }
        const json = await res.json();
        if (json.error) {
          throw new Error(`Solana RPC error: ${json.error.message || JSON.stringify(json.error)}`);
        }
        return json.result;
      } finally {
        clearTimeout(timer);
      }
    };

    const [balResult, splResult] = await Promise.all([
      rpcPost('getBalance', [walletAddress]),
      rpcPost('getTokenAccountsByOwner', [
        walletAddress,
        { programId: SPL_TOKEN_PROGRAM_ID },
        { encoding: 'jsonParsed' },
      ]),
    ]);

    const solBalance = (balResult?.value || 0) / 1e9;
    const accounts = Array.isArray(splResult?.value) ? splResult.value : [];
    const tokens = [];

    if (solBalance > 0) {
      tokens.push({
        mint: SOL_NATIVE_MINT,
        balance: solBalance,
        decimals: 9,
        isNativeSol: true,
      });
    }

    for (const acc of accounts) {
      const info = acc?.account?.data?.parsed?.info;
      const uiAmt = Number(info?.tokenAmount?.uiAmount || 0);
      if (info?.mint && uiAmt > 0) {
        tokens.push({
          mint: info.mint,
          balance: uiAmt,
          decimals: Number(info?.tokenAmount?.decimals || 0),
          isNativeSol: false,
        });
      }
    }

    return {
      walletAddress,
      solBalance,
      tokens,
      rpcEndpoint: this.solanaRpcUrl,
      latencyMs: Date.now() - started,
    };
  }
}
