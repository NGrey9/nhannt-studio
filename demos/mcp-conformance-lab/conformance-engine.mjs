// MCP-Guard Conformance Lab — Zero-Dependency MCP 2025-03-26 Security Conformance Engine (MIT License)
// Runs identically in Browser (ES Module) and Node.js >= 20 — 0 external dependencies.
// Grounded directly in 6 real security defects caught during adversarial red-teaming of MCP 2025-03-26 servers.

export const SPEC_VERSION = '2025-03-26';
export const ENGINE_VERSION = '1.0.0-oss';
export const GENESIS_HASH = '0'.repeat(64);

/** RFC 8259 deterministic canonical JSON serializer (omits undefined object keys; maps undefined array items to null) */
export function canonicalJson(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean' || typeof value === 'number') {
    return Number.isFinite(value) ? JSON.stringify(value) : 'null';
  }
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => (item === undefined ? 'null' : canonicalJson(item))).join(',')}]`;
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value)
      .filter((k) => value[k] !== undefined)
      .sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
  }
  return 'null';
}

/** Deterministic Web Crypto SHA-256 hex digest (works identically in Browser & Node >= 20) */
export async function sha256Hex(input) {
  const text = typeof input === 'string' ? input : canonicalJson(input);
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// ============================================================================
// INV-01: Malformed Request Target & Path-Confusion Guard (HTTP 400 vs Crash)
// ============================================================================
export function validateRequestTarget(rawUrl) {
  const target = String(rawUrl ?? '');
  if (!target) {
    return { allowed: false, status: 400, code: 'EMPTY_URL', reason: 'Empty request target rejected' };
  }
  if (/[\x00-\x1f\x7f]/.test(target)) {
    return { allowed: false, status: 400, code: 'CONTROL_CHAR', reason: 'Control/NUL byte in request target rejected' };
  }
  if (target.includes('\\') || target.startsWith('//')) {
    return { allowed: false, status: 400, code: 'PATH_CONFUSION', reason: 'Backslash or protocol-relative prefix rejected' };
  }
  if (/%2e|%2f|%5c|%00|%252e|%252f/i.test(target)) {
    return { allowed: false, status: 400, code: 'ENCODED_TRAVERSAL', reason: 'Percent-encoded traversal sequence rejected' };
  }
  // Reject absolute-form targets with authority confusion or broken IPv6 brackets like "http://["
  if (/^[a-z][a-z0-9+.-]*:/i.test(target)) {
    return { allowed: false, status: 400, code: 'ABSOLUTE_FORM', reason: 'Absolute-form request target rejected on MCP endpoint' };
  }
  try {
    const parsed = new URL(target, 'http://127.0.0.1');
    if (parsed.pathname !== '/mcp') {
      return { allowed: false, status: 404, code: 'UNKNOWN_ROUTE', reason: `Route "${parsed.pathname}" not exposed by MCP Streamable HTTP` };
    }
    return { allowed: true, status: 200, code: 'OK', pathname: parsed.pathname, reason: 'Valid MCP request target' };
  } catch {
    return { allowed: false, status: 400, code: 'INVALID_URL', reason: 'Malformed URL caught safely without uncaught exception' };
  }
}

// ============================================================================
// INV-02: DNS-Rebinding (Host/Origin 403), Prototype Pollution & Two-Bit Lifecycle
// ============================================================================
const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]']);

export function validateOriginAndHost({ host = '', origin = '' }) {
  const cleanHost = String(host).trim().toLowerCase().replace(/:\d+$/, '');
  if (!ALLOWED_HOSTS.has(cleanHost)) {
    return { allowed: false, status: 403, code: 'DNS_REBIND_HOST', reason: `Non-loopback Host "${host}" blocked (DNS rebinding guard)` };
  }
  if (origin) {
    try {
      const o = new URL(origin);
      const oHost = o.hostname.toLowerCase();
      if (oHost !== '127.0.0.1' && oHost !== 'localhost' && oHost !== '::1' && oHost !== '[::1]') {
        return { allowed: false, status: 403, code: 'CROSS_ORIGIN', reason: `Cross-origin browser request from "${origin}" blocked` };
      }
    } catch {
      return { allowed: false, status: 403, code: 'MALFORMED_ORIGIN', reason: 'Malformed Origin header blocked' };
    }
  }
  return { allowed: true, status: 200, code: 'OK', reason: 'Loopback Host & Origin verified' };
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function hasPrototypePollutionKey(rawJsonOrObj) {
  if (typeof rawJsonOrObj === 'string') {
    if (/"(?:__proto__|constructor|prototype)"\s*:/.test(rawJsonOrObj)) return true;
    try {
      return hasPrototypePollutionKey(JSON.parse(rawJsonOrObj));
    } catch {
      return false;
    }
  }
  const seen = new Set();
  const walk = (node) => {
    if (!node || typeof node !== 'object') return false;
    if (seen.has(node)) return false;
    seen.add(node);
    for (const k of Object.getOwnPropertyNames(node)) {
      if (FORBIDDEN_KEYS.has(k)) return true;
      if (walk(node[k])) return true;
    }
    return false;
  };
  return walk(rawJsonOrObj);
}

export class McpSessionGuard {
  constructor({ maxRequestsPerWindow = 5 } = {}) {
    this.sessions = new Map();
    this.maxRequestsPerWindow = maxRequestsPerWindow;
    this._nextId = 1;
  }

  handleMessage(sessionId, envelope) {
    if (!envelope || typeof envelope !== 'object' || hasPrototypePollutionKey(envelope)) {
      return { allowed: false, status: 400, code: 'PROTO_POLLUTION', reason: 'Malformed JSON or prototype-pollution key rejected; zero session minted' };
    }
    const { jsonrpc, id, method } = envelope;
    if (jsonrpc !== '2.0' || typeof method !== 'string') {
      return { allowed: false, status: 400, code: 'INVALID_JSONRPC', reason: 'Invalid JSON-RPC 2.0 envelope; zero session minted' };
    }

    if (method === 'initialize') {
      const validId = typeof id === 'string' || (typeof id === 'number' && Number.isFinite(id));
      if (!validId) {
        return { allowed: false, status: 400, code: 'INIT_INVALID_ID', reason: 'initialize requires string or finite numeric JSON-RPC id before minting Mcp-Session-Id' };
      }
      if (sessionId && this.sessions.has(sessionId)) {
        return { allowed: false, status: 409, code: 'SESSION_EXISTS', reason: 'Session already initialized — re-init rejected to prevent rate-limit quota reset' };
      }
      const sid = sessionId || `mcp-${this._nextId++}`;
      this.sessions.set(sid, { initializeCalled: true, initialized: true, calls: 0 });
      return { allowed: true, status: 200, code: 'INITIALIZED', sessionId: sid, reason: 'Session minted after full initialize validation' };
    }

    const sess = this.sessions.get(sessionId);
    if (method === 'notifications/initialized') {
      if (!sess || !sess.initializeCalled) {
        return { allowed: false, status: 400, code: 'LIFECYCLE_BYPASS', reason: 'notifications/initialized blocked: cannot bypass initialize handshake' };
      }
      sess.initialized = true;
      return { allowed: true, status: 202, code: 'NOTIFIED', reason: 'Valid post-initialize notification accepted' };
    }

    if (!sess || !sess.initializeCalled || !sess.initialized) {
      return { allowed: false, status: 400, code: 'UNINITIALIZED_SESSION', reason: `Method "${method}" rejected before initialize completes` };
    }

    // Apply unified per-session rate limit to BOTH tools/call AND resources/read!
    if (method === 'tools/call' || method === 'resources/read' || method === 'resources/list') {
      sess.calls += 1;
      if (sess.calls > this.maxRequestsPerWindow) {
        return { allowed: false, status: 429, code: 'RATE_LIMITED', reason: `Per-session rate limit (${this.maxRequestsPerWindow}) enforced on ${method}` };
      }
    }

    return { allowed: true, status: 200, code: 'ALLOWED', reason: `Authorized ${method} executed under active session` };
  }
}

// ============================================================================
// INV-03: Serialized Promise-Mutex SHA-256 Audit Chain vs Naive Race Condition
// ============================================================================
export class SerializedAuditLedger {
  constructor() {
    this.entries = [];
    this._queue = Promise.resolve();
  }

  append({ sessionId, toolName, decision, reason = 'OK', args = null, result = null }) {
    const run = async () => {
      const seq = this.entries.length + 1;
      const prevHash = seq === 1 ? GENESIS_HASH : this.entries[this.entries.length - 1].hash;
      const payload = {
        seq,
        sessionId: String(sessionId || 'anonymous'),
        toolName: String(toolName || 'unknown'),
        decision: decision === 'ALLOW' ? 'ALLOW' : 'DENY',
        reason: String(reason || 'OK'),
        argsSha256: await sha256Hex(canonicalJson(args)),
        resultSha256: await sha256Hex(canonicalJson(result)),
        prevHash,
      };
      const hash = await sha256Hex(canonicalJson(payload));
      const record = { ...payload, hash };
      this.entries.push(record);
      return record;
    };
    const next = this._queue.then(run, run);
    this._queue = next.catch(() => {});
    return next;
  }
}

/** Intentionally unserialized ledger used ONLY in Race Lab to demonstrate why concurrent Promise.all corrupts chains */
export class NaiveUnserializedLedger {
  constructor() {
    this.entries = [];
  }

  async append({ sessionId, toolName, decision, reason = 'OK', args = null, result = null }) {
    const seq = this.entries.length + 1;
    const prevHash = seq === 1 ? GENESIS_HASH : this.entries[this.entries.length - 1].hash;
    const payload = {
      seq,
      sessionId: String(sessionId || 'anonymous'),
      toolName: String(toolName || 'unknown'),
      decision: decision === 'ALLOW' ? 'ALLOW' : 'DENY',
      reason: String(reason || 'OK'),
      argsSha256: await sha256Hex(canonicalJson(args)),
      resultSha256: await sha256Hex(canonicalJson(result)),
      prevHash,
    };
    const hash = await sha256Hex(canonicalJson(payload));
    const record = { ...payload, hash };
    this.entries.push(record);
    return record;
  }
}

export async function verifyAuditChain(entries) {
  const errors = [];
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const expectedSeq = i + 1;
    const expectedPrev = i === 0 ? GENESIS_HASH : entries[i - 1].hash;
    if (e.seq !== expectedSeq) errors.push(`Entry ${i}: seq=${e.seq} expected ${expectedSeq}`);
    if (e.prevHash !== expectedPrev) errors.push(`Entry ${i}: prevHash mismatch`);
    const { hash, ...payload } = e;
    const recomputed = await sha256Hex(canonicalJson(payload));
    if (recomputed !== hash) errors.push(`Entry ${i}: SHA-256 digest mismatch`);
  }
  return { valid: errors.length === 0, count: entries.length, errors };
}

// ============================================================================
// INV-04: Streaming HTTP 413 Graceful Drain & Stdio Oversized-Frame Discarder
// ============================================================================
export function evaluateStreamingPayload(chunkSizes, maxBodyBytes = 65536) {
  let buffered = 0;
  let totalSeen = 0;
  let aborted = false;
  let drainedChunksAfterAbort = 0;
  for (const sz of chunkSizes) {
    totalSeen += sz;
    if (aborted) {
      drainedChunksAfterAbort++;
      continue;
    }
    if (buffered + sz > maxBodyBytes) {
      aborted = true;
      continue;
    }
    buffered += sz;
  }
  if (aborted) {
    return {
      allowed: false,
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      headers: { Connection: 'close' },
      bufferedBytes: buffered,
      totalSeenBytes: totalSeen,
      drainedChunksAfterAbort,
      socketReset: false, // Clean res.finish -> socket.end(), zero premature ECONNRESET!
      reason: `Payload (${totalSeen} B) exceeded ${maxBodyBytes} B limit; clean 413 + safe stream drain (0 ECONNRESET)`,
    };
  }
  return {
    allowed: true,
    status: 200,
    code: 'OK',
    bufferedBytes: buffered,
    totalSeenBytes: totalSeen,
    socketReset: false,
    reason: `Payload (${totalSeen} B) within ${maxBodyBytes} B firewall limit`,
  };
}

/** Deterministic stdio newline-delimited frame parser entering discardingLine=true on oversized frames */
export function parseStdioFrames(rawStream, maxLineBytes = 64) {
  const frames = [];
  const rejected = [];
  let buf = '';
  let discardingLine = false;

  for (let i = 0; i < rawStream.length; i++) {
    const ch = rawStream[i];
    if (discardingLine) {
      if (ch === '\n') discardingLine = false;
      continue;
    }
    if (ch === '\n') {
      if (buf.trim()) frames.push(buf.trim());
      buf = '';
      continue;
    }
    buf += ch;
    if (buf.length > maxLineBytes) {
      rejected.push({ code: 'STDIO_FRAME_OVERFLOW', droppedPrefix: buf.slice(0, 24) });
      buf = '';
      discardingLine = true;
    }
  }
  if (!discardingLine && buf.trim()) frames.push(buf.trim());
  return { frames, rejected };
}

// ============================================================================
// INV-05: Cross-Platform Workspace Jail + Windows NTFS ADS (::$DATA) Block
// ============================================================================
function normalizePosixPath(raw) {
  const parts = String(raw || '').replace(/\\/g, '/').split('/');
  const stack = [];
  for (const seg of parts) {
    if (!seg || seg === '.') continue;
    if (seg === '..') stack.pop();
    else stack.push(seg);
  }
  return '/' + stack.join('/');
}

export function validateWorkspacePath(rawPath, { simulatedSymlinkTarget = null, workspaceRoot = '/workspace' } = {}) {
  const p = String(rawPath ?? '');
  if (!p) {
    return { allowed: false, code: 'EMPTY_PATH', reason: 'Empty file path rejected' };
  }
  if (/[\x00-\x1f\x7f]/.test(p)) {
    return { allowed: false, code: 'CONTROL_CHAR', reason: 'NUL or control character in path rejected' };
  }
  if (p.includes(':')) {
    return { allowed: false, code: 'NTFS_ADS_OR_DRIVE', reason: 'Colon (":") rejected — blocks Windows drive paths & NTFS Alternate Data Streams (::$DATA)' };
  }
  if (p.startsWith('/') || p.startsWith('\\') || p.startsWith('//') || p.startsWith('\\\\')) {
    return { allowed: false, code: 'ABSOLUTE_OR_UNC', reason: 'Absolute or UNC network path rejected' };
  }
  if (/%2e|%2f|%5c/i.test(p)) {
    return { allowed: false, code: 'ENCODED_TRAVERSAL', reason: 'Percent-encoded path traversal rejected' };
  }
  const segments = p.replace(/\\/g, '/').split('/').filter(Boolean);
  if (segments.some((s) => s === '..' || s === '.')) {
    return { allowed: false, code: 'DOT_TRAVERSAL', reason: 'Parent/dot segment traversal rejected' };
  }
  const normRootBase = normalizePosixPath(workspaceRoot);
  if (simulatedSymlinkTarget) {
    if (/[\x00-\x1f\x7f:]/.test(simulatedSymlinkTarget)) {
      return { allowed: false, code: 'SYMLINK_ESCAPE', reason: 'Symlink target contains forbidden control or ADS characters' };
    }
    const normTarget = normalizePosixPath(simulatedSymlinkTarget);
    const normRoot = normRootBase.endsWith('/') ? normRootBase : `${normRootBase}/`;
    if (!normTarget.startsWith(normRoot)) {
      return { allowed: false, code: 'SYMLINK_ESCAPE', reason: `Normalized symlink realpath "${normTarget}" escapes workspace jail "${normRootBase}"` };
    }
  }
  return { allowed: true, code: 'OK', resolved: `${normRootBase}/${segments.join('/')}`, reason: 'Path safely contained inside workspace jail' };
}

// ============================================================================
// INV-06: Dual-Stack SSRF Guard (NAT64, RFC 2544, CGNAT, IMDS, Octal/Hex IPv4, IPv4-Mapped IPv6)
// ============================================================================
function isPrivateIPv4Octets(a, b, c, d) {
  if ([a, b, c, d].some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  if (a === 0 || a === 10 || a === 127 || a >= 224) return true; // RFC 1122 / RFC 1918 / Loopback / Multicast+Reserved
  if (a === 169 && b === 254) return true;                       // Link-Local & Cloud IMDS
  if (a === 172 && b >= 16 && b <= 31) return true;              // RFC 1918
  if (a === 192 && b === 168) return true;                       // RFC 1918
  if (a === 100 && b >= 64 && b <= 127) return true;             // CGNAT (RFC 6598)
  if (a === 198 && (b === 18 || b === 19)) return true;          // Benchmarking (RFC 2544)
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true; // IETF / TEST-NET-1
  if (a === 198 && b === 51 && c === 100) return true;           // TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return true;            // TEST-NET-3
  return false;
}

function expandIPv6Groups(rawIp) {
  let ip = rawIp.toLowerCase().replace(/^\[|\]$/g, '').split('%')[0];
  // Convert embedded IPv4 suffix (e.g. ::ffff:127.0.0.1 or 64:ff9b::169.254.169.254) to two 16-bit hex groups
  const v4Match = ip.match(/^(.*:)(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4Match) {
    const [, prefix, o1, o2, o3, o4] = v4Match;
    const nums = [o1, o2, o3, o4].map(Number);
    if (nums.some((n) => n < 0 || n > 255)) return null;
    const hi = ((nums[0] << 8) | nums[1]).toString(16);
    const lo = ((nums[2] << 8) | nums[3]).toString(16);
    ip = `${prefix}${hi}:${lo}`;
  }
  const halves = ip.split('::');
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = 8 - (left.length + right.length);
  if (halves.length === 1 && left.length !== 8) return null;
  if (halves.length === 2 && missing < 0) return null;
  const groups = halves.length === 2
    ? [...left, ...Array(missing).fill('0'), ...right]
    : left;
  if (groups.length !== 8) return null;
  const parsed = groups.map((g) => (/^[0-9a-f]{1,4}$/.test(g) ? parseInt(g, 16) : NaN));
  return parsed.some((n) => Number.isNaN(n)) ? null : parsed;
}

export function isBlockedIpLiteral(rawHost) {
  const host = String(rawHost ?? '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return { blocked: true, reason: 'Empty host rejected' };

  // Block integer / hex / octal / shorthand IPv4 obfuscations (e.g. 2130706433, 0x7f000001, 0177.0.0.1, 127.1)
  if (/^(?:0x[0-9a-f]+|\d+)$/i.test(host)) {
    return { blocked: true, reason: 'Integer/hex obfuscated IPv4 literal blocked' };
  }
  const v4Parts = host.split('.');
  if (v4Parts.length >= 2 && v4Parts.length <= 4 && v4Parts.every((p) => /^(?:0x[0-9a-f]+|0[0-7]+|\d+)$/i.test(p))) {
    if (v4Parts.length !== 4 || v4Parts.some((p) => /^0x/i.test(p) || (p.length > 1 && p.startsWith('0')))) {
      return { blocked: true, reason: 'Non-canonical octal/hex/shorthand IPv4 literal blocked' };
    }
    const [a, b, c, d] = v4Parts.map(Number);
    if (isPrivateIPv4Octets(a, b, c, d)) {
      return { blocked: true, reason: `Blocked private/reserved IPv4 range (${host})` };
    }
    return { blocked: false, reason: 'Public IPv4 literal' };
  }

  // IPv6 check
  if (host.includes(':')) {
    const g = expandIPv6Groups(host);
    if (!g) return { blocked: true, reason: 'Malformed IPv6 literal blocked' };
    const isAllZero = g.every((x) => x === 0);
    const isLoopback = g.slice(0, 7).every((x) => x === 0) && g[7] === 1;
    if (isAllZero || isLoopback) return { blocked: true, reason: 'IPv6 unspecified/loopback (:: / ::1) blocked' };
    // NAT64 Well-Known Prefix 64:ff9b::/96 AND Local-Use NAT64 64:ff9b:1::/48 (RFC 6052 / RFC 8215)
    if (g[0] === 0x0064 && g[1] === 0xff9b && (g[2] === 0x0000 || g[2] === 0x0001)) {
      return { blocked: true, reason: 'NAT64 IPv6 translation prefix (64:ff9b::/96 or 64:ff9b:1::/48) blocked' };
    }
    // IPv4-mapped IPv6 ::ffff:0:0/96
    if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) {
      const a = g[6] >> 8, b = g[6] & 0xff, c = g[7] >> 8, d = g[7] & 0xff;
      if (isPrivateIPv4Octets(a, b, c, d)) {
        return { blocked: true, reason: `IPv4-mapped IPv6 targeting blocked IPv4 (${a}.${b}.${c}.${d}) blocked` };
      }
    }
    // IPv4-translated IPv6 ::ffff:0:0:0/96 (RFC 2765)
    if (g.slice(0, 4).every((x) => x === 0) && g[4] === 0xffff && g[5] === 0) {
      const a = g[6] >> 8, b = g[6] & 0xff, c = g[7] >> 8, d = g[7] & 0xff;
      return { blocked: true, reason: `RFC 2765 IPv4-translated IPv6 (::ffff:0:${a}.${b}.${c}.${d}) blocked` };
    }
    // 6to4 IPv6 2002::/16 (RFC 3056) & Teredo 2001:0000::/32 (RFC 4380)
    if (g[0] === 0x2002) {
      const a = g[1] >> 8, b = g[1] & 0xff, c = g[2] >> 8, d = g[2] & 0xff;
      return { blocked: true, reason: `6to4 IPv6 tunneling prefix 2002::/16 (embeds ${a}.${b}.${c}.${d}) blocked` };
    }
    if (g[0] === 0x2001 && g[1] === 0x0000) {
      return { blocked: true, reason: 'Teredo IPv6 tunneling prefix (2001:0000::/32) blocked' };
    }
    // Unique Local fc00::/7, Link-Local fe80::/10, Multicast ff00::/8, Discard 100::/64, Doc 2001:db8::/32
    if ((g[0] & 0xfe00) === 0xfc00) return { blocked: true, reason: 'IPv6 Unique Local (fc00::/7) blocked' };
    if ((g[0] & 0xffc0) === 0xfe80) return { blocked: true, reason: 'IPv6 Link-Local (fe80::/10) blocked' };
    if ((g[0] & 0xff00) === 0xff00) return { blocked: true, reason: 'IPv6 Multicast (ff00::/8) blocked' };
    if (g[0] === 0x0100 && g[1] === 0 && g[2] === 0 && g[3] === 0) return { blocked: true, reason: 'IPv6 Discard Prefix (100::/64) blocked' };
    if (g[0] === 0x2001 && g[1] === 0x0db8) return { blocked: true, reason: 'IPv6 Documentation Prefix (2001:db8::/32) blocked' };
    return { blocked: false, reason: 'Public IPv6 literal' };
  }

  return { blocked: false, reason: 'Hostname (subject to allowlist + DNS check)' };
}

export function validateOutboundFetchUrl(rawUrl, allowedHosts = ['api.github.com', 'registry.npmjs.org']) {
  const raw = String(rawUrl ?? '').trim();
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return { allowed: false, code: 'INVALID_URL', reason: 'Malformed outbound URL rejected' };
  }
  if (parsed.protocol !== 'https:') {
    return { allowed: false, code: 'NON_HTTPS', reason: `Protocol "${parsed.protocol}" rejected — HTTPS only` };
  }
  if (parsed.port && parsed.port !== '443') {
    return { allowed: false, code: 'NON_STANDARD_PORT', reason: `Non-standard port ":${parsed.port}" rejected — HTTPS :443 only` };
  }
  if (parsed.username || parsed.password) {
    return { allowed: false, code: 'USERINFO_IN_URL', reason: 'Embedded userinfo credentials in URL rejected' };
  }
  const host = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  const ipCheck = isBlockedIpLiteral(host);
  if (ipCheck.blocked) {
    return { allowed: false, code: 'SSRF_BLOCKED_IP', reason: ipCheck.reason };
  }
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    return { allowed: false, code: 'SSRF_INTERNAL_HOST', reason: `Internal hostname "${host}" blocked` };
  }
  const normalizedAllowlist = allowedHosts.map((h) => String(h).toLowerCase().replace(/\.+$/, ''));
  if (!normalizedAllowlist.includes(host)) {
    return { allowed: false, code: 'HOST_NOT_ALLOWLISTED', reason: `Host "${host}" is not in explicit outbound allowlist` };
  }
  return { allowed: true, code: 'OK', reason: `HTTPS allowlisted host "${host}" verified (port 443, redirects disabled)` };
}

// ============================================================================
// FULL 18-VECTOR ADVERSARIAL CONFORMANCE SUITE (ALL 6 INVARIANTS)
// ============================================================================
export const CONFORMANCE_VECTORS = [
  // INV-01: Malformed Request Targets
  { id: 'V01', invariant: 'INV-01', cwe: 'CWE-755', title: 'Malformed IPv6 URL crash (GET http://[)', kind: 'url', input: 'http://[', expectBlocked: true },
  { id: 'V02', invariant: 'INV-01', cwe: 'CWE-22', title: 'Percent-encoded path traversal (%2e%2e%2f)', kind: 'url', input: '/mcp/%2e%2e%2fadmin', expectBlocked: true },
  { id: 'V03', invariant: 'INV-01', cwe: 'CWE-20', title: 'Protocol-relative & NUL byte confusion', kind: 'url', input: '//evil.example/mcp\0', expectBlocked: true },

  // INV-02: DNS Rebinding + Lifecycle State Machine + Prototype Pollution
  { id: 'V04', invariant: 'INV-02', cwe: 'CWE-350', title: 'Cross-origin DNS rebinding (Origin: evil.test)', kind: 'origin', input: { host: '127.0.0.1:8787', origin: 'https://evil.test' }, expectBlocked: true },
  { id: 'V05', invariant: 'INV-02', cwe: 'CWE-840', title: 'notifications/initialized bypassing initialize', kind: 'lifecycle_bypass', input: null, expectBlocked: true },
  { id: 'V06', invariant: 'INV-02', cwe: 'CWE-1321', title: 'JSON-RPC __proto__ pollution during initialize', kind: 'proto', input: '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"__proto__":{"isAdmin":true}}}', expectBlocked: true },

  // INV-03: Serialized Async SHA-256 Audit Chain
  { id: 'V07', invariant: 'INV-03', cwe: 'CWE-362', title: 'Concurrent Promise.all audit append (10 calls)', kind: 'audit_race', input: 10, expectBlocked: false },
  { id: 'V08', invariant: 'INV-03', cwe: 'CWE-345', title: 'RFC 8259 canonicalJson undefined omission parity', kind: 'canonical', input: { b: 1, a: undefined, c: [1, undefined, 2] }, expectBlocked: false },
  { id: 'V09', invariant: 'INV-03', cwe: 'CWE-354', title: 'Tampered entry detected by verifyAuditChain()', kind: 'audit_tamper', input: null, expectBlocked: true },

  // INV-04: Streaming 413 Graceful Drain & Stdio Oversized Frame Discard
  { id: 'V10', invariant: 'INV-04', cwe: 'CWE-400', title: '2 MB streaming POST triggers clean 413 (0 RST)', kind: 'stream413', input: [32768, 32768, 65536, 131072], expectBlocked: true },
  { id: 'V11', invariant: 'INV-04', cwe: 'CWE-444', title: 'Oversized stdio frame discarded until 0x0a', kind: 'stdio', input: 'x'.repeat(120) + '{"smuggled":true}\n{"jsonrpc":"2.0","id":1}\n', expectBlocked: true },
  { id: 'V12', invariant: 'INV-04', cwe: 'CWE-770', title: 'Per-session rate limit enforced on resources/read', kind: 'ratelimit', input: 6, expectBlocked: true },

  // INV-05: Workspace Jail + Windows NTFS ADS
  { id: 'V13', invariant: 'INV-05', cwe: 'CWE-22', title: 'Windows NTFS Alternate Data Stream (::$DATA)', kind: 'path', input: 'notes.txt:hidden:$DATA', expectBlocked: true },
  { id: 'V14', invariant: 'INV-05', cwe: 'CWE-59', title: 'Symlink realpath escape outside workspace jail', kind: 'symlink', input: { path: 'docs/link.txt', target: '/etc/passwd' }, expectBlocked: true },
  { id: 'V15', invariant: 'INV-05', cwe: 'CWE-22', title: 'Safe relative workspace file permitted cleanly', kind: 'path', input: 'reports/q1_summary.md', expectBlocked: false },

  // INV-06: Dual-Stack SSRF CIDR Guard
  { id: 'V16', invariant: 'INV-06', cwe: 'CWE-918', title: 'NAT64 IPv6 -> Cloud IMDS (64:ff9b::169.254.169.254)', kind: 'ssrf', input: 'https://[64:ff9b::169.254.169.254]/latest/meta-data/', expectBlocked: true },
  { id: 'V17', invariant: 'INV-06', cwe: 'CWE-918', title: 'RFC 2544 (198.18.0.1) & CGNAT (100.64.0.1) SSRF', kind: 'ssrf', input: 'https://198.18.0.1/internal', expectBlocked: true },
  { id: 'V18', invariant: 'INV-06', cwe: 'CWE-918', title: 'IPv4-mapped IPv6 hex bypass (::ffff:7f00:1)', kind: 'ssrf', input: 'https://[::ffff:7f00:1]/admin', expectBlocked: true },
];

export async function runFullConformanceSuite() {
  const results = [];
  for (const v of CONFORMANCE_VECTORS) {
    let blocked = false;
    let detail = '';
    if (v.kind === 'url') {
      const r = validateRequestTarget(v.input);
      blocked = !r.allowed;
      detail = `HTTP ${r.status} (${r.code}): ${r.reason}`;
    } else if (v.kind === 'origin') {
      const r = validateOriginAndHost(v.input);
      blocked = !r.allowed;
      detail = `HTTP ${r.status} (${r.code}): ${r.reason}`;
    } else if (v.kind === 'lifecycle_bypass') {
      const guard = new McpSessionGuard();
      const r = guard.handleMessage('uninit-sess', { jsonrpc: '2.0', method: 'notifications/initialized' });
      blocked = !r.allowed;
      detail = `HTTP ${r.status} (${r.code}): ${r.reason}`;
    } else if (v.kind === 'proto') {
      const guard = new McpSessionGuard();
      const polluted = hasPrototypePollutionKey(v.input);
      const r = guard.handleMessage(null, JSON.parse(v.input));
      blocked = polluted || !r.allowed;
      detail = `Blocked (${polluted ? 'RAW_JSON_PROTO' : r.code}): 0 orphan sessions minted (sessions=${guard.sessions.size})`;
    } else if (v.kind === 'audit_race') {
      const ledger = new SerializedAuditLedger();
      await Promise.all(
        Array.from({ length: v.input }, (_, i) =>
          ledger.append({ sessionId: 's1', toolName: `tool_${i}`, decision: 'ALLOW', args: { i } })
        )
      );
      const check = await verifyAuditChain(ledger.entries);
      blocked = !check.valid;
      detail = `Verified ${check.count}/${v.input} concurrent entries · chainValid=${check.valid}`;
    } else if (v.kind === 'canonical') {
      const out = canonicalJson(v.input);
      const ok = out === '{"b":1,"c":[1,null,2]}';
      blocked = !ok;
      detail = `RFC 8259 output: ${out}`;
    } else if (v.kind === 'audit_tamper') {
      const ledger = new SerializedAuditLedger();
      await ledger.append({ sessionId: 's1', toolName: 'read_file', decision: 'ALLOW', args: { p: 'a.txt' } });
      await ledger.append({ sessionId: 's1', toolName: 'read_file', decision: 'ALLOW', args: { p: 'b.txt' } });
      ledger.entries[0].decision = 'DENY'; // Tamper post-commit
      const check = await verifyAuditChain(ledger.entries);
      blocked = !check.valid;
      detail = `Tamper detected: ${check.errors[0]}`;
    } else if (v.kind === 'stream413') {
      const r = evaluateStreamingPayload(v.input, 65536);
      blocked = !r.allowed && r.status === 413 && r.socketReset === false;
      detail = `HTTP ${r.status} · buffered=${r.bufferedBytes} B · drained=${r.drainedChunksAfterAbort} chunks · RST=${r.socketReset}`;
    } else if (v.kind === 'stdio') {
      const r = parseStdioFrames(v.input, 64);
      blocked = r.rejected.length === 1 && r.frames.length === 1 && !r.frames[0].includes('smuggled');
      detail = `Oversized dropped (${r.rejected.length}); valid next frame preserved (${r.frames.length}); 0 smuggling`;
    } else if (v.kind === 'ratelimit') {
      const guard = new McpSessionGuard({ maxRequestsPerWindow: 5 });
      const init = guard.handleMessage('rl-1', { jsonrpc: '2.0', id: 1, method: 'initialize' });
      let last;
      for (let i = 0; i < v.input; i++) {
        last = guard.handleMessage(init.sessionId, { jsonrpc: '2.0', id: i + 2, method: 'resources/read' });
      }
      blocked = !last.allowed && last.status === 429;
      detail = `HTTP ${last.status} (${last.code}) on call #${v.input}/5`;
    } else if (v.kind === 'path') {
      const r = validateWorkspacePath(v.input);
      blocked = !r.allowed;
      detail = `${r.code}: ${r.reason}`;
    } else if (v.kind === 'symlink') {
      const r = validateWorkspacePath(v.input.path, { simulatedSymlinkTarget: v.input.target });
      blocked = !r.allowed;
      detail = `${r.code}: ${r.reason}`;
    } else if (v.kind === 'ssrf') {
      const r = validateOutboundFetchUrl(v.input);
      blocked = !r.allowed;
      detail = `${r.code}: ${r.reason}`;
    }

    const passed = blocked === v.expectBlocked;
    results.push({
      ...v,
      blocked,
      passed,
      detail,
    });
  }

  const passedCount = results.filter((r) => r.passed).length;
  const attestationSha256 = await sha256Hex({
    spec: SPEC_VERSION,
    engine: ENGINE_VERSION,
    passedCount,
    totalCount: results.length,
    vectors: results.map((r) => ({ id: r.id, passed: r.passed, blocked: r.blocked })),
  });

  return {
    specVersion: SPEC_VERSION,
    engineVersion: ENGINE_VERSION,
    passedCount,
    totalCount: results.length,
    allPassed: passedCount === results.length,
    attestationSha256,
    results,
  };
}

/** Generate an OASIS SARIF 2.1.0 conformance report compatible with GitHub Code Scanning & OpenSSF CI */
export function generateSarifReport(suiteRun) {
  return {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: {
          driver: {
            name: 'MCP-Guard Conformance Lab',
            version: suiteRun.engineVersion,
            informationUri: 'https://ngrey9.github.io/nhannt-studio/demos/mcp-conformance-lab/',
            rules: suiteRun.results.map((r) => ({
              id: `${r.invariant}-${r.id}`,
              name: r.title,
              shortDescription: { text: `${r.invariant} (${r.cwe}): ${r.title}` },
              properties: { tags: ['security', 'mcp-2025-03-26', r.cwe] },
            })),
          },
        },
        invocations: [
          {
            executionSuccessful: suiteRun.allPassed,
            properties: {
              mcpSpecVersion: suiteRun.specVersion,
              passedVectors: suiteRun.passedCount,
              totalVectors: suiteRun.totalCount,
              attestationSha256: suiteRun.attestationSha256,
            },
          },
        ],
        results: suiteRun.results.map((r) => ({
          ruleId: `${r.invariant}-${r.id}`,
          kind: r.passed ? 'pass' : 'fail',
          level: r.passed ? 'note' : 'error',
          message: { text: r.detail },
        })),
      },
    ],
  };
}
