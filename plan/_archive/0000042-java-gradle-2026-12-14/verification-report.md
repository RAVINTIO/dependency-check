---
title: "Verification Report - 0000042-java-gradle"
summary: "Acceptance criteria checked by scanning a real Gradle lockfile."
---
# Verification Report - 0000042-java-gradle

## Setup

No public `gradle.lockfile` sample turned up through raw URLs. The agent built a Gradle project with `jackson-databind`, `log4j-core`, and a `junit` test dependency. Gradle `--write-locks` wrote the lockfile. The agent also wrote a lockfile line with no version. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 records | CLI run | verified | 7 records from 7 dependency lines. The `empty=` line gave none |
| AC-2 flags and note | CLI run | verified | `junit` and `hamcrest-core` read dev. The lockfile entry notes no direct flags |
| AC-3 Java checks | CLI run | verified | `log4j-core` and `jackson-databind` blocked on Maven advisories, exit 1. The SBOM lists `pkg:maven/group/artifact` URLs |
| NFR-094 fail closed | CLI run | verified | Exit 4 with `gradle.lockfile line 1: dependency line is not valid` |
| NFR-093 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
