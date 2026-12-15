---
title: "Security Report - 0000060-dotnet-registry-checks"
summary: "Security review of the deps.dev nuget client wiring."
---
# Security Report - 0000060-dotnet-registry-checks

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted NuGet name shapes the deps.dev request path | `src/scanner/lib/depsdev-versions.mjs` | Low | The ADR-0054 client checks the name and version and encodes both |
| S-002 | A token reaches deps.dev | `src/scanner/lib/scan.mjs` | Low | `releaseInfoClients` passes no headers. The client sends none |
| S-003 | A large deps.dev body exhausts memory | `src/scanner/lib/depsdev-versions.mjs` | Low | `readJson` caps each body at 2 MB |

## Risk register cross-check

- R-159: mitigated by the per-run cache.
- R-160: mitigated, as S-001 records.

## Overall

Overall risk: low. No critical or high finding.
