---
title: "Discovery - 0000067-sbt-resolver"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000067-sbt-resolver

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000066-hex-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #56) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.49.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0037 (Maven resolver), ADR-0042 (sbt lock), ADR-0052 (resolver in GitHub mode).
- Baseline: clean-clone `npm test`, 1506 passed, 0 failed.
- Backlog: this row closes entry 0000067.

### sbt

- No `sbt` sits on `PATH`. A launcher sits in the scratchpad, from the sbt GitHub release.
- Maven Central answered 429 to the launcher downloads, as it did for the earlier attempt.
- Google's Maven Central mirror at `maven-central.storage-download.googleapis.com` served every artifact. A `-Dsbt.repository.config` file with `-Dsbt.override.build.repos=true` points sbt at it.
- `sbt --batch "export Runtime/fullClasspath"` prints the classpath. Each jar path from the Coursier cache holds `/maven2/{group path}/{artifact}/{version}/{artifact}-{version}.jar`.
- A test project with `com.typesafe:config:1.4.3` printed `scala-library` 2.13.14 and `config` 1.4.3.
- `--maven` runs the resolver only on request, as a build can run code from the repo. sbt runs `project/*.scala` and repo plugins too.
