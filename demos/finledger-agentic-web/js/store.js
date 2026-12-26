// FinLedger Guard — Reactive Client-Side Treasury & Compliance Store.
// Keeps Private Tax & Bank Vault strictly isolated from readPublicState() and peer bridges.

import { LEDGER_BATCHES, cloneBatch } from "./batches.js";
import {
  computeFxTaxImpact,
  evaluateSanctionsScreen,
  reconcileBatch,
} from "./treasury-engine.js";
import { redactComplianceText } from "./vault-guard.js";
import { sealAuditReceipt, verifyAuditReceipt } from "./receipt-crypto.js";

export class LedgerStore {
  constructor() {
    this.listeners = new Set();
    this.batch = cloneBatch("apac_eu_saas");
    this.stagedMemo = {
      title: "Q4 APAC–EU Cross-Border Reconciliation & Sanctions Sign-Off",
      memo: "Reconciled 5 multi-currency invoices. Hold maintained on INV-2026-887 pending beneficial-owner KYC verification; Local Rail FX Hedge recommended on GBP/EUR/JPY SWIFT wires.",
      redactionCount: 0,
    };
    this.receipts = [];
    // Private Tax & Bank Vault — NEVER returned in readPublicState() or sent to LLM/bridge!
    this.privateVault = {
      iban: "",
      taxId: "",
      cfoEmail: "",
      bankRouting: "",
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) {
      try { fn(this); } catch { /* ignore listener errors */ }
    }
  }

  selectBatch(batchId) {
    this.batch = cloneBatch(batchId);
    this.stagedMemo = {
      title: `${this.batch.name} — Compliance Sign-Off`,
      memo: `Reconciled ${this.batch.invoices.length} cross-border invoices for ${this.batch.period}.`,
      redactionCount: 0,
    };
    this.emit();
    return this.reconcileCurrent();
  }

  setPrivateVaultField(field, value) {
    if (!Object.hasOwn(this.privateVault, field)) return;
    this.privateVault[field] = String(value ?? "").slice(0, 120);
    this.emit();
  }

  reconcileCurrent() {
    return reconcileBatch(this.batch);
  }

  /** Public model-safe state read by website_get_ledger_state (strictly omits privateVault). */
  readPublicState() {
    const recon = this.reconcileCurrent();
    return {
      siteName: "FinLedger Guard — Multi-Currency Treasury Reconciliation & Compliance Workbench",
      activeBatchId: this.batch.id,
      activeBatchName: this.batch.name,
      period: this.batch.period,
      summary: this.batch.summary,
      availableBatches: LEDGER_BATCHES.map((b) => ({ id: b.id, name: b.name, period: b.period })),
      totals: {
        invoiceCount: recon.invoiceCount,
        totalInvoicedUsd: recon.totalInvoicedUsd,
        totalFxLeakageUsd: recon.totalFxLeakageUsd,
        totalWhtUsd: recon.totalWhtUsd,
        totalNetSettledUsd: recon.totalNetSettledUsd,
        recoverableSavingsUsd: recon.recoverableSavingsUsd,
        avgSpreadBps: recon.avgSpreadBps,
        sanctionsHoldCount: recon.sanctionsHoldCount,
        complianceScore: recon.complianceScore,
      },
      invoices: recon.lines.map((l) => ({
        id: l.id,
        counterparty: l.counterparty,
        corridor: l.corridor,
        currency: l.currency,
        foreignAmount: l.foreignAmount,
        invoicedUsd: l.invoicedUsd,
        rail: l.rail,
        appliedBps: l.appliedBps,
        fxSpreadUsd: l.fxSpreadUsd,
        whtPct: l.whtPct,
        whtUsd: l.whtUsd,
        sanctionsStatus: l.sanctionsStatus,
        sanctionsReason: l.sanctionsReason,
      })),
      stagedMemo: { ...this.stagedMemo },
      sealedReceipts: this.receipts.map((r) => ({
        receiptId: r.receiptId,
        digest: r.digest,
        sealedAt: r.payload.sealedAt,
        title: r.payload.title,
      })),
      privateVaultStatus: "Isolated in browser memory only (excluded from AI context & exports)",
      limitations: [
        "100% browser-local deterministic accounting math; cannot execute live SWIFT bank wires or pull live bank feeds.",
        "Representative reference FX spot rates and treaty schedules; consult qualified tax counsel for statutory filings.",
      ],
    };
  }

  applyFxHedge(rawArgs) {
    const { invoiceId, rail } = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
    const inv = this.batch.invoices.find((i) => i.id.toLowerCase() === String(invoiceId || "").trim().toLowerCase());
    if (!inv) return { ok: false, reason: `Invoice "${invoiceId}" not found in active batch.` };
    if (rail !== "swift_wire" && rail !== "local_hedge_lock") {
      return { ok: false, reason: 'rail must be "swift_wire" or "local_hedge_lock".' };
    }
    const before = this.reconcileCurrent();
    inv.rail = rail;
    const after = this.reconcileCurrent();
    const fxDeltaUsd = Math.round((before.totalFxLeakageUsd - after.totalFxLeakageUsd) * 100) / 100;
    this.emit();
    return {
      ok: true,
      invoiceId: inv.id,
      rail: inv.rail,
      fxSpreadSavedUsd: fxDeltaUsd,
      newTotalFxLeakageUsd: after.totalFxLeakageUsd,
      newComplianceScore: after.complianceScore,
    };
  }

  screenCounterparty(rawArgs) {
    const safeArgs = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
    const { invoiceId, overrideStatus = "AUTO" } = safeArgs;
    if (overrideStatus !== "AUTO" && overrideStatus !== "HOLD" && overrideStatus !== "CLEAR") {
      return { ok: false, reason: 'overrideStatus must be "AUTO", "HOLD", or "CLEAR".' };
    }
    const inv = this.batch.invoices.find((i) => i.id.toLowerCase() === String(invoiceId || "").trim().toLowerCase());
    if (!inv) return { ok: false, reason: `Invoice "${invoiceId}" not found in active batch.` };
    const auto = evaluateSanctionsScreen(inv.counterparty, `${inv.payerRegion}->${inv.payeeRegion}`);
    if (overrideStatus === "HOLD" || overrideStatus === "CLEAR") {
      inv.sanctionsStatus = overrideStatus;
      inv.sanctionsReason = overrideStatus === "HOLD"
        ? "Manual compliance hold placed pending enhanced beneficial-owner KYC."
        : "Compliance officer cleared hold after manual KYC verification.";
    } else {
      inv.sanctionsStatus = auto.status;
      inv.sanctionsReason = auto.reason;
    }
    const after = this.reconcileCurrent();
    this.emit();
    return {
      ok: true,
      invoiceId: inv.id,
      counterparty: inv.counterparty,
      sanctionsStatus: inv.sanctionsStatus,
      reason: inv.sanctionsReason,
      sanctionsHoldCount: after.sanctionsHoldCount,
      complianceScore: after.complianceScore,
    };
  }

  stageComplianceMemo(rawArgs) {
    const { title, memo } = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
    const rawTitle = typeof title === "string" && title.trim() ? title.trim() : this.stagedMemo.title;
    const rawMemo = typeof memo === "string" && memo.trim() ? memo.trim() : this.stagedMemo.memo;
    const tRed = redactComplianceText(rawTitle, this.privateVault);
    const mRed = redactComplianceText(rawMemo, this.privateVault);
    this.stagedMemo = {
      title: tRed.sanitized.slice(0, 160),
      memo: mRed.sanitized.slice(0, 800),
      redactionCount: tRed.redactionCount + mRed.redactionCount,
    };
    this.emit();
    return {
      ok: true,
      stagedMemo: { ...this.stagedMemo },
      redactionsApplied: this.stagedMemo.redactionCount,
    };
  }

  checkSealAudit(rawArgs) {
    const args = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
    const recon = this.reconcileCurrent();
    const rawTitle = typeof args.title === "string" && args.title.trim() ? args.title.trim() : this.stagedMemo.title;
    const rawMemo = typeof args.memo === "string" && args.memo.trim() ? args.memo.trim() : this.stagedMemo.memo;
    if (!rawTitle) return { ok: false, reason: "Compliance memo title is required before sealing." };
    const tRed = redactComplianceText(rawTitle, this.privateVault);
    const mRed = redactComplianceText(rawMemo, this.privateVault);
    return {
      ok: true,
      batchName: recon.batchName,
      title: tRed.sanitized.slice(0, 160),
      memo: mRed.sanitized.slice(0, 800),
      totalInvoicedUsd: recon.totalInvoicedUsd,
      totalFxLeakageUsd: recon.totalFxLeakageUsd,
      totalWhtUsd: recon.totalWhtUsd,
      sanctionsHoldCount: recon.sanctionsHoldCount,
      complianceScore: recon.complianceScore,
      redactionCount: tRed.redactionCount + mRed.redactionCount,
      invoiceFingerprint: recon.lines.map((l) => `${l.id}:${l.rail}:${l.sanctionsStatus}`).join("|"),
    };
  }

  async sealAuditRecord(args = {}) {
    const check = this.checkSealAudit(args);
    if (!check.ok) return check;
    const receipt = await sealAuditReceipt({
      batchId: this.batch.id,
      batchName: check.batchName,
      title: check.title,
      memo: check.memo,
      totalInvoicedUsd: check.totalInvoicedUsd,
      totalFxLeakageUsd: check.totalFxLeakageUsd,
      totalWhtUsd: check.totalWhtUsd,
      sanctionsHoldCount: check.sanctionsHoldCount,
      complianceScore: check.complianceScore,
      invoiceFingerprint: check.invoiceFingerprint,
    });
    this.stagedMemo = { title: check.title, memo: check.memo, redactionCount: check.redactionCount };
    this.receipts.unshift(receipt);
    if (this.receipts.length > 20) this.receipts.pop();
    this.emit();
    return {
      ok: true,
      receiptId: receipt.receiptId,
      digest: receipt.digest,
      redactionsApplied: check.redactionCount,
      sealedAt: receipt.payload.sealedAt,
    };
  }

  async verifyReceiptByIdOrJson(rawArgs) {
    const { receiptId, receiptJson } = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
    let target = null;
    if (typeof receiptJson === "string" && receiptJson.trim()) {
      try {
        target = JSON.parse(receiptJson);
      } catch {
        return { ok: false, valid: false, reason: "Invalid JSON supplied in receiptJson." };
      }
    } else if (receiptId) {
      target = this.receipts.find((r) => r.receiptId.toLowerCase() === String(receiptId).trim().toLowerCase());
    } else {
      target = this.receipts[0] ?? null;
    }
    if (!target) return { ok: false, valid: false, reason: "No sealed treasury receipt found to verify." };
    return verifyAuditReceipt(target);
  }

  checkResetWorkspace(rawArgs) {
    const args = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
    const targetId = args.batchId || this.batch.id;
    const batch = cloneBatch(targetId);
    return {
      ok: true,
      batchId: batch.id,
      batchName: batch.name,
      receiptsToClear: this.receipts.length,
    };
  }

  resetWorkspace(args = {}) {
    const check = this.checkResetWorkspace(args);
    this.batch = cloneBatch(check.batchId);
    this.receipts = [];
    this.privateVault = { iban: "", taxId: "", cfoEmail: "", bankRouting: "" };
    this.stagedMemo = {
      title: `${this.batch.name} — Compliance Sign-Off`,
      memo: `Workspace restored cleanly for ${this.batch.period}.`,
      redactionCount: 0,
    };
    this.emit();
    return {
      ok: true,
      restoredBatch: this.batch.id,
      receiptsCleared: check.receiptsToClear,
    };
  }

  computeFxQuery(args = {}) {
    return computeFxTaxImpact(args);
  }
}
