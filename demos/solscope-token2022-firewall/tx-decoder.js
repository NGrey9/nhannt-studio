// Pure TypeScript/ESM Solana Binary Wire Transaction Decoder & Encoder
// Supports BOTH Legacy and Versioned (v0, 0x80 prefix + Address Lookup Tables)
// transactions and detects wallet-drainer / blind-sign traps BEFORE signing.

import { encodeBase58, decodeBase58, base64ToBytes, bytesToBase64 } from "./base58.js";

export const KNOWN_PROGRAMS = Object.freeze({
  "11111111111111111111111111111111": "System Program",
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA": "SPL Token Program",
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb": "Token-2022 Program",
  "ComputeBudget111111111111111111111111111111": "Compute Budget Program",
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr": "SPL Memo v2",
  "Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo": "SPL Memo v1",
  "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL": "Associated Token Program",
});

function readCompactU16(bytes, offset) {
  let value = 0;
  let shift = 0;
  let idx = offset;
  for (let i = 0; i < 3; i += 1) {
    if (idx >= bytes.length) throw new Error("Unexpected EOF reading compact-u16.");
    const b = bytes[idx];
    idx += 1;
    if (i === 2 && ((b & 0x80) !== 0 || b > 0x03)) {
      throw new Error("Invalid compact-u16 encoding (exceeds u16 range).");
    }
    value |= (b & 0x7f) << shift;
    if ((b & 0x80) === 0) {
      return { value, offset: idx };
    }
    shift += 7;
  }
  throw new Error("Invalid compact-u16 encoding (>3 bytes).");
}

function writeCompactU16(out, value) {
  let rem = value >>> 0;
  while (true) {
    let elem = rem & 0x7f;
    rem >>>= 7;
    if (rem === 0) {
      out.push(elem);
      break;
    }
    out.push(elem | 0x80);
  }
}

function readU32LE(bytes, off) {
  return (
    (bytes[off] | (bytes[off + 1] << 8) | (bytes[off + 2] << 16) | (bytes[off + 3] << 24)) >>> 0
  );
}

function readU64LE(bytes, off) {
  const lo = BigInt(readU32LE(bytes, off));
  const hi = BigInt(readU32LE(bytes, off + 4));
  return lo + (hi << 32n);
}

function writeU32LE(arr, val) {
  const v = val >>> 0;
  arr.push(v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff);
}

function writeU64LE(arr, bigVal) {
  const v = BigInt(bigVal);
  writeU32LE(arr, Number(v & 0xffffffffn));
  writeU32LE(arr, Number((v >> 32n) & 0xffffffffn));
}

function decodeInstructionPayload(programId, data, accountRefs) {
  // ComputeBudgetProgram
  if (programId === "ComputeBudget111111111111111111111111111111" && data.length >= 1) {
    const disc = data[0];
    if (disc === 2 && data.length >= 5) {
      const units = readU32LE(data, 1);
      return {
        action: "SetComputeUnitLimit",
        summary: `Set compute limit to ${units.toLocaleString("en-US")} CU`,
        severity: units > 1_000_000 ? "warn" : "safe",
        computeUnits: units,
      };
    }
    if (disc === 3 && data.length >= 9) {
      const microLamports = readU64LE(data, 1);
      return {
        action: "SetComputeUnitPrice",
        summary: `Priority fee rate ${microLamports.toLocaleString("en-US")} micro-lamports/CU`,
        severity: microLamports > 5_000_000n ? "warn" : "safe",
        microLamportsPerCu: Number(microLamports),
      };
    }
  }

  // SystemProgram
  if (programId === "11111111111111111111111111111111" && data.length >= 4) {
    const disc = readU32LE(data, 0);
    if (disc === 2 && data.length >= 12) {
      const lamports = readU64LE(data, 4);
      const sol = Number(lamports) / 1e9;
      return {
        action: "System.Transfer",
        summary: `Transfer ${sol.toFixed(4)} SOL (${lamports.toString()} lamports) from ${shortKey(accountRefs[0])} → ${shortKey(accountRefs[1])}`,
        severity: sol >= 50 ? "warn" : "safe",
        lamports: lamports.toString(),
      };
    }
    if (disc === 1 && data.length >= 36) {
      const newOwner = encodeBase58(data.slice(4, 36));
      return {
        action: "System.Assign (ACCOUNT OWNER HIJACK)",
        summary: `Reassigns ownership of ${shortKey(accountRefs[0])} to program ${shortKey(newOwner)}!`,
        severity: "critical",
        ruleId: "TX-CRIT-02",
      };
    }
    if (disc === 10) {
      const targetOwner =
        data.length >= 76 ? shortKey(encodeBase58(data.slice(data.length - 32))) : "external program";
      return {
        action: "System.AssignWithSeed (ACCOUNT OWNER HIJACK)",
        summary: `Reassigns ownership of ${shortKey(accountRefs[0])} via seed derivation to ${targetOwner}!`,
        severity: "critical",
        ruleId: "TX-CRIT-03",
      };
    }
    if (disc === 0 && data.length >= 12) {
      const lamports = readU64LE(data, 4);
      return {
        action: "System.CreateAccount",
        summary: `Allocate new account funded with ${(Number(lamports) / 1e9).toFixed(4)} SOL`,
        severity: "safe",
      };
    }
  }

  // SPL Token / Token-2022
  if (
    (programId === "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" ||
      programId === "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb") &&
    data.length >= 1
  ) {
    const disc = data[0];
    if (disc === 3 && data.length >= 9) {
      const amt = readU64LE(data, 1);
      return {
        action: "Token.Transfer",
        summary: `Transfer ${amt.toLocaleString("en-US")} raw token units from ${shortKey(accountRefs[0])} → ${shortKey(accountRefs[1])}`,
        severity: "safe",
      };
    }
    if (disc === 12 && data.length >= 10) {
      const amt = readU64LE(data, 1);
      const dec = data[9];
      return {
        action: "Token.TransferChecked",
        summary: `TransferChecked ${(Number(amt) / Math.pow(10, dec)).toLocaleString("en-US")} tokens (${dec} dec) → ${shortKey(accountRefs[2])}`,
        severity: "safe",
      };
    }
    if (disc === 4 && data.length >= 9) {
      const amt = readU64LE(data, 1);
      return {
        action: "Token.Approve (DELEGATE SPEND GRANT)",
        summary: `Approves delegate ${shortKey(accountRefs[1])} to spend ${amt.toLocaleString("en-US")} raw token units from ${shortKey(accountRefs[0])}.`,
        severity: "high",
        ruleId: "TX-HIGH-01",
      };
    }
    if (disc === 13) {
      const amtText =
        data.length >= 10
          ? `${(Number(readU64LE(data, 1)) / Math.pow(10, data[9])).toLocaleString("en-US")} tokens (${data[9]} dec)`
          : "malformed/truncated amount";
      return {
        action: "Token.ApproveChecked (DELEGATE SPEND GRANT)",
        summary: `Approves delegate ${shortKey(accountRefs[2])} to spend ${amtText} from ${shortKey(accountRefs[0])}.`,
        severity: "high",
        ruleId: "TX-HIGH-03",
      };
    }
    if (disc === 6) {
      const authTypes = ["MintTokens", "FreezeAccount", "AccountOwner", "CloseAccount"];
      const authName = data.length >= 2 ? authTypes[data[1]] || `Type(${data[1]})` : "Malformed";
      let newAuth;
      if (data.length < 3) {
        newAuth = "Malformed / Truncated Authority Payload";
      } else if (data[2] === 0) {
        newAuth = "None (Revoke)";
      } else if (data[2] === 1 && data.length >= 35) {
        newAuth = shortKey(encodeBase58(data.slice(3, 35)));
      } else {
        newAuth = "Malformed / Truncated Authority Payload";
      }
      return {
        action: `Token.SetAuthority (${authName})`,
        summary: `Changes ${authName} authority of ${shortKey(accountRefs[0])} → ${newAuth}. Common wallet-drainer takeover primitive!`,
        severity: "critical",
        ruleId: "TX-CRIT-01",
      };
    }
    if (disc === 9) {
      return {
        action: "Token.CloseAccount",
        summary: `Closes token account ${shortKey(accountRefs[0])} and sweeps SOL rent to ${shortKey(accountRefs[1])}.`,
        severity: "high",
        ruleId: "TX-HIGH-02",
      };
    }
    if (disc === 8 && data.length >= 9) {
      const amt = readU64LE(data, 1);
      return {
        action: "Token.Burn",
        summary: `Burns ${amt.toLocaleString("en-US")} raw token units from ${shortKey(accountRefs[0])}.`,
        severity: "warn",
        ruleId: "TX-WARN-02",
      };
    }
    if (disc === 14) {
      const amtText =
        data.length >= 10
          ? `${(Number(readU64LE(data, 1)) / Math.pow(10, data[9])).toLocaleString("en-US")} tokens (${data[9]} dec)`
          : "malformed/truncated amount";
      return {
        action: "Token.BurnChecked",
        summary: `Burns ${amtText} permanently from ${shortKey(accountRefs[0])}.`,
        severity: "warn",
        ruleId: "TX-WARN-02",
      };
    }
  }

  // SPL Memo
  if (
    programId === "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr" ||
    programId === "Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo"
  ) {
    const memo = new TextDecoder().decode(data).slice(0, 180);
    return {
      action: "SPL.Memo",
      summary: `Memo: "${memo}"`,
      severity: "safe",
    };
  }

  return {
    action: "Custom Program Instruction",
    summary: `Opaque instruction (${data.length} bytes) on ${shortKey(programId)} touching ${accountRefs.length} account(s).`,
    severity: "warn",
  };
}

export function shortKey(k) {
  if (!k || k.length <= 12) return k || "unknown";
  return `${k.slice(0, 4)}…${k.slice(-4)}`;
}

/**
 * Decode a raw Base64 Solana Legacy or Versioned (v0) wire transaction.
 */
export function decodeSolanaTransaction(base64Tx) {
  let bytes;
  try {
    bytes = base64ToBytes(base64Tx);
  } catch (err) {
    return { ok: false, reason: err.message };
  }
  if (bytes.length < 70) {
    return { ok: false, reason: "Binary payload too short to be a valid Solana wire transaction." };
  }

  try {
    let off = 0;
    const sigCountObj = readCompactU16(bytes, off);
    off = sigCountObj.offset;
    const signatures = [];
    for (let i = 0; i < sigCountObj.value; i += 1) {
      if (off + 64 > bytes.length) throw new Error("Truncated signature array.");
      signatures.push(encodeBase58(bytes.slice(off, off + 64)));
      off += 64;
    }

    // Detect Versioned Transaction (MSB 0x80 set on first message byte)
    let version = "legacy";
    if ((bytes[off] & 0x80) !== 0) {
      const vNum = bytes[off] & 0x7f;
      version = `v${vNum}`;
      off += 1;
    }

    if (off + 3 > bytes.length) throw new Error("Truncated message header.");
    const numRequiredSignatures = bytes[off];
    const numReadonlySignedAccounts = bytes[off + 1];
    const numReadonlyUnsignedAccounts = bytes[off + 2];
    off += 3;

    const acctCountObj = readCompactU16(bytes, off);
    off = acctCountObj.offset;
    const accountKeys = [];
    for (let i = 0; i < acctCountObj.value; i += 1) {
      if (off + 32 > bytes.length) throw new Error("Truncated account keys array.");
      accountKeys.push(encodeBase58(bytes.slice(off, off + 32)));
      off += 32;
    }

    if (off + 32 > bytes.length) throw new Error("Truncated recent blockhash.");
    const recentBlockhash = encodeBase58(bytes.slice(off, off + 32));
    off += 32;

    const ixCountObj = readCompactU16(bytes, off);
    off = ixCountObj.offset;

    const instructions = [];
    let computeUnitLimit = 200_000;
    let microLamportsPerCu = 0;

    for (let i = 0; i < ixCountObj.value; i += 1) {
      if (off >= bytes.length) throw new Error(`Truncated instruction #${i}.`);
      const programIdIndex = bytes[off];
      off += 1;
      const programId = accountKeys[programIdIndex] || `LookupIndex(${programIdIndex})`;

      const accIdxCountObj = readCompactU16(bytes, off);
      off = accIdxCountObj.offset;
      const accountRefs = [];
      for (let j = 0; j < accIdxCountObj.value; j += 1) {
        if (off >= bytes.length) throw new Error("Truncated instruction account index.");
        const idx = bytes[off];
        off += 1;
        accountRefs.push(accountKeys[idx] || `ALT#${idx}`);
      }

      const dataLenObj = readCompactU16(bytes, off);
      off = dataLenObj.offset;
      if (off + dataLenObj.value > bytes.length) throw new Error("Truncated instruction data.");
      const data = bytes.slice(off, off + dataLenObj.value);
      off += dataLenObj.value;

      const decoded = decodeInstructionPayload(programId, data, accountRefs);
      if (decoded.computeUnits !== undefined) computeUnitLimit = decoded.computeUnits;
      if (decoded.microLamportsPerCu !== undefined) microLamportsPerCu = decoded.microLamportsPerCu;

      instructions.push({
        index: i + 1,
        programId,
        programLabel: KNOWN_PROGRAMS[programId] || shortKey(programId),
        accountCount: accountRefs.length,
        dataBytes: data.length,
        ...decoded,
      });
    }

    // Optional Address Lookup Tables for v0 transactions
    const addressTableLookups = [];
    if (version !== "legacy" && off < bytes.length) {
      const altCountObj = readCompactU16(bytes, off);
      off = altCountObj.offset;
      for (let i = 0; i < altCountObj.value; i += 1) {
        if (off + 32 > bytes.length) throw new Error("Truncated ALT address.");
        const tableKey = encodeBase58(bytes.slice(off, off + 32));
        off += 32;
        const wObj = readCompactU16(bytes, off);
        if (wObj.offset + wObj.value > bytes.length) {
          throw new Error("Truncated ALT writable account indexes.");
        }
        off = wObj.offset + wObj.value;
        const rObj = readCompactU16(bytes, off);
        if (rObj.offset + rObj.value > bytes.length) {
          throw new Error("Truncated ALT readonly account indexes.");
        }
        off = rObj.offset + rObj.value;
        addressTableLookups.push({
          tableKey,
          writableCount: wObj.value,
          readonlyCount: rObj.value,
        });
      }
    }

    // Compute exact fee estimate (5,000 lamports per signature + priority fee)
    const baseFeeLamports = Math.max(1, numRequiredSignatures) * 5000;
    const priorityFeeLamports = Math.ceil((computeUnitLimit * microLamportsPerCu) / 1_000_000);
    const totalFeeLamports = baseFeeLamports + priorityFeeLamports;

    // Aggregate firewall threat flags (never silently return ALLOW · SAFE for opaque/warn instructions)
    const alerts = [];
    for (const ix of instructions) {
      if (ix.severity === "critical" || ix.severity === "high" || ix.severity === "warn") {
        alerts.push({
          ruleId: ix.ruleId || (ix.severity === "warn" ? "TX-WARN-01" : "TX-ALERT"),
          severity: ix.severity,
          title: ix.action,
          detail: ix.summary,
        });
      }
    }
    if (priorityFeeLamports > 10_000_000) {
      alerts.push({
        ruleId: "TX-MED-01",
        severity: "warn",
        title: "Excessive Priority Fee (>0.01 SOL)",
        detail: `Estimated priority fee is ${(priorityFeeLamports / 1e9).toFixed(5)} SOL (${microLamportsPerCu.toLocaleString("en-US")} micro-lamports/CU × ${computeUnitLimit.toLocaleString("en-US")} CU).`,
      });
    }

    const hasCritical = alerts.some((a) => a.severity === "critical");
    const hasHigh = alerts.some((a) => a.severity === "high");
    const verdict = hasCritical ? "BLOCK · CRITICAL" : hasHigh ? "WARN · HIGH RISK" : alerts.length > 0 ? "CAUTION" : "ALLOW · SAFE";

    return {
      ok: true,
      byteLength: bytes.length,
      version,
      signatureCount: signatures.length,
      feePayer: accountKeys[0] || "unknown",
      recentBlockhash,
      header: {
        numRequiredSignatures,
        numReadonlySignedAccounts,
        numReadonlyUnsignedAccounts,
      },
      accountKeys,
      addressTableLookups,
      computeUnitLimit,
      microLamportsPerCu,
      baseFeeLamports,
      priorityFeeLamports,
      totalFeeLamports,
      totalFeeSol: Number((totalFeeLamports / 1e9).toFixed(7)),
      instructions,
      alerts,
      verdict,
    };
  } catch (err) {
    return { ok: false, reason: `Wire decode failed: ${err.message}` };
  }
}

/**
 * Deterministically encode a valid Solana Legacy wire transaction into Base64
 * for authentic binary specimen verification and unit testing.
 */
export function encodeLegacyTransaction({ feePayer, accounts, recentBlockhash, instructions, numRequiredSignatures = 1 }) {
  const allKeys = [feePayer, ...accounts.filter((k) => k !== feePayer)];
  const keyIndex = new Map(allKeys.map((k, idx) => [k, idx]));

  const out = [];
  // Signature section (placeholder 64 zero bytes per required signer)
  writeCompactU16(out, numRequiredSignatures);
  for (let i = 0; i < numRequiredSignatures; i += 1) {
    for (let z = 0; z < 64; z += 1) out.push(0);
  }
  // Header
  out.push(numRequiredSignatures, 0, 1);
  // Account keys
  writeCompactU16(out, allKeys.length);
  for (const k of allKeys) {
    const raw = decodeBase58(k);
    if (raw.length !== 32) throw new Error(`Account key ${k} must decode to 32 bytes.`);
    for (const b of raw) out.push(b);
  }
  // Recent blockhash
  const bh = decodeBase58(recentBlockhash);
  for (const b of bh) out.push(b);

  // Compiled instructions
  writeCompactU16(out, instructions.length);
  for (const ix of instructions) {
    out.push(keyIndex.get(ix.programId));
    writeCompactU16(out, ix.accountPubkeys.length);
    for (const pk of ix.accountPubkeys) out.push(keyIndex.get(pk));
    writeCompactU16(out, ix.data.length);
    for (const b of ix.data) out.push(b);
  }
  return bytesToBase64(new Uint8Array(out));
}

/**
 * 3 authentic encoded Solana wire transaction specimens (Safe Blink, Delegate Approval, Drainer Trap).
 */
export function getWireTransactionSpecimens() {
  const payer = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
  const recipient = "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";
  const attacker = "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";
  const blockhash = "4vJ9JU1bJJE96FWSJKvHsmmFADCg4gpZQff4P3bkLKi";
  const sysProg = "11111111111111111111111111111111";
  const tokenProg = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
  const cbProg = "ComputeBudget111111111111111111111111111111";
  const memoProg = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";

  const cuLimitData = [2];
  writeU32LE(cuLimitData, 200_000);
  const cuPriceLow = [3];
  writeU64LE(cuPriceLow, 25_000n);
  const cuPriceSpike = [3];
  writeU64LE(cuPriceSpike, 80_000_000n);

  const transfer025 = [];
  writeU32LE(transfer025, 2);
  writeU64LE(transfer025, 250_000_000n);

  const memoBytes = Array.from(new TextEncoder().encode("SolScope verified Blink tip: 0.25 SOL"));

  const safeBlinkB64 = encodeLegacyTransaction({
    feePayer: payer,
    accounts: [recipient, cbProg, sysProg, memoProg],
    recentBlockhash: blockhash,
    instructions: [
      { programId: cbProg, accountPubkeys: [], data: cuLimitData },
      { programId: cbProg, accountPubkeys: [], data: cuPriceLow },
      { programId: sysProg, accountPubkeys: [payer, recipient], data: transfer025 },
      { programId: memoProg, accountPubkeys: [payer], data: memoBytes },
    ],
  });

  const approveData = [4];
  writeU64LE(approveData, 500_000_000n);
  const delegateTrapB64 = encodeLegacyTransaction({
    feePayer: payer,
    accounts: [recipient, attacker, cbProg, tokenProg],
    recentBlockhash: blockhash,
    instructions: [
      { programId: cbProg, accountPubkeys: [], data: cuLimitData },
      { programId: cbProg, accountPubkeys: [], data: cuPriceSpike },
      { programId: tokenProg, accountPubkeys: [recipient, attacker, payer], data: approveData },
    ],
  });

  // SetAuthority (disc 6, type 2 = AccountOwner, Some(attacker)) + System.Assign(attacker) + CloseAccount
  const setAuthData = [6, 2, 1, ...Array.from(decodeBase58(attacker))];
  const assignData = [];
  writeU32LE(assignData, 1);
  assignData.push(...Array.from(decodeBase58(attacker)));
  const closeData = [9];

  const drainerTrapB64 = encodeLegacyTransaction({
    feePayer: payer,
    accounts: [recipient, attacker, tokenProg, sysProg],
    recentBlockhash: blockhash,
    instructions: [
      { programId: tokenProg, accountPubkeys: [recipient, payer], data: setAuthData },
      { programId: sysProg, accountPubkeys: [payer], data: assignData },
      { programId: tokenProg, accountPubkeys: [recipient, attacker, payer], data: closeData },
    ],
  });

  return [
    {
      id: "safe_blink",
      label: "Safe Payment Blink (0.25 SOL + Memo)",
      base64: safeBlinkB64,
    },
    {
      id: "delegate_approve",
      label: "SPL Approve Delegate + Fee Spike",
      base64: delegateTrapB64,
    },
    {
      id: "drainer_trap",
      label: "Malicious SetAuthority + Assign Drainer",
      base64: drainerTrapB64,
    },
  ];
}
