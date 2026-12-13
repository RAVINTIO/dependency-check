---
title: "Migration proposal: PyPI ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value pypi, and the SBOM gains pkg:pypi package URLs."
status: "approved"
version: "0.18.0"
---
# Migration proposal - PyPI ecosystem

**Component:** scanner
**Feature:** 0000036-python
**Decision:** ADR-0030, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `pypi` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `pypi` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:pypi` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.7.0.
- Old reports stay valid. They hold no `pypi` value.
- A reader that filters on `ecosystem` sees PyPI packages apart from npm packages.

## Rollback

Remove the PyPI adapter. No stored report needs a change.
