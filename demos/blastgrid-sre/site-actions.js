// Registers BlastGrid's site operations with the Open Agentic Web browser runtime.
// Loaded by agent-manifest.json ("actions.module"). Actions listed in actions.agentTools
// become website_<name> tools for the agents whose tools array names them.

import { App } from "./js/app.js";
import { TOPOLOGY_PRESETS, clonePreset } from "./js/topologies.js";
import { analyzeTopology } from "./js/sre-engine.js";

const PRESET_IDS = TOPOLOGY_PRESETS.map((p) => p.id);

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getNexusStateAction());
    actions.register(SiteActions.computeSloBudgetAction());
    actions.register(SiteActions.analyzeTopologyAction());
    actions.register(SiteActions.verifyReceiptAction());
    actions.register(SiteActions.simulateNodeFaultAction());
    actions.register(SiteActions.toggleNodeRedundancyAction());
    actions.register(SiteActions.stagePostmortemAction());
    actions.register(SiteActions.sealPostmortemAction());
    actions.register(SiteActions.resetWorkspaceAction());
  }

  static getNexusStateAction() {
    return {
      name: "get_nexus_state",
      description: "Read the active service topology, target SLO, composite availability, SPOF rankings, error-budget burn rate, faulted nodes, staged postmortem summary, sealed SHA-256 receipt IDs, preset catalog, and site limitations. Never returns private vault fields. Call it when you need current page facts.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => App.page.store.readPublicState(),
    };
  }

  static computeSloBudgetAction() {
    return {
      name: "compute_slo_budget",
      description: "Compute exact Google SRE Multi-Window Multi-Burn-Rate (MWMBR) error budget minutes, burn rate, time-to-exhaustion, 4-tier alert firing statuses (14.4x, 6x, 3x, 1x), and Prometheus alert YAML for a given target SLO and availability or error rate. Changes nothing on the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          targetSloPct: {
            type: "number",
            minimum: 90,
            maximum: 99.999,
            description: "Target SLO percentage such as 99.9, 99.95, or 99.99.",
          },
          windowDays: {
            type: "integer",
            minimum: 1,
            maximum: 365,
            description: "Compliance window length in days (default 30).",
          },
          observedAvailabilityPct: {
            type: "number",
            minimum: 0,
            maximum: 100,
            description: "Observed composite availability percentage (0 to 100).",
          },
          observedErrorRatePct: {
            type: "number",
            minimum: 0,
            maximum: 100,
            description: "Optional observed error rate percentage (0 to 100); overrides observedAvailabilityPct.",
          },
          serviceName: {
            type: "string",
            maxLength: 60,
            description: "Service identifier used in generated Prometheus alert names.",
          },
        },
      },
      execute: (args) => App.page.store.computeBudgetQuery(args || {}),
    };
  }

  static analyzeTopologyAction() {
    return {
      name: "analyze_topology",
      description: "Analyze composite availability, critical-path tail latency, blast radius, and ranked Single Point of Failure (SPOF) remediation gains for the current workspace topology or a named benchmark preset. Changes nothing on the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          presetId: {
            type: "string",
            enum: PRESET_IDS,
            description: "Optional preset architecture id. Leave out to analyze the live topology currently shown on the page.",
          },
          targetSloPct: {
            type: "number",
            minimum: 90,
            maximum: 99.999,
            description: "Optional target SLO percentage to evaluate compliance against.",
          },
        },
      },
      execute: (args = {}) => {
        if (args.presetId) {
          const preset = clonePreset(args.presetId);
          return analyzeTopology(preset, args.targetSloPct ?? preset.defaultTargetSloPct, 30);
        }
        return analyzeTopology(
          App.page.store.topology,
          args.targetSloPct ?? App.page.store.targetSloPct,
          App.page.store.windowDays,
        );
      },
    };
  }

  static verifyReceiptAction() {
    return {
      name: "verify_receipt_digest",
      description: "Recompute the Web Crypto SHA-256 digest of a sealed BlastGrid postmortem receipt (by receiptId from this tab or pasted receiptJson) to detect 1-byte tampering. Changes nothing on the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          receiptId: {
            type: "string",
            maxLength: 24,
            description: "Receipt ID such as BG-A1B2C3 from website_get_nexus_state.",
          },
          receiptJson: {
            type: "string",
            maxLength: 12000,
            description: "Optional raw JSON string of a sealed receipt to verify.",
          },
        },
      },
      execute: (args) => App.page.store.verifyReceiptByIdOrObject(args || {}),
    };
  }

  static simulateNodeFaultAction() {
    return {
      name: "simulate_node_fault",
      description: "Inject or clear a simulated fault (healthy, degraded, or outage) on one service node in the interactive SVG topology graph on the page and recompute composite SLO, blast radius, and burn rate immediately.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["nodeId", "fault"],
        properties: {
          nodeId: {
            type: "string",
            minLength: 1,
            maxLength: 60,
            description: "Service node id from website_get_nexus_state (such as payments_adp, ledger_db, auth_svc).",
          },
          fault: {
            type: "string",
            enum: ["healthy", "degraded", "outage"],
            description: "Fault mode to simulate on the selected service node.",
          },
          degradedAvailabilityPct: {
            type: "number",
            minimum: 0,
            maximum: 99.99,
            description: "Availability percentage when fault is degraded (default 98.5).",
          },
        },
      },
      execute: (args) => App.page.store.simulateNodeFault(args),
    };
  }

  static toggleNodeRedundancyAction() {
    return {
      name: "toggle_node_redundancy",
      description: "Switch a service node between Serial single-instance (replicas: 1, SPOF) and Active-Active redundant failover (replicas: 2 or 3) on the live topology graph and return the exact composite availability delta.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["nodeId"],
        properties: {
          nodeId: {
            type: "string",
            minLength: 1,
            maxLength: 60,
            description: "Service node id from website_get_nexus_state.",
          },
          replicas: {
            type: "integer",
            minimum: 1,
            maximum: 3,
            description: "Desired parallel Active-Active replica count (1 for serial SPOF, 2 for Active-Active dual-region).",
          },
        },
      },
      execute: (args) => App.page.store.toggleNodeRedundancy(args),
    };
  }

  static stagePostmortemAction() {
    return {
      name: "stage_postmortem",
      description: "Fill or update the blameless incident postmortem draft on the page and run the deterministic PII/secret egress redaction scanner. Reversible write; does not seal a cryptographic receipt.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          title: {
            type: "string",
            maxLength: 160,
            description: "Concise incident or readiness review title.",
          },
          severity: {
            type: "string",
            enum: ["SEV-1", "SEV-2", "SEV-3"],
            description: "Incident severity classification.",
          },
          rootCause: {
            type: "string",
            maxLength: 600,
            description: "Grounded root cause or SPOF summary based strictly on topology results.",
          },
          mitigation: {
            type: "string",
            maxLength: 600,
            description: "Concrete architectural mitigation steps.",
          },
          followUpActions: {
            type: "string",
            maxLength: 600,
            description: "Tracked follow-up actions and MWMBR alerting steps.",
          },
        },
      },
      execute: (args) => App.page.store.stagePostmortem(args || {}),
    };
  }

  static sealPostmortemAction() {
    return {
      name: "seal_postmortem_record",
      description: "Seal the current topology snapshot and blameless postmortem into an immutable Web Crypto SHA-256 Attestation Receipt (BG-XXXXXX). Always asks the visitor to confirm in a browser dialog before executing.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          title: {
            type: "string",
            maxLength: 160,
            description: "Optional title override; defaults to the staged postmortem title.",
          },
          severity: {
            type: "string",
            enum: ["SEV-1", "SEV-2", "SEV-3"],
            description: "Optional severity override (SEV-1, SEV-2, or SEV-3).",
          },
          summary: {
            type: "string",
            maxLength: 600,
            description: "Optional root-cause summary override; auto-redacted for private vault values and secrets.",
          },
        },
      },
      execute: (args) => App.page.store.sealPostmortemRecord(args || {}),
    };
  }

  static resetWorkspaceAction() {
    return {
      name: "reset_workspace",
      description: "Reset the active topology preset to healthy defaults and permanently clear all sealed SHA-256 receipts and private vault fields in this tab. Always asks the visitor to confirm first.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          presetId: {
            type: "string",
            enum: PRESET_IDS,
            description: "Architecture preset to restore (defaults to the active preset).",
          },
        },
      },
      execute: (args) => App.page.store.resetWorkspace(args || {}),
    };
  }
}

export const registerActions = SiteActions.registerActions;
