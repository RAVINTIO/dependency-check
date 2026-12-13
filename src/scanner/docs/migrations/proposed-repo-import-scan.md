---
title: "Migration proposal: importScan on the repo entry"
summary: "An additive change to the scan report schema. Each scanned repo entry gains importScan."
status: "approved"
version: "0.13.0"
---
# Migration proposal - importScan on the repo entry

**Component:** scanner
**Feature:** 0000012-policy-reachability
**Decision:** ADR-0024, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| repo entry | importScan | object | no on a scanned repo, absent on a skipped one | `status` is `read` or `skipped`. `files` counts the read files. `reason` names the skip |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.4.0.
- Old reports stay valid. They hold no `importScan`.
- A reader that ignores unknown fields reads the reports unchanged.

## Rollback

Stop writing the field. No stored report needs a change.
