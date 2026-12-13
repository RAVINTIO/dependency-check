---
title: "Migration proposal: Ruby ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value gem, and the SBOM gains pkg:gem package URLs."
status: "approved"
version: "0.21.0"
---
# Migration proposal - Ruby ecosystem

**Component:** scanner
**Feature:** 0000039-ruby
**Decision:** ADR-0033, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `gem` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `gem` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:gem` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.10.0.
- Old reports stay valid. They hold no `gem` value.
- A reader that filters on `ecosystem` sees Go packages apart from npm packages.

## Rollback

Remove the RubyGems adapter. No stored report needs a change.
