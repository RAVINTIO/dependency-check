---
title: "Verification Report - 0000028-bug-hunt-round-5"
summary: "Each acceptance criterion checked by rerunning the hunter probes and the CLI against the fixed code."
---
# Verification Report - 0000028-bug-hunt-round-5

## What ran

- The hunters' probes ran again. They start a local HTTP server that plays GitHub, OSV, EPSS, and KEV, then call `runScan` and the CLI `main`.
- A probe script called `runScan` on local lockfiles with a key clash and hidden characters.
- The real CLI scanned a folder whose lockfile is a link to itself.
- Each run had no real token, and no repo file changed.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-021 AC-1 late rate limit | CLI `main` with a block in `o/a` and a 429 on `o/b` | verified | Exit 1. The report held `o/a` with 1 block. Stderr named the rate limit and said the report is partial. |
| REQ-021 AC-2 late rate limit with no block | Test, plus the list-level probe | verified | A 429 on the third lockfile wrote 2 repos and exited 3 in `src/scanner/test/cli.test.mjs:661`. A list-level limit exited 3 with no files. |
| REQ-021 AC-3 local open error | CLI with a looped `package-lock.json` | verified | Exit 0, with `skipped local:...: package-lock.json could not be opened (ELOOP)`. |
| REQ-022 AC-1 no version | Test | verified | `src/scanner/test/lockfile.test.mjs:587` refuses the entry and names its path. |
| REQ-022 AC-2 bad name | Hunter probe on the parser | verified | A bad name raised `lockfile entry node_modules/a has a name that is not an npm package name`. |
| REQ-022 AC-3 key clash | `runScan` on entry `a` at `1@2` and entry `a@1` at `2` | verified | The repo skipped with `has a version that is not a plain version`. No OSV query went out. |
| REQ-023 AC-1 per-package 404 | Hunter probe over 2 repos | verified | `foo` got `warn` 20 in both repos. `clean` got `allow` in both. |
| REQ-023 AC-2 one fetch per 404 | Hunter probe over 3 repos | verified | OSV got 1 request for record `A1`. |
| REQ-023 AC-3 cached EPSS | Hunter probe with threshold 50 | verified | `foo` scored 70 and got `warn` in both repos. The second repo also got the `exploit data unavailable` info finding. |
| REQ-024 AC-1 and AC-2 hidden characters | `runScan` reason probe, and tests | verified | A path with 6 hidden characters showed as `node_modules/a??????`. Line separators became spaces in `src/scanner/test/report.test.mjs:379`. |
| NFR-023 one decision per run | Same runs as REQ-023 | verified | 0 differing decisions across repos. |
| NFR-024 linear scan | Hunter performance probe | verified | 20,000 package versions scanned in 1,019 ms and wrote in 63 ms, with 220 MB of memory. |
