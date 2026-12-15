---
title: "ADR 0059: Java registry checks and Gradle hashes"
summary: "How the licence and maintenance checks serve Maven packages, and how Gradle records take verification hashes."
status: "proposed"
component: "scanner"
version: "0.46.0"
---
# ADR-0059 - Java registry checks and Gradle hashes

**Feature:** 0000061-java-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T04:26:46Z

## Context

ADR-0036 reads `gradle.lockfile`, which holds no hash, and ADR-0037 resolves `pom.xml`. The licence and maintenance checks skip Maven packages. ADR-0054 added a deps.dev version client for any system.

## Decision

- `releaseInfoClients` gains a deps.dev client for the `maven` system, keyed by `group:artifact`.
- `LICENCE_ECOSYSTEMS` gains Maven.
- The Maven adapter names `gradle/verification-metadata.xml` as the companion of `gradle.lockfile`, and marks it optional.
- An adapter's `optionalManifest(name)` returns true for a companion whose absence gives no note. A file that exists but does not read still gives a note.
- The reader takes the `sha256` values of each component's `.jar` and `.aar` artifacts. It caps the file at 10 MB and checks each hash length.
- The term "optional companion" enters the glossary.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read POM files from Maven Central | One POM read per package, and licence names need mapping to SPDX | Rejected |
| Hash every artifact, POM files included | The SBOM hash names the jar a build links | Rejected |
| Always note a missing verification file | Replaces the Gradle note on every project without verification | Rejected |

## Consequences

- Maven packages gain licence and maintenance findings, with one deps.dev read per version per scan.
- Gradle projects with dependency verification gain hashes, and lose the `integrity-missing` warns for listed components.
