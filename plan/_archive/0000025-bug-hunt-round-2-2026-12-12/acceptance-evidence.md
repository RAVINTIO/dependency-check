---
title: "Acceptance Evidence - 0000025-bug-hunt-round-2"
summary: "Check results, security findings, execution evidence, and the docs edit pass for bug-hunt round 2."
---
# Acceptance Evidence - 0000025-bug-hunt-round-2

**Decision:** accepted. Each criterion passed a run, or it carries a test cite and a reason. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 3 of 3 requirements and 9 of 9 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. `node --check` passed on every module. |
| Test, clean clone | 429 passed, 0 failed |
| Baseline | No new failures against the 281-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. The P2 review rework fixed 1 defect and 1 gap before P3.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-014 AC-1, AC-2, AC-3 | `src/scanner/test/github.test.mjs:396`, `src/scanner/test/scan.test.mjs:666`, `src/scanner/test/cli.test.mjs:248` |
| REQ-015 AC-1, AC-2, AC-3 | `src/scanner/test/osv.test.mjs:460`, `src/scanner/test/known-vulnerability.test.mjs:845`, `src/scanner/test/limit.test.mjs:55` |
| REQ-016 AC-1, AC-2, AC-3 | `src/scanner/test/kev.test.mjs:260`, `src/scanner/test/epss.test.mjs:339` |
| NFR-016 | `src/scanner/test/body.test.mjs:32` |
| NFR-017 | `src/scanner/test/cli.test.mjs:248` |
| NFR-018 | `src/scanner/test/kev.test.mjs:260` |

## Security

- Critical: 0. High: 0.
- S-001 to S-003 (medium): token text in an undici error, an endless repo list, and uncapped JSON bodies. The round fixed each one.
- No finding stays open.

## Execution evidence

- 8 criteria and 2 NFRs verified by `runScan` against a local server, or by the CLI. See `plan/current/verification-report.md`.
- A 429 list and a 403 lockfile with `retry-after` each raised `RateLimitError`.
- Both feeds at 500 over 3 repos gave 1 request each.
- A stalled KEV body gave the info finding `KEV body read failed: TimeoutError`.
- `unverified (docs only)`: REQ-015 AC-3 and NFR-016. No server answer reaches a bad limit, and a 50 MB body is slow to serve here.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 4 changed docs with 81 added lines. It made 13 changes in 1 cycle, plus one wording fix.
- The changes corrected 3 claims that did not match the code, such as which rate limits exit 3.
- Final `prose-check.mjs` exit code: 0.
