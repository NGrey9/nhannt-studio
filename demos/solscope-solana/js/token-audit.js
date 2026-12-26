// Deterministic Solana SPL & Token-2022 Extension Security Auditor (SOL-01 .. SOL-09).
// Pure function — consumes live JSON-RPC `getAccountInfo` (`jsonParsed`) output
// and produces verifiable risk findings, score (0..100), and extension breakdown.

export const SPL_TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
export const TOKEN_2022_PROGRAM_ID = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";

export function formatSupply(rawSupply, decimals) {
  try {
    const raw = BigInt(String(rawSupply || "0"));
    const dec = Math.max(0, Math.min(18, Number(decimals) || 0));
    if (dec === 0) return raw.toLocaleString("en-US");
    const div = BigInt(10) ** BigInt(dec);
    const whole = raw / div;
    const frac = (raw % div).toString().padStart(dec, "0").slice(0, 2);
    return `${whole.toLocaleString("en-US")}.${frac}`;
  } catch {
    return String(rawSupply || "0");
  }
}

export function auditParsedMint({
  mintAddress,
  account,
  largestAccounts = [],
  largestAccountsNote = null,
  slot = null,
  rpcUrl = "",
  latencyMs = 0,
  sourceMode = "live_rpc",
}) {
  if (!account || typeof account !== "object") {
    return { ok: false, reason: "Missing Solana account payload." };
  }

  const owner = String(account.owner || "");
  const isToken2022 = owner === TOKEN_2022_PROGRAM_ID;
  const isClassicSpl = owner === SPL_TOKEN_PROGRAM_ID;

  if (!isToken2022 && !isClassicSpl) {
    return {
      ok: false,
      reason: `Account is owned by ${owner || "unknown program"}, not SPL Token or Token-2022.`,
    };
  }

  const parsed = account.data?.parsed;
  if (!parsed || parsed.type !== "mint" || !parsed.info) {
    return {
      ok: false,
      reason: `Account is a ${parsed?.type || "non-mint"} SPL account, not a Token Mint.`,
    };
  }

  const info = parsed.info;
  const extensions = Array.isArray(info.extensions) ? info.extensions : [];
  const extByName = new Map();
  for (const ext of extensions) {
    if (ext && typeof ext.extension === "string") {
      extByName.set(ext.extension, ext.state || {});
    }
  }

  const tokenMeta = extByName.get("tokenMetadata") || {};
  const tokenName = tokenMeta.name || null;
  const tokenSymbol = tokenMeta.symbol || null;

  const findings = [];
  let score = 100;

  // SOL-01: Mint Authority
  if (info.mintAuthority) {
    score -= 16;
    findings.push({
      id: "SOL-01",
      severity: "warn",
      title: "Active Mint Authority",
      detail: `Authority ${info.mintAuthority} can mint additional supply at any time.`,
      authority: info.mintAuthority,
    });
  } else {
    findings.push({
      id: "SOL-01",
      severity: "pass",
      title: "Fixed Supply (Mint Authority Revoked)",
      detail: "Mint authority is null — no new tokens can be minted.",
    });
  }

  // SOL-02: Freeze Authority
  if (info.freezeAuthority) {
    score -= 14;
    findings.push({
      id: "SOL-02",
      severity: "warn",
      title: "Active Freeze Authority",
      detail: `Authority ${info.freezeAuthority} can freeze individual holder token accounts.`,
      authority: info.freezeAuthority,
    });
  } else {
    findings.push({
      id: "SOL-02",
      severity: "pass",
      title: "Freeze Authority Revoked",
      detail: "Token accounts cannot be frozen by the issuer.",
    });
  }

  // SOL-03: Token-2022 Permanent Delegate (CRITICAL only when delegate is non-null)
  if (extByName.has("permanentDelegate")) {
    const st = extByName.get("permanentDelegate");
    if (st.delegate) {
      const delegate = st.delegate;
      score -= 28;
      findings.push({
        id: "SOL-03",
        severity: "critical",
        title: "Token-2022 Permanent Delegate Enabled",
        detail: `Delegate ${delegate} holds unrestricted authority to transfer or burn tokens from ANY holder account without holder signature (common on regulated stablecoins like PYUSD; critical risk on untrusted tokens).`,
        authority: delegate,
      });
    } else {
      findings.push({
        id: "SOL-03",
        severity: "info",
        title: "Token-2022 Permanent Delegate Extension (Revoked / Null)",
        detail: "PermanentDelegate extension is present on the mint, but delegate is null (disabled).",
      });
    }
  }

  // SOL-04: Token-2022 Transfer Fee
  if (extByName.has("transferFeeConfig")) {
    const st = extByName.get("transferFeeConfig");
    const newer = st.newerTransferFee || st.olderTransferFee || {};
    const bps = Number(newer.transferFeeBasisPoints || 0);
    const maxFee = String(newer.maximumFee ?? "0");
    const configAuth = st.transferFeeConfigAuthority || null;
    if (bps > 0) {
      score -= bps >= 500 ? 25 : 10;
      findings.push({
        id: "SOL-04",
        severity: bps >= 500 ? "high" : "warn",
        title: `Token-2022 Transfer Fee Active (${(bps / 100).toFixed(2)}%)`,
        detail: `Every transfer deducts ${bps} bps (max raw fee ${maxFee}). Config authority: ${configAuth || "revoked"}.`,
      });
    } else if (configAuth) {
      score -= 8;
      findings.push({
        id: "SOL-04",
        severity: "warn",
        title: "Mutable 0% Transfer Fee Extension",
        detail: `Current fee is 0 bps, but fee config authority ${configAuth} can raise transfer fees in future epochs.`,
      });
    } else {
      findings.push({
        id: "SOL-04",
        severity: "info",
        title: "Immutable 0% Transfer Fee Extension",
        detail: "TransferFeeConfig extension is present at 0 bps with revoked config authority.",
      });
    }
  }

  // SOL-05: Token-2022 Transfer Hook
  if (extByName.has("transferHook")) {
    const st = extByName.get("transferHook");
    const prog = st.programId || null;
    const hookAuth = st.authority || null;
    if (prog) {
      score -= 18;
      findings.push({
        id: "SOL-05",
        severity: "high",
        title: "Token-2022 Transfer Hook Program Active",
        detail: `Every transfer executes external CPI program ${prog} (hook authority: ${hookAuth || "revoked"}). Verify hook program audit before interacting.`,
      });
    } else if (hookAuth) {
      score -= 8;
      findings.push({
        id: "SOL-05",
        severity: "warn",
        title: "Mutable Transfer Hook Authority",
        detail: `No hook program set today, but authority ${hookAuth} can attach a custom transfer hook later.`,
      });
    }
  }

  // SOL-06: Default Account State = Frozen
  if (extByName.has("defaultAccountState")) {
    const st = extByName.get("defaultAccountState");
    if (String(st.accountState || "").toLowerCase() === "frozen") {
      score -= 22;
      findings.push({
        id: "SOL-06",
        severity: "critical",
        title: "Default Account State: Frozen",
        detail: "Newly created holder accounts start frozen until thawed by freeze authority (allowlist or honeypot pattern).",
      });
    }
  }

  // SOL-07: Mint Close Authority / Non-Transferable / Confidential
  if (extByName.has("mintCloseAuthority")) {
    const st = extByName.get("mintCloseAuthority");
    if (st.closeAuthority) {
      score -= 4;
      findings.push({
        id: "SOL-07",
        severity: "info",
        title: "Mint Close Authority Present",
        detail: `Authority ${st.closeAuthority} can close the mint account once supply reaches zero.`,
      });
    }
  }

  if (extByName.has("nonTransferable")) {
    findings.push({
      id: "SOL-07B",
      severity: "info",
      title: "Non-Transferable (Soulbound) Token-2022",
      detail: "Tokens are bound permanently to recipient accounts and cannot be transferred.",
    });
  }

  // SOL-08: Top-Holder Concentration (when returned by live RPC)
  const totalRaw = Number(info.supply || 0);
  const topHolders = [];
  let top1Pct = null;
  let top5Pct = null;
  if (Array.isArray(largestAccounts) && largestAccounts.length > 0 && totalRaw > 0) {
    const slice = largestAccounts.slice(0, 8);
    for (const h of slice) {
      const amt = Number(h.amount || 0);
      const pct = Number(((amt / totalRaw) * 100).toFixed(2));
      topHolders.push({
        address: h.address,
        uiAmountString: h.uiAmountString || formatSupply(h.amount, info.decimals),
        pct,
      });
    }
    top1Pct = topHolders[0]?.pct ?? 0;
    top5Pct = Number(topHolders.slice(0, 5).reduce((s, h) => s + h.pct, 0).toFixed(2));
    if (top1Pct >= 50) {
      score -= 15;
      findings.push({
        id: "SOL-08",
        severity: "high",
        title: `Extreme Top-1 Concentration (${top1Pct}%)`,
        detail: `Single largest token account holds ${top1Pct}% of total supply (Top 5 hold ${top5Pct}%).`,
      });
    } else if (top5Pct >= 65) {
      score -= 8;
      findings.push({
        id: "SOL-08",
        severity: "warn",
        title: `Elevated Top-5 Concentration (${top5Pct}%)`,
        detail: `Top 5 token accounts hold ${top5Pct}% of circulating supply.`,
      });
    } else {
      findings.push({
        id: "SOL-08",
        severity: "pass",
        title: `Distributed Top-5 Holdings (${top5Pct}%)`,
        detail: `Top 1 holds ${top1Pct}%; Top 5 hold ${top5Pct}% of total supply.`,
      });
    }
  }

  // SOL-09: Confidential Transfers (ZK ElGamal Balance Extension)
  if (extByName.has("confidentialTransferMint")) {
    const st = extByName.get("confidentialTransferMint");
    const auditor = st.auditorElgamalPubkey || null;
    const autoApprove = Boolean(st.autoApproveNewAccounts);
    findings.push({
      id: "SOL-09",
      severity: "info",
      title: "Token-2022 Confidential Transfers Configured",
      detail: `ElGamal confidential transfer extension active (auto-approve: ${autoApprove ? "yes" : "no"}; auditor key: ${auditor ? "configured" : "none"}).`,
    });
  }

  score = Math.max(5, Math.min(100, score));
  const hasCritical = findings.some((f) => f.severity === "critical");
  const verdict = hasCritical
    ? "CRITICAL CONTROLS"
    : score >= 82
      ? "LOW RISK"
      : score >= 62
        ? "CAUTION"
        : "HIGH RISK";

  return {
    ok: true,
    sourceMode,
    rpcUrl,
    slot,
    latencyMs,
    mintAddress,
    programName: isToken2022 ? "Token-2022 (Token Extensions)" : "SPL Token (Classic)",
    programId: owner,
    isToken2022,
    tokenName,
    tokenSymbol,
    decimals: Number(info.decimals || 0),
    rawSupply: String(info.supply || "0"),
    formattedSupply: formatSupply(info.supply, info.decimals),
    isInitialized: Boolean(info.isInitialized),
    mintAuthority: info.mintAuthority || null,
    freezeAuthority: info.freezeAuthority || null,
    extensions: extensions.map((e) => ({
      name: e.extension,
      state: e.state || {},
    })),
    topHolders,
    top1Pct,
    top5Pct,
    largestAccountsNote,
    safetyScore: score,
    verdict,
    findings,
  };
}
