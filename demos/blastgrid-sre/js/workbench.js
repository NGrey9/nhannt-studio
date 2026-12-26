// Core state controller for the BlastGrid SRE Workbench.
// Shared directly between the manual interactive UI and the Open Agentic Web site actions.

import { TOPOLOGY_PRESETS, clonePreset } from "./topologies.js";
import { analyzeTopology, computeSloBudget, clamp } from "./sre-engine.js";
import { sealReceipt, verifyReceipt } from "./receipt-crypto.js";
import { scanAndRedact } from "./privacy-guard.js";

export class WorkbenchStore {
  constructor() {
    this.listeners = new Set();
    this.version = 1;
    this.topology = clonePreset("checkout_mesh");
    this.targetSloPct = this.topology.defaultTargetSloPct;
    this.windowDays = 30;
    this.selectedNodeId = "payments_adp";
    this.activeTab = "spof"; // "spof" | "mwmbr" | "vault"
    // Browser-local private vault — NEVER exported in get_nexus_state or peer calls
    this.privateVault = {
      ownerEmail: "",
      tenantCode: "",
      internalHost: "",
      revenuePerMin: "",
    };
    this.postmortemDraft = {
      title: "Payments Adapter & Primary Ledger SPOF Readiness Review",
      severity: "SEV-2",
      rootCause: "Single-instance Payments Adapter (99.91%) and Primary Ledger DB (99.94%) drive composite availability below 99.90% target.",
      mitigation: "Promote Payments Adapter and Auth Token Service to Active-Active dual-region failover.",
      followUpActions: "Deploy Google SRE 14.4x / 6x MWMBR burn-rate paging alerts; run quarterly chaos failover game-day.",
    };
    this.receipts = [];
    this.lastRedactionReport = scanAndRedact(this.combineDraftText(), this.privateVault);
    this.analysis = analyzeTopology(this.topology, this.targetSloPct, this.windowDays);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.version += 1;
    this.analysis = analyzeTopology(this.topology, this.targetSloPct, this.windowDays);
    this.lastRedactionReport = scanAndRedact(this.combineDraftText(), this.privateVault);
    for (const fn of this.listeners) {
      fn(this);
    }
  }

  combineDraftText() {
    const d = this.postmortemDraft;
    return [d.title, d.rootCause, d.mitigation, d.followUpActions].filter(Boolean).join("\n");
  }

  setPreset(presetId) {
    const valid = TOPOLOGY_PRESETS.some((p) => p.id === presetId);
    if (!valid) {
      return { ok: false, reason: `Unknown architecture preset "${presetId}". Choose checkout_mesh, ai_inference_mesh, or clinical_ehr_core.` };
    }
    this.topology = clonePreset(presetId);
    this.targetSloPct = this.topology.defaultTargetSloPct;
    this.selectedNodeId = this.topology.nodes[Math.min(5, this.topology.nodes.length - 1)].id;
    this.emit();
    return {
      ok: true,
      presetId: this.topology.id,
      topologyName: this.topology.name,
      targetSloPct: this.targetSloPct,
      compositeAvailabilityPct: this.analysis.compositeAvailabilityPct,
      spofCount: this.analysis.spofCount,
    };
  }

  setTargetSlo(targetSloPct) {
    const n = Number(targetSloPct);
    if (!Number.isFinite(n) || n < 90 || n > 99.999) {
      return { ok: false, reason: "Target SLO must be between 90.0 and 99.999." };
    }
    this.targetSloPct = n;
    this.emit();
    return {
      ok: true,
      targetSloPct: this.targetSloPct,
      compositeAvailabilityPct: this.analysis.compositeAvailabilityPct,
      sloCompliant: this.analysis.sloCompliant,
      burnRate: this.analysis.sloBudget.burnRate,
    };
  }

  selectNode(nodeId) {
    if (this.topology.nodes.some((n) => n.id === nodeId)) {
      this.selectedNodeId = nodeId;
      this.emit();
    }
  }

  setActiveTab(tab) {
    if (["spof", "mwmbr", "vault"].includes(tab)) {
      this.activeTab = tab;
      this.emit();
    }
  }

  updatePrivateVault(patch) {
    this.privateVault = {
      ...this.privateVault,
      ...patch,
    };
    this.emit();
  }

  simulateNodeFault({ nodeId, fault, degradedAvailabilityPct }) {
    const node = this.topology.nodes.find((n) => n.id === nodeId);
    if (!node) {
      return {
        ok: false,
        reason: `Service node "${nodeId}" not found in "${this.topology.name}". Available nodes: ${this.topology.nodes.map((n) => n.id).join(", ")}.`,
      };
    }
    if (!["healthy", "degraded", "outage"].includes(fault)) {
      return { ok: false, reason: `Fault state must be "healthy", "degraded", or "outage".` };
    }
    node.fault = fault;
    if (fault === "degraded" && degradedAvailabilityPct !== undefined) {
      node.degradedAvailabilityPct = clamp(degradedAvailabilityPct, 0, 99.99);
    }
    this.selectedNodeId = node.id;
    this.emit();
    return {
      ok: true,
      nodeId: node.id,
      nodeName: node.name,
      fault: node.fault,
      degradedAvailabilityPct: node.degradedAvailabilityPct,
      compositeAvailabilityPct: this.analysis.compositeAvailabilityPct,
      sloCompliant: this.analysis.sloCompliant,
      blastRadiusCount: this.analysis.blastRadiusCount,
      blastRadiusNodeIds: this.analysis.blastRadiusNodeIds,
      burnRate: this.analysis.sloBudget.burnRate,
      hoursToExhaustion: this.analysis.sloBudget.hoursToExhaustion,
    };
  }

  toggleNodeRedundancy({ nodeId, replicas }) {
    const node = this.topology.nodes.find((n) => n.id === nodeId);
    if (!node) {
      return {
        ok: false,
        reason: `Service node "${nodeId}" not found in "${this.topology.name}".`,
      };
    }
    const beforeComp = this.analysis.compositeAvailabilityPct;
    const nextReplicas = replicas !== undefined
      ? clamp(Math.round(Number(replicas)), 1, 3)
      : node.replicas === 1
        ? 2
        : 1;
    node.replicas = nextReplicas;
    this.selectedNodeId = node.id;
    this.emit();
    return {
      ok: true,
      nodeId: node.id,
      nodeName: node.name,
      replicas: node.replicas,
      compositeBeforePct: beforeComp,
      compositeAfterPct: this.analysis.compositeAvailabilityPct,
      deltaAvailabilityPct: Number((this.analysis.compositeAvailabilityPct - beforeComp).toFixed(4)),
      spofCount: this.analysis.spofCount,
      sloCompliant: this.analysis.sloCompliant,
    };
  }

  stagePostmortem({ title, severity, rootCause, mitigation, followUpActions }) {
    if (severity && !["SEV-1", "SEV-2", "SEV-3"].includes(severity)) {
      return { ok: false, reason: `Severity must be "SEV-1", "SEV-2", or "SEV-3".` };
    }
    const next = {
      title: typeof title === "string" && title.trim() ? title.trim().slice(0, 160) : this.postmortemDraft.title,
      severity: severity || this.postmortemDraft.severity,
      rootCause: typeof rootCause === "string" && rootCause.trim() ? rootCause.trim().slice(0, 600) : this.postmortemDraft.rootCause,
      mitigation: typeof mitigation === "string" && mitigation.trim() ? mitigation.trim().slice(0, 600) : this.postmortemDraft.mitigation,
      followUpActions: typeof followUpActions === "string" && followUpActions.trim() ? followUpActions.trim().slice(0, 600) : this.postmortemDraft.followUpActions,
    };
    this.postmortemDraft = next;
    this.activeTab = "vault";
    this.emit();
    return {
      ok: true,
      staged: { ...this.postmortemDraft },
      redactionClean: this.lastRedactionReport.clean,
      redactedFindings: this.lastRedactionReport.findings,
    };
  }

  checkSealPostmortem(args = {}) {
    const title = (typeof args.title === "string" && args.title.trim())
      ? args.title.trim().slice(0, 160)
      : this.postmortemDraft.title;
    const severity = args.severity || this.postmortemDraft.severity || "SEV-2";
    if (!["SEV-1", "SEV-2", "SEV-3"].includes(severity)) {
      return { ok: false, reason: `Severity must be "SEV-1", "SEV-2", or "SEV-3".` };
    }
    if (!title) {
      return { ok: false, reason: "A postmortem title is required before sealing a SHA-256 receipt." };
    }
    const summaryText = (typeof args.summary === "string" && args.summary.trim())
      ? args.summary.trim().slice(0, 600)
      : this.postmortemDraft.rootCause;
    const redTitle = scanAndRedact(title, this.privateVault);
    const redSummary = scanAndRedact(summaryText, this.privateVault);
    const redMitigation = scanAndRedact(this.postmortemDraft.mitigation, this.privateVault);
    return {
      ok: true,
      title: redTitle.redactedText,
      severity,
      summary: redSummary.redactedText,
      mitigation: redMitigation.redactedText,
      redactionFindingsCount:
        redTitle.findingCount + redSummary.findingCount + redMitigation.findingCount,
      topologyName: this.topology.name,
      targetSloPct: this.targetSloPct,
      compositeAvailabilityPct: this.analysis.compositeAvailabilityPct,
      burnRate: this.analysis.sloBudget.burnRate,
      spofCount: this.analysis.spofCount,
      faultedNodes: this.analysis.faultedNodeIds,
    };
  }

  async sealPostmortemRecord(args = {}) {
    const check = this.checkSealPostmortem(args);
    if (!check.ok) return check;

    const receipt = await sealReceipt({
      topologyId: this.topology.id,
      topologyName: check.topologyName,
      severity: check.severity,
      title: check.title,
      rootCause: check.summary,
      mitigation: check.mitigation,
      targetSloPct: check.targetSloPct,
      compositeAvailabilityPct: check.compositeAvailabilityPct,
      burnRate: check.burnRate,
      spofCount: check.spofCount,
      faultedNodes: check.faultedNodes,
      privateVaultExcluded: true,
    });
    this.receipts = [receipt, ...this.receipts].slice(0, 12);
    this.activeTab = "vault";
    this.emit();
    return {
      ok: true,
      receiptId: receipt.receiptId,
      sealedAt: receipt.sealedAt,
      sha256: receipt.sha256,
      redactionScrubbedCount: check.redactionFindingsCount,
      privateVaultExcluded: true,
    };
  }

  checkResetWorkspace(args = {}) {
    const targetPreset = args.presetId || this.topology.id;
    const found = TOPOLOGY_PRESETS.find((p) => p.id === targetPreset);
    if (!found) {
      return { ok: false, reason: `Unknown architecture preset "${targetPreset}".` };
    }
    return {
      ok: true,
      presetId: found.id,
      presetName: found.name,
      receiptsToClear: this.receipts.length,
      faultsToClear: this.analysis.faultedNodeIds.length,
    };
  }

  resetWorkspace(args = {}) {
    const check = this.checkResetWorkspace(args);
    if (!check.ok) return check;
    this.topology = clonePreset(check.presetId);
    this.targetSloPct = this.topology.defaultTargetSloPct;
    this.selectedNodeId = this.topology.nodes[Math.min(5, this.topology.nodes.length - 1)].id;
    this.receipts = [];
    this.privateVault = { ownerEmail: "", tenantCode: "", internalHost: "", revenuePerMin: "" };
    this.emit();
    return {
      ok: true,
      presetId: this.topology.id,
      topologyName: this.topology.name,
      clearedReceipts: check.receiptsToClear,
      clearedFaults: check.faultsToClear,
      compositeAvailabilityPct: this.analysis.compositeAvailabilityPct,
    };
  }

  async verifyReceiptByIdOrObject({ receiptId, receiptJson }) {
    let target = null;
    if (receiptJson) {
      try {
        target = typeof receiptJson === "string" ? JSON.parse(receiptJson) : receiptJson;
      } catch {
        return { ok: false, valid: false, reason: "Invalid JSON supplied in receiptJson." };
      }
    } else if (receiptId) {
      target = this.receipts.find((r) => r.receiptId.toUpperCase() === String(receiptId).trim().toUpperCase());
      if (!target) {
        return {
          ok: false,
          valid: false,
          reason: `Receipt "${receiptId}" not found in this browser session. Sealed receipts: ${this.receipts.map((r) => r.receiptId).join(", ") || "none"}.`,
        };
      }
    } else if (this.receipts.length > 0) {
      target = this.receipts[0];
    } else {
      return { ok: false, valid: false, reason: "No receipt supplied and no sealed receipt exists in this tab yet." };
    }
    return verifyReceipt(target);
  }

  computeBudgetQuery(args = {}) {
    const targetSloPct = args.targetSloPct !== undefined ? args.targetSloPct : this.targetSloPct;
    const windowDays = args.windowDays !== undefined ? args.windowDays : this.windowDays;
    const observedAvailabilityPct = args.observedAvailabilityPct !== undefined
      ? args.observedAvailabilityPct
      : args.observedErrorRatePct === undefined
        ? this.analysis.compositeAvailabilityPct
        : undefined;
    return computeSloBudget({
      targetSloPct,
      windowDays,
      observedAvailabilityPct,
      observedErrorRatePct: args.observedErrorRatePct,
      serviceName: args.serviceName || this.topology.id,
    });
  }

  /**
   * Public read-only snapshot safe for agent models and peer callers.
   * Explicitly excludes raw browser-local privateVault values.
   */
  readPublicState() {
    return {
      siteName: "BlastGrid — Agentic Web SRE Topology & Error-Budget Workbench",
      specProfile: "Worldwide Open Agentic Web MVP Profile 0.3",
      workspaceVersion: this.version,
      activePreset: {
        id: this.topology.id,
        name: this.topology.name,
        domain: this.topology.domain,
        summary: this.topology.summary,
      },
      presets: TOPOLOGY_PRESETS.map((p) => ({
        id: p.id,
        name: p.name,
        domain: p.domain,
        defaultTargetSloPct: p.defaultTargetSloPct,
        nodeCount: p.nodes.length,
      })),
      targetSloPct: this.targetSloPct,
      windowDays: this.windowDays,
      compositeAvailabilityPct: this.analysis.compositeAvailabilityPct,
      sloCompliant: this.analysis.sloCompliant,
      sloGapPct: this.analysis.sloGapPct,
      projectedDowntimeMin: this.analysis.projectedDowntimeMin,
      criticalPathLatencyMs: this.analysis.criticalPathLatencyMs,
      spofCount: this.analysis.spofCount,
      blastRadiusCount: this.analysis.blastRadiusCount,
      faultedNodeIds: this.analysis.faultedNodeIds,
      nodes: this.analysis.nodes.map((n) => ({
        id: n.id,
        name: n.name,
        role: n.role,
        critical: n.critical,
        replicas: n.replicas,
        fault: n.fault,
        effectiveAvailabilityPct: n.effectiveAvailabilityPct,
        effectiveLatencyMs: n.effectiveLatencyMs,
        blastStatus: n.blastStatus,
        isSpof: n.isSpof,
        upstreamDependents: n.upstreamDependents,
      })),
      topSpofs: this.analysis.spofRecommendations.slice(0, 5),
      burnRate: this.analysis.sloBudget.burnRate,
      hoursToExhaustion: this.analysis.sloBudget.hoursToExhaustion,
      highestAlertSeverity: this.analysis.sloBudget.highestSeverity,
      stagedPostmortem: {
        title: scanAndRedact(this.postmortemDraft.title, this.privateVault).redactedText,
        severity: this.postmortemDraft.severity,
        redactionClean: this.lastRedactionReport.clean,
      },
      sealedReceipts: this.receipts.map((r) => ({
        receiptId: r.receiptId,
        sealedAt: r.sealedAt,
        title: r.payload.title,
        severity: r.payload.severity,
        sha256Prefix: r.sha256.slice(0, 16),
      })),
      privateVaultStatus: {
        browserLocalOnly: true,
        fieldsConfiguredCount: Object.values(this.privateVault).filter((v) => String(v || "").trim().length > 0).length,
      },
      limitations: [
        "Runs 100% in the browser on deterministic engineering math; does not connect to live PagerDuty, Datadog, or production Kubernetes clusters.",
        "Cannot execute real cloud rollbacks, send emails, or charge payments.",
        "Private Incident Vault fields stay strictly in browser memory and are excluded from model context and peer bridges.",
      ],
    };
  }
}
