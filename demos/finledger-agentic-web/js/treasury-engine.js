// FinLedger Guard — Deterministic Multi-Currency FX Reconciliation,
// Bilateral Tax-Treaty (WHT/VAT) & Sanctions Compliance Engine.

export const FX_SPOT_USD = Object.freeze({
  USD: 1.0,
  EUR: 1.084,
  GBP: 1.268,
  SGD: 0.742,
  JPY: 0.00645,
  VND: 0.0000394,
});

export const CORRIDOR_REGIONS = Object.freeze(["US", "EU-DE", "UK", "SG", "JP", "VN"]);

// Representative bilateral services withholding-tax (WHT %) & VAT treatment reference matrix
export const TREATY_WHT_PCT = Object.freeze({
  "US->EU-DE": { whtPct: 0, vatNote: "EU B2B Reverse Charge (0% upfront VAT)" },
  "US->UK":    { whtPct: 0, vatNote: "UK B2B Outside-Scope Services (0%)" },
  "US->SG":    { whtPct: 0, vatNote: "Exported Services Zero-Rated GST (0%)" },
  "US->JP":    { whtPct: 0, vatNote: "US-JP Treaty Article 7 Business Profits (0%)" },
  "US->VN":    { whtPct: 5, vatNote: "Vietnam Foreign Contractor Tax (FCT 5% CIT + 0% export VAT)" },
  "EU-DE->SG": { whtPct: 0, vatNote: "DE-SG Treaty Services Exemption (0% WHT)" },
  "EU-DE->VN": { whtPct: 5, vatNote: "DE-VN Treaty + Vietnam FCT 5% Services WHT" },
  "SG->UK":    { whtPct: 0, vatNote: "SG-UK DTA Business Services (0%)" },
  "SG->EU-DE": { whtPct: 0, vatNote: "SG-DE DTA Industrial Supply (0%)" },
  "UK->VN":    { whtPct: 5, vatNote: "UK-VN DTA Services + FCT 5% WHT" },
});

const SANCTIONS_PATTERNS = Object.freeze([
  { id: "SAN-01", label: "Sanctioned Jurisdiction Alias", re: /\b(dprk|pyongyang|tehran|sanctioned|ofac-test)\b/i },
  { id: "SAN-02", label: "PEP / Unverified Intermediary", re: /\b(unverified\s+nominee|opaque\s+trust)\b/i },
  { id: "SAN-04", label: "High-Risk Shell / Bearer Entity", re: /\b(vostok|offshore\s+alias|bearer\s+shell|shadowport)\b/i },
]);

export function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

export function getTreatyRule(payerRegion, payeeRegion) {
  const p1 = CORRIDOR_REGIONS.includes(payerRegion) ? payerRegion : "US";
  const p2 = CORRIDOR_REGIONS.includes(payeeRegion) ? payeeRegion : "EU-DE";
  const key = `${p1}->${p2}`;
  if (Object.hasOwn(TREATY_WHT_PCT, key)) {
    return { corridor: key, ...TREATY_WHT_PCT[key] };
  }
  const defaultWht = p1 === p2 ? 0 : p2 === "VN" ? 5 : 10;
  return {
    corridor: key,
    whtPct: defaultWht,
    vatNote: p1 === p2 ? "Domestic VAT schedule applies" : "Cross-border B2B reverse-charge / non-treaty baseline",
  };
}

/** Deterministic counterparty sanctions & shell-entity screening. */
export function evaluateSanctionsScreen(counterpartyName = "", corridor = "US->EU-DE") {
  const name = String(counterpartyName || "").trim();
  const hits = [];
  for (const pat of SANCTIONS_PATTERNS) {
    if (pat.re.test(name)) {
      hits.push({ ruleId: pat.id, label: pat.label });
    }
  }
  return {
    counterparty: name,
    corridor,
    flagged: hits.length > 0,
    status: hits.length > 0 ? "HOLD" : "CLEAR",
    hits,
    reason: hits.length > 0
      ? `Flagged by ${hits.map((h) => `${h.ruleId} (${h.label})`).join(", ")}; payout frozen pending KYC review.`
      : "Zero deterministic watchlist, shell-entity, or high-risk alias indicators matched.",
  };
}

/** Deterministic FX spread + bilateral WHT/VAT calculator for a single invoice or query. */
export function computeFxTaxImpact(rawArgs) {
  const args = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
  const {
    amountUsd = 48000,
    currency = "EUR",
    payerRegion = "EU-DE",
    payeeRegion = "SG",
    rail = "swift_wire",
    swiftSpreadBps = 195,
    hedgeSpreadBps = 18,
  } = args;
  const curr = Object.hasOwn(FX_SPOT_USD, currency) ? currency : "USD";
  const spotRate = FX_SPOT_USD[curr];
  const parsedAmount = amountUsd === "" || amountUsd === null || amountUsd === undefined ? NaN : Number(amountUsd);
  const usd = Number.isFinite(parsedAmount)
    ? Math.max(100, Math.min(50_000_000, parsedAmount))
    : 10000;
  const useHedge = rail === "local_hedge_lock";
  const activeBps = useHedge ? hedgeSpreadBps : swiftSpreadBps;

  const fxSpreadUsd = round2(usd * (activeBps / 10000));
  const swiftCostUsd = round2(usd * (swiftSpreadBps / 10000));
  const hedgeCostUsd = round2(usd * (hedgeSpreadBps / 10000));
  const potentialSavingsUsd = round2(Math.max(0, swiftCostUsd - hedgeCostUsd));

  const treaty = getTreatyRule(payerRegion, payeeRegion);
  const whtUsd = round2(usd * (treaty.whtPct / 100));
  const netSettlementUsd = round2(usd - fxSpreadUsd - whtUsd);

  return {
    currency: curr,
    spotRateUsd: spotRate,
    foreignEquivalent: round2(usd / spotRate),
    invoicedUsd: round2(usd),
    rail: useHedge ? "local_hedge_lock" : "swift_wire",
    appliedSpreadBps: activeBps,
    fxSpreadUsd,
    swiftCostUsd,
    hedgeCostUsd,
    potentialSavingsUsd,
    corridor: treaty.corridor,
    whtPct: treaty.whtPct,
    whtUsd,
    vatNote: treaty.vatNote,
    netSettlementUsd,
  };
}

/** Reconcile an entire multi-currency treasury invoice batch deterministically. */
export function reconcileBatch(batch) {
  let totalInvoicedUsd = 0;
  let totalFxLeakageUsd = 0;
  let totalWhtUsd = 0;
  let totalNetSettledUsd = 0;
  let recoverableSavingsUsd = 0;
  let sanctionsHoldCount = 0;
  let hedgedCount = 0;

  const lines = batch.invoices.map((inv) => {
    const spot = Object.hasOwn(FX_SPOT_USD, inv.currency) ? FX_SPOT_USD[inv.currency] : 1.0;
    const invoicedUsd = round2(inv.foreignAmount * spot);
    const isHedged = inv.rail === "local_hedge_lock";
    const appliedBps = isHedged ? inv.hedgeSpreadBps : inv.swiftSpreadBps;
    const fxSpreadUsd = round2(invoicedUsd * (appliedBps / 10000));
    const potentialSavingsUsd = isHedged
      ? 0
      : round2(invoicedUsd * ((inv.swiftSpreadBps - inv.hedgeSpreadBps) / 10000));

    const treaty = getTreatyRule(inv.payerRegion, inv.payeeRegion);
    const whtUsd = round2(invoicedUsd * (treaty.whtPct / 100));
    const netSettledUsd = round2(invoicedUsd - fxSpreadUsd - whtUsd);

    totalInvoicedUsd = round2(totalInvoicedUsd + invoicedUsd);
    totalFxLeakageUsd = round2(totalFxLeakageUsd + fxSpreadUsd);
    totalWhtUsd = round2(totalWhtUsd + whtUsd);
    totalNetSettledUsd = round2(totalNetSettledUsd + netSettledUsd);
    recoverableSavingsUsd = round2(recoverableSavingsUsd + potentialSavingsUsd);
    if (inv.sanctionsStatus === "HOLD") sanctionsHoldCount += 1;
    if (isHedged) hedgedCount += 1;

    return {
      ...inv,
      spotRateUsd: spot,
      invoicedUsd,
      appliedBps,
      fxSpreadUsd,
      potentialSavingsUsd,
      corridor: treaty.corridor,
      whtPct: treaty.whtPct,
      whtUsd,
      vatNote: treaty.vatNote,
      netSettledUsd,
    };
  });

  const avgBps = totalInvoicedUsd > 0 ? Math.round((totalFxLeakageUsd / totalInvoicedUsd) * 10000) : 0;
  const complianceScore = Math.max(
    40,
    Math.min(100, Math.round(100 - sanctionsHoldCount * 18 - Math.min(25, avgBps * 0.08))),
  );

  return {
    batchId: batch.id,
    batchName: batch.name,
    period: batch.period,
    invoiceCount: lines.length,
    totalInvoicedUsd,
    totalFxLeakageUsd,
    totalWhtUsd,
    totalNetSettledUsd,
    recoverableSavingsUsd,
    avgSpreadBps: avgBps,
    sanctionsHoldCount,
    hedgedCount,
    complianceScore,
    lines,
  };
}
