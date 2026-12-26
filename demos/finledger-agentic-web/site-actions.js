// FinLedger Guard — Page-Owned Actions for the Open Agentic Web Browser Runtime.
// Loaded by agent-manifest.json ("actions.module"). Actions listed in agentTools
// become website_<name> tools for finledger_treasury agents.

import { App } from "./js/app.js";
import { LEDGER_BATCHES, cloneBatch } from "./js/batches.js";
import { CORRIDOR_REGIONS, FX_SPOT_USD, computeFxTaxImpact, reconcileBatch } from "./js/treasury-engine.js";

const BATCH_IDS = LEDGER_BATCHES.map((b) => b.id);
const CURRENCIES = Object.keys(FX_SPOT_USD);

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getLedgerStateAction());
    actions.register(SiteActions.reconcileInvoiceBatchAction());
    actions.register(SiteActions.computeFxTaxImpactAction());
    actions.register(SiteActions.verifyAuditSealAction());
    actions.register(SiteActions.screenCounterpartyAction());
    actions.register(SiteActions.applyFxHedgeAction());
    actions.register(SiteActions.stageComplianceMemoAction());
    actions.register(SiteActions.sealAuditRecordAction());
    actions.register(SiteActions.resetLedgerWorkspaceAction());
  }

  static getLedgerStateAction() {
    return {
      name: "get_ledger_state",
      description: "Read the active multi-currency invoice batch, reconciled USD totals, FX bps spread leakage, recoverable hedge savings, sanctions holds, staged compliance memo summary, sealed SHA-256 audit receipt IDs, and site limitations. Never returns private Tax & Bank Vault credentials.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.store.readPublicState(),
    };
  }

  static reconcileInvoiceBatchAction() {
    return {
      name: "reconcile_invoice_batch",
      description: "Compute full multi-currency reconciliation, FX bps leakage, withholding tax, recoverable hedge savings, and compliance score for the active ledger or a named benchmark batch. Changes nothing on the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          batchId: { type: "string", enum: BATCH_IDS, description: "Optional batch ID; omit to reconcile active page batch." },
        },
      },
      execute: (rawArgs) => {
        const args = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
        if (args.batchId !== undefined) {
          if (!BATCH_IDS.includes(args.batchId)) {
            return { ok: false, reason: `Unknown batchId "${String(args.batchId)}". Valid batches: ${BATCH_IDS.join(", ")}.` };
          }
          return reconcileBatch(cloneBatch(args.batchId));
        }
        return App.page.store.reconcileCurrent();
      },
    };
  }

  static computeFxTaxImpactAction() {
    return {
      name: "compute_fx_tax_impact",
      description: "Calculate exact cross-border FX conversion, SWIFT vs Local Rail Hedge Lock bps spread savings, bilateral treaty withholding tax (WHT %), VAT reverse-charge note, and net payout USD. Changes nothing on the page.",
      effect: "read",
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
      execute: (rawArgs) => computeFxTaxImpact(rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {}),
    };
  }

  static verifyAuditSealAction() {
    return {
      name: "verify_audit_seal",
      description: "Recompute the Web Crypto SHA-256 digest of a sealed FinLedger Guard treasury receipt (by receiptId from this tab or pasted receiptJson) to detect 1-byte tampering. Changes nothing on the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          receiptId: { type: "string", maxLength: 24 },
          receiptJson: { type: "string", maxLength: 14000 },
        },
      },
      execute: (args = {}) => App.page.store.verifyReceiptByIdOrJson(args),
    };
  }

  static screenCounterpartyAction() {
    return {
      name: "screen_counterparty",
      description: "Run deterministic sanctions/shell-entity screening on an invoice counterparty in the active batch or update its compliance hold status (CLEAR or HOLD).",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["invoiceId"],
        properties: {
          invoiceId: { type: "string", minLength: 3, maxLength: 40 },
          overrideStatus: { type: "string", enum: ["AUTO", "HOLD", "CLEAR"] },
        },
      },
      execute: (args) => App.page.store.screenCounterparty(args),
    };
  }

  static applyFxHedgeAction() {
    return {
      name: "apply_fx_hedge",
      description: "Switch an invoice in the active ledger between swift_wire and local_hedge_lock to measure exact FX bps spread savings and update the reconciliation waterfall immediately.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["invoiceId", "rail"],
        properties: {
          invoiceId: { type: "string", minLength: 3, maxLength: 40 },
          rail: { type: "string", enum: ["swift_wire", "local_hedge_lock"] },
        },
      },
      execute: (args) => App.page.store.applyFxHedge(args),
    };
  }

  static stageComplianceMemoAction() {
    return {
      name: "stage_compliance_memo",
      description: "Draft or update the treasury compliance memo on the page and run deterministic Private Bank Vault / IBAN / TIN egress redaction. Reversible write; does not seal a SHA-256 receipt.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          title: { type: "string", maxLength: 160 },
          memo: { type: "string", maxLength: 800 },
        },
      },
      execute: (args = {}) => App.page.store.stageComplianceMemo(args),
    };
  }

  static sealAuditRecordAction() {
    return {
      name: "seal_audit_record",
      description: "Seal the current reconciled ledger snapshot and sanitized compliance memo into an immutable Web Crypto SHA-256 Treasury Audit Receipt (FL-XXXXXX). Always asks the visitor to confirm in a browser dialog first.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          title: { type: "string", maxLength: 160 },
          memo: { type: "string", maxLength: 800 },
        },
      },
      execute: (args = {}) => App.page.store.sealAuditRecord(args),
    };
  }

  static resetLedgerWorkspaceAction() {
    return {
      name: "reset_ledger_workspace",
      description: "Reset the active treasury batch to default invoice rails and permanently clear all sealed SHA-256 receipts and private Tax & Bank Vault entries in this browser tab. Always asks the visitor to confirm first.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          batchId: { type: "string", enum: BATCH_IDS },
        },
      },
      execute: (args = {}) => App.page.store.resetWorkspace(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
