---
title: "Security Report - 0000044-swift"
summary: "Security review of the SwiftPM lockfile parser."
---
# Security Report - 0000044-swift

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted URL reaches the purl or the OSV name | `src/scanner/lib/swift-resolved.mjs` `swiftUrlName` | Low | The name must match a host and path pattern. The purl encodes each part |
| S-002 | A crafted line causes slow regex matching | `src/scanner/lib/swift-resolved.mjs` | Low | Each pattern is anchored with no nested repeat |
| S-003 | An error message leaks lockfile text | `src/scanner/lib/swift-resolved.mjs` | Low | Errors name the file only. The version reads through `Number` |
| S-004 | A library with no lockfile gets no report | `src/scanner/lib/ecosystems.mjs` | Low | Accepted as R-117. The docs say so |

## Risk register cross-check

- R-117: accepted, as S-004 records.
- R-118: mitigated. The query uses lowercase, and the fix check matches without case.

## Overall

Overall risk: low. No critical or high finding.
