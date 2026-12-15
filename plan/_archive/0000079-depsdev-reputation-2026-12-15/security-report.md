---
title: "Security Report - 0000079-depsdev-reputation"
summary: "Security review of the deps.dev stats client."
---
# Security Report - 0000079-depsdev-reputation

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted name or version shapes the deps.dev path | `src/scanner/lib/registry-data.mjs:434` | Low | The client encodes each part and caps its length |
| S-002 | A private PyPI or Maven name reaches deps.dev | `src/scanner/lib/registry-data.mjs:434` | Low | The deps.dev licence client already sends the same names (ADR-0054) |
| S-003 | A large deps.dev body | `src/scanner/lib/registry-data.mjs:31` | Low | Each read stops at 8 MiB |

## Risk register cross-check

- R-192: mitigated, as a 404 gives no finding.
- R-193: mitigated, as the warn carries 5 points only.

## Overall

Overall risk: low. No critical or high finding.
