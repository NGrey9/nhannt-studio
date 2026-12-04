package escrow

import (
	"chain"
	"chain/banker"
	"chain/runtime"
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	"gno.land/p/nt/urequire/v0"
)

var (
	alice   = testutils.TestAddress("alice_client")
	bob     = testutils.TestAddress("bob_builder")
	carol   = testutils.TestAddress("carol_builder")
	arb1    = testutils.TestAddress("arbiter_1")
	arb2    = testutils.TestAddress("arbiter_2")
	arb3    = testutils.TestAddress("arbiter_3")
	keeper  = testutils.TestAddress("keeper_bot")
	mallory = testutils.TestAddress("mallory_attacker")
	sink    = testutils.TestAddress("test_sink")
)

func arbJuryCSV() string {
	return arb1.String() + "," + arb2.String() + "," + arb3.String()
}

func ugnotBal(addr address) int64 {
	return banker.NewReadonlyBanker().GetCoin(addr, ugnotDenom)
}

// setupFreshTest resets realm storage and zeroes the realm's test bank balance
// so every test enforces exact 1:1 custody equality (GetRealmBalanceUgnot == TotalLocked).
func setupFreshTest(cur realm) {
	resetState()
	bal := ugnotBal(realmAddr)
	if bal > 0 {
		banker.NewBanker(banker.BankerTypeRealmSend, cur).SendCoins(
			realmAddr, sink, chain.Coins{{Denom: ugnotDenom, Amount: bal}},
		)
	}
	testing.SetHeight(1000)
	testing.SetOriginSend(nil)
}

// issueDeposit credits ugnot to the escrow realm and sets OriginSend.
// Caller MUST set testing.SetRealm(testing.NewUserRealm(client)) in the test frame.
func issueDeposit(amount int64) {
	coins := chain.Coins{{Denom: ugnotDenom, Amount: amount}}
	testing.IssueCoins(realmAddr, coins)
	testing.SetOriginSend(coins)
}

func assertExactConservation(t *testing.T) {
	s := GetProtocolStats()
	uassert.Equal(t, s.TotalFunded, s.TotalLocked+s.TotalReleased+s.TotalRefunded,
		"funded must equal locked + released + refunded")
	uassert.Equal(t, s.TotalLocked, GetRealmBalanceUgnot(),
		"live realm ugnot balance must exactly match total locked escrow")
	uassert.True(t, VerifySolvencyInvariant(), "solvency invariant must hold")
}

// nonOriginCreateWrapper intentionally adds an extra call frame to test AssertOriginCall guard.
func nonOriginCreateWrapper(cur realm) uint64 {
	return CreatePact(cross(cur), bob, "Wrapped", "sha256:w", "M1", "10000", arbJuryCSV(), 100)
}

// 1. Happy path pact creation with prime amount verifying zero-dust split.
func TestCreatePact_HappyPathAndZeroDustSplit(cur realm, t *testing.T) {
	setupFreshTest(cur)

	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(1_000_007)
	id := CreatePact(
		cross(cur), bob,
		"Protocol Audit & SDK", "sha256:spec001",
		"Design,Implementation,Audit", "3333,3333,3334",
		arbJuryCSV(), 500,
	)
	testing.SetOriginSend(nil)

	uassert.Equal(t, uint64(1), id)
	uassert.Equal(t, uint64(1), GetPactCount())

	p := GetPact(id)
	urequire.NotNil(t, p)
	uassert.Equal(t, alice, p.Client)
	uassert.Equal(t, bob, p.Builder)
	uassert.Equal(t, int64(1_000_007), p.TotalAmount)
	uassert.Equal(t, int64(1500), p.DeadlineHeight)
	uassert.Equal(t, 3, len(p.Milestones))
	uassert.Equal(t, int64(333_302), p.Milestones[0].Amount)
	uassert.Equal(t, int64(333_302), p.Milestones[1].Amount)
	uassert.Equal(t, int64(333_403), p.Milestones[2].Amount)
	uassert.Equal(t, p.TotalAmount, p.Milestones[0].Amount+p.Milestones[1].Amount+p.Milestones[2].Amount)
	uassert.True(t, p.Status == PactActive)

	bp := GetBuilderProfile(bob)
	urequire.NotNil(t, bp)
	uassert.Equal(t, 500, bp.TrustScore())
	assertExactConservation(t)
}

// 2. Rejects non-origin intermediary calls (cross-realm MITM payment guard).
func TestCreatePact_RejectsNonOriginCrossCall(cur realm, t *testing.T) {
	setupFreshTest(cur)

	testing.SetRealm(testing.NewUserRealm(alice))
	testing.SetOriginSend(chain.Coins{{Denom: ugnotDenom, Amount: 1_000_000}})
	uassert.AbortsContains(t, cur, "invalid non-origin call", func() {
		nonOriginCreateWrapper(cur)
	})
}

// 3. Rejects self-escrow (client == builder) to prevent trust score farming.
func TestCreatePact_RejectsSelfEscrow(cur realm, t *testing.T) {
	setupFreshTest(cur)

	coins := chain.Coins{{Denom: ugnotDenom, Amount: 1_000_000}}
	uassert.PanicsContains(t, cur, "client and builder must be distinct", func() {
		createPactInternal(alice, coins, alice, "Self Farm", "sha256:x", "M1", "10000", arbJuryCSV(), 100)
	})
}

// 4. Rejects zero deposit, wrong denom, and multi-denom deposits.
func TestCreatePact_RejectsInvalidFunding(cur realm, t *testing.T) {
	setupFreshTest(cur)

	uassert.PanicsContains(t, cur, "positive ugnot deposit only", func() {
		createPactInternal(alice, nil, bob, "No Coin", "sha256:x", "M1", "10000", arbJuryCSV(), 100)
	})

	uassert.PanicsContains(t, cur, "positive ugnot deposit only", func() {
		createPactInternal(alice, chain.Coins{{Denom: "ufake", Amount: 1_000_000}}, bob, "Fake Coin", "sha256:x", "M1", "10000", arbJuryCSV(), 100)
	})

	uassert.PanicsContains(t, cur, "positive ugnot deposit only", func() {
		createPactInternal(alice, chain.Coins{{Denom: "ufake", Amount: 10}, {Denom: ugnotDenom, Amount: 1_000_000}}, bob, "Multi Coin", "sha256:x", "M1", "10000", arbJuryCSV(), 100)
	})
}

// 5. Rejects bad BPS sum and mismatched milestone title count.
func TestCreatePact_RejectsInvalidBPSAndMismatchedTitles(cur realm, t *testing.T) {
	setupFreshTest(cur)
	coins := chain.Coins{{Denom: ugnotDenom, Amount: 1_000_000}}

	uassert.PanicsContains(t, cur, "sum to exactly 10000", func() {
		createPactInternal(alice, coins, bob, "Bad BPS", "sha256:x", "M1,M2", "4000,5000", arbJuryCSV(), 100)
	})

	uassert.PanicsContains(t, cur, "count mismatch", func() {
		createPactInternal(alice, coins, bob, "Mismatch", "sha256:x", "M1,M2", "3000,3000,4000", arbJuryCSV(), 100)
	})
}

// 6. Rejects conflict-of-interest arbiters, duplicate arbiters, and even juries.
func TestCreatePact_RejectsConflictOfInterestAndEvenArbiters(cur realm, t *testing.T) {
	setupFreshTest(cur)
	coins := chain.Coins{{Denom: ugnotDenom, Amount: 1_000_000}}

	uassert.PanicsContains(t, cur, "arbiter cannot be client or builder", func() {
		createPactInternal(alice, coins, bob, "Bad Jury", "sha256:x", "M1", "10000",
			alice.String()+","+arb1.String()+","+arb2.String(), 100)
	})

	uassert.PanicsContains(t, cur, "arbiter cannot be client or builder", func() {
		createPactInternal(alice, coins, bob, "Bad Jury", "sha256:x", "M1", "10000",
			bob.String()+","+arb1.String()+","+arb2.String(), 100)
	})

	uassert.PanicsContains(t, cur, "duplicate arbiter", func() {
		createPactInternal(alice, coins, bob, "Dup Jury", "sha256:x", "M1", "10000",
			arb1.String()+","+arb1.String()+","+arb2.String(), 100)
	})

	uassert.PanicsContains(t, cur, "arbiter count must be odd", func() {
		createPactInternal(alice, coins, bob, "Even Jury", "sha256:x", "M1", "10000",
			arb1.String()+","+arb2.String(), 100)
	})
}

// 7. Full 3-milestone submit -> approve -> payout lifecycle with balance conservation.
func TestSubmitAndApproveMilestone_FullLifecycleAndConservation(cur realm, t *testing.T) {
	setupFreshTest(cur)

	bobBefore := ugnotBal(bob)
	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(3_000_000)
	id := CreatePact(
		cross(cur), bob,
		"Indexer Engine", "sha256:indexer",
		"Spec,Core,Benchmarks", "2000,5000,3000",
		arbJuryCSV(), 1000,
	)
	testing.SetOriginSend(nil)

	expected := []int64{600_000, 1_500_000, 900_000}
	var cumulative int64

	for i := 0; i < 3; i++ {
		testing.SetRealm(testing.NewUserRealm(bob))
		SubmitDeliverable(cross(cur), id, i, "sha256:proof_"+string(rune('a'+i)), "ipfs://QmProof"+string(rune('A'+i)))

		testing.SetRealm(testing.NewUserRealm(alice))
		ApproveMilestone(cross(cur), id, i)

		cumulative += expected[i]
		uassert.Equal(t, bobBefore+cumulative, ugnotBal(bob))
		assertExactConservation(t)
	}

	p := GetPact(id)
	uassert.True(t, p.Status == PactCompleted)
	uassert.Equal(t, int64(3_000_000), p.ReleasedAmount)
	uassert.Equal(t, int64(0), p.LockedAmount())

	bp := GetBuilderProfile(bob)
	uassert.Equal(t, 1, bp.PactsCompleted)
	uassert.Equal(t, 3, bp.MilestonesCompleted)
	uassert.Equal(t, 3, bp.OnTimeMilestones)
	uassert.Equal(t, int64(3_000_000), bp.CompletedVolume)
	// 450 + 30 (vol) + 60 (comp) + 150 (on-time) = 690
	uassert.Equal(t, 690, bp.TrustScore())
}

// 8. Rejects unauthorized caller, empty proofs, and late deliverable submission.
func TestSubmitDeliverable_RejectsUnauthorizedAndLateSubmission(cur realm, t *testing.T) {
	setupFreshTest(cur)

	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(1_000_000)
	id := CreatePact(cross(cur), bob, "API", "sha256:api", "M1", "10000", arbJuryCSV(), 100)
	testing.SetOriginSend(nil)

	// Client cannot submit on builder's behalf.
	uassert.AbortsContains(t, cur, "only pact builder", func() {
		SubmitDeliverable(cross(cur), id, 0, "sha256:x", "ipfs://x")
	})

	// Stranger cannot submit.
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsContains(t, cur, "only pact builder", func() {
		SubmitDeliverable(cross(cur), id, 0, "sha256:x", "ipfs://x")
	})

	// Empty proof rejected.
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsContains(t, cur, "invalid proof hash", func() {
		SubmitDeliverable(cross(cur), id, 0, "   ", "ipfs://x")
	})

	// Advance past deadline height (1000 + 100 = 1100).
	testing.SetHeight(1101)
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsContains(t, cur, "deadline has expired", func() {
		SubmitDeliverable(cross(cur), id, 0, "sha256:late", "ipfs://late")
	})
}

// 9. Builder can revise deliverable proof hash/URI before approval.
func TestSubmitDeliverable_AllowsProofUpdateBeforeApproval(cur realm, t *testing.T) {
	setupFreshTest(cur)

	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(1_000_000)
	id := CreatePact(cross(cur), bob, "Docs", "sha256:docs", "M1", "10000", arbJuryCSV(), 100)
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(bob))
	SubmitDeliverable(cross(cur), id, 0, "sha256:v1", "ipfs://v1")
	SubmitDeliverable(cross(cur), id, 0, "sha256:v2", "ipfs://v2")

	ms := GetPact(id).Milestones[0]
	uassert.Equal(t, "sha256:v2", ms.ProofHash)
	uassert.Equal(t, "ipfs://v2", ms.ProofURI)
	uassert.True(t, ms.Status == MilestoneSubmitted)
}

// 10. Builder cannot self-approve; stranger cannot approve; unsubmitted cannot be approved.
func TestApproveMilestone_RejectsUnauthorizedAndUnsubmitted(cur realm, t *testing.T) {
	setupFreshTest(cur)

	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(1_000_000)
	id := CreatePact(cross(cur), bob, "CLI", "sha256:cli", "M1", "10000", arbJuryCSV(), 100)
	testing.SetOriginSend(nil)

	// Cannot approve while still Pending.
	uassert.AbortsContains(t, cur, "must be Submitted", func() {
		ApproveMilestone(cross(cur), id, 0)
	})

	testing.SetRealm(testing.NewUserRealm(bob))
	SubmitDeliverable(cross(cur), id, 0, "sha256:ok", "ipfs://ok")

	// Builder cannot self-approve!
	uassert.AbortsContains(t, cur, "only pact client", func() {
		ApproveMilestone(cross(cur), id, 0)
	})

	// Stranger cannot approve!
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsContains(t, cur, "only pact client", func() {
		ApproveMilestone(cross(cur), id, 0)
	})
}

// 11. Prevents double release of an already approved milestone.
func TestApproveMilestone_PreventsDoubleRelease(cur realm, t *testing.T) {
	setupFreshTest(cur)

	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(2_000_000)
	id := CreatePact(cross(cur), bob, "Bridge", "sha256:br", "M1,M2", "5000,5000", arbJuryCSV(), 100)
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(bob))
	SubmitDeliverable(cross(cur), id, 0, "sha256:m1", "ipfs://m1")

	testing.SetRealm(testing.NewUserRealm(alice))
	ApproveMilestone(cross(cur), id, 0)
	bobAfterFirst := ugnotBal(bob)

	uassert.AbortsContains(t, cur, "must be Submitted", func() {
		ApproveMilestone(cross(cur), id, 0)
	})
	uassert.Equal(t, bobAfterFirst, ugnotBal(bob))
	assertExactConservation(t)
}

// 12. 2-of-3 arbiter jury resolves dispute in favor of builder after split 1-1 vote.
func TestDispute_2of3ArbiterReleaseToBuilder(cur realm, t *testing.T) {
	setupFreshTest(cur)

	bobBefore := ugnotBal(bob)
	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(2_000_000)
	id := CreatePact(cross(cur), bob, "Audit", "sha256:aud", "M1,M2", "5000,5000", arbJuryCSV(), 200)
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(bob))
	SubmitDeliverable(cross(cur), id, 0, "sha256:report", "ipfs://report")

	// Client opens dispute.
	testing.SetRealm(testing.NewUserRealm(alice))
	OpenDispute(cross(cur), id, 0, "Missing invariant proofs")
	uassert.Equal(t, 1, GetProtocolStats().ActiveDisputes)

	// Arbiter 1 votes Release (1Y / 0N) -> unresolved.
	testing.SetRealm(testing.NewUserRealm(arb1))
	VoteDispute(cross(cur), id, 0, true, "All spec items verified in commit")
	uassert.True(t, GetPact(id).Milestones[0].Status == MilestoneDisputed)
	uassert.Equal(t, bobBefore, ugnotBal(bob))

	// Arbiter 2 votes Refund (1Y / 1N) -> still unresolved.
	testing.SetRealm(testing.NewUserRealm(arb2))
	VoteDispute(cross(cur), id, 0, false, "Tests lacked edge case")
	uassert.True(t, GetPact(id).Milestones[0].Status == MilestoneDisputed)

	// Arbiter 3 breaks tie with Release (2Y / 1N) -> auto-settles 1_000_000 ugnot to Bob!
	testing.SetRealm(testing.NewUserRealm(arb3))
	VoteDispute(cross(cur), id, 0, true, "Spec hash matches delivered artifact")

	ms := GetPact(id).Milestones[0]
	uassert.True(t, ms.Status == MilestoneReleased)
	uassert.True(t, ms.Dispute.Resolved)
	uassert.True(t, ms.Dispute.Outcome == OutcomeReleasedToBuilder)
	uassert.Equal(t, bobBefore+1_000_000, ugnotBal(bob))

	bp := GetBuilderProfile(bob)
	uassert.Equal(t, 1, bp.DisputesWon)
	uassert.Equal(t, 0, bp.DisputesLost)
	uassert.Equal(t, 1, GetArbiterProfile(arb1).DisputesResolved)
	uassert.Equal(t, 0, GetProtocolStats().ActiveDisputes)
	uassert.Equal(t, 1, GetProtocolStats().ResolvedDisputes)
	assertExactConservation(t)
}

// 13. 2-of-3 arbiter jury resolves dispute in favor of client refund and penalizes builder score.
func TestDispute_2of3ArbiterRefundToClient(cur realm, t *testing.T) {
	setupFreshTest(cur)

	aliceBefore := ugnotBal(alice)
	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(1_500_000)
	id := CreatePact(cross(cur), bob, "UI Kit", "sha256:ui", "M1", "10000", arbJuryCSV(), 200)
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(bob))
	SubmitDeliverable(cross(cur), id, 0, "sha256:broken", "ipfs://broken")

	testing.SetRealm(testing.NewUserRealm(alice))
	OpenDispute(cross(cur), id, 0, "Build fails to compile")

	testing.SetRealm(testing.NewUserRealm(arb1))
	VoteDispute(cross(cur), id, 0, false, "Confirmed compilation failure")

	testing.SetRealm(testing.NewUserRealm(arb2))
	VoteDispute(cross(cur), id, 0, false, "Deliverable does not match spec")

	p := GetPact(id)
	uassert.True(t, p.Status == PactCompleted)
	uassert.True(t, p.Milestones[0].Status == MilestoneRefunded)
	uassert.True(t, p.Milestones[0].Dispute.Outcome == OutcomeRefundedToClient)
	uassert.Equal(t, aliceBefore+1_500_000, ugnotBal(alice))

	bp := GetBuilderProfile(bob)
	uassert.Equal(t, 1, bp.DisputesLost)
	uassert.Equal(t, 0, bp.PactsCompleted)
	// 450 - 120 = 330 -> At Risk tier!
	uassert.Equal(t, 330, bp.TrustScore())
	uassert.Equal(t, "At Risk", bp.Tier())
	assertExactConservation(t)
}

// 14. Rejects stranger opening dispute, non-arbiter voting, double voting, and post-resolution voting.
func TestDispute_RejectsUnauthorizedAndDoubleVote(cur realm, t *testing.T) {
	setupFreshTest(cur)

	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(1_000_000)
	id := CreatePact(cross(cur), bob, "Oracle", "sha256:or", "M1", "10000", arbJuryCSV(), 200)
	testing.SetOriginSend(nil)

	// Stranger cannot open dispute.
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsContains(t, cur, "only client or builder", func() {
		OpenDispute(cross(cur), id, 0, "Griefing")
	})

	// Builder opens dispute.
	testing.SetRealm(testing.NewUserRealm(bob))
	OpenDispute(cross(cur), id, 0, "Client changed scope")

	// Stranger cannot vote.
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsContains(t, cur, "not a registered arbiter", func() {
		VoteDispute(cross(cur), id, 0, true, "Fake vote")
	})

	// Client cannot vote.
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsContains(t, cur, "not a registered arbiter", func() {
		VoteDispute(cross(cur), id, 0, false, "Self vote")
	})

	// Arbiter 1 votes once, then attempts double vote.
	testing.SetRealm(testing.NewUserRealm(arb1))
	VoteDispute(cross(cur), id, 0, false, "First ballot")
	uassert.AbortsContains(t, cur, "already voted", func() {
		VoteDispute(cross(cur), id, 0, false, "Second ballot")
	})

	// Arbiter 2 settles dispute.
	testing.SetRealm(testing.NewUserRealm(arb2))
	VoteDispute(cross(cur), id, 0, false, "Quorum reached")

	// Arbiter 3 cannot vote after resolution.
	testing.SetRealm(testing.NewUserRealm(arb3))
	uassert.AbortsContains(t, cur, "does not have an open dispute", func() {
		VoteDispute(cross(cur), id, 0, true, "Too late")
	})
}

// 15. Disputed milestone is strictly locked against ApproveMilestone, SubmitDeliverable, and ClaimExpiredRefund.
func TestDispute_LocksMilestoneFromApproveAndRefund(cur realm, t *testing.T) {
	setupFreshTest(cur)

	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(1_000_000)
	id := CreatePact(cross(cur), bob, "Vault", "sha256:v", "M1", "10000", arbJuryCSV(), 50)
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(bob))
	SubmitDeliverable(cross(cur), id, 0, "sha256:p1", "ipfs://p1")

	testing.SetRealm(testing.NewUserRealm(alice))
	OpenDispute(cross(cur), id, 0, "Need verification")

	// Cannot approve while disputed.
	uassert.AbortsContains(t, cur, "must be Submitted", func() {
		ApproveMilestone(cross(cur), id, 0)
	})

	// Builder cannot overwrite disputed deliverable.
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsContains(t, cur, "cannot accept deliverable", func() {
		SubmitDeliverable(cross(cur), id, 0, "sha256:p2", "ipfs://p2")
	})

	// Even after deadline passes, ClaimExpiredRefund cannot touch a Disputed milestone!
	testing.SetHeight(runtime.ChainHeight() + 100)
	testing.SetRealm(testing.NewUserRealm(keeper))
	uassert.AbortsContains(t, cur, "no expired unsubmitted milestones", func() {
		ClaimExpiredRefund(cross(cur), id)
	})
}

// 16. Permissionless ClaimExpiredRefund sweeps ONLY unsubmitted milestones and protects Submitted ones.
func TestClaimExpiredRefund_PermissionlessAndProtectsSubmitted(cur realm, t *testing.T) {
	setupFreshTest(cur)

	aliceBefore := ugnotBal(alice)
	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(1_000_000)
	id := CreatePact(
		cross(cur), bob,
		"Explorer", "sha256:exp",
		"M1,M2,M3", "2000,3000,5000",
		arbJuryCSV(), 100,
	)
	testing.SetOriginSend(nil)

	// Bob submits M1 (200k) before deadline; leaves M2 (300k) and M3 (500k) Pending.
	testing.SetRealm(testing.NewUserRealm(bob))
	SubmitDeliverable(cross(cur), id, 0, "sha256:m1", "ipfs://m1")

	// Advance past deadline (1000 + 100 = 1100 -> 1101).
	testing.SetHeight(1101)

	// Random 3rd-party keeper triggers timeout safety valve!
	testing.SetRealm(testing.NewUserRealm(keeper))
	ClaimExpiredRefund(cross(cur), id)

	p := GetPact(id)
	// M1 stayed Submitted (protected from client griefing!), M2 & M3 refunded (800k) to Alice!
	uassert.True(t, p.Milestones[0].Status == MilestoneSubmitted)
	uassert.True(t, p.Milestones[1].Status == MilestoneRefunded)
	uassert.True(t, p.Milestones[2].Status == MilestoneRefunded)
	uassert.Equal(t, aliceBefore+800_000, ugnotBal(alice))
	uassert.True(t, p.Status == PactActive)
	uassert.Equal(t, int64(200_000), p.LockedAmount())
	assertExactConservation(t)

	// Client can still approve the timely submitted M1 to close the pact cleanly!
	testing.SetRealm(testing.NewUserRealm(alice))
	ApproveMilestone(cross(cur), id, 0)
	uassert.True(t, GetPact(id).Status == PactCompleted)
	assertExactConservation(t)
}

// 17. ClaimExpiredRefund rejects calls before deadline and duplicate sweeps.
func TestClaimExpiredRefund_RejectsBeforeDeadlineAndEmptySweep(cur realm, t *testing.T) {
	setupFreshTest(cur)

	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(500_000)
	id := CreatePact(cross(cur), bob, "Tool", "sha256:t", "M1", "10000", arbJuryCSV(), 100)
	testing.SetOriginSend(nil)

	// Exactly at deadline height (1100) is NOT expired yet (must be > DeadlineHeight).
	testing.SetHeight(1100)
	testing.SetRealm(testing.NewUserRealm(keeper))
	uassert.AbortsContains(t, cur, "not expired yet", func() {
		ClaimExpiredRefund(cross(cur), id)
	})

	// At 1101, first sweep succeeds; second sweep fails cleanly.
	testing.SetHeight(1101)
	testing.SetRealm(testing.NewUserRealm(keeper))
	ClaimExpiredRefund(cross(cur), id)
	uassert.AbortsContains(t, cur, "no expired unsubmitted milestones", func() {
		ClaimExpiredRefund(cross(cur), id)
	})
	assertExactConservation(t)
}

// 18. Builder leaderboard ranks high-performing on-time builder above dispute-losing builder.
func TestBuilderLeaderboardReputationComparison(cur realm, t *testing.T) {
	setupFreshTest(cur)

	// Bob delivers cleanly on a 5 GNOT pact.
	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(5_000_000)
	id1 := CreatePact(cross(cur), bob, "Bob Project", "sha256:b", "M1,M2", "5000,5000", arbJuryCSV(), 200)
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(bob))
	SubmitDeliverable(cross(cur), id1, 0, "sha256:b1", "ipfs://b1")
	SubmitDeliverable(cross(cur), id1, 1, "sha256:b2", "ipfs://b2")

	testing.SetRealm(testing.NewUserRealm(alice))
	ApproveMilestone(cross(cur), id1, 0)
	ApproveMilestone(cross(cur), id1, 1)

	// Carol loses a dispute.
	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(1_000_000)
	id2 := CreatePact(cross(cur), carol, "Carol Project", "sha256:c", "M1", "10000", arbJuryCSV(), 200)
	testing.SetOriginSend(nil)

	OpenDispute(cross(cur), id2, 0, "No progress")
	testing.SetRealm(testing.NewUserRealm(arb1))
	VoteDispute(cross(cur), id2, 0, false, "Confirmed")
	testing.SetRealm(testing.NewUserRealm(arb2))
	VoteDispute(cross(cur), id2, 0, false, "Confirmed")

	bobScore := GetBuilderProfile(bob).TrustScore()
	carolScore := GetBuilderProfile(carol).TrustScore()
	uassert.True(t, bobScore > carolScore, "Bob must outrank Carol")

	md := Render("?view=builders")
	bobPos := strings.Index(md, shortAddr(bob))
	carolPos := strings.Index(md, shortAddr(carol))
	uassert.True(t, bobPos > 0 && carolPos > 0 && bobPos < carolPos,
		"Bob must appear ahead of Carol on leaderboard")
}

// 19. Full gnoweb Render() route snapshot assertions across all views.
func TestRender_AllRoutesAndSnapshots(cur realm, t *testing.T) {
	setupFreshTest(cur)

	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(2_500_000)
	id := CreatePact(
		cross(cur), bob,
		"Gnome Tavern Treasury", "sha256:tavern",
		"Specs,Contracts", "4000,6000",
		arbJuryCSV(), 500,
	)
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(bob))
	SubmitDeliverable(cross(cur), id, 0, "sha256:spec_done", "ipfs://QmSpec")

	testing.SetRealm(testing.NewUserRealm(alice))
	ApproveMilestone(cross(cur), id, 0)
	OpenDispute(cross(cur), id, 1, "Delayed contract delivery")

	home := Render("")
	uassert.True(t, strings.Contains(home, "PactForge"))
	uassert.True(t, strings.Contains(home, "1.50 GNOT"))
	uassert.True(t, strings.Contains(home, "1.00 GNOT"))
	uassert.True(t, strings.Contains(home, "████░░░░ 50%"))
	uassert.True(t, strings.Contains(home, "?view=pacts"))
	uassert.True(t, strings.Contains(home, "gnokey maketx call"))

	pactsView := Render("?view=pacts")
	uassert.True(t, strings.Contains(pactsView, "All Escrow Pacts (1)"))
	uassert.True(t, strings.Contains(pactsView, "?view=pact&id=1"))

	detailQuery := Render("?view=pact&id=1")
	detailSlash := Render("pact/1")
	uassert.Equal(t, detailQuery, detailSlash)
	uassert.True(t, strings.Contains(detailQuery, "Gnome Tavern Treasury"))
	uassert.True(t, strings.Contains(detailQuery, "sha256:spec_done"))
	uassert.True(t, strings.Contains(detailQuery, "Dispute & Jury Ledger"))
	uassert.True(t, strings.Contains(detailQuery, "Delayed contract delivery"))

	disputesView := Render("?view=disputes")
	uassert.True(t, strings.Contains(disputesView, "Open: 1"))
	uassert.True(t, strings.Contains(disputesView, "Awaiting Quorum"))

	statsView := Render("?view=stats")
	uassert.True(t, strings.Contains(statsView, "PASS (100% Backed)"))
	uassert.True(t, strings.Contains(statsView, "**true**"))

	notFound := Render("?view=nonexistent")
	uassert.True(t, strings.Contains(notFound, "404"))
}

// 20. Markdown table sanitization prevents pipe/newline injection in Render().
func TestRender_SanitizesMarkdownInjection(cur realm, t *testing.T) {
	setupFreshTest(cur)

	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(1_000_000)
	CreatePact(
		cross(cur), bob,
		"Evil | Pipe\nTitle", "sha256:safe",
		"M1 | Cell", "10000",
		arbJuryCSV(), 100,
	)
	testing.SetOriginSend(nil)

	md := Render("?view=pact&id=1")
	uassert.True(t, strings.Contains(md, `Evil \| Pipe Title`))
	uassert.True(t, strings.Contains(md, `M1 \| Cell`))
}

// 21. Multi-pact concurrent stress test verifying strict solvency across mixed outcomes.
func TestMultiPactSolvencyInvariantUnderMixedOutcomes(cur realm, t *testing.T) {
	setupFreshTest(cur)

	testing.SetRealm(testing.NewUserRealm(alice))
	issueDeposit(1_000_003)
	p1 := CreatePact(cross(cur), bob, "Pact 1", "sha256:1", "A,B,C", "3333,3333,3334", arbJuryCSV(), 50)

	issueDeposit(2_000_005)
	p2 := CreatePact(cross(cur), carol, "Pact 2", "sha256:2", "X,Y", "4000,6000", arbJuryCSV(), 100)

	testing.SetRealm(testing.NewUserRealm(keeper))
	issueDeposit(500_001)
	p3 := CreatePact(cross(cur), bob, "Pact 3", "sha256:3", "Solo", "10000", arbJuryCSV(), 200)
	testing.SetOriginSend(nil)
	assertExactConservation(t)

	// Pact 1: Approve M0, Dispute+Release M1, Expire+Refund M2.
	testing.SetRealm(testing.NewUserRealm(bob))
	SubmitDeliverable(cross(cur), p1, 0, "sha256:p1m0", "ipfs://p1m0")
	SubmitDeliverable(cross(cur), p1, 1, "sha256:p1m1", "ipfs://p1m1")

	testing.SetRealm(testing.NewUserRealm(alice))
	ApproveMilestone(cross(cur), p1, 0)
	OpenDispute(cross(cur), p1, 1, "Review needed")

	testing.SetRealm(testing.NewUserRealm(arb1))
	VoteDispute(cross(cur), p1, 1, true, "Good")
	testing.SetRealm(testing.NewUserRealm(arb2))
	VoteDispute(cross(cur), p1, 1, true, "Good")
	assertExactConservation(t)

	// Pact 2: Dispute+Refund M0, leave M1 active.
	testing.SetRealm(testing.NewUserRealm(alice))
	OpenDispute(cross(cur), p2, 0, "Missed spec")

	testing.SetRealm(testing.NewUserRealm(arb2))
	VoteDispute(cross(cur), p2, 0, false, "Refund")
	testing.SetRealm(testing.NewUserRealm(arb3))
	VoteDispute(cross(cur), p2, 0, false, "Refund")
	assertExactConservation(t)

	// Advance height past p1 deadline (1050) -> sweep p1 M2!
	testing.SetHeight(1060)
	testing.SetRealm(testing.NewUserRealm(mallory)) // permissionless sweep!
	ClaimExpiredRefund(cross(cur), p1)
	uassert.True(t, GetPact(p1).Status == PactCompleted)
	assertExactConservation(t)

	// Pact 3 still active until 1200; Bob delivers and Keeper approves!
	testing.SetRealm(testing.NewUserRealm(bob))
	SubmitDeliverable(cross(cur), p3, 0, "sha256:p3", "ipfs://p3")
	testing.SetRealm(testing.NewUserRealm(keeper))
	ApproveMilestone(cross(cur), p3, 0)
	uassert.True(t, GetPact(p3).Status == PactCompleted)
	assertExactConservation(t)

	s := GetProtocolStats()
	uassert.Equal(t, uint64(3), s.TotalPacts)
	uassert.Equal(t, 1, s.ActivePacts)
	uassert.Equal(t, 2, s.CompletedPacts)
	uassert.Equal(t, int64(3_500_009), s.TotalFunded)
	uassert.Equal(t, int64(1_200_003), s.TotalLocked) // Only Pact 2 M1 (60% of 2,000,005 = 1,200,003)
	assertExactConservation(t)
}
