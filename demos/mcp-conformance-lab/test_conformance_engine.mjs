import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPEC_VERSION,
  canonicalJson,
  sha256Hex,
  validateRequestTarget,
  validateOriginAndHost,
  hasPrototypePollutionKey,
  McpSessionGuard,
  SerializedAuditLedger,
  NaiveUnserializedLedger,
  verifyAuditChain,
  evaluateStreamingPayload,
  parseStdioFrames,
  validateWorkspacePath,
  isBlockedIpLiteral,
  validateOutboundFetchUrl,
  runFullConformanceSuite,
  generateSarifReport,
} from './conformance-engine.mjs';

test('1. INV-01 rejects malformed URL http://[, NUL bytes, backslashes & encoded traversal safely with 400', () => {
  for (const bad of ['http://[', '/mcp\0', '/mcp\\admin', '//evil.test/mcp', '/mcp/%2e%2e%2fsecret', '/mcp/%252e%252e']) {
    const r = validateRequestTarget(bad);
    assert.equal(r.allowed, false, `Expected ${bad} to be rejected`);
    assert.equal(r.status, 400);
  }
  const ok = validateRequestTarget('/mcp');
  assert.equal(ok.allowed, true);
  assert.equal(ok.status, 200);
});

test('2. INV-02 blocks DNS rebinding non-loopback Host and cross-origin Origin headers with 403', () => {
  assert.equal(validateOriginAndHost({ host: 'evil.com:8787' }).status, 403);
  assert.equal(validateOriginAndHost({ host: '127.0.0.1:8787', origin: 'https://attacker.example' }).status, 403);
  assert.equal(validateOriginAndHost({ host: '127.0.0.1:8787', origin: 'http://localhost:3000' }).allowed, true);
  assert.equal(validateOriginAndHost({ host: '[::1]:8787' }).allowed, true);
});

test('3. INV-02 enforces two-bit initialize lifecycle and blocks notifications/initialized bypass', () => {
  const g = new McpSessionGuard();
  const bypass = g.handleMessage('s-uninit', { jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(bypass.allowed, false);
  assert.equal(bypass.code, 'LIFECYCLE_BYPASS');

  const callBeforeInit = g.handleMessage('s-uninit', { jsonrpc: '2.0', id: 2, method: 'tools/call' });
  assert.equal(callBeforeInit.allowed, false);
  assert.equal(callBeforeInit.code, 'UNINITIALIZED_SESSION');

  // Malformed initialize (missing id OR non-primitive id {}) must NOT mint an orphan session
  assert.equal(g.handleMessage(null, { jsonrpc: '2.0', method: 'initialize' }).allowed, false);
  assert.equal(g.handleMessage(null, { jsonrpc: '2.0', id: {}, method: 'initialize' }).allowed, false);
  assert.equal(g.handleMessage(null, { jsonrpc: '2.0', id: NaN, method: 'initialize' }).allowed, false);
  assert.equal(g.sessions.size, 0);

  // Re-initializing an existing session must NOT reset rate-limit quota
  const okInit = g.handleMessage('victim-1', { jsonrpc: '2.0', id: 1, method: 'initialize' });
  assert.equal(okInit.allowed, true);
  assert.equal(g.handleMessage('victim-1', { jsonrpc: '2.0', id: 2, method: 'tools/call' }).allowed, true);
  const reInit = g.handleMessage('victim-1', { jsonrpc: '2.0', id: 3, method: 'initialize' });
  assert.equal(reInit.allowed, false);
  assert.equal(reInit.status, 409);
  assert.equal(g.sessions.get('victim-1').calls, 1);
});

test('4. INV-02 rejects __proto__, constructor & prototype pollution (including non-enumerable own keys)', () => {
  assert.equal(hasPrototypePollutionKey('{"__proto__":{"polluted":true}}'), true);
  assert.equal(hasPrototypePollutionKey({ nested: { constructor: { prototype: {} } } }), true);
  const hiddenProto = Object.create(null);
  Object.defineProperty(hiddenProto, '__proto__', { value: { admin: true }, enumerable: false });
  assert.equal(hasPrototypePollutionKey(hiddenProto), true);
  assert.equal(hasPrototypePollutionKey({ safe: ['a', 'b'] }), false);
});

test('5. INV-03 SerializedAuditLedger preserves valid SHA-256 chain under 20 concurrent Promise.all calls', async () => {
  const ledger = new SerializedAuditLedger();
  await Promise.all(
    Array.from({ length: 20 }, (_, i) =>
      ledger.append({ sessionId: 'sess-1', toolName: `tool_${i}`, decision: 'ALLOW', args: { idx: i } })
    )
  );
  const res = await verifyAuditChain(ledger.entries);
  assert.equal(res.valid, true);
  assert.equal(res.count, 20);
  assert.match(ledger.entries[19].hash, /^[0-9a-f]{64}$/);
});

test('6. INV-03 NaiveUnserializedLedger demonstrably corrupts chain under concurrent Promise.all', async () => {
  const naive = new NaiveUnserializedLedger();
  await Promise.all(
    Array.from({ length: 8 }, (_, i) =>
      naive.append({ sessionId: 'sess-race', toolName: `t_${i}`, decision: 'ALLOW', args: { i } })
    )
  );
  const res = await verifyAuditChain(naive.entries);
  assert.equal(res.valid, false);
  assert.ok(res.errors.length > 0);
});

test('7. INV-03 canonicalJson complies with RFC 8259 key sorting and undefined handling', () => {
  assert.equal(canonicalJson({ z: 1, a: undefined, b: [1, undefined, 'x'] }), '{"b":[1,null,"x"],"z":1}');
});

test('8. INV-04 streaming 413 rejects oversized payloads cleanly without socket RST and preserves safe payloads', () => {
  const over = evaluateStreamingPayload([40000, 40000, 40000], 65536);
  assert.equal(over.allowed, false);
  assert.equal(over.status, 413);
  assert.equal(over.socketReset, false);
  assert.equal(over.drainedChunksAfterAbort, 1);

  const ok = evaluateStreamingPayload([1024, 2048], 65536);
  assert.equal(ok.allowed, true);
  assert.equal(ok.status, 200);
});

test('9. INV-04 stdio parser enters discardingLine state on oversized frames preventing tail smuggling', () => {
  const stream = 'A'.repeat(100) + '{"method":"evil"}\n{"jsonrpc":"2.0","id":7}\n';
  const res = parseStdioFrames(stream, 64);
  assert.equal(res.rejected.length, 1);
  assert.deepEqual(res.frames, ['{"jsonrpc":"2.0","id":7}']);
});

test('10. INV-04 unified per-session rate limiter throttles resources/read after quota', () => {
  const g = new McpSessionGuard({ maxRequestsPerWindow: 3 });
  const { sessionId } = g.handleMessage('s-rl', { jsonrpc: '2.0', id: 1, method: 'initialize' });
  assert.equal(g.handleMessage(sessionId, { jsonrpc: '2.0', id: 2, method: 'resources/read' }).allowed, true);
  assert.equal(g.handleMessage(sessionId, { jsonrpc: '2.0', id: 3, method: 'resources/read' }).allowed, true);
  assert.equal(g.handleMessage(sessionId, { jsonrpc: '2.0', id: 4, method: 'resources/read' }).allowed, true);
  const blocked = g.handleMessage(sessionId, { jsonrpc: '2.0', id: 5, method: 'resources/read' });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.status, 429);
});

test('11. INV-05 workspace jail blocks Windows NTFS ADS (::$DATA), drive paths, traversal & symlink escape', () => {
  for (const bad of ['notes.txt:hidden:$DATA', 'readme.txt::$DATA', 'C:\\Windows\\win.ini', 'C:secret.txt', '../etc/passwd', '\\\\server\\share\\x']) {
    const r = validateWorkspacePath(bad);
    assert.equal(r.allowed, false, `Expected ${bad} to be rejected`);
  }
  const sym = validateWorkspacePath('docs/out.txt', { simulatedSymlinkTarget: '/etc/shadow', workspaceRoot: '/workspace' });
  assert.equal(sym.allowed, false);
  assert.equal(sym.code, 'SYMLINK_ESCAPE');

  const unnormSym = validateWorkspacePath('docs/link.txt', { simulatedSymlinkTarget: '/workspace/../etc/passwd', workspaceRoot: '/workspace' });
  assert.equal(unnormSym.allowed, false);
  assert.equal(unnormSym.code, 'SYMLINK_ESCAPE');

  const ok = validateWorkspacePath('docs/readme.md');
  assert.equal(ok.allowed, true);
});

test('12. INV-06 SSRF IP guard blocks NAT64, RFC 2544, CGNAT, IMDS, RFC 2765, 6to4, Teredo & octal/hex/int obfuscation', () => {
  const badIps = [
    '127.0.0.1',
    '169.254.169.254',
    '100.64.0.1',
    '198.18.0.1',
    '198.19.255.254',
    '0177.0.0.1',
    '0x7f000001',
    '2130706433',
    '127.1',
    '::1',
    '64:ff9b::169.254.169.254',
    '64:ff9b:1::10.0.0.1',
    '::ffff:127.0.0.1',
    '::ffff:7f00:1',
    '::ffff:0:127.0.0.1',
    '2002:7f00:0001::',
    '2002:a9fe:a9fe::',
    '2001:0000:4136:e378::1',
    'fe80::1',
    'fc00::1',
  ];
  for (const ip of badIps) {
    assert.equal(isBlockedIpLiteral(ip).blocked, true, `Expected ${ip} to be blocked`);
  }
  assert.equal(isBlockedIpLiteral('1.1.1.1').blocked, false);
  assert.equal(isBlockedIpLiteral('2606:4700:4700::1111').blocked, false);
});

test('13. INV-06 outbound fetch guard enforces HTTPS :443, trailing-dot localhost block, allowlist & zero userinfo', () => {
  assert.equal(validateOutboundFetchUrl('http://api.github.com/repos').allowed, false);
  assert.equal(validateOutboundFetchUrl('https://api.github.com:8443/repos').allowed, false);
  assert.equal(validateOutboundFetchUrl('https://localhost./admin', ['localhost.', 'localhost']).allowed, false);
  assert.equal(validateOutboundFetchUrl('https://user:pass@api.github.com/repos').allowed, false);
  assert.equal(validateOutboundFetchUrl('https://evil.example/data').allowed, false);
  assert.equal(validateOutboundFetchUrl('https://[64:ff9b::a9fe:a9fe]/latest').allowed, false);
  assert.equal(validateOutboundFetchUrl('https://[2002:a9fe:a9fe::]/latest').allowed, false);
  assert.equal(validateOutboundFetchUrl('https://api.github.com/repos/NGrey9/nhannt-studio').allowed, true);
  assert.equal(validateOutboundFetchUrl('https://api.github.com:443/repos/NGrey9/nhannt-studio').allowed, true);
});

test('14. Full 18-vector conformance suite executes deterministically with 18/18 PASS and 64-hex SHA-256 attestation', async () => {
  const run = await runFullConformanceSuite();
  assert.equal(run.specVersion, SPEC_VERSION);
  assert.equal(run.totalCount, 18);
  assert.equal(run.passedCount, 18);
  assert.equal(run.allPassed, true);
  assert.match(run.attestationSha256, /^[0-9a-f]{64}$/);
});

test('15. OASIS SARIF 2.1.0 report export conforms to schema with all 18 passing rules and SHA-256 property', async () => {
  const run = await runFullConformanceSuite();
  const sarif = generateSarifReport(run);
  assert.equal(sarif.version, '2.1.0');
  assert.equal(sarif.runs.length, 1);
  assert.equal(sarif.runs[0].tool.driver.rules.length, 18);
  assert.equal(sarif.runs[0].results.length, 18);
  assert.equal(sarif.runs[0].results.every((r) => r.kind === 'pass'), true);
  assert.equal(sarif.runs[0].invocations[0].properties.attestationSha256, run.attestationSha256);
});

test('16. Web Crypto sha256Hex matches canonical empty-string SHA-256 vector', async () => {
  const h = await sha256Hex('');
  assert.equal(h, 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
});
