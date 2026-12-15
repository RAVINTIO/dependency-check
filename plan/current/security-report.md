---
title: "Security Report - 0000053-yarn-workspace-manifests"
summary: "Security review of the workspace glob matcher and the member reads."
---
# Security Report - 0000053-yarn-workspace-manifests

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A glob reaches a file outside the lockfile folder | `src/scanner/lib/workspaces.mjs` | Medium | Members come only from walk or tree paths below the folder. Paths with `..` or `node_modules` drop out |
| S-002 | A crafted glob causes slow matching | `src/scanner/lib/workspaces.mjs` | Low | The matcher compares segments and builds no regex. The scan keeps at most 100 globs |
| S-003 | A large workspace floods GitHub reads | `src/scanner/lib/scan.mjs` | Medium | Over 500 matches reads no member and keeps the fallback note |
| S-004 | A member name shadows a real package | `src/scanner/lib/workspaces.mjs` | Low | Only names that the repo's own manifests declare drop out |
| S-005 | A note quotes manifest text | `src/scanner/lib/scan.mjs` | Low | The note holds a count only |

## Risk register cross-check

- R-137: mitigated, as S-003 records.
- R-138: mitigated, as S-001 records.

## Overall

Overall risk: low. No critical or high finding.
