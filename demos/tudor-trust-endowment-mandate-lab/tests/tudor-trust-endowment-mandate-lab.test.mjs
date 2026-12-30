import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  MAX_DAG_NODES,
  ENDOWMENT_GBP_M,
  PUBLIC_EQUITY_GBP_M,
  esc,
  WORKING_REQUIREMENTS,
  MANDATE_STRUCTURES,
  SCOPE_STREAMS,
  RACIAL_JUSTICE_TIERS,
  ITT_DELIVERABLES,
  SCOPE_BOUNDARIES,
  COMMISSION_MILESTONES,
  modelMandateEconomics,
  wilsonCI,
  sanitizeCsvCell,
  buildSafeCsv,
  scrubMandatePii,
  validateVaultPath,
  validateCommissionDag,
  auditContrastPalette,
} from "../engine.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = path.resolve(__dirname, "..");

test("01. Verbatim Appendix 1 endowment (£210m / ~70% equities) and all 6 working requirements are represented", () => {
  assert.equal(ENDOWMENT_GBP_M, 210);
  assert.equal(PUBLIC_EQUITY_GBP_M, 147);
  assert.equal(WORKING_REQUIREMENTS.length, 6);
  for (const k of ["baseline", "single_seg", "core_em", "sys_steward"]) {
    assert.ok(MANDATE_STRUCTURES[k], `Missing structure ${k}`);
  }
});

test("02. All 5 scope streams, 3 racial-justice tiers, 9 deliverables, and 8 scope boundaries are represented", () => {
  assert.equal(SCOPE_STREAMS.length, 5);
  assert.equal(RACIAL_JUSTICE_TIERS.length, 3);
  assert.equal(ITT_DELIVERABLES.length, 9);
  assert.equal(SCOPE_BOUNDARIES.length, 8);
});

test("03. Mandate modeller enforces arms/fossil exclusions and tests Scope 4 Emerging Markets fee/governance hurdle", () => {
  const noExcl = modelMandateEconomics({ wrapper: "single_pooled", drawdownPct: 4.0, feeBps: 45, alphaBps: 50, strictExclusions: false, separateEm: false });
  assert.match(noExcl.verdict, /FAILS FIRM RESTRICTIONS/i);
  const emWeak = modelMandateEconomics({ wrapper: "core_em", drawdownPct: 4.0, feeBps: 60, alphaBps: 20, strictExclusions: true, separateEm: true });
  assert.match(emWeak.verdict, /SCOPE 4 CAUTION/i);
  const strong = modelMandateEconomics({ wrapper: "single_seg", drawdownPct: 4.0, feeBps: 40, alphaBps: 65, strictExclusions: true, separateEm: false });
  assert.ok(strong.netValueBps > 0 && strong.annualFeeK > 0 && strong.feeDrag20YrM > 0);
});

test("04. Wilson 95% CI computes bounded intervals and suppresses small-sample manager cells (n < 5)", () => {
  const ok = wilsonCI(23, 28, 5);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.lowPct > 60 && ok.highPct <= 100);
  const masked = wilsonCI(3, 4, 5);
  assert.equal(masked.suppressed, true);
  assert.match(masked.label, /MASKED/);
});

test("05. OWASP CWE-1236 CRLF-safe CSV neutralises leading and post-newline formula payloads", () => {
  assert.equal(sanitizeCsvCell("=SUM(B2:B6)"), `"'=SUM(B2:B6)"`);
  assert.equal(sanitizeCsvCell("Note\r\n+CMD|calc!A0"), `"Note +CMD|calc!A0"`);
  assert.equal(sanitizeCsvCell("\t@IMPORTXML()"), `"'\t@IMPORTXML()"`);
  const csv = buildSafeCsv([{ manager: "Small", votes: 4, escalations: 3, note: "-1+1" }]);
  assert.match(csv, /SUPPRESSED/);
  assert.match(csv, /'-1\+1/);
});

test("06. Mandate PII scrubber redacts mandate IDs, LEIs, emails, UK postcodes, and UK phones", () => {
  const sample = "Mandate TT-EQ-9041 LEI-5493001KJTIIGC8Y1R12 ops@mgr.co.uk W11 2BQ +44 20 7946 0821 and 07700 900412.";
  const res = scrubMandatePii(sample);
  assert.equal(res.counts.accountId, 1);
  assert.equal(res.counts.lei, 1);
  assert.equal(res.counts.email, 1);
  assert.equal(res.counts.postcode, 1);
  assert.equal(res.counts.phone, 2);
  assert.doesNotMatch(res.redacted, /TT-EQ-9041|549300|ops@mgr|W11 2BQ|7946 0821|900412/);
});

test("07. Diligence Vault path-traversal guard confines files and blocks traversal/encoded/drive attacks", () => {
  assert.equal(validateVaultPath("TudorTrust-EquityReview/DD/scorecard.pdf").ok, true);
  assert.equal(validateVaultPath("TudorTrust-EquityReview/../secret.txt").ok, false);
  assert.equal(validateVaultPath("TudorTrust-EquityReview/%2e%2e/secret.txt").ok, false);
  assert.equal(validateVaultPath("TudorTrust-EquityReview\\evil.pdf").ok, false);
  assert.equal(validateVaultPath("C:/Windows/win.ini").ok, false);
  assert.equal(validateVaultPath("TudorTrust-EquityReview/file\0.pdf").ok, false);
});

test("08. 16-week commission milestone DAG is acyclic and sums to exact 40.0 Principal Days", () => {
  const res = validateCommissionDag(COMMISSION_MILESTONES);
  assert.equal(res.ok, true);
  assert.equal(res.nodeCount, 8);
  assert.equal(res.totalDays, 40.0);
});

test("09. Commission DAG enforces <= 2,000 node bound (2,000 OK / 2,001 blocked), blocks cycles & prototype pollution", () => {
  const okChain = Array.from({ length: MAX_DAG_NODES }, (_, i) => ({
    id: `N${i}`,
    days: 0.1,
    deps: i === 0 ? [] : [`N${i - 1}`],
  }));
  assert.equal(validateCommissionDag(okChain).ok, true);
  okChain.push({ id: "N2000", days: 0.1, deps: ["N1999"] });
  assert.equal(validateCommissionDag(okChain).ok, false);
  assert.equal(validateCommissionDag([{ id: "A", deps: ["B"] }, { id: "B", deps: ["A"] }]).ok, false);
  assert.equal(validateCommissionDag([{ id: "__proto__", deps: [] }]).ok, false);
});

test("10. HTML esc() helper escapes all XSS metacharacters cleanly", () => {
  assert.equal(esc(`<img src="x" onerror='alert(1)'>&`), "&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt;&amp;");
});

test("11. WCAG 2.1 AAA contrast audit passes 10/10 pairs >= 7.0:1 using exact 0.04045 sRGB", () => {
  const audit = auditContrastPalette();
  assert.equal(audit.total, 10);
  assert.equal(audit.passed, 10);
  assert.equal(audit.allPass, true);
  for (const r of audit.results) {
    assert.ok(r.ratio >= 7.0, `${r.name} failed AAA: ${r.ratio}:1`);
  }
});

test("12. Zero external CDN links across all demo assets", () => {
  for (const rel of ["index.html", "styles.css", "engine.mjs", "app.mjs"]) {
    const content = fs.readFileSync(path.join(DEMO_DIR, rel), "utf8");
    assert.doesNotMatch(content, /https?:\/\/(cdn|fonts|unpkg|jsdelivr|cdnjs|googleapis)/i, `External CDN in ${rel}`);
  }
});

test("13. Zero UTF-8 BOMs and zero local path leaks across demo files", () => {
  for (const rel of ["index.html", "styles.css", "engine.mjs", "app.mjs", "tests/tudor-trust-endowment-mandate-lab.test.mjs"]) {
    const buf = fs.readFileSync(path.join(DEMO_DIR, rel));
    assert.notEqual(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, true, `BOM in ${rel}`);
    const txt = buf.toString("utf8");
    assert.doesNotMatch(txt, /[A-Za-z]:\\Users\\|\/Users\/|\/home\//, `Local path leak in ${rel}`);
  }
});

test("14. Inline SVG favicon present and app.mjs enforces esc() on dynamic HTML", () => {
  const html = fs.readFileSync(path.join(DEMO_DIR, "index.html"), "utf8");
  const app = fs.readFileSync(path.join(DEMO_DIR, "app.mjs"), "utf8");
  assert.match(html, /rel="icon"\s+href="data:image\/svg\+xml/);
  const escCalls = (app.match(/\besc\(/g) || []).length;
  assert.ok(escCalls >= 25, `Expected >=25 esc() calls in app.mjs, got ${escCalls}`);
});
