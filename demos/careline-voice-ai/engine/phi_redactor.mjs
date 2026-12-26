// Deterministic non-backtracking PHI & Credential Egress Redactor for CareLine AI.
// Scrubs SSN, MRN, DOB (slashed/dashed/spaced/ISO/8-digit), phones (formatted & 10-digit), emails, and API keys.

const PATTERNS = [
  { tag: 'SECRET', re: /\b(?:sk-[A-Za-z0-9_-]{16,}|SK[a-fA-F0-9]{32}|AC[a-fA-F0-9]{32}|ghp_[A-Za-z0-9]{20,}|AIza[A-Za-z0-9_-]{25,}|xox[baprs]-[A-Za-z0-9-]{10,})\b/g },
  { tag: 'SSN', re: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g },
  { tag: 'MRN', re: /\bMRN[-\s:#]?[A-Z0-9]{5,12}\b/gi },
  { tag: 'DOB_FMT', re: /\b(?:0?[1-9]|1[0-2])[\/\-\s](?:0?[1-9]|[12]\d|3[01])[\/\-\s](?:19|20)\d{2}\b/g },
  { tag: 'DOB_ISO', re: /\b(?:19|20)\d{2}[\/\-\s](?:0?[1-9]|1[0-2])[\/\-\s](?:0?[1-9]|[12]\d|3[01])\b/g },
  { tag: 'DOB_8D', re: /(?<!\d)(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])(?:19|20)\d{2}(?!\d)/g },
  { tag: 'EMAIL', re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
  { tag: 'PHONE', re: /(?:\+?1[-\s.]?)?(?:\(\d{3}\)|\d{3})[-\s.]\d{3}[-\s.]\d{4}\b/g },
  { tag: 'PHONE', re: /(?<!\d)[2-9]\d{2}[2-9]\d{6}(?!\d)/g },
];

export function redactPhi(input, extraSecrets = []) {
  if (input === null || input === undefined) {
    return { text: '', redactions: 0, categories: [] };
  }
  let text = String(input);
  let redactions = 0;
  const cats = new Set();

  if (Array.isArray(extraSecrets)) {
    for (const raw of extraSecrets) {
      if (typeof raw !== 'string' || raw.trim().length < 4) continue;
      const escaped = raw.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rx = new RegExp(escaped, 'gi');
      text = text.replace(rx, () => {
        redactions += 1;
        cats.add('PATIENT_SECRET');
        return '[REDACTED_PHI]';
      });
    }
  }

  for (const { tag, re } of PATTERNS) {
    re.lastIndex = 0;
    text = text.replace(re, () => {
      redactions += 1;
      cats.add(tag);
      return `[REDACTED_${tag}]`;
    });
  }

  return { text, redactions, categories: Array.from(cats) };
}
