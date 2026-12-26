// Web Crypto SHA-256 tamper-evident receipt sealing & 1-byte tamper verification.
// Works natively in Chromium / modern browsers and Node.js 22+ (globalThis.crypto.subtle).

export function canonicalStringify(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(",")}]`;
  }
  const keys = Object.keys(value).sort();
  const entries = keys
    .filter((k) => value[k] !== undefined)
    .map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`);
  return `{${entries.join(",")}}`;
}

export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text));
  if (globalThis.crypto && globalThis.crypto.subtle) {
    const buf = await globalThis.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  throw new Error("Web Crypto subtle SHA-256 is unavailable in this environment.");
}

export async function sealReceipt(payload) {
  const sealedAt = new Date().toISOString();
  const canonicalBody = canonicalStringify({
    schema: "blastgrid-sre-receipt/v1",
    sealedAt,
    payload,
  });
  const sha256 = await sha256Hex(canonicalBody);
  const receiptId = `BG-${sha256.slice(0, 6).toUpperCase()}`;
  return {
    receiptId,
    schema: "blastgrid-sre-receipt/v1",
    sealedAt,
    payload,
    sha256,
  };
}

export async function verifyReceipt(receipt) {
  if (!receipt || typeof receipt !== "object" || typeof receipt.sha256 !== "string" || !receipt.payload) {
    return {
      ok: false,
      valid: false,
      reason: "Receipt object must include schema, sealedAt, payload, and sha256 fields.",
    };
  }
  const canonicalBody = canonicalStringify({
    schema: receipt.schema || "blastgrid-sre-receipt/v1",
    sealedAt: receipt.sealedAt,
    payload: receipt.payload,
  });
  const computedHash = await sha256Hex(canonicalBody);
  const expectedHash = String(receipt.sha256).trim().toLowerCase();
  const valid = computedHash === expectedHash;
  return {
    ok: true,
    valid,
    receiptId: receipt.receiptId || "UNKNOWN",
    expectedHash,
    computedHash,
    reason: valid
      ? "SHA-256 digest matches canonical payload byte-for-byte."
      : "Tampering detected: recomputed SHA-256 digest does not match sealed hash.",
  };
}
