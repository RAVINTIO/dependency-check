# Security Report - scan-skeleton

**Feature:** 0000001-scan-skeleton
**Version:** 0.1.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | injection | scanner | `escapeMarkdown` in `src/scanner/lib/report.mjs` left `<`, `>`, and `&` raw. A crafted lockfile path could put HTML into the Markdown report. | Escape them as HTML entities | mitigated in P3 cycle 1, test in `src/scanner/test/report.test.mjs` |
| S-002 | low | injection | scanner | The Markdown writer joins findings with a literal `<br>` in `src/scanner/lib/report.mjs`. The writer adds it after it escapes each value, so no untrusted text reaches it. | None | false-positive |
| S-003 | low | data-exposure | scanner | `writeReport` writes reports with the default file mode. A report lists private repo names. | Keep `--out` inside the owner's home folder. A later row may set mode 0600. | accepted |
| S-004 | low | data-exposure | scanner | `fetchLockfile` reads the whole response before `parseLockfile` checks the 50,000,000-character cap. GitHub caps raw content at 100 MB. | Accept for a CLI that the owner runs. Stream the body if a later row scans untrusted hosts. | accepted |
| S-005 | informational | auth | scanner | The token goes only into the `Authorization` header in `src/scanner/lib/github.mjs`. Error messages name the method, path, and status. `scanFailed` in `src/scanner/bin/dependency-check.mjs` redacts the token from any other error. | None | mitigated |
| S-006 | informational | injection | scanner | `fetchLockfile` encodes the owner, name, and branch with `encodeURIComponent`, so a repo name can't change the request path. | None | mitigated |
| S-007 | informational | config | scanner | `.github/workflows/test.yml` pins both actions by commit SHA, reads the repo only, and does not keep the checkout credentials. | None | mitigated |

Path traversal: `--path` and `--out` come from the owner who runs the CLI. The CLI builds no path from lockfile or GitHub data, apart from the fixed file stem.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Token leak (R-001) | Error text, logs, or reports | scanner | low | high | Header-only use, token-free messages, redaction, NFR-002 test | none |
| Rate limit stop (R-002) | A large account | scanner | low | medium | `RateLimitError` and exit 3 with the reset time | none |
| Crafted lockfile (R-003) | A repo that the token can read | scanner | low | medium | Size cap, `LockfileError` on bad shapes, full Markdown escaping | S-004 accepted |
| Feeds outside the allowlist (R-004) | Later rows | scanner | high | medium | Not in this feature | Later rows record their hosts |

## Recommendations

1. Set report file mode 0600 in a later row (S-003).
2. Stream and cap the lockfile response body before a row scans hosts other than GitHub (S-004).
