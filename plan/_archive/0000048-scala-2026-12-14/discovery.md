---
title: "Discovery - 0000048-scala"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000048-scala

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000047-elixir-2026-12-14` |
| Git pre-flight | `feat/0000048-scala starts at origin/main (PR #35) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.29.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0036 (Gradle lockfile), ADR-0037 (Maven resolver).
- Baseline: clean-clone `npm test`, 1399 passed, 0 failed.
- Backlog: open entries 0000053 and 0000055 to 0000066. Decide each one.

### sbt lockfiles

- sbt holds no lockfile of its own. The `sbt-dependency-lock` plugin writes `build.sbt.lock` with `sbt dependencyLockWrite`.
- The plugin source (version 1.5.1, from Maven Central) shows the format. It is JSON with `lockVersion` 1, `configurations`, and `dependencies`.
- Each dependency holds `org`, `name`, `version`, `artifacts`, and `configurations`. Each artifact holds a `name` and a `sha1:` hex `hash`.
- The list holds every resolved module, transitive ones included. It marks no direct dependency.
- Scala libraries live on Maven Central with a Scala suffix, such as `org.typelevel:cats-core_2.13`. OSV names them in the `Maven` ecosystem.
- This session has no `sbt` program, so the agent cannot run an sbt resolver here.
