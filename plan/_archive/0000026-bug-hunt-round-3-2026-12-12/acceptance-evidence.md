---
title: "Acceptance Evidence - 0000026-bug-hunt-round-3"
summary: "Check results, security findings, execution evidence, and the docs edit pass for bug-hunt round 3."
---
# Acceptance Evidence - 0000026-bug-hunt-round-3

**Decision:** accepted. Each criterion passed a run. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 2 of 2 requirements and 6 of 6 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. `node --check` passed on every module. |
| Test, clean clone | 528 passed, 0 failed |
| Baseline | No new failures against the 429-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. The P2 review rework fixed 3 defects before P3.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-017 AC-1, AC-2, AC-3 | `src/scanner/test/score.test.mjs:146`, `src/scanner/test/score.test.mjs:284`, `src/scanner/test/scan.test.mjs:763`, `src/scanner/test/lockfile.test.mjs:545` |
| REQ-018 AC-1, AC-2, AC-3 | `src/scanner/test/known-vulnerability.test.mjs:989`, `src/scanner/test/known-vulnerability.test.mjs:1176`, `src/scanner/test/semver.test.mjs:67` |
| NFR-019 | `src/scanner/test/scan.test.mjs:763` |
| NFR-020 | `src/scanner/test/score.test.mjs:146` |

## Security

- Critical: 0. High: 0.
- S-001 to S-003 (medium): padded labels lowered a block, `lowestFix` named a fix outside the version's range, and a faulty check ended the scan. The round fixed each one.
- No finding stays open.

## Execution evidence

- 6 criteria and 2 NFRs verified by `runScan` against a local stub server, and by `toFinding` and `decide`. See `plan/current/verification-report.md`.
- Points -50, NaN, "15", 110, and 30 gave score 100. Points 10.3 and 9.6 gave 19.
- A throwing check, a throwing `prepare`, and a `[null]` result each gave a `warn` worth 20 that names the check.
- Ranges 0 to 2.0.0 and 1.5.0 to 1.6.0, with events out of order, gave fix 2.0.0.
- The CLI `scan --path` run against live feeds exited 0.
- `not-verifiable`: none.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 5 changed docs. It made 10 changes in 2 cycles.
- The changes corrected 4 claims that did not match the code, such as the sources that skip the hash rule.
- Final `prose-check.mjs` exit code: 0.
