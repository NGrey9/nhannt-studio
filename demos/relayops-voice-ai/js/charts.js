// Pure SVG Live p99 Latency Sparkline & ConversationRelay Audio State Waveform.

const SVG_NS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}, text = null) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (text !== null) n.textContent = String(text);
  return n;
}

export function renderLatencySparklineSvg(container, series, severity) {
  container.replaceChildren();
  const width = 560;
  const height = 148;
  const padL = 48;
  const padR = 16;
  const padT = 22;
  const padB = 24;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const pts = Array.isArray(series) && series.length > 0 ? series : [200, 2480];
  const maxVal = Math.max(500, ...pts);
  const strokeCol = severity === "RESOLVED" ? "#10b981" : severity === "MITIGATED" ? "#38bdf8" : "#f43f5e";

  const svg = el("svg", {
    viewBox: `0 0 ${width} ${height}`,
    class: "spark-svg",
    role: "img",
    "aria-label": `checkout-api p99 latency telemetry, current ${pts[pts.length - 1]} milliseconds`,
  });

  // SLO ceiling line (300ms target)
  const sloY = padT + plotH - Math.min(plotH, (300 / maxVal) * plotH);

  // Horizontal gridlines
  for (const frac of [1, 0.5, 0]) {
    const y = padT + (1 - frac) * plotH;
    const label = `${Math.round(maxVal * frac)}ms`;
    svg.append(
      el("line", {
        x1: padL,
        y1: y.toFixed(1),
        x2: width - padR,
        y2: y.toFixed(1),
        stroke: frac === 0 ? "#2a3b58" : "#172235",
        "stroke-width": 1,
      }),
    );
    svg.append(
      el("text", {
        x: padL - 7,
        y: (y + 3.5).toFixed(1),
        "text-anchor": "end",
        fill: "#94a3b8",
        "font-size": "9",
        class: "mono",
      }, label),
    );
  }

  // Dashed 300ms SLO threshold
  svg.append(
    el("line", {
      x1: padL,
      y1: sloY.toFixed(1),
      x2: width - padR,
      y2: sloY.toFixed(1),
      stroke: "rgba(16, 185, 129, 0.65)",
      "stroke-width": 1,
      "stroke-dasharray": "4 3",
    }),
  );
  svg.append(
    el("text", {
      x: width - padR - 4,
      y: Math.max(padT + 10, sloY - 4).toFixed(1),
      "text-anchor": "end",
      fill: "#34d399",
      "font-size": "8.8",
      "font-weight": "700",
      class: "mono",
    }, "SLO 300ms"),
  );

  // Header metadata
  svg.append(
    el("text", { x: padL, y: 13, fill: "#94a3b8", "font-size": "9.5", "font-weight": "600", class: "mono" }, "checkout-api tail latency (p99 ms)"),
  );
  svg.append(
    el("text", {
      x: width - padR,
      y: 13,
      "text-anchor": "end",
      fill: strokeCol,
      "font-size": "9.8",
      "font-weight": "700",
      class: "mono",
    }, `NOW: ${pts[pts.length - 1].toLocaleString("en-US")}ms · ${severity}`),
  );

  const coords = pts.map((v, i) => {
    const x = padL + (pts.length === 1 ? plotW : (i / (pts.length - 1)) * plotW);
    const y = padT + plotH - (Math.max(0, v) / maxVal) * plotH;
    return [x, y];
  });

  // Area polygon
  const areaPoints = [
    `${padL},${padT + plotH}`,
    ...coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`),
    `${coords[coords.length - 1][0].toFixed(1)},${padT + plotH}`,
  ].join(" ");

  svg.append(
    el("polygon", {
      points: areaPoints,
      fill: severity === "RESOLVED" ? "rgba(16,185,129,0.14)" : severity === "MITIGATED" ? "rgba(56,189,248,0.14)" : "rgba(244,63,94,0.15)",
    }),
  );

  svg.append(
    el("polyline", {
      points: coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" "),
      fill: "none",
      stroke: strokeCol,
      "stroke-width": 2.4,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }),
  );

  // Terminal live marker dot
  const [lx, ly] = coords[coords.length - 1];
  svg.append(el("circle", { cx: lx.toFixed(1), cy: ly.toFixed(1), r: 4.2, fill: strokeCol }));
  svg.append(el("circle", { cx: lx.toFixed(1), cy: ly.toFixed(1), r: 8, fill: strokeCol, opacity: 0.22 }));

  svg.append(el("text", { x: padL, y: height - 7, fill: "#64748b", "font-size": "9", class: "mono" }, "T-7m (pre-deploy)"));
  svg.append(el("text", { x: width - padR, y: height - 7, "text-anchor": "end", fill: "#64748b", "font-size": "9", class: "mono" }, "Live Telemetry"));

  container.append(svg);
}
