---
title: "Migration proposal: PHP ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value composer, and the SBOM gains pkg:composer package URLs."
status: "approved"
version: "0.22.0"
---
# Migration proposal - PHP ecosystem

**Component:** scanner
**Feature:** 0000040-php
**Decision:** ADR-0034, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `composer` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `composer` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:composer` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.11.0.
- Old reports stay valid. They hold no `composer` value.
- A reader that filters on `ecosystem` sees PHP packages apart from other packages.

## Rollback

Remove the Packagist adapter. No stored report needs a change.
