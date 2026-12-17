---
title: "Security Report - 0000083-cran-direct"
summary: "Security review of CRAN DESCRIPTION reads."
---
# Security Report - 0000083-cran-direct

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted R name shapes the CRAN path | `src/scanner/lib/cran-info.mjs:100` | Low | The existing name and version patterns gate every read, and a record with `resolved` gets no read |
| S-002 | A private R package name reaches CRAN | `src/scanner/lib/cran-info.mjs:100` | Low | renv marks private sources with `resolved`, which skips the read. Names already reached the r-hub mirror |
| S-003 | A large DESCRIPTION body | `src/scanner/lib/cran-info.mjs` `read` | Low | Each read stops at 256 KiB |
| S-004 | A CRAN 404 marks a live package as archived | `src/scanner/lib/cran-info.mjs:159` | Low | The flag needs the mirror to serve the version too, and it adds a warn, never a block |

No credential handling, shell call, or new dependency.

## Risk register cross-check

- R-201: mitigated, as S-004 states.
- R-202: mitigated, as each name reads CRAN once and a failure falls back to the mirror.

## Overall

Overall risk: low. No critical or high finding.
