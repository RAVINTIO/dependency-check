---
title: "Verification Report - 0000034-ecosystem-adapters"
summary: "Each acceptance criterion checked by live CLI scans of a scratch monorepo, by gate runs, and by named tests."
---
# Verification Report - 0000034-ecosystem-adapters

## What ran

- The real CLI scanned a scratch monorepo with `--path`, against the live npm registry and OSV.
- The monorepo held a root lockfile with workspace `packages/api`, a lockfile in `apps/web`, and a broken `packages/api/package-lock.json`.
- Gate runs covered an empty folder, a folder with only a broken lockfile, and the same folder with `--allow-skips`.
- Each run had no GitHub token or AWS key in the environment, and no repo file changed.
- The session proxy refuses GitHub repo reads, so no live tree call ran.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-060 AC-1 adapter lookup | Test | verified | `src/scanner/test/ecosystems.test.mjs:10` maps the npm name. `:17` gives no adapter for an unknown name. |
| REQ-060 AC-2 check filter | Test | verified | `src/scanner/test/ecosystems.test.mjs:41` skips a check for another ecosystem. `:61` holds every shipped check to npm. |
| REQ-060 AC-3 stable scores | Clean-clone suite | verified | The 1183 tests of the 0.13.0 baseline pass unchanged inside the 1226-test run. |
| REQ-061 AC-1 monorepo folder | CLI | verified | The scan listed 3 lockfiles: 2 scanned and `packages/api` skipped with `invalid lockfile: lockfile is not valid JSON`. |
| REQ-061 AC-2 GitHub tree | Test | not-verifiable live | The proxy refuses GitHub repo reads. `src/scanner/test/scan.test.mjs:1744` counts 1 tree call and 1 contents call per lockfile on a fake API. |
| REQ-061 AC-3 bounds | Test | verified | `src/scanner/test/lockfile-search.test.mjs:32` caps at 100. `src/scanner/test/scan.test.mjs:1757` records a truncated tree. |
| REQ-062 AC-1 workspace dependency | CLI | verified | Workspace dependency `debug` 2.6.9 read `direct: true`. Its nested `ms` 2.0.0 read `direct: false`. |
| REQ-062 AC-2 hoisted copy only | Test | verified | `src/scanner/test/lockfile.test.mjs:732` and `:760` cover the nested and hoisted copies. |
| REQ-062 AC-3 no workspaces | CLI and test | verified | The `apps/web` lockfile kept its root rule, and `left-pad` read direct. `src/scanner/test/lockfile.test.mjs:745` covers it. |
| REQ-063 AC-1 broken lockfile | CLI | verified | Exit 4 with `Gate failed: 1 lockfile could not be read`. With `--allow-skips`, exit 0 and a `Note:` line. |
| REQ-063 AC-2 nothing scanned | CLI | verified | The empty folder exited 4 with `Gate failed: no lockfile was scanned`. |
| REQ-063 AC-3 block wins | CLI | verified | The monorepo run held a broken lockfile and 2 blocks, and exited 1. |

## Notes

- Both monorepo blocks are registry-identity hash mismatches. The agent typed those integrity values by hand, so the blocks are the expected result.
- `left-pad` got an unused-dependency warn, judged against its own lockfile.

## Self-corrections

- None in P3. P2 logged 4 review fixes as `Rework:` lines.
