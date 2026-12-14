---
title: "Migration proposal: Haskell ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value hackage, and the SBOM gains pkg:hackage package URLs."
status: "approved"
version: "0.32.0"
---
# Migration proposal - Haskell ecosystem

**Component:** scanner
**Feature:** 0000050-haskell
**Decision:** ADR-0044, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `hackage` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `hackage` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:hackage` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.19.0.
- Old reports stay valid. They hold no `hackage` value.
- A reader that filters on `ecosystem` sees Haskell packages apart from other packages.

## Rollback

Remove the Hackage adapter. No stored report needs a change.
