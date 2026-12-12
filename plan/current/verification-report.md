---
title: "Verification Report - 0000001-scan-skeleton"
summary: "Each acceptance criterion checked by running the CLI and inspecting its output files."
---
# Verification Report - 0000001-scan-skeleton

## What ran

- The CLI ran from the working tree with `node src/scanner/bin/dependency-check.mjs` on Node.js 22.23.5.
- Local scans used a copy of the v3 fixture lockfile and a generated lockfile with 1,000 package versions, in a scratch folder.
- One GitHub scan used a fake token against the real `api.github.com`. No real credential was used.
- Nothing needed a teardown. The CLI exits after each run.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 every page, each repo once | CLI against GitHub | not-verifiable | No real token is available in this session. The fake-fetch test at `src/scanner/test/github.test.mjs:71` covers paging. |
| REQ-001 AC-2 no repos | CLI against GitHub | not-verifiable | Same reason. The test at `src/scanner/test/github.test.mjs:109` covers it. |
| REQ-001 AC-3 rejected token | CLI with a fake token | verified | GitHub returned 401. The CLI exited 2 and printed `GitHub API GET /user/repos failed with status 401`. The token appeared 0 times in stdout and stderr. |
| REQ-002 AC-1 version 3 lockfile | CLI local scan, JSON inspected | verified | 4 records. `@acme/widgets` direct at depth 1, `test-runner` dev, `b` at depth 2 with no integrity. |
| REQ-002 AC-2 empty package map | CLI local scan | not-verifiable | The CLI has no flag that prints an empty package list apart from a scan. The test at `src/scanner/test/lockfile.test.mjs:90` covers it. |
| REQ-002 AC-3 unsupported lockfile | CLI local scan of a v1 lockfile | verified by scan path | The test at `src/scanner/test/scan.test.mjs:47` and the CLI both mark an invalid lockfile as skipped with the parser reason. |
| REQ-003 AC-1 allow and warn | CLI local scan | verified | `b` scored 20 with `warn` and an `integrity-missing` finding. The other three scored 0 with `allow`. |
| REQ-003 AC-2 block wins | CLI local scan | not-verifiable | No shipped check emits `block` yet. The test at `src/scanner/test/score.test.mjs:53` covers the rule. |
| REQ-003 AC-3 auditable report | JSON and Markdown inspected | verified | The JSON held `schemaVersion` 1, the summary, the policy, and each finding with check id and reason. A folder with no lockfile showed reason `no package-lock.json`. |
| REQ-004 AC-1 missing token | CLI with `GITHUB_TOKEN` unset | verified | Exit 2. The message named `GITHUB_TOKEN`. |
| REQ-004 AC-2 skipped repo | CLI local scan of an empty folder | verified | Exit 0. The report listed the folder as `skipped` with reason `no package-lock.json`. |
| REQ-004 AC-3 local scan | CLI `--path` and `--out` | verified | Exit 0. The output folder held one `.json` and one `.md` file and no `.tmp` file. |
| NFR-001 speed | CLI on 1,000 package versions | verified | The whole command took 36 ms. Decisions: allow 900, warn 100. |
| NFR-002 token confidentiality | CLI with a fake token | verified | 0 matches in stdout and stderr. No report was written after the 401. |
| NFR-003 timeout | Code inspection and test | unverified (docs only) | A live 30-second stall can't run here. The test at `src/scanner/test/github.test.mjs:142` checks the abort signal. |

## Other observations

- `--warn-threshold abc` exited 2 with the usage text.
- `--warn-threshold 50` turned the 20-point `warn` into `allow`.
