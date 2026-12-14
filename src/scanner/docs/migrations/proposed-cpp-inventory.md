---
title: "Migration proposal: C++ inventory"
summary: "An additive change to the scan report schema. The ecosystem field gains conan and vcpkg, and findings gain a not-assessed check id."
status: "approved"
version: "0.33.0"
---
# Migration proposal - C++ inventory

**Component:** scanner
**Feature:** 0000051-cpp-inventory
**Decision:** ADR-0045, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the values `conan` and `vcpkg` |
| lockfile entry | ecosystem | string | unchanged | Gains the values `conan` and `vcpkg` |
| finding | checkId | string | unchanged | Gains the value `vulnerability-not-assessed` |
| SBOM component | purl | string | unchanged | Gains the types `pkg:conan` and `pkg:generic` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.20.0.
- Old reports stay valid. They hold none of these values.
- A reader that filters on `ecosystem` sees C++ packages apart from other packages.

## Rollback

Remove the Conan and vcpkg adapters and the not-assessed check. No stored report needs a change.
