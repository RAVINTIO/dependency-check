---
title: "Verification Report - 0000071-resolved-tree-hashes"
summary: "Acceptance criteria checked by local CLI scans with real sbt and Maven runs."
---
# Verification Report - 0000071-resolved-tree-hashes

## Setup

The agent reused the sbt project of row 0000067, with the sbt wrapper on `PATH`. It also wrote a Maven project with `commons-codec` 1.17.0, whose jar sat in `~/.m2/repository`. Both scans ran with `--no-public-lookup` and no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-132 AC-1 sbt | CLI scan with `--sbt` | verified | `log4j` 1.2.17 carried `sha256-HTFpZEVp...`, which matches `sha256sum` of the cached jar (`1d316964...`). No `integrity-missing` finding |
| REQ-132 AC-2 Maven | CLI scan with `--maven` | verified | `commons-codec` 1.17.0 carried a SHA-256 integrity |
| REQ-132 AC-3 missing jar | Test | verified | A jar missing from the cache gave no hash line, and its record kept no hash |
| NFR-147 no network | Test | verified | The hasher reads files only. The tests pass no fetch |
| NFR-148 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: none.
