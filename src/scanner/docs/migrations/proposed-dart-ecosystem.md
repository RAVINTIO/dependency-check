---
title: "Migration proposal: Dart ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value pub, and the SBOM gains pkg:pub package URLs."
status: "approved"
version: "0.27.0"
---
# Migration proposal - Dart ecosystem

**Component:** scanner
**Feature:** 0000045-dart
**Decision:** ADR-0039, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `pub` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `pub` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:pub` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.15.0.
- Old reports stay valid. They hold no `pub` value.
- A reader that filters on `ecosystem` sees Dart packages apart from other packages.

## Rollback

Remove the Pub adapter. No stored report needs a change.
