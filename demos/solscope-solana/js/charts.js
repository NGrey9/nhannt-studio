// Pure SVG data visualizations for SolScope:
// 1. Deterministic 0-100 Safety Score Arc Gauge + Extension Pill Matrix
// 2. Live Solana Recent-Slot Priority Fee Bar Chart

const SVG_NS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}, text = null) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (text !== null) n.textContent = String(text);
  return n;
}

export function renderScoreGaugeSvg(container, score, verdict) {
  container.replaceChildren();
  const size = 168;
  const cx = 84;
  const cy = 84;
  const r = 64;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, Number(score) || 0)) / 100;
  const strokeColor =
    verdict === "CRITICAL CONTROLS"
      ? "#f43f5e"
      : score >= 82
        ? "#14f195"
        : score >= 62
          ? "#f59e0b"
          : "#fb7185";

  const svg = el("svg", {
    viewBox: `0 0 ${size} ${size}`,
    class: "gauge-svg",
    role: "img",
    "aria-label": `Deterministic safety score ${score} out of 100, verdict ${verdict}`,
  });

  // Track ring
  svg.append(
    el("circle", {
      cx,
      cy,
      r,
      fill: "none",
      stroke: "#18253d",
      "stroke-width": 11,
    }),
  );

  // Score arc
  svg.append(
    el("circle", {
      cx,
      cy,
      r,
      fill: "none",
      stroke: strokeColor,
      "stroke-width": 11,
      "stroke-linecap": "round",
      "stroke-dasharray": `${(circ * pct).toFixed(2)} ${circ.toFixed(2)}`,
      transform: `rotate(-90 ${cx} ${cy})`,
    }),
  );

  // Inner subtle ring
  svg.append(
    el("circle", {
      cx,
      cy,
      r: 50,
      fill: "rgba(11, 18, 34, 0.7)",
      stroke: "#1f3252",
      "stroke-width": 1,
    }),
  );

  svg.append(
    el("text", {
      x: cx,
      y: cy + 4,
      "text-anchor": "middle",
      fill: "#f8fafc",
      "font-size": "32",
      "font-weight": "700",
      class: "mono",
    }, String(score)),
  );

  svg.append(
    el("text", {
      x: cx,
      y: cy + 23,
      "text-anchor": "middle",
      fill: "#94a3b8",
      "font-size": "10",
      "font-weight": "700",
      "letter-spacing": "0.08em",
      class: "mono",
    }, "/ 100 SCORE"),
  );

  container.append(svg);
}

export function renderPriorityFeeChartSvg(container, summary, scopeLabel = "") {
  container.replaceChildren();
  const width = 680;
  const height = 210;
  const padL = 56;
  const padR = 18;
  const padT = 28;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const series = summary.recentSeries || [];
  const seriesMax = series.reduce((m, pt) => Math.max(m, pt.fee || 0), 0);
  const topPow = Math.max(4, Math.ceil(Math.log10(Math.max(1000, seriesMax) + 1)));
  const yToPx = (fee) => {
    if (!fee || fee <= 0) return padT + plotH;
    const norm = Math.min(1, Math.log10(fee + 1) / topPow);
    return padT + plotH - norm * plotH;
  };

  const svg = el("svg", {
    viewBox: `0 0 ${width} ${height}`,
    class: "fee-svg",
    role: "img",
    "aria-label": `Recent Solana slot prioritization fees on log10 scale, p90 ${summary.p90} micro-lamports per compute unit`,
  });

  // Honest log10 decade gridlines (0, 1k, 10k, 100k, 1M, ...)
  const gridTicks = [0];
  for (let p = 3; p <= topPow; p += 1) gridTicks.push(10 ** p);
  for (const val of gridTicks) {
    const y = yToPx(val);
    svg.append(
      el("line", {
        x1: padL,
        y1: y.toFixed(1),
        x2: width - padR,
        y2: y.toFixed(1),
        stroke: val === 0 ? "#2a3e60" : "#16243d",
        "stroke-width": 1,
      }),
    );
    const fmtAxis =
      val === 0
        ? "0"
        : val >= 1_000_000
          ? `${val / 1_000_000}M`
          : `${val / 1000}k`;
    svg.append(
      el("text", {
        x: padL - 8,
        y: (y + 3.5).toFixed(1),
        "text-anchor": "end",
        fill: "#94a3b8",
        "font-size": "9.5",
        class: "mono",
      }, fmtAxis),
    );
  }

  // Top legend header
  const leftMeta = scopeLabel
    ? `µL/CU (log₁₀) · ${scopeLabel} (${summary.nonZeroSlots}/${summary.sampleSlots} active)`
    : `micro-lamports / CU log₁₀ (${series.length} recent live slots)`;
  svg.append(
    el("text", {
      x: padL,
      y: 15,
      fill: "#94a3b8",
      "font-size": "9.8",
      "font-weight": "600",
      class: "mono",
    }, leftMeta),
  );
  svg.append(
    el("text", {
      x: width - padR,
      y: 15,
      "text-anchor": "end",
      fill: "#14f195",
      "font-size": "9.8",
      "font-weight": "700",
      class: "mono",
    }, `p50: ${summary.p50.toLocaleString("en-US")} · p90: ${summary.p90.toLocaleString("en-US")} · max: ${summary.max.toLocaleString("en-US")}`),
  );

  // Dashed p90 reference guide when non-zero
  if (summary.p90 > 0) {
    const p90Y = yToPx(summary.p90);
    svg.append(
      el("line", {
        x1: padL,
        y1: p90Y.toFixed(1),
        x2: width - padR,
        y2: p90Y.toFixed(1),
        stroke: "rgba(245, 158, 11, 0.7)",
        "stroke-width": 1.1,
        "stroke-dasharray": "4 3",
      }),
    );
    svg.append(
      el("text", {
        x: width - padR - 4,
        y: Math.max(padT + 10, p90Y - 4).toFixed(1),
        "text-anchor": "end",
        fill: "#fbbf24",
        "font-size": "8.8",
        "font-weight": "700",
        class: "mono",
      }, `p90 ${summary.p90.toLocaleString("en-US")}`),
    );
  }

  if (series.length > 0) {
    const gap = 2;
    const barW = Math.max(3, (plotW - gap * series.length) / series.length);
    series.forEach((pt, idx) => {
      const topY = pt.fee > 0 ? yToPx(pt.fee) : padT + plotH - 2;
      const h = Math.max(pt.fee > 0 ? 4 : 2, padT + plotH - topY);
      const x = padL + idx * (barW + gap);
      const y = padT + plotH - h;
      const fill = pt.fee >= summary.p90 && pt.fee > 0 ? "#f59e0b" : pt.fee > 0 ? "#14f195" : "#243a5e";
      svg.append(
        el("rect", {
          x: x.toFixed(1),
          y: y.toFixed(1),
          width: barW.toFixed(1),
          height: h.toFixed(1),
          rx: 2,
          fill,
        }),
      );
    });

    const firstSlot = series[0].slot;
    const lastSlot = series[series.length - 1].slot;
    svg.append(
      el("text", { x: padL, y: height - 9, fill: "#64748b", "font-size": "9.5", class: "mono" }, `Slot #${firstSlot.toLocaleString("en-US")}`),
    );
    svg.append(
      el("text", { x: width - padR, y: height - 9, "text-anchor": "end", fill: "#64748b", "font-size": "9.5", class: "mono" }, `Slot #${lastSlot.toLocaleString("en-US")}`),
    );
  }

  container.append(svg);
}
