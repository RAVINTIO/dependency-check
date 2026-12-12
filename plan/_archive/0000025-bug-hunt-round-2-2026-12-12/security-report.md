# Security Report - bug-hunt-round-2

**Feature:** 0000025-bug-hunt-round-2
**Version:** 0.3.2

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | credentials | scanner | `src/scanner/bin/dependency-check.mjs` passed a token with a newline to `fetch`. undici quoted the trimmed token in its error, and the redaction missed it. | Refuse such a token before any request | mitigated, tests at `src/scanner/test/cli.test.mjs:248` |
| S-002 | medium | availability | scanner | `listRepos` in `src/scanner/lib/github.mjs` looped without end on a server that always returned full pages. | End the list on a page with no new repo, and cap it at 1,000 pages | mitigated, tests at `src/scanner/test/github.test.mjs:396` |
| S-003 | medium | availability | scanner | OSV, EPSS, KEV, and the GitHub repo list read JSON bodies of any size. | Read every body through `src/scanner/lib/body.mjs` with a 50,000,000-byte cap | mitigated, tests at `src/scanner/test/body.test.mjs:32` |
| S-004 | low | integrity | scanner | `src/scanner/lib/osv.mjs` accepted an advisory id of `..`, which turned the request into a parent path. | Reject ids made only of dots | mitigated, tests at `src/scanner/test/osv.test.mjs:460` |
| S-005 | low | integrity | scanner | A secondary GitHub rate limit skipped every repo and exited 0, so a reader saw a clean run. | Raise `RateLimitError` and exit 3 | mitigated, tests at `src/scanner/test/github.test.mjs:396` |
| S-006 | low | integrity | scanner | One 404 record dropped advisory data for a whole repo, and a wrong host could make every record 404 in silence. | Drop one 404 record, and warn when every record answers 404 | mitigated, tests at `src/scanner/test/known-vulnerability.test.mjs:951` |
| S-007 | low | availability | scanner | Failure bodies stayed open until garbage collection (backlog 0000029). | Cancel each unread body | mitigated, tests at `src/scanner/test/body.test.mjs:87` |

Path traversal: GitHub owner, repo, and branch values pass through `encodeURIComponent`. OSV ids pass the id filter, which now rejects dot-only ids.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner still has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Feed recovers mid-run (R-018) | A short feed outage | scanner | low | low | The info finding names the failure | accepted |
| 404 on a live advisory (R-019) | An OSV fault on one record | scanner | low | medium | Only one-record 404s drop, and an all-404 repo warns | none |
| Token text in stderr (R-020) | A copied token with a line break | scanner | low | high | S-001 | none |
| Endless or huge answer | A faulty or hostile server | scanner | low | medium | S-002 and S-003 | none |

## Recommendations

1. Set report file mode 0600 (backlog 0000015).
