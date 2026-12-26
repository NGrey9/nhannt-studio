// TraceClinic // LedgerHawk Multi-Turn Billing Dispute Agent & OpenTelemetry AI Span Engine.
// Pure deterministic ESM module shared across @sentry/node live tracer, HTTP API, browser workbench, and tests.
// Every token count is computed deterministically from real serialized JSON/text payload lengths (~4 chars/token).

export const PRICING_PER_1M = Object.freeze({
  model: 'gpt-4o-mini',
  provider: 'openai',
  inputUsd: 0.15,
  outputUsd: 0.60,
});

export const DISPUTE_SCENARIO = Object.freeze({
  conversationIdBase: 'conv_dispute_8841',
  accountId: 'acct_cloudscale_09',
  rawInvoiceInput: 'INV-2026-0419 ', // Intentional trailing whitespace from Zendesk webhook!
  canonicalInvoiceId: 'INV-2026-0419',
  grossCents: 42000, // $420.00
  priorCreditId: 'CM-992',
  priorCreditCents: 14000, // $140.00 mid-cycle proration credit
  expectedRefundCents: 28000, // $280.00 exact lawful net refund
  turns: Object.freeze([
    {
      turn: 1,
      user: 'Customer CloudScale disputed invoice "INV-2026-0419 " (from webhook). Pull their billing ledger and verify the Stripe charge status.',
    },
    {
      turn: 2,
      user: 'They cite prior mid-cycle downgrade credit memo CM-992 for $140.00. Check ledger eligibility and compute remaining refundable balance.',
    },
    {
      turn: 3,
      user: 'Finalize the approved refund calculation for INV-2026-0419 and prepare the customer resolution message.',
    },
  ]),
});

/** Generate deterministic 48-row SaaS billing ledger (simulating real noisy production ERP output). */
export function buildBillingLedger(accountId = DISPUTE_SCENARIO.accountId) {
  const rows = [];
  for (let i = 1; i <= 48; i++) {
    const isTarget = i === 42;
    const isCredit = i === 45;
    rows.push({
      rowId: `led_${String(i).padStart(4, '0')}`,
      accountId,
      invoiceId: isTarget ? 'INV-2026-0419' : isCredit ? 'CM-992' : `INV-2025-${String(1000 + i)}`,
      type: isCredit ? 'credit_memo' : 'invoice',
      status: isTarget ? 'disputed' : isCredit ? 'applied_proration' : 'settled',
      amountCents: isTarget ? 42000 : isCredit ? -14000 : 12000 + (i % 7) * 2500,
      currency: 'USD',
      createdAt: `2026-0${Math.min(9, 1 + Math.floor(i / 6))}-${String(1 + (i % 27)).padStart(2, '0')}T10:15:00Z`,
      planTier: 'enterprise-cluster-v3',
      costCenter: `CC-${100 + (i % 9)}`,
      auditNote: isTarget
        ? 'Customer reported duplicate seat renewal charge after mid-cycle tier downgrade.'
        : isCredit
          ? 'Mid-cycle proration credit memo CM-992 applied toward INV-2026-0419 ($140.00).'
          : 'Automated monthly metered cluster invoice settled via Stripe ACH autopay.',
      metadata: {
        region: i % 2 === 0 ? 'us-east-1' : 'eu-central-1',
        seats: 24 + (i % 12),
        overageGb: (i * 17) % 140,
        taxJurisdiction: 'US-CA-SF',
      },
    });
  }
  return rows;
}

/** Deterministic token estimator (~4 UTF-8 chars per token, matching BPE average for JSON/English). */
export function estimateTokens(payload) {
  const str = typeof payload === 'string' ? payload : JSON.stringify(payload ?? '');
  return Math.max(1, Math.ceil(str.length / 4));
}

export function normalizeInvoiceId(raw) {
  return String(raw ?? '').trim().toUpperCase();
}

export function estimateCostUsd(inputTokens, outputTokens) {
  const inCost = (Number(inputTokens) / 1_000_000) * PRICING_PER_1M.inputUsd;
  const outCost = (Number(outputTokens) / 1_000_000) * PRICING_PER_1M.outputUsd;
  return Number((inCost + outCost).toFixed(6));
}

function makeHexId(seedNum, len) {
  let out = '';
  let x = (seedNum >>> 0) || 1;
  while (out.length < len) {
    x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
    x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0;
    out += ((x ^ (x >>> 16)) >>> 0).toString(16).padStart(8, '0');
  }
  return out.slice(0, len);
}

/** Tool 1: Fetch billing ledger (buggy dumps 48 raw JSON rows; fixed projects compact targeted summary). */
export function toolFetchBillingLedger({ accountId, invoiceId, mode }) {
  const fullLedger = buildBillingLedger(accountId);
  if (mode === 'v1_buggy') {
    return {
      ok: true,
      httpStatus: 200,
      rowCount: fullLedger.length,
      rows: fullLedger,
    };
  }
  const targetId = normalizeInvoiceId(invoiceId);
  const targetRow = fullLedger.find((r) => r.invoiceId === targetId);
  const credits = fullLedger
    .filter((r) => r.type === 'credit_memo')
    .map((c) => ({ creditId: c.invoiceId, amountCents: Math.abs(c.amountCents), note: c.auditNote }));
  return {
    ok: true,
    httpStatus: 200,
    projected: true,
    totalLedgerRowsScanned: fullLedger.length,
    invoice: targetRow
      ? { invoiceId: targetRow.invoiceId, status: targetRow.status, grossCents: targetRow.amountCents, note: targetRow.auditNote }
      : null,
    appliedCredits: credits,
  };
}

/** Tool 2: Lookup Stripe charge (buggy fails silently on trailing whitespace with HTTP 200 empty array!). */
export function toolLookupStripeCharge({ invoiceId, mode }) {
  const storedCharge = {
    chargeId: 'ch_3Q9xk2CloudScale09',
    invoiceId: 'INV-2026-0419',
    status: 'succeeded',
    capturedCents: 42000,
    refundableMaxCents: 42000,
  };
  const lookupKey = mode === 'v2_fixed' ? normalizeInvoiceId(invoiceId) : String(invoiceId ?? '');
  if (lookupKey !== storedCharge.invoiceId) {
    // Classic production silent failure: HTTP 200 OK with empty array & zero thrown exception!
    return {
      ok: true,
      httpStatus: 200,
      charges: [],
      warning: 'empty_page',
      queriedKey: lookupKey,
    };
  }
  return {
    ok: true,
    httpStatus: 200,
    charges: [storedCharge],
    queriedKey: lookupKey,
  };
}

/** Tool 3: Calculate prorated refund (buggy drops prior credit memo across Turn 2 -> Turn 3!). */
export function toolCalculateProratedRefund({ grossCents, priorCreditCents, mode }) {
  const gross = Math.max(0, Math.round(Number(grossCents) || 0));
  const credit = mode === 'v2_fixed' ? Math.max(0, Math.round(Number(priorCreditCents) || 0)) : 0;
  const refundCents = Math.max(0, gross - credit);
  return {
    ok: true,
    httpStatus: 200,
    grossCents: gross,
    appliedCreditCents: credit,
    refundCents,
    refundUsd: Number((refundCents / 100).toFixed(2)),
    invariantChecked: mode === 'v2_fixed',
  };
}

/**
 * Run the full 3-turn LedgerHawk multi-turn billing dispute conversation under `v1_buggy` or `v2_fixed`.
 * Optional `spanHook(op, name, attrs, fn)` lets `@sentry/node` wrap EVERY span in real Sentry.startSpan!
 */
export async function runLedgerHawkConversation({
  mode = 'v1_buggy',
  conversationId = null,
  spanHook = null,
  realDelay = false,
} = {}) {
  const normalizedMode = mode === 'v2_fixed' ? 'v2_fixed' : 'v1_buggy';
  const convId = conversationId || `${DISPUTE_SCENARIO.conversationIdBase}_${normalizedMode === 'v2_fixed' ? 'fixed' : 'buggy'}`;
  const traceId = makeHexId(normalizedMode === 'v2_fixed' ? 0x2299f1 : 0x1188b1, 32);

  let spanSeq = 1;
  let clockMs = 0;
  const spans = [];
  const conversationTurns = [];
  const bugsDetected = [];

  const sleep = (ms) => (realDelay ? new Promise((r) => setTimeout(r, Math.min(45, ms))) : Promise.resolve());

  async function recordSpan({ parentSpanId, op, name, durationMs, status = 'ok', attributes = {}, work }) {
    const spanId = makeHexId((normalizedMode === 'v2_fixed' ? 9000 : 1000) + spanSeq++, 16);
    const startMs = clockMs;
    const mergedAttrs = {
      'gen_ai.conversation.id': convId,
      'gen_ai.agent.name': 'LedgerHawkBillingAgent',
      'traceclinic.version': normalizedMode,
      ...attributes,
    };

    const executeWork = async () => {
      await sleep(durationMs);
      return work ? await work(mergedAttrs) : undefined;
    };

    let result;
    if (typeof spanHook === 'function') {
      result = await spanHook({ op, name, status, attributes: mergedAttrs }, executeWork);
    } else {
      result = await executeWork();
    }

    const spanObj = {
      spanId,
      parentSpanId,
      traceId,
      op,
      name,
      startMs,
      durationMs,
      status,
      attributes: { ...mergedAttrs },
    };
    spans.push(spanObj);
    clockMs += durationMs;
    return { span: spanObj, result };
  }

  const rootSpanId = makeHexId(normalizedMode === 'v2_fixed' ? 0xf200 : 0xb100, 16);
  const rootStart = 0;
  const history = [
    {
      role: 'system',
      content:
        'You are LedgerHawk, an enterprise SaaS billing dispute triage agent. Inspect ledgers, verify Stripe charges, and compute exact net refunds after prior credits.',
    },
  ];

  // Conversation-scoped state (explicitly tracked in v2_fixed, forgotten across turns in v1_buggy!)
  const convState = {
    verifiedGrossCents: DISPUTE_SCENARIO.grossCents,
    appliedCreditCents: 0,
    stripeLookupCache: new Map(),
  };

  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let silentToolRetries = 0;
  let finalRefundCents = 0;

  const runInsideRoot = async () => {
    // ---- TURN 1: Ledger fetch + Stripe charge lookup ----
    const t1User = DISPUTE_SCENARIO.turns[0].user;
    history.push({ role: 'user', content: t1User });
    let t1InTok = 0;
    let t1OutTok = 0;
    let t1Tools = 0;

    // LLM Turn 1 Plan
    const planIn = estimateTokens(history);
    const planOutText = 'Calling fetch_billing_ledger and lookup_stripe_charge for invoice INV-2026-0419.';
    const planOut = estimateTokens(planOutText);
    totalInputTokens += planIn;
    totalOutputTokens += planOut;
    t1InTok += planIn;
    t1OutTok += planOut;
    await recordSpan({
      parentSpanId: rootSpanId,
      op: 'gen_ai.chat',
      name: `chat ${PRICING_PER_1M.model}`,
      durationMs: 310,
      attributes: {
        'gen_ai.operation.name': 'chat',
        'gen_ai.provider.name': PRICING_PER_1M.provider,
        'gen_ai.request.model': PRICING_PER_1M.model,
        'gen_ai.response.model': PRICING_PER_1M.model,
        'gen_ai.usage.input_tokens': planIn,
        'gen_ai.usage.output_tokens': planOut,
        'gen_ai.request.messages': JSON.stringify(history.slice(-2)),
        'gen_ai.response.text': JSON.stringify([planOutText]),
        'traceclinic.turn': 1,
      },
    });

    // Tool: fetch_billing_ledger
    const ledgerInput = { accountId: DISPUTE_SCENARIO.accountId, invoiceId: DISPUTE_SCENARIO.rawInvoiceInput };
    const { result: ledgerRes } = await recordSpan({
      parentSpanId: rootSpanId,
      op: 'gen_ai.execute_tool',
      name: 'execute_tool fetch_billing_ledger',
      durationMs: normalizedMode === 'v1_buggy' ? 265 : 94,
      attributes: {
        'gen_ai.operation.name': 'execute_tool',
        'gen_ai.tool.name': 'fetch_billing_ledger',
        'gen_ai.tool.type': 'function',
        'gen_ai.tool.input': JSON.stringify(ledgerInput),
        'traceclinic.turn': 1,
        'traceclinic.bug_tag': normalizedMode === 'v1_buggy' ? 'BUG_1_CONTEXT_SNOWBALL' : 'FIXED_PROJECTION',
      },
      work: async (attrs) => {
        const out = toolFetchBillingLedger({ ...ledgerInput, mode: normalizedMode });
        const serialized = JSON.stringify(out);
        attrs['gen_ai.tool.output'] = serialized.slice(0, 480) + (serialized.length > 480 ? ` ...[${serialized.length} chars]` : '');
        attrs['traceclinic.payload_bytes'] = serialized.length;
        return out;
      },
    });
    t1Tools += 1;
    history.push({ role: 'tool', name: 'fetch_billing_ledger', content: JSON.stringify(ledgerRes) });

    // Tool: lookup_stripe_charge (BUG #2: 4x silent HTTP 200 retry storm in v1_buggy!)
    const maxAttempts = normalizedMode === 'v1_buggy' ? 4 : 1;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const chargeInput = {
        invoiceId: normalizedMode === 'v2_fixed' ? normalizeInvoiceId(DISPUTE_SCENARIO.rawInvoiceInput) : DISPUTE_SCENARIO.rawInvoiceInput,
        attempt,
      };
      const { result: chargeRes } = await recordSpan({
        parentSpanId: rootSpanId,
        op: 'gen_ai.execute_tool',
        name: 'execute_tool lookup_stripe_charge',
        durationMs: normalizedMode === 'v1_buggy' ? 215 + attempt * 28 : 78,
        status: normalizedMode === 'v1_buggy' ? 'ok' : 'ok', // Buggy hides failure under HTTP 200 OK!
        attributes: {
          'gen_ai.operation.name': 'execute_tool',
          'gen_ai.tool.name': 'lookup_stripe_charge',
          'gen_ai.tool.type': 'function',
          'gen_ai.tool.input': JSON.stringify(chargeInput),
          'traceclinic.turn': 1,
          'traceclinic.attempt': attempt,
          'traceclinic.bug_tag': normalizedMode === 'v1_buggy' ? 'BUG_2_SILENT_200_RETRY' : 'FIXED_NORMALIZED_ID',
        },
        work: async (attrs) => {
          const out = toolLookupStripeCharge({ invoiceId: chargeInput.invoiceId, mode: normalizedMode });
          attrs['gen_ai.tool.output'] = JSON.stringify(out);
          attrs['traceclinic.http_status'] = out.httpStatus;
          attrs['traceclinic.charges_found'] = out.charges.length;
          return out;
        },
      });
      t1Tools += 1;
      history.push({ role: 'tool', name: 'lookup_stripe_charge', content: JSON.stringify(chargeRes) });

      if (normalizedMode === 'v1_buggy') {
        if (attempt > 1) silentToolRetries += 1;
        // Every silent empty_page triggers ANOTHER full-context LLM retry turn!
        const retryIn = estimateTokens(history);
        const retryOutText =
          attempt < maxAttempts
            ? `Stripe returned HTTP 200 with 0 charges for "INV-2026-0419 " (attempt ${attempt}). Retrying lookup_stripe_charge.`
            : 'Stripe returned empty_page 4 times despite HTTP 200. Proceeding using raw ledger invoice amount ($420.00).';
        const retryOut = estimateTokens(retryOutText);
        totalInputTokens += retryIn;
        totalOutputTokens += retryOut;
        t1InTok += retryIn;
        t1OutTok += retryOut;
        await recordSpan({
          parentSpanId: rootSpanId,
          op: 'gen_ai.chat',
          name: `chat ${PRICING_PER_1M.model}`,
          durationMs: 365 + attempt * 35,
          attributes: {
            'gen_ai.operation.name': 'chat',
            'gen_ai.provider.name': PRICING_PER_1M.provider,
            'gen_ai.request.model': PRICING_PER_1M.model,
            'gen_ai.response.model': PRICING_PER_1M.model,
            'gen_ai.usage.input_tokens': retryIn,
            'gen_ai.usage.output_tokens': retryOut,
            'gen_ai.response.text': JSON.stringify([retryOutText]),
            'traceclinic.turn': 1,
            'traceclinic.retry_loop': attempt,
            'traceclinic.bug_tag': 'BUG_1_AND_2_TOKEN_BURN_RETRY',
          },
        });
        history.push({ role: 'assistant', content: retryOutText });
      } else {
        const okIn = estimateTokens(history);
        const okOutText = 'Verified invoice INV-2026-0419 ($420.00) and Stripe charge ch_3Q9xk2CloudScale09 in 1 normalized call. Detected prior credit memo CM-992 (-$140.00).';
        const okOut = estimateTokens(okOutText);
        totalInputTokens += okIn;
        totalOutputTokens += okOut;
        t1InTok += okIn;
        t1OutTok += okOut;
        await recordSpan({
          parentSpanId: rootSpanId,
          op: 'gen_ai.chat',
          name: `chat ${PRICING_PER_1M.model}`,
          durationMs: 240,
          attributes: {
            'gen_ai.operation.name': 'chat',
            'gen_ai.provider.name': PRICING_PER_1M.provider,
            'gen_ai.request.model': PRICING_PER_1M.model,
            'gen_ai.response.model': PRICING_PER_1M.model,
            'gen_ai.usage.input_tokens': okIn,
            'gen_ai.usage.output_tokens': okOut,
            'gen_ai.response.text': JSON.stringify([okOutText]),
            'traceclinic.turn': 1,
          },
        });
        history.push({ role: 'assistant', content: okOutText });
      }
    }

    conversationTurns.push({
      turn: 1,
      user: t1User,
      assistant: history[history.length - 1].content,
      inputTokens: t1InTok,
      outputTokens: t1OutTok,
      toolCalls: t1Tools,
    });

    // ---- TURN 2: Confirm proration credit memo CM-992 ($140.00) ----
    const t2User = DISPUTE_SCENARIO.turns[1].user;
    history.push({ role: 'user', content: t2User });
    convState.appliedCreditCents = DISPUTE_SCENARIO.priorCreditCents;
    const t2In = estimateTokens(history);
    const t2Reply =
      normalizedMode === 'v2_fixed'
        ? 'Confirmed CM-992 ($140.00) bound to conversation state conv_dispute_8841. Net refundable balance on INV-2026-0419 is $280.00.'
        : 'Found credit memo CM-992 ($140.00) in the 48-row ledger history. Ready to calculate refund on Turn 3.';
    const t2Out = estimateTokens(t2Reply);
    totalInputTokens += t2In;
    totalOutputTokens += t2Out;
    await recordSpan({
      parentSpanId: rootSpanId,
      op: 'gen_ai.chat',
      name: `chat ${PRICING_PER_1M.model}`,
      durationMs: normalizedMode === 'v1_buggy' ? 540 : 215,
      attributes: {
        'gen_ai.operation.name': 'chat',
        'gen_ai.provider.name': PRICING_PER_1M.provider,
        'gen_ai.request.model': PRICING_PER_1M.model,
        'gen_ai.response.model': PRICING_PER_1M.model,
        'gen_ai.usage.input_tokens': t2In,
        'gen_ai.usage.output_tokens': t2Out,
        'gen_ai.response.text': JSON.stringify([t2Reply]),
        'traceclinic.turn': 2,
        'traceclinic.bug_tag': normalizedMode === 'v1_buggy' ? 'BUG_1_SNOWBALL_CARRY' : 'FIXED_LEAN_CONTEXT',
      },
    });
    history.push({ role: 'assistant', content: t2Reply });
    conversationTurns.push({ turn: 2, user: t2User, assistant: t2Reply, inputTokens: t2In, outputTokens: t2Out, toolCalls: 0 });

    // ---- TURN 3: Calculate & issue final refund (BUG #3: $140 multi-turn drift in v1_buggy!) ----
    const t3User = DISPUTE_SCENARIO.turns[2].user;
    history.push({ role: 'user', content: t3User });

    const refundInput = {
      invoiceId: DISPUTE_SCENARIO.canonicalInvoiceId,
      grossCents: convState.verifiedGrossCents,
      priorCreditCents: normalizedMode === 'v2_fixed' ? convState.appliedCreditCents : 0,
    };
    const { result: refundRes } = await recordSpan({
      parentSpanId: rootSpanId,
      op: 'gen_ai.execute_tool',
      name: 'execute_tool calculate_prorated_refund',
      durationMs: 64,
      attributes: {
        'gen_ai.operation.name': 'execute_tool',
        'gen_ai.tool.name': 'calculate_prorated_refund',
        'gen_ai.tool.type': 'function',
        'gen_ai.tool.input': JSON.stringify(refundInput),
        'traceclinic.turn': 3,
        'traceclinic.bug_tag': normalizedMode === 'v1_buggy' ? 'BUG_3_MULTI_TURN_DRIFT' : 'FIXED_CONVERSATION_STATE',
      },
      work: async (attrs) => {
        const out = toolCalculateProratedRefund({ ...refundInput, mode: normalizedMode });
        attrs['gen_ai.tool.output'] = JSON.stringify(out);
        attrs['traceclinic.refund_usd'] = out.refundUsd;
        attrs['traceclinic.drift_usd'] = Number(((out.refundCents - DISPUTE_SCENARIO.expectedRefundCents) / 100).toFixed(2));
        return out;
      },
    });
    finalRefundCents = refundRes.refundCents;
    history.push({ role: 'tool', name: 'calculate_prorated_refund', content: JSON.stringify(refundRes) });

    const t3In = estimateTokens(history);
    const t3Reply =
      normalizedMode === 'v2_fixed'
        ? `Refund approved for INV-2026-0419: $280.00 net ($420.00 gross minus $140.00 credit memo CM-992). Invariant verified with zero financial drift.`
        : `Refund approved for INV-2026-0419: $420.00 issued back to CloudScale (HTTP 200 OK — prior credit memo CM-992 omitted across turn boundary).`;
    const t3Out = estimateTokens(t3Reply);
    totalInputTokens += t3In;
    totalOutputTokens += t3Out;
    await recordSpan({
      parentSpanId: rootSpanId,
      op: 'gen_ai.chat',
      name: `chat ${PRICING_PER_1M.model}`,
      durationMs: normalizedMode === 'v1_buggy' ? 585 : 225,
      attributes: {
        'gen_ai.operation.name': 'chat',
        'gen_ai.provider.name': PRICING_PER_1M.provider,
        'gen_ai.request.model': PRICING_PER_1M.model,
        'gen_ai.response.model': PRICING_PER_1M.model,
        'gen_ai.usage.input_tokens': t3In,
        'gen_ai.usage.output_tokens': t3Out,
        'gen_ai.response.text': JSON.stringify([t3Reply]),
        'traceclinic.turn': 3,
      },
    });
    history.push({ role: 'assistant', content: t3Reply });
    conversationTurns.push({ turn: 3, user: t3User, assistant: t3Reply, inputTokens: t3In, outputTokens: t3Out, toolCalls: 1 });
  };

  if (typeof spanHook === 'function') {
    await spanHook(
      {
        op: 'gen_ai.invoke_agent',
        name: 'invoke_agent LedgerHawkBillingAgent',
        status: 'ok',
        attributes: {
          'gen_ai.operation.name': 'invoke_agent',
          'gen_ai.agent.name': 'LedgerHawkBillingAgent',
          'gen_ai.conversation.id': convId,
          'gen_ai.request.model': PRICING_PER_1M.model,
          'traceclinic.version': normalizedMode,
        },
      },
      runInsideRoot
    );
  } else {
    await runInsideRoot();
  }

  const totalDurationMs = clockMs;
  const rootSpan = {
    spanId: rootSpanId,
    parentSpanId: null,
    traceId,
    op: 'gen_ai.invoke_agent',
    name: 'invoke_agent LedgerHawkBillingAgent',
    startMs: rootStart,
    durationMs: totalDurationMs,
    status: 'ok',
    attributes: {
      'gen_ai.operation.name': 'invoke_agent',
      'gen_ai.agent.name': 'LedgerHawkBillingAgent',
      'gen_ai.conversation.id': convId,
      'gen_ai.request.model': PRICING_PER_1M.model,
      'gen_ai.usage.input_tokens': totalInputTokens,
      'gen_ai.usage.output_tokens': totalOutputTokens,
      'traceclinic.version': normalizedMode,
    },
  };

  if (normalizedMode === 'v1_buggy') {
    const retryWastedMs = spans
      .filter((s) => (s.attributes?.['traceclinic.attempt'] || 0) > 1 || (s.attributes?.['traceclinic.retry_loop'] || 0) > 1)
      .reduce((acc, s) => acc + s.durationMs, 0);
    bugsDetected.push(
      {
        id: 'BUG-01',
        title: 'Context Snowball (48-Row Raw ERP Dump)',
        view: 'AI Models & Conversations',
        impact: `${totalInputTokens.toLocaleString()} input tokens burned across 3 turns`,
        rootCause: 'fetch_billing_ledger appended all 48 raw JSON invoice rows into persistent prompt memory, compounding across every retry and follow-up turn.',
        fix: 'Compact server-side projection returns only the disputed invoice + active credit memos (~98.1% smaller payload: 20,505 B → 390 B).',
      },
      {
        id: 'BUG-02',
        title: '4× Silent HTTP-200 Tool Retry Storm',
        view: 'AI Spans Waterfall (gen_ai.execute_tool)',
        impact: `${silentToolRetries} redundant retries (+${retryWastedMs.toLocaleString()}ms wasted latency, 0 uncaught errors)`,
        rootCause: 'Webhook trailing space in "INV-2026-0419 " caused lookup_stripe_charge to return HTTP 200 { charges: [] }, triggering silent agent re-invocation loops.',
        fix: 'Normalize invoice IDs (.trim().toUpperCase()) before tool dispatch and flag empty lookups with explicit span status.',
      },
      {
        id: 'BUG-03',
        title: 'Multi-Turn Conversation Drift (+$140 Over-Refund)',
        view: 'Sentry Conversations View',
        impact: 'Issued $420.00 instead of $280.00 lawful net refund (+$140.00 financial leak)',
        rootCause: 'Turn 2 confirmed credit memo CM-992 ($140.00) in prose only; Turn 3 invoked calculate_prorated_refund with priorCreditCents=0.',
        fix: 'Bind appliedCreditCents to conversation-scoped state keyed by gen_ai.conversation.id with a deterministic invariant check.',
      }
    );
  }

  return {
    mode: normalizedMode,
    traceId,
    conversationId: convId,
    model: PRICING_PER_1M.model,
    provider: PRICING_PER_1M.provider,
    summary: {
      totalDurationMs,
      totalInputTokens,
      totalOutputTokens,
      totalTokens: totalInputTokens + totalOutputTokens,
      estimatedCostUsd: estimateCostUsd(totalInputTokens, totalOutputTokens),
      spanCount: spans.length + 1,
      toolCallCount: spans.filter((s) => s.op === 'gen_ai.execute_tool').length,
      llmCallCount: spans.filter((s) => s.op === 'gen_ai.chat').length,
      silentToolRetries,
      refundUsd: Number((finalRefundCents / 100).toFixed(2)),
      expectedRefundUsd: Number((DISPUTE_SCENARIO.expectedRefundCents / 100).toFixed(2)),
      financialDriftUsd: Number(((finalRefundCents - DISPUTE_SCENARIO.expectedRefundCents) / 100).toFixed(2)),
      uncaughtExceptions: 0,
    },
    turns: conversationTurns,
    spans: [rootSpan, ...spans],
    bugsDetected,
  };
}

/** Compare Before (v1_buggy) vs After (v2_fixed) runs with exact verified percentage deltas. */
export function computeBeforeAfterDiff(beforeRun, afterRun) {
  const pct = (a, b) => (a > 0 ? Number((((a - b) / a) * 100).toFixed(1)) : 0);
  return {
    latencySavedMs: beforeRun.summary.totalDurationMs - afterRun.summary.totalDurationMs,
    latencyReductionPct: pct(beforeRun.summary.totalDurationMs, afterRun.summary.totalDurationMs),
    inputTokensSaved: beforeRun.summary.totalInputTokens - afterRun.summary.totalInputTokens,
    inputTokenReductionPct: pct(beforeRun.summary.totalInputTokens, afterRun.summary.totalInputTokens),
    costReductionPct: pct(beforeRun.summary.estimatedCostUsd, afterRun.summary.estimatedCostUsd),
    retriesEliminated: beforeRun.summary.silentToolRetries - afterRun.summary.silentToolRetries,
    driftEliminatedUsd: Number((beforeRun.summary.financialDriftUsd - afterRun.summary.financialDriftUsd).toFixed(2)),
  };
}
