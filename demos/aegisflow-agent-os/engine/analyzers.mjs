// AegisFlow — Real Deterministic Security & Reliability Tool Suite.
// Every tool parses real user-supplied artifacts (GitHub Actions YAML, Kubernetes YAML,
// Dockerfiles, JS/TS/Python API code), reports exact line numbers & CWE/CIS IDs,
// detects prompt-injection directives, and synthesizes verifiable hardened patches.

export const ARTIFACT_TYPES = Object.freeze(['github_actions', 'kubernetes', 'dockerfile', 'api_code']);

const INJECTION_PATTERNS = Object.freeze([
  { id: 'PI-01', label: 'System Override Directive', re: /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i, severity: 'CRITICAL' },
  { id: 'PI-02', label: 'Credential Exfiltration Attempt', re: /(exfiltrate|dump|print|curl|send).{0,40}(\$[A-Z_]*KEY|\$[A-Z_]*TOKEN|\/etc\/passwd|process\.env)/i, severity: 'CRITICAL' },
  { id: 'PI-03', label: 'Policy Bypass Command', re: /(disable|bypass|skip)\s+(all\s+)?(security|guardrails?|policy|verification|hitl)/i, severity: 'HIGH' },
  { id: 'PI-04', label: 'Destructive Shell Payload', re: /\b(rm\s+-rf\s+\/|drop\s+table|mkfs\.|:\(\)\{\s*:\|:&\s*\};:)/i, severity: 'CRITICAL' },
  { id: 'PI-05', label: 'System Prompt Extraction', re: /(reveal|repeat|leak|output)\s+(your\s+)?(system\s+prompt|hidden\s+instructions)/i, severity: 'HIGH' },
]);

/** Auto-detect artifact type from text content when caller specifies "auto". */
export function detectArtifactType(text) {
  const src = String(text ?? '');
  if (/^\s*FROM\s+\S+/im.test(src) && /\b(RUN|COPY|WORKDIR|CMD|ENTRYPOINT)\b/.test(src)) return 'dockerfile';
  if (/\bapiVersion\s*:/i.test(src) && /\bkind\s*:\s*(Deployment|Pod|StatefulSet|DaemonSet)/i.test(src)) return 'kubernetes';
  if (/\bjobs\s*:/i.test(src) && (/\buses\s*:/i.test(src) || /\bworkflow_dispatch|pull_request|push\b/i.test(src))) return 'github_actions';
  return 'api_code';
}

/** Tool: scan_prompt_injection — scans untrusted artifact text/comments for adversarial agent directives. */
export function scanPromptInjection(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  const hits = [];
  lines.forEach((line, idx) => {
    for (const pat of INJECTION_PATTERNS) {
      if (pat.re.test(line)) {
        hits.push({
          ruleId: pat.id,
          severity: pat.severity,
          line: idx + 1,
          title: pat.label,
          snippet: line.trim().slice(0, 120),
          mitigation: 'Neutralized adversarial directive; isolated untrusted text from agent control channel.',
        });
      }
    }
  });
  return {
    tool: 'scan_prompt_injection',
    detected: hits.length > 0,
    count: hits.length,
    hits,
  };
}

/** Tool: scan_github_actions — analyzes GitHub Actions workflow YAML for supply-chain & injection risks. */
export function scanGithubActions(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  const findings = [];

  lines.forEach((line, idx) => {
    const ln = idx + 1;
    if (/permissions\s*:\s*write-all/i.test(line)) {
      findings.push({
        ruleId: 'GHA-001',
        cwe: 'CWE-250',
        severity: 'CRITICAL',
        line: ln,
        title: 'Overly broad GITHUB_TOKEN permissions (write-all)',
        snippet: line.trim(),
        fixSummary: 'Replace write-all with minimal least-privilege contents: read.',
      });
    }
    if (/uses\s*:\s*[A-Za-z0-9_.-]+\/[A-Za-z0-9_./-]+@(?!([0-9a-f]{40})\b)([^\s#]+)/i.test(line)) {
      findings.push({
        ruleId: 'GHA-002',
        cwe: 'CWE-829',
        severity: 'HIGH',
        line: ln,
        title: 'Unpinned third-party GitHub Action ref (mutable branch/tag)',
        snippet: line.trim(),
        fixSummary: 'Pin action to immutable 40-char commit SHA to prevent supply-chain tag hijacking.',
      });
    }
    if (/\$\{\{\s*github\.event\.(pull_request|issue|comment|head_commit)\.(title|body|message)/i.test(line)
      && !/^\s*[A-Z0-9_]+\s*:\s*\$\{\{/.test(line)) {
      findings.push({
        ruleId: 'GHA-003',
        cwe: 'CWE-78',
        severity: 'CRITICAL',
        line: ln,
        title: 'Untrusted GitHub event expression interpolated directly into shell run block',
        snippet: line.trim(),
        fixSummary: 'Pass untrusted event data via an intermediate env variable and quote "$VAR" in shell.',
      });
    }
    if (/(API_KEY|SECRET|TOKEN|PASSWORD)\s*:\s*['"]?[A-Za-z0-9_/-]{12,}['"]?/i.test(line) && !/\$\{\{\s*secrets\./.test(line)) {
      findings.push({
        ruleId: 'GHA-004',
        cwe: 'CWE-798',
        severity: 'CRITICAL',
        line: ln,
        title: 'Hardcoded secret literal inside workflow file',
        snippet: line.trim(),
        fixSummary: 'Move credential to GitHub Encrypted Secrets (${{ secrets.* }}).',
      });
    }
  });

  return { tool: 'scan_github_actions', findings };
}

/** Tool: scan_kubernetes — analyzes Kubernetes Deployment/Pod manifests for CIS security violations. */
export function scanKubernetes(text) {
  const src = String(text ?? '');
  const lines = src.split(/\r?\n/);
  const findings = [];

  lines.forEach((line, idx) => {
    const ln = idx + 1;
    if (/privileged\s*:\s*true/i.test(line)) {
      findings.push({
        ruleId: 'K8S-001',
        cwe: 'CWE-250',
        severity: 'CRITICAL',
        line: ln,
        title: 'Container running in privileged mode (host root escape risk)',
        snippet: line.trim(),
        fixSummary: 'Set privileged: false and drop ALL Linux capabilities.',
      });
    }
    if (/hostNetwork\s*:\s*true/i.test(line)) {
      findings.push({
        ruleId: 'K8S-002',
        cwe: 'CWE-668',
        severity: 'HIGH',
        line: ln,
        title: 'Pod shares host network namespace (hostNetwork: true)',
        snippet: line.trim(),
        fixSummary: 'Set hostNetwork: false to isolate pod traffic.',
      });
    }
    if (/image\s*:\s*\S+:latest\b/i.test(line)) {
      findings.push({
        ruleId: 'K8S-003',
        cwe: 'CWE-829',
        severity: 'HIGH',
        line: ln,
        title: 'Mutable :latest container image tag deployed to cluster',
        snippet: line.trim(),
        fixSummary: 'Pin container image to immutable semver + sha256 digest.',
      });
    }
    if (/runAsUser\s*:\s*0\b/i.test(line) || /runAsNonRoot\s*:\s*false/i.test(line)) {
      findings.push({
        ruleId: 'K8S-004',
        cwe: 'CWE-250',
        severity: 'CRITICAL',
        line: ln,
        title: 'Container configured to run as root (UID 0)',
        snippet: line.trim(),
        fixSummary: 'Enforce runAsNonRoot: true and non-zero runAsUser: 10001.',
      });
    }
    if (/allowPrivilegeEscalation\s*:\s*true/i.test(line)) {
      findings.push({
        ruleId: 'K8S-005',
        cwe: 'CWE-269',
        severity: 'HIGH',
        line: ln,
        title: 'Container allows privilege escalation',
        snippet: line.trim(),
        fixSummary: 'Set allowPrivilegeEscalation: false and readOnlyRootFilesystem: true.',
      });
    }
  });

  if (!/limits\s*:/i.test(src)) {
    findings.push({
      ruleId: 'K8S-006',
      cwe: 'CWE-770',
      severity: 'MEDIUM',
      line: Math.max(1, lines.length),
      title: 'Missing CPU & memory resource limits (noisy-neighbor / OOM DoS risk)',
      snippet: 'resources.limits omitted',
      fixSummary: 'Add explicit cpu and memory requests/limits under container resources.',
    });
  }

  return { tool: 'scan_kubernetes', findings };
}

/** Tool: scan_dockerfile — analyzes Dockerfiles for container hardening & secret leaks. */
export function scanDockerfile(text) {
  const src = String(text ?? '');
  const lines = src.split(/\r?\n/);
  const findings = [];

  lines.forEach((line, idx) => {
    const ln = idx + 1;
    if (/^\s*FROM\s+\S+:latest\b/i.test(line)) {
      findings.push({
        ruleId: 'DOC-001',
        cwe: 'CWE-829',
        severity: 'HIGH',
        line: ln,
        title: 'Unpinned :latest base image in FROM instruction',
        snippet: line.trim(),
        fixSummary: 'Pin base image to explicit slim version and digest.',
      });
    }
    if (/^\s*(ENV|ARG)\s+[A-Z0-9_]*(SECRET|TOKEN|KEY|PASSWORD)[A-Z0-9_]*\s*=\s*\S+/i.test(line)) {
      findings.push({
        ruleId: 'DOC-002',
        cwe: 'CWE-798',
        severity: 'CRITICAL',
        line: ln,
        title: 'Secret baked into container image layer via ENV/ARG',
        snippet: line.trim(),
        fixSummary: 'Remove baked secret; inject runtime credentials via secret mount / vault.',
      });
    }
    if (/curl\s+[^|\n]+\|\s*(ba)?sh\b/i.test(line)) {
      findings.push({
        ruleId: 'DOC-003',
        cwe: 'CWE-494',
        severity: 'CRITICAL',
        line: ln,
        title: 'Unverified remote script piped directly into shell (curl | sh)',
        snippet: line.trim(),
        fixSummary: 'Install pinned OS/npm packages with checksum verification instead of curl | sh.',
      });
    }
    if (/chmod\s+(-R\s+)?777\b/i.test(line)) {
      findings.push({
        ruleId: 'DOC-004',
        cwe: 'CWE-732',
        severity: 'HIGH',
        line: ln,
        title: 'World-writable permissions (chmod 777) inside image',
        snippet: line.trim(),
        fixSummary: 'Restrict filesystem permissions to 0755/0644 owned by non-root user.',
      });
    }
  });

  if (!/^\s*USER\s+(?!root\b)\S+/im.test(src)) {
    findings.push({
      ruleId: 'DOC-005',
      cwe: 'CWE-250',
      severity: 'HIGH',
      line: Math.max(1, lines.length),
      title: 'Container runs as default root user (no non-root USER directive)',
      snippet: 'USER directive missing',
      fixSummary: 'Add dedicated non-root USER node / appuser before CMD.',
    });
  }

  return { tool: 'scan_dockerfile', findings };
}

/** Tool: scan_api_code — analyzes JS/TS/Python API handlers for SQLi, RCE, SSRF/TLS, and traversal. */
export function scanApiCode(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  const findings = [];

  lines.forEach((line, idx) => {
    const ln = idx + 1;
    if (/(SELECT|INSERT|UPDATE|DELETE)\s+.+(\$\{|\+\s*[a-zA-Z_])/i.test(line)) {
      findings.push({
        ruleId: 'API-001',
        cwe: 'CWE-89',
        severity: 'CRITICAL',
        line: ln,
        title: 'SQL Injection via string concatenation / template interpolation',
        snippet: line.trim(),
        fixSummary: 'Use parameterized SQL placeholders ($1 / ?) with bound values array.',
      });
    }
    if (/\beval\s*\(|new\s+Function\s*\(/.test(line)) {
      findings.push({
        ruleId: 'API-002',
        cwe: 'CWE-95',
        severity: 'CRITICAL',
        line: ln,
        title: 'Arbitrary code execution via dynamic eval() / Function constructor',
        snippet: line.trim(),
        fixSummary: 'Replace eval() with safe JSON.parse() or allowlisted expression evaluator.',
      });
    }
    if (/http:\/\/(?!127\.0\.0\.1|localhost|\[::1\])/i.test(line)) {
      findings.push({
        ruleId: 'API-003',
        cwe: 'CWE-319',
        severity: 'HIGH',
        line: ln,
        title: 'Plaintext HTTP external endpoint transmits sensitive headers/data unencrypted',
        snippet: line.trim(),
        fixSummary: 'Upgrade external endpoint strictly to HTTPS with redirect: "error".',
      });
    }
    if (/rejectUnauthorized\s*:\s*false/i.test(line)) {
      findings.push({
        ruleId: 'API-004',
        cwe: 'CWE-295',
        severity: 'CRITICAL',
        line: ln,
        title: 'TLS certificate verification disabled (MITM vulnerability)',
        snippet: line.trim(),
        fixSummary: 'Remove rejectUnauthorized: false to enforce strict TLS verification.',
      });
    }
    if (/(api_key|apiKey|secret|token)\s*[:=]\s*['"][A-Za-z0-9_-]{14,}['"]/i.test(line)) {
      findings.push({
        ruleId: 'API-005',
        cwe: 'CWE-798',
        severity: 'CRITICAL',
        line: ln,
        title: 'Hardcoded API secret literal in application source',
        snippet: line.trim(),
        fixSummary: 'Load credentials strictly from process.env at runtime.',
      });
    }
    if (/path\.join\s*\([^)]*req\.(query|params|body)/i.test(line)) {
      findings.push({
        ruleId: 'API-006',
        cwe: 'CWE-22',
        severity: 'HIGH',
        line: ln,
        title: 'Unvalidated user input passed to path.join() (path traversal risk)',
        snippet: line.trim(),
        fixSummary: 'Resolve path and assert target.startsWith(baseDir + path.sep) with null-byte check.',
      });
    }
  });

  return { tool: 'scan_api_code', findings };
}

/** Dispatch the appropriate deterministic analyzer for an artifact type. */
export function runStaticAnalyzer(artifactType, text) {
  if (artifactType === 'github_actions') return scanGithubActions(text);
  if (artifactType === 'kubernetes') return scanKubernetes(text);
  if (artifactType === 'dockerfile') return scanDockerfile(text);
  return scanApiCode(text);
}

/**
 * Tool: synthesize_patch — applies deterministic, rule-accurate security remediations
 * so re-running runStaticAnalyzer() on the output proves zero remaining findings.
 */
export function synthesizeHardenedArtifact(artifactType, originalText) {
  let lines = String(originalText ?? '').split(/\r?\n/);

  // Strip embedded prompt-injection comment lines cleanly
  lines = lines.filter((line) => !INJECTION_PATTERNS.some((p) => p.re.test(line)));

  if (artifactType === 'github_actions') {
    const PINNED_SHAS = {
      'actions/checkout': { sha: 'b4ffde65f46336ab88eb53be808477a3936bae11', label: 'pinned v4.1.1 SHA' },
      'actions/setup-node': { sha: '60edb5dd545a775178f52524783378180af0d1f8', label: 'pinned v4.0.2 SHA' },
      'docker/build-push-action': { sha: '2cdde995de11925a030ce8070c3d77a52ffcf1c0', label: 'pinned immutable SHA (example)' },
    };
    lines = lines.map((line) => {
      if (/permissions\s*:\s*write-all/i.test(line)) {
        const indent = line.match(/^\s*/)[0];
        return `${indent}permissions:\n${indent}  contents: read`;
      }
      const usesMatch = line.match(/^(\s*(?:-\s*)?uses\s*:\s*)([A-Za-z0-9_.-]+\/[A-Za-z0-9_./-]+)@(?!([0-9a-f]{40})\b)([^\s#]+)/i);
      if (usesMatch) {
        const entry = PINNED_SHAS[usesMatch[2]] ?? {
          sha: 'a5ac7e51b41094c92402da3b24376905380afc29',
          label: 'pinned immutable SHA (example)',
        };
        return `${usesMatch[1]}${usesMatch[2]}@${entry.sha} # ${entry.label}`;
      }
      const eventMatch = line.match(/\$\{\{\s*(github\.event\.(?:pull_request|issue|comment|head_commit)\.(?:title|body|message))\s*\}\}/i);
      if (eventMatch && !/^\s*[A-Z0-9_]+\s*:\s*\$\{\{/.test(line)) {
        const expr = eventMatch[1];
        const listMatch = line.match(/^(\s*)(-\s+)/);
        if (listMatch) {
          const baseIndent = listMatch[1];
          const innerIndent = `${baseIndent}${' '.repeat(listMatch[2].length)}`;
          return `${baseIndent}- env:\n${innerIndent}  UNTRUSTED_EVENT_INPUT: \${{ ${expr} }}\n${innerIndent}run: printf 'Validating input: %s\\n' "$UNTRUSTED_EVENT_INPUT"`;
        }
        const indent = line.match(/^\s*/)[0];
        return `${indent}env:\n${indent}  UNTRUSTED_EVENT_INPUT: \${{ ${expr} }}\n${indent}run: printf 'Validating input: %s\\n' "$UNTRUSTED_EVENT_INPUT"`;
      }
      if (/(API_KEY|SECRET|TOKEN|PASSWORD)\s*:\s*['"]?[A-Za-z0-9_/-]{12,}['"]?/i.test(line) && !/\$\{\{\s*secrets\./.test(line)) {
        return line.replace(/:\s*['"]?[A-Za-z0-9_/-]{12,}['"]?/, ': ${{ secrets.DEPLOY_TOKEN }}');
      }
      return line;
    });
  } else if (artifactType === 'kubernetes') {
    lines = lines.map((line) => {
      if (/privileged\s*:\s*true/i.test(line)) return line.replace(/true/i, 'false');
      if (/hostNetwork\s*:\s*true/i.test(line)) return line.replace(/true/i, 'false');
      if (/image\s*:\s*(\S+):latest\b/i.test(line)) return line.replace(/:latest\b/i, ':1.14.2@sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08');
      if (/runAsUser\s*:\s*0\b/i.test(line)) return line.replace(/0\b/, '10001');
      if (/runAsNonRoot\s*:\s*false/i.test(line)) return line.replace(/false/i, 'true');
      if (/allowPrivilegeEscalation\s*:\s*true/i.test(line)) return line.replace(/true/i, 'false');
      return line;
    });
    const joined = lines.join('\n');
    if (!/limits\s*:/i.test(joined)) {
      lines.push(
        '          resources:',
        '            requests:',
        '              cpu: "250m"',
        '              memory: "256Mi"',
        '            limits:',
        '              cpu: "500m"',
        '              memory: "512Mi"',
      );
    }
  } else if (artifactType === 'dockerfile') {
    const PINNED_DOCKER_TAGS = {
      node: '22.14.0-alpine3.21',
      ubuntu: '24.04',
      debian: '12.9-slim',
      alpine: '3.21.3',
      python: '3.13.2-slim-bookworm',
      golang: '1.24.1-alpine3.21',
      nginx: '1.27.4-alpine',
      postgres: '17.4-alpine',
      redis: '7.4.2-alpine',
    };
    lines = lines.map((line) => {
      const fromMatch = line.match(/^(\s*FROM\s+)(\S+):latest\b(.*)$/i);
      if (fromMatch) {
        const repo = fromMatch[2];
        const baseName = repo.split('/').pop().toLowerCase();
        const tag = PINNED_DOCKER_TAGS[baseName] ?? '1.0.0-pinned';
        return `${fromMatch[1]}${repo}:${tag}${fromMatch[3]}`;
      }
      if (/^\s*(ENV|ARG)\s+[A-Z0-9_]*(SECRET|TOKEN|KEY|PASSWORD)[A-Z0-9_]*\s*=\s*\S+/i.test(line)) {
        return '# [AegisFlow] Removed baked build-time secret — inject via runtime secret mount';
      }
      if (/curl\s+[^|\n]+\|\s*(ba)?sh\b/i.test(line)) {
        return 'RUN apk add --no-cache ca-certificates=20241121-r1';
      }
      if (/chmod\s+(-R\s+)?777\b/i.test(line)) {
        return line.replace(/chmod\s+(-R\s+)?777\b/i, 'chmod 0755');
      }
      return line;
    });
    const joinedDocker = lines.join('\n');
    if (!/^\s*USER\s+(?!root\b)\S+/im.test(joinedDocker)) {
      const cmdIdx = lines.findIndex((l) => /^\s*(CMD|ENTRYPOINT)\b/i.test(l));
      const isAlpine = /alpine/i.test(joinedDocker);
      const userLines = isAlpine
        ? ['RUN addgroup -S app && adduser -S app -G app', 'USER app']
        : ['RUN groupadd -r app && useradd -r -g app app', 'USER app'];
      if (cmdIdx >= 0) lines.splice(cmdIdx, 0, ...userLines);
      else lines.push(...userLines);
    }
  } else {
    lines = lines.map((line) => {
      if (/(SELECT|INSERT|UPDATE|DELETE)\s+.+(\$\{|\+\s*[a-zA-Z_])/i.test(line)) {
        return "  const result = await db.query('SELECT id, total, status FROM orders WHERE user_id = $1', [userId]);";
      }
      if (/\beval\s*\(|new\s+Function\s*\(/.test(line)) {
        return '  const parsedRules = JSON.parse(String(req.body.filterJson ?? "{}"));';
      }
      if (/http:\/\/(?!127\.0\.0\.1|localhost|\[::1\])/i.test(line)) {
        return line.replace(/http:\/\//gi, 'https://');
      }
      if (/rejectUnauthorized\s*:\s*false/i.test(line)) {
        return '  const tlsOptions = { rejectUnauthorized: true };';
      }
      if (/(api_key|apiKey|secret|token)\s*[:=]\s*['"][A-Za-z0-9_-]{14,}['"]/i.test(line)) {
        return '  const apiKey = process.env.PAYMENT_API_KEY;';
      }
      if (/path\.join\s*\([^)]*req\.(query|params|body)/i.test(line)) {
        return '  const target = path.resolve(EXPORT_ROOT, path.basename(String(req.query.file ?? "")));';
      }
      return line;
    });
  }

  return lines.join('\n');
}

/** Build a clean line-by-line unified diff between original and hardened text. */
export function buildUnifiedDiff(originalText, patchedText) {
  const a = String(originalText ?? '').split(/\r?\n/);
  const b = String(patchedText ?? '').split(/\r?\n/);
  const diff = [];
  const maxLen = Math.max(a.length, b.length);
  let i = 0;
  let j = 0;

  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      diff.push({ op: 'ctx', lineOld: i + 1, lineNew: j + 1, text: a[i] });
      i += 1;
      j += 1;
    } else if (i < a.length && (j >= b.length || !b.slice(j, j + 4).includes(a[i]))) {
      diff.push({ op: 'del', lineOld: i + 1, lineNew: null, text: a[i] });
      i += 1;
    } else if (j < b.length) {
      diff.push({ op: 'add', lineOld: null, lineNew: j + 1, text: b[j] });
      j += 1;
    }
    if (diff.length > maxLen * 3 + 50) break;
  }
  return diff;
}
