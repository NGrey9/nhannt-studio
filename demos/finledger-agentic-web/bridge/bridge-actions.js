// Public read-only FinLedger Guard treasury actions shared with ANY Open Agentic Website
// over the browser Action Bridge (`callerOrigins: ["*"]`).
// Never exposes visitor Private Tax & Bank Vault credentials or mutates local page state.

import { LEDGER_BATCHES, cloneBatch } from "../js/batches.js";
import { CORRIDOR_REGIONS, FX_SPOT_USD, computeFxTaxImpact, reconcileBatch } from "../js/treasury-engine.js";
import { verifyAuditReceipt } from "../js/receipt-crypto.js";

const BATCH_IDS = LEDGER_BATCHES.map((b) => b.id);
const CURRENCIES = Object.keys(FX_SPOT_USD);

class BridgeActions {
  static CALLERS = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.getLedgerStateAction());
    actions.register(BridgeActions.reconcileInvoiceBatchAction());
    actions.register(BridgeActions.computeFxTaxImpactAction());
    actions.register(BridgeActions.verifyAuditSealAction());
  }

  static getLedgerStateAction() {
    return {
      name: "get_ledger_state",
      description: "Read FinLedger Guard's public treasury batch catalog, FX spot reference rates, and read-only capabilities.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => ({
        siteName: "FinLedger Guard — Open Agentic Web Multi-Currency Treasury Workbench",
        specProfile: "Worldwide Open Agentic Web MVP Profile 0.3",
        fxSpotUsd: FX_SPOT_USD,
        corridors: CORRIDOR_REGIONS,
        batches: LEDGER_BATCHES.map((b) => ({
          id: b.id,
          name: b.name,
          period: b.period,
          invoiceCount: b.invoices.length,
          summary: b.summary,
        })),
        sharedBridgeMode: "public_read_only",
      }),
    };
  }

  static reconcileInvoiceBatchAction() {
    return {
      name: "reconcile_invoice_batch",
      description: "Reconcile a public benchmark treasury batch and return exact USD totals, FX bps spread leakage, withholding taxes, and sanctions holds.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          batchId: { type: "string", enum: BATCH_IDS },
        },
      },
      execute: (rawArgs) => {
        const args = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
        if (args.batchId !== undefined && !BATCH_IDS.includes(args.batchId)) {
          return { ok: false, reason: `Unknown batchId "${String(args.batchId)}". Valid batches: ${BATCH_IDS.join(", ")}.` };
        }
        return reconcileBatch(cloneBatch(args.batchId || "apac_eu_saas"));
      },
    };
  }

  static computeFxTaxImpactAction() {
    return {
      name: "compute_fx_tax_impact",
      description: "Calculate cross-border FX spread savings (SWIFT vs Local Rail Hedge Lock) and bilateral withholding tax / VAT impact.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          amountUsd: { type: "number", minimum: 100, maximum: 50000000 },
          currency: { type: "string", enum: CURRENCIES },
          payerRegion: { type: "string", enum: CORRIDOR_REGIONS },
          payeeRegion: { type: "string", enum: CORRIDOR_REGIONS },
          rail: { type: "string", enum: ["swift_wire", "local_hedge_lock"] },
        },
      },
      execute: (rawArgs) => {
        const args = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
        return computeFxTaxImpact(args);
      },
    };
  }

  static verifyAuditSealAction() {
    return {
      name: "verify_audit_seal",
      description: "Verify the Web Crypto SHA-256 digest of a sealed FinLedger Guard treasury receipt JSON against 1-byte tampering.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["receiptJson"],
        properties: {
          receiptJson: { type: "string", maxLength: 14000 },
        },
      },
      execute: async (rawArgs) => {
        const args = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
        try {
          const parsed = typeof args.receiptJson === "string" ? JSON.parse(args.receiptJson) : args.receiptJson;
          return verifyAuditReceipt(parsed);
        } catch {
          return { ok: false, valid: false, reason: "Invalid JSON supplied in receiptJson." };
        }
      },
    };
  }
}

export const registerActions = BridgeActions.registerActions;
