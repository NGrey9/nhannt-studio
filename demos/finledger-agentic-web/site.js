// Mounts the Open Agentic Web browser runtime in #agent-app and enforces human-readable
// confirmation dialogs before every irreversible FinLedger Guard treasury action.

import { App } from "./js/app.js";
import { ChatFollow } from "./chat-follow.js";

export class AssistantMount {
  static GREETING =
    "I'm FinLedger Guard's 3-agent treasury workbench (Treasury Director + FX Reconciler + Compliance Auditor). I can reconcile multi-currency invoices, eliminate SWIFT FX spread leakage via Local Rail Hedge Locks, compute bilateral WHT/VAT treaties, screen sanctions holds, and seal SHA-256 audit receipts after your confirmation.";

  static DIALOGS = {
    seal_audit_record: {
      title: "Seal SHA-256 Treasury Audit Receipt?",
      sentence:
        "This records an immutable Web Crypto SHA-256 snapshot of the reconciled multi-currency batch and redacted compliance memo in this browser session. Private Tax & Bank Vault credentials remain strictly excluded.",
      confirm: "Seal SHA-256 audit receipt",
      decline: "Don't seal",
    },
    reset_ledger_workspace: {
      title: "Reset treasury batch and clear sealed audit receipts?",
      sentence:
        "This restores the selected invoice batch to its baseline SWIFT rails and permanently clears all sealed SHA-256 audit receipts and Private Tax & Bank Vault entries in this tab.",
      confirm: "Reset ledger workspace",
      decline: "Keep current ledger",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      AssistantMount.defaultConsent = booted.engine.onConsent;
      booted.engine.onConsent = AssistantMount.consent;
      ChatFollow.start(document.querySelector("#agent-app"));
      const needsKey = AssistantMount.needsKey(booted.engine);
      if (status) {
        status.textContent = needsKey
          ? "3-agent Neuro SAN runtime ready (BYOK). Add your AI provider key below, or use the zero-key FinLedger Workbench above."
          : "3-agent Neuro SAN runtime connected to FinLedger Guard actions.";
      }
      if (!needsKey) AssistantMount.greet();
      return booted.engine;
    } catch (error) {
      if (status) {
        status.textContent =
          "The AI runtime could not initialize. The zero-key Treasury Reconciliation Workbench above remains fully operational.";
      }
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static needsKey(engine) {
    return (
      !engine.mockLLM &&
      !engine.publisherFundedLLM &&
      (!engine.byokKey || engine.byokKey === "demo")
    );
  }

  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) first.textContent = AssistantMount.GREETING;
  }

  static async review(items) {
    let confirmed = false;
    const pageOrigin = new URL(document.URL).origin;
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
          throw new Error(
            `Nothing ran. "${AssistantMount.DIALOGS[item.action].confirm}" requires its own dedicated confirmation.`,
          );
        }
      }
    }
    const own = items.length === 1 && items[0].origin === pageOrigin;
    if (own && Object.hasOwn(AssistantMount.DIALOGS, items[0].action)) {
      const content = AssistantMount.dialogContent(items[0]);
      if (content.refusal) throw new Error(content.refusal);
      confirmed = await new Promise(AssistantMount.openDialog.bind(null, content));
    } else {
      confirmed = await AssistantMount.defaultReview(items);
    }
    AssistantMount.keepFocusInChat();
    return confirmed;
  }

  static async consent(info) {
    const answer = AssistantMount.defaultConsent(info);
    AssistantMount.focusConsentCard();
    const decision = await answer;
    AssistantMount.keepFocusInChat();
    return decision;
  }

  static focusConsentCard() {
    const cards = document.querySelectorAll("#ns-msgs .ns-consent");
    const card = cards[cards.length - 1];
    const title = card ? card.querySelector(".ns-consent-title") : null;
    if (!title) return;
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", title.textContent);
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest("#agent-app")) return;
    title.tabIndex = -1;
    title.focus();
  }

  static dialogContent(item) {
    let details = {};
    try {
      details = AssistantMount.reviewDetails(item.action, item.arguments) || {};
    } catch (error) {
      console.error("Could not prepare confirmation details", error);
    }
    return {
      ...AssistantMount.DIALOGS[item.action],
      details,
      refusal: details.refusal,
      exact: `${item.action} on ${item.origin} (${item.effect})\n${JSON.stringify(item.arguments, null, 2)}`,
    };
  }

  static reviewDetails(action, args) {
    if (action === "seal_audit_record") {
      const check = App.page.store.checkSealAudit(args || {});
      if (!check.ok) return { refusal: check.reason };
      return {
        Batch: check.batchName,
        Title: check.title,
        "Invoiced USD": `$${check.totalInvoicedUsd.toLocaleString()}`,
        "FX Spread Leakage": `$${check.totalFxLeakageUsd.toLocaleString()}`,
        "Sanctions Holds": String(check.sanctionsHoldCount),
        "Private Bank Vault": "Excluded (browser-local only)",
        "Auto-Redactions": `${check.redactionCount} token(s) scrubbed`,
      };
    }
    if (action === "reset_ledger_workspace") {
      const check = App.page.store.checkResetWorkspace(args || {});
      if (!check.ok) return { refusal: check.reason };
      return {
        "Restore Batch": check.batchName,
        "Receipts Cleared": String(check.receiptsToClear),
      };
    }
    return {};
  }

  static openDialog(content, resolve) {
    const dialog = document.createElement("dialog");
    dialog.className = "assistant-review";
    dialog.setAttribute("aria-labelledby", "assistant-review-title");
    const heading = document.createElement("h2");
    heading.id = "assistant-review-title";
    heading.textContent = content.title;
    heading.tabIndex = -1;
    heading.autofocus = true;
    const sentence = document.createElement("p");
    sentence.textContent = content.sentence;
    dialog.append(heading, sentence);

    const exact = document.createElement("details");
    const exactLabel = document.createElement("summary");
    exactLabel.textContent = "Technical details";
    const exactText = document.createElement("pre");
    exactText.textContent = content.exact;
    exact.append(exactLabel, exactText);

    const entries = Object.entries(content.details);
    if (entries.length) {
      const list = document.createElement("dl");
      for (const [label, value] of entries) {
        const term = document.createElement("dt");
        term.textContent = label;
        const desc = document.createElement("dd");
        desc.textContent = String(value);
        list.append(term, desc);
      }
      dialog.append(list);
    } else {
      exact.open = true;
    }

    const actionsRow = document.createElement("div");
    actionsRow.className = "assistant-dialog-actions";
    const confirmButton = document.createElement("button");
    confirmButton.type = "button";
    confirmButton.className = "assistant-confirm";
    confirmButton.textContent = content.confirm;
    confirmButton.addEventListener("click", dialog.close.bind(dialog, "confirm"));

    const declineButton = document.createElement("button");
    declineButton.type = "button";
    declineButton.className = "assistant-decline";
    declineButton.textContent = content.decline;
    declineButton.addEventListener("click", dialog.close.bind(dialog, "decline"));

    actionsRow.append(confirmButton, declineButton);
    dialog.addEventListener("close", AssistantMount.finishDialog.bind(null, dialog, resolve));
    dialog.append(exact, actionsRow);
    document.body.append(dialog);
    dialog.showModal();
  }

  static finishDialog(dialog, resolve) {
    dialog.remove();
    resolve(dialog.returnValue === "confirm");
  }

  static keepFocusInChat() {
    if (document.activeElement === document.body || document.activeElement === null) {
      document.querySelector("#ns-input")?.focus();
    }
  }
}

if (typeof window !== "undefined") {
  await AssistantMount.start();
}
