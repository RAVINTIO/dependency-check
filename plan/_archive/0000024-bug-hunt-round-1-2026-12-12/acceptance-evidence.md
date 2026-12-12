---
title: "Acceptance Evidence - 0000024-bug-hunt-round-1"
summary: "Check results, security findings, execution evidence, and the docs edit pass for bug-hunt round 1."
---
# Acceptance Evidence - 0000024-bug-hunt-round-1

**Decision:** accepted. Each criterion passed a run, or it carries a test cite and a reason. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 3 of 3 requirements and 9 of 9 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. `node --check` passed on every module. |
| Test, clean clone | 281 passed, 0 failed |
| Baseline | No new failures against the 212-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. The P2 review rework fixed 3 defects and 2 suspected gaps before P3.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-011 AC-1, AC-2, AC-3 | `src/scanner/test/lockfile.test.mjs:308`, `:313`, `:267` |
| REQ-012 AC-1, AC-2, AC-3 | `src/scanner/test/scan.test.mjs:595`, `src/scanner/test/scan.test.mjs:633`, `src/scanner/test/lockfile.test.mjs:472` |
| REQ-013 AC-1, AC-2, AC-3 | `src/scanner/test/known-vulnerability.test.mjs:654` |
| NFR-013 | `src/scanner/test/scan.test.mjs:595` |
| NFR-014 | `src/scanner/test/lockfile.test.mjs:472` |
| NFR-015 | `src/scanner/test/github.test.mjs:315` |

## Security

- Critical: 0. High: 0.
- S-001 and S-002 (medium): unbounded local and GitHub lockfile reads. Both mitigated in `src/scanner/lib/scan.mjs` and `src/scanner/lib/github.mjs`.
- S-005 (low): unread bodies on failed GitHub responses. Open in backlog 0000029 for round 2.

## Execution evidence

- 9 criteria and 2 NFRs verified by running the CLI or the check. See `plan/current/verification-report.md`.
- A directory and a FIFO at the lockfile path each skipped the repo, and the command exited 0.
- A sparse 50,000,001-byte file skipped the repo with the size reason.
- Odd OSV records gave `warn` at 40 points with no exception.
- `unverified (docs only)`: the GitHub half of REQ-012 AC-2, and NFR-015. Both need a GitHub token.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 6 changed docs with 127 added lines. It made 10 changes in 1 cycle, plus one wording fix.
- The changes corrected 4 claims that did not match the code, such as the GitHub size check and the `kev` false cases.
- Final `prose-check.mjs` exit code: 0.
