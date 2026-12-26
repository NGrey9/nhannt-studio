// FinLedger Guard — Swiss Institutional Treasury Workbench UI Controller.

import { LEDGER_BATCHES } from "./batches.js";
import { CORRIDOR_REGIONS, FX_SPOT_USD, computeFxTaxImpact } from "./treasury-engine.js";
import { LedgerStore } from "./store.js";
import { esc, fmtUsd, renderComplianceArcSvg, renderFxWaterfallSvg } from "./visualizers.js";

const $ = (id) => document.getElementById(id);

export class App {
  static page = {
    store: new LedgerStore(),
    activeTab: "ledger",
    lastVerifyResult: null,
  };

  static mount() {
    if (typeof document === "undefined") return;
    const store = App.page.store;

    // Populate batch selector & calculator selects
    const batchSel = $("batch-select");
    if (batchSel) {
      batchSel.innerHTML = LEDGER_BATCHES.map(
        (b) => `<option value="${esc(b.id)}">${esc(b.name)} (${esc(b.period)})</option>`,
      ).join("");
      batchSel.addEventListener("change", (e) => store.selectBatch(e.target.value));
    }

    const currSel = $("calc-currency");
    if (currSel) {
      currSel.innerHTML = Object.keys(FX_SPOT_USD).map(
        (c) => `<option value="${esc(c)}"${c === "EUR" ? " selected" : ""}>${esc(c)}</option>`,
      ).join("");
    }
    for (const [id, defVal] of [["calc-payer", "EU-DE"], ["calc-payee", "SG"]]) {
      const el = $(id);
      if (el) {
        el.innerHTML = CORRIDOR_REGIONS.map(
          (r) => `<option value="${esc(r)}"${r === defVal ? " selected" : ""}>${esc(r)}</option>`,
        ).join("");
      }
    }

    // Tabs
    document.querySelectorAll("[data-wb-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        App.page.activeTab = btn.dataset.wbTab;
        document.querySelectorAll("[data-wb-tab]").forEach((b) => {
          const on = b.dataset.wbTab === App.page.activeTab;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        document.querySelectorAll("[data-wb-panel]").forEach((p) => {
          p.classList.toggle("is-active", p.dataset.wbPanel === App.page.activeTab);
        });
      });
    });

    // Invoice table interactive actions
    const tbody = $("ledger-tbody");
    if (tbody) {
      tbody.addEventListener("click", (e) => {
        const hedgeBtn = e.target.closest("[data-toggle-hedge]");
        if (hedgeBtn) {
          const invId = hedgeBtn.dataset.toggleHedge;
          const nextRail = hedgeBtn.dataset.nextRail;
          store.applyFxHedge({ invoiceId: invId, rail: nextRail });
          return;
        }
        const screenBtn = e.target.closest("[data-toggle-hold]");
        if (screenBtn) {
          const invId = screenBtn.dataset.toggleHold;
          const nextStatus = screenBtn.dataset.nextStatus;
          store.screenCounterparty({ invoiceId: invId, overrideStatus: nextStatus });
        }
      });
    }

    // Hedge-all shortcut button
    $("hedge-all-btn")?.addEventListener("click", () => {
      for (const inv of store.batch.invoices) {
        if (inv.rail !== "local_hedge_lock") {
          store.applyFxHedge({ invoiceId: inv.id, rail: "local_hedge_lock" });
        }
      }
    });

    // Tax / FX Calculator inputs
    for (const id of ["calc-amount", "calc-currency", "calc-payer", "calc-payee", "calc-rail"]) {
      $(id)?.addEventListener("input", App.renderCalculator);
      $(id)?.addEventListener("change", App.renderCalculator);
    }

    // Private Tax & Bank Vault inputs (strictly memory-only!)
    for (const [id, key] of [
      ["vault-iban", "iban"],
      ["vault-taxid", "taxId"],
      ["vault-email", "cfoEmail"],
    ]) {
      $(id)?.addEventListener("input", (e) => store.setPrivateVaultField(key, e.target.value));
    }

    // Stage memo, Seal SHA-256, Verify Latest, Simulate 1-Byte Tamper
    $("stage-memo-btn")?.addEventListener("click", () => {
      store.stageComplianceMemo({
        title: $("memo-title").value,
        memo: $("memo-body").value,
      });
    });

    $("seal-receipt-btn")?.addEventListener("click", async () => {
      await store.sealAuditRecord({
        title: $("memo-title").value,
        memo: $("memo-body").value,
      });
      App.page.lastVerifyResult = null;
      App.render();
    });

    $("verify-latest-btn")?.addEventListener("click", async () => {
      App.page.lastVerifyResult = await store.verifyReceiptByIdOrJson({});
      App.renderVerifyBanner();
    });

    $("tamper-test-btn")?.addEventListener("click", async () => {
      const latest = store.receipts[0];
      if (!latest) {
        App.page.lastVerifyResult = { ok: false, valid: false, reason: "Seal an audit receipt first, then run 1-byte tamper check." };
        App.renderVerifyBanner();
        return;
      }
      const mutated = {
        ...latest,
        payload: { ...latest.payload, totalFxLeakageUsd: latest.payload.totalFxLeakageUsd + 0.01 },
      };
      App.page.lastVerifyResult = await store.verifyReceiptByIdOrJson({ receiptJson: JSON.stringify(mutated) });
      App.renderVerifyBanner();
    });

    store.subscribe(() => App.render());
    App.render();
    App.renderCalculator();
  }

  static renderCalculator() {
    const outEl = $("calc-output");
    if (!outEl) return;
    const rawAmountStr = $("calc-amount")?.value;
    const parsedAmount = rawAmountStr !== undefined && String(rawAmountStr).trim() !== "" ? Number(rawAmountStr) : NaN;
    const res = computeFxTaxImpact({
      amountUsd: Number.isFinite(parsedAmount) ? parsedAmount : 48000,
      currency: $("calc-currency")?.value || "EUR",
      payerRegion: $("calc-payer")?.value || "EU-DE",
      payeeRegion: $("calc-payee")?.value || "SG",
      rail: $("calc-rail")?.value || "swift_wire",
    });

    outEl.innerHTML = `
      <div class="calc-kpi-grid">
        <div class="calc-stat">
          <span class="calc-k">Corridor &amp; WHT</span>
          <strong class="mono">${esc(res.corridor)} · ${res.whtPct}%</strong>
        </div>
        <div class="calc-stat">
          <span class="calc-k">Applied FX Spread</span>
          <strong class="mono">${res.appliedSpreadBps} bps (${esc(fmtUsd(res.fxSpreadUsd))})</strong>
        </div>
        <div class="calc-stat">
          <span class="calc-k">Hedge Lock Savings</span>
          <strong class="mono text-emerald">${esc(fmtUsd(res.potentialSavingsUsd))}</strong>
        </div>
        <div class="calc-stat">
          <span class="calc-k">Net Settlement USD</span>
          <strong class="mono">${esc(fmtUsd(res.netSettlementUsd))}</strong>
        </div>
      </div>
      <div class="calc-note">
        <strong>Tax Treaty &amp; VAT Ruling:</strong> ${esc(res.vatNote)} · Withholding Tax: <code class="mono">${esc(fmtUsd(res.whtUsd))}</code> · Foreign Equivalent: <code class="mono">${res.foreignEquivalent.toLocaleString()} ${esc(res.currency)}</code> (spot ${res.spotRateUsd}).
      </div>
    `;
  }

  static renderVerifyBanner() {
    const el = $("verify-banner");
    if (!el) return;
    const res = App.page.lastVerifyResult;
    if (!res) {
      el.classList.add("is-hidden");
      return;
    }
    el.classList.remove("is-hidden", "is-valid", "is-tampered");
    el.classList.add(res.valid ? "is-valid" : "is-tampered");
    el.textContent = res.reason;
  }

  static render() {
    const store = App.page.store;
    const recon = store.reconcileCurrent();

    // Batch context
    const bSel = $("batch-select");
    if (bSel && bSel.value !== store.batch.id) bSel.value = store.batch.id;
    if ($("batch-summary")) $("batch-summary").textContent = store.batch.summary;

    // 4 Executive KPI Cards
    if ($("kpi-invoiced")) $("kpi-invoiced").textContent = fmtUsd(recon.totalInvoicedUsd);
    if ($("kpi-invoiced-sub")) $("kpi-invoiced-sub").textContent = `${recon.invoiceCount} multi-currency invoices · ${recon.hedgedCount}/${recon.invoiceCount} hedged`;

    if ($("kpi-fx-leak")) $("kpi-fx-leak").textContent = fmtUsd(recon.totalFxLeakageUsd);
    if ($("kpi-fx-bps")) $("kpi-fx-bps").textContent = `${recon.avgSpreadBps} BPS AVG`;
    if ($("kpi-fx-sub")) $("kpi-fx-sub").textContent = `${fmtUsd(recon.recoverableSavingsUsd)} recoverable via Local Rail Hedge`;

    if ($("kpi-wht")) $("kpi-wht").textContent = fmtUsd(recon.totalWhtUsd);
    if ($("kpi-wht-sub")) $("kpi-wht-sub").textContent = `Net payout after FX & WHT: ${fmtUsd(recon.totalNetSettledUsd)}`;

    if ($("kpi-holds")) $("kpi-holds").textContent = String(recon.sanctionsHoldCount);
    const holdChip = $("kpi-hold-chip");
    if (holdChip) {
      holdChip.className = `badge ${recon.sanctionsHoldCount > 0 ? "badge-crimson" : "badge-emerald"}`;
      holdChip.textContent = recon.sanctionsHoldCount > 0 ? "HOLD ACTIVE" : "ALL CLEAR";
    }

    // Visualizers
    if ($("fx-waterfall")) $("fx-waterfall").innerHTML = renderFxWaterfallSvg(recon);
    if ($("compliance-arc")) $("compliance-arc").innerHTML = renderComplianceArcSvg(recon.complianceScore);

    // Ledger Table
    const tbody = $("ledger-tbody");
    if (tbody) {
      tbody.innerHTML = recon.lines.map((line) => {
        const isHedged = line.rail === "local_hedge_lock";
        const isHold = line.sanctionsStatus === "HOLD";
        return `
          <tr class="${isHold ? "row-hold" : ""}">
            <td>
              <strong class="mono">${esc(line.id)}</strong>
              <span class="sub-line">${esc(line.counterparty)}</span>
            </td>
            <td class="mono">
              <strong>${line.foreignAmount.toLocaleString()} ${esc(line.currency)}</strong>
              <span class="sub-line">${esc(fmtUsd(line.invoicedUsd))} · ${esc(line.corridor)}</span>
            </td>
            <td class="mono">
              <span class="badge ${isHedged ? "badge-emerald" : "badge-amber"}">${isHedged ? "HEDGE 18bps" : `SWIFT ${line.appliedBps}bps`}</span>
              <span class="sub-line">Spread: ${esc(fmtUsd(line.fxSpreadUsd))} · WHT ${line.whtPct}%</span>
            </td>
            <td>
              <span class="badge ${isHold ? "badge-crimson" : "badge-emerald"}">${esc(line.sanctionsStatus)}</span>
              <span class="sub-line">${esc(line.sanctionsReason.slice(0, 62))}${line.sanctionsReason.length > 62 ? "…" : ""}</span>
            </td>
            <td>
              <div class="row-actions">
                <button type="button" class="btn-mini" data-toggle-hedge="${esc(line.id)}" data-next-rail="${isHedged ? "swift_wire" : "local_hedge_lock"}">
                  ${isHedged ? "Revert SWIFT" : "Hedge Lock"}
                </button>
                <button type="button" class="btn-mini ${isHold ? "btn-mini-ok" : "btn-mini-warn"}" data-toggle-hold="${esc(line.id)}" data-next-status="${isHold ? "CLEAR" : "HOLD"}">
                  ${isHold ? "Clear Hold" : "Flag Hold"}
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }

    // Memo & Sealed Receipts
    if ($("memo-title") && document.activeElement !== $("memo-title")) $("memo-title").value = store.stagedMemo.title;
    if ($("memo-body") && document.activeElement !== $("memo-body")) $("memo-body").value = store.stagedMemo.memo;
    if ($("redaction-badge")) $("redaction-badge").textContent = `${store.stagedMemo.redactionCount} redaction(s)`;

    const receiptHost = $("receipt-list");
    if (receiptHost) {
      if (store.receipts.length === 0) {
        receiptHost.innerHTML = `<div class="empty-receipts">No SHA-256 treasury audit receipts sealed yet. Click <strong>Seal SHA-256 Audit Receipt</strong> or ask the 3-agent assistant below.</div>`;
      } else {
        receiptHost.innerHTML = store.receipts.map((r) => `
          <div class="receipt-card">
            <div class="receipt-top">
              <strong class="mono">${esc(r.receiptId)}</strong>
              <span class="badge badge-emerald">SHA-256 SEALED</span>
              <span class="mono sub-line">${esc(r.payload.sealedAt.replace("T", " ").slice(0, 19))}Z</span>
            </div>
            <div class="receipt-title">${esc(r.payload.title)}</div>
            <div class="receipt-meta mono">Invoiced ${esc(fmtUsd(r.payload.totalInvoicedUsd))} · FX Spread ${esc(fmtUsd(r.payload.totalFxLeakageUsd))} · Holds ${r.payload.sanctionsHoldCount}</div>
            <code class="receipt-hash mono">${esc(r.digest)}</code>
          </div>
        `).join("");
      }
    }
    App.renderVerifyBanner();
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.mount());
  } else {
    App.mount();
  }
}
