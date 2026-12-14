---
title: "Security Report - 0000050-haskell"
summary: "Security review of the cabal freeze and Stack lockfile parsers."
---
# Security Report - 0000050-haskell

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted git URL reaches the resolved field | `src/scanner/lib/hackage-lock.mjs` | Low | The URL must match an HTTPS pattern, and the commit must be hex |
| S-002 | An error message leaks lockfile text | `src/scanner/lib/hackage-lock.mjs` | Low | Errors name the file only. A test checks this |
| S-003 | No archive hash protects Haskell packages | `src/scanner/lib/score.mjs` | Low | The info finding states it |
| S-004 | Stack snapshot packages go unscanned | `src/scanner/lib/hackage-lock.mjs` | Medium | Accepted as R-129. The note and docs say so, and a backlog entry covers it |

## Risk register cross-check

- R-129: accepted, as S-004 records.
- R-130: mitigated. The scan exits 4 and names the file.

## Overall

Overall risk: low. No critical or high finding.
