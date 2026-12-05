# TailPulse AI — Autonomous Solana Long-Tail Microstructure & Due-Diligence Agent

> **Data by CoinGecko API** ([coingecko.com/en/api](https://www.coingecko.com/en/api))  
> Built for **Long Tail: a CoinGecko API Hackathon on Solana** on Superteam Earn — **Track: AI Agents with CoinGecko Data**

[![Live Demo](https://img.shields.io/badge/Live_Terminal-Open_App-14F195?style=for-the-badge&logo=solana&logoColor=070B12)](https://ngrey9.github.io/nhannt-studio/demos/tailpulse-ai/)
[![Pitch Deck](https://img.shields.io/badge/Pitch_Deck-6_Slides_PDF-8DC63F?style=for-the-badge)](https://ngrey9.github.io/nhannt-studio/demos/tailpulse-ai/tailpulse_pitch_deck.pdf)
[![Demo Video](https://img.shields.io/badge/HD_Demo-YouTube_95s_Walkthrough-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/m4-Dt7Khpik)
[![Direct MP4](https://img.shields.io/badge/Direct_MP4-1080p_Mirror-38BDF8?style=for-the-badge)](https://ngrey9.github.io/nhannt-studio/demos/tailpulse-ai/tailpulse_demo_90s.mp4)

**TailPulse AI** is a grounded, zero-hallucination autonomous due-diligence agent and live quant terminal for Solana's long-tail DEX ecosystem. Powered natively by the **CoinGecko MCP Server** (`https://mcp.api.coingecko.com/mcp`), **GeckoTerminal Solana On-Chain API**, and **Solana Mainnet RPC**, TailPulse evaluates long-tail pools and full SPL wallets across **6 deterministic microstructure risk & alpha factors** — producing auditable Markdown/JSON risk dossiers with step-by-step tool provenance in under 2 seconds.

---

## Why TailPulse AI?

Solana's long tail moves faster than manual research:
- **Thin-book traps:** Over half of trending and newly launched Solana pools carry `<$15,000` in AMM reserves, where a `$10,000` sell induces `>50%` slippage.
- **Wash-trading & stealth distribution:** Headline 24h volume hides bot churn (`>20 swaps per unique trader`) and stealth dumps where retail buy counts exceed 60% while price collapses.
- **Ungrounded AI wrappers:** Generic LLM chatbots hallucinate prices and skip on-chain SPL authority verification (`mint_authority`, `freeze_authority`), top-10 whale concentration, and cross-asset macro regime calibration.

**TailPulse AI fixes this with deterministic, grounded agent architecture:** every single score, red flag, and verdict is traced back to an explicit CoinGecko MCP, GeckoTerminal On-Chain, or Solana RPC tool call.

---

## How CoinGecko API is Used

**Data by CoinGecko API** ([coingecko.com/en/api](https://www.coingecko.com/en/api)). CoinGecko data is the core sensory & grounding layer for every autonomous reasoning step in `TailPulse AI`:
- **CoinGecko Hosted MCP Server (`https://mcp.api.coingecko.com/mcp`, `agent/mcp-client.mjs`):** Executes real Streamable HTTP JSON-RPC 2.0 (`initialize`, `tools/list`, `search_docs`, Code-Mode `execute`) to benchmark Solana (`SOL`), Solana DeFi (`JUP`, `RAY`, `ORCA`, `JTO`), and Tokenized RWA/Gold (`PAXG`, `XAUT`, `USDY`) for live cross-asset regime calibration (`Factor 6`) and Solana trending pool telemetry.
- **CoinGecko On-Chain / GeckoTerminal Solana API (`https://api.geckoterminal.com/api/v2/networks/solana/...`, `agent/onchain-client.mjs`):** Powers live ingestion of `trending_pools`, `new_pools`, pool microstructure snapshots, `/tokens/{mint}/info` (SPL mint/freeze authorities, Top-10 holder %, `gt_score`), `/tokens/{mint}/pools` (multi-DEX arbitrage spread across Raydium/Orca/Meteora/PumpSwap), `/pools/{address}/ohlcv/hour` (24h realized volatility & max drawdown), and `/tokens/multi/{mints}` (live SPL wallet portfolio enrichment).
- **CoinGecko REST API v3 (`/api/v3/simple/price`, `/api/v3/coins/markets`):** Provides resilient browser fallback and optional BYOK Demo/Pro key headers (`x-cg-demo-api-key` / `x-cg-pro-api-key` configured via `.env.example` or session-only UI modal).

## How Solana is Used

- **Solana Mainnet RPC Telemetry (`https://api.mainnet-beta.solana.com`):** Queries `getBalance` and `getTokenAccountsByOwner` (SPL Token Program `TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA`) to read real mainnet SPL holdings for any pasted Solana address or connected Phantom/Solflare wallet.
- **Solana SPL Safety Circuit Breakers:** Audits every scanned Solana token mint for active `mint_authority` and `freeze_authority` (applying an automatic hard risk cap `≤ 38/100` if either authority remains active) alongside Top-10 holder concentration and constant-product AMM slippage across Solana DEXes (Raydium, Raydium CLMM, Orca, Meteora, PumpSwap).

## Screenshots

| Long-Tail Microstructure Radar (40 Live Solana Pools) | Autonomous 6-Step Agent Inspector |
| :---: | :---: |
| ![Long-Tail Radar](docs/screenshots/01_radar.png) | ![Agent Inspector](docs/screenshots/02_inspector.png) |

| Solana Wallet Long-Tail Exposure Scanner | CoinGecko MCP Lab & System Architecture |
| :---: | :---: |
| ![Wallet Risk Scanner](docs/screenshots/03_wallet.png) | ![CoinGecko MCP Lab](docs/screenshots/04_mcp.png) |

---

## System Architecture

![TailPulse AI Grounded Agent Architecture](docs/architecture.svg)

### 6-Step Autonomous Due-Diligence Pipeline (`agent/pipeline.mjs`)
1. **Cross-Asset Long-Tail Regime Calibration (`coingecko_mcp.execute`)** — Queries CoinGecko's hosted MCP server (`https://mcp.api.coingecko.com/mcp`) via Streamable HTTP Code-Mode to benchmark `SOL` and Solana DeFi leaders (`JUP`, `RAY`, `ORCA`, `JTO`) against Tokenized RWA/Gold safe havens (`PAXG`, `XAUT`, `USDY`), classifying the live macro tape (`RISK_OFF_DEFENSIVE`, `RISK_ON_EXPANSION`, `DEFI_ALT_ROTATION`, or `NEUTRAL_ROTATION`).
2. **Solana DEX Pool Microstructure Extraction** — Pulls pool reserves, FDV, multi-timeframe price changes (`m5`..`h24`), volume, and granular `buys`, `sells`, `buyers`, `sellers`, `unique_traders` from GeckoTerminal Solana API.
3. **SPL Authority & Holder Concentration Audit** — Inspects `/networks/solana/tokens/{mint}/info` for active `mint_authority`, active `freeze_authority`, top-10 holder percentage, GeckoTerminal composite `gt_score`, and CoinGecko master catalog listing.
4. **Multi-DEX Fragmentation & Arbitrage Spread Scan** — Enumerates all sibling pools across Raydium, Raydium CLMM, Orca, Meteora, and PumpSwap via `/tokens/{mint}/pools` and computes cross-DEX spread in basis points.
5. **24h Hourly OHLCV Realized Volatility & Drawdown** — Ingests 24 hourly candles (`/pools/{address}/ohlcv/hour`) to compute realized hourly volatility (%) and peak-to-trough max drawdown (%).
6. **6-Factor Deterministic Quant Synthesis & Circuit Breakers** — Produces a `0–100` Composite Safety Score, Risk Tier (`LOW_RISK` / `MODERATE` / `ELEVATED` / `CRITICAL`), Alpha Signal (`ORGANIC_ACCUMULATION`, `MOMENTUM_BREAKOUT`, `DISTRIBUTION_TRAP`, `AVOID`), and downloadable Markdown + JSON dossiers carrying explicit `"Data by CoinGecko API"` provenance.

---

## The 6-Factor Quantitative Microstructure Engine (`agent/scoring.mjs`)

| # | Factor | Weight | Core Grounded Signals & Anomaly Detectors |
| :- | :--- | ---: | :--- |
| 1 | **Liquidity-to-FDV Depth** | 22% | Reserve USD, `Liq/FDV %`, constant-product `$10K` AMM exit slippage; flags `THIN_BOOK_TRAP` and `FDV_LIQUIDITY_MISMATCH`. |
| 2 | **Wash-Trade & Velocity Integrity** | 20% | `24h Vol / Reserve` turnover ratio, exact `tx / unique_trader` churn; flags `WASH_BOT_CHURN` and `VELOCITY_ANOMALY`. |
| 3 | **Order-Flow & Momentum** | 18% | Multi-timeframe buy/sell imbalance + buyer breadth; flags `STEALTH_DISTRIBUTION_DIVERGENCE` (retail buys rising while price dumps >20%). |
| 4 | **Pool Maturity & Multi-DEX** | 14% | Exact pool age (`ULTRA_NEW_SNIPER_POOL < 12h`), venue count across Raydium/Orca/Meteora/PumpSwap, cross-DEX spread bps. |
| 5 | **Token Safety & Holders** | 16% | `mint_authority`, `freeze_authority` (hard circuit breaker caps composite score `≤ 38`), Top-10 whale concentration, `gt_score`, CoinGecko listing. |
| 6 | **Cross-Asset Regime Alpha** | 10% | Token 24h return relative to `SOL`, Solana DeFi basket, and Tokenized RWA (`PAXG`/`USDY`) from CoinGecko MCP. |

---

## Quick Start (Zero `npm install` Required!)

Requires **Node.js ≥ 20** (uses native `fetch` and `node:test` — zero third-party runtime dependencies, zero API keys required out of the box).

```bash
# 1. Run the full 12-test unit + live CoinGecko MCP integration suite
npm test

# 2. Scan live trending & newly launched Solana pools in your terminal
npm run radar

# 3. Run a full 6-step autonomous audit on any Solana pool or SPL mint (outputs Markdown dossier)
npm run inspect
# Or target a specific Solana pool / SPL token mint:
node agent/cli.mjs inspect JDr2NLW1FArFFxUGpz39xiz7mfWiVqZd8zgxWD4gHEry

# 4. Scan any Solana Mainnet wallet's SPL holdings & weighted long-tail risk
node agent/cli.mjs wallet JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4

# 5. Launch the Web Terminal locally (any static HTTP server works)
npx -y serve web
```

### Optional Environment Variables (Zero Hardcoded Keys!)
TailPulse AI runs completely **keyless** by default via CoinGecko's public MCP server (`https://mcp.api.coingecko.com/mcp`) and public GeckoTerminal / CoinGecko endpoints. Never commit keys to source control; optionally provide your own at runtime:

```bash
export COINGECKO_API_KEY="CG-..."          # Optional Demo API key
export COINGECKO_PRO_API_KEY="CG-..."      # Optional Pro API key (routes to mcp.pro-api.coingecko.com)
export SOLANA_RPC_URL="https://..."        # Optional custom Solana Mainnet RPC (Helius / QuickNode)
```

In the hosted web terminal, click **⚙ BYOK** in the top bar to configure session-only keys stored strictly in `sessionStorage`.

---

## Automated Test Proof (`npm test`)

```text
✔ MCP parser handles both SSE event streams and raw JSON envelopes
✔ Factor 1: Detects thin-book liquidity trap and paper-FDV mismatch
✔ Factor 2: Flags wash-trading bot churn and abnormal volume velocity
✔ Factor 3: Detects Stealth Distribution Divergence (retail buys vs price crash)
✔ Factor 4: Penalizes ultra-new sniper pools and rewards mature multi-DEX liquidity
✔ Factor 5 & Circuit Breakers: Caps composite score when Mint/Freeze authority is active
✔ Factor 6: Cross-Asset Market Regime identifies Risk-Off Defensive vs Risk-On Expansion
✔ OHLCV realized volatility & max drawdown computation works accurately
✔ Wallet Portfolio Risk Evaluator computes liquidity-weighted risk & thin-book exposure
✔ Markdown Dossier formatter includes mandatory Data by CoinGecko API attribution
✔ LIVE: CoinGecko Hosted MCP Server handshake, tools/list, and Code-Mode execute
✔ LIVE: TailPulseAgent end-to-end radar scan + 6-step autonomous pool audit
ℹ tests 12 | pass 12 | fail 0
```

---

## Project Structure

```text
tailpulse-ai/
├── agent/
│   ├── mcp-client.mjs          # Real CoinGecko MCP Streamable HTTP JSON-RPC client (v2024-11-05)
│   ├── onchain-client.mjs      # GeckoTerminal Solana On-Chain API + CoinGecko REST + Solana RPC
│   ├── scoring.mjs             # Pure 6-Factor Microstructure Risk & Alpha Engine (shared with browser)
│   ├── pipeline.mjs            # 6-Step Autonomous Agent, Wallet Risk Scanner & Markdown Dossier export
│   ├── cli.mjs                 # Runnable CLI (radar, inspect, wallet, snapshot)
│   └── test/agent.test.mjs     # 12 unit + live CoinGecko MCP integration tests
├── web/
│   ├── index.html              # 4-view Institutional Quant Terminal
│   ├── styles.css              # Dark obsidian/emerald responsive terminal theme
│   ├── js/                     # Shared ESM core modules + interactive app controller
│   └── data/snapshot_data.json # Resilient live-verified fallback snapshot (never renders blank)
├── docs/
│   ├── architecture.svg        # System architecture diagram
│   ├── tailpulse_pitch_deck.pdf # 6-slide widescreen pitch deck
│   └── screenshots/            # 4 verified UI screenshots (Radar, Inspector, Wallet, MCP Lab)
├── .env.example                # Optional keyless-by-default env template (zero secrets)
└── package.json
```

---

## Attribution & License

- **Market & On-Chain Data Attribution:** **Data by CoinGecko API** ([https://www.coingecko.com/en/api](https://www.coingecko.com/en/api)) and CoinGecko MCP Server (`https://mcp.api.coingecko.com/mcp`).
- Licensed under the MIT License.
