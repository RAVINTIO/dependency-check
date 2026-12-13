---
title: "Migration proposal: lockfile note"
summary: "An additive change to the scan report schema. Lockfile entries gain an optional note."
status: "approved"
version: "0.15.0"
---
# Migration proposal - lockfile note

**Component:** scanner
**Feature:** 0000035-npm-lockfile-forms
**Decision:** ADR-0027, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| lockfile entry | note | string | absent when no note applies | Names flags the scan could not set, such as `package.json not read: not found` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.6.0.
- Old reports stay valid. They hold no note.
- A reader that ignores unknown fields reads the reports unchanged.
- A v2 or v3 `package-lock.json` never gets a note.

## Rollback

Stop writing the field. No stored report needs a change.
