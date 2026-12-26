// BlastGrid SRE Engine — Pure deterministic service-topology composite availability,
// blast-radius propagation, SPOF remediation ranking, and Google SRE Multi-Window
// Multi-Burn-Rate (MWMBR) error-budget calculations.
// Zero external dependencies; runs identically in browsers and Node.js.

export const MINUTES_PER_DAY = 1440;

export const GOOGLE_SRE_MWMBR_TIERS = Object.freeze([
  {
    id: "page_critical",
    severity: "page",
    label: "Page Critical (Fast Burn)",
    longWindow: "1h",
    longHours: 1,
    shortWindow: "5m",
    burnRate: 14.4,
    budgetConsumedPct: 2,
    exhaustionHours: 50,
  },
  {
    id: "page_high",
    severity: "page",
    label: "Page High (Sustained Burn)",
    longWindow: "6h",
    longHours: 6,
    shortWindow: "30m",
    burnRate: 6.0,
    budgetConsumedPct: 5,
    exhaustionHours: 120,
  },
  {
    id: "ticket_warn",
    severity: "ticket",
    label: "Ticket Warn (Medium Burn)",
    longWindow: "24h",
    longHours: 24,
    shortWindow: "2h",
    burnRate: 3.0,
    budgetConsumedPct: 10,
    exhaustionHours: 240,
  },
  {
    id: "ticket_slow",
    severity: "ticket",
    label: "Ticket Slow (Budget Drift)",
    longWindow: "3d",
    longHours: 72,
    shortWindow: "6h",
    burnRate: 1.0,
    budgetConsumedPct: 10,
    exhaustionHours: 720,
  },
]);

export function clamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function roundTo(value, decimals = 4) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round(n * factor) / factor;
}

export function formatAvailPct(pct, decimals = 4) {
  const n = Number(pct);
  if (!Number.isFinite(n) || n <= 0) return "0.000%";
  if (n >= 99.9999) return "99.9999%";
  if (n >= 99.99) return `${n.toFixed(Math.min(4, decimals))}%`;
  return `${n.toFixed(Math.min(3, decimals))}%`;
}

/**
 * Compute effective availability fraction [0, 1] of one node given its base availability,
 * Active-Active replica count, and active fault injection state.
 */
export function effectiveNodeAvailability(node) {
  const fault = node.fault || "healthy";
  if (fault === "outage") {
    return 0;
  }
  if (fault === "degraded") {
    const degPct = clamp(
      node.degradedAvailabilityPct !== undefined ? node.degradedAvailabilityPct : 98.5,
      0,
      99.999,
    );
    return degPct / 100;
  }
  const baseFrac = clamp(node.availabilityPct, 0, 100) / 100;
  const replicas = Math.max(1, Math.min(5, Math.round(Number(node.replicas) || 1)));
  if (replicas === 1) {
    return baseFrac;
  }
  // Independent parallel Active-Active failover: A_parallel = 1 - (1 - a)^k
  return 1 - Math.pow(1 - baseFrac, replicas);
}

export function effectiveNodeLatencyMs(node) {
  const base = Math.max(1, Number(node.latencyMs) || 10);
  const fault = node.fault || "healthy";
  if (fault === "outage") return base + 1500;
  if (fault === "degraded") return Math.round(base * 2.4 + 140);
  return base;
}

/**
 * Analyze a service dependency DAG for composite availability, blast radius,
 * critical-path tail latency, and ranked SPOF remediation gains.
 */
export function analyzeTopology(topology, targetSloPct = 99.9, windowDays = 30) {
  if (!topology || !Array.isArray(topology.nodes) || topology.nodes.length === 0) {
    return {
      ok: false,
      reason: "Topology must contain a non-empty nodes array.",
    };
  }
  const safeTarget = clamp(targetSloPct, 90, 99.999);
  const safeWindowDays = clamp(Math.round(Number(windowDays) || 30), 1, 365);
  const nodeMap = new Map();
  for (const raw of topology.nodes) {
    if (!raw || typeof raw.id !== "string" || !raw.id.trim()) {
      return { ok: false, reason: "Every topology node must have a non-empty string id." };
    }
    if (nodeMap.has(raw.id)) {
      return { ok: false, reason: `Duplicate node id "${raw.id}" in topology.` };
    }
    nodeMap.set(raw.id, {
      id: raw.id,
      name: String(raw.name || raw.id),
      tier: Number.isFinite(Number(raw.tier)) ? Number(raw.tier) : 0,
      lane: Number.isFinite(Number(raw.lane)) ? Number(raw.lane) : 0,
      availabilityPct: clamp(raw.availabilityPct ?? 99.9, 0, 100),
      latencyMs: Math.max(1, Number(raw.latencyMs) || 20),
      replicas: Math.max(1, Math.min(5, Math.round(Number(raw.replicas) || 1))),
      critical: raw.critical !== false,
      role: String(raw.role || "Service component"),
      fault: raw.fault === "degraded" || raw.fault === "outage" ? raw.fault : "healthy",
      degradedAvailabilityPct: clamp(raw.degradedAvailabilityPct ?? 98.5, 0, 99.999),
    });
  }

  const edges = [];
  const depsOf = new Map(); // node -> [dependencies]
  const callersOf = new Map(); // dependency -> [upstream callers]
  for (const id of nodeMap.keys()) {
    depsOf.set(id, []);
    callersOf.set(id, []);
  }
  for (const edge of Array.isArray(topology.edges) ? topology.edges : []) {
    if (!edge || !nodeMap.has(edge.from) || !nodeMap.has(edge.to) || edge.from === edge.to) {
      continue;
    }
    edges.push({ from: edge.from, to: edge.to });
    depsOf.get(edge.from).push(edge.to);
    callersOf.get(edge.to).push(edge.from);
  }

  // Detect cycles safely using Kahn's algorithm
  const inDeg = new Map();
  for (const id of nodeMap.keys()) inDeg.set(id, 0);
  for (const e of edges) inDeg.set(e.to, (inDeg.get(e.to) || 0) + 1);
  const queue = [];
  for (const [id, deg] of inDeg.entries()) {
    if (deg === 0) queue.push(id);
  }
  const topoOrder = [];
  while (queue.length > 0) {
    const cur = queue.shift();
    topoOrder.push(cur);
    for (const dep of depsOf.get(cur) || []) {
      const next = (inDeg.get(dep) || 1) - 1;
      inDeg.set(dep, next);
      if (next === 0) queue.push(dep);
    }
  }
  const hasCycle = topoOrder.length !== nodeMap.size;

  // Blast radius propagation: reverse BFS from every faulted node (degraded or outage)
  const faultedIds = [];
  const blastStatus = new Map(); // id -> "healthy" | "degraded" | "outage" | "impacted_degraded" | "impacted_outage"
  for (const node of nodeMap.values()) {
    blastStatus.set(node.id, node.fault);
    if (node.fault !== "healthy") {
      faultedIds.push(node.id);
    }
  }

  const blastQueue = [...faultedIds];
  while (blastQueue.length > 0) {
    const cur = blastQueue.shift();
    const curNode = nodeMap.get(cur);
    const curState = blastStatus.get(cur);
    const isHardOutage = curState === "outage" || curState === "impacted_outage";
    // Non-critical leaf degradation does not take down critical upstream callers
    if (curNode && !curNode.critical) continue;
    for (const caller of callersOf.get(cur) || []) {
      const prev = blastStatus.get(caller);
      const nextImpact = isHardOutage ? "impacted_outage" : "impacted_degraded";
      const rank = {
        healthy: 0,
        impacted_degraded: 1,
        degraded: 2,
        impacted_outage: 3,
        outage: 4,
      };
      if (rank[nextImpact] > rank[prev]) {
        blastStatus.set(caller, nextImpact);
        blastQueue.push(caller);
      }
    }
  }

  // Composite critical availability: product of effective availability across all critical nodes
  let compositeFrac = 1;
  const nodeReports = [];
  for (const node of nodeMap.values()) {
    const effFrac = effectiveNodeAvailability(node);
    const effPct = effFrac > 0 && effFrac < 1 ? Math.min(99.9999, roundTo(effFrac * 100, 4)) : roundTo(effFrac * 100, 4);
    const effLat = effectiveNodeLatencyMs(node);
    if (node.critical) {
      compositeFrac *= effFrac;
    }
    const status = blastStatus.get(node.id) || "healthy";
    nodeReports.push({
      ...node,
      effectiveAvailabilityPct: effPct,
      effectiveLatencyMs: effLat,
      blastStatus: status,
      isSpof: node.critical && node.replicas === 1,
      upstreamDependents: countTransitiveCallers(node.id, callersOf),
    });
  }

  // Critical-path tail latency (longest latency path through critical nodes)
  const memoLat = new Map();
  const visiting = new Set();
  function longestPathMs(id) {
    if (memoLat.has(id)) return memoLat.get(id);
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const node = nodeMap.get(id);
    const selfLat = effectiveNodeLatencyMs(node);
    let maxChild = 0;
    for (const dep of depsOf.get(id) || []) {
      const depNode = nodeMap.get(dep);
      if (depNode && depNode.critical) {
        maxChild = Math.max(maxChild, longestPathMs(dep));
      }
    }
    visiting.delete(id);
    const total = selfLat + maxChild;
    memoLat.set(id, total);
    return total;
  }

  let criticalPathLatencyMs = 0;
  for (const node of nodeMap.values()) {
    if (node.critical) {
      criticalPathLatencyMs = Math.max(criticalPathLatencyMs, longestPathMs(node.id));
    }
  }

  const compositeAvailabilityPct = roundTo(compositeFrac * 100, 4);
  const windowMinutes = safeWindowDays * MINUTES_PER_DAY;
  const projectedDowntimeMin = roundTo(windowMinutes * (1 - compositeFrac), 2);
  const sloCompliant = compositeAvailabilityPct >= safeTarget;
  const sloGapPct = roundTo(compositeAvailabilityPct - safeTarget, 4);

  // Rank SPOF remediations: compute exact composite availability gain if upgraded to Active-Active x2
  const spofRecommendations = [];
  for (const nr of nodeReports) {
    if (!nr.isSpof) continue;
    let healthyBaselineFrac = 1;
    let upgradedFrac = 1;
    for (const other of nodeMap.values()) {
      if (!other.critical) continue;
      const baseEff = effectiveNodeAvailability(other);
      healthyBaselineFrac *= baseEff;
      if (other.id === nr.id) {
        const upgNode = { ...other, replicas: 2, fault: "healthy" };
        upgradedFrac *= effectiveNodeAvailability(upgNode);
      } else {
        upgradedFrac *= baseEff;
      }
    }
    const deltaAvailabilityPct = roundTo((upgradedFrac - healthyBaselineFrac) * 100, 4);
    const savedMinutes = roundTo(windowMinutes * (upgradedFrac - healthyBaselineFrac), 2);
      const rawUpPct = (1 - Math.pow(1 - nr.availabilityPct / 100, 2)) * 100;
      const upgradedAvailabilityPct = rawUpPct < 100 ? Math.min(99.9999, roundTo(rawUpPct, 4)) : 99.9999;
      spofRecommendations.push({
      nodeId: nr.id,
      nodeName: nr.name,
      role: nr.role,
      currentAvailabilityPct: nr.effectiveAvailabilityPct,
      upgradedAvailabilityPct,
      compositeAfterUpgradePct: roundTo(upgradedFrac * 100, 4),
      deltaAvailabilityPct,
      savedDowntimeMinPerWindow: savedMinutes,
      upstreamDependents: nr.upstreamDependents,
      fault: nr.fault,
    });
  }
  spofRecommendations.sort(
    (a, b) =>
      b.deltaAvailabilityPct - a.deltaAvailabilityPct ||
      b.upstreamDependents - a.upstreamDependents,
  );

  const affectedNodes = nodeReports.filter((n) => n.blastStatus !== "healthy");
  const budget = computeSloBudget({
    targetSloPct: safeTarget,
    windowDays: safeWindowDays,
    observedAvailabilityPct: compositeAvailabilityPct,
  });

  return {
    ok: true,
    topologyId: topology.id || "custom",
    topologyName: topology.name || "Custom Topology",
    hasCycle,
    nodeCount: nodeReports.length,
    criticalNodeCount: nodeReports.filter((n) => n.critical).length,
    spofCount: spofRecommendations.length,
    faultedNodeIds: faultedIds,
    blastRadiusCount: affectedNodes.length,
    blastRadiusNodeIds: affectedNodes.map((n) => n.id),
    targetSloPct: safeTarget,
    compositeAvailabilityPct,
    sloCompliant,
    sloGapPct,
    projectedDowntimeMin,
    criticalPathLatencyMs,
    windowDays: safeWindowDays,
    nodes: nodeReports,
    edges,
    spofRecommendations,
    sloBudget: budget,
  };
}

function countTransitiveCallers(startId, callersOf) {
  const seen = new Set();
  const stack = [...(callersOf.get(startId) || [])];
  while (stack.length > 0) {
    const cur = stack.pop();
    if (seen.has(cur) || cur === startId) continue;
    seen.add(cur);
    for (const next of callersOf.get(cur) || []) {
      if (!seen.has(next)) stack.push(next);
    }
  }
  return seen.size;
}

/**
 * Exact Google SRE Workbook Ch. 5 Multi-Window Multi-Burn-Rate (MWMBR) error budget engine.
 */
export function computeSloBudget({
  targetSloPct = 99.9,
  windowDays = 30,
  observedAvailabilityPct,
  observedErrorRatePct,
  serviceName = "blastgrid_service",
} = {}) {
  const safeTarget = clamp(targetSloPct, 90, 99.999);
  const safeDays = clamp(Math.round(Number(windowDays) || 30), 1, 365);
  const totalMinutes = safeDays * MINUTES_PER_DAY;
  const errorBudgetFraction = Math.max(1e-7, 1 - safeTarget / 100);
  const errorBudgetPct = roundTo(errorBudgetFraction * 100, 4);
  const totalBudgetMinutes = roundTo(totalMinutes * errorBudgetFraction, 2);

  let actualErrorFrac;
  if (observedErrorRatePct !== undefined && observedErrorRatePct !== null && Number.isFinite(Number(observedErrorRatePct))) {
    actualErrorFrac = clamp(Number(observedErrorRatePct), 0, 100) / 100;
  } else if (observedAvailabilityPct !== undefined && observedAvailabilityPct !== null && Number.isFinite(Number(observedAvailabilityPct))) {
    actualErrorFrac = Math.max(0, 1 - clamp(Number(observedAvailabilityPct), 0, 100) / 100);
  } else {
    actualErrorFrac = errorBudgetFraction * 0.5;
  }

  const effectiveAvailabilityPct = roundTo((1 - actualErrorFrac) * 100, 4);
  const observedErrorPct = roundTo(actualErrorFrac * 100, 4);
  const burnRate = roundTo(actualErrorFrac / errorBudgetFraction, 2);
  const hoursInWindow = safeDays * 24;
  const hoursToExhaustion = burnRate > 0 ? roundTo(hoursInWindow / burnRate, 2) : null;
  const budgetRemainingAtDay30Pct = roundTo(clamp((1 - burnRate) * 100, 0, 100), 1);
  const budgetConsumedPerDayPct = roundTo((burnRate / safeDays) * 100, 2);

  const alerts = GOOGLE_SRE_MWMBR_TIERS.map((tier) => {
    const triggerErrorRatePct = roundTo(errorBudgetFraction * tier.burnRate * 100, 4);
    const budgetConsumedPct = roundTo((tier.longHours / hoursInWindow) * tier.burnRate * 100, 2);
    const exhaustionHours = roundTo(hoursInWindow / tier.burnRate, 1);
    const firing = burnRate >= tier.burnRate;
    return {
      ...tier,
      budgetConsumedPct,
      exhaustionHours,
      triggerErrorRatePct,
      firing,
    };
  });

  const highestSeverity = alerts.find((a) => a.firing)?.id || "nominal";

  // Build 31-point daily burn-down curve (day 0..safeDays)
  const burnSeries = [];
  for (let day = 0; day <= safeDays; day += 1) {
    const remainingPct = roundTo(clamp(100 - (burnRate * (day / safeDays)) * 100, 0, 100), 2);
    burnSeries.push({ day, remainingPct });
  }

  const safeMetric = String(serviceName || "blastgrid_service")
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "") || "blastgrid_service";

  const prometheusYaml = [
    `groups:`,
    `  - name: ${safeMetric}_slo_mwmbr`,
    `    rules:`,
    ...alerts.map((a) => {
      const thresh = roundTo(errorBudgetFraction * a.burnRate, 6);
      return [
        `      - alert: ${safeMetric}_${a.id}`,
        `        expr: (`,
        `          slo:error_ratio:rate${a.longWindow}{service="${safeMetric}"} > ${thresh}`,
        `          and`,
        `          slo:error_ratio:rate${a.shortWindow}{service="${safeMetric}"} > ${thresh}`,
        `        )`,
        `        labels:`,
        `          severity: ${a.severity}`,
        `          burn_rate: "${a.burnRate}x"`,
        `        annotations:`,
        `          summary: "${a.label} (${a.burnRate}x burn / ${a.budgetConsumedPct}% of ${safeDays}d SLO ${safeTarget}%)"`,
      ].join("\n");
    }),
  ].join("\n");

  return {
    ok: true,
    targetSloPct: safeTarget,
    windowDays: safeDays,
    errorBudgetPct,
    totalBudgetMinutes,
    observedAvailabilityPct: effectiveAvailabilityPct,
    observedErrorRatePct: observedErrorPct,
    burnRate,
    hoursToExhaustion,
    budgetRemainingAtWindowEndPct: budgetRemainingAtDay30Pct,
    budgetConsumedPerDayPct,
    highestSeverity,
    alerts,
    burnSeries,
    prometheusYaml,
  };
}
