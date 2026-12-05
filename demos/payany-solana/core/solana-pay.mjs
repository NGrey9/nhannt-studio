/**
 * Spec-Compliant Solana Pay Transfer Request URI Builder, Shareable 1-Tap Checkout Link
 * Encoder/Decoder, and Solana Actions / Blink Metadata Builder.
 * Zero external dependencies — runs identically in Node and Browser.
 */

const BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const BASE58_MAP = Object.fromEntries([...BASE58_ALPHABET].map((ch, idx) => [ch, idx]));

/**
 * Decodes a Base58 string into Uint8Array bytes (returns null if invalid).
 */
export function decodeBase58(str) {
  if (typeof str !== "string" || str.length === 0) return null;
  let zeros = 0;
  while (zeros < str.length && str[zeros] === "1") zeros++;

  const bytes = [];
  for (let i = zeros; i < str.length; i++) {
    const val = BASE58_MAP[str[i]];
    if (val === undefined) return null;
    let carry = val;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }
  for (let i = 0; i < zeros; i++) bytes.push(0);
  bytes.reverse();
  return Uint8Array.from(bytes);
}

export function encodeBase58(bytes) {
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros++;
  const digits = [];
  for (let i = zeros; i < bytes.length; i++) {
    let carry = bytes[i];
    for (let j = 0; j < digits.length; j++) {
      carry += digits[j] << 8;
      digits[j] = carry % 58;
      carry = Math.floor(carry / 58);
    }
    while (carry > 0) {
      digits.push(carry % 58);
      carry = Math.floor(carry / 58);
    }
  }
  let out = "1".repeat(zeros);
  for (let i = digits.length - 1; i >= 0; i--) {
    out += BASE58_ALPHABET[digits[i]];
  }
  return out;
}

/**
 * Validates that a string is a legitimate 32-byte Solana Base58 public key / mint address.
 */
export function isValidSolanaAddress(address) {
  if (typeof address !== "string" || address.length < 32 || address.length > 44) {
    return false;
  }
  const decoded = decodeBase58(address);
  return decoded !== null && decoded.length === 32;
}

/**
 * Generates a deterministic or random valid 32-byte Base58 Solana Pay reference key
 * so merchants can match incoming on-chain payments to exact receipts.
 */
export function generateReferenceKey(seed = null) {
  const bytes = new Uint8Array(32);
  if (seed !== null) {
    const str = String(seed);
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < 32; i++) {
      const ch = str.charCodeAt(i % str.length) || 42;
      h1 = Math.imul(h1 ^ (ch + i * 31), 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (h1 >>> 3) ^ i, 0x27d4eb2d) >>> 0;
      bytes[i] = ((h1 ^ h2) >>> (i % 8)) & 0xff;
    }
    // Avoid leading zero bytes so length stays crisp (43-44 chars)
    if (bytes[0] === 0) bytes[0] = 7;
    return encodeBase58(bytes);
  }
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 32; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  if (bytes[0] === 0) bytes[0] = 9;
  return encodeBase58(bytes);
}

/**
 * Formats a positive decimal without scientific notation for Solana Pay `amount`.
 */
export function formatSolanaPayAmount(amount, maxDecimals = 9) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error("Solana Pay amount must be a positive number.");
  }
  return num.toFixed(Math.min(9, maxDecimals)).replace(/\.?0+$/, "");
}

/**
 * Builds a 100% spec-compliant Solana Pay Transfer Request URI:
 *   solana:<recipient>?amount=<dec>&spl-token=<mint>&reference=<ref>&label=<merchant>&message=<memo>
 * Omits `spl-token` for native SOL per Solana Pay Specification.
 */
export function buildSolanaPayUri({
  recipient,
  amount,
  splToken = null,
  isNativeSol = false,
  reference = null,
  label = "",
  message = "",
  memo = "",
  decimals = 9,
}) {
  if (!isValidSolanaAddress(recipient)) {
    throw new Error(`Invalid Solana recipient address: ${recipient}`);
  }
  const params = new URLSearchParams();

  if (amount !== undefined && amount !== null) {
    params.set("amount", formatSolanaPayAmount(amount, decimals));
  }

  const WRAPPED_SOL = "So11111111111111111111111111111111111111112";
  if (!isNativeSol && splToken && splToken !== WRAPPED_SOL) {
    if (!isValidSolanaAddress(splToken)) {
      throw new Error(`Invalid SPL token mint address: ${splToken}`);
    }
    params.set("spl-token", splToken);
  }

  if (reference) {
    if (!isValidSolanaAddress(reference)) {
      throw new Error(`Invalid Solana Pay reference key: ${reference}`);
    }
    params.set("reference", reference);
  }

  if (label && label.trim()) params.set("label", label.trim());
  if (message && message.trim()) params.set("message", message.trim());
  if (memo && memo.trim()) params.set("memo", memo.trim());

  const query = params.toString();
  return query ? `solana:${recipient}?${query}` : `solana:${recipient}`;
}

/**
 * Parses a Solana Pay Transfer Request URI back into structured fields.
 */
export function parseSolanaPayUri(uri) {
  if (typeof uri !== "string" || !uri.startsWith("solana:")) {
    throw new Error("URI must begin with 'solana:'");
  }
  const rest = uri.slice("solana:".length);
  const qIndex = rest.indexOf("?");
  const recipient = qIndex === -1 ? rest : rest.slice(0, qIndex);
  const queryStr = qIndex === -1 ? "" : rest.slice(qIndex + 1);
  if (!isValidSolanaAddress(recipient)) {
    throw new Error(`Invalid recipient in Solana Pay URI: ${recipient}`);
  }
  const params = new URLSearchParams(queryStr);
  return {
    recipient,
    amount: params.has("amount") ? Number(params.get("amount")) : null,
    amountRaw: params.get("amount"),
    splToken: params.get("spl-token"),
    isNativeSol: !params.has("spl-token"),
    reference: params.get("reference"),
    label: params.get("label") || "",
    message: params.get("message") || "",
    memo: params.get("memo") || "",
  };
}

function bytesToBase64Url(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  const b64 =
    typeof globalThis.btoa === "function"
      ? globalThis.btoa(binary)
      : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(b64url) {
  const normalized = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  const b64 = normalized + pad;
  if (typeof globalThis.atob === "function") {
    const bin = globalThis.atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return Uint8Array.from(Buffer.from(b64, "base64"));
}

/**
 * Encodes a merchant payment request into a compact 1-tap shareable URL hash:
 *   #pay=<base64url JSON payload>
 */
export function encodeCheckoutHash(payload) {
  const clean = {
    v: 1,
    m: String(payload.merchantLabel || "PayAny Merchant").slice(0, 64),
    r: String(payload.recipient || ""),
    c: String(payload.currency || "USD").toUpperCase(),
    a: Number(payload.fiatAmount),
    t: String(payload.tokenSymbol || "USDC").toUpperCase(),
    d: String(payload.memo || "").slice(0, 120),
    k: payload.reference || undefined,
    cm: payload.customMint || undefined,
  };
  if (!isValidSolanaAddress(clean.r)) {
    throw new Error("Cannot encode checkout link without a valid Solana recipient address.");
  }
  if (!Number.isFinite(clean.a) || clean.a <= 0) {
    throw new Error("Cannot encode checkout link without a positive bill amount.");
  }
  const bytes = new TextEncoder().encode(JSON.stringify(clean));
  return `#pay=${bytesToBase64Url(bytes)}`;
}

/**
 * Decodes a `#pay=<base64url>` hash back into a merchant payment request object.
 */
export function decodeCheckoutHash(hashStr) {
  if (typeof hashStr !== "string") return null;
  const idx = hashStr.indexOf("#pay=");
  const token = idx !== -1 ? hashStr.slice(idx + 5) : hashStr.startsWith("pay=") ? hashStr.slice(4) : null;
  if (!token) return null;
  try {
    const json = new TextDecoder().decode(base64UrlToBytes(token.trim()));
    const raw = JSON.parse(json);
    if (!raw || !isValidSolanaAddress(raw.r) || !(Number(raw.a) > 0)) return null;
    return {
      version: raw.v || 1,
      merchantLabel: String(raw.m || "PayAny Merchant"),
      recipient: raw.r,
      currency: String(raw.c || "USD").toUpperCase(),
      fiatAmount: Number(raw.a),
      tokenSymbol: String(raw.t || "USDC").toUpperCase(),
      memo: String(raw.d || ""),
      reference: raw.k && isValidSolanaAddress(raw.k) ? raw.k : null,
      customMint: raw.cm && isValidSolanaAddress(raw.cm) ? raw.cm : null,
    };
  } catch {
    return null;
  }
}

/**
 * Builds a Solana Actions / Blink-compliant JSON metadata payload for any active PayAny checkout.
 */
export function buildBlinkActionMetadata({
  quote,
  recipient,
  memo,
  baseUrl = "https://ngrey9.github.io/nhannt-studio/demos/payany-solana/",
}) {
  return {
    type: "action",
    icon: `${baseUrl.replace(/\/?$/, "/")}icon.svg`,
    title: `Pay ${quote.merchantLabel} · ${quote.fiatFormatted}`,
    description: `${memo ? `${memo} — ` : ""}Settle ${quote.fiatFormatted} using ${quote.totalTokenFormatted} (live rate via CoinGecko API).`,
    label: `Pay ${quote.totalTokenFormatted}`,
    links: {
      actions: [
        {
          type: "transaction",
          label: `Pay ${quote.totalTokenFormatted}`,
          href: `${baseUrl.replace(/\/?$/, "/")}api/actions/pay?recipient=${encodeURIComponent(
            recipient
          )}&currency=${encodeURIComponent(quote.currency.code)}&amount=${encodeURIComponent(
            quote.fiatAmount
          )}&mint=${encodeURIComponent(quote.token.mint)}`,
        },
        {
          type: "transaction",
          label: "Pay with USDC instead",
          href: `${baseUrl.replace(/\/?$/, "/")}api/actions/pay?recipient=${encodeURIComponent(
            recipient
          )}&currency=${encodeURIComponent(quote.currency.code)}&amount=${encodeURIComponent(
            quote.fiatAmount
          )}&mint=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`,
        },
      ],
    },
  };
}
