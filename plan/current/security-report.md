---
title: "Security Report - 0000045-dart"
summary: "Security review of the pub lockfile reader."
---
# Security Report - 0000045-dart

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted package name reaches the purl or the OSV name | `src/scanner/lib/pubspec-lock.mjs` | Low | The SBOM encodes each purl part. OSV receives the name as JSON |
| S-002 | A crafted line causes slow regex matching | `src/scanner/lib/pubspec-lock.mjs` | Low | The reader splits on the colon by index. Each pattern is anchored with no nested repeat |
| S-003 | An error message leaks lockfile text | `src/scanner/lib/pubspec-lock.mjs` | Low | Errors name the file only. A test checks this |
| S-004 | A library with no lockfile gets no report | `src/scanner/lib/ecosystems.mjs` | Low | Accepted as R-119. The docs say so |

## Risk register cross-check

- R-119: accepted, as S-004 records.
- R-120: mitigated. A file in another form exits 4 and the report names it.

## Overall

Overall risk: low. No critical or high finding.
