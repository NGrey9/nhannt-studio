// Pure SVG renderers for BlastGrid's Interactive Service Topology & Blast-Radius DAG
// and the Google SRE 30-Day Error Budget Burn-Down Chart.

const SVG_NS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}, text = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  if (text !== null) {
    node.textContent = String(text);
  }
  return node;
}

function statusPalette(blastStatus, isSpof) {
  switch (blastStatus) {
    case "outage":
      return { stroke: "#f43f5e", fill: "#3b0a18", badge: "#fda4af", dot: "#f43f5e", label: "OUTAGE" };
    case "impacted_outage":
      return { stroke: "#fb7185", fill: "#2e101c", badge: "#fecdd3", dot: "#fb7185", label: "BLAST DOWN" };
    case "degraded":
      return { stroke: "#f59e0b", fill: "#2d1b06", badge: "#fde68a", dot: "#f59e0b", label: "DEGRADED" };
    case "impacted_degraded":
      return { stroke: "#fbbf24", fill: "#231a0c", badge: "#fef08a", dot: "#fbbf24", label: "IMPACTED" };
    default:
      return isSpof
        ? { stroke: "#38bdf8", fill: "#0f1e35", badge: "#bae6fd", dot: "#38bdf8", label: "SPOF ×1" }
        : { stroke: "#10b981", fill: "#0c2220", badge: "#a7f3d0", dot: "#10b981", label: "HA ×2" };
  }
}

/**
 * Render interactive SVG Service Dependency & Blast-Radius Topology Graph.
 */
export function renderTopologySvg(container, analysis, selectedNodeId, onSelectNode) {
  container.replaceChildren();
  const width = 780;
  const height = 430;

  const svg = el("svg", {
    viewBox: `0 0 ${width} ${height}`,
    class: "topology-svg",
    role: "group",
    "aria-label": `${analysis.topologyName} interactive service dependency blast-radius graph`,
  });

  // Defs: subtle glow filter + arrowhead markers
  const defs = el("defs");
  const markerOk = el("marker", {
    id: "arrow-ok",
    viewBox: "0 0 10 10",
    refX: "8",
    refY: "5",
    markerWidth: "6",
    markerHeight: "6",
    orient: "auto-start-reverse",
  });
  markerOk.append(el("path", { d: "M 0 1.5 L 8.5 5 L 0 8.5 z", fill: "#476282" }));

  const markerWarn = el("marker", {
    id: "arrow-warn",
    viewBox: "0 0 10 10",
    refX: "8",
    refY: "5",
    markerWidth: "6",
    markerHeight: "6",
    orient: "auto-start-reverse",
  });
  markerWarn.append(el("path", { d: "M 0 1.5 L 8.5 5 L 0 8.5 z", fill: "#f59e0b" }));

  const markerDown = el("marker", {
    id: "arrow-down",
    viewBox: "0 0 10 10",
    refX: "8",
    refY: "5",
    markerWidth: "6",
    markerHeight: "6",
    orient: "auto-start-reverse",
  });
  markerDown.append(el("path", { d: "M 0 1.5 L 8.5 5 L 0 8.5 z", fill: "#f43f5e" }));

  defs.append(markerOk, markerWarn, markerDown);
  svg.append(defs);

  // Blueprint background grid
  const gridGroup = el("g", { class: "topo-grid" });
  for (let x = 30; x < width; x += 30) {
    gridGroup.append(el("line", { x1: x, y1: 0, x2: x, y2: height, stroke: "#17253d", "stroke-width": 1 }));
  }
  for (let y = 30; y < height; y += 30) {
    gridGroup.append(el("line", { x1: 0, y1: y, x2: width, y2: y, stroke: "#17253d", "stroke-width": 1 }));
  }
  svg.append(gridGroup);

  // Tier guide labels on left margin
  const tierLabels = ["T0 EDGE", "T1 GATE", "T2 CORE", "T3 DATA"];
  const tierY = [58, 152, 256, 364];
  const laneX = [175, 415, 650];

  tierLabels.forEach((lbl, idx) => {
    svg.append(
      el("text", {
        x: 16,
        y: tierY[idx] + 4,
        fill: "#64748b",
        "font-size": "10",
        "font-weight": "700",
        "letter-spacing": "0.08em",
        class: "mono",
      }, lbl),
    );
    svg.append(
      el("line", {
        x1: 76,
        y1: tierY[idx],
        x2: width - 16,
        y2: tierY[idx],
        stroke: "#1d304d",
        "stroke-dasharray": "3 5",
        "stroke-width": 1,
      }),
    );
  });

  // Compute node center coordinates
  const coords = new Map();
  const nodeW = 186;
  const nodeH = 62;
  for (const n of analysis.nodes) {
    const cx = laneX[Math.min(2, Math.max(0, n.lane))] ?? 415;
    const cy = tierY[Math.min(3, Math.max(0, n.tier))] ?? 200;
    coords.set(n.id, { cx, cy, node: n });
  }

  // Draw directed dependency edges (`from` calls `to`)
  const edgeGroup = el("g", { class: "topo-edges" });
  for (const edge of analysis.edges) {
    const a = coords.get(edge.from);
    const b = coords.get(edge.to);
    if (!a || !b) continue;

    const toStatus = b.node.blastStatus;
    const isDown = toStatus === "outage" || toStatus === "impacted_outage";
    const isWarn = toStatus === "degraded" || toStatus === "impacted_degraded";
    const stroke = isDown ? "#f43f5e" : isWarn ? "#f59e0b" : "#3b5678";
    const marker = isDown ? "url(#arrow-down)" : isWarn ? "url(#arrow-warn)" : "url(#arrow-ok)";

    const startY = a.cy + nodeH / 2;
    const endY = b.cy - nodeH / 2 - 4;
    const midY = (startY + endY) / 2;
    const pathD = a.cx === b.cx
      ? `M ${a.cx} ${startY} L ${b.cx} ${endY}`
      : `M ${a.cx} ${startY} C ${a.cx} ${midY}, ${b.cx} ${midY}, ${b.cx} ${endY}`;

    edgeGroup.append(
      el("path", {
        d: pathD,
        fill: "none",
        stroke,
        "stroke-width": isDown || isWarn ? 2.4 : 1.6,
        "stroke-dasharray": isDown || isWarn ? "6 4" : "none",
        "marker-end": marker,
        opacity: isDown || isWarn ? 0.95 : 0.72,
      }),
    );
  }
  svg.append(edgeGroup);

  // Draw clickable service nodes
  const nodeGroup = el("g", { class: "topo-nodes" });
  for (const n of analysis.nodes) {
    const pos = coords.get(n.id);
    if (!pos) continue;
    const pal = statusPalette(n.blastStatus, n.isSpof);
    const isSelected = n.id === selectedNodeId;
    const x = pos.cx - nodeW / 2;
    const y = pos.cy - nodeH / 2;

    const g = el("g", {
      class: `topo-node ${isSelected ? "is-selected" : ""}`,
      tabindex: "0",
      role: "button",
      "aria-label": `${n.name}, ${n.effectiveAvailabilityPct.toFixed(3)} percent availability, ${pal.label}`,
      "data-node-id": n.id,
    });

    if (isSelected) {
      g.append(
        el("rect", {
          x: x - 4,
          y: y - 4,
          width: nodeW + 8,
          height: nodeH + 8,
          rx: 12,
          fill: "none",
          stroke: "#22d3ee",
          "stroke-width": 2,
          "stroke-dasharray": "5 3",
          opacity: 0.92,
        }),
      );
    }

    g.append(
      el("rect", {
        x,
        y,
        width: nodeW,
        height: nodeH,
        rx: 9,
        fill: pal.fill,
        stroke: pal.stroke,
        "stroke-width": isSelected ? 2.2 : 1.5,
      }),
    );

    // Status dot + Service Name
    g.append(el("circle", { cx: x + 15, cy: y + 20, r: 4.5, fill: pal.dot }));
    g.append(
      el("text", {
        x: x + 26,
        y: y + 24,
        fill: "#f8fafc",
        "font-size": "12.5",
        "font-weight": "700",
      }, n.name),
    );

    // Bottom metrics line: Availability + Latency + Replicas tag
    const availStr = n.effectiveAvailabilityPct === 0
      ? "0.000%"
      : n.effectiveAvailabilityPct >= 99.9999
        ? "99.9999%"
        : `${n.effectiveAvailabilityPct.toFixed(n.effectiveAvailabilityPct >= 99.99 ? 4 : 3)}%`;
    g.append(
      el("text", {
        x: x + 12,
        y: y + 47,
        fill: pal.badge,
        "font-size": "11",
        "font-weight": "600",
        class: "mono",
      }, `${availStr} · ${n.effectiveLatencyMs}ms`),
    );

    // Right status pill
    const pillText = !n.critical ? "NON-CRIT" : pal.label;
    g.append(
      el("text", {
        x: x + nodeW - 10,
        y: y + 47,
        "text-anchor": "end",
        fill: pal.badge,
        "font-size": "9.5",
        "font-weight": "700",
        class: "mono",
      }, pillText),
    );

    g.addEventListener("click", () => onSelectNode(n.id));
    g.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        onSelectNode(n.id);
      }
    });
    nodeGroup.append(g);
  }
  svg.append(nodeGroup);
  container.append(svg);
}

/**
 * Render crisp SVG 30-Day Error Budget Burn-Down & Google SRE MWMBR Threshold Chart.
 */
export function renderBurnChartSvg(container, sloBudget) {
  container.replaceChildren();
  const width = 560;
  const height = 196;
  const padL = 44;
  const padR = 20;
  const padT = 30;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const days = sloBudget.windowDays || 30;

  const xOf = (day) => padL + (day / days) * plotW;
  const yOf = (pct) => padT + ((100 - pct) / 100) * plotH;

  const svg = el("svg", {
    viewBox: `0 0 ${width} ${height}`,
    class: "burn-svg",
    role: "img",
    "aria-label": `30-day error budget burn-down chart at ${sloBudget.burnRate}x burn rate`,
  });

  // Horizontal grid lines (100%, 50%, 0%)
  for (const pct of [100, 50, 0]) {
    const y = yOf(pct);
    svg.append(
      el("line", {
        x1: padL,
        y1: y,
        x2: width - padR,
        y2: y,
        stroke: pct === 0 ? "#cbd5e1" : "#e2e8f0",
        "stroke-width": 1,
        "stroke-dasharray": pct === 50 ? "4 4" : "none",
      }),
    );
    svg.append(
      el("text", {
        x: padL - 8,
        y: y + 4,
        "text-anchor": "end",
        fill: "#64748b",
        "font-size": "10",
        class: "mono",
      }, `${pct}%`),
    );
  }

  // X-axis day ticks
  for (const d of [0, 5, 10, 15, 20, 25, days]) {
    if (d > days) continue;
    const x = xOf(d);
    svg.append(
      el("text", {
        x,
        y: height - 9,
        "text-anchor": "middle",
        fill: "#64748b",
        "font-size": "10",
        class: "mono",
      }, `D${d}`),
    );
  }

  // 1.0x nominal linear budget guide (dashed slate)
  svg.append(
    el("line", {
      x1: xOf(0),
      y1: yOf(100),
      x2: xOf(days),
      y2: yOf(0),
      stroke: "#94a3b8",
      "stroke-width": 1.4,
      "stroke-dasharray": "5 4",
    }),
  );

  // Projected burn curve from burnSeries
  const pts = sloBudget.burnSeries.map((pt) => `${xOf(pt.day).toFixed(1)},${yOf(pt.remainingPct).toFixed(1)}`);
  const isDanger = sloBudget.burnRate >= 6;
  const isWarn = sloBudget.burnRate >= 1 && !isDanger;
  const lineColor = isDanger ? "#dc2626" : isWarn ? "#d97706" : "#0e7490";
  const areaFill = isDanger ? "rgba(220, 38, 38, 0.12)" : isWarn ? "rgba(217, 119, 6, 0.12)" : "rgba(14, 116, 144, 0.12)";

  const areaPts = [
    `${xOf(0).toFixed(1)},${yOf(0).toFixed(1)}`,
    ...pts,
    `${xOf(days).toFixed(1)},${yOf(0).toFixed(1)}`,
  ].join(" ");
  svg.append(el("polygon", { points: areaPts, fill: areaFill }));
  svg.append(
    el("polyline", {
      points: pts.join(" "),
      fill: "none",
      stroke: lineColor,
      "stroke-width": 2.6,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }),
  );

  // Clean top legend strip (zero collision with plotted curves)
  const legendY = 14;
  svg.append(
    el("line", {
      x1: padL,
      y1: legendY - 3,
      x2: padL + 18,
      y2: legendY - 3,
      stroke: "#94a3b8",
      "stroke-width": 1.6,
      "stroke-dasharray": "4 3",
    }),
  );
  svg.append(
    el("text", {
      x: padL + 24,
      y: legendY,
      fill: "#64748b",
      "font-size": "10",
      "font-weight": "600",
      class: "mono",
    }, "1.0× nominal budget"),
  );

  const statusText = sloBudget.burnRate > 1 && sloBudget.hoursToExhaustion !== null
    ? (sloBudget.hoursToExhaustion < 48
        ? `Exhausts in ${sloBudget.hoursToExhaustion.toFixed(1)}h (${sloBudget.burnRate}× burn)`
        : `Exhausts Day ${(sloBudget.hoursToExhaustion / 24).toFixed(1)} (${sloBudget.burnRate}× burn)`)
    : `${sloBudget.budgetRemainingAtWindowEndPct}% remaining @ D${days} (${sloBudget.burnRate}×)`;

  svg.append(
    el("text", {
      x: width - padR,
      y: legendY,
      "text-anchor": "end",
      fill: lineColor,
      "font-size": "10.5",
      "font-weight": "700",
      class: "mono",
    }, statusText),
  );

  if (sloBudget.burnRate > 1 && sloBudget.hoursToExhaustion !== null) {
    const exhaustDay = Math.min(days, sloBudget.hoursToExhaustion / 24);
    svg.append(el("circle", { cx: xOf(exhaustDay), cy: yOf(0), r: 4.5, fill: lineColor }));
  }

  container.append(svg);
}
