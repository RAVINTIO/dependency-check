---
title: "Security Report - 0000074-cran-registry-checks"
summary: "Security review of the R release-data client."
---
# Security Report - 0000074-cran-registry-checks

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted name or version shapes the mirror path | `src/scanner/lib/cran-info.mjs:14` | Low | Both must match strict patterns with no slash or dot-dot |
| S-002 | A large or crafted DESCRIPTION body | `src/scanner/lib/cran-info.mjs:73` | Low | The client reads at most 256 KiB and keeps only text fields |
| S-003 | A DESCRIPTION link points the Scorecard read elsewhere | `src/scanner/lib/cran-info.mjs` | Low | Only a `https://github.com/{owner}/{repo}` link counts |
| S-004 | The Bioconductor licence comes from `devel` | `docs/r-packages.md` | Low | The docs state the source |

## Risk register cross-check

- R-182: open by design, as S-004 records.
- R-183: mitigated, as a missing tag gives no finding.

## Overall

Overall risk: low. No critical or high finding.
