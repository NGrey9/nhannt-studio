import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeBase58, decodeBase58, isValidSolanaAddress } from './base58.js';
import {
  REFERENCE_MINTS,
  auditParsedMint,
  decodeSolanaTransaction,
  getWireTransactionSpecimens,
  isBlockedIpLiteral,
  inspectSolanaBlinkUrl,
  validateActionsJsonPayload,
  validateRpcUrl,
  fetchLiveSolanaMint,
  sha256Receipt,
  generateSolScopeSarif,
} from './blinks-firewall.mjs';

test('1. Base58 32-byte Solana public key round-trip & strict address validation', () => {
  const pyusd = '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo';
  assert.equal(isValidSolanaAddress(pyusd), true);
  assert.equal(encodeBase58(decodeBase58(pyusd)), pyusd);
  assert.equal(isValidSolanaAddress('not-a-solana-key-0OIl'), false);
});

test('2. Token-2022 PYUSD Mainnet snapshot surfaces PermanentDelegate, TransferFee, TransferHook & ConfidentialTransfers', () => {
  const snap = REFERENCE_MINTS.find((m) => m.id === 'pyusd-mainnet');
  const res = auditParsedMint({ mintAddress: snap.mintAddress, account: snap.account, sourceMode: 'snapshot' });
  assert.equal(res.ok, true);
  assert.equal(res.isToken2022, true);
  assert.equal(res.verdict, 'CRITICAL CONTROLS');
  assert.ok(res.findings.some((f) => f.id === 'SOL-03' && f.severity === 'critical'));
  assert.ok(res.findings.some((f) => f.id === 'SOL-09'));
});

test('3. Token-2022 Adversarial Honeypot triggers CRITICAL PermanentDelegate + 10% TransferFee + TransferHook + Frozen state', () => {
  const snap = REFERENCE_MINTS.find((m) => m.id === 'honeypot-t22');
  const res = auditParsedMint({ mintAddress: snap.mintAddress, account: snap.account, sourceMode: 'fixture' });
  assert.equal(res.ok, true);
  assert.equal(res.verdict, 'CRITICAL CONTROLS');
  assert.ok(res.safetyScore <= 15);
  assert.ok(res.findings.some((f) => f.id === 'SOL-04' && f.severity === 'high'));
  assert.ok(res.findings.some((f) => f.id === 'SOL-05' && f.severity === 'high'));
  assert.ok(res.findings.some((f) => f.id === 'SOL-06' && f.severity === 'critical'));
});

test('4. Classic SPL USDC snapshot scores clean without Token-2022 extension traps', () => {
  const snap = REFERENCE_MINTS.find((m) => m.id === 'usdc-mainnet');
  const res = auditParsedMint({ mintAddress: snap.mintAddress, account: snap.account, sourceMode: 'snapshot' });
  assert.equal(res.ok, true);
  assert.equal(res.isToken2022, false);
  assert.equal(res.verdict, 'CAUTION');
});

test('5. Revoked null permanentDelegate does NOT trigger false-positive CRITICAL penalty', () => {
  const res = auditParsedMint({
    mintAddress: '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo',
    account: {
      owner: 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb',
      data: {
        parsed: {
          type: 'mint',
          info: {
            decimals: 6,
            isInitialized: true,
            mintAuthority: null,
            freezeAuthority: null,
            supply: '1000000',
            extensions: [{ extension: 'permanentDelegate', state: { delegate: null } }],
          },
        },
      },
    },
  });
  assert.equal(res.ok, true);
  assert.equal(res.verdict, 'LOW RISK');
  assert.equal(res.safetyScore, 100);
});

test('6. Binary wire decoder distinguishes Safe Payment Blink (ALLOW) vs SetAuthority/Assign Drainer (BLOCK)', () => {
  const specimens = getWireTransactionSpecimens();
  const safeSpec = specimens.find((s) => s.id === 'safe_blink');
  const drainerSpec = specimens.find((s) => s.id === 'drainer_trap');
  const safe = decodeSolanaTransaction(safeSpec.base64);
  assert.equal(safe.ok, true);
  assert.equal(safe.verdict, 'ALLOW · SAFE');

  const drainer = decodeSolanaTransaction(drainerSpec.base64);
  assert.equal(drainer.ok, true);
  assert.equal(drainer.verdict, 'BLOCK · CRITICAL');
  assert.ok(drainer.alerts.some((f) => f.ruleId === 'TX-CRIT-01'));
  assert.ok(drainer.alerts.some((f) => f.ruleId === 'TX-CRIT-02'));
});

test('7. Binary wire decoder flags SPL Approve + Priority Fee Spike specimen accurately', () => {
  const specimens = getWireTransactionSpecimens();
  const approveSpec = specimens.find((s) => s.id === 'delegate_approve');
  const feeApprove = decodeSolanaTransaction(approveSpec.base64);
  assert.equal(feeApprove.ok, true);
  assert.equal(feeApprove.verdict, 'WARN · HIGH RISK');
  assert.ok(feeApprove.alerts.some((f) => f.ruleId === 'TX-HIGH-01'));
});

test('8. Binary wire decoder gracefully rejects malformed Base64 and truncated payloads without throwing', () => {
  assert.equal(decodeSolanaTransaction('!!!not-base64!!!').ok, false);
  assert.equal(decodeSolanaTransaction('AQIDBA==').ok, false);
});

test('9. Solana Blink URL inspector unwraps official https://dial.to only and rejects spoofed dial.to lookalikes', () => {
  const direct = inspectSolanaBlinkUrl('solana-action:https://jupiter.exchange/api/actions/swap-sol-usdc');
  assert.equal(direct.allowed, true);
  assert.equal(direct.host, 'jupiter.exchange');
  assert.equal(direct.actionsJsonUrl, 'https://jupiter.exchange/actions.json');

  const inter = inspectSolanaBlinkUrl('https://dial.to/?action=solana-action:https://actions.dialect.to/api/donate');
  assert.equal(inter.allowed, true);
  assert.equal(inter.wrapper, 'interstitial+solana-action');
  assert.equal(inter.host, 'actions.dialect.to');

  // Spoofed interstitial domains or insecure http://dial.to must NOT be unwrapped as official dial.to!
  const spoof1 = inspectSolanaBlinkUrl('https://evil-dial.to/?action=solana-action:https://actions.dialect.to/api/donate');
  assert.equal(spoof1.wrapper, 'direct');
  assert.equal(spoof1.host, 'evil-dial.to');
  const spoof2 = inspectSolanaBlinkUrl('https://attacker.dial.to/?action=solana-action:https://actions.dialect.to/api/donate');
  assert.equal(spoof2.wrapper, 'direct');
  assert.equal(spoof2.host, 'attacker.dial.to');
  const httpDial = inspectSolanaBlinkUrl('http://dial.to/?action=solana-action:https://actions.dialect.to/api/donate');
  assert.equal(httpDial.allowed, false);
  assert.equal(httpDial.code, 'BLINK_UNSAFE_INTERSTITIAL');
});

test('10. Solana Blink URL inspector blocks HTTP, non-443 ports, userinfo phishing, nested schemes & Punycode homographs', () => {
  assert.equal(inspectSolanaBlinkUrl('solana-action:http://evil.example/pay').code, 'BLINK_NON_HTTPS');
  assert.equal(inspectSolanaBlinkUrl('solana-action:https://jupiter.exchange:8443/pay').code, 'BLINK_NON_443_PORT');
  assert.equal(inspectSolanaBlinkUrl('solana-action:https://phantom.app@evil.example/pay').code, 'BLINK_USERINFO');
  assert.equal(inspectSolanaBlinkUrl('solana-action:solana-action:https://evil.example/x').code, 'BLINK_FORBIDDEN_SCHEME');
  assert.equal(inspectSolanaBlinkUrl('solana-action:https://xn--jupter-9wa.ag/swap').code, 'BLINK_PUNYCODE_HOMOGRAPH');
  assert.equal(inspectSolanaBlinkUrl('solana-action:https://jupiter.exchange/api/%2e%2e%2fadmin').code, 'BLINK_PATH_TRAVERSAL');
});

test('11. Solana Blink SSRF guard blocks NAT64, 6to4, Teredo, RFC 2765, RFC 2544, CGNAT, IMDS, octal & trailing-dot localhost', () => {
  const traps = [
    'solana-action:https://[64:ff9b::169.254.169.254]/latest/meta-data/',
    'solana-action:https://[2002:a9fe:a9fe::]/meta',
    'solana-action:https://[::ffff:0:127.0.0.1]/rpc',
    'solana-action:https://[::ffff:7f00:1]/rpc',
    'solana-action:https://[2001:0000:4136:e378::1]/x',
    'solana-action:https://198.18.0.1/internal',
    'solana-action:https://100.64.0.1/mesh',
    'solana-action:https://0177.0.0.1/local',
    'solana-action:https://localhost./api/action',
    'solana-action:https://1.1.1.1/raw-ip-action',
  ];
  for (const t of traps) {
    assert.equal(inspectSolanaBlinkUrl(t).allowed, false, `Expected Blink trap to be blocked: ${t}`);
  }
});

test('12. Dual-stack IP classifier passes public IPv4/IPv6 while blocking private/special-use prefixes', () => {
  assert.equal(isBlockedIpLiteral('1.1.1.1').blocked, false);
  assert.equal(isBlockedIpLiteral('2606:4700:4700::1111').blocked, false);
  assert.equal(isBlockedIpLiteral('2130706433').blocked, true);
  assert.equal(isBlockedIpLiteral('0x7f000001').blocked, true);
});

test('13. actions.json validator blocks prototype pollution, non-HTTPS/SSRF apiPath & validateRpcUrl blocks local RPC', async () => {
  assert.equal(validateActionsJsonPayload('{"__proto__":{"isAdmin":true},"rules":[{"pathPattern":"/*","apiPath":"/api/*"}]}').valid, false);
  const sneaky = { rules: [{ pathPattern: '/*', apiPath: '/api/*' }] };
  Object.defineProperty(sneaky, '__proto__', { value: { polluted: true }, enumerable: false });
  assert.equal(validateActionsJsonPayload(sneaky).valid, false);
  for (const badApi of [
    '/api/../../etc/passwd',
    'http://evil.example/api/drain',
    '//evil.example/api/drain',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    'https://[64:ff9b::169.254.169.254]/meta',
  ]) {
    assert.equal(validateActionsJsonPayload({ rules: [{ pathPattern: '/*', apiPath: badApi }] }).valid, false, `Expected apiPath blocked: ${badApi}`);
  }
  assert.equal(validateActionsJsonPayload({ rules: [{ pathPattern: '/swap/*', apiPath: '/api/actions/swap/*' }] }).valid, true);
  assert.equal(validateActionsJsonPayload({ rules: [{ pathPattern: '/swap/*', apiPath: 'https://jupiter.exchange/api/actions/swap' }] }).valid, true);

  assert.equal(validateRpcUrl('http://127.0.0.1:8899').valid, false);
  assert.equal(validateRpcUrl('https://user:pass@solana-rpc.publicnode.com').valid, false);
  assert.equal(validateRpcUrl('https://[64:ff9b::169.254.169.254]/').valid, false);
  assert.equal(validateRpcUrl('https://solana-rpc.publicnode.com').valid, true);
  await assert.rejects(() => fetchLiveSolanaMint('2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo', 'http://127.0.0.1:8899'));
});

test('14. Web Crypto SHA-256 receipt is deterministic 64-hex and key-order invariant', async () => {
  const h1 = await sha256Receipt({ b: 2, a: 1 });
  const h2 = await sha256Receipt({ a: 1, b: 2 });
  assert.match(h1, /^[0-9a-f]{64}$/);
  assert.equal(h1, h2);
});

test('15. OASIS SARIF 2.1.0 report aggregates Token-2022, Binary Tx & Blink findings with SHA-256 attestation', async () => {
  const snap = REFERENCE_MINTS[0];
  const mintAudit = auditParsedMint({ mintAddress: snap.mintAddress, account: snap.account });
  const txAudit = decodeSolanaTransaction(getWireTransactionSpecimens().find((s) => s.id === 'drainer_trap').base64);
  const blinkAudit = inspectSolanaBlinkUrl('solana-action:https://[64:ff9b::169.254.169.254]/meta');
  const sarif = await generateSolScopeSarif({ mintAudit, txAudit, blinkAudit });
  assert.equal(sarif.version, '2.1.0');
  assert.equal(sarif.runs.length, 1);
  assert.ok(sarif.runs[0].results.length >= 6);
  assert.match(sarif.runs[0].invocations[0].properties.attestationSha256, /^[0-9a-f]{64}$/);
});

test('16. Token-2022 auditor rejects non-SPL accounts cleanly without throwing', () => {
  const res = auditParsedMint({
    mintAddress: '11111111111111111111111111111111',
    account: { owner: '11111111111111111111111111111111', data: {} },
  });
  assert.equal(res.ok, false);
});
