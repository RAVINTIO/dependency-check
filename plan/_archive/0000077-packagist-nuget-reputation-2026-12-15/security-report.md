---
title: "Security Report - 0000077-packagist-nuget-reputation"
summary: "Security review of the Packagist and NuGet registry clients."
---
# Security Report - 0000077-packagist-nuget-reputation

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted name shapes the registry path | `src/scanner/lib/registry-data.mjs:176` | Low | The client encodes each name into the path |
| S-002 | A private Composer package name reaches Packagist | `src/scanner/lib/registry-data.mjs:267` | Low | Only entries whose `notification-url` names packagist.org get a request |
| S-003 | A private NuGet package name reaches nuget.org | `src/scanner/lib/registry-data.mjs` | Low | The deps.dev licence client already sends the same names. The docs name it (R-189) |
| S-004 | A large registry body | `src/scanner/lib/registry-data.mjs:25` | Low | Each read stops at 8 MiB |

## Risk register cross-check

- R-188: mitigated, as a version that does not parse gives an `info` finding.
- R-189: accepted at low impact, as stated above.

## Overall

Overall risk: low. No critical or high finding.
