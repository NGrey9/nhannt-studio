// AegisFlow — Pure SVG Visualization & Safe HTML Rendering Helpers.
// Every dynamic string passes through esc() to eliminate XSS vectors.

import { AGENT_DAG } from '../engine/orchestrator.mjs';

export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const NODE_STYLE = Object.freeze({
  done: {
    stroke: '#10B981',
    fill: '#0A1E1C',
    badgeBg: 'rgba(16,185,129,0.22)',
    badgeText: '#34D399',
    label: 'VERIFIED',
  },
  awaiting_hitl: {
    stroke: '#F59E0B',
    fill: '#231A09',
    badgeBg: 'rgba(245,158,11,0.24)',
    badgeText: '#FCD34D',
    label: 'AWAITING HITL',
  },
  quarantined: {
    stroke: '#F43F5E',
    fill: '#240E16',
    badgeBg: 'rgba(244,63,94,0.24)',
    badgeText: '#FDA4AF',
    label: 'QUARANTINED',
  },
  warn: {
    stroke: '#F59E0B',
    fill: '#22180A',
    badgeBg: 'rgba(245,158,11,0.22)',
    badgeText: '#FCD34D',
    label: 'CHECK WARN',
  },
  running: {
    stroke: '#38BDF8',
    fill: '#0A1D2C',
    badgeBg: 'rgba(56,189,248,0.24)',
    badgeText: '#7DD3FC',
    label: 'RUNNING',
  },
  skipped: {
    stroke: '#475569',
    fill: '#0E1523',
    badgeBg: 'rgba(148,163,184,0.16)',
    badgeText: '#94A3B8',
    label: 'SKIPPED',
  },
  pending: {
    stroke: '#334155',
    fill: '#0D1422',
    badgeBg: 'rgba(148,163,184,0.14)',
    badgeText: '#94A3B8',
    label: 'PENDING',
  },
});

/** Render the 5-Agent Execution DAG SVG with zero overlapping labels and crisp status halos. */
export function renderAgentDagSvg(mission) {
  const width = 1140;
  const height = 178;
  const boxW = 190;
  const boxH = 128;
  const startX = 16;
  const gapX = 39;
  const topY = 24;

  const traceByAgent = new Map();
  for (const step of mission?.trace ?? []) {
    const prev = traceByAgent.get(step.agent) || { ms: 0, tokens: 0, tool: step.tool, count: 0 };
    prev.ms += step.durationMs || 0;
    prev.tokens += step.tokens || 0;
    prev.tool = step.tool;
    prev.count += 1;
    traceByAgent.set(step.agent, prev);
  }

  const connectors = [];
  const nodes = [];

  AGENT_DAG.forEach((agent, idx) => {
    const x = startX + idx * (boxW + gapX);
    const status = mission?.agentStatus?.[agent.id] || 'pending';
    const st = NODE_STYLE[status] || NODE_STYLE.pending;
    const stats = traceByAgent.get(agent.id);

    if (idx < AGENT_DAG.length - 1) {
      const x1 = x + boxW;
      const x2 = x + boxW + gapX - 4;
      const midY = topY + boxH / 2;
      const activeEdge = status === 'done';
      const edgeColor = activeEdge ? '#10B981' : (status === 'awaiting_hitl' ? '#F59E0B' : '#334155');
      connectors.push(`
        <line x1="${x1}" y1="${midY}" x2="${x2}" y2="${midY}" stroke="${edgeColor}" stroke-width="2.2" ${activeEdge ? '' : 'stroke-dasharray="5 4"'} />
        <polygon points="${x2 + 4},${midY} ${x2 - 5},${midY - 5} ${x2 - 5},${midY + 5}" fill="${edgeColor}" />
      `);
    }

    const toolLine = stats ? stats.tool : 'standby';
    const metricLine = stats ? `${stats.ms}ms · ${stats.tokens.toLocaleString()} tok` : 'Not executed';

    nodes.push(`
      <g transform="translate(${x}, ${topY})">
        <rect x="0" y="0" width="${boxW}" height="${boxH}" rx="12" fill="${st.fill}" stroke="${st.stroke}" stroke-width="1.6" />
        <rect x="12" y="12" width="24" height="20" rx="5" fill="rgba(255,255,255,0.06)" />
        <text x="24" y="26" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">0${agent.order}</text>

        <rect x="78" y="12" width="100" height="20" rx="6" fill="${st.badgeBg}" />
        <text x="128" y="25.5" text-anchor="middle" fill="${st.badgeText}" font-family="Inter, sans-serif" font-size="9.5" font-weight="700" letter-spacing="0.4">${esc(st.label)}</text>

        <text x="14" y="56" fill="#FFFFFF" font-family="Space Grotesk, Inter, sans-serif" font-size="15.5" font-weight="700">${esc(agent.name)}</text>
        <text x="14" y="74" fill="#94A3B8" font-family="Inter, sans-serif" font-size="11.5">${esc(agent.role)}</text>

        <line x1="12" y1="86" x2="${boxW - 12}" y2="86" stroke="rgba(148,163,184,0.16)" stroke-width="1" />
        <text x="14" y="102" fill="#7DD3FC" font-family="JetBrains Mono, monospace" font-size="10.5">${esc(toolLine.slice(0, 22))}</text>
        <text x="14" y="118" fill="#CBD5E1" font-family="JetBrains Mono, monospace" font-size="10">${esc(metricLine)}</text>
      </g>
    `);
  });

  return `
    <svg class="dag-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="5-Agent Autonomous Remediation DAG">
      ${connectors.join('')}
      ${nodes.join('')}
    </svg>
  `;
}

/** Render a crisp radial SVG blast-radius gauge (0..100). */
export function renderBlastGaugeSvg(score) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 52;
  const cx = 72;
  const cy = 72;
  const circ = 2 * Math.PI * radius;
  const arcLen = circ * 0.75;
  const filled = arcLen * (clamped / 100);
  const strokeColor = clamped >= 75 ? '#F43F5E' : clamped >= 45 ? '#F59E0B' : '#10B981';
  const tierLabel = clamped >= 75 ? 'CRITICAL BLAST' : clamped >= 45 ? 'ELEVATED RISK' : 'CONTAINED';

  return `
    <svg width="144" height="132" viewBox="0 0 144 132" role="img" aria-label="Blast radius ${clamped} out of 100">
      <g transform="rotate(135 ${cx} ${cy})">
        <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="10"
          stroke-dasharray="${arcLen.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" />
        <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${strokeColor}" stroke-width="10"
          stroke-dasharray="${filled.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" />
      </g>
      <text x="${cx}" y="68" text-anchor="middle" fill="#FFFFFF" font-family="Space Grotesk, sans-serif" font-size="28" font-weight="700">${clamped}</text>
      <text x="${cx}" y="86" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="10">/ 100 SCORE</text>
      <text x="${cx}" y="120" text-anchor="middle" fill="${strokeColor}" font-family="Inter, sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.6">${tierLabel}</text>
    </svg>
  `;
}

/** Render a syntax-tinted unified diff or hardened output block with strict HTML escaping. */
export function renderDiffHtml(mission, mode = 'diff') {
  if (!mission) return '<div class="empty-state">No mission executed yet.</div>';
  if (!mission.patchedText) {
    const label = mission.status === 'AWAITING_APPROVAL'
      ? 'Patch generation is intentionally held at the HITL Policy Gate. Click "Approve & Verify Patch" above to synthesize and verify.'
      : 'Patch execution was quarantined by human operator. Original artifact remains untouched.';
    return `<div class="empty-state">${esc(label)}</div>`;
  }

  if (mode === 'patched') {
    return `<pre class="patched-pre">${esc(mission.patchedText)}</pre>`;
  }

  const rows = (mission.diff ?? []).map((entry) => {
    const sigil = entry.op === 'add' ? '+' : entry.op === 'del' ? '-' : ' ';
    const lnOld = entry.lineOld ?? '';
    const lnNew = entry.lineNew ?? '';
    return `<div class="diff-line op-${esc(entry.op)}"><span class="diff-ln">${esc(lnOld)}</span><span class="diff-ln">${esc(lnNew)}</span><span class="diff-sigil">${sigil}</span><span class="diff-code">${esc(entry.text)}</span></div>`;
  });

  return rows.join('') || '<div class="empty-state">Zero changes required — artifact already hardened.</div>';
}
