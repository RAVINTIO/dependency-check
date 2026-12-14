---
title: "Discovery - 0000042-java-gradle"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000042-java-gradle

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000041-dotnet-2026-12-14` |
| Git pre-flight | `feat/0000042-java-gradle starts at origin/main (PR #29) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.23.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0035 (.NET adapter).
- Baseline: clean-clone `npm test`, 1362 passed, 0 failed.
- Backlog: open entries 0000053, 0000055, 0000056, 0000057, 0000058, 0000059, 0000060. Decide each one.

### Gradle lockfiles

- No public sample turned up through raw URLs. The agent built one with the local Gradle and `--write-locks`.
- The sample names `jackson-databind`, `log4j-core`, and a `junit` test dependency.
- The file is text. Lines that start with `#` are comments.
- Each line reads `group:artifact:version=configuration,...`. One `empty=` line names configurations with no dependency.
- Test-only entries name only `test*` configurations, such as `testRuntimeClasspath`.
- The file marks no direct dependency and holds no hash. `build.gradle` is code, so the scanner cannot read it.
- OSV names the ecosystem `Maven` and the package `group:artifact`. log4j-core 2.14.1 gets 8 advisories.
- The purl reads `pkg:maven/group/artifact@version`.
