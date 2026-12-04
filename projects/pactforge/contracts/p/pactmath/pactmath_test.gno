package pactmath

import (
	"math"
	"testing"

	"gno.land/p/nt/uassert/v0"
)

func TestValidateMilestoneBPS(t *testing.T) {
	uassert.NoError(t, ValidateMilestoneBPS([]int64{10_000}))
	uassert.NoError(t, ValidateMilestoneBPS([]int64{3000, 4000, 3000}))
	uassert.NoError(t, ValidateMilestoneBPS([]int64{3333, 3333, 3334}))

	uassert.ErrorIs(t, ValidateMilestoneBPS(nil), ErrEmptyMilestones)
	uassert.ErrorIs(t, ValidateMilestoneBPS([]int64{}), ErrEmptyMilestones)
	uassert.ErrorIs(t, ValidateMilestoneBPS([]int64{5000, 4999}), ErrBPSSumMismatch)
	uassert.ErrorIs(t, ValidateMilestoneBPS([]int64{5000, 5001}), ErrBPSSumMismatch)
	uassert.ErrorIs(t, ValidateMilestoneBPS([]int64{0, 10_000}), ErrInvalidBPS)
	uassert.ErrorIs(t, ValidateMilestoneBPS([]int64{-100, 10_100}), ErrInvalidBPS)

	tooMany := make([]int64, MaxMilestones+1)
	for i := range tooMany {
		tooMany[i] = 100
	}
	uassert.ErrorIs(t, ValidateMilestoneBPS(tooMany), ErrTooManyMilestones)
}

func TestParseBPSCSV(t *testing.T) {
	bps, err := ParseBPSCSV(" 2500, 5000 , 2500 ")
	uassert.NoError(t, err)
	uassert.Equal(t, 3, len(bps))
	uassert.Equal(t, int64(2500), bps[0])
	uassert.Equal(t, int64(5000), bps[1])
	uassert.Equal(t, int64(2500), bps[2])

	_, err = ParseBPSCSV("")
	uassert.ErrorIs(t, err, ErrEmptyMilestones)

	_, err = ParseBPSCSV("5000,abc")
	uassert.ErrorIs(t, err, ErrInvalidCSV)

	_, err = ParseBPSCSV("5000,4000")
	uassert.ErrorIs(t, err, ErrBPSSumMismatch)
}

func TestComputeMilestonePayoutsZeroDust(t *testing.T) {
	// Prime-like amount that produces rounding remainder on every split.
	total := int64(1_000_007)
	bps := []int64{3333, 3333, 3334}

	payouts, err := ComputeMilestonePayouts(total, bps)
	uassert.NoError(t, err)
	uassert.Equal(t, 3, len(payouts))

	var sum int64
	for _, p := range payouts {
		uassert.True(t, p > 0)
		sum += p
	}
	// Exact conservation: zero ugnot dust lost.
	uassert.Equal(t, total, sum)
	uassert.Equal(t, int64(333_302), payouts[0])
	uassert.Equal(t, int64(333_302), payouts[1])
	uassert.Equal(t, int64(333_403), payouts[2])
}

func TestComputeMilestonePayoutsOverflowSafe(t *testing.T) {
	// Large amount that would overflow naive (totalAmount * bps) int64 multiplication!
	// math.MaxInt64 / 2 ~= 4.61e18; multiplying by 3333 directly would overflow int64.
	huge := int64(math.MaxInt64) / 2
	bps := []int64{3333, 3333, 3334}

	payouts, err := ComputeMilestonePayouts(huge, bps)
	uassert.NoError(t, err)

	var sum int64
	for _, p := range payouts {
		uassert.True(t, p > 0)
		sum += p
	}
	uassert.Equal(t, huge, sum)
}

func TestComputeMilestonePayoutsRejectsInvalid(t *testing.T) {
	_, err := ComputeMilestonePayouts(0, []int64{10_000})
	uassert.ErrorIs(t, err, ErrNonPositiveAmount)

	_, err = ComputeMilestonePayouts(-500, []int64{10_000})
	uassert.ErrorIs(t, err, ErrNonPositiveAmount)

	// Amount too small so first milestone floors to 0 ugnot.
	_, err = ComputeMilestonePayouts(5, []int64{1000, 9000})
	uassert.ErrorIs(t, err, ErrZeroMilestoneShare)
}

func TestResolveArbiterQuorum(t *testing.T) {
	// 2-of-3 jury: 1 yes / 1 no is unresolved.
	resolved, release, q := ResolveArbiterQuorum(3, 1, 1)
	uassert.False(t, resolved)
	uassert.False(t, release)
	uassert.Equal(t, 2, q)

	// 2-of-3 builder win.
	resolved, release, q = ResolveArbiterQuorum(3, 2, 1)
	uassert.True(t, resolved)
	uassert.True(t, release)
	uassert.Equal(t, 2, q)

	// 2-of-3 client refund.
	resolved, release, q = ResolveArbiterQuorum(3, 0, 2)
	uassert.True(t, resolved)
	uassert.False(t, release)
	uassert.Equal(t, 2, q)

	// 3-of-5 jury.
	resolved, release, q = ResolveArbiterQuorum(5, 3, 1)
	uassert.True(t, resolved)
	uassert.True(t, release)
	uassert.Equal(t, 3, q)

	// Even jury rejected.
	resolved, _, q = ResolveArbiterQuorum(2, 2, 0)
	uassert.False(t, resolved)
	uassert.Equal(t, 0, q)
}

func TestComputeTrustScoreAndTier(t *testing.T) {
	// Cold start builder gets neutral 500.
	uassert.Equal(t, DefaultTrustScore, ComputeTrustScore(0, 0, 0, 0, 0))
	uassert.Equal(t, "Emerging", TrustTier(500))

	// Strong builder: 5 milestones on time, 20 GNOT volume, 2 disputes won, 0 lost.
	// 450 + 200 (vol) + 100 (comp) + 150 (on-time) + 50 (won) = 950 -> Apex.
	apex := ComputeTrustScore(5, 5, 2, 0, 20_000_000)
	uassert.Equal(t, 950, apex)
	uassert.Equal(t, "Apex", TrustTier(apex))

	// Clamped at 1000 max.
	maxed := ComputeTrustScore(50, 50, 10, 0, 999_000_000)
	uassert.Equal(t, MaxTrustScore, maxed)

	// Bad actor losing multiple disputes drops steeply and floors at 0.
	bad := ComputeTrustScore(1, 0, 0, 6, 100_000)
	uassert.Equal(t, MinTrustScore, bad)
	uassert.Equal(t, "At Risk", TrustTier(bad))
}

func TestProgressBarAndFormatGNOT(t *testing.T) {
	uassert.Equal(t, "████████░░░░ 66%", ProgressBar(2, 3, 12))
	uassert.Equal(t, "████████████ 100%", ProgressBar(3, 3, 12))
	uassert.Equal(t, "░░░░░░░░░░░░ 0%", ProgressBar(0, 3, 12))

	uassert.Equal(t, "1.50 GNOT", FormatGNOT(1_500_000))
	uassert.Equal(t, "0.25 GNOT", FormatGNOT(250_000))
	uassert.Equal(t, "1.000001 GNOT", FormatGNOT(1_000_001))
	uassert.Equal(t, "0.00 GNOT", FormatGNOT(0))
}
