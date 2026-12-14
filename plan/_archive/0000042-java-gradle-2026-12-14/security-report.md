---
title: "Security Report - 0000042-java-gradle"
summary: "Security review of the Gradle lockfile parser and the Maven purl change."
---
# Security Report - 0000042-java-gradle

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted line causes slow regex matching | `src/scanner/lib/gradle-lock.mjs` `ENTRY` | Low | The pattern is anchored, and its repeat parts split on fixed separators |
| S-002 | An error message leaks lockfile text | `src/scanner/lib/gradle-lock.mjs` | Low | Errors name the line number only |
| S-003 | A crafted name breaks the purl | `src/scanner/lib/sbom.mjs` `purlOf` | Low | Each name part goes through `encodeURIComponent` |
| S-004 | A repo with no lockfile gets no report | `src/scanner/lib/ecosystems.mjs` | Low | Accepted as R-113. The docs name the opt-in setting |

## Risk register cross-check

- R-113: accepted, as S-004 records.
- R-114: accepted. The warning is true, as the lockfile holds no hash.

## Overall

Overall risk: low. No critical or high finding.
