# PayAny — Pay With Any Solana Token in 10 Local Currencies

> **Apple-Pay-simple local-currency Solana Pay checkout + plain-English pre-swap coin safety check.**
> Built for **Long Tail: Consumer Apps with CoinGecko Data** — **100% keyless**, zero external runtime dependencies, mobile-first PWA.

[![Data by CoinGecko API](https://img.shields.io/badge/Data_by-CoinGecko_API-059669?style=for-the-badge)](https://www.coingecko.com/en/api)
[![Live Demo](https://img.shields.io/badge/Live_Demo-PayAny_Web_App-0F172A?style=for-the-badge)](https://ngrey9.github.io/nhannt-studio/demos/payany-solana/)
[![Demo Video](https://img.shields.io/badge/Demo_Video-YouTube_2m05s-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/wD1m8B473-w)
[![Pitch Deck](https://img.shields.io/badge/Pitch_Deck-6--Slide_PDF-D97706?style=for-the-badge)](./docs/payany_pitch_deck.pdf)

---

## Why PayAny?

Everyday merchants price in **local currencies** (`EUR`, `GBP`, `CAD`, `AUD`, `MYR`, `NGN`, `PHP`, `VND`, `JPY`, `USD`), while everyday Solana users hold whatever coins sit in their wallet (`USDC`, `SOL`, `JUP`, `BONK`, `RAY`, `WIF`, `JTO`, `ORCA`, `PAXG`, `USDY`, or niche SPL tokens). Meanwhile, new crypto users routinely lose money to thin-pool or creator-controlled tokens because existing tools look like ten-tab trading terminals filled with DeFi jargon.

**PayAny** keeps the complex on-chain liquidity, FX conversion, Reed-Solomon QR encoding, and contract security checks cleanly inside a shared zero-dependency ESM engine (`core/`) so everyday people get **two calm, joyful daylight screens**:

1. **Pay With Any Token (Merchant POS ↔ Customer Checkout):** Enter any bill in 10 local currencies → pick any canonical OR custom Solana SPL token → get exact CoinGecko-powered token amounts, a protective DEX slippage cushion so the merchant always gets paid in full, a **genuinely scannable ISO/IEC 18004 Solana Pay SVG QR code**, a **1-tap shareable `#pay=` checkout link**, an interactive **Solana Blink preview (`actions.json`)**, and an **instant downloadable PNG / printable customer receipt**.
2. **Is This Coin Safe? (Plain-English Pre-Swap Check):** Paste any Solana token mint (or search by name/symbol) → get **ONE giant traffic light** (**`GREEN · Looks Good`**, **`YELLOW · Heads Up`**, or **`RED · Risky — Think Twice`**) and **4 human-readable answers** (*"Can you cash out easily?"*, *"How old is this coin?"*, *"Can the creator print or freeze it?"*, *"Are people mostly buying or selling today?"*).

---

## Product Screenshots

| Merchant POS & Customer Checkout (10 Local Currencies + Real ISO QR) | Plain-English Pre-Swap Coin Safety Check |
| :---: | :---: |
| ![PayAny Merchant POS and Customer Checkout](./docs/screenshots/01-merchant-customer-checkout.png) | ![PayAny Plain-English Coin Safety Check](./docs/screenshots/02-plain-english-coin-check.png) |

| Instant Customer Receipt & Solana Actions Blink | Mobile-First Apple-Pay Checkout (`390×844`) |
| :---: | :---: |
| ![PayAny Instant Receipt and Solana Blink](./docs/screenshots/03-receipt-and-blink.png) | ![PayAny Mobile Checkout](./docs/screenshots/04-mobile-checkout.png) |

---

## Architecture

![PayAny System Architecture](./docs/architecture.svg)

- **Shared Zero-Dependency Engine (`core/`):** Byte-identical ESM modules (`constants.mjs`, `quote-engine.mjs`, `solana-pay.mjs`, `qr-svg.mjs`, `plain-check.mjs`, `live-api.mjs`) run directly in Node `>=20` automated tests and in the live browser PWA (`web/core/`) with zero bundler overhead.
- **Instant `< 50ms` First Paint + Live Refresh:** Boots instantaneously from a live-verified `web/snapshot_data.json`, then seamlessly upgrades to fresh live rates from CoinGecko API v3 and GeckoTerminal Solana v2.
- **Pitch Deck PDF:** View [docs/payany_pitch_deck.pdf](./docs/payany_pitch_deck.pdf) (6 daylight landscape slides).

---

## How CoinGecko API is Used

PayAny runs **100% keyless out of the box** (with an optional in-memory BYOK CoinGecko Demo/Pro key modal and `.env.example` — zero hardcoded API keys) and attributes **Data by CoinGecko API** ([coingecko.com/en/api](https://www.coingecko.com/en/api)) across the header, checkout card, coin safety verdict, receipt, footer, pitch deck, and demo video:

1. **Multi-Currency Local Checkout FX (`CoinGecko Public API v3 /simple/price`):**
   - Queries `https://api.coingecko.com/api/v3/simple/price?ids=solana,usd-coin,jupiter-exchange-solana,bonk,raydium,dogwifcoin,jito-governance-token,orca,pax-gold,ondo-us-dollar-yield&vs_currencies=usd,eur,gbp,cad,aud,myr,ngn,php,vnd,jpy&include_24hr_change=true` in **one single batched call**.
   - Powers exact real-time token conversion across all **10 global merchant currencies** (`EUR`, `GBP`, `CAD`, `AUD`, `MYR`, `NGN`, `PHP`, `VND`, `JPY`, `USD`), plain-English 24-hour movement badges, and derived fiat-per-USD FX multipliers for custom long-tail Solana SPL tokens.
2. **Solana DEX Pool Liquidity & Slippage Cushion (`GeckoTerminal Solana API v2 /tokens/multi`):**
   - Queries `https://api.geckoterminal.com/api/v2/networks/solana/tokens/multi/{mints}?include=top_pools` to inspect live on-chain Solana reserve depth (`total_reserve_in_usd`) and 24h volume.
   - Dynamically computes PayAny's **Merchant Protection Slippage Cushion** (`0%` on deep `USDC`/`SOL` pools, realistic small buffers on thinner long-tail pools like Solana `PAXG` or custom SPL tokens) so the merchant always receives 100% of their local-currency bill.
3. **Any Custom SPL Token Checkout + Plain-English Pre-Swap Safety Check (`GeckoTerminal Solana API v2`):**
   - Queries `/networks/solana/tokens/{mint}?include=top_pools`, `/networks/solana/tokens/{mint}/info`, `/networks/solana/new_pools`, and `/search/pools?network=solana` to price **any pasted SPL mint address** in all 10 local currencies AND translate on-chain security fields (`mint_authority`, `freeze_authority`, `is_honeypot`, `pool_created_at`, `total_reserve_in_usd`, `holders.distribution_percentage`, `transactions.h24.buys/sells`) into PayAny's zero-jargon **GREEN / YELLOW / RED** safety verdict.

---

## How Solana is Used

PayAny implements native Solana consumer payment standards end-to-end with zero third-party SDK bloat:

1. **Spec-Compliant Solana Pay Transfer Request URIs (`core/solana-pay.mjs`):**
   - Generates and parses canonical URIs (`solana:<recipient>?amount=<dec>&spl-token=<mint>&reference=<ref>&label=<merchant>&message=<memo>`), strictly omitting `spl-token` for native `SOL` and attaching verified SPL mint addresses (`USDC`, `JUP`, `BONK`, `RAY`, `WIF`, `JTO`, `ORCA`, `PAXG`, `USDY`, or any custom mint) plus a 32-byte Base58 `reference` key for receipt reconciliation.
   - Validates all recipient wallets, SPL mints, and reference keys with a pure Base58 32-byte Solana public-key decoder.
2. **Pure Zero-Dependency ISO/IEC 18004 Scannable QR Code SVG (`core/qr-svg.mjs`):**
   - Encodes every Solana Pay URI directly in-browser using our zero-dependency GF(256) Reed-Solomon QR matrix generator (Versions 1–14, Error Correction L/M, all 8 ISO mask patterns + penalty scoring) rendered as crisp inline SVG.
   - Optically verified bit-for-bit decodable straight from the live rendered browser DOM using OpenCV `QRCodeDetector` so Phantom and Solflare mobile wallets scan instantly.
3. **1-Tap Shareable Checkout Links & Solana Actions / Blinks (`web/actions.json`):**
   - Encodes full merchant payment requests into compact `#pay=<base64url>` share links for WhatsApp, Telegram, or iMessage.
   - Ships a spec-compliant Solana Actions `actions.json` manifest + interactive **Solana Blink Preview Card** and live Action GET JSON metadata.
4. **Wallet Provider Integration & Instant Receipts (`web/app.mjs`):**
   - Detects injected Phantom (`window.phantom.solana`) and Solflare (`window.solflare`) wallets for native connection, and provides a 1-click **Simulate Instant Receipt** flow with HTML5 Canvas PNG export and print formatting.

---

## Quick Start & Verification

### Prerequisites
- **Node.js `>= 20.0.0`** (uses built-in `fetch` and `node:test` — zero `npm install` needed!)

### Setup & Local Run
```bash
# 1. Clone and enter the project
cd projects/payany-solana

# 2. (Optional) Copy .env.example — PayAny runs 100% keyless without setting any keys
cp .env.example .env

# 3. Run unit tests (FX math, slippage cushions, Solana Pay URIs, ISO QR matrix, plain-English safety)
npm test

# 4. Run full suite INCLUDING live CoinGecko v3 + GeckoTerminal Solana API tests
npm run test:live

# 5. Refresh live CoinGecko + GeckoTerminal snapshot (optional)
npm run snapshot

# 6. Serve the consumer web app locally on http://localhost:4173
npm run serve
```

---

## Project Structure

```text
payany-solana/
├── .env.example                 # Optional BYOK CoinGecko key template (no real keys)
├── package.json                 # Zero-dependency Node >=20 ESM scripts
├── core/
│   ├── constants.mjs            # 10 currencies, 10 canonical Solana tokens, 6 merchant presets
│   ├── quote-engine.mjs         # Multi-currency FX, pool-depth slippage cushion, volatility copy
│   ├── solana-pay.mjs           # Solana Pay URI builder/parser, Base58, #pay= links, Blinks
│   ├── qr-svg.mjs               # Pure ISO/IEC 18004 QR matrix & SVG renderer (Versions 1–14)
│   ├── plain-check.mjs          # GREEN / YELLOW / RED plain-English coin safety engine
│   ├── live-api.mjs             # Keyless CoinGecko v3 + GeckoTerminal Solana v2 client
│   └── test/core.test.mjs       # Automated unit + live API verification suite
├── web/
│   ├── index.html               # Daylight Apple-Pay 2-mode consumer web app
│   ├── styles.css               # Warm Daylight Cream + Emerald Mint responsive design system
│   ├── app.mjs                  # Browser controller, Phantom/Solflare connect, PNG receipts
│   ├── core/                    # Exact synced copy of core/*.mjs for zero-build hosting
│   ├── snapshot_data.json       # Live-verified CoinGecko/GeckoTerminal instant-paint snapshot
│   ├── actions.json             # Solana Actions / Blinks rules manifest
│   └── manifest.webmanifest     # Installable PWA manifest
├── scripts/
│   ├── sync-web-core.mjs        # Keeps core/ and web/core/ byte-identical
│   ├── build-snapshot.mjs       # Generates live snapshot_data.json from CoinGecko + GeckoTerminal
│   ├── qa-screenshots.py        # Playwright desktop/mobile QA + OpenCV optical QR scan check
│   └── generate-media.py        # Generates 6-slide Pitch Deck PDF + 90s narrated HD MP4 demo
└── docs/
    ├── architecture.svg         # Daylight system architecture diagram
    ├── payany_pitch_deck.pdf    # 6-slide consumer pitch deck
    └── screenshots/             # 4 Playwright-verified desktop & mobile screenshots
```

---

*Data by [CoinGecko API](https://www.coingecko.com/en/api). Built with care for everyday Solana consumers.*
