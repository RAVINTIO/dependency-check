---
title: "Migration proposal: R ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value cran, and the SBOM gains pkg:cran package URLs."
status: "approved"
version: "0.31.0"
---
# Migration proposal - R ecosystem

**Component:** scanner
**Feature:** 0000049-r
**Decision:** ADR-0043, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `cran` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `cran` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:cran` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.18.0.
- Old reports stay valid. They hold no `cran` value.
- A reader that filters on `ecosystem` sees R packages apart from other packages.

## Rollback

Remove the CRAN adapter. No stored report needs a change.
