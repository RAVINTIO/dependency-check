---
title: "Security Report - 0000049-r"
summary: "Security review of the renv lockfile parser."
---
# Security Report - 0000049-r

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted remote user or repo reaches the resolved URL | `src/scanner/lib/renv-lock.mjs` | Low | Each part must match a safe name pattern, and the commit must be hex |
| S-002 | An error message leaks lockfile text | `src/scanner/lib/renv-lock.mjs` | Low | Errors name the file only. A test checks this |
| S-003 | No archive hash protects R packages | `src/scanner/lib/score.mjs` | Low | The info finding states it. renv records no archive hash |
| S-004 | A Bioconductor package goes unscanned | `src/scanner/lib/renv-lock.mjs` | Medium | Accepted as R-128. The docs say so, and a backlog entry covers it |

## Risk register cross-check

- R-127: accepted. The docs say so.
- R-128: accepted, as S-004 records.

## Overall

Overall risk: low. No critical or high finding.
