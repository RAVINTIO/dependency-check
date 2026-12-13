---
title: "Migration proposal: licence and integrity on the package entry"
summary: "An additive change to the scan report schema. Each package entry gains license and integrity."
status: "approved"
version: "0.12.0"
---
# Migration proposal - licence and integrity on the package entry

**Component:** scanner
**Feature:** 0000011-licence-sbom
**Decision:** ADR-0023, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | license | string | yes | The lockfile licence text, printable and 256 characters at most |
| package entry | integrity | string | yes | The lockfile integrity, as written |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.3.0.
- Old reports stay valid. They hold none of the new fields.
- A reader that ignores unknown fields reads new reports unchanged.

## Rollback

Stop writing the fields. No stored report needs a change.
