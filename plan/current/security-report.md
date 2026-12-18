---
title: "Security Report - 0000085-vex-output"
summary: "Security review of the VEX writer and the shared per-repo file writer."
---
# Security Report - 0000085-vex-output

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A hostile repo name shapes the VEX file path | `src/scanner/lib/repo-files.mjs` `writeRepoFiles` | Low | The name passes through `sbomSlug`, which keeps letters, digits, dots, and hyphens only |
| S-002 | A write replaces an existing file | `src/scanner/lib/repo-files.mjs` `linkFree` | Low | A hard link never replaces a file, so a clash moves the name to a suffix |
| S-003 | Another user reads the file | `src/scanner/lib/repo-files.mjs` | Low | The file gets mode 0600, as the reports do |
| S-004 | An advisory URL from OSV carries hostile text | `src/scanner/lib/vex.mjs` `vulnerabilityOf` | Low | The JSON writer escapes every string, and the report already holds the same URL |

No credential handling, shell call, network call, or new dependency.

## Risk register cross-check

- R-205: mitigated, as the detail text names the missing reachability analysis.
- R-206: mitigated, as S-003 states and the builder reads only report fields.

## Overall

Overall risk: low. No critical or high finding.
