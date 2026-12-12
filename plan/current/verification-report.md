---
title: "Verification Report - 0000024-bug-hunt-round-1"
summary: "Each acceptance criterion checked by running the CLI on odd lockfiles and the check on odd advisory records."
---
# Verification Report - 0000024-bug-hunt-round-1

## What ran

- The CLI ran from the working tree with `scan --path` on Node.js 22.23.5, once per scratch folder.
- The folders held odd lockfiles: a BOM, a `lockfileVersion` of 2.5, a top-level array, a `packages` array, odd keys, and duplicates.
- Other folders held a directory, a FIFO, a sparse 50,000,001-byte file, and a 1,000-character escape value.
- A script ran the check's `prepare` and `run` steps with stub clients on three odd OSV records.
- A live scan of jquery 3.4.1 and lodash 4.17.20 ran against OSV, EPSS, and KEV with `NODE_USE_ENV_PROXY=1`.
- No GitHub token was used. Nothing needed a teardown.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-011 AC-1 shapes and versions | CLI, JSON inspected | verified | The BOM file scanned ms 2.1.3. Version 2.5 gave `lockfile version is not an integer`. The array gave `lockfile is not a JSON object`. The `packages` array gave `lockfile packages is not an object`. |
| REQ-011 AC-2 paths and names | CLI, JSON inspected | verified | Only the workspace copy of `a` appeared, at depth 1 with `direct` false. |
| REQ-011 AC-3 duplicates merge | CLI, JSON inspected | verified | One `a@1.0.0` entry at depth 1, `direct` true, `dev` false. |
| REQ-012 AC-1 odd local files | CLI on a directory and a FIFO | verified | Each repo was skipped with `package-lock.json is not a file`. Each command exited 0 within the 60-second limit. |
| REQ-012 AC-2 oversized files | CLI on a sparse file, test for GitHub | verified locally, GitHub unverified (docs only) | The local repo was skipped with `lockfile is larger than 50000000 bytes`. No token is available for GitHub. Tests at `src/scanner/test/github.test.mjs:290` and `src/scanner/test/scan.test.mjs:646` cover it. |
| REQ-012 AC-3 safe reasons | CLI on the escape value | verified | The reason reads `lockfile version is a string, not an integer`, with no quoted text and no control character. |
| REQ-013 AC-1 odd CWE and affected shapes | Script through `prepare` and `run` | verified | All three records gave `warn` at 40 points. None threw, and none counted as malware. |
| REQ-013 AC-2 EPSS text and KEV flag | Script through `toFinding`, then `prepare` and `run` | verified | Scores 0.29, 0.57, and 0.58 showed as written. A repo with no CVE got `kev` false, with 0 feed calls. |
| REQ-013 AC-3 breaking fix under 0.0 | Script through `prepare` and `run` | verified | 0.0.3 with a fix in 0.0.4 gave `breakingFix` true and the text `a breaking upgrade`. |
| NFR-013 odd input never ends the scan | CLI runs above | verified | Every odd folder exited 0 with a report. |
| NFR-014 safe reasons | CLI run above | verified | Every reason stayed under 80 characters with no control character. |
| NFR-015 bounded reads | Test | unverified (docs only) | A streamed GitHub body needs a token. The test at `src/scanner/test/github.test.mjs:318` counts the bytes pulled. |

## Other observations

- The live scan still blocked jquery through KEV and showed EPSS 0.87 and 0.68. lodash stayed at warn.
