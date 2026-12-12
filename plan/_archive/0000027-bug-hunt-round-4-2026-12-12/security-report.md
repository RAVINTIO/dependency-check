# Security Report - bug-hunt-round-4

**Feature:** 0000027-bug-hunt-round-4
**Version:** 0.3.4

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | path traversal | scanner | `writeAtomic` in `src/scanner/lib/report.mjs` wrote through a fixed `.tmp` name and followed a link there. A planted link let another user overwrite any file the scanner user could write. | Open a random temporary file with exclusive create, then hard link it | mitigated, tests at `src/scanner/test/report.test.mjs:171` |
| S-002 | medium | injection | scanner | `escapeMarkdown` in `src/scanner/lib/report.mjs` left link syntax and control characters from lockfile names. A report could load a remote image or run terminal escapes. | Escape link and emphasis marks, replace control, bidi, and zero-width characters, and cut long values | mitigated, tests at `src/scanner/test/report.test.mjs:326` |
| S-003 | low | data exposure | scanner | Reports used the default file mode, so other local users could read private repo names (backlog 0000015). | Write each report with mode 0600 | mitigated, tests at `src/scanner/test/report.test.mjs:171` |
| S-004 | low | integrity | scanner | A closed stdout pipe made `src/scanner/bin/dependency-check.mjs` exit 1, the block code. | Ignore EPIPE so the exit code follows the scan | mitigated, tests at `src/scanner/test/cli.test.mjs:437` |
| S-005 | low | integrity | scanner | A missing `--path` folder exited 0, so a CI path typo passed the gate. | Raise an error and exit 2 | mitigated, tests at `src/scanner/test/scan.test.mjs:859` |
| S-006 | low | integrity | scanner | A second report in the same millisecond replaced the first. | Link without replacing, with a `-n` stem suffix | mitigated, tests at `src/scanner/test/report.test.mjs:171` |
| S-007 | low | injection | scanner | GFM turns a bare URL in a reason or name into a link. | Accept. The URL shows as text, and no image loads | not mitigated, accepted |

Credential handling: no change. The new CLI messages quote option values and error codes only, never the token.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner still has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Suffixed name missed by a script (R-023) | A fast second run | scanner | low | low | The CLI prints both paths | accepted |
| Shared output folder (R-024) | Another local user | scanner | low | medium | S-001 and S-003 | none |
| Cut value hides a name end (R-025) | A long lockfile name | scanner | low | low | The JSON report keeps the full value | accepted |
| No hard links (A-009) | An odd file system | scanner | low | low | Exit 2 with the error code | accepted |

## Recommendations

1. Remove CLI test temp folders after each test run. Tests leave folders in the OS temp folder, not in the repo.
