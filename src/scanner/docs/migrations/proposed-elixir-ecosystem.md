---
title: "Migration proposal: Elixir ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value hex, and the SBOM gains pkg:hex package URLs."
status: "approved"
version: "0.29.0"
---
# Migration proposal - Elixir ecosystem

**Component:** scanner
**Feature:** 0000047-elixir
**Decision:** ADR-0041, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `hex` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `hex` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:hex` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.17.0.
- Old reports stay valid. They hold no `hex` value.
- A reader that filters on `ecosystem` sees Elixir packages apart from other packages.

## Rollback

Remove the Hex adapter. No stored report needs a change.
