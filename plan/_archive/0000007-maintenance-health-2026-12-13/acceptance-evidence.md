---
title: "Acceptance Evidence - 0000007-maintenance-health"
summary: "Check results, security findings, execution evidence, and the docs edit pass for the maintenance health check."
---
# Acceptance Evidence - 0000007-maintenance-health

**Decision:** accepted. Each criterion passed a live run or a named test. No live run could show a stale Scorecard, so a test covers that case. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 4 of 4 requirements and 12 of 12 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. Every module loads in the test run. |
| Test, clean clone | 951 passed, 0 failed |
| Baseline | No new failures against the 891-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. P2 rework cut the idle points after a live scan, and fixed 3 review nits.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-041 AC-1, AC-2, AC-3 | `src/scanner/test/depsdev.test.mjs:95`, `src/scanner/test/depsdev.test.mjs:104`, `src/scanner/test/depsdev.test.mjs:114` |
| REQ-042 AC-1, AC-2, AC-3 | `src/scanner/test/registry.test.mjs:341`, `src/scanner/test/registry.test.mjs:358`, `src/scanner/test/registry.test.mjs:369` |
| REQ-043 AC-1, AC-2, AC-3 | `src/scanner/test/maintenance-health.test.mjs:69`, `src/scanner/test/maintenance-health.test.mjs:76`, `src/scanner/test/maintenance-health.test.mjs:86` |
| REQ-044 AC-1, AC-2, AC-3 | `src/scanner/test/scan.test.mjs:1422`, `src/scanner/test/scan.test.mjs:1439`, `src/scanner/test/scan.test.mjs:1449` |
| NFR-041 to NFR-044 | `src/scanner/test/maintenance-health.test.mjs:144` for call counts, `src/scanner/test/depsdev.test.mjs:244` for the size cap, `src/scanner/test/scan.test.mjs:1422` for the token, and `src/scanner/test/maintenance-health.test.mjs:183` for the weak-sign sum |

## Security

- Critical: 0. High: 0.
- S-001 (medium): the weak signs summed to the warn threshold, so 17 of 121 live versions warned on them alone. Idle fell to 5 points.
- S-002 and S-003 (low): future dates, a negative score, and a rounded score of 3 gave wrong results. Each has a fix and a test.
- S-004 and S-005 (low): deps.dev learns which repos a scan reads, and Node's `fetch` skips a proxy by default. Both stay accepted.

## Execution evidence

- The real CLI scanned 121 live versions. See `plan/current/verification-report.md`.
- 4 deprecated versions warned with 30 points. 3 archived repos warned with 30 points. left-pad scored 60.
- After the idle cut, 14 versions warned in all, down from 29. Every maintenance warn rests on deprecation, an archived repo, or another check.
- A counting run saw 119 deps.dev calls for 119 repos and 0 `Authorization` headers.
- With every deps.dev call failing, 8 calls went out and all 121 versions got 1 info finding.
- `not-verifiable` live: a Scorecard over 365 days old, as deps.dev dated every sampled Scorecard 2026-08-24.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 9 changed docs and made 11 changes in 2 of them, in 1 cycle.
- The changes fixed the failure rows: any failed lookup gives an info finding, and only a run-wide failure stops later calls.
- Final `prose-check.mjs` exit code: 0. Final `docs-check.mjs` exit code: 0.
