---
title: "Security Report - 0000075-hackage-registry-checks"
summary: "Security review of the Hackage release-data client."
---
# Security Report - 0000075-hackage-registry-checks

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted name or version shapes the Hackage path | `src/scanner/lib/hackage-info.mjs:14` | Low | Both must match strict patterns with no slash or dot-dot |
| S-002 | A large or crafted cabal body | `src/scanner/lib/hackage-info.mjs:55` | Low | The client reads at most 512 KiB and keeps only text fields |
| S-003 | A cabal link points the Scorecard read elsewhere | `src/scanner/lib/hackage-info.mjs` | Low | Only a `github.com/{owner}/{repo}` link counts |

## Risk register cross-check

- R-184: mitigated, as a failed parse gives no deprecation warn.
- R-185: mitigated by the per-scan cache.

## Overall

Overall risk: low. No critical or high finding.
