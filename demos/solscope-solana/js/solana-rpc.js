// Live Solana JSON-RPC 2.0 client (Mainnet-Beta via PublicNode CORS + Devnet official RPC).
// Zero API keys required; zero fabrication on RPC errors.

export const SOLANA_CLUSTERS = Object.freeze({
  mainnet: {
    id: "mainnet",
    label: "Mainnet-Beta",
    rpcUrl: "https://solana-rpc.publicnode.com",
    explorerCluster: "",
    // High-throughput WSOL + USDC write-locked accounts reflect live Mainnet fee contention.
    feeProbeAccounts: [
      "So11111111111111111111111111111111111111112",
      "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    ],
    feeProbeLabel: "WSOL + USDC Contended Accounts",
    sampleMints: [
      { label: "PYUSD (Token-2022)", address: "2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo" },
      { label: "USDC (SPL)", address: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v" },
      { label: "BONK (SPL)", address: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263" },
      { label: "JUP (SPL)", address: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN" },
    ],
  },
  devnet: {
    id: "devnet",
    label: "Devnet",
    rpcUrl: "https://api.devnet.solana.com",
    explorerCluster: "?cluster=devnet",
    feeProbeAccounts: [],
    feeProbeLabel: "Devnet Global Recent Slots",
    sampleMints: [
      { label: "Devnet PYUSD (Token-2022)", address: "CXk2AMBfi3TwaEL2468s6zP8xq9NxTXjp9gjMgzeUynM" },
      { label: "Devnet USDC (SPL)", address: "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU" },
    ],
  },
});

export function validateCustomRpcUrl(url) {
  try {
    const parsed = new URL(String(url || "").trim());
    const isHttps = parsed.protocol === "https:";
    const isLocalHttp =
      parsed.protocol === "http:" &&
      (parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost" || parsed.hostname === "[::1]");
    if (!isHttps && !isLocalHttp) {
      return { ok: false, reason: "Custom RPC URL must use HTTPS (or http://localhost for a local validator)." };
    }
    return { ok: true, url: parsed.href };
  } catch {
    return { ok: false, reason: "Invalid RPC URL format." };
  }
}

export async function solanaRpcCall(rpcUrl, method, params = [], { fetchImpl = globalThis.fetch, timeoutMs = 12000 } = {}) {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const resp = await fetchImpl(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method,
        params,
      }),
      signal: controller ? controller.signal : undefined,
    });
    const elapsedMs = Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - start);
    if (!resp.ok) {
      return {
        ok: false,
        status: resp.status,
        latencyMs: elapsedMs,
        error: `RPC HTTP ${resp.status} from ${new URL(rpcUrl).host}`,
      };
    }
    const payload = await resp.json();
    if (payload.error) {
      return {
        ok: false,
        status: resp.status,
        latencyMs: elapsedMs,
        error: payload.error.message || `RPC error code ${payload.error.code}`,
      };
    }
    return {
      ok: true,
      status: resp.status,
      latencyMs: elapsedMs,
      result: payload.result,
    };
  } catch (err) {
    const elapsedMs = Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - start);
    return {
      ok: false,
      status: 0,
      latencyMs: elapsedMs,
      error: err?.name === "AbortError" ? `RPC request timed out (${timeoutMs}ms)` : String(err?.message || err),
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function solanaRpcBatch(rpcUrl, calls, { fetchImpl = globalThis.fetch, timeoutMs = 12000 } = {}) {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const body = calls.map((c, idx) => ({
      jsonrpc: "2.0",
      id: idx + 1,
      method: c.method,
      params: c.params || [],
    }));
    const resp = await fetchImpl(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller ? controller.signal : undefined,
    });
    const elapsedMs = Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - start);
    if (!resp.ok) {
      return {
        ok: false,
        status: resp.status,
        latencyMs: elapsedMs,
        error: `RPC HTTP ${resp.status} from ${new URL(rpcUrl).host}`,
      };
    }
    const payload = await resp.json();
    if (!Array.isArray(payload)) {
      return {
        ok: false,
        status: resp.status,
        latencyMs: elapsedMs,
        error: payload?.error?.message || "Unexpected non-batch RPC response",
      };
    }
    const byId = new Map(payload.map((item) => [item.id, item]));
    const results = calls.map((_, idx) => {
      const entry = byId.get(idx + 1);
      if (!entry) return { ok: false, error: "Missing RPC batch entry" };
      if (entry.error) return { ok: false, error: entry.error.message || `RPC error ${entry.error.code}` };
      return { ok: true, result: entry.result };
    });
    return {
      ok: true,
      status: resp.status,
      latencyMs: elapsedMs,
      results,
    };
  } catch (err) {
    const elapsedMs = Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - start);
    return {
      ok: false,
      status: 0,
      latencyMs: elapsedMs,
      error: err?.name === "AbortError" ? `RPC batch timed out (${timeoutMs}ms)` : String(err?.message || err),
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function fetchMintBundle(rpcUrl, mintAddress, opts = {}) {
  // Single JSON-RPC call: `getAccountInfo` already includes `result.context.slot`,
  // avoiding redundant `getSlot` or indexed-RPC rate limits on public endpoints.
  const acctRes = await solanaRpcCall(
    rpcUrl,
    "getAccountInfo",
    [mintAddress, { encoding: "jsonParsed" }],
    opts,
  );

  if (!acctRes.ok) {
    return { ok: false, error: acctRes.error, latencyMs: acctRes.latencyMs };
  }
  const slot = acctRes.result?.context?.slot ?? null;
  const value = acctRes.result?.value || null;
  if (!value) {
    return {
      ok: false,
      error: `Account ${mintAddress} does not exist on this Solana cluster.`,
      latencyMs: acctRes.latencyMs,
      slot,
    };
  }

  return {
    ok: true,
    rpcUrl,
    slot,
    latencyMs: acctRes.latencyMs,
    account: value,
    largestAccounts: [],
    largestAccountsNote: null,
  };
}

export async function fetchLargestHolders(rpcUrl, mintAddress, opts = {}) {
  const res = await solanaRpcCall(rpcUrl, "getTokenLargestAccounts", [mintAddress], {
    ...opts,
    timeoutMs: opts.timeoutMs ?? 8000,
  });
  if (!res.ok) {
    return { ok: false, error: res.error, largestAccounts: [] };
  }
  return {
    ok: true,
    largestAccounts: Array.isArray(res.result?.value) ? res.result.value : [],
  };
}

export async function fetchNetworkFeeTelemetry(rpcUrl, opts = {}) {
  const probeAccounts = Array.isArray(opts.probeAccounts) && opts.probeAccounts.length > 0
    ? [opts.probeAccounts]
    : [];

  // Single JSON-RPC 2.0 batch POST (fees + Token Account rent + Mint Account rent).
  const batch = await solanaRpcBatch(
    rpcUrl,
    [
      { method: "getRecentPrioritizationFees", params: probeAccounts },
      { method: "getMinimumBalanceForRentExemption", params: [165] },
      { method: "getMinimumBalanceForRentExemption", params: [82] },
    ],
    opts,
  );

  if (!batch.ok) {
    return { ok: false, error: batch.error, latencyMs: batch.latencyMs };
  }

  const [feesEntry, rentTokenEntry, rentMintEntry] = batch.results;
  if (!feesEntry?.ok) {
    return { ok: false, error: feesEntry?.error || "Failed to fetch priority fees.", latencyMs: batch.latencyMs };
  }

  const recentFees = Array.isArray(feesEntry.result) ? feesEntry.result : [];
  let maxSlot = null;
  for (const row of recentFees) {
    const s = Number(row?.slot || 0);
    if (s > 0 && (maxSlot === null || s > maxSlot)) maxSlot = s;
  }

  return {
    ok: true,
    rpcUrl,
    slot: maxSlot,
    latencyMs: batch.latencyMs,
    recentFees,
    rentTokenAccountLamports: rentTokenEntry?.ok ? Number(rentTokenEntry.result) : null,
    rentMintAccountLamports: rentMintEntry?.ok ? Number(rentMintEntry.result) : null,
  };
}

export async function simulateRawTransaction(rpcUrl, base64Tx, opts = {}) {
  return solanaRpcCall(
    rpcUrl,
    "simulateTransaction",
    [
      base64Tx,
      {
        encoding: "base64",
        sigVerify: false,
        replaceRecentBlockhash: true,
      },
    ],
    opts,
  );
}
