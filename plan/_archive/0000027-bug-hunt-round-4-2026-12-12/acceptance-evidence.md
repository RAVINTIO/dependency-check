---
title: "Acceptance Evidence - 0000027-bug-hunt-round-4"
summary: "Check results, security findings, execution evidence, and the docs edit pass for bug-hunt round 4."
---
# Acceptance Evidence - 0000027-bug-hunt-round-4

**Decision:** accepted. Each criterion passed a run. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 2 of 2 requirements and 6 of 6 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. `node --check` passed on every module. |
| Test, clean clone | 569 passed, 0 failed |
| Baseline | No new failures against the 528-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. The P2 review rework fixed 4 low findings before P3.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-019 AC-1, AC-2, AC-3 | `src/scanner/test/report.test.mjs:171`, `src/scanner/test/report.test.mjs:326` |
| REQ-020 AC-1, AC-2, AC-3 | `src/scanner/test/cli.test.mjs:437`, `src/scanner/test/cli.test.mjs:624`, `src/scanner/test/scan.test.mjs:859` |
| NFR-021 | `src/scanner/test/report.test.mjs:171` |
| NFR-022 | `src/scanner/test/cli.test.mjs:437` |

## Security

- Critical: 0. High: 0.
- S-001 (medium): a planted link at the fixed temporary name let another user overwrite a file. The round fixed it.
- S-002 (medium): lockfile names could put links and terminal escapes in the Markdown report. The round fixed it.
- S-007 (low): GFM still links a bare URL. The security report accepts it.

## Execution evidence

- 6 criteria and 2 NFRs verified by the real CLI on a crafted lockfile, and by `main` and `writeReport` probes. See `plan/current/verification-report.md`.
- A closed stdout pipe gave exit 0 with no stack trace.
- Report files had mode 600, and a planted link target stayed unchanged.
- A missing `--path` exited 2 and made no `--out` folder.
- `not-verifiable`: none.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 5 changed docs. It made 10 changes in 1 cycle.
- The changes corrected 3 claims against the code, such as where the folder check lives.
- Final `prose-check.mjs` exit code: 0.
