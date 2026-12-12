---
title: "Acceptance Evidence - 0000028-bug-hunt-round-5"
summary: "Check results, security findings, execution evidence, and the docs edit pass for bug-hunt round 5."
---
# Acceptance Evidence - 0000028-bug-hunt-round-5

**Decision:** accepted. Each criterion passed a run or a named test. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 4 of 4 requirements and 11 of 11 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. `node --check` passed on every module. |
| Test, clean clone | 614 passed, 0 failed |
| Baseline | No new failures against the 569-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. The P2 review rework fixed 3 gaps before P3.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-021 AC-1, AC-2, AC-3 | `src/scanner/test/cli.test.mjs:661`, `src/scanner/test/scan.test.mjs:910`, `src/scanner/test/scan.test.mjs:967` |
| REQ-022 AC-1, AC-2, AC-3 | `src/scanner/test/lockfile.test.mjs:587`, `src/scanner/test/lockfile.test.mjs:622` |
| REQ-023 AC-1, AC-2, AC-3 | `src/scanner/test/known-vulnerability.test.mjs:1243`, `src/scanner/test/osv.test.mjs:686`, `src/scanner/test/epss.test.mjs:557` |
| REQ-024 AC-1, AC-2 | `src/scanner/test/report.test.mjs:379`, `src/scanner/test/report.test.mjs:399`, `src/scanner/test/lockfile.test.mjs:641` |
| NFR-023 | `src/scanner/test/known-vulnerability.test.mjs:1243` |
| NFR-024 | Hunter performance probe, not a suite test |

## Security

- Critical: 0. High: 1, mitigated.
- S-001 (high): a late rate limit dropped found blocks. The round fixed it.
- S-002 and S-003 (medium): a crafted key clash skipped a lookup, and one package got different decisions in different repos. The round fixed both.
- S-006 (low): a partial JSON report carries no marker. The security report accepts it.

## Execution evidence

- 11 criteria and 2 NFRs verified by the hunters' probes, the CLI, and named tests. See `plan/current/verification-report.md`.
- A late rate limit after a block gave exit 1 and a partial report.
- One 404 advisory gave `warn` to its package only, and OSV got 1 request for it over 3 repos.
- 20,000 package versions scanned in 1,019 ms.
- `not-verifiable`: none.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 6 changed docs. It made 12 changes in 1 cycle.
- The changes corrected 4 claims against the code, such as the EPSS failure rule and the ADR context.
- Final `prose-check.mjs` exit code: 0.
