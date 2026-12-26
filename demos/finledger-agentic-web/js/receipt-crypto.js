// FinLedger Guard — Web Crypto SHA-256 Treasury Audit Receipt Sealer & Verifier.

export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text ?? ""));
  const buf = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function canonicalPayloadString(payload) {
  return JSON.stringify({
    batchId: payload.batchId,
    batchName: payload.batchName,
    title: payload.title,
    memo: payload.memo,
    totalInvoicedUsd: payload.totalInvoicedUsd,
    totalFxLeakageUsd: payload.totalFxLeakageUsd,
    totalWhtUsd: payload.totalWhtUsd,
    sanctionsHoldCount: payload.sanctionsHoldCount,
    complianceScore: payload.complianceScore,
    invoiceFingerprint: payload.invoiceFingerprint,
    sealedAt: payload.sealedAt,
  });
}

export async function sealAuditReceipt(payload) {
  const sealedAt = payload.sealedAt || new Date().toISOString();
  const body = { ...payload, sealedAt };
  const digest = await sha256Hex(canonicalPayloadString(body));
  return {
    receiptId: `FL-${digest.slice(0, 6).toUpperCase()}`,
    algorithm: "SHA-256",
    digest,
    payload: body,
  };
}

export async function verifyAuditReceipt(receipt) {
  if (!receipt || typeof receipt !== "object" || Array.isArray(receipt)) {
    return { ok: false, valid: false, reason: "Invalid receipt: expected a JSON object." };
  }
  if (!receipt.payload || typeof receipt.payload !== "object" || Array.isArray(receipt.payload)) {
    return { ok: false, valid: false, reason: "Invalid receipt payload: expected an object." };
  }
  if (typeof receipt.digest !== "string" || !/^[0-9a-f]{64}$/.test(receipt.digest)) {
    return { ok: false, valid: false, reason: "Missing or malformed 64-character lowercase SHA-256 digest." };
  }
  const recomputed = await sha256Hex(canonicalPayloadString(receipt.payload));
  const expectedReceiptId = `FL-${recomputed.slice(0, 6).toUpperCase()}`;

  if (receipt.algorithm !== "SHA-256") {
    return {
      ok: true,
      valid: false,
      receiptId: typeof receipt.receiptId === "string" ? receipt.receiptId : "UNKNOWN",
      expectedDigest: receipt.digest,
      recomputedDigest: recomputed,
      reason: 'ALERT: Tampering detected! Unsupported or altered receipt algorithm (expected "SHA-256").',
    };
  }
  if (recomputed !== receipt.digest) {
    return {
      ok: true,
      valid: false,
      receiptId: typeof receipt.receiptId === "string" ? receipt.receiptId : "UNKNOWN",
      expectedDigest: receipt.digest,
      recomputedDigest: recomputed,
      reason: "ALERT: Tampering detected! Recomputed SHA-256 does not match sealed treasury digest.",
    };
  }
  if (typeof receipt.receiptId !== "string" || receipt.receiptId !== expectedReceiptId) {
    return {
      ok: true,
      valid: false,
      receiptId: typeof receipt.receiptId === "string" ? receipt.receiptId : "UNKNOWN",
      expectedDigest: receipt.digest,
      recomputedDigest: recomputed,
      reason: `ALERT: Tampering detected! Receipt ID "${String(receipt.receiptId ?? "")}" does not match recomputed SHA-256 prefix "${expectedReceiptId}".`,
    };
  }
  return {
    ok: true,
    valid: true,
    receiptId: receipt.receiptId,
    expectedDigest: receipt.digest,
    recomputedDigest: recomputed,
    reason: "VERIFIED: Recomputed Web Crypto SHA-256 matches sealed treasury receipt byte-for-byte.",
  };
}
