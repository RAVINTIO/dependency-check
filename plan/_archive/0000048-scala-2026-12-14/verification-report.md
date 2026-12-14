---
title: "Verification Report - 0000048-scala"
summary: "Acceptance criteria checked by scanning sbt lockfiles."
---
# Verification Report - 0000048-scala

## Setup

No public sample `build.sbt.lock` was reachable through the session proxy. The agent wrote one in the plugin's format, read from the plugin 1.5.1 source on Maven Central. It pins `akka-http-core_2.13` 10.1.10 and a test-only `scalatest_2.13`. It also wrote one with `lockVersion` 2. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 records | CLI run and test | verified | 2 Maven records named `org:name`. `scalatest_2.13` read dev |
| AC-2 hashes and note | Test | verified | `sbt-lock.test.mjs` checks the `sha1-` integrity and the note |
| AC-3 Scala checks | CLI run | verified | `akka-http-core_2.13` 10.1.10 blocked on GHSA-3hw2-h67c-wq66, exit 1. The SBOM lists `pkg:maven` URLs |
| NFR-106 fail closed | CLI run | verified | Exit 4 with `build.sbt.lock lockVersion 2 is not supported` |
| NFR-105 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a scan of a real plugin lockfile, and a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
