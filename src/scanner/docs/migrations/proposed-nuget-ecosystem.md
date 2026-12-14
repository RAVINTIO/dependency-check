---
title: "Migration proposal: .NET ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value nuget, and the SBOM gains pkg:nuget package URLs."
status: "approved"
version: "0.23.0"
---
# Migration proposal - .NET ecosystem

**Component:** scanner
**Feature:** 0000041-dotnet
**Decision:** ADR-0035, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `nuget` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `nuget` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:nuget` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.12.0.
- Old reports stay valid. They hold no `nuget` value.
- A reader that filters on `ecosystem` sees .NET packages apart from other packages.

## Rollback

Remove the NuGet adapter. No stored report needs a change.
