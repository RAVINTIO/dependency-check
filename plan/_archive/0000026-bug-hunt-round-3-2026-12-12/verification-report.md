---
title: "Verification Report - 0000026-bug-hunt-round-3"
summary: "Each acceptance criterion checked by running the scan against a local stub server, and the CLI against live OSV."
---
# Verification Report - 0000026-bug-hunt-round-3

## What ran

- A probe script started a local HTTP server on a random port. It played OSV, EPSS, and KEV.
- The script called `runScan` on a local lockfile with git, `file:`, bundled, bad-hash, and hashed entries. It stopped the server at the end.
- A second script called `toFinding` and `compareVersions` with the criterion inputs.
- The CLI ran `scan --path` on the same lockfile against live OSV, EPSS, and KEV. It exited 0.
- No GitHub token was used.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-017 AC-1 points and score | `decide` with -50, NaN, "15", 110, and 30 | verified | The score read 100 with `warn`. Points 10.3 and 9.6 gave 19 with `allow`. |
| REQ-017 AC-2 failed checks | `runScan` with a throwing check, a throwing `prepare`, and a check that returns `[null]` | verified | Each package got one `warn` worth 20 per failed check, each naming its check. The scan finished. |
| REQ-017 AC-3 integrity and threshold | `runScan` with threshold `null`, then the default | verified | `null` raised `RangeError`. Git, `file:`, and bundled entries got `info` worth 0. The `garbage` entry got `warn` worth 20. |
| REQ-018 AC-1 labels and withdrawn records | `runScan` and `toFinding` | verified | `" CRITICAL"` gave `block` 60. `"HIGH "` gave `warn` 40. The withdrawn CRITICAL record gave no finding. |
| REQ-018 AC-2 fix range | `runScan` with ranges 0 to 2.0.0, and 1.5.0 to 1.6.0 with events out of order | verified | The fix read 2.0.0 with `breakingFix` true. |
| REQ-018 AC-3 versions, points, and text | `compareVersions` and `toFinding` | verified | Both pairs compared as unequal. KEV with EPSS 0.9 gave `block` 100. EPSS 0.09999999999999999 read `EPSS 0.09.` |
| NFR-019 a failed check never ends the scan | `runScan` | verified | Same run as REQ-017 AC-2. |
| NFR-020 scores fit the contract | `decide` and `runScan` | verified | Every score in both runs was an integer from 0 to 100. |
| CLI live run | `scan --path` against live feeds | verified | Exit 0. The report held the same integrity decisions as the stub run. |
