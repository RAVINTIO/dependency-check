---
title: "Acceptance Evidence - 0000033-source-diff"
summary: "Check results, security findings, execution evidence, and the docs edit pass for the source diff check."
---
# Acceptance Evidence - 0000033-source-diff

**Decision:** accepted. Each criterion passed a live run or a named test, apart from 1 `not-verifiable` item. No critical or high finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 4 of 4 requirements and 12 of 12 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. Every module loads in the test run. |
| Test, clean clone | 891 passed, 0 failed |
| Baseline | No new failures against the 812-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |

Self-correct cycles in P3: 0. P2 rework fixed 12 review defects, then changed the flag rule after live probes found 4 false positives.

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-037 AC-1, AC-2, AC-3 | `src/scanner/test/tarball.test.mjs:147`, `src/scanner/test/tarball.test.mjs:167`, `src/scanner/test/tarball.test.mjs:181` |
| REQ-038 AC-1, AC-2, AC-3 | `src/scanner/test/source-tree.test.mjs:87`, `src/scanner/test/source-tree.test.mjs:104`, `src/scanner/test/source-tree.test.mjs:110` |
| REQ-039 AC-1, AC-2, AC-3 | `src/scanner/test/source-diff.test.mjs:95`, `src/scanner/test/source-diff.test.mjs:102`, `src/scanner/test/source-diff.test.mjs:109` |
| REQ-040 AC-1, AC-2, AC-3 | `src/scanner/test/scan.test.mjs:1347`, `src/scanner/test/cli.test.mjs:853`, `src/scanner/test/scan.test.mjs:1378` |
| NFR-037 to NFR-040 | `src/scanner/test/source-diff.test.mjs:180` for call counts, `src/scanner/test/tarball.test.mjs:195` for caps, `src/scanner/test/scan.test.mjs:1347` for the token, and `src/scanner/test/tarball.test.mjs:181` for paths |

## Security

- Critical: 0. High: 4, all mitigated.
- S-001 to S-003 (high): the tar reader missed files that npm extracts: dot segments, entries after a bad header, and type 7 entries.
- S-004 (high): a script named like `license.js` passed as an npm doc file.
- S-010 (medium): a file whose extension the source folder lacks passes as build output. The report accepts it, and the release behaviour row checks install scripts.

## Execution evidence

- A probe scanned 29 real attested packages with live registry tarballs and git-fetched commit trees. It gave 0 source-diff findings. See `plan/current/verification-report.md`.
- axios 1.22.0 with 2 shipped files hidden from its tree warned with 40 points.
- `left-pad`, `semver` 5.7.2, and a run with `sourceDiff` off sent 0 tarball and 0 tree calls.
- The real CLI with `--no-source-diff` gave no source-diff finding. Without the flag, a spent GitHub quota gave 1 info finding, and the scan exited 0.
- Every probe counted 0 `Authorization` headers on registry calls.
- `not-verifiable`: the client parse of a real GitHub trees response. The session's shared address had spent its unauthenticated quota on 4 tries.

## Search evidence

No check reported a missing program.

## Docs edit pass

- A subagent reviewed 6 changed docs and made 11 changes in 1 cycle.
- The changes fixed overclaims on build folders, the hash case, run-wide stops, and the GitHub call count.
- Final `prose-check.mjs` exit code: 0.
