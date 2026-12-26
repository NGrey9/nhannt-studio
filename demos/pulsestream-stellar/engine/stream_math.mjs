// Pure deterministic Soroban math mirror for PulseStream Stellar (exact integer stroop arithmetic).
// 1 XLM = 10,000,000 stroops. Mirrors contracts/pulse-stream/src/lib.rs 1-for-1.

export const STROOPS_PER_XLM = 10_000_000;
export const MAX_BPS = 10_000;

export function xlmToStroops(xlm) {
  const n = Number(xlm);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * STROOPS_PER_XLM);
}

export function stroopsToXlm(stroops) {
  const n = Number(stroops);
  if (!Number.isFinite(n)) return 0;
  return Number((n / STROOPS_PER_XLM).toFixed(4));
}

/** Mirrors Rust `compute_vested` exactly using integer floor division on stroops. */
export function computeLinearVesting(rawParams) {
  const params = rawParams && typeof rawParams === 'object' ? rawParams : {};
  const rawTotal = Number(params.totalStroops);
  const rawWithdrawn = Number(params.withdrawnStroops);
  const rawStart = Number(params.startSec);
  const rawEnd = Number(params.endSec);
  const rawCliff = Number(params.cliffSec);
  const rawNow = Number(params.nowSec);

  const total = Number.isFinite(rawTotal) ? Math.max(0, Math.round(rawTotal)) : 0;
  const withdrawn = Number.isFinite(rawWithdrawn) ? Math.max(0, Math.min(total, Math.round(rawWithdrawn))) : 0;
  const start = Number.isFinite(rawStart) ? Math.floor(rawStart) : 0;
  const end = Number.isFinite(rawEnd) ? Math.max(start + 1, Math.floor(rawEnd)) : start + 1;
  const cliff = Number.isFinite(rawCliff) ? Math.min(end, Math.max(start, Math.floor(rawCliff))) : start;
  const now = Number.isFinite(rawNow) ? Math.floor(rawNow) : start;

  let vested = 0;
  if (now >= end) {
    vested = total;
  } else if (now >= cliff && now > start) {
    const elapsed = BigInt(now - start);
    const duration = BigInt(end - start);
    vested = Number((BigInt(total) * elapsed) / duration);
  }

  const claimable = Math.max(0, vested - withdrawn);
  const unvested = Math.max(0, total - vested);
  const progressPct = Number((Math.max(0, Math.min(1, (now - start) / (end - start))) * 100).toFixed(1));
  return {
    totalStroops: total,
    vestedStroops: vested,
    withdrawnStroops: withdrawn,
    claimableStroops: claimable,
    unvestedStroops: unvested,
    progressPct,
    cliffPassed: now >= cliff,
    conservationOk: withdrawn + claimable + unvested === total,
  };
}

/** Mirrors Rust `cancel_stream` exact conservation settlement at `nowSec`. */
export function computeStreamCancel(rawParams) {
  const st = computeLinearVesting(rawParams);
  const recipientPayoutStroops = st.claimableStroops;
  const senderRefundStroops = st.unvestedStroops;
  const totalRecipientStroops = st.withdrawnStroops + recipientPayoutStroops;
  return {
    ...st,
    recipientPayoutStroops,
    senderRefundStroops,
    totalRecipientStroops,
    conservationOk: totalRecipientStroops + senderRefundStroops === st.totalStroops,
  };
}

/** Mirrors Rust `execute_split` exact 10,000 BPS validation & zero-dust stroop conservation. */
export function computeAtomicBpsSplit(totalStroops, recipients) {
  if (typeof totalStroops !== 'number' || !Number.isSafeInteger(totalStroops) || totalStroops <= 0) {
    return { ok: false, error: 'Total amount must be a positive integer (stroops)' };
  }
  const total = totalStroops;
  if (!Array.isArray(recipients) || recipients.length === 0 || recipients.length > 8) {
    return { ok: false, error: 'Recipients must be between 1 and 8' };
  }
  let bpsSum = 0;
  for (const r of recipients) {
    const rawBps = r?.bps;
    if (typeof rawBps !== 'number' || !Number.isSafeInteger(rawBps) || rawBps <= 0) {
      return { ok: false, error: 'Every recipient BPS must be a positive integer' };
    }
    bpsSum += rawBps;
  }
  if (bpsSum !== MAX_BPS) {
    return { ok: false, error: `BPS sum must equal 10,000 (got ${bpsSum})` };
  }

  let distributed = 0n;
  const bigTotal = BigInt(total);
  const payouts = recipients.map((r, idx) => {
    const bps = BigInt(Math.round(Number(r.bps)));
    const share = idx === recipients.length - 1 ? bigTotal - distributed : (bigTotal * bps) / 10000n;
    distributed += share;
    const stroops = Number(share);
    return {
      label: String(r?.label || `Recipient ${idx + 1}`),
      address: String(r?.address || ''),
      bps: Number(bps),
      pct: Number((Number(bps) / 100).toFixed(2)),
      stroops,
      xlm: stroopsToXlm(stroops),
    };
  });

  const sumStroops = payouts.reduce((acc, p) => acc + p.stroops, 0);
  return {
    ok: true,
    totalStroops: total,
    totalXlm: stroopsToXlm(total),
    bpsSum,
    dustLostStroops: total - sumStroops,
    payouts,
  };
}

/** Mirrors Rust `resolve_dispute` arbiter split across remaining unreleased escrow stroops. */
export function computeArbiterResolution(totalStroops, releasedStroops, contributorBps) {
  const rawTotal = Number(totalStroops);
  const rawReleased = Number(releasedStroops);
  const rawBps = Number(contributorBps);
  const total = Number.isFinite(rawTotal) ? Math.max(0, Math.round(rawTotal)) : 0;
  const released = Number.isFinite(rawReleased) ? Math.max(0, Math.min(total, Math.round(rawReleased))) : 0;
  const bps = Number.isFinite(rawBps) ? Math.max(0, Math.min(MAX_BPS, Math.round(rawBps))) : 0;
  const remaining = total - released;
  const contributorAmt = Number((BigInt(remaining) * BigInt(bps)) / 10000n);
  const clientRefund = remaining - contributorAmt;
  return {
    remainingStroops: remaining,
    contributorStroops: contributorAmt,
    clientRefundStroops: clientRefund,
    contributorXlm: stroopsToXlm(contributorAmt),
    clientRefundXlm: stroopsToXlm(clientRefund),
    conservationOk: released + contributorAmt + clientRefund === total,
  };
}
