---
title: "Security Report - 0000041-dotnet"
summary: "Security review of the NuGet lockfile parser."
---
# Security Report - 0000041-dotnet

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted key reaches an object prototype | `src/scanner/lib/nuget-lock.mjs` | Low | Records sit in a `Map`. `JSON.parse` makes `__proto__` an own key |
| S-002 | An error message leaks lockfile text | `src/scanner/lib/nuget-lock.mjs` | Low | Errors name the file only. The version reads through `Number` |
| S-003 | A crafted `contentHash` reaches the SBOM | `src/scanner/lib/nuget-lock.mjs` | Low | Only an 88-character base64 digest becomes a hash |
| S-004 | A repo with no lockfile gets no report | `src/scanner/lib/ecosystems.mjs` | Low | Accepted as R-111. The docs name the opt-in setting |

## Risk register cross-check

- R-111: accepted, as S-004 records.
- R-112: accepted. Every package reads runtime, the strict side.

## Overall

Overall risk: low. No critical or high finding.
