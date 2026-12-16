---
title: "ADR 0075: Maven Central checksums"
summary: "How Maven records compare a SHA-1 jar hash with the Maven Central checksum file."
status: "proposed"
component: "scanner"
version: "0.60.0"
---
# ADR-0075 - Maven Central checksums

**Feature:** 0000080-maven-central-checksums
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-16T21:09:59Z

## Context

ADR-0065 hashes cached Maven and sbt jars with SHA-256 and rejected Maven Central `.sha1` reads because of rate limits. Maven Central publishes only SHA-1 and MD5 files for every jar. The registry-identity check already reads one URL per package for six other ecosystems (ADR-0070). Goal item 1 of the north star asks for the Maven Central comparison.

## Decision

- The jar hasher computes SHA-1 beside SHA-256 in one read. A hash line gains an optional 40-hex SHA-1 field after the SHA-256 field.
- A record with both hashes carries the integrity `sha256-{b64} sha1-{b64}`.
- A Maven Central client reads `https://repo1.maven.org/maven2/{group path}/{artifact}/{version}/{artifact}-{version}.jar.sha1`. It takes the first 40-hex token. A 404 means not found.
- `MAVEN` joins `IDENTITY_ECOSYSTEMS`. The identity check reads Central only for a record with a `sha1-` token, so a Gradle record with only SHA-256 gets no read.
- A SHA-1 that differs blocks at 100 points, as for the other registries.
- The Maven entry of the identity map is the Central client. The reputation map keeps the deps.dev client.
- The glossary gains the term "Maven Central checksum file".

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read `.jar.sha256` files | Maven Central serves them for few artifacts only | Rejected |
| Hash with MD5 too | MD5 is broken for integrity, and SHA-1 is on every artifact | Rejected |
| Read SHA-1 from deps.dev | deps.dev serves no artifact hash for Maven | Rejected |
| Compare only on `--maven` and `--sbt` records | `build.sbt.lock` records hold SHA-1 too and gain the same check | Rejected |

## Consequences

- A tampered cached jar now blocks.
- `build.sbt.lock` records gain the same check.
- Each hashed Maven record costs one more HTTPS read per run.
- A Gradle record with only SHA-256 gets no Maven Central comparison.
