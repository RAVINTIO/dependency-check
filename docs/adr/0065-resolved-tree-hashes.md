---
title: "ADR 0065: Resolved tree hashes"
summary: "How Maven and sbt resolved records take SHA-256 hashes of cached jars."
status: "accepted"
component: "scanner"
version: "0.51.0"
---
# ADR-0065 - Resolved tree hashes

**Feature:** 0000071-resolved-tree-hashes
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T22:54:10Z

## Context

ADR-0037 and ADR-0063 resolve Maven and sbt trees. Their records carry no hash, so each warns on `integrity-missing`. Both resolvers leave jars in a local cache.

## Decision

- After each resolver run, the scanner hashes each cached jar with SHA-256.
- sbt jars come from the Coursier paths on the classpath. Maven jars come from `~/.m2/repository`.
- The resolver appends one `dependency-check-sha256 {name}@{version} {hex}` line per jar. The parsers take each line as the record integrity.
- The hasher reads only `.jar` paths inside a `/maven2/` cache folder or `~/.m2/repository`, at most 5,000 per run.
- A missing jar keeps no hash.
- The glossary gains the term "hash line".

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read `.sha1` files from Maven Central | One request per package, and Maven Central rate-limits | Rejected |
| Run `dependency:resolve` to fetch Maven jars | A second goal that can fail the whole run | Rejected |
| Hash inside the parsers | Parsers would read files, and tests would need a cache | Rejected |

## Consequences

- sbt records always gain hashes, as sbt fetches every jar.
- Maven records gain hashes only for jars an earlier build fetched.

## Revision

Superseded by ADR-0075, which reads the Maven Central `.sha1` files.
