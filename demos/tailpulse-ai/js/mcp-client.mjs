/**
 * TailPulse AI — CoinGecko MCP Streamable HTTP Client
 * Connects directly to CoinGecko's hosted Model Context Protocol (MCP) server:
 *   Public keyless endpoint: https://mcp.api.coingecko.com/mcp
 *   Optional Pro endpoint:   https://mcp.pro-api.coingecko.com/mcp (via COINGECKO_API_KEY env / BYOK)
 *
 * Implements MCP JSON-RPC 2.0 over Streamable HTTP (protocol 2024-11-05):
 *   - initialize (captures Mcp-Session-Id)
 *   - tools/list
 *   - tools/call (`search_docs`, `execute` Code-Mode SDK sandbox)
 *
 * Attribution: Data by CoinGecko API (https://www.coingecko.com/en/api)
 */

export const COINGECKO_MCP_PUBLIC_URL = 'https://mcp.api.coingecko.com/mcp';
export const COINGECKO_MCP_PRO_URL = 'https://mcp.pro-api.coingecko.com/mcp';
export const ATTRIBUTION_TEXT = 'Data by CoinGecko API';
export const ATTRIBUTION_URL = 'https://www.coingecko.com/en/api';

/**
 * Parse either SSE (`event: message\ndata: {...}`) or plain JSON MCP responses.
 * @param {string} rawText
 */
export function parseMcpResponseBody(rawText) {
  const trimmed = (rawText || '').trim();
  if (!trimmed) {
    throw new Error('Empty MCP response payload');
  }
  if (trimmed.startsWith('{')) {
    return JSON.parse(trimmed);
  }
  const dataLines = [];
  for (const line of trimmed.split(/\r?\n/)) {
    if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trim());
    }
  }
  if (dataLines.length === 0) {
    throw new Error(`Unrecognized MCP stream payload: ${trimmed.slice(0, 160)}`);
  }
  // Return the last valid JSON-RPC envelope in the SSE stream
  for (let i = dataLines.length - 1; i >= 0; i--) {
    try {
      return JSON.parse(dataLines[i]);
    } catch {
      // continue scanning previous data frames
    }
  }
  throw new Error(`Malformed JSON inside MCP SSE stream: ${dataLines[0].slice(0, 160)}`);
}

/**
 * Extract the structured text/JSON payload returned inside MCP tools/call result.content.
 * @param {any} rpcResult
 */
export function extractMcpToolPayload(rpcResult) {
  const content = rpcResult?.result?.content;
  if (!Array.isArray(content) || content.length === 0) {
    return rpcResult?.result ?? null;
  }
  const textChunk = content.find((c) => c?.type === 'text' && typeof c.text === 'string');
  if (!textChunk) return content;
  try {
    return JSON.parse(textChunk.text);
  } catch {
    return textChunk.text;
  }
}

export class CoinGeckoMcpClient {
  /**
   * @param {{ endpoint?: string, apiKey?: string, clientName?: string, clientVersion?: string, timeoutMs?: number }} [opts]
   */
  constructor(opts = {}) {
    const envProKey = typeof process !== 'undefined' ? process.env?.COINGECKO_PRO_API_KEY : undefined;
    this.apiKey = opts.apiKey || envProKey || '';
    this.endpoint = opts.endpoint || (this.apiKey ? COINGECKO_MCP_PRO_URL : COINGECKO_MCP_PUBLIC_URL);
    this.clientName = opts.clientName || 'tailpulse-ai';
    this.clientVersion = opts.clientVersion || '1.0.0';
    this.timeoutMs = opts.timeoutMs || 25000;
    this.sessionId = null;
    this.serverInfo = null;
    this.nextId = 1;
    /** @type {Array<object>} */
    this.trace = [];
  }

  async _rpc(method, params = {}) {
    const id = this.nextId++;
    const started = Date.now();
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    };
    if (this.sessionId) {
      headers['Mcp-Session-Id'] = this.sessionId;
    }
    if (this.apiKey) {
      headers['x-cg-pro-api-key'] = this.apiKey;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(this.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
        signal: controller.signal,
      });

      const returnedSid = res.headers.get('mcp-session-id') || res.headers.get('Mcp-Session-Id');
      if (returnedSid) {
        this.sessionId = returnedSid;
      }

      const rawText = await res.text();
      const latencyMs = Date.now() - started;

      if (!res.ok) {
        throw new Error(`CoinGecko MCP HTTP ${res.status}: ${rawText.slice(0, 220)}`);
      }

      const parsed = parseMcpResponseBody(rawText);
      if (parsed.error) {
        throw new Error(`CoinGecko MCP RPC error ${parsed.error.code}: ${parsed.error.message}`);
      }

      this.trace.push({
        timestamp: new Date().toISOString(),
        method,
        toolName: params?.name || null,
        endpoint: this.endpoint,
        sessionId: this.sessionId ? `${this.sessionId.slice(0, 12)}...` : null,
        latencyMs,
        status: res.status,
        attribution: ATTRIBUTION_TEXT,
      });

      return { envelope: parsed, latencyMs, status: res.status };
    } finally {
      clearTimeout(timer);
    }
  }

  async initialize() {
    if (this.sessionId && this.serverInfo) {
      return { sessionId: this.sessionId, serverInfo: this.serverInfo, cached: true };
    }
    const { envelope, latencyMs } = await this._rpc('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: this.clientName, version: this.clientVersion },
    });
    this.serverInfo = envelope.result?.serverInfo || { name: 'coingecko-mcp', version: 'unknown' };
    return {
      sessionId: this.sessionId,
      serverInfo: this.serverInfo,
      protocolVersion: envelope.result?.protocolVersion,
      latencyMs,
      cached: false,
    };
  }

  async listTools() {
    await this.initialize();
    const { envelope, latencyMs } = await this._rpc('tools/list', {});
    return {
      tools: envelope.result?.tools || [],
      latencyMs,
    };
  }

  /**
   * Search CoinGecko SDK documentation through the MCP `search_docs` tool.
   * @param {string} query
   * @param {'typescript'|'javascript'|'python'|'http'} [language]
   */
  async searchDocs(query, language = 'typescript') {
    await this.initialize();
    const { envelope, latencyMs } = await this._rpc('tools/call', {
      name: 'search_docs',
      arguments: { query, language },
    });
    return {
      data: extractMcpToolPayload(envelope),
      latencyMs,
      attribution: ATTRIBUTION_TEXT,
    };
  }

  /**
   * Execute TypeScript code inside CoinGecko's pre-authenticated MCP Code-Mode sandbox.
   * @param {string} code
   * @param {string} intent
   */
  async execute(code, intent) {
    await this.initialize();
    const { envelope, latencyMs } = await this._rpc('tools/call', {
      name: 'execute',
      arguments: { code, intent },
    });
    const payload = extractMcpToolPayload(envelope);
    if (envelope?.result?.isError) {
      throw new Error(`CoinGecko MCP execute failed: ${typeof payload === 'string' ? payload : JSON.stringify(payload)}`);
    }
    return {
      result: payload?.result ?? payload,
      logs: payload?.logs ?? [],
      latencyMs,
      sessionId: this.sessionId,
      attribution: ATTRIBUTION_TEXT,
    };
  }

  /**
   * Grounded MCP query: Fetch Solana + DeFi leaders + Tokenized RWA/Gold benchmarks
   * in a single sandboxed MCP execute call for Cross-Asset Long-Tail Regime Analysis.
   */
  async fetchCrossAssetRegimeBenchmarks() {
    const code = `async function run(client) {
  const prices = await client.simple.price.get({
    vs_currencies: 'usd',
    ids: 'solana,usd-coin,raydium,jupiter-exchange-solana,orca,jito-governance-token,pax-gold,tether-gold,ondo-us-dollar-yield',
    include_24hr_change: true,
    include_market_cap: true,
    include_24hr_vol: true
  });
  return prices;
}`;
    return this.execute(
      code,
      'Fetch Solana ecosystem and tokenized RWA benchmarks for cross-asset long-tail regime context'
    );
  }

  /**
   * Grounded MCP query: Fetch Solana trending DEX pools via CoinGecko Onchain SDK inside MCP.
   * @param {number} [page]
   */
  async fetchSolanaTrendingPoolsViaMcp(page = 1) {
    const safePage = Math.max(1, Math.min(5, Number(page) || 1));
    const code = `async function run(client) {
  const res = await client.onchain.networks.trendingPools.getNetwork('solana', {
    page: ${safePage},
    include: 'base_token,quote_token,dex'
  });
  return {
    count: Array.isArray(res.data) ? res.data.length : 0,
    topPools: (res.data || []).slice(0, 10).map((p) => ({
      address: p.attributes?.address,
      name: p.attributes?.name,
      priceUsd: p.attributes?.base_token_price_usd,
      reserveUsd: p.attributes?.reserve_in_usd,
      fdvUsd: p.attributes?.fdv_usd,
      vol24h: p.attributes?.volume_usd?.h24,
      change24h: p.attributes?.price_change_percentage?.h24
    }))
  };
}`;
    return this.execute(
      code,
      'Fetch trending Solana long-tail DEX pools via CoinGecko MCP onchain SDK'
    );
  }
}
