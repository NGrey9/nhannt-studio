import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VERBATIM_2025_QUARTERLY,
  VERBATIM_2025_STRANDS,
  FLAGSHIP_PROGRAMMES,
  TMC_BUDGET_TIERS,
  TMC_PALETTE_TOKENS,
  computeContrastRatio,
  computeWilsonCi95,
  evaluateMelOperations,
  validateMelDatasetPath,
  validateMelBatchPayload,
  sanitizeCsvCell,
  exportProgrammesToCsv,
  calculateTmcBudget
} from '../engine.mjs';

test('1. Verbatim 2025 quarterly totals match 7,589 surveys & 39,717 attendances exactly', () => {
  const sumSurveys = VERBATIM_2025_QUARTERLY.reduce((a, r) => a + r.surveys, 0);
  const sumAttend = VERBATIM_2025_QUARTERLY.reduce((a, r) => a + r.attendances, 0);
  assert.equal(sumSurveys, 7589);
  assert.equal(sumAttend, 39717);
  for (const r of VERBATIM_2025_QUARTERLY) {
    assert.equal(r.q1 + r.q2 + r.q3 + r.q4, r.surveys);
  }
  assert.equal(VERBATIM_2025_STRANDS.length, 6);
  assert.equal(FLAGSHIP_PROGRAMMES.length, 6);
});

test('2. Wilson 95% CI flags low-sample Q3 Workplace (n=24) while passing robust Young People (n=729)', () => {
  const wpQ3 = computeWilsonCi95(70, 24);
  const ypQ3 = computeWilsonCi95(70, 729);
  assert.equal(wpQ3.lowSampleFlag, true);
  assert.ok(wpQ3.marginPp > 14);
  assert.equal(ypQ3.lowSampleFlag, false);
  assert.ok(ypQ3.marginPp < 4);
  assert.equal(computeWilsonCi95(50, 0).lowSampleFlag, true);
});

test('3. Hybrid HITL automation significantly reduces manual processing share vs legacy 60% baseline', () => {
  const hybrid = evaluateMelOperations({ enableHybridAutomation: true, hitlThresholdPct: 95 });
  const legacy = evaluateMelOperations({ enableHybridAutomation: false });
  assert.equal(legacy.manualProcessingTimeSharePct, 60.0);
  assert.ok(hybrid.manualProcessingTimeSharePct < 30.0, `Expected <30%, got ${hybrid.manualProcessingTimeSharePct}`);
  assert.ok(hybrid.hoursSavedPerYear > 150);
  assert.equal(hybrid.digitalSurveys + hybrid.paperSurveys, hybrid.totalSurveys);
  assert.equal(hybrid.paperAutoVerified + hybrid.paperRoutedToHitl, hybrid.paperSurveys);
});

test('4. Raising HITL confidence threshold monotonically increases human review queue & verified accuracy', () => {
  const lo = evaluateMelOperations({ hitlThresholdPct: 86 });
  const hi = evaluateMelOperations({ hitlThresholdPct: 98 });
  assert.ok(hi.paperRoutedToHitl > lo.paperRoutedToHitl);
  assert.ok(hi.verifiedDataAccuracyPct > lo.verifiedDataAccuracyPct);
});

test('5. All 3 ITT Sec. 7 budget scenarios sum accurately beneath £25k / £35k / £45k caps', () => {
  for (const [id, tier] of Object.entries(TMC_BUDGET_TIERS)) {
    const calc = calculateTmcBudget({ tierId: id });
    assert.equal(calc.annualDays * 600, calc.annualFeeGbp);
    assert.equal(calc.twoYearFeeGbp, calc.annualFeeGbp * 2);
    assert.ok(calc.headroomAnnualGbp >= 1000);
    assert.equal(tier.breakdown.reduce((a, b) => a + b.days, 0), tier.annualDays);
    assert.equal(tier.breakdown.reduce((a, b) => a + b.costGbp, 0), tier.annualFeeGbp);
    assert.equal(Math.round(calc.schedule.reduce((a, s) => a + s.pct, 0) * 100) / 100, 100.0);
  }
});

test('6. VAT-inclusive cap comparison quantifies exact extra senior days from £0 supplier UK VAT', () => {
  const cross = calculateTmcBudget({ tierId: 'tier2_recommended', supplierMode: 'outside_uk_scope' });
  const ukVat = calculateTmcBudget({ tierId: 'tier2_recommended', supplierMode: 'uk_vat_20_domestic' });
  assert.equal(cross.vatPortionAnnual, 0);
  assert.equal(cross.effectiveSeniorDaysAnnual, 56.0);
  assert.equal(ukVat.vatPortionAnnual, 5600);
  assert.ok(cross.effectiveSeniorDaysAnnual > ukVat.effectiveSeniorDaysAnnual);
  assert.equal(cross.extraDaysVsUkVatAgency, 9.3);
});

test('7. Object.hasOwn prototype-pollution guards protect budget tiers & supplier modes', () => {
  const hostile = calculateTmcBudget({ tierId: '__proto__', supplierMode: 'constructor' });
  assert.equal(hostile.tierId, 'tier2_recommended');
  assert.equal(hostile.vatRate, 0);
});

test('8. Hardened UK Vault path validator blocks traversal, schemes, control chars & pass-1 double encoding', () => {
  assert.equal(validateMelDatasetPath('tmc_uk_vault/surveys/q1_2027_anon.csv').allowed, true);
  assert.equal(validateMelDatasetPath('tmc_uk_vault/surveys/%252e%252e/pii.csv').code, 'REJECTED_DOUBLE_ENCODING');
  assert.equal(validateMelDatasetPath('tmc_uk_vault/surveys/../secrets.csv').code, 'REJECTED_TRAVERSAL');
  assert.equal(validateMelDatasetPath('https://evil.example/a.csv').code, 'REJECTED_SCHEME_OR_UNC');
  assert.equal(validateMelDatasetPath('tmc_uk_vault/surveys/a.csv\n').code, 'REJECTED_CONTROL_CHARS');
  assert.equal(validateMelDatasetPath('other/surveys/a.csv').code, 'REJECTED_ALLOWLIST');
});

test('9. Active-stack UK GDPR validator allows shared non-circular DAG refs while rejecting true cycles (#546 upgrade)', () => {
  const sharedMeta = { source: 'crm_2027', region: 'England' };
  const dagPayload = {
    schema_version: 'tmc-mel-v1',
    data_residency: 'UK_LONDON',
    sessions: [
      { strand_id: 'secondary', attendees: 30, surveys_returned: 25, meta: sharedMeta },
      { strand_id: 'workplace', attendees: 20, surveys_returned: 18, meta: sharedMeta }
    ]
  };
  assert.equal(validateMelBatchPayload(dagPayload).valid, true);

  const cyclic = {
    schema_version: 'tmc-mel-v1',
    data_residency: 'UK_LONDON',
    sessions: [{ strand_id: 'secondary', attendees: 30, surveys_returned: 25 }]
  };
  cyclic.self = cyclic;
  const cycRes = validateMelBatchPayload(cyclic);
  assert.equal(cycRes.valid, false);
  assert.ok(cycRes.errors.some((e) => e.includes('CIRCULAR_REFERENCE_DETECTED')));
});

test('10. Recursive UK GDPR PII validator blocks deeply nested pupil PII & >16 nesting depth', () => {
  const piiPayload = {
    schema_version: 'tmc-mel-v1',
    data_residency: 'UK_LONDON',
    sessions: [{ strand_id: 'primary', attendees: 25, surveys_returned: 20, deep: { card: { pupil_name: 'Alex' } } }]
  };
  const r1 = validateMelBatchPayload(piiPayload);
  assert.equal(r1.valid, false);
  assert.ok(r1.errors.some((e) => e.includes('pupil_name')));

  let deepObj = { ok: 1 };
  for (let i = 0; i < 19; i++) deepObj = { lvl: deepObj };
  const r2 = validateMelBatchPayload({
    schema_version: 'tmc-mel-v1',
    data_residency: 'UK_LONDON',
    sessions: [{ strand_id: 'primary', attendees: 25, surveys_returned: 20, nested: deepObj }]
  });
  assert.equal(r2.valid, false);
  assert.ok(r2.errors.some((e) => e.includes('DEPTH_LIMIT_EXCEEDED')));
});

test('11. CRM attendance reconciliation & UK_LONDON data-residency guard reject invalid payloads', () => {
  const badRes = validateMelBatchPayload({
    schema_version: 'tmc-mel-v1',
    data_residency: 'US_EAST',
    sessions: [{ strand_id: 'toString', attendees: 10, surveys_returned: 15 }]
  });
  assert.equal(badRes.valid, false);
  assert.ok(badRes.errors.some((e) => e.includes('UK_LONDON')));
  assert.ok(badRes.errors.some((e) => e.includes('unknown strand_id')));
  assert.ok(badRes.errors.some((e) => e.includes('<= attendees')));
});

test('12. OWASP CSV formula injection sanitizer neutralizes all dangerous leading tokens', () => {
  for (const dangerous of ['=1+1', '+SUM(A1)', '-2+3', '@CMD', '\t=1', '\r=1', '   =HYPERLINK("x")']) {
    assert.ok(sanitizeCsvCell(dangerous).startsWith(`"'`), `Failed to neutralize ${JSON.stringify(dangerous)}`);
  }
  const csv = exportProgrammesToCsv();
  assert.ok(csv.includes('Financial Wellbeing Fellowship'));
  assert.ok(csv.includes('Capital Group'));
  assert.ok(csv.includes('Legal & General'));
});

test('13. Exact WCAG 2.1 (0.04045) contrast ratios verified for live & calibrated TMC tokens', () => {
  assert.equal(computeContrastRatio('#1B2759', '#FFFFFF'), 14.18);
  assert.equal(computeContrastRatio('#2E4087', '#FFFFFF'), 9.55);
  assert.equal(computeContrastRatio('#1642D6', '#FFFFFF'), 7.54);
  assert.equal(computeContrastRatio('#CEF529', '#1B2759'), 11.29);
  assert.equal(computeContrastRatio('#ED174B', '#FFFFFF'), 4.35); // raw brand fails AA
  assert.equal(computeContrastRatio('#BA0F3A', '#FFFFFF'), 6.53); // calibrated passes AA+
  assert.equal(computeContrastRatio('#36C4AE', '#FFFFFF'), 2.17); // raw mint fails AA
  assert.equal(computeContrastRatio('#0B6B5E', '#FFFFFF'), 6.40); // calibrated teal passes AA+
  for (const t of TMC_PALETTE_TOKENS) {
    assert.ok(computeContrastRatio(t.fg, t.bg) >= t.minRatio, `Token failed: ${t.token}`);
  }
});

test('14. Scale-up hours & non-finite inputs clamp cleanly without NaN', () => {
  const safe = evaluateMelOperations({ ypTargetHours: NaN, communityTargetHours: Infinity, digitalSharePct: -50 });
  assert.ok(Number.isFinite(safe.totalSurveys) && safe.totalSurveys > 0);
  assert.ok(Number.isFinite(safe.hoursSavedPerYear));
  assert.ok(safe.verifiedDataAccuracyPct >= 94 && safe.verifiedDataAccuracyPct <= 100);
});
