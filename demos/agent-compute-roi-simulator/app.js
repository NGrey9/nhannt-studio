const SVG_NS = 'http://www.w3.org/2000/svg';

const PRESETS = {
  startup: {
    id: 'startup',
    label: 'Growth AI Startup (50K runs/day)',
    dailyRuns: 50000,
    avgScanMb: 45,
    engineId: 'snowflake',
    monthlySpend: 14500,
    optMode: 'expected',
  },
  midmarket: {
    id: 'midmarket',
    label: 'Mid-Market Analytics Agents (250K runs/day)',
    dailyRuns: 250000,
    avgScanMb: 120,
    engineId: 'databricks',
    monthlySpend: 58000,
    optMode: 'expected',
  },
  enterprise: {
    id: 'enterprise',
    label: 'Enterprise Multi-Agent Lakehouse (1.5M runs/day)',
    dailyRuns: 1500000,
    avgScanMb: 240,
    engineId: 'spark-trino',
    monthlySpend: 185000,
    optMode: 'high-cache',
  },
};

const ENGINES = {
  snowflake: {
    id: 'snowflake',
    label: 'Snowflake Credits',
    unitPlural: 'credits',
    unitCostUsd: 3.0,
    latencyMult: 1.0,
    co2KgPerDollar: 0.21,
    baseSetupUsd: 12000,
    scaleSetupFactor: 0.12,
    legacyShares: {
      idle: 0.26,
      scans: 0.44,
      shuffle: 0.18,
      incremental: 0.12,
    },
    architectureNote:
      'Warehouse auto-suspend tails and micro-partition fan-out dominate concurrent multi-turn agent queries.',
  },
  databricks: {
    id: 'databricks',
    label: 'Databricks DBU',
    unitPlural: 'DBUs',
    unitCostUsd: 0.55,
    latencyMult: 1.12,
    co2KgPerDollar: 0.24,
    baseSetupUsd: 18000,
    scaleSetupFactor: 0.14,
    legacyShares: {
      idle: 0.29,
      scans: 0.39,
      shuffle: 0.21,
      incremental: 0.11,
    },
    architectureNote:
      'SQL warm-pool idle windows and wide shuffle spills drive elevated per-run DBU consumption.',
  },
  'spark-trino': {
    id: 'spark-trino',
    label: 'Self-Managed Spark/Trino',
    unitPlural: 'vCPU-hrs',
    unitCostUsd: 0.14,
    latencyMult: 1.28,
    co2KgPerDollar: 0.31,
    baseSetupUsd: 28000,
    scaleSetupFactor: 0.15,
    legacyShares: {
      idle: 0.34,
      scans: 0.35,
      shuffle: 0.22,
      incremental: 0.09,
    },
    architectureNote:
      'Always-on worker over-provisioning for bursty agent SLAs plus cross-AZ shuffle network egress.',
  },
};

const OPTIMIZATION_MODES = {
  conservative: {
    id: 'conservative',
    label: 'Conservative (38% savings)',
    shortLabel: 'Conservative (38%)',
    savingsRate: 0.38,
    latencyFactor: 0.44,
    scanReduction: 0.62,
    idleCompression: 0.5,
    scanCompression: 0.62,
    shuffleCompression: 0.45,
    summary: 'Partition pruning, predicate pushdown, and baseline result caching.',
  },
  expected: {
    id: 'expected',
    label: 'Expected (54% savings)',
    shortLabel: 'Expected (54%)',
    savingsRate: 0.54,
    latencyFactor: 0.26,
    scanReduction: 0.78,
    idleCompression: 0.72,
    scanCompression: 0.8,
    shuffleCompression: 0.68,
    summary: 'Semantic agent query cache, incremental materialized rollups, and micro-batch routing.',
  },
  'high-cache': {
    id: 'high-cache',
    label: 'High-Cache Agentic Workload (60% savings)',
    shortLabel: 'High-Cache (60%)',
    savingsRate: 0.6,
    latencyFactor: 0.16,
    scanReduction: 0.88,
    idleCompression: 0.82,
    scanCompression: 0.88,
    shuffleCompression: 0.78,
    summary: 'Multi-turn agent memory tier, delta-incremental lakehouse index, and zero-idle execution.',
  },
};

const COST_DRIVERS = [
  { key: 'idle', label: 'Idle Warehouse Spin-Up', swatch: 'swatch--idle', cssVar: '--seg-idle' },
  { key: 'scans', label: 'Redundant Full-Table Scans', swatch: 'swatch--scans', cssVar: '--seg-scans' },
  { key: 'shuffle', label: 'Cold Shuffle & Spill', swatch: 'swatch--shuffle', cssVar: '--seg-shuffle' },
  { key: 'incremental', label: 'Cached Incremental Compute', swatch: 'swatch--cached', cssVar: '--seg-cached' },
];

const QUERY_PLANS = {
  'customer-360': {
    id: 'customer-360',
    title: 'Multi-Turn Agent Context Hydration (Customer 360)',
    tag: 'SQL / VECTOR HYBRID RETRIEVAL',
    description:
      'Support and sales agents repeatedly re-hydrate account interaction history, entitlement state, and recent telemetry across a 1.8B-row lakehouse table.',
    scannedBefore: '14.2 GB',
    scannedAfter: '420 MB',
    scannedDelta: '-97.0% bytes scanned',
    latencyBeforeMs: 4820,
    latencyAfterMs: 310,
    unitCostBefore: 0.048,
    unitCostAfter: 0.0031,
    sql: `SELECT a.account_id, a.tier,
       SUM(u.compute_units) AS rolling_30d_usage,
       ARRAY_AGG(t.ticket_summary ORDER BY t.updated_at DESC LIMIT 8) AS recent_context
FROM lakehouse.account_events u
JOIN lakehouse.support_transcripts t
  ON u.account_id = t.account_id
JOIN lakehouse.accounts_dim a
  ON a.account_id = u.account_id
WHERE u.event_ts >= CURRENT_TIMESTAMP - INTERVAL '30 days'
  AND a.region = 'NA-EAST'
GROUP BY 1, 2
ORDER BY rolling_30d_usage DESC
LIMIT 25;`,
    legacyTitle: 'Unoptimized Full-Scan & Cold Shuffle Plan',
    legacyBottleneck:
      'Bottleneck: Each agent turn triggers a warehouse wake-up + unpruned Parquet scan over 14.2 GB and spills a 2.9 GB hash join to remote object storage.',
    legacyStages: [
      {
        op: '1. Warehouse Resume & Warm-Up',
        ms: 690,
        bytes: '0 MB',
        detail: 'Auto-resume latency + cold local SSD cache miss on bursty agent turn.',
      },
      {
        op: '2. FULL TABLE SCAN (account_events + transcripts)',
        ms: 2340,
        bytes: '14.2 GB',
        detail: 'Reads 1,140 micro-partitions across unclustered event timestamps.',
      },
      {
        op: '3. Distributed Hash Join & Disk Spill',
        ms: 1410,
        bytes: '2.9 GB shuffle',
        detail: 'Cross-node repartitioning on account_id with 420 MB remote spill.',
      },
      {
        op: '4. Final Sort & Top-25 Projection',
        ms: 380,
        bytes: '18 MB',
        detail: 'Materializes full intermediate aggregate prior to LIMIT 25.',
      },
    ],
    optTitle: 'Semantic Cache + Delta Partition Prune Plan',
    optAdvantage:
      'Optimization: 78% of repeat context sub-queries resolve from semantic cache; cache misses read only 420 MB of pre-clustered incremental rollups with zero disk spill.',
    optStages: [
      {
        op: '1. Semantic Agent Plan & Result Cache Probe',
        ms: 24,
        bytes: '4 MB',
        detail: 'Fingerprints normalized SQL + tenant window; hits shared context tier.',
      },
      {
        op: '2. DELTA PARTITION PRUNE (30d Rollup Index)',
        ms: 158,
        bytes: '420 MB',
        detail: 'Z-order pruning reads 19 hot micro-partitions instead of 1,140.',
      },
      {
        op: '3. Co-Located Broadcast Join (Zero Spill)',
        ms: 92,
        bytes: '12 MB mem',
        detail: 'In-memory broadcast of filtered accounts_dim with zero network shuffle.',
      },
      {
        op: '4. Incremental Top-K Stream Output',
        ms: 36,
        bytes: '1.2 MB',
        detail: 'Streams pre-sorted top-25 context rows directly into agent prompt buffer.',
      },
    ],
  },
  'fraud-window': {
    id: 'fraud-window',
    title: 'Multi-Agent Fraud & Anomaly Sliding-Window Join',
    tag: 'STREAMING LAKEHOUSE WINDOW',
    description:
      'Risk-triage agents evaluate 90-day counterparty velocity graphs and payment anomaly windows on every flagged enterprise transaction.',
    scannedBefore: '28.6 GB',
    scannedAfter: '1.18 GB',
    scannedDelta: '-95.9% bytes scanned',
    latencyBeforeMs: 7410,
    latencyAfterMs: 540,
    unitCostBefore: 0.0965,
    unitCostAfter: 0.0074,
    sql: `WITH velocity AS (
  SELECT merchant_id, counterparty_hash,
         COUNT(*) OVER (PARTITION BY counterparty_hash
                        ORDER BY settled_at
                        RANGE BETWEEN INTERVAL '7 days' PRECEDING AND CURRENT ROW) AS tx_7d
  FROM lakehouse.ledger_settlements
  WHERE settled_at >= CURRENT_TIMESTAMP - INTERVAL '90 days'
)
SELECT v.merchant_id, MAX(v.tx_7d) AS peak_velocity, r.risk_tier
FROM velocity v
JOIN lakehouse.entity_risk_graph r
  ON v.counterparty_hash = r.entity_hash
WHERE v.tx_7d >= 12
GROUP BY 1, 3;`,
    legacyTitle: 'Full 90-Day Ledger Rescan & Window Sort',
    legacyBottleneck:
      'Bottleneck: Re-sorts 90 days of immutable ledger partitions on every risk-agent invocation, consuming heavy shuffle bandwidth and memory spill.',
    legacyStages: [
      {
        op: '1. Cluster Slot Queue & Spin-Up',
        ms: 820,
        bytes: '0 MB',
        detail: 'Waits for executor scale-out during concurrent alert spikes.',
      },
      {
        op: '2. FULL PARTITION SCAN (ledger_settlements 90d)',
        ms: 3490,
        bytes: '28.6 GB',
        detail: 'Scans 90 daily partitions without bloom-filter pushdown.',
      },
      {
        op: '3. Global Window Sort + Repartition Shuffle',
        ms: 2560,
        bytes: '6.4 GB shuffle',
        detail: 'Heavy sort-merge spill across 16 workers for RANGE window frame.',
      },
      {
        op: '4. Entity Graph Join & Threshold Filter',
        ms: 540,
        bytes: '410 MB',
        detail: 'Applies tx_7d >= 12 only after sorting all low-velocity rows.',
      },
    ],
    optTitle: 'Incremental Window State + Bloom Filter Pushdown',
    optAdvantage:
      'Optimization: Maintains rolling 7-day watermark state and pushes high-risk counterparty bloom filters down to storage scan.',
    optStages: [
      {
        op: '1. Stateless Serverless Route + Watermark Lookup',
        ms: 38,
        bytes: '6 MB',
        detail: 'Reads pre-aggregated 89-day velocity checkpoints in sub-50ms.',
      },
      {
        op: '2. DELTA INCREMENTAL SCAN (Last 24h + Bloom Filter)',
        ms: 274,
        bytes: '1.18 GB',
        detail: 'Scans only delta files since last checkpoint with hash filter pushdown.',
      },
      {
        op: '3. Partition-Local Window Merge',
        ms: 172,
        bytes: '64 MB mem',
        detail: 'Merges pre-sorted delta slices into checkpoint state in RAM.',
      },
      {
        op: '4. Indexed Risk-Tier Lookup',
        ms: 56,
        bytes: '8 MB',
        detail: 'Point-lookup against hot entity_risk_graph memory index.',
      },
    ],
  },
  'revops-rollup': {
    id: 'revops-rollup',
    title: 'Autonomous RevOps Pipeline Attribution Rollup',
    tag: 'MULTI-TOUCH ATTRIBUTION SQL',
    description:
      'Forecasting agents continuously recompute multi-touch campaign attribution and stage conversion velocities across CRM and product-telemetry tables.',
    scannedBefore: '9.8 GB',
    scannedAfter: '290 MB',
    scannedDelta: '-97.0% bytes scanned',
    latencyBeforeMs: 3190,
    latencyAfterMs: 215,
    unitCostBefore: 0.0324,
    unitCostAfter: 0.0022,
    sql: `SELECT o.segment, c.channel_group,
       COUNT(DISTINCT o.opportunity_id) AS influenced_opps,
       SUM(o.arr_usd * t.attribution_weight) AS weighted_arr
FROM lakehouse.crm_opportunities o
JOIN lakehouse.touchpoint_weights t
  ON o.account_id = t.account_id
JOIN lakehouse.campaign_dim c
  ON t.campaign_id = c.campaign_id
WHERE o.fiscal_quarter = 'FY26-Q4'
GROUP BY 1, 2
ORDER BY weighted_arr DESC;`,
    legacyTitle: 'Repeated Full CRM & Touchpoint Cross-Join',
    legacyBottleneck:
      'Bottleneck: Re-evaluates immutable historical touchpoint joins on every agent forecast refresh despite <2% intraday CRM row mutations.',
    legacyStages: [
      {
        op: '1. Warehouse Resume & Metadata Plan',
        ms: 490,
        bytes: '0 MB',
        detail: 'Cold metadata catalog fetch and warehouse credit spin-up.',
      },
      {
        op: '2. FULL SCAN (touchpoint_weights + crm_opportunities)',
        ms: 1580,
        bytes: '9.8 GB',
        detail: 'Reads complete historical touchpoints across all fiscal quarters.',
      },
      {
        op: '3. Distinct Count Shuffle Aggregation',
        ms: 890,
        bytes: '1.7 GB shuffle',
        detail: 'Global DISTINCT redistribution across worker nodes.',
      },
      {
        op: '4. Campaign Dimension Join & Sort',
        ms: 230,
        bytes: '14 MB',
        detail: 'Final weighted ARR sort across 60+ segments.',
      },
    ],
    optTitle: 'Materialized Quarter Cube + CDC Micro-Delta Merge',
    optAdvantage:
      'Optimization: Serves frozen prior-day attribution cube from cache and merges only CDC intraday opportunity updates (~290 MB delta).',
    optStages: [
      {
        op: '1. Query-Plan Rewrite to Materialized Cube',
        ms: 19,
        bytes: '2 MB',
        detail: 'Optimizer rewrites FY26-Q4 rollup onto incremental cube partition.',
      },
      {
        op: '2. CDC Intraday Delta Scan',
        ms: 112,
        bytes: '290 MB',
        detail: 'Reads only today’s mutated CRM rows + pruned touchpoint keys.',
      },
      {
        op: '3. HyperLogLog / Sketch Distinct Merge',
        ms: 61,
        bytes: '9 MB mem',
        detail: 'Combines incremental distinct opportunity sets without full shuffle.',
      },
      {
        op: '4. Zero-Copy Ranked Output',
        ms: 23,
        bytes: '0.4 MB',
        detail: 'Returns compact segment attribution payload to RevOps agent.',
      },
    ],
  },
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const state = {
  dailyRuns: PRESETS.midmarket.dailyRuns,
  avgScanMb: PRESETS.midmarket.avgScanMb,
  engineId: PRESETS.midmarket.engineId,
  monthlySpend: PRESETS.midmarket.monthlySpend,
  optMode: PRESETS.midmarket.optMode,
  activePreset: 'midmarket',
  activeTab: 'simulator',
  selectedMonth: 12,
  selectedQueryId: 'customer-360',
  diffViewMode: 'split',
};

let toastTimer = null;

function formatCurrency(val) {
  return `$${Math.round(val).toLocaleString('en-US')}`;
}

function formatCompactCurrency(val) {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(abs >= 100_000 ? 0 : 1)}K`;
  return `${sign}$${Math.round(abs)}`;
}

function formatCompactCount(val) {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(val % 1_000_000 === 0 ? 1 : 2)}M`;
  if (val >= 1_000) return `${Math.round(val / 1_000).toLocaleString('en-US')}K`;
  return String(Math.round(val));
}

function formatTb(tb) {
  if (tb >= 1000) return `${(tb / 1000).toFixed(2)} PB`;
  if (tb >= 100) return `${Math.round(tb).toLocaleString('en-US')} TB`;
  return `${tb.toFixed(1)} TB`;
}

function showToast(message) {
  const el = $('#actionToast');
  el.textContent = message;
  el.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 4200);
}

function computeModel() {
  const engine = ENGINES[state.engineId];
  const mode = OPTIMIZATION_MODES[state.optMode];

  const monthlyRuns = state.dailyRuns * 30;
  const runsInMillionsPerMonth = monthlyRuns / 1_000_000;

  const monthlySpend = state.monthlySpend;
  const monthlySavings = Math.round(monthlySpend * mode.savingsRate);
  const optimizedMonthlySpend = monthlySpend - monthlySavings;

  const annualLegacySpend = monthlySpend * 12;
  const annualOptimizedSpend = optimizedMonthlySpend * 12;
  const annualSavings = monthlySavings * 12;

  const costPer1MBefore = monthlySpend / runsInMillionsPerMonth;
  const costPer1MAfter = optimizedMonthlySpend / runsInMillionsPerMonth;

  const monthlyTbScanned = (monthlyRuns * state.avgScanMb) / 1_000_000;
  const monthlyTbSaved = monthlyTbScanned * mode.scanReduction;
  // 12 x 30-day billing basis (360 days) aligned identically with annual spend & savings
  const annualTbScanned = monthlyTbScanned * 12;

  // Realistic p95 latency model factoring scan volume, concurrency, and engine architecture
  const concurrencyLoad = Math.log10(state.dailyRuns / 10000 + 1) * 420;
  const legacyLatencyMs = Math.round((780 + state.avgScanMb * 11.5 + concurrencyLoad) * engine.latencyMult);
  const optimizedLatencyMs = Math.max(85, Math.round(legacyLatencyMs * mode.latencyFactor));
  const latencyReductionPct = Math.round(((legacyLatencyMs - optimizedLatencyMs) / legacyLatencyMs) * 100);

  // CO2e reduction (metric tons / year): compute spend + scan I/O energy displacement
  const co2SpendTons = (annualSavings * engine.co2KgPerDollar) / 1000;
  const co2ScanTons = annualTbScanned * mode.scanReduction * 0.0018;
  const co2ReductionTonsYr = Number((co2SpendTons + co2ScanTons).toFixed(1));

  // Deployment payback (days) & Net Year-1 ROI
  const implementationCost = engine.baseSetupUsd + Math.round(monthlySpend * engine.scaleSetupFactor);
  const dailySavings = monthlySavings / 30;
  const exactPaybackMonths = implementationCost / Math.max(1, monthlySavings);
  const paybackDays = Math.max(1, Math.ceil(implementationCost / Math.max(1, dailySavings)));
  const netYear1Savings = annualSavings - implementationCost;
  const annualOptimizedTco = annualOptimizedSpend + implementationCost;
  const netYear1RoiPct = Math.round((netYear1Savings / implementationCost) * 100);
  const threeYearNetSavings = annualSavings * 3 - implementationCost;

  // Equivalent cloud billing units
  const legacyUnitsMo = Math.round(monthlySpend / engine.unitCostUsd);
  const optimizedUnitsMo = Math.round(optimizedMonthlySpend / engine.unitCostUsd);

  // Reconciled 4-driver cost breakdown (sums match exact Legacy & Optimized monthly spend)
  const legIdle = Math.round(monthlySpend * engine.legacyShares.idle);
  const legScans = Math.round(monthlySpend * engine.legacyShares.scans);
  const legShuffle = Math.round(monthlySpend * engine.legacyShares.shuffle);
  const legIncremental = monthlySpend - legIdle - legScans - legShuffle;

  const optIdle = Math.round(legIdle * (1 - mode.idleCompression));
  const optScans = Math.round(legScans * (1 - mode.scanCompression));
  const optShuffle = Math.round(legShuffle * (1 - mode.shuffleCompression));
  const optIncremental = Math.max(0, optimizedMonthlySpend - optIdle - optScans - optShuffle);

  const breakdown = {
    legacy: {
      idle: legIdle,
      scans: legScans,
      shuffle: legShuffle,
      incremental: legIncremental,
      total: monthlySpend,
    },
    optimized: {
      idle: optIdle,
      scans: optScans,
      shuffle: optShuffle,
      incremental: optIncremental,
      total: optimizedMonthlySpend,
    },
  };

  // M0..M12 Cumulative Series (M0 includes upfront implementation rollout for exact TCO crossover)
  const months = [];
  for (let m = 0; m <= 12; m += 1) {
    const legacyCum = monthlySpend * m;
    const optimizedCum = optimizedMonthlySpend * m;
    const optimizedTcoCum = implementationCost + optimizedCum;
    const savingsCum = legacyCum - optimizedCum;
    months.push({
      month: m,
      label: `M${m}`,
      legacyMonthly: m === 0 ? 0 : monthlySpend,
      optimizedMonthly: m === 0 ? 0 : optimizedMonthlySpend,
      monthlySavings: m === 0 ? 0 : monthlySavings,
      legacyCum,
      optimizedCum,
      optimizedTcoCum,
      savingsCum,
      netCumAfterSetup: legacyCum - optimizedTcoCum,
    });
  }

  return {
    engine,
    mode,
    dailyRuns: state.dailyRuns,
    monthlyRuns,
    avgScanMb: state.avgScanMb,
    monthlySpend,
    optimizedMonthlySpend,
    monthlySavings,
    dailySavings,
    annualLegacySpend,
    annualOptimizedSpend,
    annualOptimizedTco,
    annualSavings,
    netYear1Savings,
    savingsPct: Math.round(mode.savingsRate * 100),
    costPer1MBefore,
    costPer1MAfter,
    monthlyTbScanned,
    monthlyTbSaved,
    legacyLatencyMs,
    optimizedLatencyMs,
    latencyReductionPct,
    co2ReductionTonsYr,
    implementationCost,
    exactPaybackMonths,
    paybackDays,
    netYear1RoiPct,
    threeYearNetSavings,
    legacyUnitsMo,
    optimizedUnitsMo,
    breakdown,
    months,
  };
}

function detectMatchingPreset() {
  for (const preset of Object.values(PRESETS)) {
    if (
      preset.dailyRuns === state.dailyRuns &&
      preset.avgScanMb === state.avgScanMb &&
      preset.engineId === state.engineId &&
      preset.monthlySpend === state.monthlySpend &&
      preset.optMode === state.optMode
    ) {
      return preset.id;
    }
  }
  return 'custom';
}

function syncPresetButtons() {
  state.activePreset = detectMatchingPreset();
  $$('.preset-btn').forEach((btn) => {
    const active = btn.dataset.preset === state.activePreset;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function syncOptModeCards() {
  $$('input[name="optMode"]').forEach((radio) => {
    radio.checked = radio.value === state.optMode;
    radio.closest('.opt-option')?.classList.toggle('is-selected', radio.checked);
  });
}

function svgEl(tag, attrs = {}, text = null) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  if (text !== null) el.textContent = text;
  return el;
}

function renderCumulativeChart(model, focusMonthOverride = null) {
  const svg = $('#cumulativeChart');
  const activeEl = document.activeElement;
  const prevFocusedMonth =
    activeEl && svg.contains(activeEl) && activeEl.dataset.month !== undefined
      ? Number(activeEl.dataset.month)
      : null;

  svg.replaceChildren();

  const W = 760;
  const H = 320;
  const padL = 78;
  const padR = 32;
  const padT = 30;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxY = Math.max(10000, model.annualLegacySpend, model.annualOptimizedTco) * 1.14;
  const xForMonth = (monthVal) => padL + (monthVal / 12) * plotW;
  const yForVal = (val) => padT + plotH - (val / maxY) * plotH;

  const netSign = model.netYear1Savings >= 0 ? '+' : '-';
  svg.setAttribute(
    'aria-label',
    `12-month cumulative cloud spend and TCO comparison chart: Legacy reaches ${formatCurrency(
      model.annualLegacySpend
    )} vs Optimized TCO ${formatCurrency(model.annualOptimizedTco)} (incl. ${formatCurrency(
      model.implementationCost
    )} rollout), net Year-1 impact ${netSign}${formatCurrency(Math.abs(model.netYear1Savings))}.`
  );

  // Horizontal gridlines & Y-axis labels
  const gridSteps = 4;
  for (let i = 0; i <= gridSteps; i += 1) {
    const ratio = i / gridSteps;
    const val = maxY * ratio;
    const y = yForVal(val);
    svg.appendChild(
      svgEl('line', {
        x1: padL,
        y1: y.toFixed(1),
        x2: W - padR,
        y2: y.toFixed(1),
        stroke: 'var(--chart-grid)',
        'stroke-width': i === 0 ? '1.5' : '1',
        'stroke-dasharray': i === 0 ? '' : '4 4',
        'pointer-events': 'none',
      })
    );
    svg.appendChild(
      svgEl(
        'text',
        {
          x: padL - 10,
          y: (y + 4).toFixed(1),
          'text-anchor': 'end',
          'font-size': '11.5',
          'font-family': 'IBM Plex Mono, monospace',
          fill: 'var(--muted)',
          'pointer-events': 'none',
        },
        formatCompactCurrency(val)
      )
    );
  }

  // Curves (M0..M12): Legacy starts at $0, Optimized TCO starts at implementationCost
  const legPts = model.months.map((m) => [xForMonth(m.month), yForVal(m.legacyCum)]);
  const optPts = model.months.map((m) => [xForMonth(m.month), yForVal(m.optimizedTcoCum)]);

  const crossM = model.exactPaybackMonths;
  const paybackInYear1 = crossM <= 12;

  // Shaded Net Savings Wedge strictly AFTER payback crossover (crossM -> M12)
  if (crossM < 12) {
    const crossX = xForMonth(crossM);
    const crossY = yForVal(model.monthlySpend * crossM);
    const x12 = xForMonth(12);
    const yLeg12 = yForVal(model.annualLegacySpend);
    const yOpt12 = yForVal(model.annualOptimizedTco);
    const wedgePath = `M ${crossX.toFixed(1)} ${crossY.toFixed(1)} L ${x12.toFixed(1)} ${yLeg12.toFixed(
      1
    )} L ${x12.toFixed(1)} ${yOpt12.toFixed(1)} Z`;

    svg.appendChild(
      svgEl('path', {
        d: wedgePath,
        fill: 'var(--chart-area)',
        'pointer-events': 'none',
      })
    );
  }

  // Selected month crosshair
  const selMonth = Math.max(0, Math.min(12, state.selectedMonth));
  const selX = xForMonth(selMonth);
  svg.appendChild(
    svgEl('line', {
      x1: selX.toFixed(1),
      y1: padT,
      x2: selX.toFixed(1),
      y2: padT + plotH,
      stroke: 'var(--border-strong)',
      'stroke-width': '1.5',
      'pointer-events': 'none',
    })
  );

  // Payback crossover vertical line + pill (flips left when near right edge)
  const paybackW = 114;
  const paybackH = 22;
  let markerX = null;
  if (paybackInYear1) {
    markerX = xForMonth(crossM);
    svg.appendChild(
      svgEl('line', {
        x1: markerX.toFixed(1),
        y1: padT + 4,
        x2: markerX.toFixed(1),
        y2: padT + plotH,
        stroke: 'var(--primary)',
        'stroke-width': '1.25',
        'stroke-dasharray': '3 3',
        'pointer-events': 'none',
      })
    );
    const flipLeft = markerX + 8 + paybackW > W - padR - 4;
    const pillX = flipLeft
      ? Math.max(padL + 6, markerX - 8 - paybackW)
      : Math.min(W - padR - paybackW - 4, markerX + 8);
    svg.appendChild(
      svgEl('rect', {
        x: pillX.toFixed(1),
        y: String(padT + 4),
        width: String(paybackW),
        height: String(paybackH),
        rx: '5',
        fill: 'var(--surface)',
        stroke: 'var(--primary)',
        'stroke-width': '1.1',
        'pointer-events': 'none',
        'data-callout': 'payback',
      })
    );
    svg.appendChild(
      svgEl(
        'text',
        {
          x: (pillX + paybackW / 2).toFixed(1),
          y: String(padT + 19),
          'text-anchor': 'middle',
          'font-size': '11',
          'font-weight': '700',
          'font-family': 'IBM Plex Mono, monospace',
          fill: 'var(--primary)',
          'pointer-events': 'none',
        },
        `Payback ${model.paybackDays}d`
      )
    );
  } else {
    const yr2W = 148;
    const pillX = padL + 10;
    svg.appendChild(
      svgEl('rect', {
        x: String(pillX),
        y: String(padT + 4),
        width: String(yr2W),
        height: String(paybackH),
        rx: '5',
        fill: 'var(--surface)',
        stroke: 'var(--primary)',
        'stroke-width': '1.1',
        'pointer-events': 'none',
        'data-callout': 'payback',
      })
    );
    svg.appendChild(
      svgEl(
        'text',
        {
          x: String(pillX + yr2W / 2),
          y: String(padT + 19),
          'text-anchor': 'middle',
          'font-size': '11',
          'font-weight': '700',
          'font-family': 'IBM Plex Mono, monospace',
          fill: 'var(--primary)',
          'pointer-events': 'none',
        },
        `Payback ${model.paybackDays}d (Yr 2)`
      )
    );
  }

  // Legacy cumulative line
  const legLine = legPts
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
  svg.appendChild(
    svgEl('path', {
      d: legLine,
      fill: 'none',
      stroke: 'var(--legacy)',
      'stroke-width': '3',
      'stroke-dasharray': '7 4',
      'stroke-linecap': 'round',
      'pointer-events': 'none',
    })
  );

  // Optimized TCO cumulative line
  const optLine = optPts
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
  svg.appendChild(
    svgEl('path', {
      d: optLine,
      fill: 'none',
      stroke: 'var(--savings)',
      'stroke-width': '3.25',
      'stroke-linecap': 'round',
      'pointer-events': 'none',
    })
  );

  // Exact payback crossover node
  if (paybackInYear1) {
    svg.appendChild(
      svgEl('circle', {
        cx: xForMonth(crossM).toFixed(1),
        cy: yForVal(model.monthlySpend * crossM).toFixed(1),
        r: '5',
        fill: 'var(--primary)',
        stroke: 'var(--surface)',
        'stroke-width': '2',
        'pointer-events': 'none',
      })
    );
  }

  // Net Year-1 Savings Callout Pill (collision-free across Conservative/Expected/High-Cache & late paybacks)
  const badgeW = 166;
  const badgeH = 26;
  let badgeX = W - padR - badgeW - 10;
  const mLeft = ((badgeX - padL) / plotW) * 12;
  const mRight = ((badgeX + badgeW - padL) / plotW) * 12;
  const yLegLeft = yForVal(model.monthlySpend * mLeft);
  const yOptRight = yForVal(model.implementationCost + model.optimizedMonthlySpend * mRight);
  const wedgeClearance = yOptRight - 8 - (yLegLeft + 8);

  let badgeY;
  if (crossM <= mLeft && wedgeClearance >= badgeH + 6) {
    // Generous wedge space (Expected / High-Cache): float cleanly inside the shaded savings wedge
    badgeY = (yLegLeft + yOptRight - badgeH) / 2;
  } else {
    // Narrow wedge (Conservative 38%) or late payback: place cleanly in spacious lower band below both curves
    if (markerX !== null && markerX >= badgeX - 6 && markerX <= badgeX + badgeW + 6) {
      badgeX = Math.max(padL + 10, markerX - badgeW - 10);
    }
    const adjMLeft = ((badgeX - padL) / plotW) * 12;
    const yLowerCurve = Math.max(
      yForVal(model.monthlySpend * adjMLeft),
      yForVal(model.implementationCost + model.optimizedMonthlySpend * adjMLeft)
    );
    const desiredBottomY = padT + plotH - badgeH - 12;
    badgeY = Math.min(desiredBottomY, Math.max(yLowerCurve + 14, desiredBottomY - 12));
  }

  const badgeText =
    model.netYear1Savings >= 0
      ? `Net Yr-1: +${formatCompactCurrency(model.netYear1Savings)}`
      : `Gross Yr-1: ${formatCompactCurrency(model.annualSavings)}`;

  svg.appendChild(
    svgEl('rect', {
      x: badgeX.toFixed(1),
      y: badgeY.toFixed(1),
      width: String(badgeW),
      height: String(badgeH),
      rx: '7',
      fill: 'var(--savings-soft)',
      stroke: 'var(--savings)',
      'stroke-width': '1.4',
      'pointer-events': 'none',
      'data-callout': 'savings',
    })
  );
  svg.appendChild(
    svgEl(
      'text',
      {
        x: (badgeX + badgeW / 2).toFixed(1),
        y: (badgeY + 17).toFixed(1),
        'text-anchor': 'middle',
        'font-size': '11.5',
        'font-weight': '700',
        'font-family': 'IBM Plex Mono, monospace',
        fill: 'var(--savings)',
        'pointer-events': 'none',
      },
      badgeText
    )
  );

  // Month X-axis labels, data dots, and unobstructed interactive hit columns (M0..M12)
  const colW = plotW / 12;
  model.months.forEach((m) => {
    const x = xForMonth(m.month);
    const yLeg = yForVal(m.legacyCum);
    const yOpt = yForVal(m.optimizedTcoCum);
    const isSel = m.month === state.selectedMonth;

    svg.appendChild(
      svgEl(
        'text',
        {
          x: x.toFixed(1),
          y: String(H - 14),
          'text-anchor': 'middle',
          'font-size': '11',
          'font-weight': isSel ? '700' : '500',
          'font-family': 'IBM Plex Mono, monospace',
          fill: isSel ? 'var(--primary)' : 'var(--muted)',
          'pointer-events': 'none',
        },
        m.label
      )
    );

    svg.appendChild(
      svgEl('circle', {
        cx: x.toFixed(1),
        cy: yLeg.toFixed(1),
        r: isSel ? '5.2' : '3.2',
        fill: 'var(--surface)',
        stroke: 'var(--legacy)',
        'stroke-width': isSel ? '2.6' : '1.9',
        'pointer-events': 'none',
      })
    );

    svg.appendChild(
      svgEl('circle', {
        cx: x.toFixed(1),
        cy: yOpt.toFixed(1),
        r: isSel ? '5.2' : '3.2',
        fill: 'var(--surface)',
        stroke: 'var(--savings)',
        'stroke-width': isSel ? '2.6' : '1.9',
        'pointer-events': 'none',
      })
    );

    const netPrefix = m.netCumAfterSetup >= 0 ? '+' : '-';
    const hit = svgEl('rect', {
      x: (x - colW / 2).toFixed(1),
      y: String(padT),
      width: colW.toFixed(1),
      height: String(plotH + 22),
      fill: 'transparent',
      style: 'cursor: pointer;',
      tabindex: '0',
      role: 'button',
      'aria-pressed': String(isSel),
      'data-month': String(m.month),
      'aria-label': `Inspect Month ${m.month}: Legacy ${formatCurrency(m.legacyCum)}, Optimized TCO ${formatCurrency(
        m.optimizedTcoCum
      )}, Net Savings ${netPrefix}${formatCurrency(Math.abs(m.netCumAfterSetup))}`,
    });

    const selectMonthWithFocus = (targetMonth, restoreFocus) => {
      state.selectedMonth = targetMonth;
      updateMonthInspector(model);
      renderCumulativeChart(model, restoreFocus ? targetMonth : null);
    };

    hit.addEventListener('click', () => selectMonthWithFocus(m.month, true));
    hit.addEventListener('mouseenter', () => {
      if (state.selectedMonth !== m.month) {
        state.selectedMonth = m.month;
        updateMonthInspector(model);
        renderCumulativeChart(model, null);
      }
    });
    hit.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectMonthWithFocus(m.month, true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectMonthWithFocus(Math.min(12, m.month + 1), true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectMonthWithFocus(Math.max(0, m.month - 1), true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        selectMonthWithFocus(0, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        selectMonthWithFocus(12, true);
      }
    });
    svg.appendChild(hit);
  });

  // Preserve keyboard focus inside chart when keyboard-navigating or hovering without stealing focus
  const targetFocusMonth = focusMonthOverride !== null ? focusMonthOverride : prevFocusedMonth;
  if (targetFocusMonth !== null) {
    const focusEl = svg.querySelector(`rect[data-month="${targetFocusMonth}"]`);
    if (focusEl && typeof focusEl.focus === 'function') {
      focusEl.focus({ preventScroll: true });
    }
  }
}

function updateMonthInspector(model) {
  const m = model.months[Math.max(0, Math.min(12, state.selectedMonth))];
  const netSign = m.netCumAfterSetup >= 0 ? '+' : '-';
  $('#inspectMonthLabel').textContent =
    m.month === 0 ? 'Month 0 (Launch)' : `Month ${m.month} Cumulative`;
  $('#inspectReadout').textContent = `Legacy ${formatCurrency(m.legacyCum)} vs. Optimized TCO ${formatCurrency(
    m.optimizedTcoCum
  )} · Gross Saved ${formatCurrency(m.savingsCum)} · Net (after rollout): ${netSign}${formatCurrency(
    Math.abs(m.netCumAfterSetup)
  )}`;

  $$('.m-pill').forEach((btn) => {
    const active = Number(btn.dataset.month) === state.selectedMonth;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function renderBreakdownChart(model) {
  const svg = $('#breakdownChart');
  svg.replaceChildren();

  const W = 760;
  const barX = 162;
  const barMaxW = 486;
  const barH = 44;

  const rows = [
    {
      label: 'Legacy Stack',
      sub: `${formatCurrency(model.monthlySpend)} / mo`,
      data: model.breakdown.legacy,
      y: 26,
      showSavedZone: false,
    },
    {
      label: 'Optimized Layer',
      sub: `${formatCurrency(model.optimizedMonthlySpend)} / mo`,
      data: model.breakdown.optimized,
      y: 112,
      showSavedZone: true,
    },
  ];

  svg.setAttribute(
    'aria-label',
    `Stacked bar comparison of monthly compute costs: Legacy ${formatCurrency(model.monthlySpend)} per month vs Optimized ${formatCurrency(model.optimizedMonthlySpend)} per month (${model.savingsPct}% savings).`
  );

  rows.forEach((row) => {
    svg.appendChild(
      svgEl(
        'text',
        {
          x: '0',
          y: String(row.y + 19),
          'font-size': '13.5',
          'font-weight': '700',
          fill: 'var(--text)',
        },
        row.label
      )
    );
    svg.appendChild(
      svgEl(
        'text',
        {
          x: '0',
          y: String(row.y + 37),
          'font-size': '12',
          'font-weight': '600',
          'font-family': 'IBM Plex Mono, monospace',
          fill: row.showSavedZone ? 'var(--savings)' : 'var(--muted)',
        },
        row.sub
      )
    );

    // Baseline frame track
    svg.appendChild(
      svgEl('rect', {
        x: String(barX),
        y: String(row.y),
        width: String(barMaxW),
        height: String(barH),
        rx: '8',
        fill: 'var(--surface-alt)',
        stroke: 'var(--border)',
        'stroke-dasharray': row.showSavedZone ? '5 4' : '',
      })
    );

    let cursorX = barX;
    COST_DRIVERS.forEach((driver) => {
      const amount = row.data[driver.key];
      const segW = (amount / model.monthlySpend) * barMaxW;
      if (segW <= 0.5) return;

      svg.appendChild(
        svgEl('rect', {
          x: cursorX.toFixed(1),
          y: String(row.y + 1),
          width: Math.max(2, segW).toFixed(1),
          height: String(barH - 2),
          rx: '3',
          fill: `var(${driver.cssVar})`,
          stroke: 'var(--surface)',
          'stroke-width': '1.2',
        })
      );

      if (segW >= 46) {
        svg.appendChild(
          svgEl(
            'text',
            {
              x: (cursorX + segW / 2).toFixed(1),
              y: String(row.y + 27),
              'text-anchor': 'middle',
              'font-size': '11',
              'font-weight': '700',
              'font-family': 'IBM Plex Mono, monospace',
              fill: 'var(--seg-label)',
            },
            formatCompactCurrency(amount)
          )
        );
      }

      cursorX += segW;
    });

    if (row.showSavedZone) {
      const savedZoneW = barX + barMaxW - cursorX;
      if (savedZoneW >= 105) {
        svg.appendChild(
          svgEl(
            'text',
            {
              x: (cursorX + savedZoneW / 2).toFixed(1),
              y: String(row.y + 27),
              'text-anchor': 'middle',
              'font-size': '12',
              'font-weight': '700',
              'font-family': 'IBM Plex Mono, monospace',
              fill: 'var(--savings)',
            },
            `-${model.savingsPct}% Eliminated`
          )
        );
      }
    }

    // Right-side percentage pill
    const pctLabel = row.showSavedZone ? `${100 - model.savingsPct}%` : '100%';
    svg.appendChild(
      svgEl(
        'text',
        {
          x: String(barX + barMaxW + 14),
          y: String(row.y + 27),
          'font-size': '13',
          'font-weight': '700',
          'font-family': 'IBM Plex Mono, monospace',
          fill: row.showSavedZone ? 'var(--savings)' : 'var(--text)',
        },
        pctLabel
      )
    );
  });

  // Scale footer
  svg.appendChild(
    svgEl(
      'text',
      {
        x: String(barX),
        y: '188',
        'font-size': '11',
        'font-family': 'IBM Plex Mono, monospace',
        fill: 'var(--muted)',
      },
      '$0'
    )
  );
  svg.appendChild(
    svgEl(
      'text',
      {
        x: String(barX + barMaxW / 2),
        y: '188',
        'text-anchor': 'middle',
        'font-size': '11',
        'font-family': 'IBM Plex Mono, monospace',
        fill: 'var(--muted)',
      },
      formatCompactCurrency(model.monthlySpend / 2)
    )
  );
  svg.appendChild(
    svgEl(
      'text',
      {
        x: String(barX + barMaxW),
        y: '188',
        'text-anchor': 'end',
        'font-size': '11',
        'font-family': 'IBM Plex Mono, monospace',
        fill: 'var(--muted)',
      },
      `${formatCompactCurrency(model.monthlySpend)} / mo`
    )
  );

  // Breakdown table
  const tbody = $('#breakdownTableBody');
  tbody.replaceChildren();
  COST_DRIVERS.forEach((driver) => {
    const legVal = model.breakdown.legacy[driver.key];
    const optVal = model.breakdown.optimized[driver.key];
    const delta = optVal - legVal;

    const tr = document.createElement('tr');

    const tdName = document.createElement('td');
    const wrap = document.createElement('span');
    wrap.className = 'driver-cell';
    const sw = document.createElement('i');
    sw.className = `swatch ${driver.swatch}`;
    sw.setAttribute('aria-hidden', 'true');
    const txt = document.createElement('span');
    txt.textContent = driver.label;
    wrap.append(sw, txt);
    tdName.appendChild(wrap);

    const tdLeg = document.createElement('td');
    tdLeg.className = 'num mono';
    tdLeg.textContent = formatCurrency(legVal);

    const tdOpt = document.createElement('td');
    tdOpt.className = 'num mono';
    tdOpt.textContent = formatCurrency(optVal);

    const tdDelta = document.createElement('td');
    tdDelta.className = `num mono ${delta <= 0 ? 'text-savings' : ''}`;
    tdDelta.textContent = delta <= 0 ? `-${formatCurrency(Math.abs(delta))}` : `+${formatCurrency(delta)}`;

    tr.append(tdName, tdLeg, tdOpt, tdDelta);
    tbody.appendChild(tr);
  });

  // Total row
  const trTot = document.createElement('tr');
  const tdTotLabel = document.createElement('td');
  const strongTot = document.createElement('strong');
  strongTot.textContent = 'Total Monthly Compute';
  tdTotLabel.appendChild(strongTot);

  const tdTotLeg = document.createElement('td');
  tdTotLeg.className = 'num mono';
  tdTotLeg.textContent = formatCurrency(model.monthlySpend);

  const tdTotOpt = document.createElement('td');
  tdTotOpt.className = 'num mono text-savings';
  tdTotOpt.textContent = formatCurrency(model.optimizedMonthlySpend);

  const tdTotDelta = document.createElement('td');
  tdTotDelta.className = 'num mono text-savings';
  tdTotDelta.textContent = `-${formatCurrency(model.monthlySavings)} (-${model.savingsPct}%)`;

  trTot.append(tdTotLabel, tdTotLeg, tdTotOpt, tdTotDelta);
  tbody.appendChild(trTot);
}

function renderQueryDiff(model = computeModel()) {
  const plan = QUERY_PLANS[state.selectedQueryId];
  const speedup = (plan.latencyBeforeMs / plan.latencyAfterMs).toFixed(1);
  const latencyDropPct = (((plan.latencyBeforeMs - plan.latencyAfterMs) / plan.latencyBeforeMs) * 100).toFixed(1);
  const costDropPct = (((plan.unitCostBefore - plan.unitCostAfter) / plan.unitCostBefore) * 100).toFixed(1);
  const unitDelta = plan.unitCostBefore - plan.unitCostAfter;

  // Reconcile heavy analytical benchmark query share strictly within Tab 1 modeled daily savings (<=35% budget, <=5% volume)
  const maxRunsByVolume = Math.max(1, Math.round(state.dailyRuns * 0.05));
  const maxRunsByBudget = Math.max(1, Math.floor((model.dailySavings * 0.35) / unitDelta));
  const heavyRunsPerDay = Math.min(maxRunsByVolume, maxRunsByBudget);
  const reconciledDailySavings = heavyRunsPerDay * unitDelta;
  const fleetSharePct = ((heavyRunsPerDay / state.dailyRuns) * 100).toFixed(1);

  $('#diffScannedVal').textContent = `${plan.scannedBefore} → ${plan.scannedAfter}`;
  $('#diffScannedDelta').textContent = plan.scannedDelta;

  $('#diffLatencyVal').textContent = `${plan.latencyBeforeMs.toLocaleString('en-US')} ms → ${plan.latencyAfterMs.toLocaleString('en-US')} ms`;
  $('#diffLatencyDelta').textContent = `${speedup}× faster (-${latencyDropPct}%)`;

  $('#diffUnitCostVal').textContent = `$${plan.unitCostBefore.toFixed(4)} → $${plan.unitCostAfter.toFixed(4)}`;
  $('#diffUnitCostDelta').textContent = `-${costDropPct}% per agent invocation`;

  $('#diffFleetSavings').textContent = `${formatCurrency(reconciledDailySavings)} / day`;
  $('#diffFleetContext').textContent = `${heavyRunsPerDay.toLocaleString(
    'en-US'
  )} heavy runs/day (${fleetSharePct}% share) · within ${formatCurrency(model.dailySavings)}/day modeled savings`;

  $('#diffQueryTitle').textContent = plan.title;
  $('#diffQueryDesc').textContent = plan.description;
  $('#diffQueryTag').textContent = plan.tag;
  $('#diffSqlCode').textContent = plan.sql;

  $('#legacyPlanTitle').textContent = plan.legacyTitle;
  $('#legacyPlanBadge').textContent = `${plan.latencyBeforeMs.toLocaleString('en-US')} ms · ${plan.scannedBefore}`;
  $('#legacyBottleneck').textContent = plan.legacyBottleneck;

  $('#optPlanTitle').textContent = plan.optTitle;
  $('#optPlanBadge').textContent = `${plan.latencyAfterMs.toLocaleString('en-US')} ms · ${plan.scannedAfter}`;
  $('#optAdvantage').textContent = plan.optAdvantage;

  const renderStages = (container, stages, totalMs, variant) => {
    container.replaceChildren();
    stages.forEach((stage) => {
      const li = document.createElement('li');
      li.className = 'stage-item';

      const top = document.createElement('div');
      top.className = 'stage-top';

      const op = document.createElement('span');
      op.className = 'stage-op mono';
      op.textContent = stage.op;

      const met = document.createElement('span');
      met.className = 'stage-metrics mono';
      met.textContent = `${stage.ms.toLocaleString('en-US')} ms · ${stage.bytes}`;

      top.append(op, met);

      const track = document.createElement('div');
      track.className = 'stage-bar-track';
      const fill = document.createElement('div');
      fill.className = `stage-bar-fill stage-bar-fill--${variant}`;
      const widthPct = Math.max(4, Math.min(100, Math.round((stage.ms / totalMs) * 100)));
      fill.style.width = `${widthPct}%`;
      track.appendChild(fill);

      const det = document.createElement('p');
      det.className = 'stage-detail';
      det.textContent = stage.detail;

      li.append(top, track, det);
      container.appendChild(li);
    });
  };

  renderStages($('#legacyStagesList'), plan.legacyStages, plan.latencyBeforeMs, 'legacy');
  renderStages($('#optStagesList'), plan.optStages, plan.latencyAfterMs, 'opt');

  const grid = $('#planCompareGrid');
  const legacyCard = $('#legacyPlanCard');
  const optCard = $('#optimizedPlanCard');
  const isSplit = state.diffViewMode === 'split';
  grid.classList.toggle('is-single', !isSplit);
  legacyCard.hidden = state.diffViewMode === 'optimized';
  optCard.hidden = state.diffViewMode === 'legacy';
}

function renderAll() {
  const model = computeModel();

  // Slider outputs & ARIA valuetext
  $('#dailyRunsRange').value = String(state.dailyRuns);
  $('#dailyRunsRange').setAttribute('aria-valuetext', `${state.dailyRuns.toLocaleString('en-US')} daily autonomous agent runs`);
  $('#dailyRunsOut').textContent = `${state.dailyRuns.toLocaleString('en-US')} / day`;
  $('#monthlyRunsSub').textContent = `${formatCompactCount(model.monthlyRuns)} runs / mo`;

  $('#avgScanRange').value = String(state.avgScanMb);
  $('#avgScanRange').setAttribute('aria-valuetext', `${state.avgScanMb} megabytes average data scanned per run`);
  $('#avgScanOut').textContent = `${state.avgScanMb} MB`;
  $('#monthlyVolumeSub').textContent = `${formatTb(model.monthlyTbScanned)} / mo scanned`;

  $('#engineSelect').value = state.engineId;
  $('#engineNote').textContent = model.engine.architectureNote;

  $('#monthlySpendRange').value = String(state.monthlySpend);
  $('#monthlySpendRange').setAttribute('aria-valuetext', `${state.monthlySpend.toLocaleString('en-US')} dollars current monthly compute spend`);
  $('#monthlySpendOut').textContent = formatCurrency(state.monthlySpend);
  $('#annualSpendSub').textContent = `${formatCompactCurrency(model.annualLegacySpend)} / yr baseline`;

  $('#setupCostInline').textContent = formatCurrency(model.implementationCost);

  // Top CFO & VP-Engineering KPI Strip
  $('#kpiAnnualSavings').textContent = formatCurrency(model.annualSavings);
  $('#kpiMonthlySavings').textContent = `${formatCurrency(model.monthlySavings)} / mo saved (${model.savingsPct}%)`;

  $('#kpiCostPer1M').textContent = formatCurrency(model.costPer1MAfter);
  $('#kpiCostPer1MDelta').textContent = `Down from ${formatCurrency(model.costPer1MBefore)} (-${model.savingsPct}%)`;

  $('#kpiLatencyAfter').textContent = `${model.optimizedLatencyMs.toLocaleString('en-US')} ms`;
  $('#kpiLatencyDelta').textContent = `Down from ${model.legacyLatencyMs.toLocaleString('en-US')} ms (-${model.latencyReductionPct}%)`;

  $('#kpiCo2').textContent = `${model.co2ReductionTonsYr.toFixed(1)} t/yr`;
  $('#kpiCo2Sub').textContent = `~${Math.round(model.co2ReductionTonsYr * 2.1)} flights displaced`;

  $('#kpiPayback').textContent = `${model.paybackDays} days`;
  $('#kpiPaybackSub').textContent = `Net Yr-1 ROI: ${model.netYear1RoiPct.toLocaleString('en-US')}%`;

  // Detailed Ledger
  $('#ledgerLegacyMonthly').textContent = formatCurrency(model.monthlySpend);
  $('#ledgerLegacyUnits').textContent = `~${model.legacyUnitsMo.toLocaleString('en-US')} ${model.engine.unitPlural} / mo`;

  $('#ledgerOptMonthly').textContent = formatCurrency(model.optimizedMonthlySpend);
  $('#ledgerOptUnits').textContent = `~${model.optimizedUnitsMo.toLocaleString('en-US')} ${model.engine.unitPlural} / mo`;

  $('#ledgerTbSaved').textContent = formatTb(model.monthlyTbSaved);
  $('#ledgerScanRate').textContent = `${Math.round(model.mode.scanReduction * 100)}% redundant scan avoided`;

  $('#ledgerThreeYr').textContent = formatCurrency(model.threeYearNetSavings);
  $('#ledgerSetupNote').textContent = `Net of ${formatCurrency(model.implementationCost)} rollout`;

  syncPresetButtons();
  syncOptModeCards();
  updateMonthInspector(model);
  renderCumulativeChart(model);
  renderBreakdownChart(model);
  renderQueryDiff(model);
}

function buildJsonBrief() {
  const model = computeModel();
  const activeQuery = QUERY_PLANS[state.selectedQueryId];
  return {
    tool: 'ComputePulse ROI — Autonomous Agent Data-Pipeline Efficiency & Cloud Cost Simulator',
    generatedAt: new Date().toISOString(),
    studio: 'NhanNT Studio',
    inputs: {
      preset: state.activePreset,
      dailyAutonomousAgentRuns: model.dailyRuns,
      monthlyAutonomousAgentRuns: model.monthlyRuns,
      avgDataScannedMbPerRun: model.avgScanMb,
      cloudWarehouseEngine: model.engine.label,
      currentMonthlyComputeSpendUsd: model.monthlySpend,
      optimizationMode: model.mode.label,
      targetSavingsRate: model.mode.savingsRate,
    },
    telemetry: {
      monthlyComputeSavingsUsd: model.monthlySavings,
      annualComputeSavingsUsd: model.annualSavings,
      netYear1SavingsAfterSetupUsd: model.netYear1Savings,
      optimizedMonthlySpendUsd: model.optimizedMonthlySpend,
      annualOptimizedTcoUsd: model.annualOptimizedTco,
      effectiveCostPer1MQueriesBeforeUsd: Number(model.costPer1MBefore.toFixed(2)),
      effectiveCostPer1MQueriesAfterUsd: Number(model.costPer1MAfter.toFixed(2)),
      queryLatencyP95BeforeMs: model.legacyLatencyMs,
      queryLatencyP95AfterMs: model.optimizedLatencyMs,
      queryLatencyReductionPct: model.latencyReductionPct,
      estimatedCo2eReductionTonsPerYear: model.co2ReductionTonsYr,
      estimatedImplementationCostUsd: model.implementationCost,
      deploymentPaybackDays: model.paybackDays,
      netYear1RoiPct: model.netYear1RoiPct,
      threeYearNetCumulativeSavingsUsd: model.threeYearNetSavings,
    },
    monthlyCostBreakdownUsd: model.breakdown,
    cumulative12MonthProjection: model.months,
    queryPlanBenchmark: {
      id: activeQuery.id,
      title: activeQuery.title,
      scannedBefore: activeQuery.scannedBefore,
      scannedAfter: activeQuery.scannedAfter,
      latencyBeforeMs: activeQuery.latencyBeforeMs,
      latencyAfterMs: activeQuery.latencyAfterMs,
      unitCostBeforeUsd: activeQuery.unitCostBefore,
      unitCostAfterUsd: activeQuery.unitCostAfter,
    },
  };
}

function escapeCsvCell(val) {
  const str = String(val);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildCsvModel() {
  const model = computeModel();
  const rows = [
    ['ComputePulse ROI — 12-Month Cloud Compute Efficiency & TCO Model', '', '', '', '', '', '', ''],
    ['Engine', model.engine.label, 'Optimization Mode', model.mode.label, 'Daily Runs', model.dailyRuns, 'Avg Scan (MB)', model.avgScanMb],
    ['Monthly Spend Before ($)', model.monthlySpend, 'Optimized Monthly ($)', model.optimizedMonthlySpend, 'Gross Annual Savings ($)', model.annualSavings, 'Net Yr-1 After Setup ($)', model.netYear1Savings],
    ['Cost/1M Before ($)', model.costPer1MBefore.toFixed(2), 'Cost/1M After ($)', model.costPer1MAfter.toFixed(2), 'p95 Latency (ms)', `${model.legacyLatencyMs} -> ${model.optimizedLatencyMs}`, 'Payback (Days) / CO2e (t/yr)', `${model.paybackDays}d / ${model.co2ReductionTonsYr}`],
    [],
    ['Month', 'Legacy Monthly ($)', 'Optimized Monthly ($)', 'Monthly Savings ($)', 'Legacy Cumulative ($)', 'Optimized Cumulative TCO ($)', 'Gross Cumulative Savings ($)', 'Net Cumulative Savings After Setup ($)'],
    ...model.months.map((m) => [
      m.label,
      m.legacyMonthly,
      m.optimizedMonthly,
      m.monthlySavings,
      m.legacyCum,
      m.optimizedTcoCum,
      m.savingsCum,
      m.netCumAfterSetup,
    ]),
    [],
    ['Cost Breakdown Driver', 'Legacy / Mo ($)', 'Optimized / Mo ($)', 'Monthly Delta ($)', '', '', '', ''],
    ...COST_DRIVERS.map((d) => [
      d.label,
      model.breakdown.legacy[d.key],
      model.breakdown.optimized[d.key],
      model.breakdown.optimized[d.key] - model.breakdown.legacy[d.key],
      '',
      '',
      '',
      '',
    ]),
  ];
  return rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
}

function buildMarkdownSummary() {
  const model = computeModel();
  const q = QUERY_PLANS[state.selectedQueryId];
  const netYr1Sign = model.netYear1Savings >= 0 ? '+' : '-';
  return [
    '# ComputePulse ROI — CFO & VP-Engineering Executive Summary',
    '',
    `- **Cloud Warehouse / Engine:** ${model.engine.label}`,
    `- **Workload Volume:** ${model.dailyRuns.toLocaleString('en-US')} autonomous agent runs/day (${formatCompactCount(model.monthlyRuns)}/mo) · ${model.avgScanMb} MB avg scan (${formatTb(model.monthlyTbScanned)}/mo)`,
    `- **Optimization Tier:** ${model.mode.label} — ${model.mode.summary}`,
    '',
    '## Key Financial & Engineering Telemetry',
    '',
    '| Metric | Legacy Baseline | Optimized Agentic Layer | Delta / Impact |',
    '| --- | ---: | ---: | ---: |',
    `| Monthly Compute Spend | ${formatCurrency(model.monthlySpend)} | ${formatCurrency(model.optimizedMonthlySpend)} | **-${formatCurrency(model.monthlySavings)}/mo (-${model.savingsPct}%)** |`,
    `| Annual Compute Spend (Gross) | ${formatCurrency(model.annualLegacySpend)} | ${formatCurrency(model.annualOptimizedSpend)} | **-${formatCurrency(model.annualSavings)}/yr** |`,
    `| Year-1 Total Cost of Ownership | ${formatCurrency(model.annualLegacySpend)} | ${formatCurrency(model.annualOptimizedTco)} (incl. ${formatCurrency(model.implementationCost)} setup) | **${netYr1Sign}${formatCurrency(Math.abs(model.netYear1Savings))} Net Yr-1** |`,
    `| Effective Cost / 1M Queries | ${formatCurrency(model.costPer1MBefore)} | ${formatCurrency(model.costPer1MAfter)} | **-${model.savingsPct}% unit cost** |`,
    `| Query Latency (p95) | ${model.legacyLatencyMs.toLocaleString('en-US')} ms | ${model.optimizedLatencyMs.toLocaleString('en-US')} ms | **-${model.latencyReductionPct}% faster** |`,
    `| Estimated CO2e Reduction (360d) | — | **${model.co2ReductionTonsYr.toFixed(1)} t/yr saved** | Eliminated scan & idle compute |`,
    `| Deployment Payback Period | ${formatCurrency(model.implementationCost)} setup | **${model.paybackDays} days** | Net Yr-1 ROI: **${model.netYear1RoiPct.toLocaleString('en-US')}%** |`,
    '',
    '## Monthly Cost Driver Decomposition',
    '',
    ...COST_DRIVERS.map((d) => {
      const leg = model.breakdown.legacy[d.key];
      const opt = model.breakdown.optimized[d.key];
      const delta = opt - leg;
      const sign = delta <= 0 ? `-${formatCurrency(Math.abs(delta))}` : `+${formatCurrency(delta)}`;
      return `- **${d.label}:** ${formatCurrency(leg)}/mo → ${formatCurrency(opt)}/mo (${sign})`;
    }),
    '',
    `## Featured Query-Plan Benchmark: ${q.title}`,
    `- **Scanned Data:** ${q.scannedBefore} → ${q.scannedAfter} (${q.scannedDelta})`,
    `- **p95 Latency:** ${q.latencyBeforeMs.toLocaleString('en-US')} ms → ${q.latencyAfterMs.toLocaleString('en-US')} ms`,
    `- **Unit Cost:** $${q.unitCostBefore.toFixed(4)} → $${q.unitCostAfter.toFixed(4)}`,
    '',
    '_Generated live by ComputePulse ROI (NhanNT Studio)._',
  ].join('\n');
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getDateStamp() {
  return new Date().toISOString().slice(0, 10);
}

function handleExportJson() {
  const filename = `computepulse-cfo-brief-${getDateStamp()}.json`;
  downloadFile(filename, JSON.stringify(buildJsonBrief(), null, 2), 'application/json;charset=utf-8');
  showToast(`Downloaded CFO Brief JSON (${filename}).`);
}

function handleExportCsv() {
  const filename = `computepulse-12mo-model-${getDateStamp()}.csv`;
  downloadFile(filename, buildCsvModel(), 'text/csv;charset=utf-8');
  showToast(`Downloaded 12-Month CSV Financial Model (${filename}).`);
}

async function handleCopyMarkdown(statusTarget = null) {
  const md = buildMarkdownSummary();
  try {
    await navigator.clipboard.writeText(md);
    const msg = 'Copied CFO Markdown summary to clipboard.';
    if (statusTarget) statusTarget.textContent = msg;
    showToast(msg);
  } catch {
    if (statusTarget) {
      statusTarget.textContent = 'Clipboard unavailable — select and copy text above (Ctrl+C).';
    } else {
      openBriefDialog('Clipboard blocked — ready to copy manually (Ctrl+C).');
    }
  }
}

function openBriefDialog(initialNote = '') {
  $('#briefContent').textContent = buildMarkdownSummary();
  $('#dialogStatus').textContent = initialNote;
  const dialog = $('#briefDialog');
  if (typeof dialog.showModal === 'function' && !dialog.open) {
    dialog.showModal();
  }
}

function switchTab(targetTab, focusTab = false) {
  state.activeTab = targetTab;
  const isSim = targetTab === 'simulator';

  const simTab = $('#tab-simulator');
  const diffTab = $('#tab-query-diff');

  simTab.classList.toggle('is-active', isSim);
  simTab.setAttribute('aria-selected', String(isSim));
  simTab.setAttribute('tabindex', isSim ? '0' : '-1');
  $('#panel-simulator').hidden = !isSim;

  diffTab.classList.toggle('is-active', !isSim);
  diffTab.setAttribute('aria-selected', String(!isSim));
  diffTab.setAttribute('tabindex', !isSim ? '0' : '-1');
  $('#panel-query-diff').hidden = isSim;

  if (focusTab) {
    (isSim ? simTab : diffTab).focus();
  }
  $('#liveAnnouncer').textContent = isSim
    ? 'Showing Cloud Compute ROI and Spend Model panel'
    : 'Showing Live Query-Plan Diff Preview panel';
}

function applyPreset(presetId) {
  const preset = PRESETS[presetId];
  if (!preset) return;
  state.dailyRuns = preset.dailyRuns;
  state.avgScanMb = preset.avgScanMb;
  state.engineId = preset.engineId;
  state.monthlySpend = preset.monthlySpend;
  state.optMode = preset.optMode;
  renderAll();
  showToast(`Loaded preset: ${preset.label}.`);
}

// Wire workload presets
$$('.preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
});

// Wire sliders & select
$('#dailyRunsRange').addEventListener('input', (e) => {
  state.dailyRuns = Number(e.target.value);
  renderAll();
});

$('#avgScanRange').addEventListener('input', (e) => {
  state.avgScanMb = Number(e.target.value);
  renderAll();
});

$('#engineSelect').addEventListener('change', (e) => {
  state.engineId = e.target.value;
  renderAll();
});

$('#monthlySpendRange').addEventListener('input', (e) => {
  state.monthlySpend = Number(e.target.value);
  renderAll();
});

$$('input[name="optMode"]').forEach((radio) => {
  radio.addEventListener('change', (e) => {
    state.optMode = e.target.value;
    renderAll();
    const mode = OPTIMIZATION_MODES[state.optMode];
    $('#liveAnnouncer').textContent = `Optimization mode set to ${mode.label}`;
  });
});

// Prevent accidental form reload on Enter
$('#simulatorForm').addEventListener('submit', (e) => e.preventDefault());

// Helper buttons
$('#syncSpendBtn').addEventListener('click', () => {
  const monthlyTb = (state.dailyRuns * 30 * state.avgScanMb) / 1_000_000;
  const engineRate = state.engineId === 'snowflake' ? 62 : state.engineId === 'databricks' ? 65 : 54;
  const estimated = Math.round((4500 + monthlyTb * engineRate) / 500) * 500;
  state.monthlySpend = Math.min(250000, Math.max(5000, estimated));
  renderAll();
  showToast(`Estimated baseline monthly spend (${formatCurrency(state.monthlySpend)}) from ${formatTb(monthlyTb)}/mo scan volume.`);
});

$('#resetModelBtn').addEventListener('click', () => {
  state.selectedMonth = 12;
  applyPreset('midmarket');
});

// Month quick-inspect pills
$$('.m-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.selectedMonth = Number(btn.dataset.month);
    const model = computeModel();
    updateMonthInspector(model);
    renderCumulativeChart(model);
  });
});

// Keyboard & click accessible tabs
const tabs = [$('#tab-simulator'), $('#tab-query-diff')];
tabs.forEach((tab, idx) => {
  tab.addEventListener('click', () => switchTab(idx === 0 ? 'simulator' : 'query-diff', false));
  tab.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = idx === 0 ? 'query-diff' : 'simulator';
      switchTab(next, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      switchTab('simulator', true);
    } else if (e.key === 'End') {
      e.preventDefault();
      switchTab('query-diff', true);
    }
  });
});

// Query-plan diff selectors
$$('.pill-btn[data-query]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.selectedQueryId = btn.dataset.query;
    $$('.pill-btn[data-query]').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderQueryDiff();
    $('#liveAnnouncer').textContent = `Loaded query plan: ${QUERY_PLANS[state.selectedQueryId].title}`;
  });
});

$$('.mini-pill[data-diffview]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.diffViewMode = btn.dataset.diffview;
    $$('.mini-pill[data-diffview]').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderQueryDiff();
  });
});

// High-Contrast AAA toggle
$('#contrastToggle').addEventListener('click', (e) => {
  const pressed = document.documentElement.classList.toggle('high-contrast');
  e.currentTarget.setAttribute('aria-pressed', String(pressed));
  $('#liveAnnouncer').textContent = pressed
    ? 'High contrast AAA mode enabled'
    : 'Standard AA contrast mode enabled';
});

// Export buttons & Executive Brief dialog
$('#exportJsonBtn').addEventListener('click', handleExportJson);
$('#exportCsvBtn').addEventListener('click', handleExportCsv);
$('#copyMarkdownBtn').addEventListener('click', () => handleCopyMarkdown(null));
$('#openBriefBtn').addEventListener('click', () => openBriefDialog(''));
$('#closeBriefBtn').addEventListener('click', () => $('#briefDialog').close());
$('#briefDialog').addEventListener('click', (e) => {
  const dialog = e.currentTarget;
  if (e.target !== dialog || (e.clientX === 0 && e.clientY === 0)) return;
  const rect = dialog.getBoundingClientRect();
  const outside =
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom;
  if (outside) dialog.close();
});
$('#dialogCopyMdBtn').addEventListener('click', () => handleCopyMarkdown($('#dialogStatus')));
$('#dialogJsonBtn').addEventListener('click', () => {
  handleExportJson();
  $('#dialogStatus').textContent = 'JSON brief downloaded.';
});
$('#dialogCsvBtn').addEventListener('click', () => {
  handleExportCsv();
  $('#dialogStatus').textContent = 'CSV model downloaded.';
});

// Initial render
renderAll();
