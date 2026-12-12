---
title: "Acceptance Evidence - 0000002-known-vulnerabilities"
summary: "Check results, security findings, execution evidence, and the docs edit pass for the known-vulnerability check."
---
# Acceptance Evidence - 0000002-known-vulnerabilities

**Decision:** accepted. Each criterion passed a run, or it carries a test cite and a reason. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 3 of 3 requirements and 9 of 9 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. `node --check` passed on every module. |
| Test, clean clone | 143 passed, 0 failed |
| Baseline | No new failures against the 83-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. The P2 review rework fixed 4 defects before P3.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-005 AC-1, AC-2, AC-3 | `src/scanner/test/osv.test.mjs:124`, `:151`, `:222` |
| REQ-006 AC-1, AC-2, AC-3 | `src/scanner/test/known-vulnerability.test.mjs:67`, `:99`, `:134` |
| REQ-007 AC-1, AC-2, AC-3 | `src/scanner/test/scan.test.mjs:222`, `:251`, `:263` |
| NFR-004 | `src/scanner/test/osv.test.mjs:397` |
| NFR-005 | `src/scanner/test/osv.test.mjs:371` |
| NFR-006 | `src/scanner/test/scan.test.mjs:342` |
| NFR-007 | `src/scanner/test/scan.test.mjs:365` |

## Security

- Critical: 0. High: 0.
- S-001 (medium): unchecked advisory ids from OSV records. Mitigated in `src/scanner/lib/osv.mjs`.
- S-002 (medium): paging with no limit. Mitigated with a 10-page cap in `src/scanner/lib/osv.mjs`.
- S-003 (low): parallel record fetches with no limit. Accepted, backlog 0000021.
- S-004 (low): a full read of each OSV body. Accepted.

## Execution evidence

- 8 criteria and NFR-006 verified by running the CLI against live OSV. See `plan/current/verification-report.md`.
- flatmap-stream 0.1.1 got `block` from 3 malware advisories. lodash 4.17.20 got 4 advisories with fix versions.
- A run that could not reach OSV gave each package version one `warn` at 20, and the scan finished.
- 1,000 package versions scanned in 1,413 ms against live OSV.
- `unverified (docs only)`: REQ-005 AC-2, NFR-004, and NFR-005. Live OSV sent no page token, the CLI does not count calls, and a 30-second stall can't run here.
- `not-verifiable`: NFR-007. The session has no real token.

## Search evidence

No check reported a missing program.

## Docs edit pass

- 5 changed docs reviewed inline, with 28 added lines. 0 changes in 0 cycles.
- Final `prose-check.mjs` exit code: 0.
