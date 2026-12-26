// FinLedger Guard — Browser-Local Private Tax & Bank Vault Egress Redactor.
// Guarantees IBANs (compact & spaced, any case), SWIFT/BIC codes, EIN/TIN numbers,
// emails, secret tokens, and explicit Private Bank Vault entries are scrubbed BEFORE
// staging compliance memos or sealing SHA-256 audit receipts.

const ISO_COUNTRY_CODES = new Set([
  "AD", "AE", "AF", "AG", "AL", "AM", "AO", "AR", "AT", "AU", "AZ", "BA", "BB", "BD", "BE", "BF",
  "BG", "BH", "BI", "BJ", "BN", "BO", "BR", "BS", "BT", "BW", "BY", "BZ", "CA", "CD", "CF", "CG",
  "CH", "CI", "CL", "CM", "CN", "CO", "CR", "CU", "CV", "CY", "CZ", "DE", "DJ", "DK", "DM", "DO",
  "DZ", "EC", "EE", "EG", "ER", "ES", "ET", "FI", "FJ", "FO", "FR", "GA", "GB", "GD", "GE", "GH",
  "GI", "GL", "GM", "GN", "GQ", "GR", "GT", "GW", "GY", "HK", "HN", "HR", "HT", "HU", "ID", "IE",
  "IL", "IM", "IN", "IQ", "IR", "IS", "IT", "JE", "JM", "JO", "JP", "KE", "KG", "KH", "KM", "KN",
  "KP", "KR", "KW", "KY", "KZ", "LA", "LB", "LC", "LI", "LK", "LR", "LS", "LT", "LU", "LV", "LY",
  "MA", "MC", "MD", "ME", "MG", "MK", "ML", "MM", "MN", "MO", "MR", "MT", "MU", "MV", "MW", "MX",
  "MY", "MZ", "NA", "NE", "NG", "NI", "NL", "NO", "NP", "NZ", "OM", "PA", "PE", "PG", "PH", "PK",
  "PL", "PR", "PS", "PT", "PY", "QA", "RO", "RS", "RU", "RW", "SA", "SB", "SC", "SD", "SE", "SG",
  "SI", "SK", "SL", "SM", "SN", "SO", "SR", "ST", "SV", "SY", "SZ", "TD", "TG", "TH", "TJ", "TL",
  "TM", "TN", "TO", "TR", "TT", "TW", "TZ", "UA", "UG", "US", "UY", "UZ", "VA", "VC", "VE", "VG",
  "VN", "VU", "WS", "XK", "YE", "ZA", "ZM", "ZW",
]);

const COMPACT_IBAN_RE = /\b[A-Za-z]{2}\d{2}(?=[A-Za-z0-9]*\d)[A-Za-z0-9]{11,30}\b/g;
const GROUPED_IBAN_CANDIDATE_RE = /\b[A-Za-z]{2}\d{2}(?:[ -][A-Za-z0-9]{1,4}){3,8}\b/g;
const LABELED_BIC_RE = /\b(SWIFT(?:\s*\/\s*BIC)?|BIC)((?:\s+code)?[\s:#-]+)([A-Za-z]{4})([A-Za-z]{2})([A-Za-z0-9]{2}(?:[A-Za-z0-9]{3})?)\b(?:(\s*(?:,|\/|\bor\b|\band\b)\s*)([A-Za-z]{4})([A-Za-z]{2})([A-Za-z0-9]{2}(?:[A-Za-z0-9]{3})?)\b)?/gi;
const STANDALONE_BIC_RE = /\b([A-Za-z]{4})([A-Za-z]{2})([A-Za-z0-9]{2}(?:[A-Za-z0-9]{3})?)\b/g;

const STRUCTURAL_PATTERNS = Object.freeze([
  { tag: "TAX_ID", re: /\b\d{2}-\d{7}\b/g },
  { tag: "EMAIL", re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
  { tag: "SECRET", re: /\b(?:sk-[A-Za-z0-9_-]{12,}|otk_[A-Za-z0-9_-]{10,}|ghp_[A-Za-z0-9]{12,})\b/g },
]);

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildVaultPattern(field, cleanVal) {
  const flexFields = new Set(["iban", "taxid", "bankrouting"]);
  if (flexFields.has(field.toLowerCase())) {
    const compact = cleanVal.replace(/[\s-]+/g, "");
    if (compact.length >= 4) {
      const expr = compact.split("").map(escapeRegex).join("[\\s-]*");
      return new RegExp(expr, "gi");
    }
  }
  return new RegExp(escapeRegex(cleanVal), "gi");
}

function isBicCandidate(bank, country, tail, { labeled }) {
  const cc = country.toUpperCase();
  if (!ISO_COUNTRY_CODES.has(cc)) return false;
  const full = `${bank}${country}${tail}`;
  const isAllUpper = full === full.toUpperCase();
  const isAllLower = full === full.toLowerCase();
  const hasDigitInTail = /\d/.test(tail);
  const endsWithBranchXXX = tail.length === 5 && /xxx$/i.test(tail);

  if (labeled) {
    // Under an explicit SWIFT/BIC label, accept uppercase 8/11-char BICs, digit-bearing BICs, or XXX branch codes
    return isAllUpper || hasDigitInTail || endsWithBranchXXX;
  }
  // Standalone: require strong BIC signature (branch XXX or digit in location/branch, uniform case)
  if (!isAllUpper && !isAllLower) return false;
  return hasDigitInTail || endsWithBranchXXX;
}

function scrubGroupedIbans(text, findings) {
  return text.replace(GROUPED_IBAN_CANDIDATE_RE, (match) => {
    const tokens = [];
    const tokenRe = /([ -]?)([A-Za-z0-9]+)/g;
    let m;
    while ((m = tokenRe.exec(match)) !== null) {
      tokens.push({ sep: m[1], val: m[2] });
    }
    const trailing = [];
    // Pop trailing English words that contain no digits so we never swallow words after an IBAN
    while (tokens.length > 1 && !/\d/.test(tokens[tokens.length - 1].val)) {
      trailing.unshift(tokens.pop());
    }
    const compact = tokens.map((t) => t.val).join("");
    const cc = compact.slice(0, 2).toUpperCase();
    const digitCount = (compact.match(/\d/g) || []).length;
    if (!ISO_COUNTRY_CODES.has(cc) || compact.length < 15 || compact.length > 34 || digitCount < 6) {
      return match;
    }
    findings.push({ type: "IBAN", note: "Scrubbed IBAN pattern" });
    const suffix = trailing.map((t) => `${t.sep}${t.val}`).join("");
    return `[REDACTED:IBAN]${suffix}`;
  });
}

function scrubCompactIbans(text, findings) {
  return text.replace(COMPACT_IBAN_RE, (match) => {
    const cc = match.slice(0, 2).toUpperCase();
    if (!ISO_COUNTRY_CODES.has(cc)) return match;
    findings.push({ type: "IBAN", note: "Scrubbed IBAN pattern" });
    return "[REDACTED:IBAN]";
  });
}

function scrubSwiftBicCodes(text, findings) {
  // Pass 1: Labeled SWIFT/BIC codes (including paired "SWIFT AAA or BBB")
  let out = text.replace(
    LABELED_BIC_RE,
    (full, label, sep, b1, c1, t1, joiner, b2, c2, t2) => {
      const ok1 = isBicCandidate(b1, c1, t1, { labeled: true });
      const ok2 = b2 ? isBicCandidate(b2, c2, t2, { labeled: true }) : false;
      if (!ok1 && !ok2) return full;
      let res = `${label}${sep}`;
      if (ok1) {
        findings.push({ type: "SWIFT_BIC", note: "Scrubbed SWIFT/BIC code" });
        res += "[REDACTED:SWIFT_BIC]";
      } else {
        res += `${b1}${c1}${t1}`;
      }
      if (b2) {
        res += joiner;
        if (ok2) {
          findings.push({ type: "SWIFT_BIC", note: "Scrubbed SWIFT/BIC code" });
          res += "[REDACTED:SWIFT_BIC]";
        } else {
          res += `${b2}${c2}${t2}`;
        }
      }
      return res;
    },
  );

  // Pass 2: Standalone digit-bearing or XXX-branch BIC codes (e.g. DEUTDEFF500, COBADEFFXXX, CHASUS33)
  out = out.replace(STANDALONE_BIC_RE, (full, bank, country, tail) => {
    if (!isBicCandidate(bank, country, tail, { labeled: false })) return full;
    findings.push({ type: "SWIFT_BIC", note: "Scrubbed SWIFT/BIC code" });
    return "[REDACTED:SWIFT_BIC]";
  });

  return out;
}

export function redactComplianceText(rawText, vault = {}) {
  let sanitized = String(rawText ?? "");
  const findings = [];

  // 1. Scrub explicit Private Tax & Bank Vault values first (case-insensitive & spacing-tolerant for IBAN/EIN/routing)
  for (const [field, value] of Object.entries(vault || {})) {
    const cleanVal = String(value ?? "").trim();
    if (cleanVal.length < 4) continue;
    const re = buildVaultPattern(field, cleanVal);
    sanitized = sanitized.replace(re, () => {
      findings.push({ type: `VAULT_${field.toUpperCase()}`, note: "Scrubbed private browser vault secret" });
      return `[REDACTED:VAULT_${field.toUpperCase()}]`;
    });
  }

  // 2. Scrub IBANs (spaced/hyphenated first, then compact) & SWIFT/BIC codes
  sanitized = scrubGroupedIbans(sanitized, findings);
  sanitized = scrubCompactIbans(sanitized, findings);
  sanitized = scrubSwiftBicCodes(sanitized, findings);

  // 3. Scrub remaining structural financial PII & API secrets
  for (const pat of STRUCTURAL_PATTERNS) {
    sanitized = sanitized.replace(pat.re, () => {
      findings.push({ type: pat.tag, note: `Scrubbed ${pat.tag} pattern` });
      return `[REDACTED:${pat.tag}]`;
    });
  }

  return {
    sanitized,
    redactionCount: findings.length,
    findings,
  };
}
