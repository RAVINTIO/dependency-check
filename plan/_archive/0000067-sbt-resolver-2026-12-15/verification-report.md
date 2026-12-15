---
title: "Verification Report - 0000067-sbt-resolver"
summary: "Acceptance criteria checked by local CLI scans with a real sbt run."
---
# Verification Report - 0000067-sbt-resolver

## Setup

The agent wrote a scratch sbt project with `log4j:log4j` 1.2.17, a `project/build.properties`, and a module `core/build.sbt`. A wrapper script put the sbt 1.10 launcher on `PATH`. It pointed sbt at the Google Maven Central mirror, as Maven Central answered 429. The scans ran the CLI with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-131 AC-1 resolve | CLI scan with `--sbt` | verified | `build.sbt` scanned with the resolver note. It gave `scala-library` 2.13.14 and `log4j` 1.2.17, and `log4j` got the block decision |
| REQ-131 AC-2 option off | CLI scan | verified | `build.sbt` skipped with "build.sbt needs the sbt resolver: pass --sbt to run it". The exit code read 4 |
| REQ-131 AC-2 lock wins | Test | verified | `findLockfiles` kept `build.sbt.lock` and dropped its `build.sbt` |
| REQ-131 AC-3 missing sbt | Resolver call | verified | With no `sbt` on `PATH`, the resolver gave "sbt resolver not found: sbt is not on PATH" |
| REQ-131 AC-3 failing sbt | Test | verified | A script that exits 3 gave "sbt resolver failed: exit 3" |
| REQ-131 AC-3 module build | CLI scan | verified | `core/build.sbt` gave no entry |
| NFR-145 bounded run | Test | verified | One resolver call per root `build.sbt`. The resolver passes a 600-second timeout |
| NFR-146 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a live run past 600 seconds, as no test project takes that long. The code path matches the Maven resolver.
