---
title: "Verification Report - 0000062-maven-github-mode"
summary: "Acceptance criteria checked by a GitHub-mode scan that ran the real Maven resolver on an extracted archive."
---
# Verification Report - 0000062-maven-github-mode

## Setup

The session proxy refuses GitHub API repo reads, so the agent served the GitHub API from the test fake. The fake served one repo with a root `pom.xml` and its archive. The scan ran the real `createMavenResolver` with the local `mvn` and its cached plugin.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-117 AC-1 resolve | Real resolver run | verified | `mvn` resolved the extracted pom. Records: `junit:junit@4.12` and `org.hamcrest:hamcrest-core@1.3`. The lockfile reads `scanned` |
| REQ-117 AC-2 one fetch | Real resolver run and test | verified | One tarball call per repo |
| REQ-117 AC-3 no flag | Test | verified | The pom skips with the `--maven` reason |
| REQ-118 AC-1 extract | Test | verified | Files land under the target folder with their bytes |
| REQ-118 AC-2 escape | Test | verified | A `../evil.txt` entry wrote nothing, and the extract gave the outside reason |
| REQ-118 AC-3 cleanup | Real resolver run | verified | The scratch folder no longer existed after the scan |
| NFR-123 stability | Test | verified | The full suite passed in a clean clone |
| NFR-124 containment | Test | verified | As in REQ-118 AC-2 and AC-3 |

Not verifiable: a scan against the live GitHub API, as the session proxy refuses GitHub API repo reads.
