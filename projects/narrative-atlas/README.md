# NarrativeAtlas — The Solana Long-Tail Observatory & Live Chart Studio

> **Solana Launchpad Liquidity Survival Study, Live Sector Narrative Rotation Tracker & Self-Updating Embeddable Chart Studio for Crypto Writers.**  
> Built for **CoinGecko × Superteam — Long Tail: Analytics, Data & Media with CoinGecko Data**.  
> **Attribution:** [Data by CoinGecko API](https://www.coingecko.com/en/api)

[![Live Editorial Studio](https://img.shields.io/badge/Live_Studio-NarrativeAtlas-9F1239?style=for-the-badge)](https://ngrey9.github.io/nhannt-studio/demos/narrative-atlas/)
[![Live Embed Widget](https://img.shields.io/badge/Live_Embed-embed.html-0F766E?style=for-the-badge)](https://ngrey9.github.io/nhannt-studio/demos/narrative-atlas/embed.html?chart=survival-curve&theme=sepia)
[![Demo Video](https://img.shields.io/badge/Demo_Video-YouTube_1m58s-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/JQ5i2kfbngo)
[![Pitch Deck PDF](https://img.shields.io/badge/Pitch_Deck-6_Slides_PDF-B45309?style=for-the-badge)](./docs/narrativeatlas_pitch_deck.pdf)
[![Data by CoinGecko API](https://img.shields.io/badge/Data_by-CoinGecko_API-18181B?style=for-the-badge)](https://www.coingecko.com/en/api)

---

## Live Links & Artifacts

- **Live Editorial Web Studio:** https://ngrey9.github.io/nhannt-studio/demos/narrative-atlas/
- **Live Standalone Embeddable Chart (`embed.html`):**
  - Launchpad Liquidity Survival (Sepia): https://ngrey9.github.io/nhannt-studio/demos/narrative-atlas/embed.html?chart=survival-curve&theme=sepia
  - Narrative Rotation Spread (Light): https://ngrey9.github.io/nhannt-studio/demos/narrative-atlas/embed.html?chart=narrative-bars&theme=light
  - Solana Pool 30D OHLCV (Dark): https://ngrey9.github.io/nhannt-studio/demos/narrative-atlas/embed.html?chart=pool-ohlcv&theme=dark
- **6-Slide Editorial Pitch Deck (PDF):** [`docs/narrativeatlas_pitch_deck.pdf`](./docs/narrativeatlas_pitch_deck.pdf) (Live mirror: https://ngrey9.github.io/nhannt-studio/demos/narrative-atlas/narrativeatlas_pitch_deck.pdf)
- **Narrated HD Demo Video (1m58s):** https://youtu.be/JQ5i2kfbngo (Direct MP4 mirror: https://ngrey9.github.io/nhannt-studio/demos/narrative-atlas/narrativeatlas_demo_90s.mp4)

---

## Why NarrativeAtlas? ("Show What the Numbers Mean, Not Just the Numbers")

Crypto media is flooded with raw token tables and stale chart screenshots. **NarrativeAtlas** brings a **Financial Times / The Economist** editorial data-journalism discipline to Solana's long-tail markets across all three core pillars of the track brief:

1. **01 · Solana Launchpad Liquidity Survival Study (`analytics/survival-study.mjs`)**  
   Buckets **193 live deduplicated Solana DEX pools** across **PumpSwap/Pump.fun**, **Raydium (AMM & CLMM)**, **Meteora (DLMM & DAMM v2)**, and **Orca** into four lifecycle age cohorts (`<24h Fresh`, `1–7d Early`, `7–30d Mid`, `30d+ Survivors`) and exposes the empirical survivorship chasm:
   - Only **9.5%** of fresh (`<24h`, `n=95`) launches retain ≥ $25K in real liquidity vs **93.4%** of `30d+` survivors (`n=76`) — an **83.9 percentage-point** Day-1 attrition gap.
   - Venue retention ranges from **Orca (95.0%, $988.3K median reserve)** and **Raydium (78.3%, $289.9K median)** down to high-churn launch venues **Meteora (33.3%)** and **PumpSwap (26.6%)**.
   - Interactive `$10K` / `$25K` / `$100K` threshold selector, threshold decay curve, and filterable on-chain pool ledger.

2. **02 · Live Sector Narrative Rotation & Auto-Written Weekly Note (`analytics/narrative-rotation.mjs`)**  
   Tracks **9 thematic CoinGecko market categories** (`Tokenized RWA`, `DeFi Protocols`, `DEX Infrastructure`, `AI Infrastructure`, `DePIN Networks`, `AI Agents`, `Payments`, `Solana Memecoins`, `Broad Memecoins`) with tracked market-cap shares normalized strictly to **100.0%**:
   - Computes exact **24h Relative Strength Spreads vs Sector Median (bps)**, **Volume-to-MCap Velocity**, and a **Flight-to-Quality vs Risk-On Beta Rotation Index (`−100` to `+100`)**.
   - Live empirical reading: **Flight-to-Quality (`−47`)** — **Tokenized RWA** outperforms **Solana Memecoins** by **+1,144 bps** over 24h while Solana Memecoins lead daily velocity (`35.4%` Vol/MCap).
   - **Auto-Written Weekly Solana Research Briefing:** Deterministically synthesizes a 4-paragraph publication-grade newsletter memo + Markdown table with **zero hallucinated figures**, explicit `"Data by CoinGecko API"` citation, and 1-click **Copy Markdown for Substack** & **Download `.md`**.

3. **03 · Live Self-Updating Chart Embed Studio (`web/embed.html` + `analytics/embed-builder.mjs`)**  
   Crypto writers on **Substack, Ghost, Medium, or Notion** drop live, self-refreshing `<iframe>` charts directly into articles across **3 chart types** (`narrative-bars`, `survival-curve`, `pool-ohlcv` for any canonical or custom Solana pool address) and **3 print themes** (`Editorial Sepia`, `Clean Light`, `Midnight Dark`), or export publication-grade **SVG** and **2× Hi-Res PNG** graphics with built-in CoinGecko attribution.

---

## Screenshots

### 01 · Solana Launchpad Liquidity Survival Study
![Solana Launchpad Liquidity Survival Study](./docs/screenshots/01-survival-study.png)

### 02 · Live Sector Narrative Rotation Tracker & Flight-to-Quality Dial
![Live Sector Narrative Rotation Tracker](./docs/screenshots/02-narrative-rotation.png)

### 03 · Auto-Written Weekly Solana Research Briefing (Substack Markdown Ready)
![Auto-Written Weekly Solana Research Briefing](./docs/screenshots/03-weekly-editorial-note.png)

### 04 · Live Self-Updating Chart Embed Studio (`embed.html` + 2× PNG / SVG Export)
![Live Self-Updating Chart Embed Studio](./docs/screenshots/04-live-embed-studio.png)

---

## System Architecture

![NarrativeAtlas System Architecture](./docs/architecture.svg)

The entire statistical core (`analytics/`) is **pure zero-dependency ES Modules (Node ≥20)** shared identically between the automated test suite, the snapshot builder, the editorial web studio (`web/index.html`), and standalone embeddable widgets (`web/embed.html`).

---

## How CoinGecko API is Used

NarrativeAtlas runs **100% keyless** by default (zero hardcoded API keys, with an optional in-memory BYOK modal for Demo or Pro headers `x-cg-demo-api-key` / `x-cg-pro-api-key`) across both CoinGecko's macro market endpoints and GeckoTerminal's Solana on-chain endpoints:

| Endpoint | Purpose in NarrativeAtlas |
| :--- | :--- |
| `GET https://api.coingecko.com/api/v3/coins/categories?order=market_cap_desc` | Powers the **Narrative Rotation Tracker**: extracts live market cap, 24h change, and 24h volume across Tokenized RWA (`real-world-assets-rwa`), DeFi (`decentralized-finance-defi`), DEX (`decentralized-exchange`), AI (`artificial-intelligence`), AI Agents (`ai-agents`), DePIN (`depin`), Payments (`payment-solutions`), Solana Memecoins (`solana-meme-coins`), Broad Memecoins (`meme-token`), and Stablecoins dry powder (`stablecoins`). |
| `GET https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=solana-ecosystem` | Feeds live SOL benchmark price, 24h change, and non-stablecoin Solana ecosystem leaders directly into the auto-synthesized Weekly Research Briefing. |
| `GET https://api.geckoterminal.com/api/v2/networks/solana/new_pools?page=1..3` | Captures brand-new (`<24h` cohort) Solana launchpad listings with exact `pool_created_at`, `reserve_in_usd`, `volume_usd.h24`, `fdv_usd`, and `transactions.h24.unique_traders`. |
| `GET https://api.geckoterminal.com/api/v2/networks/solana/trending_pools` | Captures active mid-lifecycle and high-velocity Solana trading venues for survivorship comparison. |
| `GET https://api.geckoterminal.com/api/v2/networks/solana/dexes/{dex}/pools` | Samples established pools across `pumpswap`, `raydium`, `raydium-clmm`, `meteora`, `meteora-damm-v2`, and `orca` so every major Solana DEX venue has deep statistical coverage. |
| `GET https://api.geckoterminal.com/api/v2/networks/solana/pools/{address}/ohlcv/day?limit=30` | Powers live 30-day price & daily volume histograms inside both the Embed Studio and standalone `embed.html?chart=pool-ohlcv&pool=<address>` widgets for canonical or custom Solana pool addresses. |

Every masthead, figure, standalone `embed.html` widget, exported SVG/PNG, and auto-generated Markdown dispatch prominently attributes **[Data by CoinGecko API](https://www.coingecko.com/en/api)**.

---

## How Solana is Used

NarrativeAtlas is purpose-built around Solana's unique high-throughput long-tail DEX & launchpad market structure:

- **Cross-Venue On-Chain Pool Forensics:** Normalizes and deduplicates live Solana SPL token pools by on-chain pool address across Solana's four dominant liquidity venues — **PumpSwap / Pump.fun**, **Raydium (AMM v4 & CLMM)**, **Meteora (DLMM & DAMM v2)**, and **Orca Whirlpools** — measuring real reserve depth, 24h volume-to-reserve capital efficiency, unique trader density, and exact pool age from on-chain creation timestamps (`pool_created_at`).
- **Solana Ecosystem & Memecoin Narrative Telemetry:** Benchmarks `solana-meme-coins` and `solana-ecosystem` token leaders directly against cross-crypto quality narratives (`real-world-assets-rwa`, `decentralized-exchange`, `depin`, `ai-agents`) to quantify capital rotation in basis points.
- **Any-Pool Solana OHLCV Embeds:** Writers can click any pool in the 193-pool Solana ledger or paste any arbitrary Solana DEX pool address into the Embed Studio to generate a live self-updating 30D price/volume iframe card linked straight back to on-chain pool telemetry.

---

## Setup & Verification

### Prerequisites
- **Node.js ≥ 20** (zero npm dependencies required!)
- Optional: copy `.env.example` to `.env` if you wish to supply a CoinGecko Demo or Pro key for higher rate limits. NarrativeAtlas runs **100% keyless** out of the box.

```bash
# 1. Inspect environment template (no real keys committed)
cat .env.example

# 2. Run offline unit & SVG verification tests (7/7 pass)
npm test

# 3. Run full unit + live keyless CoinGecko & GeckoTerminal API tests (10/10 pass)
RUN_LIVE_API_TESTS=1 npm test
# PowerShell:
# $env:RUN_LIVE_API_TESTS="1"; npm test

# 4. Refresh the baked verified live Solana snapshot (web/data/snapshot_data.json)
npm run fetch-snapshot

# 5. Serve the editorial web studio & live embed.html locally
npx serve web
# Open http://localhost:3000/index.html and http://localhost:3000/embed.html?chart=survival-curve&theme=sepia
```

---

## Repository Structure

```text
narrative-atlas/
├── .env.example                       # Optional BYOK template (zero hardcoded keys)
├── package.json                       # Zero-dependency Node >=20 ESM scripts
├── README.md                          # Documentation & Superteam compliance checklist
├── analytics/
│   ├── coingecko-client.mjs           # Keyless + optional-BYOK CoinGecko & GeckoTerminal client
│   ├── survival-study.mjs             # Solana launchpad cohort & venue survival engine
│   ├── narrative-rotation.mjs         # Sector share, bps spreads, rotation score & Weekly Note writer
│   ├── embed-builder.mjs              # Live iframe serializer & pure publication SVG renderer
│   └── test/analytics.test.mjs        # 10-test automated unit + live API verification suite
├── scripts/
│   ├── fetch-snapshot.mjs             # Builds verified live snapshot_data.json
│   └── sync-web-analytics.mjs         # Keeps web/analytics/ in sync for static deployment
├── web/
│   ├── index.html                     # 3-section Editorial Observatory & Embed Studio
│   ├── embed.html                     # Standalone live self-updating chart widget
│   ├── styles.css                     # Financial Times / Economist editorial parchment theme
│   ├── app.js                         # Interactive studio controller + 2x PNG/SVG export
│   ├── embed.js                       # Standalone live embed runtime (snapshot + live API sync)
│   ├── analytics/                     # Synced ESM modules for standalone static hosting
│   └── data/snapshot_data.json        # Fresh verified live snapshot (193 Solana pools + 9 narratives + 5 OHLCV)
└── docs/
    ├── architecture.svg               # Editorial system architecture diagram
    ├── narrativeatlas_pitch_deck.pdf  # 6-slide landscape pitch deck PDF
    └── screenshots/                   # 4 high-resolution application screenshots
```

---

*Data by [CoinGecko API](https://www.coingecko.com/en/api) & GeckoTerminal Solana On-Chain API v2.*
