---
title: "Security Report - 0000084-sarif-output"
summary: "Security review of the SARIF writer."
---
# Security Report - 0000084-sarif-output

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A hostile repo name shapes the SARIF file path | `src/scanner/lib/sarif.mjs` `writeSarifs` | Low | The name passes through `sbomSlug`, which keeps letters, digits, dots, and hyphens only |
| S-002 | A write replaces an existing file | `src/scanner/lib/sarif.mjs` `linkFree` | Low | A hard link never replaces a file, so a clash moves the name to a suffix |
| S-003 | Another user reads the file | `src/scanner/lib/sarif.mjs` | Low | The file gets mode 0600, as the reports do |
| S-004 | The file leaks data the report does not hold | `src/scanner/lib/sarif.mjs` `buildSarif` | Low | The builder reads only report fields. The token never reaches the report |

No credential handling, shell call, network call, or new dependency.

## Risk register cross-check

- R-203: mitigated, as info findings give no result.
- R-204: mitigated, as S-003 and S-004 state.

## Overall

Overall risk: low. No critical or high finding.
