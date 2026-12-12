# Security Report - bug-hunt-round-1

**Feature:** 0000024-bug-hunt-round-1
**Version:** 0.3.1

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | availability | scanner | `readLocalLockfile` in `src/scanner/lib/scan.mjs` read any file at the lockfile path. A FIFO stalled the scan, and a 600 MB file ended it. | Open once without blocking, then check type and size on the handle | mitigated, tests at `src/scanner/test/scan.test.mjs:633` |
| S-002 | medium | availability | scanner | `fetchLockfile` in `src/scanner/lib/github.mjs` read the whole body with no size limit (backlog 0000017). | Refuse a large `content-length` and count streamed bytes | mitigated, test at `src/scanner/test/github.test.mjs:318` |
| S-003 | low | injection | scanner | `src/scanner/lib/lockfile.mjs` quoted raw lockfile text in reasons, including terminal escape and bidi characters (R-017). | Cap at 80 code points and replace control, bidi, and separator characters with `?` | mitigated, tests at `src/scanner/test/lockfile.test.mjs:472` |
| S-004 | low | availability | scanner | `src/scanner/lib/checks/known-vulnerability.mjs` threw on a `cwe_ids` object, a non-list `aliases`, or a null affected entry. One odd OSV record stopped the check. | Guard each field by type | mitigated, tests at `src/scanner/test/known-vulnerability.test.mjs:654` |
| S-005 | low | availability | scanner | `fetchLockfile` leaves the body of a 404 or failed response unread, so the socket stays open until garbage collection. | Cancel unused bodies | open, backlog 0000029 for round 2 |
| S-006 | informational | auth | scanner | The GitHub size reason and the `LockfileTooLargeError` message hold no token. | None | mitigated, test at `src/scanner/test/scan.test.mjs:646` |

Path traversal: the local reader joins one fixed filename to the folder the owner passes. Lockfile keys never become file paths.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner still has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Merged counts mislead a reader (R-015) | Duplicate lockfile entries | scanner | high | low | ADR-0010 and the data contract state the rule | none |
| Parser refuses a real lockfile (R-016) | A field npm writes that the parser rejects | scanner | low | medium | Real-lockfile fixtures stay green, and the reason names the shape | none |
| Control characters reach the log (R-017) | A crafted lockfile key or value | scanner | low | medium | S-003 | none |
| Huge or blocking lockfile | A FIFO, a large file, or a large GitHub body | scanner | low | medium | S-001 and S-002 | none |

## Recommendations

1. Cancel unused response bodies in every network client (backlog 0000029, round 2).
2. Set report file mode 0600 (backlog 0000015).
