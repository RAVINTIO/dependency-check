---
title: "Migration proposal: Bioconductor ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value bioconductor, and the SBOM gains pkg:bioconductor package URLs."
status: "approved"
version: "0.36.0"
---
# Migration proposal - Bioconductor ecosystem

**Component:** scanner
**Feature:** 0000068-bioconductor-packages
**Decision:** ADR-0049, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `bioconductor` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:bioconductor` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.21.0.
- Old reports stay valid. They hold no `bioconductor` value.
- The lockfile entry for `renv.lock` keeps ecosystem `cran`.

## Rollback

Remove the Bioconductor adapter. No stored report needs a change.
