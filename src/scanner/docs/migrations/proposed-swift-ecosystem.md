---
title: "Migration proposal: Swift ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value swift, and the SBOM gains pkg:swift package URLs."
status: "approved"
version: "0.26.0"
---
# Migration proposal - Swift ecosystem

**Component:** scanner
**Feature:** 0000044-swift
**Decision:** ADR-0038, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `swift` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `swift` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:swift` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.14.0.
- Old reports stay valid. They hold no `swift` value.
- A reader that filters on `ecosystem` sees Swift packages apart from other packages.

## Rollback

Remove the SwiftURL adapter. No stored report needs a change.
