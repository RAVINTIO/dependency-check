---
title: "Migration proposal: Maven ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value maven, and the SBOM gains pkg:maven package URLs."
status: "approved"
version: "0.24.0"
---
# Migration proposal - Maven ecosystem

**Component:** scanner
**Feature:** 0000042-java-gradle
**Decision:** ADR-0036, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `maven` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `maven` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:maven` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.13.0.
- Old reports stay valid. They hold no `maven` value.
- A reader that filters on `ecosystem` sees Java packages apart from other packages.

## Rollback

Remove the Maven adapter. No stored report needs a change.
