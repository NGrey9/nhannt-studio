// FinLedger Guard — Swiss Institutional SVG FX Spread Waterfall & Compliance Arc Visualizers.

export function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function fmtUsd(n) {
  return `$${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Render a crisp horizontal Swiss Ledger FX Spread & Reconciliation Bar Chart SVG.
 */
export function renderFxWaterfallSvg(recon) {
  const W = 680;
  const rowH = 52;
  const padT = 36;
  const padB = 20;
  const H = padT + recon.lines.length * rowH + padB;
  const barStart = 186;
  const barMaxW = 340;
  const maxUsd = Math.max(...recon.lines.map((l) => l.invoicedUsd), 10000);

  const rows = recon.lines.map((line, i) => {
    const y = padT + i * rowH;
    const totalW = Math.max(18, (line.invoicedUsd / maxUsd) * barMaxW);
    const fxW = Math.max(4, (line.fxSpreadUsd / Math.max(1, line.invoicedUsd)) * totalW * 7); // magnified spread callout cap
    const cappedFxW = Math.min(totalW * 0.32, fxW);
    const isHold = line.sanctionsStatus === "HOLD";
    const isHedged = line.rail === "local_hedge_lock";
    const mainFill = isHold ? "#BE123C" : isHedged ? "#0B5E44" : "#1E3A34";
    const spreadFill = isHedged ? "#10B981" : "#D97706";

    return `
      <g transform="translate(0, ${y})">
        <line x1="14" y1="${rowH - 4}" x2="${W - 14}" y2="${rowH - 4}" stroke="#E5E7EB" stroke-width="1" />
        <text x="16" y="18" fill="#0F241D" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700">${esc(line.id)}</text>
        <text x="16" y="34" fill="#52605A" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5">${esc(line.currency)} · ${esc(line.corridor)}${isHold ? " · HOLD" : ""}</text>

        <rect x="${barStart}" y="11" width="${totalW.toFixed(1)}" height="22" rx="4" fill="${mainFill}" opacity="0.92" />
        <rect x="${(barStart + totalW - cappedFxW).toFixed(1)}" y="11" width="${cappedFxW.toFixed(1)}" height="22" rx="3" fill="${spreadFill}" />

        <text x="${(barStart + barMaxW + 14).toFixed(1)}" y="19" fill="#0F241D" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">${esc(fmtUsd(line.invoicedUsd))}</text>
        <text x="${(barStart + barMaxW + 14).toFixed(1)}" y="34" fill="${isHedged ? "#0B5E44" : "#B45309"}" font-family="JetBrains Mono, monospace" font-size="10">${line.appliedBps} bps (${esc(fmtUsd(line.fxSpreadUsd))})</text>
      </g>
    `;
  }).join("");

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Multi-currency FX spread waterfall for ${esc(recon.batchName)}">
      <rect width="${W}" height="${H}" fill="#FFFFFF" />
      <text x="16" y="20" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">INVOICE / CORRIDOR</text>
      <text x="${barStart}" y="20" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">USD EQUIVALENT &amp; FX SPREAD LEAKAGE</text>
      <text x="${barStart + barMaxW + 14}" y="20" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">GROSS / SPREAD</text>
      ${rows}
    </svg>
  `;
}

export function renderComplianceArcSvg(score) {
  const s = Math.max(0, Math.min(100, Number(score) || 0));
  const r = 42;
  const cx = 56;
  const cy = 56;
  const circ = 2 * Math.PI * r;
  const arc = circ * 0.75;
  const filled = arc * (s / 100);
  const stroke = s >= 85 ? "#0B5E44" : s >= 68 ? "#B45309" : "#BE123C";

  return `
    <svg width="112" height="102" viewBox="0 0 112 102" role="img" aria-label="Treasury compliance score ${s} out of 100">
      <g transform="rotate(135 ${cx} ${cy})">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#E5E7EB" stroke-width="8"
          stroke-dasharray="${arc.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" />
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="8"
          stroke-dasharray="${filled.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" />
      </g>
      <text x="${cx}" y="55" text-anchor="middle" fill="#0F241D" font-family="Newsreader, Georgia, serif" font-size="27" font-weight="700">${s}</text>
      <text x="${cx}" y="71" text-anchor="middle" fill="#52605A" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600">AUDIT SCORE</text>
    </svg>
  `;
}
