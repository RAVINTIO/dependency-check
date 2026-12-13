---
title: "Security Report - 0000037-go"
summary: "Security review of the go.mod parser and the Go check rules."
---
# Security Report - 0000037-go

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted line causes slow regex matching | `src/scanner/lib/go-mod.mjs` `MODULE_VERSION` and `REPLACE` | Low | Patterns are anchored, and their repeated classes do not overlap |
| S-002 | Error reasons quote lockfile text into reports | `src/scanner/lib/go-mod.mjs` `directives` and `parseGoMod` | Low | Reasons hold the line number and a fixed message only |
| S-003 | A `replace` to a local folder hides a module from the checks | `src/scanner/lib/go-mod.mjs` `parseGoMod` | Low | Accepted. The folder is the repo's own code, which no registry advisory covers |
| S-004 | Go advisories with no severity read as unknown and warn rather than block | `src/scanner/lib/checks/known-vulnerability.mjs` | Low | Accepted. The fixed severity policy of ADR-0005 applies |

## Risk register cross-check

- R-102: accepted. The doc states the limit.
- R-103: accepted. A wrong fix hint leaves the advisory intact.
- R-104: mitigated, as S-001 records.

## Overall

Overall risk: low. No critical or high finding.
