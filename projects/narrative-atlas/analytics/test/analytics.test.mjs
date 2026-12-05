import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  ATTRIBUTION,
  fetchCoinGeckoCategories,
  fetchSolanaEcosystemMarkets,
  fetchSolanaNewPools,
  fetchSolanaDexPools,
} from '../coingecko-client.mjs';
import {
  analyzeSurvivalStudy,
  classifyAgeCohort,
  mapDexToVenue,
  normalizePool,
} from '../survival-study.mjs';
import {
  analyzeNarrativeRotation,
  generateEditorialNote,
} from '../narrative-rotation.mjs';
import {
  buildEmbedUrl,
  buildIframeSnippet,
  parseEmbedParams,
  renderEmbedSvg,
} from '../embed-builder.mjs';

const NOW_MS = Date.parse('2026-12-05T12:00:00Z');
const hoursAgoIso = (h) => new Date(NOW_MS - h * 3_600_000).toISOString();

const FIXTURE_RAW_POOLS = [
  // <24h Fresh PumpSwap launches (mostly low reserve, 1 outlier)
  {
    id: 'solana_fresh_1',
    attributes: {
      address: 'FreshPool1111111111111111111111111111111111',
      name: 'MEMEA / SOL',
      pool_created_at: hoursAgoIso(2),
      reserve_in_usd: '4200',
      fdv_usd: '12000',
      volume_usd: { h24: '9500' },
      transactions: { h24: { buys: 40, sells: 30, unique_traders: 28 } },
      price_change_percentage: { h24: '-22.5' },
      base_token_price_usd: '0.00012',
    },
    relationships: { dex: { data: { id: 'pump-fun' } } },
  },
  {
    id: 'solana_fresh_2',
    attributes: {
      address: 'FreshPool2222222222222222222222222222222222',
      name: 'MEMEB / SOL',
      pool_created_at: hoursAgoIso(8),
      reserve_in_usd: '8500',
      fdv_usd: '19000',
      volume_usd: { h24: '18000' },
      transactions: { h24: { buys: 65, sells: 50, unique_traders: 41 } },
      price_change_percentage: { h24: '14.2' },
      base_token_price_usd: '0.00031',
    },
    relationships: { dex: { data: { id: 'pumpswap' } } },
  },
  {
    id: 'solana_fresh_3',
    attributes: {
      address: 'FreshPool3333333333333333333333333333333333',
      name: 'FRESHPRO / SOL',
      pool_created_at: hoursAgoIso(14),
      reserve_in_usd: '45000',
      fdv_usd: '250000',
      volume_usd: { h24: '180000' },
      transactions: { h24: { buys: 210, sells: 180, unique_traders: 155 } },
      price_change_percentage: { h24: '68.0' },
      base_token_price_usd: '0.012',
    },
    relationships: { dex: { data: { id: 'pumpswap' } } },
  },
  // 1-7d Early pools
  {
    id: 'solana_early_1',
    attributes: {
      address: 'EarlyPool1111111111111111111111111111111111',
      name: 'VIDA / SOL',
      pool_created_at: hoursAgoIso(72),
      reserve_in_usd: '240000',
      fdv_usd: '1200000',
      volume_usd: { h24: '620000' },
      transactions: { h24: { buys: 420, sells: 390, unique_traders: 290 } },
      price_change_percentage: { h24: '8.4' },
      base_token_price_usd: '0.24',
    },
    relationships: { dex: { data: { id: 'pumpswap' } } },
  },
  {
    id: 'solana_early_2',
    attributes: {
      address: 'EarlyPool2222222222222222222222222222222222',
      name: 'RAYNEW / SOL',
      pool_created_at: hoursAgoIso(96),
      reserve_in_usd: '15000',
      fdv_usd: '65000',
      volume_usd: { h24: '22000' },
      transactions: { h24: { buys: 30, sells: 32, unique_traders: 25 } },
      price_change_percentage: { h24: '-11.0' },
      base_token_price_usd: '0.008',
    },
    relationships: { dex: { data: { id: 'raydium-clmm' } } },
  },
  // 7-30d Mid pools
  {
    id: 'solana_mid_1',
    attributes: {
      address: 'MidPool111111111111111111111111111111111111',
      name: 'ANT / USDC',
      pool_created_at: hoursAgoIso(24 * 16),
      reserve_in_usd: '290000',
      fdv_usd: '18500000',
      volume_usd: { h24: '1450000' },
      transactions: { h24: { buys: 950, sells: 880, unique_traders: 610 } },
      price_change_percentage: { h24: '-3.1' },
      base_token_price_usd: '1.14',
    },
    relationships: { dex: { data: { id: 'meteora-damm-v2' } } },
  },
  // 30d+ Survivors
  {
    id: 'solana_old_1',
    attributes: {
      address: 'OldPool111111111111111111111111111111111111',
      name: 'SOL / USDC',
      pool_created_at: hoursAgoIso(24 * 180),
      reserve_in_usd: '9400000',
      fdv_usd: '33000000000',
      volume_usd: { h24: '13400000' },
      transactions: { h24: { buys: 4800, sells: 4500, unique_traders: 2400 } },
      price_change_percentage: { h24: '-12.4' },
      base_token_price_usd: '56.40',
    },
    relationships: { dex: { data: { id: 'raydium' } } },
  },
  {
    id: 'solana_old_2',
    attributes: {
      address: 'OldPool222222222222222222222222222222222222',
      name: 'SOL / USDC',
      pool_created_at: hoursAgoIso(24 * 200),
      reserve_in_usd: '13480000',
      fdv_usd: '33000000000',
      volume_usd: { h24: '24100000' },
      transactions: { h24: { buys: 6100, sells: 5900, unique_traders: 3200 } },
      price_change_percentage: { h24: '-12.1' },
      base_token_price_usd: '56.45',
    },
    relationships: { dex: { data: { id: 'orca' } } },
  },
];

const FIXTURE_CATEGORIES = [
  { id: 'stablecoins', name: 'Stablecoins', market_cap: 277_555_000_000, market_cap_change_24h: 0.23, volume_24h: 183_850_000_000 },
  { id: 'real-world-assets-rwa', name: 'Real World Assets (RWA)', market_cap: 67_194_000_000, market_cap_change_24h: -2.74, volume_24h: 4_212_000_000 },
  { id: 'decentralized-finance-defi', name: 'Decentralized Finance (DeFi)', market_cap: 48_255_000_000, market_cap_change_24h: -8.96, volume_24h: 5_100_000_000 },
  { id: 'decentralized-exchange', name: 'Decentralized Exchange (DEX)', market_cap: 22_374_000_000, market_cap_change_24h: -9.53, volume_24h: 4_137_000_000 },
  { id: 'artificial-intelligence', name: 'Artificial Intelligence (AI)', market_cap: 14_087_000_000, market_cap_change_24h: -14.29, volume_24h: 2_492_000_000 },
  { id: 'depin', name: 'DePIN', market_cap: 6_005_000_000, market_cap_change_24h: -13.64, volume_24h: 726_000_000 },
  { id: 'ai-agents', name: 'AI Agents', market_cap: 2_278_000_000, market_cap_change_24h: -9.88, volume_24h: 353_000_000 },
  { id: 'payment-solutions', name: 'Payment Solutions', market_cap: 1_419_000_000, market_cap_change_24h: -10.76, volume_24h: 176_000_000 },
  { id: 'solana-meme-coins', name: 'Solana Meme', market_cap: 1_547_000_000, market_cap_change_24h: -14.39, volume_24h: 541_000_000 },
  { id: 'meme-token', name: 'Meme', market_cap: 15_954_000_000, market_cap_change_24h: -16.62, volume_24h: 2_915_000_000 },
];

const FIXTURE_LEADERS = [
  { id: 'solana', symbol: 'sol', name: 'Solana', current_price: 56.41, market_cap: 33_436_000_000, price_change_percentage_24h: -17.03 },
  { id: 'chainlink', symbol: 'link', name: 'Chainlink', current_price: 7.41, market_cap: 5_677_000_000, price_change_percentage_24h: -13.28 },
];

describe('Solana Launchpad Liquidity Survival Study', () => {
  it('maps DEX IDs to canonical venues and classifies age cohorts accurately', () => {
    assert.equal(mapDexToVenue('pump-fun'), 'PumpSwap');
    assert.equal(mapDexToVenue('pumpswap'), 'PumpSwap');
    assert.equal(mapDexToVenue('raydium-clmm'), 'Raydium');
    assert.equal(mapDexToVenue('meteora-damm-v2'), 'Meteora');
    assert.equal(mapDexToVenue('orca'), 'Orca');
    assert.equal(mapDexToVenue('unknown-dex'), 'Other');

    assert.equal(classifyAgeCohort(0.5), '<24h');
    assert.equal(classifyAgeCohort(23.9), '<24h');
    assert.equal(classifyAgeCohort(24), '1-7d');
    assert.equal(classifyAgeCohort(24 * 6.9), '1-7d');
    assert.equal(classifyAgeCohort(24 * 7), '7-30d');
    assert.equal(classifyAgeCohort(24 * 30), '30d+');
  });

  it('computes exact cohort survival rates, venue breakdowns, and empirical insights', () => {
    const report = analyzeSurvivalStudy(FIXTURE_RAW_POOLS, {
      nowMs: NOW_MS,
      thresholdUsd: 25_000,
      deepThresholdUsd: 100_000,
    });

    assert.equal(report.overall.poolCount, 8);
    // 5 of 8 pools have >= $25K reserve: Fresh3 (45k), Early1 (240k), Mid1 (290k), Old1 (9.4M), Old2 (13.48M)
    assert.equal(report.overall.survivingCount, 5);
    assert.equal(report.overall.survivalRatePct, 62.5);

    const fresh = report.byCohort.find((c) => c.cohortId === '<24h');
    const mature = report.byCohort.find((c) => c.cohortId === '30d+');
    assert.equal(fresh.poolCount, 3);
    assert.equal(fresh.survivalRatePct, 33.3);
    assert.equal(mature.poolCount, 2);
    assert.equal(mature.survivalRatePct, 100);
    assert.equal(report.highlights.survivalGapPts, 66.7);

    // Deduplication check
    const dupReport = analyzeSurvivalStudy([...FIXTURE_RAW_POOLS, FIXTURE_RAW_POOLS[0]], { nowMs: NOW_MS });
    assert.equal(dupReport.overall.poolCount, 8);

    // Threshold sensitivity decreases monotonically as threshold rises
    const pcts = report.thresholdCurve.map((t) => t.overallPct);
    for (let i = 1; i < pcts.length; i++) {
      assert.ok(pcts[i] <= pcts[i - 1], `Expected monotonic decrease: ${pcts}`);
    }

    // Insights are non-empty and cite real numbers
    assert.ok(report.insights.length >= 2);
    assert.match(report.insights[0].headline, /33\.3%/);
  });

  it('normalizes already-normalized pools cleanly for re-thresholding', () => {
    const norm = normalizePool(FIXTURE_RAW_POOLS[0], NOW_MS);
    const renorm = normalizePool(norm, NOW_MS);
    assert.equal(renorm.address, norm.address);
    assert.equal(renorm.venue, 'PumpSwap');
    assert.equal(renorm.ageCohort, '<24h');
  });
});

describe('Narrative Rotation & Auto-Editorial Note', () => {
  it('computes narrative shares summing strictly to 100% and Flight-to-Quality score', () => {
    const narrative = analyzeNarrativeRotation(FIXTURE_CATEGORIES, {
      asOfIso: '2026-12-05T12:00:00Z',
    });

    assert.equal(narrative.sectors.length, 9);
    assert.equal(narrative.shareSumPct, 100);
    const manualSum = Math.round(narrative.sectors.reduce((s, x) => s + x.marketCapSharePct, 0) * 100) / 100;
    assert.equal(manualSum, 100);

    assert.equal(narrative.highlights.leader.id, 'real-world-assets-rwa');
    assert.equal(narrative.highlights.laggard.id, 'meme-token');
    assert.equal(narrative.rotationRegime, 'Flight-to-Quality');
    assert.ok(narrative.rotationScore <= -25 && narrative.rotationScore >= -100);
    assert.ok(narrative.highlights.rwaVsSolMemeBps > 1000);
    assert.equal(narrative.stablecoins.id, 'stablecoins');
  });

  it('synthesizes a 4-paragraph Weekly Research Note with Data by CoinGecko API attribution', () => {
    const survival = analyzeSurvivalStudy(FIXTURE_RAW_POOLS, { nowMs: NOW_MS });
    const narrative = analyzeNarrativeRotation(FIXTURE_CATEGORIES, {
      asOfIso: '2026-12-05T12:00:00Z',
    });

    const note = generateEditorialNote({
      survivalReport: survival,
      narrativeReport: narrative,
      solanaLeaders: FIXTURE_LEADERS,
    });

    assert.equal(note.paragraphs.length, 4);
    assert.ok(note.markdown.includes(ATTRIBUTION.label));
    assert.ok(note.markdown.includes(ATTRIBUTION.url));
    assert.ok(note.markdown.includes('| Sector Narrative |'));
    assert.ok(note.markdown.includes('Tokenized RWA'));
    assert.ok(note.markdown.includes('33.3%'));
  });
});

describe('Embeddable Live Chart Engine & Publication SVGs', () => {
  it('serializes and round-trips embed URLs and iframe snippets cleanly', () => {
    const url = buildEmbedUrl({
      chart: 'survival-curve',
      theme: 'dark',
      threshold: 100000,
    });
    assert.ok(url.includes('chart=survival-curve'));
    assert.ok(url.includes('theme=dark'));
    assert.ok(url.includes('threshold=100000'));

    const parsed = parseEmbedParams(url.split('?')[1]);
    assert.deepEqual(parsed, {
      chart: 'survival-curve',
      theme: 'dark',
      threshold: 100000,
      pool: '',
      live: true,
    });

    const iframe = buildIframeSnippet({
      chart: 'pool-ohlcv',
      theme: 'sepia',
      pool: 'Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE',
      width: 680,
      height: 440,
    });
    assert.ok(iframe.startsWith('<iframe '));
    assert.ok(iframe.includes('Data by CoinGecko API'));
    assert.ok(iframe.includes('pool=Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE'));
  });

  it('renders valid publication SVGs with mandatory CoinGecko attribution across all 3 charts and 3 themes', () => {
    const survival = analyzeSurvivalStudy(FIXTURE_RAW_POOLS, { nowMs: NOW_MS });
    const narrative = analyzeNarrativeRotation(FIXTURE_CATEGORIES, { asOfIso: '2026-12-05T12:00:00Z' });
    const poolSeries = {
      address: 'Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE',
      name: 'SOL / USDC',
      venue: 'Orca',
      reserveUsd: 13_482_953,
      volume24h: 241_156_790,
      priceUsd: 56.45,
      asOfIso: '2026-12-05T12:00:00Z',
      candles: Array.from({ length: 15 }, (_, i) => ({
        timestamp: NOW_MS - (14 - i) * 86_400_000,
        open: 62 - i * 0.4,
        high: 63 - i * 0.3,
        low: 60 - i * 0.4,
        close: 61.5 - i * 0.35,
        volume: 100_000_000 + i * 5_000_000,
      })),
    };

    for (const chart of ['narrative-bars', 'survival-curve', 'pool-ohlcv']) {
      for (const theme of ['sepia', 'light', 'dark']) {
        const svg = renderEmbedSvg({
          chart,
          theme,
          narrativeReport: narrative,
          survivalReport: survival,
          poolSeries,
        });
        assert.ok(svg.startsWith('<svg '), `SVG start for ${chart}/${theme}`);
        assert.ok(svg.endsWith('</svg>'), `SVG end for ${chart}/${theme}`);
        assert.ok(svg.includes(ATTRIBUTION.label), `Attribution text missing in ${chart}/${theme}`);
        assert.ok(svg.includes(ATTRIBUTION.url), `Attribution link missing in ${chart}/${theme}`);
      }
    }
  });
});

if (process.env.RUN_LIVE_API_TESTS === '1') {
  describe('Live CoinGecko & GeckoTerminal API Integration (Keyless)', () => {
    it('fetches live CoinGecko categories and produces a valid 100%-share narrative report', async () => {
      const cats = await fetchCoinGeckoCategories();
      assert.ok(cats.length > 50);
      const report = analyzeNarrativeRotation(cats);
      assert.ok(report.sectors.length >= 6);
      assert.equal(report.shareSumPct, 100);
    });

    it('fetches live CoinGecko Solana ecosystem markets', async () => {
      const markets = await fetchSolanaEcosystemMarkets({ perPage: 10 });
      assert.ok(markets.length >= 5);
      assert.ok(markets.some((m) => m.id === 'solana' || m.symbol === 'sol'));
    });

    it('fetches live GeckoTerminal Solana new_pools & Orca pools and builds a survival study', async () => {
      const [newPools, orcaPools] = await Promise.all([
        fetchSolanaNewPools({ page: 1 }),
        fetchSolanaDexPools('orca', { page: 1 }),
      ]);
      assert.ok(newPools.length >= 10);
      assert.ok(orcaPools.length >= 10);
      const study = analyzeSurvivalStudy([...newPools, ...orcaPools]);
      assert.ok(study.overall.poolCount >= 20);
      assert.ok(study.insights.length >= 1);
    });
  });
}
