# PactForge — DoraHacks BUIDL Submission (Gnome Tavern Hackathon)

## Project Name
**PactForge**

## Tagline (One-Liner)
Decentralized milestone escrow, independent 2-of-3 arbiter juries, verifiable proof-of-delivery hashes, and deterministic on-chain Builder Trust Scores built natively for Gno.land (`v1.8.1` / `onyx-1`).

## Category / Track
DeFi · DAO Tooling · Public Goods / Grants Infrastructure · Realms & Packages on Gno.land

## Live Links & On-Chain Proof (`onyx-1`)
- **Live Escrow Realm (`gnoweb`):** https://onyx.testnets.gno.land/r/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/escrow
- **Live Pure Package (`gnoweb`):** https://onyx.testnets.gno.land/p/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/pactmath
- **Live On-Chain Pact #1 (`gnoweb`):** https://onyx.testnets.gno.land/r/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/escrow:?view=pact&id=1
- **Live Solvency Audit (`gnoweb`):** https://onyx.testnets.gno.land/r/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/escrow:?view=stats
- **GnoScan Explorer (`onyx`):** https://gnoscan.io/realms/details?path=gno.land/r/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/escrow&type=onyx
- **Live Interactive Web Demo:** https://ngrey9.github.io/nhannt-studio/demos/pactforge/
- **Public GitHub Source Code:** https://github.com/NGrey9/nhannt-studio/tree/main/projects/pactforge

---

## Problem Statement
DAOs, open-source foundations, and Web3 protocols distributing grants or commissioning engineering work face a recurring coordination failure:
1. **Upfront payment risk:** Sending funds upfront leaves grant treasuries exposed to abandoned or substandard work.
2. **Post-delivery griefing:** Paying only after completion leaves builders exposed to silent, unresponsive, or moving-goalpost clients.
3. **Opaque reputation:** Successful delivery history is scattered across private Discord threads and spreadsheets, never compounding into verifiable on-chain builder credit.
4. **Heavy off-chain UI lock-in:** Most escrow dApps break the moment a centralized frontend goes offline.

---

## Solution: PactForge
**PactForge** turns milestone grant & contractor agreements into immutable, self-auditing Gno.land realms with zero custodial intermediaries:

- **Pure Deterministic Math (`gno.land/p/pactforge/pactmath`):** Overflow-safe quotient/remainder basis-point splitting (`Sum == 10,000 bps`) with **zero `ugnot` dust loss**, odd-sized arbiter majority quorum resolution (`2-of-3`, `3-of-5`, `4-of-7`), and a pure-integer `0–1000` Builder Trust Score formula (zero floats, 100% consensus-deterministic).
- **Native `ugnot` Custody Realm (`gno.land/r/pactforge/escrow`):**
  - `CreatePact` locks native `ugnot` behind `runtime.AssertOriginCall()` (preventing cross-realm MITM payment attacks) and rejects self-escrow, duplicate arbiters, even juries, and conflict-of-interest arbiters.
  - `SubmitDeliverable` anchors content-addressed SHA-256 / Git commit / IPFS proofs directly on-chain before deadline height.
  - `ApproveMilestone` commits state before bank transfer (Checks-Effects-Interactions) and releases exact milestone `ugnot` to the builder while compounding their on-chain Trust Score.
  - `OpenDispute` + `VoteDispute` locks contested tranches for independent odd-sized arbiter review; upon hitting majority quorum (`2-of-3`), funds automatically settle to the builder or refund to the client with full rationale recorded on-chain.
  - `ClaimExpiredRefund` provides a **permissionless anti-griefing timeout safety valve**: once `ChainHeight() > DeadlineHeight`, anyone can sweep unsubmitted (`Pending`) milestones back to the client while keeping already-`Submitted` and `Disputed` milestones strictly protected!
- **First-Class `gnoweb` Native UI (`Render(path)`):** Every dashboard, pact detail, milestone proof table, Unicode progress bar (`████░░░░ 50%`), builder reputation leaderboard, dispute docket, copy-pasteable `gnokey` snippet, and **live solvency invariant check (`Live Realm Balance >= Total Locked`)** renders directly on-chain via `gnoweb` — even if every web server disappears.
- **Interactive Companion dApp (`web/`):** Dark-emerald React + Vite + TypeScript Web3 companion connecting live to `https://rpc.onyx.testnets.gno.land` (`/status` + `abci_query vm/qrender`), supporting **Adena Wallet** (`/vm.m_call`), plus a **1-click Zero-Wallet Interactive Sandbox Mode** so judges can run the entire escrow + 2-of-3 arbiter dispute lifecycle immediately with zero setup.

---

## Technical Verification & Proof of Quality
- **LIVE on Gno.land Onyx Testnet (`onyx-1`, Gno `v1.8.1`):**
  - **Pure Package:** `gno.land/p/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/pactmath` — Block `#1618384`, TX `eqLwznTdANRTk2F/HDdWZoK3F11ky0k1Jtz9wH9JlZ8=` (`0x7aa2f0ce74dd00d45393617f1c37566682b7175d64cb493526dcfdc07f49959f`)
  - **Core Escrow Realm:** `gno.land/r/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/escrow` (Custody Addr `g1d6frdw7nchmfydpjtufp4cuq3c65wjjcequtwn`) — Block `#1618385`, TX `zYhWDdJRmvl6CXVwIAx4dzXYxoKVTWWWW9Dmozl+zug=` (`0xcd88560dd2519af97a097570200c787735d8c682954d65965bd0e6a3397ecee8`)
  - **Live Builder Gas Seed (`send 2 GNOT`):** Block `#1618434`, TX `UAHiGe4T48yxNiMxgnMgkOSWD1bjUmTLKBYTcg7vgnA=` (`0x5001e219ee13e3ccb136233182732090e4960f56e35264cb281613720eef8270`)
  - **Live `CreatePact` (Pact `#1`, `3.00 GNOT` locked across 3 milestones & 2-of-3 arbiter jury):** Block `#1618441`, TX `ROZCs57aqbIftox+tEOyQlsJE55rzBXRIGSEbUatTxQ=` (`0x44e642b39edaa9b21fb68c7eb443b2425b09139e6bcc15d12064846d46ad4f14`)
  - **Live `SubmitDeliverable` (Pact `#1`, Milestone `#0`, SHA-256 + GitHub proof):** Block `#1618447`, TX `8WHxGxMJhkT+7rQr06UeRMAtXR6Zs82uv4w+XGHXrqo=` (`0xf161f11b13098644feeeb42bd3a51e44c02d5d1e99b3cdaebf8c3e5c61d7aeaa`)
  - **Live `ApproveMilestone` (Pact `#1`, Milestone `#0` → `0.75 GNOT` released to builder, Trust Score `627 / 1000` Trusted):** Block `#1618453`, TX `VmbOwHFtG01hNzJxS+wRS/ip0bjlnNDwIKeM/CRKOho=` (`0x5666cec0716d1b4d613732714bec114bf8a9d1b8e59cd0f020a78cfc244a3a1a`)
  - **Live Solvency Audit (`vm/qrender ?view=stats`):** `Total Funded = 3.00 GNOT`, `Released = 0.75 GNOT`, `Locked TVL = 2.25 GNOT == Live Realm Bank Balance (2.25 GNOT)` → **`✅ PASS (100% Backed)`**!
- **29 / 29 Automated Gno VM Tests Passing:** `8` pure package tests in `pactmath_test.gno` + `21` lifecycle, security, adversarial access-control, balance-conservation, 2-of-3 dispute, expired-refund, and `Render()` snapshot tests in `escrow_test.gno` (`gno test -v ./...`).
- **Production Frontend Build & Playwright E2E QA:** `tsc -b && vite build` compiles with `0` errors; companion dApp defaults directly to the live `onyx-1` realm `gno.land/r/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/escrow` with live `abci_query vm/qrender` + Adena Wallet signing + 1-click Zero-Wallet Sandbox Mode.

---

## Post-Hackathon Retention & Mainnet Roadmap (For Gno.land Ecosystem Growth)
1. **Milestone 1 (Onyx Public Launch + GovDAO Integration):** Deploy live under a registered `gno.land/r/pactforge/escrow` namespace, add GRC-20 stablecoin/token escrow support alongside native `ugnot` via `gno.land/p/nt/grc20/v0`, and allow GovDAO/DAO realms to act as Pact Clients cleanly.
2. **Milestone 2 (Staked Arbiter Pools & Slashing):** Add optional bonded arbiter pools with Schelling-point incentive rewards for timely dispute resolution and inactivity slashing.
3. **Milestone 3 (Composable Reputation Oracle):** Expose read-only cross-realm queries (`GetBuilderTrustScore(addr)`) so Gno.land grant programs, hackathons, and lending realms can gate grants or undercollateralized credit directly on verified PactForge delivery history.
