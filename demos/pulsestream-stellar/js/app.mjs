import {
  STROOPS_PER_XLM,
  computeArbiterResolution,
  computeAtomicBpsSplit,
  computeLinearVesting,
  computeStreamCancel,
  stroopsToXlm,
} from '../engine/stream_math.mjs';

const SPLIT_COLORS = ['#f5c842', '#38bdf8', '#34d399', '#a78bfa', '#fb7185', '#f59e0b', '#2dd4bf', '#60a5fa'];

const STREAM_PRESETS = {
  live20: {
    label: '20 XLM Live Testnet Stream',
    totalStroops: 200_000_000,
    withdrawnStroops: 50_000_000,
    startSec: 0,
    cliffSec: 10,
    endSec: 120,
    nowSec: 42,
    durationLabel: '120s window',
  },
  eng120k: {
    label: '120,000 XLM Core Rust Engineer (12 mo)',
    totalStroops: 1_200_000_000_000,
    withdrawnStroops: 300_000_000_000,
    startSec: 0,
    cliffSec: 30,
    endSec: 120,
    nowSec: 66,
    durationLabel: '120 ticks (1yr)',
  },
  audit45k: {
    label: '45,000 XLM Security Retainer (6 mo)',
    totalStroops: 450_000_000_000,
    withdrawnStroops: 0,
    startSec: 0,
    cliffSec: 24,
    endSec: 120,
    nowSec: 18,
    durationLabel: '120 ticks (6mo)',
  },
};

const SPLIT_PRESETS = {
  testnet3: {
    totalStroops: 100_000_000,
    recipients: [
      { label: 'Lead Rust Contributor', bps: 5000 },
      { label: 'Frontend Architect', bps: 3000 },
      { label: 'Protocol Security Arbiter', bps: 2000 },
    ],
  },
  odd10001: {
    totalStroops: 10_001,
    recipients: [
      { label: 'Core Dev A', bps: 3333 },
      { label: 'Core Dev B', bps: 3333 },
      { label: 'Treasury Dust Guard', bps: 3334 },
    ],
  },
  dao5: {
    totalStroops: 250_000_000,
    recipients: [
      { label: 'Protocol Eng', bps: 3500 },
      { label: 'Design Systems', bps: 2200 },
      { label: 'Audit Reserve', bps: 1800 },
      { label: 'Docs & DevRel', bps: 1500 },
      { label: 'Community Grants', bps: 1000 },
    ],
  },
};

const DEFAULT_MILESTONES = [
  { index: 0, title: 'M1 · Soroban Contract & Architecture', stroops: 50_000_000, paid: true },
  { index: 1, title: 'M2 · Unit Conservation & Fuzz Tests', stroops: 60_000_000, paid: false },
  { index: 2, title: 'M3 · Live Testnet Deployment & Console', stroops: 40_000_000, paid: false },
];

const state = {
  proof: null,
  stream: { ...STREAM_PRESETS.live20, cancelled: false, cancelledAt: null, ticker: null },
  escrow: {
    milestones: DEFAULT_MILESTONES.map((m) => ({ ...m })),
    disputed: false,
    closed: false,
    arbiterBps: 6000,
    resolution: null,
  },
  split: {
    totalStroops: SPLIT_PRESETS.testnet3.totalStroops,
    recipients: SPLIT_PRESETS.testnet3.recipients.map((r) => ({ ...r })),
  },
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function shortId(id, head = 6, tail = 5) {
  if (!id || id.length <= head + tail + 2) return id || '—';
  return `${id.slice(0, head)}…${id.slice(-tail)}`;
}

function fmtXlm(stroops) {
  return `${stroopsToXlm(stroops).toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} XLM`;
}

function fmtInt(n) {
  return Math.round(Number(n) || 0).toLocaleString('en-US');
}

function clearEl(el) {
  while (el && el.firstChild) el.removeChild(el.firstChild);
}

function el(tag, attrs = {}, text = '') {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else node.setAttribute(k, v);
  }
  if (text !== '') node.textContent = text;
  return node;
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

/* ---------------- STREAMING PAYROLL ---------------- */
function minTimeForWithdrawn(s) {
  if (!s.withdrawnStroops || s.withdrawnStroops <= 0) return s.startSec;
  if (s.withdrawnStroops >= s.totalStroops) return s.endSec;
  const span = s.endSec - s.startSec;
  let t = Math.max(s.cliffSec, s.startSec + Math.ceil((s.withdrawnStroops * span) / s.totalStroops));
  t = Math.min(s.endSec, t);
  while (t < s.endSec) {
    const check = computeLinearVesting({ ...s, nowSec: t });
    if (check.vestedStroops >= s.withdrawnStroops) break;
    t += 1;
  }
  return t;
}

function stopTicker() {
  if (state.stream.ticker) {
    clearInterval(state.stream.ticker);
    state.stream.ticker = null;
    $('#btn-stream-tick').textContent = '▶ Live 5s Ledger Tick';
  }
}

function renderVestingSvg(st) {
  const svg = $('#vesting-svg');
  clearEl(svg);
  const W = 680;
  const H = 268;
  const padL = 58;
  const padR = 32;
  const padT = 24;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const { startSec, cliffSec, endSec, nowSec, totalStroops, cancelled, cancelledAt } = state.stream;
  const effNow = cancelled && cancelledAt !== null ? cancelledAt : nowSec;
  const xFor = (t) => padL + ((Math.max(startSec, Math.min(endSec, t)) - startSec) / (endSec - startSec)) * plotW;
  const yFor = (val) => padT + plotH - (totalStroops > 0 ? (val / totalStroops) * plotH : 0);

  const defs = svgEl('defs');
  const gradGold = svgEl('linearGradient', { id: 'grad-gold', x1: '0', y1: '0', x2: '0', y2: '1' });
  gradGold.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#f5c842', 'stop-opacity': '0.35' }));
  gradGold.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#f5c842', 'stop-opacity': '0.03' }));
  const gradEm = svgEl('linearGradient', { id: 'grad-em', x1: '0', y1: '0', x2: '0', y2: '1' });
  gradEm.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#34d399', 'stop-opacity': '0.38' }));
  gradEm.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#34d399', 'stop-opacity': '0.05' }));
  defs.appendChild(gradGold);
  defs.appendChild(gradEm);
  svg.appendChild(defs);

  // Horizontal grid + Y labels
  for (let i = 0; i <= 4; i++) {
    const frac = i / 4;
    const y = padT + plotH * (1 - frac);
    svg.appendChild(svgEl('line', { x1: padL, y1: y, x2: W - padR, y2: y, stroke: 'rgba(148,163,184,0.14)', 'stroke-width': 1 }));
    const lbl = svgEl('text', { x: padL - 8, y: y + 4, 'text-anchor': 'end', fill: '#94a3b8', 'font-size': 10.5, 'font-family': 'var(--font-mono)' });
    lbl.textContent = `${stroopsToXlm(totalStroops * frac).toLocaleString('en-US', { maximumFractionDigits: 1 })}`;
    svg.appendChild(lbl);
  }

  // Pre-cliff shaded zone
  const xCliff = xFor(cliffSec);
  if (xCliff > padL) {
    svg.appendChild(svgEl('rect', { x: padL, y: padT, width: xCliff - padL, height: plotH, fill: 'rgba(148,163,184,0.06)' }));
    svg.appendChild(svgEl('line', { x1: xCliff, y1: padT, x2: xCliff, y2: padT + plotH, stroke: '#38bdf8', 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }));
    const clLbl = svgEl('text', { x: xCliff + 5, y: padT + 13, fill: '#38bdf8', 'font-size': 10, 'font-weight': 700, 'font-family': 'var(--font-mono)' });
    clLbl.textContent = `CLIFF t=${cliffSec}s`;
    svg.appendChild(clLbl);
  }

  // Full scheduled linear trajectory (dashed reference)
  const yCliffVal = yFor((totalStroops * (cliffSec - startSec)) / (endSec - startSec));
  const schedPath = `M ${padL} ${padT + plotH} L ${xCliff} ${padT + plotH} L ${xCliff} ${yCliffVal} L ${W - padR} ${padT}`;
  svg.appendChild(svgEl('path', { d: schedPath, fill: 'none', stroke: 'rgba(245,200,66,0.35)', 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }));

  // Accrued gold area up to effNow
  const xNow = xFor(effNow);
  const yNow = yFor(st.vestedStroops);
  if (effNow >= cliffSec && st.vestedStroops > 0) {
    const areaD = `M ${xCliff} ${padT + plotH} L ${xCliff} ${yCliffVal} L ${xNow} ${yNow} L ${xNow} ${padT + plotH} Z`;
    svg.appendChild(svgEl('path', { d: areaD, fill: 'url(#grad-gold)' }));
    const lineD = `M ${padL} ${padT + plotH} L ${xCliff} ${padT + plotH} L ${xCliff} ${yCliffVal} L ${xNow} ${yNow}`;
    svg.appendChild(svgEl('path', { d: lineD, fill: 'none', stroke: '#f5c842', 'stroke-width': 2.8, 'stroke-linecap': 'round' }));
  } else {
    svg.appendChild(svgEl('line', { x1: padL, y1: padT + plotH, x2: xNow, y2: padT + plotH, stroke: '#f59e0b', 'stroke-width': 2.6 }));
  }

  // Withdrawn band (emerald fill strictly post-cliff and capped under the linear accrual trajectory)
  if (st.withdrawnStroops > 0 && effNow >= cliffSec) {
    const yWith = yFor(st.withdrawnStroops);
    const xWithRaw = xFor(startSec + ((endSec - startSec) * st.withdrawnStroops) / totalStroops);
    const xWith = Math.min(xNow, Math.max(xCliff, xWithRaw));
    const yStartCliff = Math.max(yWith, yCliffVal);
    const withdrawnD = `M ${xCliff} ${padT + plotH} L ${xCliff} ${yStartCliff} L ${xWith} ${yWith} L ${xNow} ${yWith} L ${xNow} ${padT + plotH} Z`;
    svg.appendChild(svgEl('path', { d: withdrawnD, fill: 'url(#grad-em)' }));
    svg.appendChild(svgEl('line', { x1: xCliff, y1: yWith, x2: xNow, y2: yWith, stroke: '#34d399', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }));
  }

  // Live playhead crosshair & orb
  svg.appendChild(svgEl('line', { x1: xNow, y1: padT, x2: xNow, y2: padT + plotH, stroke: cancelled ? '#fb7185' : '#38bdf8', 'stroke-width': 1.6 }));
  svg.appendChild(svgEl('circle', { cx: xNow, cy: yNow, r: 8, fill: cancelled ? 'rgba(251,113,133,0.22)' : 'rgba(245,200,66,0.24)' }));
  svg.appendChild(svgEl('circle', { cx: xNow, cy: yNow, r: 4.5, fill: cancelled ? '#fb7185' : '#f5c842', stroke: '#080c14', 'stroke-width': 1.8 }));

  // X-axis ticks
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  for (const f of ticks) {
    const tVal = Math.round(startSec + f * (endSec - startSec));
    const tx = xFor(tVal);
    const anchor = f === 0 ? 'start' : f === 1 ? 'end' : 'middle';
    const xl = svgEl('text', { x: tx, y: H - 10, 'text-anchor': anchor, fill: '#94a3b8', 'font-size': 10.5, 'font-family': 'var(--font-mono)' });
    xl.textContent = `t=${tVal}s (${Math.round(f * 100)}%)`;
    svg.appendChild(xl);
  }

  // Compact Legend (spaced cleanly with zero overlap)
  const legItems = [
    { color: '#f5c842', label: 'Vested Accrual', w: 114 },
    { color: '#34d399', label: 'Withdrawn', w: 92 },
    { color: '#38bdf8', label: 'Cliff Gate', w: 74 },
  ];
  let lx = W - padR - 280;
  for (const item of legItems) {
    svg.appendChild(svgEl('rect', { x: lx, y: 6, width: 9, height: 9, rx: 2, fill: item.color }));
    const lt = svgEl('text', { x: lx + 14, y: 14, fill: '#cbd5e1', 'font-size': 10.5, 'font-family': 'var(--font-sans)' });
    lt.textContent = item.label;
    svg.appendChild(lt);
    lx += item.w;
  }
}

function renderStream() {
  const s = state.stream;
  const minT = minTimeForWithdrawn(s);
  if (!s.cancelled && s.nowSec < minT) {
    s.nowSec = minT;
  }
  const effNow = s.cancelled && s.cancelledAt !== null ? s.cancelledAt : s.nowSec;
  const st = computeLinearVesting({
    totalStroops: s.totalStroops,
    withdrawnStroops: s.withdrawnStroops,
    startSec: s.startSec,
    cliffSec: s.cliffSec,
    endSec: s.endSec,
    nowSec: effNow,
  });
  const cancelSim = computeStreamCancel({
    totalStroops: s.totalStroops,
    withdrawnStroops: s.withdrawnStroops,
    startSec: s.startSec,
    cliffSec: s.cliffSec,
    endSec: s.endSec,
    nowSec: effNow,
  });

  const slider = $('#stream-slider');
  slider.min = String(minT);
  slider.max = String(s.endSec);
  slider.value = String(effNow);
  slider.disabled = s.cancelled;
  $('#stream-time-label').textContent = `t = ${effNow}s / ${s.endSec}s (${st.progressPct.toFixed(1)}%)`;

  const cliffBadge = $('#stream-cliff-badge');
  if (st.cliffPassed) {
    cliffBadge.textContent = 'CLIFF PASSED · UNLOCKED';
    cliffBadge.className = 'cliff-badge';
  } else {
    cliffBadge.textContent = `PRE-CLIFF LOCKED (${s.cliffSec - effNow}s left)`;
    cliffBadge.className = 'cliff-badge locked';
  }

  const statusPill = $('#stream-status-pill');
  if (s.cancelled) {
    statusPill.textContent = 'CANCELLED & SETTLED';
    statusPill.className = 'pill-badge rose';
  } else if (effNow >= s.endSec) {
    statusPill.textContent = '100% VESTED';
    statusPill.className = 'pill-badge emerald';
  } else {
    statusPill.textContent = 'STREAMING ACTIVE';
    statusPill.className = 'pill-badge emerald';
  }

  $('#st-vested-xlm').textContent = fmtXlm(st.vestedStroops);
  $('#st-vested-stroops').textContent = `${fmtInt(st.vestedStroops)} stroops`;
  $('#st-claimable-xlm').textContent = fmtXlm(st.claimableStroops);
  $('#st-claimable-stroops').textContent = `${fmtInt(st.claimableStroops)} stroops`;
  $('#st-withdrawn-xlm').textContent = fmtXlm(st.withdrawnStroops);
  $('#st-withdrawn-stroops').textContent = `${fmtInt(st.withdrawnStroops)} stroops`;
  $('#st-unvested-xlm').textContent = fmtXlm(st.unvestedStroops);
  $('#st-unvested-stroops').textContent = `${fmtInt(st.unvestedStroops)} stroops`;

  $('#btn-stream-withdraw').disabled = s.cancelled || st.claimableStroops <= 0;
  $('#btn-stream-cancel').disabled = s.cancelled;

  if (s.cancelled) {
    $('#st-cancel-preview').textContent = `Settled at t=${effNow}s: Contributor received ${fmtXlm(cancelSim.totalRecipientStroops)} total; Sender refunded ${fmtXlm(cancelSim.senderRefundStroops)} unvested.`;
  } else {
    $('#st-cancel-preview').textContent = `If cancelled at t=${effNow}s: Recipient receives ${fmtXlm(cancelSim.recipientPayoutStroops)} final payout; Sender refunded ${fmtXlm(cancelSim.senderRefundStroops)}.`;
  }
  $('#st-formula-line').textContent = `${fmtInt(st.withdrawnStroops)} + ${fmtInt(cancelSim.recipientPayoutStroops)} + ${fmtInt(cancelSim.senderRefundStroops)} === ${fmtInt(st.totalStroops)} stroops`;
  $('#st-invariant-badge').textContent = cancelSim.conservationOk ? '0 DRIFT VERIFIED' : 'INVARIANT ERR';

  renderVestingSvg(st);
}

/* ---------------- MILESTONE ESCROW ---------------- */
function renderEscrow() {
  const esc = state.escrow;
  const total = esc.milestones.reduce((a, m) => a + m.stroops, 0);
  const paidSum = esc.milestones.filter((m) => m.paid).reduce((a, m) => a + m.stroops, 0);
  const remaining = total - paidSum;
  const arb = computeArbiterResolution(total, paidSum, esc.arbiterBps);

  const pill = $('#escrow-state-pill');
  if (esc.closed) {
    pill.textContent = 'ESCROW #1 · SETTLED';
    pill.className = 'pill-badge emerald';
  } else if (esc.disputed) {
    pill.textContent = 'ESCROW #1 · DISPUTED (FROZEN)';
    pill.className = 'pill-badge amber';
  } else {
    pill.textContent = 'ESCROW #1 · OPEN';
    pill.className = 'pill-badge cyan';
  }

  $('#escrow-released-label').textContent = `Released: ${fmtXlm(esc.closed && esc.resolution ? paidSum + esc.resolution.contributorStroops : paidSum)}`;
  $('#escrow-locked-label').textContent = `Remaining Locked: ${fmtXlm(esc.closed ? 0 : remaining)}`;

  const relPct = (paidSum / total) * 100;
  $('#escrow-bar-released').style.width = `${relPct.toFixed(1)}%`;
  if (esc.resolution) {
    $('#escrow-bar-arbiter-dev').style.width = `${((esc.resolution.contributorStroops / total) * 100).toFixed(1)}%`;
    $('#escrow-bar-arbiter-client').style.width = `${((esc.resolution.clientRefundStroops / total) * 100).toFixed(1)}%`;
  } else {
    $('#escrow-bar-arbiter-dev').style.width = '0%';
    $('#escrow-bar-arbiter-client').style.width = '0%';
  }

  const list = $('#milestone-list');
  clearEl(list);
  for (const m of esc.milestones) {
    const row = el('div', { class: `ms-item ${m.paid ? 'paid' : esc.disputed ? 'disputed' : ''}` });
    const left = el('div', { class: 'ms-left' });
    left.appendChild(el('div', { class: 'ms-idx mono' }, `M${m.index + 1}`));
    const info = el('div');
    info.appendChild(el('div', { class: 'ms-title' }, m.title));
    info.appendChild(el('div', { class: 'ms-meta mono' }, `${fmtXlm(m.stroops)} (${fmtInt(m.stroops)} stroops)`));
    left.appendChild(info);
    row.appendChild(left);

    const right = el('div', { class: 'ms-right' });
    if (m.paid) {
      right.appendChild(el('span', { class: 'pill-badge emerald' }, 'PAID · BITMASK LOCKED'));
    } else if (esc.closed) {
      right.appendChild(el('span', { class: 'pill-badge cyan' }, 'RESOLVED BY ARBITER'));
    } else if (esc.disputed) {
      right.appendChild(el('span', { class: 'pill-badge amber' }, 'FROZEN (#16)'));
    } else {
      const btn = el('button', { class: 'btn btn-emerald btn-sm', dataset: { approveIdx: String(m.index) } }, 'Approve & Release');
      btn.addEventListener('click', () => {
        m.paid = true;
        if (esc.milestones.every((x) => x.paid)) esc.closed = true;
        renderEscrow();
      });
      right.appendChild(btn);
    }
    row.appendChild(right);
    list.appendChild(row);
  }

  $('#btn-escrow-dispute').disabled = esc.disputed || esc.closed || remaining <= 0;
  $('#arbiter-bps-label').textContent = `${fmtInt(esc.arbiterBps)} BPS (${(esc.arbiterBps / 100).toFixed(1)}%)`;
  $('#arbiter-client-label').textContent = `Client: ${((10000 - esc.arbiterBps) / 100).toFixed(1)}%`;
  $('#arb-dev-xlm').textContent = fmtXlm(arb.contributorStroops);
  $('#arb-dev-stroops').textContent = `${fmtInt(arb.contributorStroops)} stroops`;
  $('#arb-client-xlm').textContent = fmtXlm(arb.clientRefundStroops);
  $('#arb-client-stroops').textContent = `${fmtInt(arb.clientRefundStroops)} stroops`;

  const lockPill = $('#arbiter-lock-pill');
  const resolveBtn = $('#btn-arbiter-resolve');
  if (esc.resolution) {
    lockPill.textContent = 'RULING EXECUTED';
    lockPill.className = 'pill-badge emerald';
    resolveBtn.disabled = true;
    resolveBtn.textContent = `Settled (${fmtXlm(esc.resolution.contributorStroops)} Dev / ${fmtXlm(esc.resolution.clientRefundStroops)} Client)`;
  } else if (esc.disputed) {
    lockPill.textContent = 'ARBITER ACTIVE';
    lockPill.className = 'pill-badge amber';
    resolveBtn.disabled = false;
    resolveBtn.textContent = 'Execute Arbiter Resolution';
  } else {
    lockPill.textContent = 'STANDBY';
    lockPill.className = 'pill-badge cyan';
    resolveBtn.disabled = true;
    resolveBtn.textContent = 'Raise Dispute First to Unlock Arbiter';
  }
}

/* ---------------- ATOMIC BPS SPLIT ---------------- */
let splitRowRefs = [];

function updateSplitMetrics() {
  const sp = state.split;
  $('#split-xlm-readout').textContent = `= ${fmtXlm(sp.totalStroops)}`;
  $('#btn-split-add').disabled = sp.recipients.length >= 8;

  const res = computeAtomicBpsSplit(sp.totalStroops, sp.recipients);
  const bpsSum = sp.recipients.reduce((a, r) => a + (Number.isSafeInteger(r.bps) ? r.bps : 0), 0);

  // Visual bar
  const bar = $('#split-visual-bar');
  clearEl(bar);
  const denom = Math.max(10000, bpsSum, 1);
  sp.recipients.forEach((r, idx) => {
    const w = Math.max(0, ((Number(r.bps) || 0) / denom) * 100);
    const seg = el('div', { class: 'bar-seg', title: `${r.label}: ${r.bps} BPS` });
    seg.style.width = `${w.toFixed(2)}%`;
    seg.style.background = SPLIT_COLORS[idx % SPLIT_COLORS.length];
    bar.appendChild(seg);
  });

  // Update computed numeric cells in place (preserves focus inside active BPS/name inputs)
  sp.recipients.forEach((r, idx) => {
    const ref = splitRowRefs[idx];
    if (!ref) return;
    const payout = res.ok ? res.payouts[idx] : null;
    ref.tdPct.textContent = `${((Number(r.bps) || 0) / 100).toFixed(2)}%`;
    ref.tdXlm.textContent = payout ? `${payout.xlm.toFixed(4)} XLM` : '—';
    ref.tdStroops.textContent = payout ? fmtInt(payout.stroops) : '—';
  });

  const validPill = $('#split-valid-pill');
  $('#sp-bps-sum').textContent = fmtInt(bpsSum);
  if (res.ok) {
    validPill.textContent = '10,000 / 10,000 BPS VALID';
    validPill.className = 'pill-badge emerald';
    $('#sp-dust-lost').textContent = `${res.dustLostStroops} stroops`;
    $('#sp-audit-msg').textContent = `Exact conservation across ${res.payouts.length} recipients in 1 atomic Soroban transaction. Final recipient absorbs any fractional remainder.`;
    $('#sp-formula-line').textContent = `${res.payouts.map((p) => fmtInt(p.stroops)).join(' + ')} === ${fmtInt(res.totalStroops)} stroops`;
  } else {
    validPill.textContent = `INVALID (${fmtInt(bpsSum)} BPS)`;
    validPill.className = 'pill-badge rose';
    $('#sp-dust-lost').textContent = 'REVERTED #10';
    $('#sp-audit-msg').textContent = `Contract guard blocks execution: ${res.error} -> Error(Contract, #10 InvalidBpsSum). Click Auto-Balance 10,000.`;
    $('#sp-formula-line').textContent = `Soroban Guard: bps_sum (${fmtInt(bpsSum)}) !== 10,000 -> REVERT`;
  }
}

function renderSplit() {
  const sp = state.split;
  $('#split-total-input').value = String(sp.totalStroops);
  const tbody = $('#split-tbody');
  clearEl(tbody);
  splitRowRefs = [];

  sp.recipients.forEach((r, idx) => {
    const tr = el('tr');
    const tdName = el('td');
    const sw = el('span', { class: 'swatch' });
    sw.style.background = SPLIT_COLORS[idx % SPLIT_COLORS.length];
    const inpName = el('input', { type: 'text', class: 'name-input', value: r.label, 'aria-label': `Recipient ${idx + 1} label` });
    inpName.addEventListener('input', (e) => {
      r.label = e.target.value.trim() || `Recipient ${idx + 1}`;
      updateSplitMetrics();
    });
    const wrap = el('div', { style: 'display:flex;align-items:center;' });
    wrap.appendChild(sw);
    wrap.appendChild(inpName);
    tdName.appendChild(wrap);
    tr.appendChild(tdName);

    const tdBps = el('td');
    const inpBps = el('input', { type: 'number', min: '1', max: '10000', step: '50', class: 'bps-input mono', value: String(r.bps), 'aria-label': `Recipient ${idx + 1} BPS` });
    inpBps.addEventListener('input', (e) => {
      const parsed = Number(e.target.value);
      r.bps = Number.isInteger(parsed) && parsed >= 0 ? parsed : 0;
      updateSplitMetrics();
    });
    tdBps.appendChild(inpBps);
    tr.appendChild(tdBps);

    const tdPct = el('td', { class: 'mono' }, '—');
    const tdXlm = el('td', { class: 'mono accent-gold' }, '—');
    const tdStroops = el('td', { class: 'mono' }, '—');
    tr.appendChild(tdPct);
    tr.appendChild(tdXlm);
    tr.appendChild(tdStroops);

    const tdDel = el('td');
    if (sp.recipients.length > 1) {
      const del = el('button', { class: 'btn-del', title: 'Remove recipient' }, '×');
      del.addEventListener('click', () => {
        sp.recipients.splice(idx, 1);
        renderSplit();
      });
      tdDel.appendChild(del);
    }
    tr.appendChild(tdDel);
    tbody.appendChild(tr);
    splitRowRefs.push({ tdPct, tdXlm, tdStroops });
  });

  updateSplitMetrics();
}

/* ---------------- ON-CHAIN PROOFS ---------------- */
function makeProofRow(op, summary, url, badgeText = 'Stellar.Expert ↗') {
  const row = el('div', { class: 'proof-row' });
  const left = el('div', { class: 'proof-row-left' });
  left.appendChild(el('span', { class: 'proof-op mono' }, op));
  left.appendChild(el('span', { class: 'proof-sum' }, summary));
  row.appendChild(left);
  if (url) {
    row.appendChild(el('a', { class: 'proof-link mono', href: url, target: '_blank', rel: 'noopener noreferrer' }, badgeText));
  } else {
    row.appendChild(el('span', { class: 'pill-badge amber' }, badgeText));
  }
  return row;
}

function renderProofData(proof) {
  state.proof = proof;
  const compactId = shortId(proof.contractId, 5, 4);
  $('#hdr-contract-short').textContent = shortId(proof.contractId, 6, 5);
  $('#kpi-contract').textContent = compactId;
  $('#kpi-contract').title = proof.contractId;
  $('#ftr-contract').textContent = shortId(proof.contractId, 8, 6);
  $('#kpi-wasm').textContent = `${fmtInt(proof.wasmBytes)} B · Proto 23`;
  $('#kpi-txs').textContent = `${proof.transactions.length} TXs + ${proof.simulations.length}`;
  $('#kpi-sims').textContent = 'TXs + RPC Guards';
  $('#kpi-volume').textContent = `${Number(proof.onChainStats?.totalVolumeXlm || 0).toFixed(4)} XLM`;
  $('#kpi-counts').textContent = `${proof.onChainStats?.streamsCreated || 0}S · ${proof.onChainStats?.escrowsCreated || 0}E · ${proof.onChainStats?.splitsExecuted || 0} Split`;
  $('#btn-explorer-contract').href = proof.contractExplorerUrl || 'https://stellar.expert/explorer/testnet';

  // Stream mini proofs
  const sBox = $('#stream-live-proofs');
  clearEl(sBox);
  proof.transactions
    .filter((t) => t.label === 'create_stream' || t.label === 'withdraw_stream')
    .forEach((t) => sBox.appendChild(makeProofRow(`${t.label} (L#${t.ledger})`, t.summary, t.explorerUrl, shortId(t.txHash, 6, 4) + ' ↗')));

  // Escrow mini proofs
  const eBox = $('#escrow-live-proofs');
  clearEl(eBox);
  proof.transactions
    .filter((t) => t.label === 'create_milestone_escrow' || t.label === 'approve_milestone')
    .forEach((t) => eBox.appendChild(makeProofRow(`${t.label} (L#${t.ledger})`, t.summary, t.explorerUrl, shortId(t.txHash, 6, 4) + ' ↗')));
  const dupSim = proof.simulations.find((s) => s.expectedCode === 15);
  if (dupSim) {
    eBox.appendChild(makeProofRow(`RPC Guard #${dupSim.expectedCode} (L#${dupSim.ledger})`, `Blocked duplicate approve_milestone -> ${dupSim.expectedName}`, null, 'BLOCKED'));
  }

  // Split mini proofs
  const spBox = $('#split-live-proofs');
  clearEl(spBox);
  proof.transactions
    .filter((t) => t.label === 'execute_split')
    .forEach((t) => spBox.appendChild(makeProofRow(`${t.label} (L#${t.ledger})`, t.summary, t.explorerUrl, shortId(t.txHash, 6, 4) + ' ↗')));
  const bpsSim = proof.simulations.find((s) => s.expectedCode === 10);
  if (bpsSim) {
    spBox.appendChild(makeProofRow(`RPC Guard #${bpsSim.expectedCode} (L#${bpsSim.ledger})`, `Blocked 6,000 BPS split -> ${bpsSim.expectedName}`, null, 'BLOCKED'));
  }

  // Full Proof Table
  const tbody = $('#proof-tx-tbody');
  clearEl(tbody);
  for (const t of proof.transactions) {
    const tr = el('tr');
    tr.appendChild(el('td', { class: 'mono accent-gold' }, t.label));
    tr.appendChild(el('td', { class: 'mono' }, String(t.ledger)));
    const compactSummary = t.summary.replace(/C[A-Z2-7]{55}/g, (m) => shortId(m, 6, 5));
    tr.appendChild(el('td', { title: t.summary }, compactSummary));
    const tdHash = el('td');
    tdHash.appendChild(el('a', { class: 'proof-link mono', href: t.explorerUrl, target: '_blank', rel: 'noopener noreferrer' }, `${shortId(t.txHash, 6, 4)} ↗`));
    tr.appendChild(tdHash);
    tbody.appendChild(tr);
  }

  // Contract KV list
  const kv = $('#proof-kv-list');
  clearEl(kv);
  const rows = [
    ['Contract ID', proof.contractId],
    ['WASM SHA-256', shortId(proof.wasmSha256, 12, 10)],
    ['WASM Size', `${fmtInt(proof.wasmBytes)} bytes (wasm32v1-none)`],
    ['XLM SAC ID', shortId(proof.tokenSacId, 10, 8)],
    ['Employer Pub', shortId(proof.accounts?.employer, 10, 6)],
    ['Deployed At', proof.deployedAt],
  ];
  for (const [k, v] of rows) {
    kv.appendChild(el('dt', {}, k));
    kv.appendChild(el('dd', { title: v }, v));
  }

  // Simulation Guard List
  const simBox = $('#proof-sim-list');
  clearEl(simBox);
  for (const sim of proof.simulations) {
    simBox.appendChild(makeProofRow(sim.label, `Error(Contract, #${sim.expectedCode}) ${sim.expectedName} @ ledger ${sim.ledger}`, null, 'REJECTED'));
  }
}

async function pingStellarRpc() {
  const out = $('#rpc-ping-out');
  out.textContent = 'Querying https://soroban-testnet.stellar.org (getHealth)…';
  const t0 = performance.now();
  try {
    const r = await fetch('https://soroban-testnet.stellar.org', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getHealth' }),
    });
    const j = await r.json();
    const ms = Math.round(performance.now() - t0);
    if (j?.result?.status === 'healthy') {
      const retention = j.result.ledgerRetentionWindow ?? 'n/a';
      out.textContent = `HEALTHY · latestLedger=${j.result.latestLedger} · retention=${retention} ledgers (${ms}ms)`;
    } else {
      out.textContent = `RPC responded (${ms}ms): ${JSON.stringify(j?.result || j)}`;
    }
  } catch (err) {
    out.textContent = `RPC check unavailable in offline mode (${err?.message || 'network'})`;
  }
}

function wireEvents() {
  // Tabs
  $$('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      $$('.tab-btn').forEach((b) => {
        const active = b.dataset.tab === target;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      $$('.panel-view').forEach((p) => p.classList.toggle('active', p.id === `view-${target}`));
    });
  });

  // Stream presets
  $$('[data-stream-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopTicker();
      const key = btn.dataset.streamPreset;
      $$('[data-stream-preset]').forEach((b) => b.classList.toggle('active', b === btn));
      state.stream = { ...STREAM_PRESETS[key], cancelled: false, cancelledAt: null, ticker: null };
      renderStream();
    });
  });

  $('#stream-slider').addEventListener('input', (e) => {
    if (state.stream.cancelled) return;
    const minT = minTimeForWithdrawn(state.stream);
    state.stream.nowSec = Math.max(minT, Number(e.target.value));
    renderStream();
  });

  $('#btn-stream-tick').addEventListener('click', () => {
    if (state.stream.ticker) {
      stopTicker();
      return;
    }
    if (state.stream.cancelled) return;
    $('#btn-stream-tick').textContent = '⏸ Pause Ledger Tick';
    state.stream.ticker = setInterval(() => {
      if (state.stream.cancelled || state.stream.nowSec >= state.stream.endSec) {
        stopTicker();
        return;
      }
      state.stream.nowSec = Math.min(state.stream.endSec, state.stream.nowSec + 5);
      renderStream();
    }, 650);
  });

  $('#btn-stream-withdraw').addEventListener('click', () => {
    if (state.stream.cancelled) return;
    const st = computeLinearVesting(state.stream);
    if (st.claimableStroops > 0) {
      state.stream.withdrawnStroops += st.claimableStroops;
      renderStream();
    }
  });

  $('#btn-stream-cancel').addEventListener('click', () => {
    if (state.stream.cancelled) return;
    stopTicker();
    const sim = computeStreamCancel(state.stream);
    state.stream.withdrawnStroops = sim.totalRecipientStroops;
    state.stream.cancelled = true;
    state.stream.cancelledAt = state.stream.nowSec;
    renderStream();
  });

  $('#btn-stream-reset').addEventListener('click', () => {
    stopTicker();
    const activePreset = $('[data-stream-preset].active')?.dataset.streamPreset || 'live20';
    state.stream = { ...STREAM_PRESETS[activePreset], cancelled: false, cancelledAt: null, ticker: null };
    renderStream();
  });

  // Escrow events
  $('#btn-escrow-dispute').addEventListener('click', () => {
    state.escrow.disputed = true;
    renderEscrow();
  });

  $('#arbiter-slider').addEventListener('input', (e) => {
    state.escrow.arbiterBps = Number(e.target.value);
    renderEscrow();
  });

  $('#btn-arbiter-resolve').addEventListener('click', () => {
    const total = state.escrow.milestones.reduce((a, m) => a + m.stroops, 0);
    const paidSum = state.escrow.milestones.filter((m) => m.paid).reduce((a, m) => a + m.stroops, 0);
    state.escrow.resolution = computeArbiterResolution(total, paidSum, state.escrow.arbiterBps);
    state.escrow.disputed = false;
    state.escrow.closed = true;
    renderEscrow();
  });

  $('#btn-escrow-reset').addEventListener('click', () => {
    state.escrow = {
      milestones: DEFAULT_MILESTONES.map((m) => ({ ...m })),
      disputed: false,
      closed: false,
      arbiterBps: 6000,
      resolution: null,
    };
    $('#arbiter-slider').value = '6000';
    renderEscrow();
  });

  // Split events
  $$('[data-split-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = SPLIT_PRESETS[btn.dataset.splitPreset];
      $$('[data-split-preset]').forEach((b) => b.classList.toggle('active', b === btn));
      state.split.totalStroops = p.totalStroops;
      state.split.recipients = p.recipients.map((r) => ({ ...r }));
      renderSplit();
    });
  });

  $('#split-total-input').addEventListener('input', (e) => {
    const parsed = Number(e.target.value);
    state.split.totalStroops = Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 0;
    updateSplitMetrics();
  });

  $('#btn-split-add').addEventListener('click', () => {
    if (state.split.recipients.length >= 8) return;
    state.split.recipients.push({ label: `Contributor ${state.split.recipients.length + 1}`, bps: 500 });
    renderSplit();
  });

  $('#btn-split-balance').addEventListener('click', () => {
    const n = state.split.recipients.length;
    if (n === 0) return;
    const base = Math.floor(10000 / n);
    let rem = 10000 - base * n;
    state.split.recipients.forEach((r, idx) => {
      r.bps = base + (idx === n - 1 ? rem : 0);
    });
    renderSplit();
  });

  $('#btn-ping-rpc').addEventListener('click', pingStellarRpc);
}

async function init() {
  wireEvents();
  renderStream();
  renderEscrow();
  renderSplit();
  try {
    const res = await fetch('./data/testnet.json');
    if (res.ok) {
      const proof = await res.json();
      renderProofData(proof);
    }
  } catch {
    $('#hdr-contract-short').textContent = 'Offline Preview';
  }
}

init();
