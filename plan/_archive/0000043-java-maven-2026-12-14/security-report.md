---
title: "Security Report - 0000043-java-maven"
summary: "Security review of the Maven resolver run and the tree parser."
---
# Security Report - 0000043-java-maven

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | Maven runs build extensions from the scanned repo | `src/scanner/lib/maven-tree.mjs` `createMavenResolver` | Medium | Opt-in only through `--maven`. The docs and usage table name the risk. Accepted as R-115 |
| S-002 | A crafted path or argument reaches a shell | `src/scanner/lib/maven-tree.mjs` | Low | `execFile` runs with no shell. Every argument is fixed, and the output path comes from `mkdtemp` |
| S-003 | A hung resolver stalls the scan | `src/scanner/lib/maven-tree.mjs` | Low | `execFile` stops the run after 600 seconds, and the entry skips with the cause |
| S-004 | A missing dependency POM hides its subtree | `src/scanner/lib/maven-tree.mjs` | Low | The package still gets a record and its checks. The docs name the gap |
| S-005 | An error message leaks tree text | `src/scanner/lib/maven-tree.mjs` `parseMavenTree` | Low | Errors name the line number only |

## Risk register cross-check

- R-115: mitigated by the opt-in flag, as S-001 records.
- R-116: accepted. The docs say the root project must list every module.

## Overall

Overall risk: low. No critical or high finding. S-001 stays medium, and the person opts in to it.
