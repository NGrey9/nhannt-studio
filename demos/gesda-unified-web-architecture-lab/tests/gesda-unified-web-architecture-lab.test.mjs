import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  MAX_DAG_NODES,
  FIXED_BUILD_CHF,
  esc,
  GESDA_INITIATIVES,
  GLOBAL_MAP_HUBS,
  TARGET_AUDIENCES,
  CMS_PLATFORMS,
  DESIGN_CONCEPTS,
  KEY_DELIVERABLES,
  EVALUATION_CRITERIA,
  OUT_OF_SCOPE_ITEMS,
  MIGRATION_AUDIT_SAMPLE,
  LAUNCH_MILESTONES,
  evaluateCmsArchitecture,
  wilsonCI,
  sanitizeCsvCell,
  buildSafeCsv,
  scrubSwissFadpPii,
  validateVaultPath,
  validateLaunchDag,
  contrastRatio,
  auditContrastPalette,
} from "../engine.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEMO_DIR = path.resolve(__dirname, "..");

test("01. Verbatim GESDA ecosystem properties, interactive map hubs & all 4 target user groups are represented", () => {
  assert.equal(GESDA_INITIATIVES.length, 6);
  assert.equal(GLOBAL_MAP_HUBS.length, 5);
  assert.equal(TARGET_AUDIENCES.length, 4);
  assert.ok(GESDA_INITIATIVES.some((i) => i.url.includes("gesda.global/experiences")));
  assert.ok(GESDA_INITIATIVES.some((i) => i.url.includes("gesda.global/portal/")));
  assert.ok(GESDA_INITIATIVES.some((i) => i.url.includes("gesda.global/compass/")));
  assert.ok(GLOBAL_MAP_HUBS.some((h) => h.id === "geneva"));
});

test("02. All 5 named RFP CMS platforms, 3 design proposals, 13 deliverables, 6 criteria & 4 out-of-scope rules exist", () => {
  assert.equal(Object.keys(CMS_PLATFORMS).length, 6);
  assert.equal(DESIGN_CONCEPTS.length, 3);
  assert.equal(KEY_DELIVERABLES.length, 13);
  assert.equal(EVALUATION_CRITERIA.length, 6);
  assert.equal(OUT_OF_SCOPE_ITEMS.length, 4);
  assert.equal(FIXED_BUILD_CHF, 39200);
});

test("03. CMS evaluator calculates exact 3-year CHF TCO and flags legacy Elementor vs Block-Native WordPress FSE", () => {
  const rec = evaluateCmsArchitecture({
    platformKey: "wp_fse",
    hostingMode: "swiss_managed",
    editors: 6,
    customApps: 3,
    includeSla: true,
    zeroElementor: true,
  });
  assert.equal(rec.annualLicenseChf, 0);
  assert.equal(rec.recurringYr2Plus, 5400);
  assert.equal(rec.total3YrChf, 39200 + 1800 + 2 * 5400);
  assert.ok(rec.fitScore >= 90);

  const legacy = evaluateCmsArchitecture({
    platformKey: "legacy_el",
    hostingMode: "gesda_own",
    editors: 6,
    customApps: 5,
    includeSla: false,
    zeroElementor: false,
  });
  assert.ok(legacy.verdict.includes("UNSUITABLE"));
  assert.ok(legacy.fitScore < 60);
});

test("04. Wilson 95% CI computes bounded intervals and suppresses small migration cohorts (n < 5)", () => {
  const ok = wilsonCI(25, 28, 5);
  assert.equal(ok.suppressed, false);
  assert.ok(ok.ratePct > 85 && ok.lowPct < ok.ratePct && ok.highPct > ok.ratePct);

  const masked = wilsonCI(3, 4, 5);
  assert.equal(masked.suppressed, true);
  assert.match(masked.label, /MASKED/);
});

test("05. OWASP CWE-1236 CRLF-safe CSV neutralises leading and post-newline formula payloads", () => {
  assert.equal(sanitizeCsvCell('=HYPERLINK("http://bad","x")'), `"'=HYPERLINK(""http://bad"",""x"")"` );
  assert.equal(sanitizeCsvCell("line1\r\n+CMD|calc"), `"line1 +CMD|calc"`);
  assert.equal(sanitizeCsvCell("\t@SUM(A1)"), `"'	@SUM(A1)"`);
  const csv = buildSafeCsv(MIGRATION_AUDIT_SAMPLE);
  assert.ok(csv.includes("SUPPRESSED"));
  assert.ok(csv.includes(`"'=HYPERLINK(`));
});

test("06. Swiss FADP PII scrubber redacts AHV numbers, GESDA IDs, emails, CH postcodes & CH phones", () => {
  const sample = "GESDA-SCI-2048 AHV 756.1234.5678.90 test@uni.ch CH-1202 +41 22 555 01 94 022 555 01 12";
  const res = scrubSwissFadpPii(sample);
  assert.equal(res.counts.ahv, 1);
  assert.equal(res.counts.sciId, 1);
  assert.equal(res.counts.email, 1);
  assert.equal(res.counts.postcode, 1);
  assert.equal(res.counts.phone, 2);
  assert.ok(!res.redacted.includes("756.1234.5678.90"));
  assert.ok(!res.redacted.includes("test@uni.ch"));
});

test("07. Migration Vault path-traversal guard confines files and blocks traversal/encoded/drive attacks", () => {
  assert.equal(validateVaultPath("GESDA-WebRebuild-2027/DesignSystem/tokens.json").ok, true);
  assert.equal(validateVaultPath("GESDA-WebRebuild-2027/../wp-config.php").ok, false);
  assert.equal(validateVaultPath("GESDA-WebRebuild-2027/%2e%2e/secret").ok, false);
  assert.equal(validateVaultPath("GESDA-WebRebuild-2027/a.txt\0.png").ok, false);
  assert.equal(validateVaultPath("C:\\Users\\admin\\keys").ok, false);
  assert.equal(validateVaultPath("OtherDir/file.json").ok, false);
});

test("08. Fixed 2027 launch milestone DAG is acyclic and sums to exact 56.0 Principal Days", () => {
  const res = validateLaunchDag(LAUNCH_MILESTONES);
  assert.equal(res.ok, true);
  assert.equal(res.nodeCount, 8);
  assert.equal(res.totalDays, 56.0);
  assert.equal(res.order[0], "T1");
  assert.equal(res.order[res.order.length - 1], "T8");
});

test("09. Launch DAG enforces <= 2,000 node bound (2,000 OK / 2,001 blocked), blocks cycles & prototype pollution", () => {
  const ok2000 = Array.from({ length: MAX_DAG_NODES }, (_, i) => ({
    id: `N${i}`,
    days: 0.1,
    deps: i === 0 ? [] : [`N${i - 1}`],
  }));
  assert.equal(validateLaunchDag(ok2000).ok, true);

  const over = [...ok2000, { id: "N2000", days: 0.1, deps: ["N1999"] }];
  assert.equal(validateLaunchDag(over).ok, false);

  assert.equal(validateLaunchDag([{ id: "A", days: 1, deps: ["B"] }, { id: "B", days: 1, deps: ["A"] }]).ok, false);
  assert.equal(validateLaunchDag([{ id: "__proto__", days: 1, deps: [] }]).ok, false);
  assert.equal(validateLaunchDag([{ id: "A", days: 1, deps: ["constructor"] }]).ok, false);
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
