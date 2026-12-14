---
title: "ADR 0042: sbt lockfile"
summary: "How the scanner reads build.sbt.lock through the Maven adapter."
status: "accepted"
component: "scanner"
version: "0.30.0"
---
# ADR-0042 - sbt lockfile

**Feature:** 0000048-scala
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-14T06:17:48Z

## Context

sbt has no lockfile of its own. The `sbt-dependency-lock` plugin writes `build.sbt.lock`, a JSON list of every resolved module with its configurations and SHA-1 artifact hashes. Scala modules are Maven Central packages, and OSV lists them in the `Maven` ecosystem. This session has no `sbt` program.

## Decision

- The Maven adapter reads `build.sbt.lock` with `lockVersion` 1 as a third lockfile name. Records carry the `maven` ecosystem id.
- Each dependency gives one record named `org:name`. A dependency whose every configuration starts with `test` reads dev.
- The first `sha1:` artifact hash becomes a `sha1-` integrity.
- No record reads direct. The lockfile entry notes this, as for `gradle.lockfile`.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| A separate `sbt` ecosystem id | Clear label, but OSV, purls, and checks are Maven's | Rejected |
| An sbt resolver, like the Maven resolver | Covers repos without the plugin, but no `sbt` program here to test it | Deferred to a backlog entry |

## Consequences

- sbt repos with the plugin get Maven OSV, hash, and SBOM results.
- sbt repos without the plugin get no report.
- The roadmap row named an sbt adapter. The build reads the lockfile through the Maven adapter instead.
