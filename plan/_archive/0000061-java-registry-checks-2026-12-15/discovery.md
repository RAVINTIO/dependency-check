---
title: "Discovery - 0000061-java-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000061-java-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000060-dotnet-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #52) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.45.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0036 (Gradle adapter), ADR-0037 (Maven resolver), ADR-0045 (C++ checks), ADR-0053 (PyPI checks), ADR-0054 (Java checks).
- Baseline: clean-clone `npm test`, 1490 passed, 0 failed.
- Backlog: this row closes entry 0000056.

### deps.dev version data

- `GET https://api.deps.dev/v3/systems/maven/packages/{group:artifact}/versions/{version}` serves Maven packages with no token.
- `com.google.guava:guava` 32.0.0-jre reads `licenses: ["Apache-2.0"]` and a `SOURCE_REPO` link to `https://github.com/google/guava`.
- Maven records from `gradle.lockfile`, `pom.xml` trees, and `build.sbt.lock` all carry `group:artifact` names.

### Gradle verification metadata

- Gradle writes `gradle/verification-metadata.xml` beside the build when dependency verification is on. Each `<component group name version>` holds `<artifact name>` entries with `<sha256 value>` children.
- `gradle.lockfile` records carry no hash today, so each gets an `integrity-missing` warn.
- `readSibling` reads a path in a subfolder, as the Yarn workspace reader does. It marks a missing file with `missing`.
- A companion read that misses gives a note that replaces the lockfile's own note. The Gradle note must stay when the verification file is absent.
