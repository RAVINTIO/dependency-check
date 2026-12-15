---
title: "Security Report - 0000066-hex-registry-checks"
summary: "Security review of the hex.pm release-data client."
---
# Security Report - 0000066-hex-registry-checks

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted package name shapes the hex.pm request path | `src/scanner/lib/hex-info.mjs:15` | Low | The client takes only a lowercase letter, then letters, digits, and underscores, and encodes the name |
| S-002 | A token reaches hex.pm | `src/scanner/lib/hex-info.mjs` | Low | The client sends no headers |
| S-003 | A large hex.pm body exhausts memory | `src/scanner/lib/hex-info.mjs:10` | Low | `readJson` caps each body at 5 MB |
| S-004 | A private-repo package takes hex.pm data of the same name | `src/scanner/lib/hex-info.mjs` | Low | Not mitigated in code. The Elixir doc states the behaviour |

## Risk register cross-check

- R-169: mitigated, as S-001 records.
- R-170: open by design, as S-004 records.
- R-171: open by design. The docs state that the licence comes from the package.

## Overall

Overall risk: low. No critical or high finding.
