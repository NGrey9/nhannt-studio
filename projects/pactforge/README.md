# PactForge

> **Decentralized Milestone Escrow, Independent Arbiter Jury & Proof-of-Delivery Ledger built natively for Gno.land (`v1.8.1` / `onyx-1`).**

Built for the **Gnome Tavern Hackathon** on DoraHacks.

PactForge replaces informal multisig grants, off-chain spreadsheets, and trust-heavy contractor payouts with deterministic, verifiable milestone escrow custody in native `ugnot` — paired with an on-chain SHA-256 / IPFS Proof-of-Delivery ledger, conflict-free odd-sized arbiter juries (`2-of-3`, `3-of-5`), a permissionless anti-griefing timeout safety valve, deterministic `0–1000` Builder Trust Scores, a full multi-view `gnoweb` `Render()` interface, and an institutional React + TypeScript companion dApp.

![PactForge Escrow Dashboard](docs/qa_pactforge_dashboard.png)

---

## Architecture

```mermaid
flowchart TD
    Client["Client / DAO Treasury"] -->|"CreatePact + ugnot\nApproveMilestone\nOpenDispute"| Escrow["gno.land/r/pactforge/escrow\n(Core Custody Realm · avl/v0)"]
    Builder["Builder / Contractor"] -->|"SubmitDeliverable (SHA-256 + URI)\nOpenDispute"| Escrow
    Arbiters["Odd Arbiter Jury (2-of-3 / 3-of-5)"] -->|"VoteDispute (binding rationale)"| Escrow
    Keeper["Any Keeper / Caller"] -->|"ClaimExpiredRefund (post-deadline)"| Escrow

    Escrow -->|"Zero-dust BPS splits\nQuorum resolution\nTrust Score 0-1000"| Math["gno.land/p/pactforge/pactmath\n(Pure Deterministic Package)"]
    Escrow -->|"BankerTypeRealmSend\nCEI Payouts & Refunds"| Bank["Gno Native Bank (ugnot)"]
    Escrow -->|"chain.Emit Events"| Events["ABCI / Tx-Indexer Events"]
    Escrow -->|"Render(path) Markdown"| Gnoweb["gnoweb Native Multi-View UI"]
    Escrow -->|"abci_query vm/qrender\n+ Adena Wallet /vm.m_call"| Web["web/ Companion dApp\n(React + Vite + TS + Zero-Wallet Sandbox)"]
```

---

## Smart-Contract Modules (`Gno v1.8.1` / `gnomod.toml` `0.9`)

### 1. Pure Package — `gno.land/p/pactforge/pactmath` (`contracts/p/pactmath/`)
Pure, stateless, float-free integer primitives importable by any Gno realm:
- **`ValidateMilestoneBPS` & `ParseBPSCSV`**: Enforces `1..12` milestones, strictly positive shares, and exact sum `== 10,000 bps (100.00%)`.
- **`ComputeMilestonePayouts`**: Overflow-safe quotient/remainder decomposition (`q = total/10000`, `r = total%10000`, `share = q*b + (r*b)/10000`) with deterministic dust allocation to the final milestone — guaranteeing **exact zero-dust conservation** (`sum(payouts) == deposit`) even at `math.MaxInt64 / 2`.
- **`ResolveArbiterQuorum`**: Enforces odd jury sizes (`1 / 3 / 5 / 7`) so ties cannot deadlock and resolves binding majority (`2-of-3`, `3-of-5`, `4-of-7`).
- **`ComputeTrustScore` & `TrustTier`**: Consensus-safe `0–1000` integer reputation formula weighting completed `ugnot` volume, milestone count, on-time delivery ratio, disputes won (`+25`), and disputes lost (`-120`), mapped to tiers (`Apex`, `Verified`, `Trusted`, `Emerging`, `At Risk`).
- **`ProgressBar` & `FormatGNOT`**: Deterministic Unicode progress bars (`████████░░░░ 66%`) and float-free `ugnot` → `GNOT` formatting.

### 2. Core Realm — `gno.land/r/pactforge/escrow` (`contracts/r/escrow/`)
Uses `gno.land/p/nt/avl/v0` (`avl.Tree`) for `O(log N)` indexed pacts, builder reputation profiles, and arbiter records, using modern Gno `v1.8.1` capability semantics (`cur realm`, `cur.Previous().Address()`, `banker.NewBanker(banker.BankerTypeRealmSend, cur)`, `banker.NewReadonlyBanker()`, `runtime.AssertOriginCall()`, `chain.Emit`):

| Entrypoint | Caller | Behavior & Guarantees |
| :--- | :--- | :--- |
| `CreatePact(cur realm, builder, title, specHash, milestoneTitlesCSV, milestoneBpsCSV, arbitersCSV, deadlineBlocks) uint64` | EOA Client (`AssertOriginCall`) | Locks exact single-denom `ugnot` deposit, verifies `sum(bps)==10000`, checks conflict-free odd arbiter jury, creates indexed pact, emits `PactCreated`. |
| `SubmitDeliverable(cur realm, pactID, milestoneIdx, proofHash, proofURI)` | Pact Builder | Anchors content-addressed SHA-256 / Git / IPFS proof before deadline height; supports revision prior to approval/dispute; emits `DeliverableSubmitted`. |
| `ApproveMilestone(cur realm, pactID, milestoneIdx)` | Pact Client | Releases exact milestone `ugnot` directly to builder (CEI order), updates Builder Trust Score & on-time metrics, emits `MilestoneApproved`. |
| `OpenDispute(cur realm, pactID, milestoneIdx, reason)` | Client or Builder | Freezes milestone against approval, proof overwrite, and timeout sweep; opens arbiter jury docket; emits `DisputeOpened`. |
| `VoteDispute(cur realm, pactID, milestoneIdx, releaseToBuilder, rationale)` | Registered Pact Arbiter | Records 1-vote-per-arbiter ballot with rationale; on majority quorum, auto-settles `ugnot` (builder release OR client refund), updates reputation, emits `DisputeVoteCast` + `DisputeResolved`. |
| `ClaimExpiredRefund(cur realm, pactID)` | Permissionless (anyone) | After `ChainHeight() > DeadlineHeight`, sweeps ONLY unsubmitted (`Pending`) milestones back to client — protecting already-`Submitted` and `Disputed` tranches from client griefing! Emits `ExpiredRefundClaimed`. |
| `Render(path string) string` | Read-only (`gnoweb` / `vm/qrender`) | Multi-view GitHub-flavored Markdown app: `""` (Dashboard), `?view=pacts`, `?view=pact&id=N`, `?view=builders`, `?view=disputes`, `?view=stats` (live solvency audit!). |

---

## Security Invariants

| Invariant | Enforcement Mechanism | Verified By |
| :--- | :--- | :--- |
| **Cross-Realm Payment MITM Protection** | `CreatePact` enforces `runtime.AssertOriginCall()` and reads `unsafe.OriginSend()`, rejecting intermediary wrappers and non-`ugnot`/multi-denom coins. | `TestCreatePact_RejectsNonOriginCrossCall`, `TestCreatePact_RejectsInvalidFunding` |
| **1:1 Custody Solvency & Zero Dust** | `TotalFunded == TotalLocked + TotalReleased + TotalRefunded` and `ReadonlyBanker.GetCoin(realmAddr, "ugnot") >= TotalLocked` checked live in `Render("?view=stats")` and asserted after every state transition. | `TestComputeMilestonePayoutsZeroDust`, `TestComputeMilestonePayoutsOverflowSafe`, `TestMultiPactSolvencyInvariantUnderMixedOutcomes` |
| **Checks-Effects-Interactions (CEI)** | All milestone statuses, balances, stats, and reputation records mutate BEFORE `banker.SendCoins`. | `TestApproveMilestone_PreventsDoubleRelease` |
| **Conflict-Free Odd Arbiter Jury** | Rejects self-escrow (`client == builder`), even juries, duplicate arbiters, and client/builder serving as arbiters; enforces 1 vote per arbiter. | `TestCreatePact_RejectsSelfEscrow`, `TestCreatePact_RejectsConflictOfInterestAndEvenArbiters`, `TestDispute_RejectsUnauthorizedAndDoubleVote` |
| **Anti-Griefing Dispute & Timeout Isolation** | Disputed milestones cannot be approved, overwritten, or expired-swept; `ClaimExpiredRefund` only sweeps `Pending` (unsubmitted) tranches. | `TestDispute_LocksMilestoneFromApproveAndRefund`, `TestClaimExpiredRefund_PermissionlessAndProtectsSubmitted` |
| **gnoweb Markdown Sanitization** | Pipes (`|`) and newlines in user-provided strings are escaped so untrusted titles/rationales cannot corrupt on-chain Markdown tables. | `TestRender_SanitizesMarkdownInjection` |

---

## Verified Test Results (`gno v1.8.1`)

All **29 unit, integration, and adversarial security tests** (`8` in `pactmath`, `21` in `escrow`) compile and pass cleanly on the official **Gno `v1.8.1`** VM (the exact release running on `onyx-1`):

```bash
cd contracts
GNOROOT="$HOME/gno-v1.8.1" gno test -v -root-dir "$HOME/gno-v1.8.1" ./...
```

```text
ok      ./p/pactmath    1.54s   (8/8 PASS — zero dust, overflow-safe, quorum, trust score)
ok      ./r/escrow      1.94s   (21/21 PASS — custody conservation, access control, 2-of-3 disputes, timeouts, Render() snapshots)
```

### Live `gnodev v1.8.1` End-to-End Verification
We also executed a full live blockchain deployment and transaction lifecycle against a local `gnodev v1.8.1` node with `avl/v0` and `ufmt/v0` loaded at genesis (matching `onyx-1` parity):
1. `gnokey maketx addpkg` → `pactmath` deployed (`OK!`, `14,649,733 gas`, `20,151 bytes`)
2. `gnokey maketx addpkg` → `escrow` deployed (`OK!`, `60,531,842 gas`, `45,480 bytes`)
3. `gnokey maketx call CreatePact` (`3,000,000 ugnot` locked) → returned `(1 uint64)` + emitted `PactCreated`
4. `gnokey maketx call SubmitDeliverable` → anchored SHA-256 + IPFS proof + emitted `DeliverableSubmitted`
5. `gnokey maketx call ApproveMilestone` → transferred `750,000 ugnot` from realm custody to builder + emitted `MilestoneApproved`
6. `gnokey query vm/qrender ?view=stats` → live solvency audit confirmed **`PASS (100% Backed)`** (`2.25 GNOT` Bank Balance == `2.25 GNOT` Locked TVL)!

---

## Deploying Live to Gno.land Onyx Testnet (`onyx-1`)

Onyx (`https://rpc.onyx.testnets.gno.land:443`, Chain ID `onyx-1`) is verified live, and address-namespace deployment (`gno.land/p/<ADDR>/pactmath` and `gno.land/r/<ADDR>/escrow`) is authorized without prior username registration (`r/sys/names.IsAuthorizedAddressForNamespace == true`).

Because the Onyx faucet (`https://faucet.gno.land`) is protected by an anti-bot verification UI, fund your testnet key with `>= 15 GNOT` via the web faucet first, then run the 3-step automated deploy script:

```bash
# 1. Create or reuse a testnet deployer key (kept outside git!)
gnokey add pactforge_deployer -home ~/.config/gno-pactforge

# 2. Drip >= 15 GNOT to your deployer address at https://faucet.gno.land (Onyx Testnet)

# 3. Broadcast pactmath, broadcast escrow, and verify live vm/qrender on onyx-1:
KEY_NAME=pactforge_deployer GNO_HOME=~/.config/gno-pactforge ./scripts/deploy_testnet.sh
```

---

## Interactive Web Companion App (`web/`)

![PactForge Arbiter Jury Docket](docs/qa_pactforge_dispute.png)

The companion dApp (`React + Vite + TypeScript + Tailwind CSS`) provides:
- **Zero-Wallet Interactive Sandbox Mode (Default)**: Instant 1:1 mirror of `pactmath` + `escrow` + `render.gno` with pre-seeded pacts and role switching (`Client`, `Builder`, `Arbiter #1–#3`, `Keeper Bot`) so judges can approve milestones, cast deciding 2-of-3 arbiter dispute votes, trigger expired refunds, and inspect live Markdown `Render()` output and `chain.Emit` events in seconds.
- **Live Onyx Testnet RPC + Adena Wallet Mode**: Real-time `/status` block height telemetry (`onyx-1`), live `abci_query vm/qrender` queries against any deployed realm path, Adena Wallet `/vm.m_call` transaction signing (`window.adena.DoContract`), and exact copy-pasteable `gnokey maketx call` snippets.

### Run Locally
```bash
cd web
npm install
npm run dev       # http://127.0.0.1:5173
npm run build     # Verified 0 TypeScript / Vite errors
```

---

## Project Layout

```text
pactforge-gnoland/
├── contracts/
│   ├── gnowork.toml                 # Gno v1.8.1 workspace root
│   ├── p/pactmath/                  # Pure deterministic math, quorum & trust-score package
│   │   ├── gnomod.toml
│   │   ├── pactmath.gno
│   │   └── pactmath_test.gno        # 8 unit & overflow/zero-dust tests
│   └── r/escrow/                    # Core custody realm & gnoweb Markdown renderer
│       ├── gnomod.toml
│       ├── types.gno
│       ├── escrow.gno
│       ├── render.gno
│       └── escrow_test.gno          # 21 lifecycle, security, dispute & Render() tests
├── scripts/
│   └── deploy_testnet.sh            # 3-step live onyx-1 deploy + vm/qrender verification
├── web/                             # React + Vite + TypeScript + Adena + Sandbox dApp
├── docs/
│   ├── qa_pactforge_dashboard.png   # Verified Playwright QA capture (Dashboard)
│   └── qa_pactforge_dispute.png     # Verified Playwright QA capture (2-of-3 Arbiter Jury)
├── DORAHACKS_SUBMISSION.md          # Ready-to-paste DoraHacks BUIDL submission copy
└── README.md
```

---

## License

MIT
