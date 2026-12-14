---
title: "ADR 0035: .NET adapter"
summary: "How the scanner reads packages.lock.json across target frameworks and sets direct flags."
status: "accepted"
component: "scanner"
version: "0.23.0"
---
# ADR-0035 - .NET adapter

**Feature:** 0000041-dotnet
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-14T00:00:20Z

## Context

.NET repos that opt in hold `packages.lock.json`, a JSON file. It lists packages under each target framework, with a type, a resolved version, and a SHA-512 `contentHash`. NuGet names ignore case.

## Decision

- A NuGet adapter with id `nuget` reads `packages.lock.json` versions 1 and 2 with `JSON.parse`.
- A package name and version gives one record across every framework key. Names merge without case.
- A `Direct` entry under any framework reads direct. A `Project` entry gives no record.
- Each `contentHash` becomes an SRI `sha512-` integrity.
- The fix check matches NuGet names without case.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| One record per framework | Exact, but repeats each advisory per framework | Rejected |
| Resolve `.csproj` ranges with no lockfile | Covers more repos, but needs the NuGet resolver | Rejected |

## Consequences

- .NET repos with a lockfile get OSV, hash, and SBOM results.
- A .NET repo with no lockfile gets no report.
