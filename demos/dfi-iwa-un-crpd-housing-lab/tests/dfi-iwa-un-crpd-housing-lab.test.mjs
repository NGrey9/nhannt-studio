import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  MAX_DAG_NODES,
  esc,
  HOUSING_PATHWAYS,
  SPECTRUM_PROFILES,
  ITT_OBJECTIVES,
  GOVERNANCE_BODIES,
  ITT_OUTPUTS,
  RESEARCH_MILESTONES,
  modelHousingScenario,
  wilsonCI,
  sanitizeCsvCell,
  buildSafeCsv,
  scrubIrishPii,
  validateVaultPath,
  validateResearchDag,
  auditContrastPalette,
} from "../engine.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = path.resolve(__dirname, "..");

test("01. All 6 verbatim Irish housing pathways and 5 disability spectra are represented", () => {
  assert.equal(HOUSING_PATHWAYS.length, 6);
  const labels = HOUSING_PATHWAYS.map((p) => p.label);
  for (const req of ["Social Housing", "Private Rental", "Affordable Housing", "Cost Rental", "Home Ownership", "Home Adaptation Systems"]) {
    assert.ok(labels.includes(req), `Missing pathway ${req}`);
  }
  for (const spec of ["all", "physical", "neurological", "acquired", "psychosocial", "intellectual"]) {
    assert.ok(SPECTRUM_PROFILES[spec], `Missing spectrum ${spec}`);
  }
});

test("02. All 4 verbatim ITT objectives, 4 governance bodies, and 6 outputs are represented", () => {
  assert.equal(ITT_OBJECTIVES.length, 4);
  assert.equal(GOVERNANCE_BODIES.length, 4);
  assert.equal(ITT_OUTPUTS.length, 6);
});

test("03. Housing scenario modeller penalises Part M / missing PA and rewards UDH+ with statutory PA", () => {
  const deficit = modelHousingScenario({ pathway: "private", standard: "partm", income: 1600, cost: 1100, hasPa: false, hasAt: false });
  const aligned = modelHousingScenario({ pathway: "social", standard: "udh_plus", income: 2200, cost: 600, hasPa: true, hasAt: true });
  assert.ok(deficit.crpdScore < 50);
  assert.ok(aligned.crpdScore >= 75);
  assert.match(deficit.guidance, /Personal Assistance/i);
});

test("04. Wilson 95% CI computes bounded intervals and suppresses EU GDPR Art. 9 small cells (n < 5)", () => {
  const ok = wilsonCI(16, 18, 5);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.lowPct > 50 && ok.highPct <= 100);
  const masked = wilsonCI(4, 4, 5);
  assert.equal(masked.suppressed, true);
  assert.match(masked.label, /MASKED/);
});

test("05. OWASP CWE-1236 CRLF-safe CSV neutralises leading and post-newline formula payloads", () => {
  assert.equal(sanitizeCsvCell("=HYPERLINK(\"x\",\"y\")"), `"'=HYPERLINK(""x"",""y"")"`);
  assert.equal(sanitizeCsvCell("Note\r\n+CMD|calc!A0"), `"Note +CMD|calc!A0"`);
  assert.equal(sanitizeCsvCell("\t@SUM(1,2)"), `"'\t@SUM(1,2)"`);
  const csv = buildSafeCsv([{ cohort: "Small", n: 4, barrierCount: 4, note: "-1+1" }]);
  assert.match(csv, /SUPPRESSED/);
  assert.match(csv, /'-1\+1/);
});

test("06. EU GDPR Art. 9 Irish PII scrubber redacts PPSN, emails, Eircodes, Irish phones, and case IDs", () => {
  const sample = "PPSN 1234567AB niamh@dublin.ie Eircode D02 X285 case LA-DUB-88412 phone +353 87 555 0194 / 01 654 3210.";
  const res = scrubIrishPii(sample);
  assert.equal(res.counts.ppsn, 1);
  assert.equal(res.counts.email, 1);
  assert.equal(res.counts.eircode, 1);
  assert.equal(res.counts.caseId, 1);
  assert.equal(res.counts.phone, 2);
  assert.doesNotMatch(res.redacted, /1234567AB|niamh@|D02 X285|LA-DUB-88412|555 0194|654 3210/);
});

test("07. Research Vault path-traversal guard confines files and blocks traversal/encoded/drive attacks", () => {
  assert.equal(validateVaultPath("DFI-IWA-HousingResearch/Drafts/report.docx").ok, true);
  assert.equal(validateVaultPath("DFI-IWA-HousingResearch/../secret.txt").ok, false);
  assert.equal(validateVaultPath("DFI-IWA-HousingResearch/%2e%2e/secret.txt").ok, false);
  assert.equal(validateVaultPath("DFI-IWA-HousingResearch\\evil.docx").ok, false);
  assert.equal(validateVaultPath("C:/Windows/win.ini").ok, false);
  assert.equal(validateVaultPath("DFI-IWA-HousingResearch/file\0.docx").ok, false);
});

test("08. 9-month research milestone DAG is acyclic and sums to exact 30.0 Principal Days", () => {
  const res = validateResearchDag(RESEARCH_MILESTONES);
  assert.equal(res.ok, true);
  assert.equal(res.nodeCount, 8);
  assert.equal(res.totalDays, 30.0);
});

test("09. Research DAG enforces <= 2,000 node bound (2,000 OK / 2,001 blocked), blocks cycles & prototype pollution", () => {
  const okChain = Array.from({ length: MAX_DAG_NODES }, (_, i) => ({
    id: `N${i}`,
    days: 0.1,
    deps: i === 0 ? [] : [`N${i - 1}`],
  }));
  assert.equal(validateResearchDag(okChain).ok, true);
  okChain.push({ id: "N2000", days: 0.1, deps: ["N1999"] });
  assert.equal(validateResearchDag(okChain).ok, false);
  assert.equal(validateResearchDag([{ id: "A", deps: ["B"] }, { id: "B", deps: ["A"] }]).ok, false);
  assert.equal(validateResearchDag([{ id: "__proto__", deps: [] }]).ok, false);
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
  for (const rel of ["index.html", "styles.css", "engine.mjs", "app.mjs", "tests/dfi-iwa-un-crpd-housing-lab.test.mjs"]) {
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
