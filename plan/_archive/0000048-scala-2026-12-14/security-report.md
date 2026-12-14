---
title: "Security Report - 0000048-scala"
summary: "Security review of the sbt lockfile parser."
---
# Security Report - 0000048-scala

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted org or name reaches the purl or the OSV name | `src/scanner/lib/sbt-lock.mjs` | Low | The SBOM encodes each purl part. OSV receives the name as JSON |
| S-002 | An error message leaks lockfile text | `src/scanner/lib/sbt-lock.mjs` | Low | Errors name the file only. The version reads through `Number`. A test checks this |
| S-003 | SHA-1 is a weak hash | `src/scanner/lib/sbt-lock.mjs` | Low | The plugin writes SHA-1 only. The scanner records it as written and claims no more |
| S-004 | An sbt repo without the plugin gets no report | `src/scanner/lib/ecosystems.mjs` | Medium | Accepted as R-125. The docs say so, and a backlog entry covers a resolver |

## Risk register cross-check

- R-125: accepted, as S-004 records.
- R-126: mitigated. A later format exits 4 and the report names the file.

## Overall

Overall risk: low. No critical or high finding.
