---
title: "Security Report - 0000054-pnpm-11-lockfile"
summary: "Security review of the pnpm 11 mapping."
---
# Security Report - 0000054-pnpm-11-lockfile

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A catalog name such as `__proto__` reaches an inherited value | `src/scanner/lib/pnpm-lock.mjs` `projectVersion` | Low | Catalog maps have no prototype, and the lookup uses an own-key check |
| S-002 | A catalog miss hides a root | `src/scanner/lib/pnpm-lock.mjs` `projectVersion` | Low | The package still scans at full weight, as runtime |

## Risk register cross-check

- R-096: mitigated. An unknown major still fails closed.
- R-097: accepted, as S-002 records.

## Overall

Overall risk: low. No critical or high finding.
