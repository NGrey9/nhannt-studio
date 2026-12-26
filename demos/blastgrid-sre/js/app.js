// Main browser entry module for BlastGrid SRE Workbench.
// Exposes App.page so site-actions.js and manual UI controls share one deterministic store.

import { WorkbenchStore } from "./workbench.js";
import { TOPOLOGY_PRESETS } from "./topologies.js";
import { renderTopologySvg, renderBurnChartSvg } from "./visualizers.js";

class BlastGridPage {
  constructor() {
    this.store = new WorkbenchStore();
    this.verifyResult = null;
    this.copiedYaml = false;
  }

  mount() {
    if (typeof document === "undefined") return;
    this.bindStaticControls();
    this.store.subscribe(() => this.render());
    this.render();
  }

  bindStaticControls() {
    const presetSelect = document.getElementById("preset-select");
    if (presetSelect) {
      presetSelect.replaceChildren();
      for (const preset of TOPOLOGY_PRESETS) {
        const opt = document.createElement("option");
        opt.value = preset.id;
        opt.textContent = preset.name;
        presetSelect.append(opt);
      }
      presetSelect.addEventListener("change", () => {
        this.store.setPreset(presetSelect.value);
      });
    }

    document.querySelectorAll("[data-slo-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.store.setTargetSlo(Number(btn.dataset.sloBtn));
      });
    });

    document.querySelectorAll("[data-tab-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.store.setActiveTab(btn.dataset.tabBtn);
      });
    });

    // Inspector quick fault buttons
    document.querySelectorAll("[data-fault-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fault = btn.dataset.faultBtn;
        this.store.simulateNodeFault({
          nodeId: this.store.selectedNodeId,
          fault,
          degradedAvailabilityPct: 98.5,
        });
      });
    });

    const toggleRedBtn = document.getElementById("btn-toggle-redundancy");
    if (toggleRedBtn) {
      toggleRedBtn.addEventListener("click", () => {
        this.store.toggleNodeRedundancy({ nodeId: this.store.selectedNodeId });
      });
    }

    const copyYamlBtn = document.getElementById("btn-copy-yaml");
    if (copyYamlBtn) {
      copyYamlBtn.addEventListener("click", async () => {
        const yaml = this.store.analysis.sloBudget.prometheusYaml;
        try {
          await navigator.clipboard?.writeText(yaml);
        } catch {
          // Clipboard may be unavailable in headless mode
        }
        this.copiedYaml = true;
        this.render();
        window.setTimeout(() => {
          this.copiedYaml = false;
          this.render();
        }, 1600);
      });
    }

    // Private Vault inputs (browser-local only)
    const vaultMap = [
      ["vault-owner-email", "ownerEmail"],
      ["vault-tenant-code", "tenantCode"],
      ["vault-internal-host", "internalHost"],
      ["vault-rev-min", "revenuePerMin"],
    ];
    for (const [elId, key] of vaultMap) {
      const input = document.getElementById(elId);
      if (input) {
        input.addEventListener("input", () => {
          this.store.updatePrivateVault({ [key]: input.value });
        });
      }
    }

    // Postmortem draft form
    const pmForm = document.getElementById("postmortem-form");
    if (pmForm) {
      pmForm.addEventListener("input", () => {
        this.store.postmortemDraft = {
          title: document.getElementById("pm-title")?.value || "",
          severity: document.getElementById("pm-severity")?.value || "SEV-2",
          rootCause: document.getElementById("pm-root-cause")?.value || "",
          mitigation: document.getElementById("pm-mitigation")?.value || "",
          followUpActions: document.getElementById("pm-followup")?.value || "",
        };
        this.store.emit();
      });
      pmForm.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        await this.store.sealPostmortemRecord({});
      });
    }

    // Verify latest receipt button + simulate 1-byte tamper check
    const verifyBtn = document.getElementById("btn-verify-latest");
    if (verifyBtn) {
      verifyBtn.addEventListener("click", async () => {
        this.verifyResult = await this.store.verifyReceiptByIdOrObject({});
        this.render();
      });
    }

    const tamperBtn = document.getElementById("btn-test-tamper");
    if (tamperBtn) {
      tamperBtn.addEventListener("click", async () => {
        if (this.store.receipts.length === 0) {
          this.verifyResult = { ok: false, valid: false, reason: "Seal a receipt first to test 1-byte tamper detection." };
        } else {
          const clone = structuredClone(this.store.receipts[0]);
          clone.payload.compositeAvailabilityPct = Number((clone.payload.compositeAvailabilityPct + 0.001).toFixed(4));
          this.verifyResult = await this.store.verifyReceiptByIdOrObject({ receiptJson: clone });
        }
        this.render();
      });
    }
  }

  render() {
    if (typeof document === "undefined") return;
    const analysis = this.store.analysis;
    const budget = analysis.sloBudget;

    // Sync top bar controls
    const presetSelect = document.getElementById("preset-select");
    if (presetSelect && presetSelect.value !== this.store.topology.id) {
      presetSelect.value = this.store.topology.id;
    }
    document.querySelectorAll("[data-slo-btn]").forEach((btn) => {
      const active = Number(btn.dataset.sloBtn) === this.store.targetSloPct;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    // KPI Ribbon
    this.setText("kpi-composite", `${analysis.compositeAvailabilityPct.toFixed(3)}%`);
    const kpiCompSub = document.getElementById("kpi-composite-sub");
    if (kpiCompSub) {
      const sign = analysis.sloGapPct >= 0 ? "+" : "";
      kpiCompSub.textContent = `${analysis.sloCompliant ? "PASS" : "BREACH"} (${sign}${analysis.sloGapPct.toFixed(3)}% vs ${analysis.targetSloPct}%)`;
      kpiCompSub.className = `kpi-sub mono ${analysis.sloCompliant ? "is-ok" : "is-bad"}`;
    }

    this.setText("kpi-budget", `${budget.totalBudgetMinutes.toFixed(1)} min`);
    const kpiBudgetSub = document.getElementById("kpi-budget-sub");
    if (kpiBudgetSub) {
      const tte = budget.hoursToExhaustion !== null && budget.burnRate > 1
        ? `Exhausts ${budget.hoursToExhaustion.toFixed(1)}h`
        : `${budget.budgetRemainingAtWindowEndPct}% left @ D30`;
      kpiBudgetSub.textContent = `${budget.burnRate}× burn · ${tte}`;
      kpiBudgetSub.className = `kpi-sub mono ${budget.burnRate >= 6 ? "is-bad" : budget.burnRate >= 1 ? "is-warn" : "is-ok"}`;
    }

    this.setText("kpi-spof", `${analysis.spofCount} SPOF${analysis.spofCount === 1 ? "" : "s"}`);
    this.setText("kpi-spof-sub", `${analysis.criticalNodeCount} critical · p99 ${analysis.criticalPathLatencyMs}ms`);

    this.setText("kpi-blast", `${analysis.blastRadiusCount} / ${analysis.nodeCount}`);
    const kpiBlastSub = document.getElementById("kpi-blast-sub");
    if (kpiBlastSub) {
      kpiBlastSub.textContent = analysis.faultedNodeIds.length > 0
        ? `Faults: ${analysis.faultedNodeIds.join(", ")}`
        : "Zero active faults · nominal";
      kpiBlastSub.className = `kpi-sub mono ${analysis.blastRadiusCount > 0 ? "is-bad" : "is-ok"}`;
    }

    // Topology SVG + Node Inspector
    const topoHost = document.getElementById("topology-canvas");
    if (topoHost) {
      renderTopologySvg(topoHost, analysis, this.store.selectedNodeId, (id) => {
        this.store.selectNode(id);
      });
    }

    const selNode = analysis.nodes.find((n) => n.id === this.store.selectedNodeId) || analysis.nodes[0];
    if (selNode) {
      this.setText("inspector-name", selNode.name);
      this.setText("inspector-role", `${selNode.role} · ${selNode.critical ? "Critical Path" : "Non-Critical"} · ${selNode.upstreamDependents} upstream dependents`);
      this.setText("inspector-stats", `Eff: ${selNode.effectiveAvailabilityPct.toFixed(4)}% · Replicas: ×${selNode.replicas} · p99: ${selNode.effectiveLatencyMs}ms`);
      document.querySelectorAll("[data-fault-btn]").forEach((btn) => {
        const active = btn.dataset.faultBtn === selNode.fault;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      const toggleBtn = document.getElementById("btn-toggle-redundancy");
      if (toggleBtn) {
        toggleBtn.textContent = selNode.replicas > 1 ? "Downgrade to Serial ×1" : "Upgrade Active-Active ×2";
      }
    }

    // Burn-down Chart SVG
    const burnHost = document.getElementById("burn-chart-canvas");
    if (burnHost) {
      renderBurnChartSvg(burnHost, budget);
    }

    // Tabs
    document.querySelectorAll("[data-tab-btn]").forEach((btn) => {
      const active = btn.dataset.tabBtn === this.store.activeTab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll("[data-tab-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.tabPanel !== this.store.activeTab;
    });

    // Tab 1: SPOF Remediation List
    const spofList = document.getElementById("spof-list");
    if (spofList) {
      spofList.replaceChildren();
      if (analysis.spofRecommendations.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-card";
        empty.textContent = "Zero critical Single Points of Failure remain — every critical service tier is Active-Active redundant.";
        spofList.append(empty);
      } else {
        for (const rec of analysis.spofRecommendations) {
          const card = document.createElement("article");
          card.className = "spof-card";

          const head = document.createElement("div");
          head.className = "spof-card-head";
          const title = document.createElement("strong");
          title.textContent = rec.nodeName;
          const gain = document.createElement("span");
          gain.className = "gain-pill mono";
          gain.textContent = `+${rec.deltaAvailabilityPct.toFixed(3)}% (+${rec.savedDowntimeMinPerWindow}m/mo)`;
          head.append(title, gain);

          const meta = document.createElement("p");
          meta.className = "spof-card-meta";
          meta.textContent = `${rec.role} · Current ${rec.currentAvailabilityPct.toFixed(3)}% → HA ×2 ${rec.upgradedAvailabilityPct.toFixed(4)}% · ${rec.upstreamDependents} upstream callers`;

          const actions = document.createElement("div");
          actions.className = "spof-card-actions";
          const btnUp = document.createElement("button");
          btnUp.type = "button";
          btnUp.className = "btn-sm btn-primary-sm";
          btnUp.textContent = "Apply Active-Active ×2";
          btnUp.addEventListener("click", () => {
            this.store.toggleNodeRedundancy({ nodeId: rec.nodeId, replicas: 2 });
          });

          const btnFault = document.createElement("button");
          btnFault.type = "button";
          btnFault.className = "btn-sm btn-warn-sm";
          btnFault.textContent = rec.fault === "degraded" ? "Restore Healthy" : "Inject 98.5% Fault";
          btnFault.addEventListener("click", () => {
            this.store.simulateNodeFault({
              nodeId: rec.nodeId,
              fault: rec.fault === "degraded" ? "healthy" : "degraded",
              degradedAvailabilityPct: 98.5,
            });
          });
          actions.append(btnUp, btnFault);
          card.append(head, meta, actions);
          spofList.append(card);
        }
      }
    }

    // Tab 2: Google SRE MWMBR Alerting Table + YAML
    const alertBody = document.getElementById("mwmbr-tbody");
    if (alertBody) {
      alertBody.replaceChildren();
      for (const a of budget.alerts) {
        const tr = document.createElement("tr");
        if (a.firing) tr.className = "is-firing";
        const cells = [
          a.label,
          `${a.longWindow} / ${a.shortWindow}`,
          `${a.burnRate}×`,
          `${a.triggerErrorRatePct}%`,
          a.firing ? "FIRING" : "NOMINAL",
        ];
        cells.forEach((txt, idx) => {
          const td = document.createElement("td");
          if (idx > 0) td.className = "mono";
          if (idx === 4) {
            const pill = document.createElement("span");
            pill.className = `status-pill ${a.firing ? "is-firing" : "is-nominal"}`;
            pill.textContent = txt;
            td.append(pill);
          } else {
            td.textContent = txt;
          }
          tr.append(td);
        });
        alertBody.append(tr);
      }
    }
    this.setText("mwmbr-yaml", budget.prometheusYaml);
    const copyYamlBtn = document.getElementById("btn-copy-yaml");
    if (copyYamlBtn) {
      copyYamlBtn.textContent = this.copiedYaml ? "Copied YAML ✓" : "Copy Prometheus Rules";
    }

    // Tab 3: Postmortem Draft, Private Vault Redaction Status & Sealed SHA-256 Receipts
    const setInputVal = (id, val) => {
      const node = document.getElementById(id);
      if (node && document.activeElement !== node && node.value !== val) {
        node.value = val;
      }
    };
    setInputVal("pm-title", this.store.postmortemDraft.title);
    setInputVal("pm-severity", this.store.postmortemDraft.severity);
    setInputVal("pm-root-cause", this.store.postmortemDraft.rootCause);
    setInputVal("pm-mitigation", this.store.postmortemDraft.mitigation);
    setInputVal("pm-followup", this.store.postmortemDraft.followUpActions);

    const redEl = document.getElementById("redaction-banner");
    if (redEl) {
      const rep = this.store.lastRedactionReport;
      if (rep.clean) {
        redEl.className = "redaction-banner is-clean mono";
        redEl.textContent = "Egress Guard: 0 private vault strings, emails, RFC1918 IPs, or keys detected in draft.";
      } else {
        redEl.className = "redaction-banner is-flagged mono";
        redEl.textContent = `Egress Guard active: ${rep.findingCount} sensitive token(s) (${rep.findings.map((f) => f.label).join(", ")}) will be auto-redacted before sealing.`;
      }
    }

    const receiptList = document.getElementById("receipt-list");
    if (receiptList) {
      receiptList.replaceChildren();
      if (this.store.receipts.length === 0) {
        const empty = document.createElement("p");
        empty.className = "muted-note";
        empty.textContent = "No sealed SHA-256 receipts in this tab yet. Seal a blameless postmortem above or ask the 3-agent assistant.";
        receiptList.append(empty);
      } else {
        for (const r of this.store.receipts) {
          const item = document.createElement("div");
          item.className = "receipt-item";
          const top = document.createElement("div");
          top.className = "receipt-top";
          const idBadge = document.createElement("strong");
          idBadge.className = "mono";
          idBadge.textContent = `${r.receiptId} · ${r.payload.severity}`;
          const sloSpan = document.createElement("span");
          sloSpan.className = "mono";
          sloSpan.textContent = `${r.payload.compositeAvailabilityPct}% (${r.payload.burnRate}×)`;
          top.append(idBadge, sloSpan);

          const titleP = document.createElement("p");
          titleP.className = "receipt-title";
          titleP.textContent = r.payload.title;

          const hashP = document.createElement("code");
          hashP.className = "receipt-hash mono";
          hashP.textContent = `SHA-256: ${r.sha256}`;

          item.append(top, titleP, hashP);
          receiptList.append(item);
        }
      }
    }

    const verEl = document.getElementById("verify-output");
    if (verEl) {
      if (!this.verifyResult) {
        verEl.hidden = true;
      } else {
        verEl.hidden = false;
        verEl.className = `verify-output mono ${this.verifyResult.valid ? "is-valid" : "is-tampered"}`;
        verEl.textContent = this.verifyResult.valid
          ? `VERIFIED (${this.verifyResult.receiptId}): ${this.verifyResult.reason}`
          : `ALERT: ${this.verifyResult.reason}`;
      }
    }
  }

  setText(id, text) {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
  }
}

export const App = {
  page: new BlastGridPage(),
};

if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.page.mount());
  } else {
    App.page.mount();
  }
}
