// TraceClinic // LedgerHawk — Interactive Sentry AI Agent Tracing Workbench.
// Uses local Node.js @sentry/node API on localhost and runs zero-404 standalone on static GitHub Pages.
import { computeBeforeAfterDiff, runLedgerHawkConversation } from '../engine/ledgerhawk_agent.mjs';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

function isLocalApiHost() {
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1' || h === '::1';
}

const dom = {
  modeBtns: Array.from(document.querySelectorAll('.mode-btn')),
  tabBtns: Array.from(document.querySelectorAll('.tab-btn')),
  sdkPill: document.getElementById('sdkPill'),
  btnRunTrace: document.getElementById('btnRunTrace'),
  kpiLatency: document.getElementById('kpiLatency'),
  deltaLatency: document.getElementById('deltaLatency'),
  kpiTokens: document.getElementById('kpiTokens'),
  deltaTokens: document.getElementById('deltaTokens'),
  kpiCost: document.getElementById('kpiCost'),
  deltaCost: document.getElementById('deltaCost'),
  kpiRetries: document.getElementById('kpiRetries'),
  deltaRetries: document.getElementById('deltaRetries'),
  kpiRefund: document.getElementById('kpiRefund'),
  deltaRefund: document.getElementById('deltaRefund'),
  waterfallTitle: document.getElementById('waterfallTitle'),
  waterfallSub: document.getElementById('waterfallSub'),
  traceMetaChip: document.getElementById('traceMetaChip'),
  waterfallList: document.getElementById('waterfallList'),
  diffPanel: document.getElementById('diffPanel'),
  tokenChartSvg: document.getElementById('tokenChartSvg'),
  convIdReadout: document.getElementById('convIdReadout'),
  convTurnsList: document.getElementById('convTurnsList'),
  tabAttrs: document.getElementById('tabAttrs'),
  tabBugs: document.getElementById('tabBugs'),
  tabSdk: document.getElementById('tabSdk'),
  selectedSpanBanner: document.getElementById('selectedSpanBanner'),
  attrTable: document.getElementById('attrTable'),
  btnExportJson: document.getElementById('btnExportJson'),
  exportHash: document.getElementById('exportHash'),
  bugsList: document.getElementById('bugsList'),
  sdkStatusText: document.getElementById('sdkStatusText'),
  btnSendLiveSentry: document.getElementById('btnSendLiveSentry'),
};

let useLocalApi = isLocalApiHost();
let sentryConfigured = false;
let activeView = 'v1_buggy'; // 'v1_buggy' | 'v2_fixed' | 'diff'
let beforeRun = null;
let afterRun = null;
let diffStats = null;
let selectedSpanId = null;

function activeRun() {
  return activeView === 'v2_fixed' ? afterRun : beforeRun;
}

function renderTokenChart() {
  if (!beforeRun || !afterRun) return;
  const maxTok = Math.max(
    1,
    ...beforeRun.turns.map((t) => t.inputTokens),
    ...afterRun.turns.map((t) => t.inputTokens)
  );
  const bars = [0, 1, 2].map((idx) => {
    const bVal = beforeRun.turns[idx]?.inputTokens || 0;
    const aVal = afterRun.turns[idx]?.inputTokens || 0;
    const xBase = 48 + idx * 106;
    const hMax = 76;
    const bH = Math.max(4, Math.round((bVal / maxTok) * hMax));
    const aH = Math.max(4, Math.round((aVal / maxTok) * hMax));
    const bY = 124 - bH;
    const aY = 124 - aH;
    return `
      <rect x="${xBase}" y="${bY}" width="32" height="${bH}" rx="4" fill="#ff5a79" />
      <text x="${xBase + 16}" y="${bY - 6}" text-anchor="middle" fill="#ff9eb0" font-family="ui-monospace, monospace" font-size="8.5" font-weight="700">${esc(bVal.toLocaleString())}</text>
      <rect x="${xBase + 38}" y="${aY}" width="32" height="${aH}" rx="4" fill="#2dd4bf" />
      <text x="${xBase + 54}" y="${aY - 6}" text-anchor="middle" fill="#8bf7e8" font-family="ui-monospace, monospace" font-size="8.5" font-weight="700">${esc(aVal.toLocaleString())}</text>
      <text x="${xBase + 35}" y="142" text-anchor="middle" fill="#9e96b8" font-family="ui-monospace, monospace" font-size="9.5" font-weight="700">TURN ${idx + 1}</text>
    `;
  });

  dom.tokenChartSvg.innerHTML = `
    <line x1="22" y1="124" x2="342" y2="124" stroke="rgba(158,150,184,0.28)" stroke-width="1" />
    <line x1="22" y1="84" x2="342" y2="84" stroke="rgba(158,150,184,0.12)" stroke-dasharray="3 3" />
    <line x1="22" y1="44" x2="342" y2="44" stroke="rgba(158,150,184,0.12)" stroke-dasharray="3 3" />
    ${bars.join('')}
    <rect x="24" y="9" width="9" height="9" rx="2" fill="#ff5a79" />
    <text x="38" y="17" fill="#d8d1ef" font-family="ui-monospace, monospace" font-size="8.5">BUGGY v1</text>
    <rect x="108" y="9" width="9" height="9" rx="2" fill="#2dd4bf" />
    <text x="122" y="17" fill="#d8d1ef" font-family="ui-monospace, monospace" font-size="8.5">FIXED v2 (-${esc(diffStats.inputTokenReductionPct)}%)</text>
  `;
}

function renderSpanInspector() {
  const run = activeRun();
  if (!run) return;
  const sp = run.spans.find((s) => s.spanId === selectedSpanId) || run.spans[0];
  if (!sp) return;
  selectedSpanId = sp.spanId;

  dom.selectedSpanBanner.innerHTML = `
    <div class="sb-op">${esc(sp.op)} · ${esc(sp.durationMs)}ms · span:${esc(sp.spanId.slice(0, 10))}</div>
    <div class="sb-name">${esc(sp.name)}</div>
  `;

  const entries = Object.entries(sp.attributes || {});
  dom.attrTable.innerHTML = entries
    .map(
      ([k, v]) => `<div class="attr-row">
        <div class="attr-k">${esc(k)}</div>
        <div class="attr-v">${esc(typeof v === 'string' ? v : JSON.stringify(v))}</div>
      </div>`
    )
    .join('');
}

function renderBugsTab() {
  const isFixed = activeView === 'v2_fixed';
  const list = beforeRun?.bugsDetected || [];
  dom.bugsList.innerHTML = list
    .map(
      (b) => `<div class="bug-card ${isFixed ? 'resolved' : ''}">
        <div class="bug-top">
          <span class="${isFixed ? 'teal' : 'crimson'}">${esc(b.id)} · ${esc(b.title)}</span>
          <span class="violet">${esc(b.view)}</span>
        </div>
        <div class="bug-impact">${isFixed ? 'RESOLVED · ' : 'IMPACT · '}${esc(b.impact)}</div>
        <div class="bug-desc">${esc(b.rootCause)}</div>
        <div class="bug-fix">FIX: ${esc(b.fix)}</div>
      </div>`
    )
    .join('');
}

function renderAll() {
  if (!beforeRun || !afterRun || !diffStats) return;
  const run = activeRun();
  const s = run.summary;
  const isFixed = activeView === 'v2_fixed';
  const isDiff = activeView === 'diff';

  // KPIs
  const showS = isDiff ? afterRun.summary : s;
  dom.kpiLatency.textContent = `${showS.totalDurationMs.toLocaleString()} ms`;
  dom.kpiLatency.className = `kpi-val ${isFixed || isDiff ? 'teal' : 'crimson'}`;
  dom.deltaLatency.textContent = isFixed || isDiff ? `-${diffStats.latencyReductionPct}%` : 'SLOW';
  dom.deltaLatency.className = `delta-chip ${isFixed || isDiff ? 'good' : 'bad'}`;

  dom.kpiTokens.textContent = showS.totalInputTokens.toLocaleString();
  dom.kpiTokens.className = `kpi-val ${isFixed || isDiff ? 'teal' : 'crimson'}`;
  dom.deltaTokens.textContent = isFixed || isDiff ? `-${diffStats.inputTokenReductionPct}%` : 'SNOWBALL';
  dom.deltaTokens.className = `delta-chip ${isFixed || isDiff ? 'good' : 'bad'}`;

  const cost1k = (showS.estimatedCostUsd * 1000).toFixed(2);
  dom.kpiCost.textContent = `$${cost1k}`;
  dom.kpiCost.className = `kpi-val ${isFixed || isDiff ? 'teal' : 'amber'}`;
  dom.deltaCost.textContent = isFixed || isDiff ? `-${diffStats.costReductionPct}%` : 'BLOAT';
  dom.deltaCost.className = `delta-chip ${isFixed || isDiff ? 'good' : 'bad'}`;

  dom.kpiRetries.textContent = String(showS.silentToolRetries);
  dom.kpiRetries.className = `kpi-val ${showS.silentToolRetries === 0 ? 'teal' : 'crimson'}`;
  dom.deltaRetries.textContent = showS.silentToolRetries === 0 ? '0 RETRIES' : `${showS.toolCallCount} CALLS`;
  dom.deltaRetries.className = `delta-chip ${showS.silentToolRetries === 0 ? 'good' : 'bad'}`;

  dom.kpiRefund.textContent = `$${showS.refundUsd.toFixed(2)}`;
  dom.kpiRefund.className = `kpi-val ${showS.financialDriftUsd === 0 ? 'teal' : 'crimson'}`;
  dom.deltaRefund.textContent = showS.financialDriftUsd === 0 ? 'EXACT' : `+$${showS.financialDriftUsd.toFixed(0)} DRIFT`;
  dom.deltaRefund.className = `delta-chip ${showS.financialDriftUsd === 0 ? 'good' : 'bad'}`;

  // Waterfall vs A/B Diff Panel
  if (isDiff) {
    dom.waterfallTitle.textContent = 'BEFORE vs AFTER · SENTRY AGENT TRACING AUDIT DIFF';
    dom.waterfallSub.textContent = 'Exact side-by-side comparison of Buggy v1 (0 uncaught errors, 3 silent bugs) vs Fixed v2';
    dom.traceMetaChip.textContent = `-${diffStats.inputTokenReductionPct}% TOKENS · -$${diffStats.driftEliminatedUsd.toFixed(0)} DRIFT`;
    dom.traceMetaChip.className = 'meta-chip good';
    dom.waterfallList.classList.add('hidden');
    dom.diffPanel.classList.remove('hidden');

    const b = beforeRun.summary;
    const a = afterRun.summary;
    dom.diffPanel.innerHTML = `
      <div class="diff-card">
        <div class="diff-head"><span class="crimson">BEFORE · BUGGY v1</span><span class="crimson">0 EXCEPTIONS</span></div>
        <div class="diff-kv"><span>Total Latency</span><b class="crimson">${esc(b.totalDurationMs.toLocaleString())} ms</b></div>
        <div class="diff-kv"><span>Input Tokens (3 Turns)</span><b class="crimson">${esc(b.totalInputTokens.toLocaleString())} tok</b></div>
        <div class="diff-kv"><span>LLM + Tool Spans</span><b>${esc(b.llmCallCount)} chat · ${esc(b.toolCallCount)} tools</b></div>
        <div class="diff-kv"><span>Silent HTTP-200 Retries</span><b class="crimson">${esc(b.silentToolRetries)} wasted loops</b></div>
        <div class="diff-kv"><span>Issued Refund</span><b class="crimson">$${esc(b.refundUsd.toFixed(2))} (+$${esc(b.financialDriftUsd.toFixed(0))} leak)</b></div>
      </div>
      <div class="diff-card fixed">
        <div class="diff-head"><span class="teal">AFTER · FIXED v2</span><span class="teal">INVARIANT PASS</span></div>
        <div class="diff-kv"><span>Total Latency</span><b class="teal">${esc(a.totalDurationMs.toLocaleString())} ms</b></div>
        <div class="diff-kv"><span>Input Tokens (3 Turns)</span><b class="teal">${esc(a.totalInputTokens.toLocaleString())} tok</b></div>
        <div class="diff-kv"><span>LLM + Tool Spans</span><b>${esc(a.llmCallCount)} chat · ${esc(a.toolCallCount)} tools</b></div>
        <div class="diff-kv"><span>Silent HTTP-200 Retries</span><b class="teal">0 retries</b></div>
        <div class="diff-kv"><span>Issued Refund</span><b class="teal">$${esc(a.refundUsd.toFixed(2))} (exact net)</b></div>
      </div>
      <div class="diff-summary-bar">
        <span>LATENCY: -${esc(diffStats.latencyReductionPct)}% (-${esc(diffStats.latencySavedMs)}ms)</span>
        <span>TOKENS: -${esc(diffStats.inputTokenReductionPct)}% (-${esc(diffStats.inputTokensSaved.toLocaleString())} tok)</span>
        <span>COST: -${esc(diffStats.costReductionPct)}%</span>
        <span>REVENUE SAVED: $${esc(diffStats.driftEliminatedUsd.toFixed(2))}/dispute</span>
      </div>
    `;
  } else {
    dom.waterfallTitle.textContent = `SENTRY AI SPANS WATERFALL · ${isFixed ? 'FIXED v2' : 'BUGGY v1'}`;
    dom.waterfallSub.textContent = 'Click any span to inspect exact OpenTelemetry gen_ai.* attributes, tool payloads, and token burn';
    dom.traceMetaChip.textContent = isFixed
      ? '0 ERRORS · 0 RETRIES · EXACT $280'
      : '0 UNCAUGHT ERRORS · 3 SILENT BUGS';
    dom.traceMetaChip.className = `meta-chip ${isFixed ? 'good' : ''}`;
    dom.diffPanel.classList.add('hidden');
    dom.waterfallList.classList.remove('hidden');

    const totalMs = Math.max(1, run.summary.totalDurationMs);
    if (!run.spans.some((sp) => sp.spanId === selectedSpanId)) {
      selectedSpanId = run.spans[1]?.spanId || run.spans[0]?.spanId || null;
    }

    dom.waterfallList.innerHTML = run.spans
      .map((sp) => {
        const leftPct = ((sp.startMs / totalMs) * 100).toFixed(2);
        const widthPct = Math.max(2.5, (sp.durationMs / totalMs) * 100).toFixed(2);
        const isBug = String(sp.attributes?.['traceclinic.bug_tag'] || '').startsWith('BUG_');
        const opKind = sp.op === 'gen_ai.invoke_agent' ? 'agent' : sp.op === 'gen_ai.chat' ? 'chat' : 'tool';
        const opShort = opKind === 'agent' ? 'AGENT' : opKind === 'chat' ? 'CHAT' : 'TOOL';
        const barCls = isBug ? 'bug' : opKind;
        const tokBadge = sp.attributes?.['gen_ai.usage.input_tokens']
          ? `${Number(sp.attributes['gen_ai.usage.input_tokens']).toLocaleString()} tok`
          : sp.attributes?.['traceclinic.attempt']
            ? `try #${sp.attributes['traceclinic.attempt']}`
            : sp.attributes?.['traceclinic.payload_bytes']
              ? `${(Number(sp.attributes['traceclinic.payload_bytes']) / 1024).toFixed(1)} KB`
              : sp.attributes?.['traceclinic.refund_usd'] !== undefined
                ? `$${Number(sp.attributes['traceclinic.refund_usd']).toFixed(0)}`
                : '--';
        return `<div class="span-row ${sp.spanId === selectedSpanId ? 'selected' : ''} ${isBug ? 'is-bug' : ''}" data-span="${esc(sp.spanId)}" role="listitem">
          <div class="span-label-col ${sp.parentSpanId ? 'child' : ''}">
            <span class="op-pill ${isBug ? 'bug' : opKind}">${opShort}</span>
            <span class="span-name">${esc(sp.name.replace(/^(invoke_agent|execute_tool|chat)\s+/, ''))}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill ${barCls}" style="left:${leftPct}%;width:${widthPct}%"></div>
          </div>
          <div class="span-metric ${isBug ? 'bug' : opKind === 'tool' ? 'good' : ''}">${esc(tokBadge)}</div>
          <div class="span-dur">${esc(sp.durationMs)} ms</div>
        </div>`;
      })
      .join('');
  }

  // Conversations Thread
  dom.convIdReadout.textContent = isDiff
    ? `gen_ai.conversation.id: ${run.conversationId} (BUGGY v1)`
    : `gen_ai.conversation.id: ${run.conversationId}`;
  dom.convTurnsList.innerHTML = (run.turns || [])
    .map(
      (t) => `<div class="turn-item">
        <div class="turn-top">
          <span>TURN ${esc(t.turn)} · ${esc(t.toolCalls)} TOOL CALL${t.toolCalls === 1 ? '' : 'S'}</span>
          <span class="${activeView === 'v2_fixed' ? 'teal' : 'amber'}">${esc(t.inputTokens.toLocaleString())} in · ${esc(t.outputTokens)} out</span>
        </div>
        <div class="turn-body">${esc(t.assistant)}</div>
      </div>`
    )
    .join('');

  renderTokenChart();
  renderSpanInspector();
  renderBugsTab();
}

async function runTraces(sendLive = false) {
  if (useLocalApi) {
    try {
      const res = await fetch('./api/traces/run', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ mode: 'both', sendLive }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.before && data.after) {
          beforeRun = data.before;
          afterRun = data.after;
          diffStats = data.diff;
          renderAll();
          if (sendLive) {
            dom.sdkStatusText.textContent = data.before.sentryExport?.sentToSentry
              ? `Live traces flushed via @sentry/node! Trace IDs: ${data.before.sentryExport.liveSentryTraceId} & ${data.after.sentryExport.liveSentryTraceId}`
              : 'SENTRY_DSN is not set in local .env — ran instrumented local preview. Add SENTRY_DSN in .env to flush directly to sentry.io!';
          }
          return;
        }
      }
    } catch {
      useLocalApi = false;
    }
  }
  beforeRun = await runLedgerHawkConversation({ mode: 'v1_buggy' });
  afterRun = await runLedgerHawkConversation({ mode: 'v2_fixed' });
  diffStats = computeBeforeAfterDiff(beforeRun, afterRun);
  renderAll();
  if (sendLive) {
    dom.sdkStatusText.textContent =
      'Static browser sandbox active. Clone repo, paste your free SENTRY_DSN into .env, and run `npm run trace:run` to transmit real @sentry/node traces!';
  }
}

async function probeHealth() {
  if (!useLocalApi) {
    dom.sdkPill.textContent = 'STATIC TRACE SANDBOX';
    return;
  }
  try {
    const res = await fetch('./api/health');
    if (!res.ok) throw new Error('offline');
    const h = await res.json();
    sentryConfigured = Boolean(h.sentryDsnConfigured);
    dom.sdkPill.textContent = sentryConfigured ? '@SENTRY/NODE LIVE DSN' : '@SENTRY/NODE LOCAL LAB';
    dom.sdkPill.classList.add('live');
  } catch {
    useLocalApi = false;
    dom.sdkPill.textContent = 'STATIC TRACE SANDBOX';
  }
}

async function exportTraceJson() {
  const run = activeRun();
  if (!run) return;
  const canonical = JSON.stringify({ traceId: run.traceId, conversationId: run.conversationId, summary: run.summary, spans: run.spans });
  let hex = 'webcrypto-unavailable';
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical));
    hex = Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  dom.exportHash.textContent = `SHA-256: ${hex.slice(0, 32)}… (${run.spans.length} spans)`;
  const blob = new Blob([JSON.stringify({ sha256: hex, ...run }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `traceclinic-${run.mode}-${run.traceId.slice(0, 8)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Event Listeners
dom.modeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    activeView = btn.dataset.view || 'v1_buggy';
    dom.modeBtns.forEach((b) => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    renderAll();
  });
});

dom.tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = btn.dataset.tab;
    dom.tabBtns.forEach((b) => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    dom.tabAttrs.classList.toggle('hidden', t !== 'attrs');
    dom.tabBugs.classList.toggle('hidden', t !== 'bugs');
    dom.tabSdk.classList.toggle('hidden', t !== 'sdk');
  });
});

dom.waterfallList.addEventListener('click', (ev) => {
  const row = ev.target.closest('.span-row');
  if (!row) return;
  selectedSpanId = row.dataset.span;
  dom.waterfallList.querySelectorAll('.span-row').forEach((el) => el.classList.toggle('selected', el === row));
  renderSpanInspector();
});

dom.btnRunTrace.addEventListener('click', () => runTraces(false));
dom.btnSendLiveSentry.addEventListener('click', () => runTraces(true));
dom.btnExportJson.addEventListener('click', exportTraceJson);

// Boot
await probeHealth();
await runTraces(false);
