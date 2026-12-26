// SolScope — Solana Actions / Blinks Pre-Flight URL Guard, Reference Snapshots & SARIF 2.1.0 Receipts (MIT)
// Zero external dependencies — Browser & Node.js >= 20 dual-target ES Module.

import { auditParsedMint, SPL_TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID } from './token-audit.js';
import { decodeSolanaTransaction, getWireTransactionSpecimens } from './tx-decoder.js';

export const SOLSCOPE_VERSION = '2.0.0-oss';
export const LIVE_MAINNET_RPC = 'https://solana-rpc.publicnode.com';
export const LIVE_DEVNET_RPC = 'https://api.devnet.solana.com';

// ============================================================================
// 1. Canonical JSON + Web Crypto SHA-256 Receipt Engine
// ============================================================================
export function canonicalJson(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean' || typeof value === 'number') {
    return Number.isFinite(value) ? JSON.stringify(value) : 'null';
  }
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((x) => (x === undefined ? 'null' : canonicalJson(x))).join(',')}]`;
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
  }
  return 'null';
}

export async function sha256Receipt(payload) {
  const bytes = new TextEncoder().encode(canonicalJson(payload));
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ============================================================================
// 2. Dual-Stack IPv4/IPv6 SSRF & Solana Actions / Blinks URL Pre-Flight Guard
// ============================================================================
function isPrivateIPv4Octets(a, b, c, d) {
  if ([a, b, c, d].some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  if (a === 0 || a === 10 || a === 127 || a >= 224) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true;
  if (a === 198 && b === 51 && c === 100) return true;
  if (a === 203 && b === 0 && c === 113) return true;
  return false;
}

function expandIPv6Groups(rawIp) {
  let ip = rawIp.toLowerCase().replace(/^\[|\]$/g, '').split('%')[0];
  const v4Match = ip.match(/^(.*:)(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4Match) {
    const [, prefix, o1, o2, o3, o4] = v4Match;
    const nums = [o1, o2, o3, o4].map(Number);
    if (nums.some((n) => n < 0 || n > 255)) return null;
    ip = `${prefix}${((nums[0] << 8) | nums[1]).toString(16)}:${((nums[2] << 8) | nums[3]).toString(16)}`;
  }
  const halves = ip.split('::');
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = 8 - (left.length + right.length);
  if (halves.length === 1 && left.length !== 8) return null;
  if (halves.length === 2 && missing < 0) return null;
  const groups = halves.length === 2 ? [...left, ...Array(missing).fill('0'), ...right] : left;
  if (groups.length !== 8) return null;
  const parsed = groups.map((g) => (/^[0-9a-f]{1,4}$/.test(g) ? parseInt(g, 16) : NaN));
  return parsed.some((n) => Number.isNaN(n)) ? null : parsed;
}

export function isBlockedIpLiteral(rawHost) {
  const host = String(rawHost ?? '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return { blocked: true, reason: 'Empty host rejected' };

  if (/^(?:0x[0-9a-f]+|\d+)$/i.test(host)) {
    return { blocked: true, reason: 'Obfuscated integer/hex IPv4 literal blocked' };
  }
  const v4Parts = host.split('.');
  if (v4Parts.length >= 2 && v4Parts.length <= 4 && v4Parts.every((p) => /^(?:0x[0-9a-f]+|0[0-7]+|\d+)$/i.test(p))) {
    if (v4Parts.length !== 4 || v4Parts.some((p) => /^0x/i.test(p) || (p.length > 1 && p.startsWith('0')))) {
      return { blocked: true, reason: 'Non-canonical octal/hex/shorthand IPv4 literal blocked' };
    }
    const [a, b, c, d] = v4Parts.map(Number);
    if (isPrivateIPv4Octets(a, b, c, d)) {
      return { blocked: true, reason: `Private/reserved IPv4 (${host}) blocked` };
    }
    return { blocked: false, reason: 'Public IPv4' };
  }

  if (host.includes(':')) {
    const g = expandIPv6Groups(host);
    if (!g) return { blocked: true, reason: 'Malformed IPv6 literal blocked' };
    if (g.every((x) => x === 0) || (g.slice(0, 7).every((x) => x === 0) && g[7] === 1)) {
      return { blocked: true, reason: 'IPv6 unspecified/loopback (:: / ::1) blocked' };
    }
    if (g[0] === 0x0064 && g[1] === 0xff9b && (g[2] === 0x0000 || g[2] === 0x0001)) {
      return { blocked: true, reason: 'NAT64 IPv6 translation prefix (64:ff9b::/96 or 64:ff9b:1::/48) blocked' };
    }
    if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) {
      const a = g[6] >> 8, b = g[6] & 0xff, c = g[7] >> 8, d = g[7] & 0xff;
      if (isPrivateIPv4Octets(a, b, c, d)) {
        return { blocked: true, reason: `IPv4-mapped IPv6 targeting private IP (${a}.${b}.${c}.${d}) blocked` };
      }
    }
    if (g.slice(0, 4).every((x) => x === 0) && g[4] === 0xffff && g[5] === 0) {
      return { blocked: true, reason: 'RFC 2765 IPv4-translated IPv6 (::ffff:0:0:0/96) blocked' };
    }
    if (g[0] === 0x2002) {
      return { blocked: true, reason: '6to4 IPv6 tunneling prefix (2002::/16) blocked' };
    }
    if (g[0] === 0x2001 && g[1] === 0x0000) {
      return { blocked: true, reason: 'Teredo IPv6 tunneling prefix (2001:0000::/32) blocked' };
    }
    if ((g[0] & 0xfe00) === 0xfc00) return { blocked: true, reason: 'IPv6 Unique Local (fc00::/7) blocked' };
    if ((g[0] & 0xffc0) === 0xfe80) return { blocked: true, reason: 'IPv6 Link-Local (fe80::/10) blocked' };
    if ((g[0] & 0xff00) === 0xff00) return { blocked: true, reason: 'IPv6 Multicast (ff00::/8) blocked' };
    if (g[0] === 0x0100 && g[1] === 0 && g[2] === 0 && g[3] === 0) return { blocked: true, reason: 'IPv6 Discard Prefix (100::/64) blocked' };
    if (g[0] === 0x2001 && g[1] === 0x0db8) return { blocked: true, reason: 'IPv6 Documentation Prefix (2001:db8::/32) blocked' };
    return { blocked: false, reason: 'Public IPv6' };
  }

  return { blocked: false, reason: 'Domain hostname' };
}

/**
 * Inspect a Solana Actions / Blink URI (`solana-action:https://...` or `https://dial.to/?action=...`)
 * before a wallet or client executes a GET/POST action request.
 */
export function inspectSolanaBlinkUrl(rawInput) {
  const original = String(rawInput ?? '').trim();
  if (!original || /[\x00-\x1f\x7f]/.test(original)) {
    return { allowed: false, severity: 'critical', code: 'BLINK_MALFORMED', reason: 'Empty or control-character Blink URI rejected', unwrappedUrl: null };
  }

  let candidate = original;
  let wrapper = 'direct';

  // Strictly unwrap official https://dial.to/?action=... interstitial only (zero subdomain/hyphen spoofing!)
  if (/^https?:\/\//i.test(candidate)) {
    try {
      const u = new URL(candidate);
      const uHost = u.hostname.toLowerCase().replace(/\.+$/, '');
      if (uHost === 'dial.to') {
        if (u.protocol !== 'https:' || (u.port && u.port !== '443') || u.username || u.password) {
          return { allowed: false, severity: 'critical', code: 'BLINK_UNSAFE_INTERSTITIAL', reason: 'dial.to interstitial must use strict HTTPS :443 with zero credentials', unwrappedUrl: candidate };
        }
        const act = u.searchParams.get('action');
        if (!act) {
          return { allowed: false, severity: 'high', code: 'BLINK_MISSING_ACTION', reason: 'Blink interstitial missing ?action= parameter', unwrappedUrl: null };
        }
        candidate = act.trim();
        wrapper = 'interstitial';
      }
    } catch {
      return { allowed: false, severity: 'critical', code: 'BLINK_INVALID_URL', reason: 'Malformed interstitial URL rejected', unwrappedUrl: null };
    }
  }

  // Strip solana-action: scheme prefix
  if (/^solana-action:/i.test(candidate)) {
    candidate = candidate.slice('solana-action:'.length);
    wrapper = wrapper === 'interstitial' ? 'interstitial+solana-action' : 'solana-action';
  }

  // Reject nested double-wrapping or raw IP/javascript/data/http schemes
  if (/^(?:solana-action|javascript|data|file|vbscript):/i.test(candidate)) {
    return { allowed: false, severity: 'critical', code: 'BLINK_FORBIDDEN_SCHEME', reason: 'Nested or unsafe non-HTTPS action scheme rejected', unwrappedUrl: candidate };
  }

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return { allowed: false, severity: 'critical', code: 'BLINK_INVALID_URL', reason: 'Malformed Solana Action endpoint URL rejected', unwrappedUrl: candidate };
  }

  if (parsed.protocol !== 'https:') {
    return { allowed: false, severity: 'critical', code: 'BLINK_NON_HTTPS', reason: `Solana Actions require HTTPS; protocol "${parsed.protocol}" blocked`, unwrappedUrl: parsed.href };
  }
  if (parsed.port && parsed.port !== '443') {
    return { allowed: false, severity: 'high', code: 'BLINK_NON_443_PORT', reason: `Non-standard port ":${parsed.port}" blocked (HTTPS :443 only)`, unwrappedUrl: parsed.href };
  }
  if (parsed.username || parsed.password) {
    return { allowed: false, severity: 'critical', code: 'BLINK_USERINFO', reason: 'Embedded credentials (user:pass@) phishing trap blocked', unwrappedUrl: parsed.href };
  }
  if (/%2e|%2f|%5c|\\/i.test(parsed.pathname)) {
    return { allowed: false, severity: 'high', code: 'BLINK_PATH_TRAVERSAL', reason: 'Encoded path traversal or backslash in Blink path blocked', unwrappedUrl: parsed.href };
  }

  const host = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  const ipCheck = isBlockedIpLiteral(host);
  if (ipCheck.blocked) {
    return { allowed: false, severity: 'critical', code: 'BLINK_SSRF_IP', reason: `Blink SSRF trap blocked: ${ipCheck.reason}`, unwrappedUrl: parsed.href };
  }
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    return { allowed: false, severity: 'critical', code: 'BLINK_INTERNAL_HOST', reason: `Internal hostname "${host}" blocked`, unwrappedUrl: parsed.href };
  }
  // Reject bare IPv4/IPv6 literals even if public — Solana Actions require verifiable TLS domains for actions.json!
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.includes(':')) {
    return { allowed: false, severity: 'high', code: 'BLINK_RAW_IP_HOST', reason: 'Bare IP literal blocked — Solana Actions require a verifiable domain with /actions.json', unwrappedUrl: parsed.href };
  }
  // Flag punycode homograph risk (xn--) for explicit user caution
  if (host.split('.').some((lbl) => lbl.startsWith('xn--'))) {
    return { allowed: false, severity: 'high', code: 'BLINK_PUNYCODE_HOMOGRAPH', reason: `IDN Punycode label detected in "${host}" — potential wallet phishing homograph`, unwrappedUrl: parsed.href };
  }

  return {
    allowed: true,
    severity: 'safe',
    code: 'BLINK_OK',
    wrapper,
    host,
    actionsJsonUrl: `https://${host}/actions.json`,
    unwrappedUrl: parsed.href,
    reason: `Valid HTTPS Solana Action on "${host}" (:443, clean path, verifiable /actions.json origin)`,
  };
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function validateActionsJsonPayload(rawJsonOrObj) {
  if (typeof rawJsonOrObj === 'string') {
    if (/"(?:__proto__|constructor|prototype)"\s*:/.test(rawJsonOrObj)) {
      return { valid: false, code: 'ACTIONS_PROTO_POLLUTION', reason: 'Prototype-pollution key detected in raw actions.json payload' };
    }
    try {
      rawJsonOrObj = JSON.parse(rawJsonOrObj);
    } catch {
      return { valid: false, code: 'ACTIONS_BAD_JSON', reason: 'Malformed actions.json document' };
    }
  }
  if (!rawJsonOrObj || typeof rawJsonOrObj !== 'object') {
    return { valid: false, code: 'ACTIONS_NOT_OBJECT', reason: 'actions.json root must be a JSON object' };
  }
  const seen = new Set();
  const hasProto = (node) => {
    if (!node || typeof node !== 'object' || seen.has(node)) return false;
    seen.add(node);
    for (const k of Object.getOwnPropertyNames(node)) {
      if (FORBIDDEN_KEYS.has(k)) return true;
      if (hasProto(node[k])) return true;
    }
    return false;
  };
  if (hasProto(rawJsonOrObj)) {
    return { valid: false, code: 'ACTIONS_PROTO_POLLUTION', reason: 'Forbidden prototype key detected in actions.json object' };
  }
  if (!Array.isArray(rawJsonOrObj.rules) || rawJsonOrObj.rules.length === 0) {
    return { valid: false, code: 'ACTIONS_NO_RULES', reason: 'actions.json must define a non-empty rules[] array' };
  }
  for (const r of rawJsonOrObj.rules) {
    if (!r || typeof r.pathPattern !== 'string' || typeof r.apiPath !== 'string') {
      return { valid: false, code: 'ACTIONS_BAD_RULE', reason: 'Each actions.json rule requires string pathPattern and apiPath' };
    }
    const apiPath = r.apiPath.trim();
    if (!apiPath || /[\x00-\x1f\x7f\\]/.test(apiPath)) {
      return { valid: false, code: 'ACTIONS_UNSAFE_APIPATH', reason: `Control character or backslash in apiPath "${apiPath}" rejected` };
    }
    if (apiPath.startsWith('/')) {
      if (apiPath.startsWith('//') || apiPath.includes('..') || /%2e|%2f|%5c/i.test(apiPath)) {
        return { valid: false, code: 'ACTIONS_UNSAFE_APIPATH', reason: `Unsafe relative apiPath "${apiPath}" rejected` };
      }
    } else if (/^https:\/\//i.test(apiPath)) {
      const urlCheck = inspectSolanaBlinkUrl(apiPath);
      if (!urlCheck.allowed) {
        return { valid: false, code: 'ACTIONS_UNSAFE_APIPATH', reason: `Absolute apiPath blocked (${urlCheck.code}): ${urlCheck.reason}` };
      }
    } else {
      return { valid: false, code: 'ACTIONS_UNSAFE_APIPATH', reason: `apiPath "${apiPath}" must be a single-slash relative path or valid HTTPS Blink URL` };
    }
  }
  return { valid: true, code: 'ACTIONS_OK', ruleCount: rawJsonOrObj.rules.length, reason: `Valid Solana actions.json (${rawJsonOrObj.rules.length} safe rules)` };
}

// ============================================================================
// 3. Verified Offline Reference Mint Snapshots (Clearly Labeled vs Live RPC!)
// ============================================================================
export const REFERENCE_MINTS = [
  {
    id: 'pyusd-mainnet',
    label: 'PYUSD (Token-2022 · Mainnet-Beta Snapshot)',
    mintAddress: '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo',
    network: 'Mainnet-Beta (Offline Reference Snapshot · Click "Query Live RPC" to refresh)',
    account: {
      owner: TOKEN_2022_PROGRAM_ID,
      data: {
        parsed: {
          type: 'mint',
          info: {
            decimals: 6,
            isInitialized: true,
            mintAuthority: '2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk',
            freezeAuthority: '2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk',
            supply: '542180000000000',
            extensions: [
              { extension: 'permanentDelegate', state: { delegate: '2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk' } },
              { extension: 'transferFeeConfig', state: { transferFeeConfigAuthority: '2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk', newerTransferFee: { transferFeeBasisPoints: 0, maximumFee: '0' } } },
              { extension: 'transferHook', state: { authority: '2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk', programId: null } },
              { extension: 'mintCloseAuthority', state: { closeAuthority: '2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk' } },
              { extension: 'confidentialTransferMint', state: { autoApproveNewAccounts: false, auditorElgamalPubkey: null } },
              { extension: 'tokenMetadata', state: { name: 'PayPal USD', symbol: 'PYUSD' } },
            ],
          },
        },
      },
    },
  },
  {
    id: 'usdc-mainnet',
    label: 'USDC (Classic SPL · Mainnet-Beta Snapshot)',
    mintAddress: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    network: 'Mainnet-Beta (Offline Reference Snapshot · Click "Query Live RPC" to refresh)',
    account: {
      owner: SPL_TOKEN_PROGRAM_ID,
      data: {
        parsed: {
          type: 'mint',
          info: {
            decimals: 6,
            isInitialized: true,
            mintAuthority: 'BJE5MMbqXjVwjAF7oxwPYXnTXDyspzZyt4vwenNw5ruG',
            freezeAuthority: '7dGbd2QZcCKcTndnHcTL8q7SMVXAkp688NTQYwrRCrar',
            supply: '5200000000000000',
            extensions: [],
          },
        },
      },
    },
  },
  {
    id: 'honeypot-t22',
    label: 'Adversarial Token-2022 Honeypot (Fixture)',
    mintAddress: 'HoNeYp0t111111111111111111111111111111111111',
    network: 'Adversarial Test Fixture (Illustrative Honeypot)',
    account: {
      owner: TOKEN_2022_PROGRAM_ID,
      data: {
        parsed: {
          type: 'mint',
          info: {
            decimals: 9,
            isInitialized: true,
            mintAuthority: '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin',
            freezeAuthority: '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin',
            supply: '1000000000000000000',
            extensions: [
              { extension: 'permanentDelegate', state: { delegate: '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin' } },
              { extension: 'transferFeeConfig', state: { transferFeeConfigAuthority: '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin', newerTransferFee: { transferFeeBasisPoints: 1000, maximumFee: '50000000000' } } },
              { extension: 'transferHook', state: { authority: '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin', programId: 'Hook1111111111111111111111111111111111111111' } },
              { extension: 'defaultAccountState', state: { accountState: 'frozen' } },
              { extension: 'tokenMetadata', state: { name: 'Honeypot Trap Token', symbol: 'TRAP22' } },
            ],
          },
        },
      },
    },
  },
];

/** Validate custom Solana RPC endpoint strictly before calling fetch() */
export function validateRpcUrl(rpcUrl) {
  let parsed;
  try {
    parsed = new URL(String(rpcUrl ?? '').trim());
  } catch {
    return { valid: false, reason: 'Malformed RPC URL rejected' };
  }
  if (parsed.protocol !== 'https:') {
    return { valid: false, reason: `RPC endpoint must use HTTPS (got "${parsed.protocol}")` };
  }
  if (parsed.port && parsed.port !== '443') {
    return { valid: false, reason: `RPC endpoint must use standard HTTPS :443 (got ":${parsed.port}")` };
  }
  if (parsed.username || parsed.password) {
    return { valid: false, reason: 'Embedded credentials in RPC URL rejected' };
  }
  const host = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  const ipCheck = isBlockedIpLiteral(host);
  if (ipCheck.blocked) {
    return { valid: false, reason: `RPC SSRF trap blocked: ${ipCheck.reason}` };
  }
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    return { valid: false, reason: `Internal RPC hostname "${host}" blocked` };
  }
  return { valid: true, url: parsed.href };
}

/** Optional 1-click Live Solana Mainnet-Beta JSON-RPC 2.0 mint inspection ($0, read-only, zero keys) */
export async function fetchLiveSolanaMint(mintAddress, rpcUrl = LIVE_MAINNET_RPC) {
  const rpcCheck = validateRpcUrl(rpcUrl);
  if (!rpcCheck.valid) {
    throw new Error(rpcCheck.reason);
  }
  const started = performance.now();
  const resp = await fetch(rpcCheck.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'getAccountInfo',
      params: [mintAddress, { encoding: 'jsonParsed', commitment: 'confirmed' }],
    }),
  });
  if (!resp.ok) throw new Error(`RPC HTTP ${resp.status}`);
  const json = await resp.json();
  if (json.error) throw new Error(json.error.message || 'Solana RPC error');
  const val = json.result?.value;
  if (!val) throw new Error('Account not found on Solana RPC');
  return auditParsedMint({
    mintAddress,
    account: val,
    slot: json.result?.context?.slot ?? null,
    rpcUrl,
    latencyMs: Math.round(performance.now() - started),
    sourceMode: 'live_rpc',
  });
}

/** Generate OASIS SARIF 2.1.0 security report from combined Token-2022 + Tx + Blink audit */
export async function generateSolScopeSarif({ mintAudit, txAudit, blinkAudit }) {
  const rules = [];
  const results = [];

  if (mintAudit?.ok) {
    for (const f of mintAudit.findings) {
      rules.push({
        id: f.id,
        name: f.title,
        shortDescription: { text: `Token-2022 Audit (${f.id}): ${f.title}` },
        properties: { tags: ['solana', 'token-2022', f.severity] },
      });
      results.push({
        ruleId: f.id,
        kind: f.severity === 'pass' || f.severity === 'info' ? 'pass' : 'fail',
        level: f.severity === 'critical' || f.severity === 'high' ? 'error' : f.severity === 'warn' ? 'warning' : 'note',
        message: { text: f.detail },
      });
    }
  }
  if (txAudit?.ok) {
    for (const f of txAudit.alerts || []) {
      const rid = f.ruleId || 'TX-AUDIT';
      rules.push({
        id: rid,
        name: f.title || rid,
        shortDescription: { text: `Solana Wire Tx Firewall (${rid})` },
        properties: { tags: ['solana', 'tx-firewall', f.severity || 'warn'] },
      });
      results.push({
        ruleId: rid,
        kind: f.severity === 'safe' ? 'pass' : 'fail',
        level: f.severity === 'critical' || f.severity === 'high' ? 'error' : 'warning',
        message: { text: f.detail || f.title || '' },
      });
    }
  }
  if (blinkAudit) {
    rules.push({
      id: blinkAudit.code,
      name: 'Solana Actions / Blink URL Pre-Flight Check',
      shortDescription: { text: blinkAudit.reason },
      properties: { tags: ['solana', 'blinks', blinkAudit.severity] },
    });
    results.push({
      ruleId: blinkAudit.code,
      kind: blinkAudit.allowed ? 'pass' : 'fail',
      level: blinkAudit.allowed ? 'note' : 'error',
      message: { text: blinkAudit.reason },
    });
  }

  const attestationSha256 = await sha256Receipt({
    tool: 'SolScope',
    version: SOLSCOPE_VERSION,
    mint: mintAudit?.mintAddress || null,
    mintScore: mintAudit?.safetyScore ?? null,
    txVerdict: txAudit?.verdict || null,
    blinkCode: blinkAudit?.code || null,
    resultCount: results.length,
  });

  return {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: {
          driver: {
            name: 'SolScope Token-2022 & Blink Pre-Flight Firewall',
            version: SOLSCOPE_VERSION,
            informationUri: 'https://ngrey9.github.io/nhannt-studio/demos/solscope-token2022-firewall/',
            rules,
          },
        },
        invocations: [
          {
            executionSuccessful: true,
            properties: {
              attestationSha256,
              mintAddress: mintAudit?.mintAddress || null,
              txVerdict: txAudit?.verdict || null,
              blinkAllowed: blinkAudit?.allowed ?? null,
            },
          },
        ],
        results,
      },
    ],
  };
}

export { auditParsedMint, decodeSolanaTransaction, getWireTransactionSpecimens };
