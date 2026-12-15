---
title: "Security Report - 0000063-swift-registry-checks"
summary: "Security review of the Swift release-data client over the deps.dev project client."
---
# Security Report - 0000063-swift-registry-checks

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted pin name shapes the deps.dev request path | `src/scanner/lib/swift-info.mjs:8` | Low | The client takes owner and repo only from a `github.com/owner/repo` name. The project client checks both and encodes the path |
| S-002 | A token reaches deps.dev | `src/scanner/lib/depsdev.mjs` | Low | The project client sends only an `Accept` header |
| S-003 | A crafted licence string enters the report | `src/scanner/lib/depsdev.mjs` | Low | The licence check judges it as data, and the reports escape each value |

## Risk register cross-check

- R-164: mitigated, as S-001 records.
- R-165: open by design. The docs state that the licence comes from the repo head.

## Overall

Overall risk: low. No critical or high finding.
