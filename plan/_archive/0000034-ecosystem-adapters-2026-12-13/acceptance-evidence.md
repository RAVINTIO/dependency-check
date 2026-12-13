---
title: "Acceptance Evidence - 0000034-ecosystem-adapters"
summary: "Checks, coverage, security, and execution evidence for the ecosystem adapter layer and lockfile search."
---
# Acceptance Evidence - 0000034-ecosystem-adapters

**Outcome:** accepted. 11 criteria verified, and 1 not-verifiable live with test cover. The security review holds no open critical or high finding.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 4 of 4 requirements and 12 of 12 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. Every module loads in the test run. |
| Test, clean clone | 1226 passed, 0 failed |
| Baseline | No new failures against the 1183-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |
| Self-corrections in P3 | 0 |

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-060 AC-1, AC-2 | `src/scanner/test/ecosystems.test.mjs:10`, `src/scanner/test/ecosystems.test.mjs:41` |
| REQ-060 AC-3 | The 1183 baseline tests, unchanged in outcome |
| REQ-061 AC-1, AC-2, AC-3 | `src/scanner/test/scan.test.mjs:1699`, `src/scanner/test/scan.test.mjs:1744`, `src/scanner/test/lockfile-search.test.mjs:32` |
| REQ-062 AC-1, AC-2, AC-3 | `src/scanner/test/lockfile.test.mjs:727`, `src/scanner/test/lockfile.test.mjs:732`, `src/scanner/test/lockfile.test.mjs:745` |
| REQ-063 AC-1, AC-2, AC-3 | `src/scanner/test/cli.test.mjs:1047`, `src/scanner/test/cli.test.mjs:1058`, `src/scanner/test/cli.test.mjs:1066` |
| Review fixes | `src/scanner/test/lockfile.test.mjs:760`, `src/scanner/test/lockfile.test.mjs:775`, `src/scanner/test/github.test.mjs:645`, `src/scanner/test/scan.test.mjs:1820` |

## Security

- Overall risk: low. No critical, high, or medium finding.
- S-001 and S-002 mitigated: per-segment path encoding, and Markdown escaping of lockfile paths and reasons.
- S-003 accepted: a lockfile that is a link still opens, as the root lockfile always has.
- Risks R-080 to R-085 each have a mitigation in code or docs.

## Execution evidence

- A live CLI scan of a scratch monorepo found 3 lockfiles, scanned 2, and skipped 1 broken lockfile by name. It exited 1 on 2 blocks.
- Workspace dependency `debug` read direct, and its nested `ms` read indirect.
- An empty folder exited 4. A broken lockfile alone exited 4, and exited 0 with `--allow-skips`.
- Not-verifiable: REQ-061 AC-2. The session proxy refuses GitHub repo reads, so no live tree call ran.

## Search evidence

- No check reported a missing program.

## Docs edit pass

- Changed docs: 14. A subagent edited 4 of them in 1 cycle.
- The final `prose-check.mjs` run exited 0.
