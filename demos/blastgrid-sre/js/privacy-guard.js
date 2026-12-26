// Deterministic client-side PII & secret redaction guard.
// Keeps browser-local incident vault metadata (internal emails, tenant codes,
// private RFC1918 hosts, API keys) strictly out of sanitized exports and peer requests.

const BUILTIN_PATTERNS = [
  { id: "api_key", label: "API Key / Bearer Token", regex: /\b(?:sk-[a-zA-Z0-9_-]{12,}|otk_[a-zA-Z0-9_-]{8,}|AIza[0-9A-Za-z_-]{20,}|ghp_[a-zA-Z0-9]{20,}|Bearer\s+[A-Za-z0-9._-]{16,})\b/g, replacement: "[REDACTED_KEY]" },
  { id: "email", label: "Email Address", regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, replacement: "[REDACTED_EMAIL]" },
  { id: "private_ip", label: "Private RFC1918 IP", regex: /\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})\b/g, replacement: "[REDACTED_INTERNAL_IP]" },
  { id: "internal_host", label: "Internal Hostname", regex: /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:internal|corp|local|lan)\b/gi, replacement: "[REDACTED_INTERNAL_HOST]" },
];

function escapeRegex(literal) {
  return String(literal).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function scanAndRedact(text, privateVault = {}) {
  let redacted = String(text || "");
  const findings = [];

  for (const rule of BUILTIN_PATTERNS) {
    const matches = redacted.match(rule.regex);
    if (matches && matches.length > 0) {
      findings.push({
        rule: rule.id,
        label: rule.label,
        count: matches.length,
      });
      redacted = redacted.replace(rule.regex, rule.replacement);
    }
  }

  // Also scrub any non-empty secret strings registered in the local private vault
  const vaultFields = [
    ["ownerEmail", "Vault Owner Contact", "[REDACTED_OWNER]"],
    ["tenantCode", "Vault Tenant ID", "[REDACTED_TENANT]"],
    ["internalHost", "Vault Internal Host", "[REDACTED_HOST]"],
    ["revenuePerMin", "Vault Revenue Impact", "[REDACTED_FINANCE]"],
  ];

  for (const [key, label, token] of vaultFields) {
    const raw = String(privateVault?.[key] || "").trim();
    if (raw.length >= 3) {
      const rx = new RegExp(escapeRegex(raw), "gi");
      const matches = redacted.match(rx);
      if (matches && matches.length > 0) {
        findings.push({ rule: `vault_${key}`, label, count: matches.length });
        redacted = redacted.replace(rx, token);
      }
    }
  }

  return {
    clean: findings.length === 0,
    findingCount: findings.reduce((sum, f) => sum + f.count, 0),
    findings,
    redactedText: redacted,
  };
}
