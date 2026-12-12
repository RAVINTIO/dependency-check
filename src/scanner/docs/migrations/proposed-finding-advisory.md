---
title: "Migration proposal: optional advisory object on findings"
summary: "An additive change to the scan report schema. Findings may hold an advisory object."
status: "approved"
version: "0.1.0"
---
# Migration proposal - optional advisory object on findings

**Component:** scanner
**Feature:** 0000002-known-vulnerabilities
**Decision:** ADR-0006, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| finding | advisory | object | yes, may be absent | `{ id, aliases, severity, fixedIn, url }` |

## Compatibility

- `schemaVersion` stays 1.
- Old reports stay valid. They hold no `advisory` field.
- A reader that ignores unknown fields reads new reports unchanged.

## Rollback

Stop writing the field. No stored report needs a change.
