---
title: "Security Report - 0000046-github-actions"
summary: "Security review of the workflow reader and the versionless OSV match."
---
# Security Report - 0000046-github-actions

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted `uses:` value reaches the purl or the OSV name | `src/scanner/lib/workflow-actions.mjs` | Low | Owner and repo must match GitHub name patterns. The SBOM encodes each purl part |
| S-002 | A crafted line causes slow regex matching | `src/scanner/lib/workflow-actions.mjs` | Low | Each pattern is anchored with no nested repeat |
| S-003 | An error message leaks workflow text | `src/scanner/lib/workflow-actions.mjs` | Low | Errors name the file only. A test checks this |
| S-004 | A name-only OSV query returns advisories for other versions | `src/scanner/lib/checks/known-vulnerability.mjs` `holdsVersion` | Medium | The check keeps only advisories whose range holds the version |
| S-005 | A commit pin with no tag comment matches no advisory | `src/scanner/lib/workflow-actions.mjs` | Medium | Accepted as R-122. The docs say so, and a backlog entry covers commit lookup |

## Risk register cross-check

- R-121: accepted. The docs name the major-tag rule.
- R-122: accepted, as S-005 records.

## Overall

Overall risk: low. No critical or high finding.
