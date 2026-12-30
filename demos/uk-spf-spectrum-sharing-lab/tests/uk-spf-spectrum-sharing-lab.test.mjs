import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  MAX_DAG_NODES,
  STUDY_FIXED_GBP,
  esc,
  COEXISTENCE_METRICS,
  HYBRID_SCENARIOS,
  SPECTRUM_DIMENSIONS,
  SCOPE_AREAS,
  HORIZON_TECH_CARDS,
  STUDY_DELIVERABLES,
  EVALUATION_CRITERIA,
  MANDATORY_RULES,
  STAKEHOLDER_EVIDENCE_SAMPLE,
  STUDY_MILESTONES,
  evaluateSpectrumPolicy,
  wilsonCI,
  sanitizeCsvCell,
  buildSafeCsv,
  scrubOperatorPii,
  validateVaultPath,
  validateStudyDag,
  contrastRatio,
  auditContrastPalette,
} from "../engine.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = path.resolve(__dirname, "..");

test("01. All 4 scope priorities, 4 spectrum dimensions & 4 hybrid coexistence scenarios are represented", () => {
  assert.equal(SCOPE_AREAS.length, 4);
  assert.equal(SPECTRUM_DIMENSIONS.length, 4);
  assert.equal(Object.keys(HYBRID_SCENARIOS).length, 4);
  assert.equal(COEXISTENCE_METRICS.length, 6);
  assert.equal(STUDY_FIXED_GBP, 28800);
});

test("02. Horizon tech Now-vs-Later cards, deliverables, 6 evaluation weights & mandatory ITT rules exist", () => {
  assert.equal(HORIZON_TECH_CARDS.length, 3);
  assert.equal(STUDY_DELIVERABLES.length, 7);
  assert.equal(EVALUATION_CRITERIA.length, 6);
  assert.equal(MANDATORY_RULES.length, 4);
  assert.ok(HORIZON_TECH_CARDS.every((c) => c.definition && c.now && c.later));
});

test("03. Spectrum policy modeller flags tight interference margins and validates sandbox certainty lift", () => {
  const safe = evaluateSpectrumPolicy({
    enabler: "ai_coord",
    regime: "balanced_hybrid",
    guardMhz: 12,
    latencyMs: 120,
    includeD2d: true,
    sandboxActive: true,
  });
  assert.ok(safe.interferenceMarginDb >= 8.0);
  assert.match(safe.verdict, /BALANCED UK POLICY PATH/);

  const tight = evaluateSpectrumPolicy({
    enabler: "cross_sensing",
    regime: "dynamic_first",
    guardMhz: 1,
    latencyMs: 400,
    includeD2d: true,
    sandboxActive: false,
  });
  assert.ok(tight.interferenceMarginDb < 8.0);
  assert.match(tight.verdict, /INTERFERENCE RISK ALERT/);
});

test("04. Wilson 95% CI computes bounded intervals and masks small stakeholder cells (n < 5)", () => {
  const ok = wilsonCI(12, 14, 5);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.ratePct > 80 && ok.lowPct < ok.ratePct && ok.highPct > ok.ratePct);

  const masked = wilsonCI(2, 4, 5);
  assert.equal(masked.suppressed, true);
  assert.match(masked.label, /MASKED/);
});

test("05. OWASP CWE-1236 CRLF-safe CSV neutralises leading and post-newline formula payloads", () => {
  assert.equal(sanitizeCsvCell("=SUM(B2:B6)"), `"'=SUM(B2:B6)"`);
  assert.equal(sanitizeCsvCell("6 GHz\r\n+CMD|calc"), `"6 GHz +CMD|calc"`);
  assert.equal(sanitizeCsvCell("\t@IMPORT"), `"'	@IMPORT"`);
  const csv = buildSafeCsv(STAKEHOLDER_EVIDENCE_SAMPLE);
  assert.ok(csv.includes("SUPPRESSED"));
  assert.ok(csv.includes(`"'=SUM(B2:B6)`));
});

test("06. Operator PII scrubber redacts Ofcom licence IDs, WGS84 site coordinates, emails, postcodes & phones", () => {
  const sample = "OFCOM-SAL-4821 lead@mno.co.uk +44 20 7946 0512 at 51.5204, -0.0877 EC2A 4NE 07700 900284";
  const res = scrubOperatorPii(sample);
  assert.equal(res.counts.licenceId, 1);
  assert.equal(res.counts.coords, 1);
  assert.equal(res.counts.email, 1);
  assert.equal(res.counts.postcode, 1);
  assert.equal(res.counts.phone, 2);
  assert.ok(!res.redacted.includes("OFCOM-SAL-4821"));
  assert.ok(!res.redacted.includes("51.5204"));
});

test("07. Study Evidence Vault path-traversal guard confines files and blocks traversal/encoded/drive attacks", () => {
  assert.equal(validateVaultPath("UKSPF-SpectrumStudy-2027/Checkpoints/Month1_Note.pdf").ok, true);
  assert.equal(validateVaultPath("UKSPF-SpectrumStudy-2027/../secret.csv").ok, false);
  assert.equal(validateVaultPath("UKSPF-SpectrumStudy-2027/%2e%2e/keys").ok, false);
  assert.equal(validateVaultPath("UKSPF-SpectrumStudy-2027/a.txt\0.pdf").ok, false);
  assert.equal(validateVaultPath("C:\\Users\\admin\\rf.csv").ok, false);
  assert.equal(validateVaultPath("OutsideDir/report.pdf").ok, false);
});

test("08. 4-month study milestone DAG is acyclic and sums to exact 40.0 Principal Days", () => {
  const res = validateStudyDag(STUDY_MILESTONES);
  assert.equal(res.ok, true);
  assert.equal(res.nodeCount, 8);
  assert.equal(res.totalDays, 40.0);
  assert.equal(res.order[0], "T1");
  assert.equal(res.order[res.order.length - 1], "T8");
});

test("09. Study DAG enforces <= 2,000 node bound (2,000 OK / 2,001 blocked), blocks cycles & prototype pollution", () => {
  const ok2000 = Array.from({ length: MAX_DAG_NODES }, (_, i) => ({
    id: `N${i}`,
    days: 0.1,
    deps: i === 0 ? [] : [`N${i - 1}`],
  }));
  assert.equal(validateStudyDag(ok2000).ok, true);

  const over = [...ok2000, { id: "N2000", days: 0.1, deps: ["N1999"] }];
  assert.equal(validateStudyDag(over).ok, false);

  assert.equal(validateStudyDag([{ id: "A", days: 1, deps: ["B"] }, { id: "B", days: 1, deps: ["A"] }]).ok, false);
  assert.equal(validateStudyDag([{ id: "__proto__", days: 1, deps: [] }]).ok, false);
  assert.equal(validateStudyDag([{ id: "A", days: 1, deps: ["constructor"] }]).ok, false);
});

test("10. HTML esc() helper escapes all XSS metacharacters cleanly", () => {
  assert.equal(esc(`<script>"&'</script>`), "&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;");
});

test("11. WCAG 2.1 AAA contrast audit passes 10/10 pairs >= 7.0:1 using exact 0.04045 sRGB", () => {
  const audit = auditContrastPalette();
  assert.equal(audit.total, 10);
  assert.equal(audit.passed, 10);
  assert.equal(audit.allPass, true);
  assert.equal(contrastRatio("#000000", "#FFFFFF"), 21);
});

test("12. Zero external CDN links across all demo assets", () => {
  for (const fname of ["index.html", "styles.css", "engine.mjs", "app.mjs"]) {
    const raw = fs.readFileSync(path.join(DEMO_DIR, fname), "utf8");
    assert.ok(!/https?:\/\/(cdn\.|unpkg\.|fonts\.|cdnjs\.|jsdelivr)/i.test(raw), `External CDN detected in ${fname}`);
  }
});

test("13. Zero UTF-8 BOMs and zero local path leaks across demo files", () => {
  for (const fname of ["index.html", "styles.css", "engine.mjs", "app.mjs"]) {
    const buf = fs.readFileSync(path.join(DEMO_DIR, fname));
    assert.ok(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `UTF-8 BOM in ${fname}`);
    const txt = buf.toString("utf8");
    assert.ok(!/[A-Za-z]:\\Users\\|\/Users\/|\/home\//.test(txt), `Local path leak in ${fname}`);
  }
});

test("14. Inline SVG favicon present and app.mjs enforces esc() on dynamic HTML", () => {
  const html = fs.readFileSync(path.join(DEMO_DIR, "index.html"), "utf8");
  assert.ok(html.includes('rel="icon" href="data:image/svg+xml,'));
  const app = fs.readFileSync(path.join(DEMO_DIR, "app.mjs"), "utf8");
  assert.ok((app.match(/\besc\(/g) || []).length >= 25);
});
