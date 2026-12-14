---
title: "Security Report - 0000047-elixir"
summary: "Security review of the Mix lockfile reader."
---
# Security Report - 0000047-elixir

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted package name reaches the purl or the OSV name | `src/scanner/lib/mix-lock.mjs` | Low | The Hex name must match an atom pattern. The SBOM encodes each purl part |
| S-002 | A crafted line causes slow regex matching | `src/scanner/lib/mix-lock.mjs` | Low | Each pattern is anchored. The entry pattern holds one greedy group with no nested repeat |
| S-003 | An error message leaks lockfile text | `src/scanner/lib/mix-lock.mjs` | Low | Errors name the file only. A test checks this |
| S-004 | A library with no lockfile gets no report | `src/scanner/lib/ecosystems.mjs` | Low | Accepted as R-123. The docs say so |

## Risk register cross-check

- R-123: accepted, as S-004 records.
- R-124: mitigated. A multi-line entry exits 4 and the report names the file.

## Overall

Overall risk: low. No critical or high finding.
