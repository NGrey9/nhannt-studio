/**
 * NarrativeAtlas — Solana & Cross-Crypto Narrative Rotation Tracker & Auto-Editorial Engine
 * Pure zero-dependency ESM module shared identically between Node tests and browser.
 *
 * Tracks canonical market narratives from CoinGecko `/api/v3/coins/categories`,
 * computes exact market-cap share (summing strictly to 100.0%), 24h relative strength
 * spreads vs median sector (bps), capital rotation regime score (Flight-to-Quality vs
 * Risk-On Beta), and synthesizes a publication-ready Weekly Solana Research Note.
 */

import { median, round } from './survival-study.mjs';
import { ATTRIBUTION } from './coingecko-client.mjs';

export const TRACKED_NARRATIVES = Object.freeze([
  {
    id: 'real-world-assets-rwa',
    shortName: 'Tokenized RWA',
    pillar: 'quality',
    color: '#0F766E',
  },
  {
    id: 'decentralized-finance-defi',
    shortName: 'DeFi Protocols',
    pillar: 'quality',
    color: '#115E59',
  },
  {
    id: 'decentralized-exchange',
    shortName: 'DEX Infrastructure',
    pillar: 'quality',
    color: '#1D4ED8',
  },
  {
    id: 'artificial-intelligence',
    shortName: 'AI Infrastructure',
    pillar: 'growth',
    color: '#B45309',
  },
  {
    id: 'depin',
    shortName: 'DePIN Networks',
    pillar: 'growth',
    color: '#D97706',
  },
  {
    id: 'ai-agents',
    shortName: 'AI Agents',
    pillar: 'risk-on',
    color: '#BE123C',
  },
  {
    id: 'payment-solutions',
    shortName: 'Payments',
    pillar: 'quality',
    color: '#047857',
  },
  {
    id: 'solana-meme-coins',
    shortName: 'Solana Memecoins',
    pillar: 'risk-on',
    color: '#9F1239',
  },
  {
    id: 'meme-token',
    shortName: 'Broad Memecoins',
    pillar: 'risk-on',
    color: '#881337',
  },
]);

export function formatCompactUsd(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

export function formatSignedPct(value, decimals = 2) {
  const n = Number(value) || 0;
  return `${n >= 0 ? '+' : ''}${n.toFixed(decimals)}%`;
}

export function formatSignedBps(value) {
  const n = Math.round(Number(value) || 0);
  return `${n >= 0 ? '+' : ''}${n} bps`;
}

/**
 * Analyzes CoinGecko `/coins/categories` array into a structured Narrative Rotation report.
 * Market-cap shares across active tracked narratives are normalized to sum strictly to 100.00%.
 */
export function analyzeNarrativeRotation(rawCategories, { asOfIso = new Date().toISOString() } = {}) {
  const byId = new Map();
  for (const c of rawCategories || []) {
    if (c && c.id) byId.set(c.id, c);
  }

  const stablecoinRaw = byId.get('stablecoins') || null;
  const stablecoins = stablecoinRaw
    ? {
        id: 'stablecoins',
        name: stablecoinRaw.name || 'Stablecoins',
        marketCapUsd: Number(stablecoinRaw.market_cap) || 0,
        change24hPct: round(Number(stablecoinRaw.market_cap_change_24h) || 0, 2),
        volume24hUsd: Number(stablecoinRaw.volume_24h) || 0,
      }
    : null;

  const matched = [];
  for (const spec of TRACKED_NARRATIVES) {
    const raw = byId.get(spec.id);
    if (!raw) continue;
    const marketCapUsd = Math.max(0, Number(raw.market_cap) || 0);
    if (marketCapUsd <= 0) continue;
    const change24hPct = round(Number(raw.market_cap_change_24h) || 0, 2);
    const volume24hUsd = Math.max(0, Number(raw.volume_24h) || 0);
    const velocityPct = marketCapUsd > 0 ? round((volume24hUsd / marketCapUsd) * 100, 2) : 0;

    matched.push({
      id: spec.id,
      shortName: spec.shortName,
      name: raw.name || spec.shortName,
      pillar: spec.pillar,
      color: spec.color,
      marketCapUsd,
      change24hPct,
      volume24hUsd,
      velocityPct,
      topCoins: Array.isArray(raw.top_3_coins_id) ? raw.top_3_coins_id.slice(0, 3) : [],
    });
  }

  const totalTrackedMcap = matched.reduce((acc, s) => acc + s.marketCapUsd, 0);
  const totalTrackedVol = matched.reduce((acc, s) => acc + s.volume24hUsd, 0);
  const medianChange24h = round(median(matched.map((s) => s.change24hPct)), 2);

  // Compute exact shares summing to 100.00% (adjusting largest item by rounding residual)
  const sectors = matched.map((s) => {
    const rawShare = totalTrackedMcap > 0 ? (s.marketCapUsd / totalTrackedMcap) * 100 : 0;
    const relativeStrengthBps = Math.round((s.change24hPct - medianChange24h) * 100);
    let regimeTag = 'Inline';
    if (relativeStrengthBps >= 300) {
      regimeTag = s.change24hPct >= 0 ? 'Momentum Leader' : 'Defensive Outperformer';
    } else if (relativeStrengthBps <= -250) {
      regimeTag = 'High-Beta Lag';
    }

    return {
      ...s,
      marketCapSharePct: round(rawShare, 2),
      relativeStrengthBps,
      regimeTag,
    };
  });

  if (sectors.length > 0 && totalTrackedMcap > 0) {
    const sumPct = round(
      sectors.reduce((acc, s) => acc + s.marketCapSharePct, 0),
      2,
    );
    const residual = round(100 - sumPct, 2);
    if (Math.abs(residual) > 0 && Math.abs(residual) <= 0.1) {
      let maxIdx = 0;
      for (let i = 1; i < sectors.length; i++) {
        if (sectors[i].marketCapUsd > sectors[maxIdx].marketCapUsd) maxIdx = i;
      }
      sectors[maxIdx].marketCapSharePct = round(sectors[maxIdx].marketCapSharePct + residual, 2);
    }
  }

  // Capital Rotation Score: -100 (Flight-to-Quality) to +100 (Risk-On Beta Expansion)
  const qualitySectors = sectors.filter((s) => s.pillar === 'quality');
  const riskOnSectors = sectors.filter((s) => s.pillar === 'risk-on');
  const avgQualityChg = qualitySectors.length
    ? qualitySectors.reduce((acc, s) => acc + s.change24hPct, 0) / qualitySectors.length
    : 0;
  const avgRiskOnChg = riskOnSectors.length
    ? riskOnSectors.reduce((acc, s) => acc + s.change24hPct, 0) / riskOnSectors.length
    : 0;
  const riskMinusQualityPct = round(avgRiskOnChg - avgQualityChg, 2);
  // Scale +/- 12% spread into [-100, +100]
  const rotationScore = Math.max(-100, Math.min(100, Math.round((riskMinusQualityPct / 12) * 100)));

  let rotationRegime = 'Balanced Rotation';
  let rotationSummary = 'Capital is rotating evenly between infrastructure quality and speculative beta.';
  if (rotationScore <= -25) {
    rotationRegime = 'Flight-to-Quality';
    rotationSummary = `Quality narratives (RWA, DeFi, DEX, Payments) are outperforming high-beta sectors (Memecoins, AI Agents) by ${Math.abs(riskMinusQualityPct).toFixed(2)} pts over 24h.`;
  } else if (rotationScore >= 25) {
    rotationRegime = 'Risk-On Beta Expansion';
    rotationSummary = `High-beta narratives (Solana Memecoins, AI Agents) are outperforming defensive sectors by ${riskMinusQualityPct.toFixed(2)} pts over 24h.`;
  }

  const byRelStrength = [...sectors].sort((a, b) => b.relativeStrengthBps - a.relativeStrengthBps);
  const byVelocity = [...sectors].sort((a, b) => b.velocityPct - a.velocityPct);
  const leader = byRelStrength[0] || null;
  const laggard = byRelStrength[byRelStrength.length - 1] || null;
  const highestVelocity = byVelocity[0] || null;
  const rwaSector = sectors.find((s) => s.id === 'real-world-assets-rwa') || null;
  const solMemeSector = sectors.find((s) => s.id === 'solana-meme-coins') || null;
  const dispersionBps =
    leader && laggard ? leader.relativeStrengthBps - laggard.relativeStrengthBps : 0;

  return {
    asOfIso,
    totalTrackedMcapUsd: round(totalTrackedMcap, 2),
    totalTrackedVolume24hUsd: round(totalTrackedVol, 2),
    medianChange24hPct: medianChange24h,
    shareSumPct: round(
      sectors.reduce((acc, s) => acc + s.marketCapSharePct, 0),
      2,
    ),
    rotationScore,
    rotationRegime,
    rotationSummary,
    riskMinusQualityPct,
    dispersionBps,
    stablecoins,
    highlights: {
      leader,
      laggard,
      highestVelocity,
      rwaSector,
      solMemeSector,
      rwaVsSolMemeBps:
        rwaSector && solMemeSector
          ? Math.round((rwaSector.change24hPct - solMemeSector.change24hPct) * 100)
          : 0,
    },
    sectors: sectors.sort((a, b) => b.marketCapUsd - a.marketCapUsd),
  };
}

/**
 * Synthesizes a publication-ready 4-paragraph Weekly Solana Research Briefing in Markdown
 * and structured sections directly from live survival + narrative + Solana leader metrics.
 */
export function generateEditorialNote({
  survivalReport,
  narrativeReport,
  solanaLeaders = [],
  asOfIso = null,
}) {
  const iso = asOfIso || narrativeReport?.asOfIso || survivalReport?.asOfIso || new Date().toISOString();
  const dateObj = new Date(iso);
  const issueDate = Number.isNaN(dateObj.getTime())
    ? 'December 2026'
    : dateObj.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      });

  const leader = narrativeReport?.highlights?.leader;
  const laggard = narrativeReport?.highlights?.laggard;
  const rwa = narrativeReport?.highlights?.rwaSector;
  const solMeme = narrativeReport?.highlights?.solMemeSector;
  const highestVel = narrativeReport?.highlights?.highestVelocity;
  const stable = narrativeReport?.stablecoins;

  const survOverall = survivalReport?.overall || {};
  const survHi = survivalReport?.highlights || {};
  const threshLabel =
    (survivalReport?.thresholdUsd || 25_000) >= 1_000_000
      ? `$${((survivalReport?.thresholdUsd || 25_000) / 1_000_000).toFixed(1)}M`
      : `$${Math.round((survivalReport?.thresholdUsd || 25_000) / 1000)}K`;

  const solCoin = (solanaLeaders || []).find(
    (c) => String(c.id || '').toLowerCase() === 'solana' || String(c.symbol || '').toLowerCase() === 'sol',
  );
  const nonStableLeaders = (solanaLeaders || [])
    .filter((c) => !['usdt', 'usdc', 'usds', 'pyusd', 'fdusd', 'dai'].includes(String(c.symbol || '').toLowerCase()))
    .slice(0, 4);

  const rwaSpreadBps = narrativeReport?.highlights?.rwaVsSolMemeBps ?? 0;

  // Headline & Dek
  const headline =
    narrativeReport?.rotationScore <= -20
      ? `Flight to Quality: ${leader?.shortName || 'RWA'} Outperforms ${laggard?.shortName || 'Memecoins'} by ${Math.round(Math.abs(narrativeReport.dispersionBps))} bps While Fresh Solana Launches Shed Liquidity`
      : narrativeReport?.rotationScore >= 20
        ? `Risk-On Impulse: ${leader?.shortName || 'High-Beta'} Leads Sector Rotation as ${survHi.topRetentionVenue || 'Solana DEX'} Anchors On-Chain Depth`
        : `Solana Long-Tail Liquidity Barometer: ${survHi.freshSurvivalPct}% Fresh Pool Survival Amid ${narrativeReport?.dispersionBps || 0} bps Sector Dispersion`;

  const dek = `An empirical read of ${survOverall.poolCount || 0} live Solana DEX pools and ${narrativeReport?.sectors?.length || 0} CoinGecko market narratives as of ${issueDate}.`;

  // Paragraph 1: Macro & Narrative Rotation Lead
  const p1 =
    `Across ${formatCompactUsd(narrativeReport?.totalTrackedMcapUsd || 0)} in tracked thematic crypto capitalization, the market is signaling a **${narrativeReport?.rotationRegime || 'Balanced'}** regime (Rotation Index: **${narrativeReport?.rotationScore ?? 0}** on a −100 to +100 scale). ` +
    `${leader ? `**${leader.shortName}** leads relative performance at ${formatSignedPct(leader.change24hPct)} (${formatSignedBps(leader.relativeStrengthBps)} vs the ${formatSignedPct(narrativeReport?.medianChange24hPct || 0)} sector median, holding ${leader.marketCapSharePct}% of tracked share)` : 'Defensive sectors lead relative performance'}` +
    `${laggard ? `, whereas **${laggard.shortName}** lags at ${formatSignedPct(laggard.change24hPct)} (${formatSignedBps(laggard.relativeStrengthBps)}) — a cross-sector dispersion of **${narrativeReport?.dispersionBps || 0} bps**.` : '.'} ` +
    `${rwa && solMeme ? `Specifically, Tokenized RWA (${formatCompactUsd(rwa.marketCapUsd)}) outperformed Solana Memecoins (${formatCompactUsd(solMeme.marketCapUsd)}) by **${formatSignedBps(rwaSpreadBps)}** over the past 24 hours.` : ''}` +
    `${stable ? ` Meanwhile, Stablecoins stand at ${formatCompactUsd(stable.marketCapUsd)} (${formatSignedPct(stable.change24hPct)}), highlighting ample sideline dry powder.` : ''}`;

  // Paragraph 2: Launchpad Liquidity Survival Evidence
  const freshCohort = survivalReport?.byCohort?.find((c) => c.cohortId === '<24h');
  const matureCohort = survivalReport?.byCohort?.find((c) => c.cohortId === '30d+');
  const p2 =
    `On-chain Solana pool forensics confirm why narrative rotation matters for LP survival. Across **${survOverall.poolCount || 0} live pools** spanning PumpSwap, Raydium, Meteora, and Orca, only **${survHi.freshSurvivalPct ?? 0}%** of brand-new launches (<24h cohort, n=${freshCohort?.poolCount || 0}) maintain at least ${threshLabel} in real reserve liquidity, compared with **${survHi.matureSurvivalPct ?? 0}%** among established 30d+ survivors (n=${matureCohort?.poolCount || 0}) — a **${Math.abs(survHi.survivalGapPts || 0).toFixed(1)} percentage-point** survivorship chasm. ` +
    `At the venue layer, **${survHi.topRetentionVenue || 'Orca'}** anchors structural depth with a **${survHi.topRetentionPct ?? 0}%** retention rate, whereas **${survHi.lowestRetentionVenue || 'PumpSwap'}** absorbs the sharpest launchpad turnover (${survHi.lowestRetentionPct ?? 0}% above ${threshLabel}).`;

  // Paragraph 3: Capital Velocity & Solana Ecosystem Tape
  const leaderTape = nonStableLeaders
    .map((c) => `${String(c.symbol || '').toUpperCase()} (${formatCompactUsd(c.market_cap)} cap, ${formatSignedPct(c.price_change_percentage_24h || 0)})`)
    .join(', ');
  const p3 =
    `Liquidity velocity tells a sharper story than headline market cap alone. ` +
    `${highestVel ? `Among CoinGecko categories, **${highestVel.shortName}** exhibits the highest daily turnover at **${highestVel.velocityPct}%** Volume/MCap (${formatCompactUsd(highestVel.volume24hUsd)} in 24h volume). ` : ''}` +
    `On Solana DEXs, **${survHi.topVelocityVenue || 'Meteora'}** leads LP capital efficiency with a median **${Number(survHi.topVelocityTurnover || 0).toFixed(2)}×** daily Volume-to-Reserve ratio. ` +
    `${solCoin ? `Benchmark SOL trades at **$${Number(solCoin.current_price || 0).toFixed(2)}** (${formatSignedPct(solCoin.price_change_percentage_24h || 0)} 24h, ${formatCompactUsd(solCoin.market_cap)} market cap). ` : ''}` +
    `${leaderTape ? `Key non-stablecoin Solana ecosystem leaders on the tape: ${leaderTape}.` : ''}`;

  // Paragraph 4: Editorial Takeaway ("What the numbers mean")
  const p4 =
    `**What the numbers mean:** Speculative long-tail issuance on Solana continues at high velocity, yet capital survival remains brutally selective. ` +
    `When sector dispersion widens to ${narrativeReport?.dispersionBps || 0} bps and fresh launchpad pools retain ${threshLabel}+ liquidity only ${survHi.freshSurvivalPct ?? 0}% of the time, durable fee generation migrates toward deep, multi-week venues (${survHi.topRetentionVenue || 'Orca'} & ${survHi.topVelocityVenue || 'Meteora'}) and cash-flow-anchored narratives (${leader?.shortName || 'Tokenized RWA'}). ` +
    `Writers, LPs, and researchers should track liquidity retention curves alongside relative sector strength rather than chasing 24h launchpad volume spikes.`;

  // Key Numbers Markdown Table
  const tableRows = (narrativeReport?.sectors || []).slice(0, 6).map((s) => {
    return `| ${s.shortName} | ${formatCompactUsd(s.marketCapUsd)} | ${s.marketCapSharePct.toFixed(1)}% | ${formatSignedPct(s.change24hPct)} | ${formatSignedBps(s.relativeStrengthBps)} | ${s.velocityPct.toFixed(1)}% |`;
  });

  const markdownTable = [
    '| Sector Narrative | Market Cap | Tracked Share | 24h Change | Rel. Strength vs Median | 24h Vol/MCap |',
    '| :--- | ---: | ---: | ---: | ---: | ---: |',
    ...tableRows,
  ].join('\n');

  const markdown = [
    `# ${headline}`,
    '',
    `*${dek}*`,
    '',
    `> **NarrativeAtlas Weekly Solana Research Note** · Published ${issueDate} · ${ATTRIBUTION.label} (${ATTRIBUTION.url})`,
    '',
    p1,
    '',
    p2,
    '',
    p3,
    '',
    '### Sector Narrative Rotation Snapshot',
    '',
    markdownTable,
    '',
    p4,
    '',
    '---',
    `*Source & Attribution: ${ATTRIBUTION.label} (${ATTRIBUTION.url}) & GeckoTerminal Solana On-Chain Pools. Generated live by NarrativeAtlas.*`,
  ].join('\n');

  return {
    issueDate,
    asOfIso: iso,
    headline,
    dek,
    paragraphs: [p1, p2, p3, p4],
    tableRows: (narrativeReport?.sectors || []).slice(0, 6),
    markdown,
    attribution: ATTRIBUTION,
  };
}
