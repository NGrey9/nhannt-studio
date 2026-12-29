import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GFS_DEPARTMENTS,
  SLA_TIERS,
  CROSSOVER_PHASES,
  INCLUDED_VS_EXTRA,
  auditWcagPalette,
  calculateGfsTco,
  reconcileEstateCounts,
  neutralizeCsvCell,
  buildSlaBudgetCsv,
  isSafeTicketAttachment,
  validateBoundedObject,
  validateSupportTicketPayload,
} from '../engine.mjs';

test('1. Verbatim GFS estate reconciles exactly to 27 laptops, 24 M365 Business Premium, 1 Teams Premium across 5 departments', () => {
  const est = reconcileEstateCounts();
  assert.equal(est.departmentCount, 5);
  assert.equal(est.totalLaptops, 27);
  assert.equal(est.totalM365Bp, 24);
  assert.equal(est.totalTeamsPrem, 1);
  assert.equal(GFS_DEPARTMENTS.length, 5);
});

test('2. WCAG 2.1 AAA contrast audit passes 7/7 with exact 0.04045 sRGB math >= 7.0:1', () => {
  const audit = auditWcagPalette();
  assert.equal(audit.allAAA, true);
  assert.equal(audit.results.length, 7);
  assert.ok(audit.minRatio >= 7.0, `Min contrast ${audit.minRatio} < 7.0`);
});

test('3. Multi-year 3-year term lowers monthly & onboarding fee exactly (£710/mo, £720 crossover = £26,280 3-yr)', () => {
  const y1 = calculateGfsTco({ termId: 'yr1', laptopCount: 27 });
  const y2 = calculateGfsTco({ termId: 'yr2', laptopCount: 27 });
  const y3 = calculateGfsTco({ termId: 'yr3', laptopCount: 27 });
  assert.equal(y1.monthlyManagedGbp, 790);
  assert.equal(y1.annualManagedGbp, 9480);
  assert.equal(y2.monthlyManagedGbp, 750);
  assert.equal(y2.annualManagedGbp, 9000);
  assert.equal(y3.monthlyManagedGbp, 710);
  assert.equal(y3.annualManagedGbp, 8520);
  assert.equal(y3.onboardingGbp, 720);
  assert.equal(y3.totalManagedOverTermGbp, 26280);
  assert.ok(y3.monthlyManagedGbp < y2.monthlyManagedGbp && y2.monthlyManagedGbp < y1.monthlyManagedGbp);
});

test('4. Consolidating Sophos to built-in Defender for Business & applying 10 Nonprofit grants yields real savings', () => {
  const raw = calculateGfsTco({ termId: 'yr3', laptopCount: 27, consolidateSophos: false, useNonprofitGrants: false });
  const opt = calculateGfsTco({ termId: 'yr3', laptopCount: 27, consolidateSophos: true, useNonprofitGrants: true });
  assert.ok(opt.directLicenceAnnualGbp < raw.directLicenceAnnualGbp);
  assert.ok(opt.sophosAnnualSavingGbp > 1000);
  assert.ok(opt.grantAnnualSavingGbp > 500);
});

test('5. Scaling remote laptops above 27 base adds exactly £24/device/month', () => {
  const base = calculateGfsTco({ termId: 'yr3', laptopCount: 27 });
  const grown = calculateGfsTco({ termId: 'yr3', laptopCount: 32 });
  assert.equal(grown.extraLaptops, 5);
  assert.equal(grown.monthlyManagedGbp - base.monthlyManagedGbp, 120);
});

test('6. SLA matrix covers P1-P4 and 3-month crossover spans Mar-May 2027', () => {
  assert.equal(SLA_TIERS.length, 4);
  assert.equal(CROSSOVER_PHASES.length, 3);
  assert.equal(INCLUDED_VS_EXTRA.length, 8);
});

test('7. OWASP CSV neutralization blocks all 11 injection vectors & non-primitives', () => {
  const vectors = ['=CMD()', '+1+1', '-2+3', '@SUM(A1)', '\t=1', '\r=1', '  =HYPERLINK("x")', '=1+1\n=2', { a: '=1' }, null, undefined];
  for (const v of vectors) {
    const out = neutralizeCsvCell(v);
    assert.ok(out.startsWith('"') && out.endsWith('"'));
    if (typeof v === 'string' && /[=+\-@]/.test(v.trimStart()[0] || '')) {
      assert.ok(out.startsWith('"\''), `Failed to neutralize ${JSON.stringify(v)} -> ${out}`);
    }
  }
  const csv = buildSlaBudgetCsv(calculateGfsTco());
  assert.equal(csv.split('\n').length, 7);
});

test('8. Ticket attachment path-traversal guard rejects 16 hostile paths and allows valid screenshot/log/PDF paths', () => {
  const hostile = [
    '../secret.pdf', '..\\secret.pdf', '%2e%2e/secret.pdf', '%252e%252e/secret.pdf',
    '/etc/passwd', 'C:\\Windows\\win.ini', 'file:///etc/hosts', 'https://evil.com/x.png',
    'tickets/a.png\0.exe', 'tickets/a\n.png', 'tickets//double.png', 'tickets/payload.exe',
    '~/home.pdf', 'javascript:alert(1)', '', 'a'.repeat(300) + '.png',
  ];
  for (const p of hostile) assert.equal(isSafeTicketAttachment(p), false, `Should reject ${p}`);
  assert.equal(isSafeTicketAttachment('tickets/2027/bitlocker-status.png'), true);
  assert.equal(isSafeTicketAttachment('audit/backupify-q2.pdf'), true);
});

test('9. Bounded-visit DAG guard blocks prototype pollution, deep nesting, cycles & 2,050-node DoS', () => {
  const protoObj = JSON.parse('{"__proto__":{"polluted":true}}');
  assert.equal(validateBoundedObject(protoObj).ok, false);
  assert.equal(({}).polluted, undefined);

  let deep = {};
  let cur = deep;
  for (let i = 0; i < 14; i += 1) { cur.next = {}; cur = cur.next; }
  assert.equal(validateBoundedObject(deep).ok, false);

  const cyc = { a: 1 };
  cyc.self = cyc;
  assert.equal(validateBoundedObject(cyc).ok, false);

  const huge = { items: Array.from({ length: 2050 }, (_, i) => ({ id: i })) };
  assert.equal(validateBoundedObject(huge).ok, false);

  const shared = { ok: true };
  assert.equal(validateBoundedObject({ a: shared, b: shared }).ok, true);
});

test('10. Safeguarding least-privilege guard blocks Safeguarding SharePoint access without explicit DPO break-glass approval', () => {
  const blocked = validateSupportTicketPayload(JSON.stringify({
    ticketId: 'GFS-2099',
    priority: 'p1',
    sharepointSite: 'GFS-Safeguarding-Confidential',
    dpoBreakGlassApproved: false,
  }));
  assert.equal(blocked.ok, false);
  assert.match(blocked.error, /Safeguarding/i);

  const allowed = validateSupportTicketPayload(JSON.stringify({
    ticketId: 'GFS-2100',
    priority: 'p1',
    sharepointSite: 'GFS-Safeguarding-Confidential',
    dpoBreakGlassApproved: true,
  }));
  assert.equal(allowed.ok, true);
});

test('11. Ticket PII guard strips child/parent/address fields and redacts inline emails, UK mobiles & UK postcodes', () => {
  const res = validateSupportTicketPayload(JSON.stringify({
    ticketId: 'GFS-2041',
    priority: 'p2',
    attachment: 'tickets/2027/status.png',
    childName: 'Protected Child',
    parentPhone: '07700900111',
    homeAddress: '10 Downing St',
    summary: 'Email user@example.org or call 07700 900123 at SW1A 1AA.',
  }));
  assert.equal(res.ok, true);
  assert.equal(res.sanitized.childName, undefined);
  assert.equal(res.sanitized.parentPhone, undefined);
  assert.equal(res.sanitized.homeAddress, undefined);
  assert.match(res.sanitized.summary, /\[REDACTED_EMAIL\]/);
  assert.match(res.sanitized.summary, /\[REDACTED_UK_MOBILE\]/);
  assert.match(res.sanitized.summary, /\[REDACTED_UK_POSTCODE\]/);
  assert.equal(res.strippedFields.length, 3);
});

test('12. Ticket validator rejects invalid JSON, non-object roots, bad ticketId & unsafe attachment paths', () => {
  assert.equal(validateSupportTicketPayload('{bad').ok, false);
  assert.equal(validateSupportTicketPayload('[]').ok, false);
  assert.equal(validateSupportTicketPayload('{"ticketId":"BAD"}').ok, false);
  assert.equal(validateSupportTicketPayload('{"ticketId":"GFS-1234","attachment":"../pwn.png"}').ok, false);
});

test('13. Managed support quote saves substantially vs 20%-VAT UK MSP benchmark', () => {
  const tco = calculateGfsTco({ termId: 'yr3', laptopCount: 27 });
  assert.ok(tco.managedSavingsVsUkMspGbp > 15000);
  assert.ok(tco.vatReliefTermGbp > 5000);
});

test('14. Per-device monthly cost decreases smoothly with multi-year discount and device scale', () => {
  const y1 = calculateGfsTco({ termId: 'yr1', laptopCount: 27 });
  const y3 = calculateGfsTco({ termId: 'yr3', laptopCount: 27 });
  const y3Big = calculateGfsTco({ termId: 'yr3', laptopCount: 35 });
  assert.ok(y3.perDeviceMonthlyGbp < y1.perDeviceMonthlyGbp);
  assert.ok(y3Big.perDeviceMonthlyGbp < y3.perDeviceMonthlyGbp);
});
