---
title: "ADR 0058: .NET registry checks"
summary: "How the licence and maintenance checks serve NuGet packages from the deps.dev nuget system."
status: "proposed"
component: "scanner"
version: "0.45.0"
---
# ADR-0058 - .NET registry checks

**Feature:** 0000060-dotnet-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T04:22:39Z

## Context

ADR-0035 reads `packages.lock.json`, and the licence and maintenance checks skip NuGet packages. ADR-0054 added a deps.dev version client for any system.

## Decision

- `releaseInfoClients` gains a deps.dev client for the `nuget` system.
- deps.dev mirrors the NuGet deprecation in `isDeprecated`, so a deprecated package warns with the ADR-0054 reason.
- `LICENCE_ECOSYSTEMS` gains NuGet.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| The NuGet registration API | Gives the same fields, but each read pages through a catalog index | Rejected |

## Consequences

- NuGet packages gain licence and maintenance findings, with one deps.dev read per version per scan.
