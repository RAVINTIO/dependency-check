---
title: "ADR 0036: Gradle adapter"
summary: "How the scanner reads gradle.lockfile through a Maven adapter and sets dev flags."
status: "accepted"
component: "scanner"
version: "0.24.0"
---
# ADR-0036 - Gradle adapter

**Feature:** 0000042-java-gradle
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-14T00:06:32Z

## Context

Gradle repos that enable dependency locking hold `gradle.lockfile`, a text file. Each line names `group:artifact:version` and the configurations that use it. It marks no direct dependency and holds no hash.

## Decision

- A Maven adapter with id `maven` reads `gradle.lockfile` with its own line parser. The Maven resolver row reuses this adapter.
- A line whose configurations all start with `test` reads dev. Any other line reads runtime.
- No record reads direct. The lockfile entry notes that the file holds no direct flags.
- The SBOM writes `pkg:maven/group/artifact` URLs.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read direct flags from `build.gradle` | Accurate, but the file is Groovy or Kotlin code | Rejected |
| Read hashes from `gradle/verification-metadata.xml` | Strong hashes, but the file sits apart from each lockfile | Deferred to the backlog |

## Consequences

- Gradle repos with a lockfile get OSV, hash, and SBOM results.
- Every registry package warns for a missing hash.
