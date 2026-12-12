# Security Report - bug-hunt-round-5

**Feature:** 0000028-bug-hunt-round-5
**Version:** 0.3.5

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | integrity | scanner | A rate limit after the first repo in `src/scanner/lib/scan.mjs` dropped every result. A found block reached CI as exit 3. | Write the partial report, and exit 1 when it holds a block | mitigated, tests at `src/scanner/test/cli.test.mjs:661` |
| S-002 | medium | injection | scanner | `src/scanner/lib/lockfile.mjs` checked no name or version form. Two crafted entries could share one OSV key, so one package skipped the lookup. | Check each name and version, and skip the repo on a bad value | mitigated, tests at `src/scanner/test/lockfile.test.mjs:587` |
| S-003 | medium | integrity | scanner | The all-404 rule and an EPSS failure gave one package version other decisions in other repos. | Scope the 404 rule to each package, cache 404 answers, and keep cached EPSS scores | mitigated, tests at `src/scanner/test/known-vulnerability.test.mjs:1243` |
| S-004 | low | injection | scanner | Hidden format, bidi, and tag characters reached the Markdown report and stderr reasons. | Share one hidden character rule in `src/scanner/lib/hidden.mjs` | mitigated, tests at `src/scanner/test/report.test.mjs:399` |
| S-005 | low | integrity | scanner | A local lockfile open error such as `ELOOP` stopped the scan, while a transient one must not pass the gate. | Skip on lasting errors, and stop with exit 2 on others | mitigated, tests at `src/scanner/test/scan.test.mjs:967` |
| S-006 | low | integrity | scanner | A partial JSON report carries no partial marker. | Accept (R-026). Stderr and exit 3 show it | not mitigated, accepted |

Credential handling: the partial report path writes no token. The probes found no token in any report or stderr line.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner still has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Partial report read as full (R-026) | A late rate limit | scanner | low | medium | Stderr and the exit code | accepted |
| A real odd version skips a repo (R-027) | An unusual lockfile | scanner | low | medium | The reason names the entry | accepted |
| A gone advisory warns in every repo (R-028) | An OSV record removed | scanner | low | low | The reason names the 404 count | accepted |
| A versionless git entry skips its repo (A-010) | A dependency with no version | scanner | low | medium | The reason names the entry | accepted |

## Recommendations

1. Add a partial marker to the JSON report in a later schema version.
2. Decide backlog 0000031, so an empty scan fails the gate.
