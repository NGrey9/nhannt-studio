// Pure deterministic Base58 encoder/decoder (Bitcoin/Solana alphabet) + Base64 helpers.
// Zero external dependencies; runs identically in modern browsers and Node.js 22+.

const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const ALPHABET_MAP = new Uint8Array(128).fill(255);
for (let i = 0; i < ALPHABET.length; i += 1) {
  ALPHABET_MAP[ALPHABET.charCodeAt(i)] = i;
}

export function encodeBase58(bytes) {
  if (!(bytes instanceof Uint8Array)) {
    bytes = new Uint8Array(bytes);
  }
  if (bytes.length === 0) return "";

  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros += 1;

  const size = Math.ceil(((bytes.length - zeros) * 138) / 100) + 1;
  const b58 = new Uint8Array(size);
  let length = 0;

  for (let i = zeros; i < bytes.length; i += 1) {
    let carry = bytes[i];
    let j = 0;
    for (let k = size - 1; (carry !== 0 || j < length) && k >= 0; k -= 1, j += 1) {
      carry += 256 * b58[k];
      b58[k] = carry % 58;
      carry = Math.floor(carry / 58);
    }
    length = j;
  }

  let start = size - length;
  while (start < size && b58[start] === 0) start += 1;

  let out = "1".repeat(zeros);
  for (let i = start; i < size; i += 1) {
    out += ALPHABET[b58[i]];
  }
  return out;
}

export function decodeBase58(str) {
  if (typeof str !== "string" || str.length === 0) {
    throw new Error("Base58 input must be a non-empty string.");
  }
  let zeros = 0;
  while (zeros < str.length && str[zeros] === "1") zeros += 1;

  const size = Math.ceil(((str.length - zeros) * 733) / 1000) + 1;
  const b256 = new Uint8Array(size);
  let length = 0;

  for (let i = zeros; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code >= 128 || ALPHABET_MAP[code] === 255) {
      throw new Error(`Invalid Base58 character "${str[i]}" at index ${i}.`);
    }
    let carry = ALPHABET_MAP[code];
    let j = 0;
    for (let k = size - 1; (carry !== 0 || j < length) && k >= 0; k -= 1, j += 1) {
      carry += 58 * b256[k];
      b256[k] = carry % 256;
      carry = Math.floor(carry / 256);
    }
    length = j;
  }

  let start = size - length;
  while (start < size && b256[start] === 0) start += 1;

  const out = new Uint8Array(zeros + (size - start));
  out.fill(0, 0, zeros);
  for (let i = start, pos = zeros; i < size; i += 1, pos += 1) {
    out[pos] = b256[i];
  }
  return out;
}

export function isValidSolanaAddress(address) {
  if (typeof address !== "string") return false;
  const trimmed = address.trim();
  if (trimmed.length < 32 || trimmed.length > 44) return false;
  try {
    const decoded = decodeBase58(trimmed);
    return decoded.length === 32;
  } catch {
    return false;
  }
}

export function base64ToBytes(b64) {
  const clean = String(b64 || "").replace(/\s+/g, "");
  if (!clean || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean) || clean.length % 4 === 1) {
    throw new Error("Input is not valid Base64.");
  }
  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(clean, "base64"));
  }
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

export function bytesToBase64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (typeof Buffer !== "undefined") {
    return Buffer.from(arr).toString("base64");
  }
  let bin = "";
  for (let i = 0; i < arr.length; i += 1) bin += String.fromCharCode(arr[i]);
  return btoa(bin);
}
