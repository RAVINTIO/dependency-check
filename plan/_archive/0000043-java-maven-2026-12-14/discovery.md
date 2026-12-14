---
title: "Discovery - 0000043-java-maven"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000043-java-maven

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000042-java-gradle-2026-12-14` |
| Git pre-flight | `feat/0000043-java-maven starts at origin/main (PR #30) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.24.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0036 (Gradle adapter).
- Baseline: clean-clone `npm test`, 1367 passed, 0 failed.
- Backlog: open entries 0000053, 0000055, 0000056, 0000057, 0000058, 0000059, 0000060, 0000061. Decide each one.

### Maven projects

- A `pom.xml` holds version ranges, parents, and imported BOMs. Only the Maven resolver gives the exact tree.
- The local Maven and Java run here. The agent built a two-module project with `log4j-core`, `jackson-databind`, and a `junit` test dependency.
- The dependency plugin `tree` goal, pinned at plugin version 3.8.1, writes one tree per module with `-DoutputFile` and `-DappendOutput=true`.
- Each tree starts with the module coordinates on a line of its own. Each child line reads `group:artifact:type[:classifier]:version:scope`.
- The prefix `+- `, `\- `, `|  `, or three spaces marks each depth level.
- Scope `test` marks a test-only package. Other scopes are `compile`, `runtime`, `provided`, and `system`.
- Running Maven loads the project model. Build extensions in the repo can run code, so the resolver runs only when the person asks for it.
- A GitHub-mode scan has no checkout to run Maven in.
