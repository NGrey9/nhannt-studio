// Public read-only SRE verification actions shared with ANY Open Agentic Website
// over the browser Action Bridge (`callerOrigins: ["*"]`).
// Never exposes visitor private vault data or mutates local page state.

import { TOPOLOGY_PRESETS, clonePreset } from "../js/topologies.js";
import { analyzeTopology, computeSloBudget, GOOGLE_SRE_MWMBR_TIERS } from "../js/sre-engine.js";
import { verifyReceipt } from "../js/receipt-crypto.js";

const PRESET_IDS = TOPOLOGY_PRESETS.map((p) => p.id);

class BridgeActions {
  static CALLERS = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.getNexusStateAction());
    actions.register(BridgeActions.computeSloBudgetAction());
    actions.register(BridgeActions.analyzeTopologyAction());
    actions.register(BridgeActions.verifyReceiptAction());
  }

  static getNexusStateAction() {
    return {
      name: "get_nexus_state",
      description: "Read BlastGrid's public SRE architecture preset catalog, Google SRE MWMBR reference rules, and read-only capabilities.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => ({
        siteName: "BlastGrid — Agentic Web SRE Topology & Error-Budget Workbench",
        specProfile: "Worldwide Open Agentic Web MVP Profile 0.3",
        presets: TOPOLOGY_PRESETS.map((p) => ({
          id: p.id,
          name: p.name,
          domain: p.domain,
          defaultTargetSloPct: p.defaultTargetSloPct,
          summary: p.summary,
          nodeCount: p.nodes.length,
        })),
        mwmbrReferenceTiers: GOOGLE_SRE_MWMBR_TIERS,
        sharedBridgeMode: "public_read_only",
      }),
    };
  }

  static computeSloBudgetAction() {
    return {
      name: "compute_slo_budget",
      description: "Compute exact Google SRE Multi-Window Multi-Burn-Rate (MWMBR) error budget minutes, burn rate, time-to-exhaustion, alert tiers, and Prometheus alert YAML.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          targetSloPct: { type: "number", minimum: 90, maximum: 99.999 },
          windowDays: { type: "integer", minimum: 1, maximum: 365 },
          observedAvailabilityPct: { type: "number", minimum: 0, maximum: 100 },
          observedErrorRatePct: { type: "number", minimum: 0, maximum: 100 },
          serviceName: { type: "string", maxLength: 60 },
        },
      },
      execute: (args = {}) => computeSloBudget(args),
    };
  }

  static analyzeTopologyAction() {
    return {
      name: "analyze_topology",
      description: "Analyze composite availability, critical-path tail latency, blast radius, and ranked Single Point of Failure (SPOF) remediation gains for a preset architecture.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          presetId: {
            type: "string",
            enum: PRESET_IDS,
            description: "Preset architecture id to evaluate (defaults to checkout_mesh).",
          },
          targetSloPct: {
            type: "number",
            minimum: 90,
            maximum: 99.999,
          },
        },
      },
      execute: (args = {}) => {
        const preset = clonePreset(args.presetId || "checkout_mesh");
        return analyzeTopology(preset, args.targetSloPct ?? preset.defaultTargetSloPct, 30);
      },
    };
  }

  static verifyReceiptAction() {
    return {
      name: "verify_receipt_digest",
      description: "Verify the Web Crypto SHA-256 digest of a sealed BlastGrid SRE postmortem receipt JSON against 1-byte tampering.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["receiptJson"],
        properties: {
          receiptJson: {
            type: "string",
            maxLength: 12000,
            description: "Raw JSON string of a sealed BlastGrid receipt.",
          },
        },
      },
      execute: async (args = {}) => {
        try {
          const parsed = typeof args.receiptJson === "string" ? JSON.parse(args.receiptJson) : args.receiptJson;
          return verifyReceipt(parsed);
        } catch {
          return { ok: false, valid: false, reason: "Invalid JSON supplied in receiptJson." };
        }
      },
    };
  }
}

export const registerActions = BridgeActions.registerActions;
