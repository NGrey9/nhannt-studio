import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FOCUS_PLACES,
  PRIORITY_POPULATIONS,
  CMO_CONFIGURATIONS,
  EVIDENCE_RESPONSIBILITY_MAP,
  TEST_AND_LEARN_CANDIDATES,
  WORKPLAN_DELIVERABLES,
  ACTIVE_KENT_PALETTE,
  PUO_BUDGET_CAP_GBP,
  computeContrastRatio,
  evaluatePlacePortfolio,
  scoreTestAndLearn,
  calculatePuoBudget,
  sanitizeCsvCell,
  validatePuoEvidencePath,
  validatePuoPortfolioPayload
} from '../engine.mjs';

test('1. All 4 Kent Focus Places (+ Portfolio), 6 Priority Populations, 6 CMOs & 5 ITT Deliverables present', () => {
  assert.deepEqual(Object.keys(FOCUS_PLACES), ['all_places', 'ashford', 'dartford', 'folkestone_hythe', 'maidstone']);
  assert.equal(PRIORITY_POPULATIONS.length, 7); // All 6 + portfolio
  assert.equal(CMO_CONFIGURATIONS.length, 6);
  assert.equal(EVIDENCE_RESPONSIBILITY_MAP.length, 5);
  assert.equal(WORKPLAN_DELIVERABLES.length, 5);
  assert.equal(WORKPLAN_DELIVERABLES.reduce((s, d) => s + d.days, 0), 25);
});

test('2. Portfolio evaluation computes return conversion cleanly and preserves non-attribution guard', () => {
  const res = evaluatePlacePortfolio('folkestone_hythe', 'send', 'core');
  assert.equal(res.place.id, 'folkestone_hythe');
  assert.equal(res.population.id, 'send');
  assert.equal(res.cmos.length, 1);
  assert.equal(res.cmos[0].id, 'CMO-5');
  assert.ok(res.attributionGuardNote.includes('population-level attribution'));
  assert.equal(res.districts.filter((d) => d.selected).length, 1);
});

test('3. Object.hasOwn prototype-pollution guards block hostile placeId/populationId lookups', () => {
  for (const hostile of ['__proto__', 'constructor', 'toString', 'valueOf', 'hasOwnProperty']) {
    const res = evaluatePlacePortfolio(hostile, hostile, hostile);
    assert.equal(res.place.id, 'all_places');
    assert.equal(res.population.id, 'all_pops');
    assert.equal(res.tierFilter, 'all');
  }
});

test('4. Test & Learn prioritisation reacts smoothly to weight shifts without NaN', () => {
  const a = scoreTestAndLearn(TEST_AND_LEARN_CANDIDATES[1], 80);
  const b = scoreTestAndLearn(TEST_AND_LEARN_CANDIDATES[1], 30);
  assert.ok(Number.isFinite(a.composite) && Number.isFinite(b.composite));
  assert.ok(a.composite >= 70 && b.composite >= 70);
  const hostile = scoreTestAndLearn(TEST_AND_LEARN_CANDIDATES[0], NaN);
  assert.equal(hostile.learningWeightPct, 60);
});

test('5. Default Phase 1 budget bids £13,500 (25d @ £540/d), 10% below £15,000 cap with £0 VAT & Phase 2 unpriced', () => {
  const b = calculatePuoBudget();
  assert.equal(b.totalQuotedGbp, 13500);
  assert.equal(b.vatGbp, 0);
  assert.equal(b.expensesGbp, 0);
  assert.equal(b.headroomGbp, 1500);
  assert.equal(b.headroomPct, 10);
  assert.equal(b.withinCap, true);
  assert.equal(b.ukVatAgencyNetCeiling, 12500);
  assert.equal(b.vatCapacityBonusGbp, 1000);
  assert.equal(b.phase2Priced, false);
});

test('6. Budget calculator clamps extreme inputs and NEVER breaches £15,000 VAT-inc. ceiling', () => {
  const hi = calculatePuoBudget(999, 50);
  assert.equal(hi.totalQuotedGbp, PUO_BUDGET_CAP_GBP);
  assert.equal(hi.capped, true);
  assert.equal(hi.withinCap, true);
  const bad = calculatePuoBudget(NaN, Infinity);
  assert.equal(bad.totalQuotedGbp, 13500);
});

test('7. Hardened evidence path validator blocks pre-trim control chars, encoded separators, traversal, schemes & double encoding', () => {
  assert.equal(validatePuoEvidencePath('kent_puo_mel/ashford_q1_summary.csv').valid, true);
  assert.equal(validatePuoEvidencePath('kent_puo_mel/ashford.csv\n').code, 'REJECTED_CONTROL_CHARS');
  assert.equal(validatePuoEvidencePath('kent_puo_mel/ashford.csv\r').code, 'REJECTED_CONTROL_CHARS');
  assert.equal(validatePuoEvidencePath('kent_puo_mel/a%2fb.csv').code, 'REJECTED_ENCODED_SEPARATOR');
  assert.equal(validatePuoEvidencePath('kent_puo_mel/a%5cb.csv').code, 'REJECTED_ENCODED_SEPARATOR');
  assert.equal(validatePuoEvidencePath('kent_puo_mel/%252e%252e/roster.csv').code, 'REJECTED_DOUBLE_ENCODING');
  assert.equal(validatePuoEvidencePath('kent_puo_mel/../secrets.csv').code, 'REJECTED_TRAVERSAL');
  assert.equal(validatePuoEvidencePath('https://evil.test/kent_puo_mel/a.csv').code, 'REJECTED_SCHEME_OR_ABSOLUTE');
  assert.equal(validatePuoEvidencePath('other_dir/a.csv').code, 'REJECTED_OUTSIDE_SANDBOX');
  assert.equal(validatePuoEvidencePath('kent_puo_mel/a.exe').code, 'REJECTED_EXTENSION');
});

test('8. Active-stack DAG-safe PII validator passes harmless shared DAG refs while catching true cycles (#546)', () => {
  const sharedMeta = { cycle: '2027-Q1', partner_type: 'VCS' };
  const clean = validatePuoPortfolioPayload({
    schema_version: 'kent-puo-mel-v1',
    under16_parental_consent_and_child_assent: true,
    safeguarding_escalation_verified: true,
    records: [
      { district_id: 'ashford', cell_count: 15, small_cell_suppressed: false, meta: sharedMeta },
      { district_id: 'dartford', cell_count: 18, small_cell_suppressed: false, meta: sharedMeta }
    ]
  });
  assert.equal(clean.valid, true);

  const cyclic = { district_id: 'ashford', cell_count: 14, small_cell_suppressed: false };
  cyclic.self = cyclic;
  const cycRes = validatePuoPortfolioPayload({
    schema_version: 'kent-puo-mel-v1',
    under16_parental_consent_and_child_assent: true,
    safeguarding_escalation_verified: true,
    records: [cyclic]
  });
  assert.equal(cycRes.valid, false);
  assert.ok(cycRes.errors.some((e) => e.includes('CIRCULAR_REFERENCE_DETECTED')));
});

test('9. Bounded-visit guard catches exponential 14-layer binary diamond DAG expansion (#558 upgrade)', () => {
  let diam = { leaf: 'ok' };
  for (let i = 0; i < 14; i++) diam = { l: diam, r: diam };
  const res = validatePuoPortfolioPayload({
    schema_version: 'kent-puo-mel-v1',
    under16_parental_consent_and_child_assent: true,
    safeguarding_escalation_verified: true,
    records: [{ district_id: 'maidstone', cell_count: 20, small_cell_suppressed: false, diam }]
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes('NODE_VISIT_LIMIT_EXCEEDED')));
});

test('10. Recursive child/family PII & depth guard catches postcodes, emails, NHS IDs & >16 depth', () => {
  let deep = { ok: 1 };
  for (let i = 0; i < 18; i++) deep = { nested: deep };
  const res = validatePuoPortfolioPayload({
    schema_version: 'kent-puo-mel-v1',
    under16_parental_consent_and_child_assent: true,
    safeguarding_escalation_verified: true,
    records: [{
      district_id: 'folkestone_hythe',
      cell_count: 12,
      small_cell_suppressed: false,
      child_name: 'Sample',
      note: 'Postcode CT20 1AA email parent@example.org NHS 485 777 3456',
      deep
    }]
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes('PII_KEY_DETECTED')));
  assert.ok(res.errors.some((e) => e.includes('PII_UK_POSTCODE_DETECTED')));
  assert.ok(res.errors.some((e) => e.includes('PII_EMAIL_DETECTED')));
  assert.ok(res.errors.some((e) => e.includes('PII_NHS_OR_PHONE_DETECTED')));
  assert.ok(res.errors.some((e) => e.includes('DEPTH_LIMIT_EXCEEDED')));
});

test('11. Small-place deductive disclosure guard blocks unsuppressed n < 10 cells & missing child assent', () => {
  const res = validatePuoPortfolioPayload({
    schema_version: 'kent-puo-mel-v1',
    under16_parental_consent_and_child_assent: false,
    safeguarding_escalation_verified: false,
    records: [
      { district_id: 'ashford', cell_count: 6, small_cell_suppressed: false },
      { district_id: 'invalid_place', cell_count: 12, small_cell_suppressed: false }
    ]
  });
  assert.equal(res.valid, false);
  assert.equal(res.suppressedCells, 1);
  assert.ok(res.errors.includes('MISSING_CHILD_ASSENT_AND_CONSENT_ATTESTATION'));
  assert.ok(res.errors.includes('MISSING_SAFEGUARDING_ESCALATION_FLAG'));
  assert.ok(res.errors.includes('RECORD_0_DEDUCTIVE_DISCLOSURE_RISK_N_LT_10'));
  assert.ok(res.errors.includes('RECORD_1_INVALID_DISTRICT'));
});

test('12. OWASP CSV formula injection sanitizer neutralizes all dangerous leading tokens', () => {
  for (const dangerous of ['=cmd|a', '+2+2', '-1+1', '@SUM(A1)', '\t=1', '\r=1', '  =HYPERLINK("x")']) {
    const out = sanitizeCsvCell(dangerous);
    assert.ok(out.startsWith(`"'`), `Expected quoted apostrophe escape for ${JSON.stringify(dangerous)}, got ${out}`);
  }
  assert.equal(sanitizeCsvCell('Ashford, "Kent"'), '"Ashford, ""Kent"""');
});

test('13. Exact WCAG 2.1 (0.04045) contrast ratios verified for Active Kent & Medway tokens', () => {
  for (const t of ACTIVE_KENT_PALETTE) {
    const ratio = computeContrastRatio(t.fg, t.bg);
    assert.ok(ratio >= t.minRatio, `${t.name} failed ${t.minRatio}:1 (got ${ratio}:1)`);
  }
  assert.equal(computeContrastRatio('#0B3A5E', '#FFFFFF'), 11.79);
  assert.equal(computeContrastRatio('#7FD8FF', '#0B3A5E'), 7.39);
  assert.equal(computeContrastRatio('#006196', '#FFFFFF'), 6.67);
});

test('14. Object.create(null) records safely validated without prototype errors', () => {
  const nullMeta = Object.create(null);
  nullMeta.tag = 'clean_record';
  const res = validatePuoPortfolioPayload({
    schema_version: 'kent-puo-mel-v1',
    under16_parental_consent_and_child_assent: true,
    safeguarding_escalation_verified: true,
    records: [{ district_id: 'dartford', cell_count: 8, small_cell_suppressed: true, nullMeta }]
  });
  assert.equal(res.valid, true);
  assert.equal(res.suppressedCells, 1);
});
