---
title: "Migration proposal: Go ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value go, and the SBOM gains pkg:golang package URLs."
status: "approved"
version: "0.19.0"
---
# Migration proposal - Go ecosystem

**Component:** scanner
**Feature:** 0000037-go
**Decision:** ADR-0031, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `go` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `go` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:golang` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.8.0.
- Old reports stay valid. They hold no `go` value.
- A reader that filters on `ecosystem` sees Go packages apart from npm packages.

## Rollback

Remove the Go adapter. No stored report needs a change.
