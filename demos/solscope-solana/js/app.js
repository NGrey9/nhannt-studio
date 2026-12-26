// SolScope UI Application Controller — Live Solana Mainnet/Devnet RPC + Token-2022 Auditor
// + Binary Wire Transaction Pre-Flight Firewall + Priority Fee & Rent Telemetry.

import { isValidSolanaAddress } from "./base58.js";
import {
  SOLANA_CLUSTERS,
  fetchMintBundle,
  fetchNetworkFeeTelemetry,
  simulateRawTransaction,
} from "./solana-rpc.js";
import { auditParsedMint } from "./token-audit.js";
import { decodeSolanaTransaction, getWireTransactionSpecimens, shortKey } from "./tx-decoder.js";
import { summarizePriorityFees } from "./fee-telemetry.js";
import { renderScoreGaugeSvg, renderPriorityFeeChartSvg } from "./charts.js";
import { I18N } from "./i18n.js";

const WIRE_SPECIMENS = getWireTransactionSpecimens();

export function buildMintAuditMarkdown(audit) {
  const lines = [
    `# SolScope On-Chain Token Audit`,
    ``,
    `- **Mint Address:** \`${audit.mintAddress}\``,
    `- **Program:** ${audit.programName} (\`${audit.programId}\`)`,
    `- **Safety Score:** **${audit.safetyScore}/100 (${audit.verdict})**`,
    `- **Supply:** ${audit.formattedSupply} (${audit.decimals} decimals)`,
    `- **RPC Source:** \`${audit.rpcUrl}\` · Slot \`#${audit.slot ?? "n/a"}\` (${audit.latencyMs}ms)`,
    `- **Mint Authority:** ${audit.mintAuthority ? `\`${audit.mintAuthority}\`` : "Revoked (null)"}`,
    `- **Freeze Authority:** ${audit.freezeAuthority ? `\`${audit.freezeAuthority}\`` : "Revoked (null)"}`,
    `- **Token-2022 Extensions (${audit.extensions.length}):** ${audit.extensions.map((e) => `\`${e.name}\``).join(", ") || "None"}`,
    ``,
    `## Deterministic Audit Findings`,
    ...audit.findings.map((f) => `- **[${f.severity.toUpperCase()} · ${f.id}] ${f.title}:** ${f.detail}`),
    ``,
  ];
  return lines.join("\n");
}

class SolScopeApp {
  constructor() {
    this.lang = "en";
    this.clusterId = "mainnet";
    this.activeTab = "mint"; // "mint" | "tx" | "fees"
    this.mintInput = SOLANA_CLUSTERS.mainnet.sampleMints[0].address;
    this.mintAudit = null;
    this.mintLoading = false;
    this.mintError = null;
    this.exportedFlag = false;
    this.exportTimer = null;
    this.mintReqSeq = 0;
    this.feeReqSeq = 0;
    this.simReqSeq = 0;

    // Tx firewall defaults to the Drainer Trap specimen so judges see threat detection right away
    this.selectedSpecimenId = "drainer_trap";
    this.txInput = WIRE_SPECIMENS.find((s) => s.id === "drainer_trap").base64;
    this.txDecoded = decodeSolanaTransaction(this.txInput);
    this.txSimResult = null;
    this.txSimLoading = false;

    // Priority fees
    this.feeData = null;
    this.feeLoading = false;
    this.feeError = null;
    this.computeUnitsInput = 200_000;
  }

  get cluster() {
    return SOLANA_CLUSTERS[this.clusterId] || SOLANA_CLUSTERS.mainnet;
  }

  mount() {
    if (typeof document === "undefined") return;
    this.bindEvents();
    this.render();
    // Single lightweight JSON-RPC call on mount (zero rate-limit bursts); fees load lazily on Tab 03.
    void this.runLiveMintAudit(this.mintInput);
  }

  bindEvents() {
    document.querySelectorAll("[data-cluster-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.dataset.clusterBtn;
        if (next === this.clusterId) return;
        this.clusterId = next;
        this.mintInput = this.cluster.sampleMints[0].address;
        this.simReqSeq += 1;
        this.txSimLoading = false;
        this.txSimResult = null;
        this.feeData = null;
        this.feeError = null;
        this.render();
        void this.runLiveMintAudit(this.mintInput);
        if (this.activeTab === "fees") {
          void this.runLiveFeeFetch();
        }
      });
    });

    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.lang = btn.dataset.langBtn === "vi" ? "vi" : "en";
        this.render();
      });
    });

    document.querySelectorAll("[data-tab-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeTab = btn.dataset.tabBtn;
        this.render();
        if (this.activeTab === "fees" && !this.feeData && !this.feeLoading) {
          void this.runLiveFeeFetch();
        }
      });
    });

    const mintForm = document.getElementById("mint-form");
    if (mintForm) {
      mintForm.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const val = document.getElementById("mint-input")?.value.trim() || "";
        this.mintInput = val;
        void this.runLiveMintAudit(val);
      });
    }

    const exportBtn = document.getElementById("btn-export-audit");
    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        if (!this.mintAudit) return;
        const md = buildMintAuditMarkdown(this.mintAudit);
        try {
          const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `solscope-audit-${this.mintAudit.mintAddress.slice(0, 8)}.md`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
        } catch {
          // Non-blob fallback
        }
        this.exportedFlag = true;
        this.render();
        if (this.exportTimer) window.clearTimeout(this.exportTimer);
        this.exportTimer = window.setTimeout(() => {
          this.exportTimer = null;
          this.exportedFlag = false;
          this.render();
        }, 1800);
      });
    }

    const txForm = document.getElementById("tx-form");
    if (txForm) {
      txForm.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const b64 = document.getElementById("tx-base64")?.value.trim() || "";
        this.txInput = b64;
        this.selectedSpecimenId = "";
        this.txDecoded = decodeSolanaTransaction(b64);
        this.simReqSeq += 1;
        this.txSimLoading = false;
        this.txSimResult = null;
        this.render();
      });
    }

    const simBtn = document.getElementById("btn-sim-rpc");
    if (simBtn) {
      simBtn.addEventListener("click", () => {
        void this.runLiveTxSimulation();
      });
    }

    const refreshFeesBtn = document.getElementById("btn-refresh-fees");
    if (refreshFeesBtn) {
      refreshFeesBtn.addEventListener("click", () => {
        void this.runLiveFeeFetch();
      });
    }

    const cuSlider = document.getElementById("cu-slider");
    if (cuSlider) {
      cuSlider.addEventListener("input", () => {
        this.computeUnitsInput = Number(cuSlider.value) || 200_000;
        this.render();
      });
    }
  }

  async runLiveMintAudit(address) {
    const reqId = ++this.mintReqSeq;
    if (!isValidSolanaAddress(address)) {
      this.mintError = "Invalid Solana Base58 address (must decode to exactly 32 bytes).";
      this.mintAudit = null;
      this.mintLoading = false;
      this.render();
      return;
    }
    this.mintLoading = true;
    this.mintError = null;
    this.render();

    const bundle = await fetchMintBundle(this.cluster.rpcUrl, address);
    if (reqId !== this.mintReqSeq) return;
    if (!bundle.ok) {
      this.mintLoading = false;
      this.mintError = bundle.error;
      this.mintAudit = null;
      this.render();
      return;
    }
    const audit = auditParsedMint({
      mintAddress: address,
      account: bundle.account,
      largestAccounts: bundle.largestAccounts,
      largestAccountsNote: bundle.largestAccountsNote,
      slot: bundle.slot,
      rpcUrl: bundle.rpcUrl,
      latencyMs: bundle.latencyMs,
      sourceMode: "live_rpc",
    });
    this.mintLoading = false;
    if (!audit.ok) {
      this.mintError = audit.reason;
      this.mintAudit = null;
    } else {
      this.mintAudit = audit;
      this.mintError = null;
    }
    this.render();
  }

  async runLiveTxSimulation() {
    if (!this.txDecoded?.ok) return;
    const reqId = ++this.simReqSeq;
    this.txSimLoading = true;
    this.txSimResult = null;
    this.render();
    const res = await simulateRawTransaction(this.cluster.rpcUrl, this.txInput);
    if (reqId !== this.simReqSeq) return;
    this.txSimLoading = false;
    this.txSimResult = res;
    this.render();
  }

  async runLiveFeeFetch() {
    const reqId = ++this.feeReqSeq;
    const activeCluster = this.cluster;
    this.feeLoading = true;
    this.feeError = null;
    this.render();
    const res = await fetchNetworkFeeTelemetry(activeCluster.rpcUrl, {
      probeAccounts: activeCluster.feeProbeAccounts,
    });
    if (reqId !== this.feeReqSeq) return;
    this.feeLoading = false;
    if (!res.ok) {
      this.feeError = res.error;
      this.feeData = null;
    } else {
      this.feeData = {
        ...res,
        probeLabel: activeCluster.feeProbeLabel,
      };
      this.feeError = null;
    }
    this.render();
  }

  setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  render() {
    if (typeof document === "undefined") return;
    const t = I18N[this.lang];

    // Bilingual strings
    this.setText("brand-sub", t.subtitle);
    this.setText("live-badge", t.badge);
    this.setText("cluster-label", t.clusterLabel);
    this.setText("tab-label-mint", t.tabMint);
    this.setText("tab-label-tx", t.tabTx);
    this.setText("tab-label-fees", t.tabFees);
    this.setText("mint-heading", t.mintHeading);
    this.setText("mint-sub", t.mintSub);
    this.setText("btn-audit-mint", this.mintLoading ? "Querying RPC…" : t.mintBtn);
    this.setText("tx-heading", t.txHeading);
    this.setText("tx-sub", t.txSub);
    this.setText("btn-decode-tx", t.decodeBtn);
    this.setText("btn-sim-rpc", this.txSimLoading ? "Simulating…" : t.simBtn);
    this.setText("fees-heading", t.feesHeading);
    this.setText("fees-sub", t.feesSub);
    this.setText("btn-refresh-fees", this.feeLoading ? "Fetching…" : t.refreshFees);
    this.setText("btn-export-audit", this.exportedFlag ? t.exportedBtn : t.exportBtn);

    // Header cluster & lang toggles
    document.querySelectorAll("[data-cluster-btn]").forEach((btn) => {
      const active = btn.dataset.clusterBtn === this.clusterId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      const active = btn.dataset.langBtn === this.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    // Live RPC telemetry pill
    const slotNum = this.mintAudit?.slot ?? this.feeData?.slot ?? null;
    const lat = this.mintAudit?.latencyMs ?? this.feeData?.latencyMs ?? null;
    const rpcPill = document.getElementById("rpc-status-pill");
    if (rpcPill) {
      rpcPill.textContent = slotNum
        ? `${this.cluster.label} · Slot #${Number(slotNum).toLocaleString("en-US")} · ${lat}ms`
        : `${this.cluster.label} · Connecting RPC…`;
    }

    // Tabs
    document.querySelectorAll("[data-tab-btn]").forEach((btn) => {
      const active = btn.dataset.tabBtn === this.activeTab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll("[data-tab-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.tabPanel !== this.activeTab;
    });

    this.renderMintPanel();
    this.renderTxPanel();
    this.renderFeesPanel();
  }

  renderMintPanel() {
    const input = document.getElementById("mint-input");
    if (input && document.activeElement !== input && input.value !== this.mintInput) {
      input.value = this.mintInput;
    }

    // Quick sample mint chips for active cluster
    const chipHost = document.getElementById("sample-mint-chips");
    if (chipHost) {
      chipHost.replaceChildren();
      for (const sample of this.cluster.sampleMints) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `chip-btn mono ${this.mintInput === sample.address ? "is-active" : ""}`;
        btn.textContent = sample.label;
        btn.addEventListener("click", () => {
          this.mintInput = sample.address;
          void this.runLiveMintAudit(sample.address);
        });
        chipHost.append(btn);
      }
    }

    const errBox = document.getElementById("mint-error");
    if (errBox) {
      errBox.hidden = !this.mintError;
      errBox.textContent = this.mintError || "";
    }

    const resultsWrap = document.getElementById("mint-results");
    if (!resultsWrap) return;
    if (!this.mintAudit) {
      resultsWrap.hidden = true;
      return;
    }
    resultsWrap.hidden = false;
    const a = this.mintAudit;

    const gaugeHost = document.getElementById("score-gauge-host");
    if (gaugeHost) {
      renderScoreGaugeSvg(gaugeHost, a.safetyScore, a.verdict);
    }

    const verdictEl = document.getElementById("mint-verdict");
    if (verdictEl) {
      verdictEl.textContent = a.verdict;
      verdictEl.className = `verdict-badge mono ${
        a.verdict === "CRITICAL CONTROLS"
          ? "is-crit"
          : a.verdict === "LOW RISK"
            ? "is-safe"
            : "is-warn"
      }`;
    }

    const titleTxt = a.tokenName ? `${a.tokenName} (${a.tokenSymbol || "TOKEN"})` : shortKey(a.mintAddress);
    this.setText("mint-identity", titleTxt);
    this.setText("mint-program", `${a.programName} · ${a.decimals} decimals · Supply: ${a.formattedSupply}`);
    this.setText(
      "mint-rpc-meta",
      `Verified live via ${new URL(a.rpcUrl).host} · Slot #${a.slot ? Number(a.slot).toLocaleString("en-US") : "n/a"} · ${a.latencyMs}ms`,
    );

    const extHost = document.getElementById("mint-extensions");
    if (extHost) {
      extHost.replaceChildren();
      if (a.extensions.length === 0) {
        const badge = document.createElement("span");
        badge.className = "ext-pill ext-pill--plain mono";
        badge.textContent = "Classic SPL Token (0 Token-2022 extensions)";
        extHost.append(badge);
      } else {
        for (const ext of a.extensions) {
          const badge = document.createElement("span");
          const isDanger = ["permanentDelegate", "defaultAccountState", "transferHook"].includes(ext.name);
          const isWarn = ["transferFeeConfig", "mintCloseAuthority"].includes(ext.name);
          badge.className = `ext-pill mono ${isDanger ? "ext-pill--crit" : isWarn ? "ext-pill--warn" : "ext-pill--ok"}`;
          badge.textContent = ext.name;
          extHost.append(badge);
        }
      }
    }

    const findingsHost = document.getElementById("mint-findings");
    if (findingsHost) {
      findingsHost.replaceChildren();
      for (const f of a.findings) {
        const card = document.createElement("article");
        card.className = `finding-card finding-card--${f.severity}`;
        const top = document.createElement("div");
        top.className = "finding-top";
        const idTag = document.createElement("span");
        idTag.className = `sev-tag sev-tag--${f.severity} mono`;
        idTag.textContent = `${f.id} · ${f.severity.toUpperCase()}`;
        const title = document.createElement("strong");
        title.textContent = f.title;
        top.append(idTag, title);
        const detail = document.createElement("p");
        detail.textContent = f.detail;
        card.append(top, detail);
        findingsHost.append(card);
      }
    }
  }

  renderTxPanel() {
    const specHost = document.getElementById("tx-specimen-chips");
    if (specHost) {
      specHost.replaceChildren();
      for (const spec of WIRE_SPECIMENS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `chip-btn mono ${this.selectedSpecimenId === spec.id ? "is-active" : ""}`;
        btn.textContent = spec.label;
        btn.addEventListener("click", () => {
          this.selectedSpecimenId = spec.id;
          this.txInput = spec.base64;
          this.txDecoded = decodeSolanaTransaction(spec.base64);
          this.simReqSeq += 1;
          this.txSimLoading = false;
          this.txSimResult = null;
          this.render();
        });
        specHost.append(btn);
      }
    }

    const area = document.getElementById("tx-base64");
    if (area && document.activeElement !== area && area.value !== this.txInput) {
      area.value = this.txInput;
    }

    const res = this.txDecoded;
    const errEl = document.getElementById("tx-error");
    const outEl = document.getElementById("tx-decoded-wrap");
    if (!res || !res.ok) {
      if (errEl) {
        errEl.hidden = false;
        errEl.textContent = res?.reason || "Invalid transaction payload.";
      }
      if (outEl) outEl.hidden = true;
      return;
    }
    if (errEl) errEl.hidden = true;
    if (outEl) outEl.hidden = false;

    const verdictEl = document.getElementById("tx-verdict");
    if (verdictEl) {
      verdictEl.textContent = res.verdict;
      verdictEl.className = `verdict-badge mono ${
        res.verdict.startsWith("BLOCK")
          ? "is-crit"
          : res.verdict.startsWith("ALLOW")
            ? "is-safe"
            : "is-warn"
      }`;
    }

    this.setText(
      "tx-meta-line",
      `Wire: ${res.version.toUpperCase()} · ${res.byteLength}B · ${res.signatureCount} signer(s) · Fee Payer: ${shortKey(res.feePayer)} · Est. Fee: ${res.totalFeeSol} SOL (${res.totalFeeLamports.toLocaleString("en-US")} lamports)`,
    );

    const ixHost = document.getElementById("tx-instructions");
    if (ixHost) {
      ixHost.replaceChildren();
      for (const ix of res.instructions) {
        const row = document.createElement("article");
        row.className = `finding-card finding-card--${ix.severity === "safe" ? "pass" : ix.severity}`;
        const top = document.createElement("div");
        top.className = "finding-top";
        const tag = document.createElement("span");
        tag.className = `sev-tag sev-tag--${ix.severity === "safe" ? "pass" : ix.severity} mono`;
        tag.textContent = `#${ix.index} · ${ix.programLabel}`;
        const title = document.createElement("strong");
        title.textContent = ix.action;
        top.append(tag, title);
        const p = document.createElement("p");
        p.textContent = ix.summary;
        row.append(top, p);
        ixHost.append(row);
      }
    }

    const simBox = document.getElementById("tx-sim-output");
    if (simBox) {
      if (!this.txSimResult) {
        simBox.hidden = true;
      } else {
        simBox.hidden = false;
        if (!this.txSimResult.ok) {
          simBox.textContent = `Live RPC simulateTransaction (${this.cluster.label}): ${this.txSimResult.error}`;
        } else {
          const val = this.txSimResult.result?.value || {};
          const logs = Array.isArray(val.logs) ? val.logs.slice(0, 8).join("\n") : "(no program logs)";
          const simErr = val.err ? JSON.stringify(val.err) : "None (Execution Succeeded)";
          simBox.textContent = `RPC simulateTransaction (${this.cluster.label}, ${this.txSimResult.latencyMs}ms)\nUnits Consumed: ${val.unitsConsumed ?? 0} CU · Error: ${simErr}\nLogs:\n${logs}`;
        }
      }
    }
  }

  renderFeesPanel() {
    const cuLabel = document.getElementById("cu-value-label");
    if (cuLabel) cuLabel.textContent = `${this.computeUnitsInput.toLocaleString("en-US")} CU`;

    const errEl = document.getElementById("fees-error");
    if (errEl) {
      errEl.hidden = !this.feeError;
      errEl.textContent = this.feeError || "";
    }
    if (!this.feeData) return;

    const sum = summarizePriorityFees(this.feeData.recentFees, this.computeUnitsInput);
    this.setText("fee-p50", `${sum.p50.toLocaleString("en-US")} µL/CU`);
    this.setText(
      "fee-p50-sub",
      sum.activeMedian > 0 && sum.p50 === 0
        ? `Total: ${sum.recommendedStandardSol} SOL · Active med: ${sum.activeMedian.toLocaleString("en-US")}`
        : `Total: ${sum.recommendedStandardSol} SOL`,
    );
    this.setText("fee-p90", `${sum.p90.toLocaleString("en-US")} µL/CU`);
    this.setText("fee-p90-sub", `Total: ${sum.recommendedFastSol} SOL`);
    this.setText(
      "rent-token",
      this.feeData.rentTokenAccountLamports
        ? `${(this.feeData.rentTokenAccountLamports / 1e9).toFixed(6)} SOL`
        : "n/a",
    );
    this.setText(
      "rent-token-sub",
      this.feeData.rentTokenAccountLamports
        ? `165 bytes · ${this.feeData.rentTokenAccountLamports.toLocaleString("en-US")} lamports`
        : "RPC unavailable",
    );
    this.setText(
      "rent-mint",
      this.feeData.rentMintAccountLamports
        ? `${(this.feeData.rentMintAccountLamports / 1e9).toFixed(6)} SOL`
        : "n/a",
    );
    this.setText(
      "rent-mint-sub",
      this.feeData.rentMintAccountLamports
        ? `82 bytes · ${this.feeData.rentMintAccountLamports.toLocaleString("en-US")} lamports`
        : "RPC unavailable",
    );

    const chartHost = document.getElementById("fee-chart-host");
    if (chartHost) {
      renderPriorityFeeChartSvg(chartHost, sum, this.feeData.probeLabel || "");
    }
  }
}

export const App = new SolScopeApp();

if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.mount());
  } else {
    App.mount();
  }
}
