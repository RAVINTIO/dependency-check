---
title: "Verification Report - 0000043-java-maven"
summary: "Acceptance criteria checked by resolving real Maven projects with the local Maven."
---
# Verification Report - 0000043-java-maven

## Setup

The agent built a two-module Maven project with `log4j-core`, `jackson-databind`, and a `junit` test dependency. It also wrote a project with a missing dependency and a `pom.xml` that is not valid XML. It ran `dependency-check scan --path {dir}`, with and without `--maven`, and no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-088 AC-1 records | CLI run | verified | 7 records from both module trees. The module coordinates gave none |
| REQ-088 AC-2 flags | CLI run | verified | `log4j-core`, `jackson-databind`, and `junit` read direct. `junit` and `hamcrest-core` read dev |
| REQ-088 AC-3 refusal | Test | verified | `maven-tree.test.mjs` names the line and quotes no input |
| REQ-089 AC-1 no flag | CLI run | verified | Without `--maven`: the entry reads skipped with the reason that names `--maven`. Exit 4 |
| REQ-089 AC-2 GitHub mode | Test | verified | `scan.test.mjs` skips the root pom with no contents call |
| REQ-089 AC-3 failure | CLI run | verified | The invalid `pom.xml`: skipped with `Maven resolver failed: exit 1`. Exit 4 |
| NFR-095 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a GitHub-mode scan against a live repo, as the session proxy refuses GitHub API repo reads.
