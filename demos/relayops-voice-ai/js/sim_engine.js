// Browser-Native Twilio ConversationRelay Protocol & DTMF-Gated Runbook Simulator
// Runs 100% client-side with ZERO fabrication (clearly tagged BROWSER SIMULATOR when offline
// vs LIVE TWILIO SERVER when synced to the Node ConversationRelay backend) using Web Crypto SHA-256.

export const DEMO_PIN = "4829";

export const INITIAL_INCIDENT = Object.freeze({
  incidentId: "INC-2026-4918",
  severity: "SEV-1",
  title: "checkout-api p99 latency spike & 14.4x error-budget burn post-v2.18.4 deploy",
  activeRelease: "v2.18.4",
  rollbackTarget: "v2.18.3",
  errorBudgetBurnRate: 14.4,
  errorRatePct: 2.86,
  p99LatencyMs: 2480,
  services: [
    {
      id: "checkout-api",
      name: "checkout-api",
      status: "critical",
      version: "v2.18.4",
      p99Ms: 2480,
      errorPct: 2.86,
      trafficRegion: "us-east-1 (primary)",
      note: "N+1 pool lock regression in commit 9c4f21a",
    },
    {
      id: "payments-gateway",
      name: "payments-gateway",
      status: "degraded",
      version: "v4.9.1",
      p99Ms: 910,
      errorPct: 0.74,
      trafficRegion: "us-east-1 + eu-west-1",
      note: "Upstream retry backpressure from checkout-api",
    },
    {
      id: "auth-edge",
      name: "auth-edge",
      status: "healthy",
      version: "v3.12.0",
      p99Ms: 42,
      errorPct: 0.02,
      trafficRegion: "global-anycast",
      note: "Nominal token issuance",
    },
    {
      id: "ledger-db",
      name: "ledger-db",
      status: "degraded",
      version: "pg-16.4",
      p99Ms: 380,
      errorPct: 0.12,
      trafficRegion: "us-east-1 (primary)",
      note: "Pool saturation at 91% from retry storm",
    },
  ],
});

async function computeDigestHex(str) {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = new TextEncoder().encode(str);
    const hash = await crypto.subtle.digest("SHA-256", buf);
    return {
      alg: "sha256",
      hex: Array.from(new Uint8Array(hash))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join(""),
    };
  }
  // Honest non-cryptographic fallback only if Web Crypto is unavailable (never labeled sha256)
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return { alg: "fnv1a32_fallback", hex: (h >>> 0).toString(16).padStart(8, "0") };
}

export function buildPreviewTwimlXml(wsUrl = "wss://your-relayops-host.example.com/ws/relay") {
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<Response>`,
    `  <Connect>`,
    `    <ConversationRelay`,
    `      url="${wsUrl}"`,
    `      welcomeGreeting="RelayOps on-call dispatch online. Critical SEV-1 on checkout API: p99 at 2,480ms and 14.4x burn after v2.18.4. Say status, roll back, drain, or interrupt anytime."`,
    `      ttsProvider="elevenlabs"`,
    `      voice="UgBBYS2sOqTuMpoF3BR0"`,
    `      transcriptionProvider="deepgram"`,
    `      language="en-US"`,
    `      interruptible="any"`,
    `      dtmfDetection="true"`,
    `      hints="checkout-api,payments-gateway,rollback,failover,drain,SEV-1,Vietnamese"`,
    `    >`,
    `      <Parameter name="incidentId" value="INC-2026-4918" />`,
    `      <Parameter name="severity" value="SEV-1" />`,
    `    </ConversationRelay>`,
    `  </Connect>`,
    `</Response>`,
  ].join("\n");
}

export class BrowserRelaySimulator {
  constructor() {
    this.pin = DEMO_PIN;
    this.reset();
  }

  reset() {
    this.incident = structuredClone(INITIAL_INCIDENT);
    this.pendingAction = null;
    this.dtmfBuffer = "";
    this.pinLength = this.pin.length;
    this.pinFailures = 0;
    this.pinLocked = false;
    this.language = "en-US";
    this.callActive = false;
    this.callSid = "CA_SIM_9F42C81E2026";
    this.sessionId = "VX_SIM_4829RELAYOPS";
    this.latencySeries = [190, 210, 205, 420, 1180, 1890, 2340, 2480];
    this.auditLog = [];
    this.auditChainValid = true;
    this.wireFrames = [];
    this.transcript = [];
    this.interruptCount = 0;
    this.lastInterruptMs = null;
    this.isStreaming = false;
    this.streamStartedAt = null;
    this.streamAbort = null;
  }

  async initAuditSeed() {
    if (this.auditLog.length > 0) return;
    await this.appendAudit("incident.opened", "alertmanager-webhook", "active", "INC-2026-4918 (SEV-1): checkout-api p99 2480ms, 14.4x burn");
  }

  async appendAudit(action, actor, outcome, detail) {
    const prevHash = this.auditLog.length ? this.auditLog[this.auditLog.length - 1].sha256 : "0".repeat(64);
    const body = {
      seq: this.auditLog.length + 1,
      timestamp: new Date().toISOString(),
      action,
      actor,
      outcome,
      detail,
      prevHash,
    };
    const digest = await computeDigestHex(JSON.stringify(body));
    const entry = { ...body, digestAlg: digest.alg, sha256: digest.hex };
    this.auditLog.push(entry);
    await this.verifyAuditChain();
    return entry;
  }

  async verifyAuditChain() {
    let prev = "0".repeat(64);
    for (const e of this.auditLog) {
      if (e.prevHash !== prev) {
        this.auditChainValid = false;
        return false;
      }
      const body = {
        seq: e.seq,
        timestamp: e.timestamp,
        action: e.action,
        actor: e.actor,
        outcome: e.outcome,
        detail: e.detail,
        prevHash: e.prevHash,
      };
      const expected = await computeDigestHex(JSON.stringify(body));
      if (expected.hex !== e.sha256) {
        this.auditChainValid = false;
        return false;
      }
      prev = e.sha256;
    }
    this.auditChainValid = true;
    return true;
  }

  async endSimulatedCall(onUpdate) {
    if (this.streamAbort) this.streamAbort.abort();
    this.isStreaming = false;
    this.callActive = false;
    this.recordFrame("outbound", {
      type: "end",
      handoffData: JSON.stringify({
        incidentId: this.incident.incidentId,
        severity: this.incident.severity,
        activeRelease: this.incident.activeRelease,
        p99LatencyMs: this.incident.p99LatencyMs,
        auditEntries: this.auditLog.length,
        auditChainValid: this.auditChainValid,
      }),
    });
    await this.appendAudit("call.ended", "caller-voice", "handoff_emitted", `Voice bridge closed cleanly (${this.incident.severity})`);
    onUpdate();
  }

  recordFrame(direction, frame) {
    this.wireFrames.push({
      id: this.wireFrames.length + 1,
      direction,
      time: new Date().toISOString().slice(11, 19),
      frame,
    });
    if (this.wireFrames.length > 40) this.wireFrames.shift();
  }

  async startSimulatedCall(onUpdate) {
    this.callActive = true;
    await this.initAuditSeed();
    const setupFrame = {
      type: "setup",
      sessionId: this.sessionId,
      callSid: this.callSid,
      from: "+14155550199",
      to: "+18005550142",
      direction: "outbound-api",
      callType: "PSTN",
      customParameters: { incidentId: this.incident.incidentId, severity: this.incident.severity },
    };
    this.recordFrame("inbound", setupFrame);
    await this.appendAudit("call.connected", "browser-simulator", "simulated_relay", `Simulated ConversationRelay ${this.sessionId} started`);
    onUpdate();

    const greeting =
      "RelayOps on-call dispatch online. Critical SEV-1 alert on checkout API: p99 latency at 2,480 milliseconds and 14.4x error budget burn after release v2.18.4. Say root cause, roll back checkout, drain US East, or interrupt me anytime.";
    await this.streamAssistantTurn(greeting, onUpdate);
  }

  async streamAssistantTurn(text, onUpdate, { endAfter = false, languageSwitch = null } = {}) {
    if (this.streamAbort) this.streamAbort.abort();
    const ctrl = new AbortController();
    this.streamAbort = ctrl;
    this.isStreaming = true;

    const msgObj = {
      id: this.transcript.length + 1,
      role: "assistant",
      text: "",
      aborted: false,
      time: new Date().toISOString().slice(11, 19),
    };
    this.transcript.push(msgObj);
    const words = text.trim().split(/\s+/);
    const startTs = performance.now();
    this.streamStartedAt = startTs;

    for (let i = 0; i < words.length; i += 4) {
      if (ctrl.signal.aborted) {
        msgObj.aborted = true;
        if (this.lastInterruptMs === null) {
          this.lastInterruptMs = Math.max(1, Math.round(performance.now() - startTs));
        }
        break;
      }
      const chunk = words.slice(i, i + 4).join(" ") + (i + 4 < words.length ? " " : "");
      const isLast = i + 4 >= words.length;
      msgObj.text += chunk;
      this.recordFrame("outbound", {
        type: "text",
        token: chunk,
        last: isLast,
        interruptible: true,
        preemptible: true,
      });
      onUpdate();
      if (!isLast) {
        await new Promise((resolve) => {
          const t = window.setTimeout(resolve, 130);
          ctrl.signal.addEventListener(
            "abort",
            () => {
              window.clearTimeout(t);
              resolve();
            },
            { once: true },
          );
        });
      }
    }

    if (!ctrl.signal.aborted && languageSwitch) {
      this.language = languageSwitch;
      this.recordFrame("outbound", {
        type: "language",
        ttsLanguage: languageSwitch,
        transcriptionLanguage: languageSwitch,
      });
    }
    if (!ctrl.signal.aborted && endAfter) {
      this.callActive = false;
      this.recordFrame("outbound", {
        type: "end",
        handoffData: JSON.stringify({
          incidentId: this.incident.incidentId,
          severity: this.incident.severity,
          activeRelease: this.incident.activeRelease,
          p99LatencyMs: this.incident.p99LatencyMs,
          auditEntries: this.auditLog.length,
        }),
      });
    }

    if (this.streamAbort === ctrl) {
      this.streamAbort = null;
      this.isStreaming = false;
    }
    onUpdate();
  }

  async triggerBargeInInterrupt(onUpdate) {
    const wasStreaming = Boolean(this.isStreaming && this.streamAbort);
    const lastBot = [...this.transcript].reverse().find((m) => m.role === "assistant");
    if (this.streamAbort) this.streamAbort.abort();
    this.isStreaming = false;
    this.interruptCount += 1;
    const ms = wasStreaming && this.streamStartedAt
      ? Math.max(1, Math.round(performance.now() - this.streamStartedAt))
      : 0;
    this.lastInterruptMs = ms;
    this.streamStartedAt = null;
    this.recordFrame("inbound", {
      type: "interrupt",
      utteranceUntilInterrupt: (lastBot?.text || "").slice(0, 72),
      durationUntilInterruptMs: ms,
    });
    await this.appendAudit(
      "call.barge_in_interrupt",
      "caller-voice",
      wasStreaming ? "stream_aborted" : "idle_interrupt",
      wasStreaming
        ? `Barge-in interrupt aborted TTS stream mid-sentence (${ms}ms)`
        : "Barge-in interrupt signaled while agent was idle",
    );
    onUpdate();
  }

  async sendVoicePrompt(text, onUpdate) {
    const clean = String(text || "").trim();
    if (!clean) return;
    if (!this.callActive) {
      this.callActive = true;
      await this.initAuditSeed();
    }
    if (this.isStreaming) {
      await this.triggerBargeInInterrupt(onUpdate);
    }
    this.recordFrame("inbound", { type: "prompt", voicePrompt: clean, last: true });
    this.transcript.push({
      id: this.transcript.length + 1,
      role: "caller",
      text: clean,
      time: new Date().toISOString().slice(11, 19),
    });
    onUpdate();

    const lower = clean.toLowerCase();
    const hasNegation = /\b(don'?t|do not|hold off|not yet|stop|avoid|đừng|không)\b/.test(lower);
    const mentionsMutation = /\b(roll\s*back|revert|v2\.18\.3|drain|failover|pool|pgbouncer|shed|hoàn tác)\b/.test(lower);
    let reply = "";
    let langSwitch = null;
    let endAfter = false;

    if (/\b(vietnamese|tiếng việt|tieng viet)\b/.test(lower)) {
      langSwitch = "vi-VN";
      reply = `Đã chuyển sang tiếng Việt. Sự cố ${this.incident.incidentId} mức ${this.incident.severity}: checkout API bản ${this.incident.activeRelease}, p99 ${this.incident.p99LatencyMs}ms, tiêu thụ ngân sách lỗi ${this.incident.errorBudgetBurnRate}x. Hãy nói hoàn tác hoặc nhập mã PIN 4 số trên bàn phím.`;
    } else if (/\b(english|tiếng anh)\b/.test(lower)) {
      langSwitch = "en-US";
      reply = `Switched back to English. Incident ${this.incident.incidentId} is ${this.incident.severity} at ${this.incident.p99LatencyMs} milliseconds p99.`;
    } else if (/\b(hang up|goodbye|close|end call)\b/.test(lower)) {
      endAfter = true;
      reply = `Closing RelayOps voice bridge. Incident ${this.incident.incidentId} is ${this.incident.severity} with ${this.auditLog.length} SHA-256 sealed audit records.`;
    } else if (/\b(cancel|abort|never mind|hủy)\b/.test(lower)) {
      await this.pressDtmf("*", onUpdate);
      return;
    } else if (hasNegation && mentionsMutation) {
      reply = "Understood, holding off. No production runbook has been staged or executed.";
    } else if (/\b(root cause|why|what happened|what is wrong|explain|commit|logs|nguyên nhân)\b/.test(lower)) {
      reply = "Root cause points to commit 9c4f21a in checkout API v2.18.4, causing an N-plus-one pool lock driving ledger DB connections to 91 percent. Say roll back checkout to stage the revert.";
    } else if (/\b(roll\s*back|revert|v2\.18\.3|hoàn tác)\b/.test(lower)) {
      if (this.pinLocked) {
        reply = "Production rollback is locked after 3 invalid keypad PIN attempts. Reset the scenario to unlock.";
      } else {
        this.pendingAction = {
          runbookId: "rollback_checkout",
          label: "Rollback checkout-api (v2.18.4 → v2.18.3)",
        };
        this.dtmfBuffer = "";
        await this.appendAudit("runbook.staged.rollback_checkout", "caller-voice", "awaiting_dtmf_pin", "Staged checkout-api rollback — awaiting 4-digit DTMF PIN");
        reply = "Rollback of checkout API from v2.18.4 to v2.18.3 is staged. For production safety, punch your 4-digit PIN on the DTMF keypad (demo PIN 4 8 2 9), or press star to cancel.";
      }
    } else if (/\b(drain|failover|eu-west)\b/.test(lower)) {
      if (this.pinLocked) {
        reply = "Regional failover is locked after 3 invalid PIN attempts.";
      } else {
        this.pendingAction = {
          runbookId: "drain_us_east",
          label: "Drain us-east-1 → eu-west-1 active failover",
        };
        this.dtmfBuffer = "";
        await this.appendAudit("runbook.staged.drain_us_east", "caller-voice", "awaiting_dtmf_pin", "Staged us-east-1 regional drain — awaiting 4-digit DTMF PIN");
        reply = "Regional traffic drain from US East 1 to EU West 1 is staged. Enter your 4-digit authorization PIN on the phone keypad (demo PIN 4 8 2 9), or press star to abort.";
      }
    } else if (
      /\b(enable|apply|turn on|scale|cap|shed|activate)\b.*\b(pool|pgbouncer|retries|db|database|ledger)\b/.test(lower) ||
      /\b(pgbouncer|shed retries)\b/.test(lower)
    ) {
      const db = this.incident.services.find((s) => s.id === "ledger-db");
      if (db) {
        db.status = "healthy";
        db.p99Ms = 95;
        db.note = "PgBouncer transaction pooling active; retry shedding capped";
      }
      this.incident.p99LatencyMs = Math.min(this.incident.p99LatencyMs, 1620);
      this.latencySeries = [...this.latencySeries.slice(-7), this.incident.p99LatencyMs];
      await this.appendAudit("runbook.executed.scale_db_pool", "caller-voice", "no-pin-required", "Enabled PgBouncer transaction pooling cap (ledger-db p99 95ms)");
      reply = "Non-destructive PgBouncer transaction pooling cap enabled immediately. Ledger DB dropped to 95 milliseconds, though checkout API v2.18.4 still needs rollback.";
    } else {
      reply =
        this.incident.severity === "RESOLVED"
          ? `Incident ${this.incident.incidentId} is RESOLVED. Checkout API is steady on ${this.incident.activeRelease} at ${this.incident.p99LatencyMs} milliseconds p99 and ${this.incident.errorBudgetBurnRate}x burn.`
          : `Incident ${this.incident.incidentId} is ${this.incident.severity}. Checkout API v2.18.4 is at ${this.incident.p99LatencyMs} milliseconds p99 with ${this.incident.errorBudgetBurnRate}x error budget burn. Say root cause, roll back checkout, or drain US East.`;
    }

    await this.streamAssistantTurn(reply, onUpdate, { endAfter, languageSwitch: langSwitch });
  }

  async pressDtmf(digit, onUpdate) {
    if (!this.callActive) {
      this.callActive = true;
      await this.initAuditSeed();
    }
    if (this.isStreaming && this.streamAbort) {
      this.streamAbort.abort();
      this.isStreaming = false;
    }
    this.recordFrame("inbound", { type: "dtmf", digit });

    if (digit === "*") {
      if (this.pendingAction) {
        const lbl = this.pendingAction.label;
        this.pendingAction = null;
        this.dtmfBuffer = "";
        await this.appendAudit("runbook.cancelled", "caller-dtmf", "cancelled", `Caller cancelled ${lbl} via DTMF *`);
        await this.streamAssistantTurn(`Cancelled ${lbl}. No production changes were made.`, onUpdate);
      } else {
        onUpdate();
      }
      return;
    }

    if (!this.pendingAction) {
      if (digit === "1") {
        await this.sendVoicePrompt("status", onUpdate);
      } else {
        onUpdate();
      }
      return;
    }

    if (this.pinLocked) {
      await this.streamAssistantTurn("DTMF PIN gate is locked after three invalid attempts.", onUpdate);
      return;
    }

    if (digit !== "#") {
      this.dtmfBuffer += digit;
    }
    onUpdate();

    if (digit !== "#" && this.dtmfBuffer.length < this.pin.length) {
      return;
    }

    const entered = this.dtmfBuffer;
    this.dtmfBuffer = "";

    if (entered !== this.pin) {
      this.pinFailures += 1;
      const rem = Math.max(0, 3 - this.pinFailures);
      if (this.pinFailures >= 3) {
        this.pinLocked = true;
        this.pendingAction = null;
      }
      await this.appendAudit("dtmf.pin_rejected", "caller-dtmf", this.pinLocked ? "locked" : "rejected", `Invalid DTMF PIN attempt (${this.pinFailures}/3)`);
      await this.streamAssistantTurn(
        this.pinLocked
          ? "Incorrect PIN. Maximum attempts reached; production runbooks are locked."
          : `Incorrect authorization PIN. ${rem} attempt${rem === 1 ? "" : "s"} remaining. Re-enter 4-digit PIN (4 8 2 9) or press star to cancel.`,
        onUpdate,
      );
      return;
    }

    const action = this.pendingAction;
    this.pendingAction = null;
    this.pinFailures = 0;

    if (action.runbookId === "rollback_checkout") {
      for (const s of this.incident.services) {
        if (s.id === "checkout-api") {
          s.version = "v2.18.3";
          s.status = "healthy";
          s.p99Ms = 138;
          s.errorPct = 0.04;
          s.note = "Rolled back cleanly to v2.18.3 via DTMF-verified voice dispatch";
        } else if (s.id === "payments-gateway") {
          s.status = "healthy";
          s.p99Ms = 165;
          s.errorPct = 0.05;
          s.note = "Retry queue drained; upstream latency nominal";
        } else if (s.id === "ledger-db") {
          s.status = "healthy";
          s.p99Ms = 46;
          s.errorPct = 0.01;
          s.note = "Pool utilization recovered to 34%";
        }
      }
      this.incident.activeRelease = "v2.18.3";
      this.incident.severity = "RESOLVED";
      this.incident.errorBudgetBurnRate = 0.6;
      this.incident.errorRatePct = 0.04;
      this.incident.p99LatencyMs = 138;
      this.latencySeries = [...this.latencySeries.slice(-5), 920, 310, 138];
      await this.appendAudit("runbook.executed.rollback_checkout", "caller-dtmf", "dtmf-pin-verified", "Rollback checkout-api v2.18.4 → v2.18.3 -> RESOLVED, p99 138ms, burn 0.6x");
      await this.streamAssistantTurn(
        "PIN verified. Executed rollback of checkout API to v2.18.3. Tail p99 latency dropped from 2,480 to 138 milliseconds and burn rate fell to 0.6x. Audit receipt sealed with SHA-256.",
        onUpdate,
      );
    } else if (action.runbookId === "drain_us_east") {
      const checkout = this.incident.services.find((s) => s.id === "checkout-api");
      const payments = this.incident.services.find((s) => s.id === "payments-gateway");
      if (checkout) {
        checkout.trafficRegion = "eu-west-1 (failover active)";
        checkout.status = "degraded";
        checkout.p99Ms = 410;
        checkout.errorPct = 0.28;
      }
      if (payments) {
        payments.status = "healthy";
        payments.p99Ms = 190;
        payments.errorPct = 0.08;
      }
      this.incident.severity = "MITIGATED";
      this.incident.errorBudgetBurnRate = 2.1;
      this.incident.errorRatePct = 0.28;
      this.incident.p99LatencyMs = 410;
      this.latencySeries = [...this.latencySeries.slice(-6), 780, 410];
      await this.appendAudit("runbook.executed.drain_us_east", "caller-dtmf", "dtmf-pin-verified", "Drained us-east-1 → eu-west-1 -> MITIGATED, p99 410ms, burn 2.1x");
      await this.streamAssistantTurn(
        "PIN verified. Drained US East 1 to EU West 1 active failover. Checkout p99 dropped to 410 milliseconds and burn slowed to 2.1x.",
        onUpdate,
      );
    }
  }
}
