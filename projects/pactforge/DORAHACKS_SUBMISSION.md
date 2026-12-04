# PactForge — DoraHacks BUIDL Submission (Gnome Tavern Hackathon)

## Project Name
**PactForge**

## Tagline (One-Liner)
Decentralized milestone escrow, independent 2-of-3 arbiter juries, verifiable proof-of-delivery hashes, and deterministic on-chain Builder Trust Scores built natively for Gno.land (`v1.8.1` / `onyx-1`).

## Category / Track
DeFi · DAO Tooling · Public Goods / Grants Infrastructure · Realms & Packages on Gno.land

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
- **Built for Gno `v1.8.1` (`onyx-1`):** Verified live against `https://rpc.onyx.testnets.gno.land` (`onyx-1`, `gno.land/p/nt/avl/v0`, `chain/banker` capability API, `cur realm` crossing syntax, `gnomod.toml` `0.9`).
- **29 / 29 Automated Gno VM Tests Passing:** `8` pure package tests in `pactmath_test.gno` + `21` lifecycle, security, adversarial access-control, balance-conservation, 2-of-3 dispute, expired-refund, and `Render()` snapshot tests in `escrow_test.gno` (`gno test -v ./...`).
- **Live Blockchain Deployment & Tx Verified on `gnodev v1.8.1`:** Verified exact `gnokey maketx addpkg` gas/storage budgets (`14.6M gas` for `pactmath`, `60.5M gas` for `escrow`), live `CreatePact` + `SubmitDeliverable` + `ApproveMilestone` transactions, emitted ABCI events, and live `vm/qrender` output showing `PASS (100% Backed)`.
- **Production Frontend Build & Playwright E2E QA:** `tsc -b && vite build` compiles with `0` errors; Playwright E2E QA confirmed `0` console errors, `0` page errors, live `onyx-1` RPC polling, interactive milestone release, and 2-of-3 arbiter jury quorum auto-settlement.

---

## Post-Hackathon Retention & Mainnet Roadmap (For Gno.land Ecosystem Growth)
1. **Milestone 1 (Onyx Public Launch + GovDAO Integration):** Deploy live under a registered `gno.land/r/pactforge/escrow` namespace, add GRC-20 stablecoin/token escrow support alongside native `ugnot` via `gno.land/p/nt/grc20/v0`, and allow GovDAO/DAO realms to act as Pact Clients cleanly.
2. **Milestone 2 (Staked Arbiter Pools & Slashing):** Add optional bonded arbiter pools with Schelling-point incentive rewards for timely dispute resolution and inactivity slashing.
3. **Milestone 3 (Composable Reputation Oracle):** Expose read-only cross-realm queries (`GetBuilderTrustScore(addr)`) so Gno.land grant programs, hackathons, and lending realms can gate grants or undercollateralized credit directly on verified PactForge delivery history.
