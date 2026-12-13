---
title: "Migration proposal: lockfile paths and ecosystems"
summary: "An additive change to the scan report schema. Repo entries gain lockfiles, packages gain ecosystem and lockfile, and the summary gains unreadLockfiles."
status: "approved"
version: "0.14.0"
---
# Migration proposal - lockfile paths and ecosystems

**Component:** scanner
**Feature:** 0000034-ecosystem-adapters
**Decision:** ADR-0026, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| repo entry | lockfiles | array | no, empty when the repo has none | Each item holds `path`, `ecosystem`, `status`, and `reason` on a skip. A `**` path, such as `**/package-lock.json`, stands for lockfiles a failed or partial search could not reach |
| package | ecosystem | string | no | The adapter id, such as `npm` |
| package | lockfile | string | no | The lockfile path from the repo root, such as `packages/api/package-lock.json` |
| summary | unreadLockfiles | integer | no | The count of lockfile entries that read `skipped` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.5.0.
- Old reports stay valid. They hold none of these fields.
- A reader that ignores unknown fields reads the reports unchanged.
- A repo with one root lockfile keeps its packages, scores, and decisions.

## Rollback

Stop writing the fields. No stored report needs a change.
