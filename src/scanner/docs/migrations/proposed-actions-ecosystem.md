---
title: "Migration proposal: GitHub Actions ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value actions, and the SBOM gains pkg:githubactions package URLs."
status: "approved"
version: "0.28.0"
---
# Migration proposal - GitHub Actions ecosystem

**Component:** scanner
**Feature:** 0000046-github-actions
**Decision:** ADR-0040, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `actions` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `actions` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:githubactions` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.16.0.
- Old reports stay valid. They hold no `actions` value.
- A reader that filters on `ecosystem` sees actions apart from other packages.

## Rollback

Remove the GitHub Actions adapter. No stored report needs a change.
