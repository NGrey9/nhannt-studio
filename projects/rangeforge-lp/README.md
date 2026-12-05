# RangeForge LP — Solana CLMM Liquidity Position Planner, Cross-DEX Pool Comparator & Slippage-Honest Backtester

[![Data by CoinGecko API](https://img.shields.io/badge/Data_by-CoinGecko_API-10B981?style=flat-square)](https://www.coingecko.com/en/api)
[![Solana CLMM](https://img.shields.io/badge/Solana-Raydium_CLMM_%7C_Orca_%7C_Meteora-F59E0B?style=flat-square)](https://solana.com)
[![Node >=20 ESM](https://img.shields.io/badge/Engine-Zero_Dependencies_ESM-0EA5E9?style=flat-square)](./engine)
[![Tests](https://img.shields.io/badge/Tests-15%2F15_Passing-10B981?style=flat-square)](./engine/test/engine.test.mjs)

> **Live Interactive Workbench:** https://ngrey9.github.io/nhannt-studio/demos/rangeforge-lp/  
> **Demo Video (2m02s Walkthrough):** https://youtu.be/sIEPkeEQPpE · [Direct MP4 Mirror](https://ngrey9.github.io/nhannt-studio/demos/rangeforge-lp/rangeforge_demo_90s.mp4)  
> **Pitch Deck PDF:** [docs/rangeforge_pitch_deck.pdf](./docs/rangeforge_pitch_deck.pdf) · [Live PDF](https://ngrey9.github.io/nhannt-studio/demos/rangeforge-lp/rangeforge_pitch_deck.pdf)  
> **Data Attribution:** Powered by **Data by CoinGecko API** ([coingecko.com/en/api](https://www.coingecko.com/en/api)) and GeckoTerminal Solana On-Chain API v2.

**RangeForge LP** is an open-source, 100% keyless quantitative finance workbench for Solana concentrated liquidity (CLMM / DLMM) providers and systematic DEX traders. Built around the principle *"the numbers must be right and the risk visible,"* RangeForge eliminates mirage headline APRs and frictionless paper backtests by exposing exact impermanent loss, out-of-range fee shutoff, concentration-adjusted active pool share, rebalance swap/slippage churn, spoof-TVL traps, and Tokenized RWA treasury hedge impact using live Solana on-chain and market data.

---

## Key Capabilities (4 Interactive Workbench Views)

### 01 · CLMM Liquidity Position Planner & Real OHLCV Replay
- Exact Uniswap v3 / Raydium CLMM / Orca Whirlpool / Meteora DLMM closed-form liquidity math (`engine/clmm-math.mjs`): initial token split `(x0, y0)`, virtual liquidity `L`, capital efficiency multiplier `M`, exact payoff `V(P)`, and impermanent loss vs initial split, 50/50 HODL, and 100% base HODL.
- Bar-by-bar replay over real **7D hourly (168 bars)** and **30D daily (30 bars)** Solana pool OHLCV candles from GeckoTerminal (`engine/backtester.mjs`).
- **Concentration-Adjusted Pool Share (`K_pool`):** transparently discounts naive `capital/TVL × M` estimates to account for competing concentrated LPs in-tick.
- **Static Ranges vs Auto-Rebalance Churn Matrix:** directly contrasts `±5%`, `±15%`, `±30%` static ranges against `±10% Auto-Rebalance On Exit` (charging explicit DEX swap fees + AMM slippage + Solana priority fees on every reset).

![RangeForge LP — CLMM Position Planner](./docs/screenshots/01_clmm_planner.png)

### 02 · Cross-DEX Pool Comparator & Spoof-TVL Hygiene Filter
- Side-by-side ranking across **Orca Whirlpool**, **Raydium CLMM**, **Meteora DLMM**, and **Raydium AMM** for canonical Solana tokens (`SOL`, `JUP`, `RAY`, `BONK`, `JTO`, `ORCA`) or **any custom SPL token mint** queried live.
- **Automated Hygiene Quarantine (`engine/cross-asset.mjs`):** detects and flags spoof-reserve honeypot pools (`TVL > $100M` with `< 1.5%` daily turnover) and dust/illiquid traps (`< $25K TVL`) by default while letting analysts toggle visibility to inspect quarantined pools.
- One-click **"Plan →"** loads any venue's live OHLCV history directly into the CLMM Position Planner.

![RangeForge LP — Cross-DEX Pool Comparator](./docs/screenshots/02_cross_dex_comparator.png)

### 03 · Slippage- & Fee-Honest DEX Strategy Backtester
- Backtests systematic rules (`EMA Crossover`, `RSI Mean Reversion`, `Donchian Volatility Breakout`) on real Solana pool OHLCV candles.
- Runs parallel **Frictionless (Gross)** and **Realistic (Net)** simulations with explicit constant-product AMM price impact (`Notional / (2 × 0.35 × ActiveTVL + Notional)`), DEX swap fees (`bps`), and Solana transaction fees.
- Displays the shaded **Gross-vs-Net Crimson Friction Wedge**, a **Dollar Friction Waterfall**, full round-trip trade ledger, and one-click **CSV Trade Log** and **Markdown Tearsheet** exports (both visibly stamped with `Data by CoinGecko API`).

![RangeForge LP — Slippage-Honest Strategy Backtester](./docs/screenshots/03_strategy_backtester.png)

### 04 · Cross-Asset Solana Crypto × Tokenized RWA Hedge Matrix
- Ingests aligned 30-day daily closes from CoinGecko API v3 across Solana ecosystem tokens (`SOL`, `JUP`, `RAY`, `BONK`) and Tokenized Real-World Assets (**`PAXG` PAX Gold**, **`XAUT` Tether Gold**, **`USDY` Ondo US Dollar Treasury Yield**).
- Computes exact 7×7 Pearson return correlation heatmaps, annualized volatility, max drawdown, and 95% daily historical VaR.
- Interactive **LP Inventory Hedge Allocator** quantifies real volatility cut, max drawdown cushioning, and daily VaR saved when pairing Solana LP exposure with Tokenized Gold and Tokenized T-Bills.

![RangeForge LP — Crypto x Tokenized RWA Hedge Matrix](./docs/screenshots/04_rwa_hedge_matrix.png)

---

## System Architecture

![RangeForge LP System Architecture](./docs/architecture.svg)

---

## How CoinGecko API is Used

RangeForge LP relies on both the **GeckoTerminal Solana On-Chain API v2** (CoinGecko's on-chain DEX infrastructure) and the **CoinGecko Public API v3**, running **100% keyless by default** with optional session-only BYOK (`x-cg-demo-api-key` / `x-cg-pro-api-key`) support and zero hardcoded credentials:

| Endpoint | Source API | Role in RangeForge LP |
| --- | --- | --- |
| `GET /networks/solana/tokens/{mint}/pools?sort=h24_volume_usd_desc` | GeckoTerminal v2 | Powers the Cross-DEX Pool Comparator across Raydium CLMM, Orca Whirlpool, Meteora DLMM, and custom SPL mint lookups; feeds the Spoof-TVL hygiene filter. |
| `GET /networks/solana/pools/{address}` | GeckoTerminal v2 | Resolves live pool reserves (TVL), 24h volume, base/quote spot prices, DEX venue ID, and custom Solana pool address lookups. |
| `GET /networks/solana/pools/{address}/ohlcv/{hour\|day}` | GeckoTerminal v2 | Feeds 168 hourly (7D) and 30 daily (30D) real OHLCV candles into both the CLMM LP Replay Backtester and the Slippage-Honest DEX Strategy Backtester. |
| `GET /networks/solana/trending_pools` | GeckoTerminal v2 | Tracks active Solana DEX liquidity pools for live market discovery. |
| `GET /api/v3/coins/{id}/market_chart?vs_currency=usd&days=30` | CoinGecko API v3 | Pulls 30-day historical price series for `solana`, `jupiter-exchange-solana`, `raydium`, `bonk`, `pax-gold`, `tether-gold`, and `ondo-us-dollar-yield` to compute the 7×7 correlation matrix and RWA hedge portfolio simulations. |
| `GET /api/v3/simple/price?include_24hr_change=true` | CoinGecko API v3 | Drives the top 24h Solana & Tokenized RWA market risk telemetry strip. |

**Resilience & Rate-Limit Stewardship (`engine/data-client.mjs`):**
- Built-in polite request pacing, 90-second in-memory TTL response caching, and HTTP `429` exponential backoff.
- Boots instantaneously from a live-captured `web/snapshot_data.json` (generated via `npm run snapshot`) and updates live on demand via **"↻ Refresh Live"**, custom pool address loads, or custom SPL mint lookups.
- Visible **"Data by CoinGecko API"** attribution with a clickable link to `https://www.coingecko.com/en/api` appears in the persistent header, footer, every SVG chart, exported CSV/Markdown tearsheets, pitch deck slides, and demo video frames.

---

## How Solana is Used

RangeForge LP is purpose-built for **Solana's concentrated liquidity DEX microstructure**:

- **Solana CLMM / DLMM Protocol Mechanics:** Models exact tick-bounded liquidity curves (`[Pa, Pb]`, virtual liquidity `L`, out-of-range 100%-base / 100%-quote inventory conversion, and active-tick pool concentration `K_pool`) calibrated to **Orca Whirlpools**, **Raydium CLMM**, **Meteora DLMM**, and **Raydium AMM/CPMM**.
- **Canonical SPL Token Mint Routing:** Queries real Solana pools directly by Base58 SPL mint addresses (`So11111111111111111111111111111111111111112` SOL, `JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN` JUP, `4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R` RAY, `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263` BONK, `jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL` JTO, `orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE` ORCA) and supports pasting any live Solana pool address or SPL mint.
- **Solana-Specific Market Hygiene & Execution Realism:** Incorporates Solana-native priority/base transaction fees (`$0.005/tx`), pool-depth-scaled constant-product AMM slippage per trade/rebalance leg, and automated filtering for Solana spoof-TVL honeypot pools and unbacked bonding curves.

---

## Local Setup & Verification

**Requirements:** Node.js `>= 20.0.0` (zero external npm runtime dependencies!).

```bash
# 1. Clone or enter the project directory
cd rangeforge-lp

# 2. (Optional) Copy environment template — 100% keyless by default!
cp .env.example .env

# 3. Run the automated mathematical & quantitative engine test suite (14 unit tests)
npm test

# 4. Run full suite INCLUDING live GeckoTerminal & CoinGecko API verification (15/15 tests)
RUN_LIVE_API_TESTS=1 npm test
# PowerShell: $env:RUN_LIVE_API_TESTS="1"; npm test

# 5. (Optional) Refresh verified live snapshot data from CoinGecko & GeckoTerminal APIs
npm run snapshot

# 6. Start the local zero-dependency workbench server
npm run serve
# Open http://127.0.0.1:4173
```

### Verified Mathematical Invariants (`engine/test/engine.test.mjs`)
- `V(P0) === C` and `IL(P0) === 0` to `< 1e-9` across symmetric and asymmetric ranges.
- Exact boundary conversion: `quoteAmount === 0` at/below `Pa`, `baseAmount === 0` at/above `Pb`.
- Full-range convergence to textbook `x * y = k` IL formula `2*sqrt(r)/(1+r) - 1`.
- Exact Uniswap v3 capital efficiency closed form `1 / (1 - 1/sqrt(c))` to `< 1e-11`.
- Concavity / Jensen's inequality check: `IL(P) <= 0` across entire price sweep.
- Candle-by-candle replay fee conservation, out-of-range zero-fee shutoff, rebalance churn costs, AMM slippage monotonicity in order size, spoof-TVL anomaly quarantine, Pearson correlation symmetry, RWA hedge volatility/drawdown reduction, and live CoinGecko/GeckoTerminal API ingestion.

---

## Project Structure

```text
rangeforge-lp/
├── .env.example                    # Optional BYOK env template (zero real keys)
├── package.json                    # Zero-dependency Node >=20 ESM scripts
├── README.md                       # Full documentation & mandatory sections
├── engine/                         # Shared zero-dependency quantitative ESM engine
│   ├── clmm-math.mjs               # Exact CLMM math, IL, efficiency & active-tick share
│   ├── backtester.mjs              # OHLCV CLMM replay, rebalance churn & rule backtester
│   ├── cross-asset.mjs             # Cross-DEX comparator, hygiene filter & RWA hedge matrix
│   ├── data-client.mjs             # Keyless GeckoTerminal v2 + CoinGecko v3 client
│   └── test/engine.test.mjs        # 15 automated unit + live-API verification tests
├── web/                            # Editorial Blueprint Navy quant workbench UI
│   ├── index.html
│   ├── styles.css
│   ├── charts.js                   # Zero-dependency crisp vector SVG charting library
│   ├── app.js
│   └── snapshot_data.json          # Fresh live-verified Solana & RWA data snapshot
├── scripts/
│   ├── dev-server.mjs              # Local static ESM server
│   └── fetch-snapshot.mjs          # Live CoinGecko/GeckoTerminal snapshot generator
└── docs/
    ├── architecture.svg            # System & data pipeline architecture diagram
    ├── rangeforge_pitch_deck.pdf   # 10-slide widescreen pitch deck
    └── screenshots/                # Desktop & mobile Playwright QA captures
```

---

## Disclaimer

RangeForge LP is an open-source quantitative analytics and risk modeling workbench. All calculations reflect historical on-chain and market data provided by **CoinGecko API** and **GeckoTerminal** and are intended strictly for educational and analytical research — not financial or investment advice.
