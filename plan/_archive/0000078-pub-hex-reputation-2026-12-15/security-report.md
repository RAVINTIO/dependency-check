---
title: "Security Report - 0000078-pub-hex-reputation"
summary: "Security review of the pub.dev and hex.pm registry clients."
---
# Security Report - 0000078-pub-hex-reputation

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted name or version shapes the registry path | `src/scanner/lib/registry-data.mjs:386` | Low | Names must match strict patterns, and the client encodes each version |
| S-002 | A private package name reaches a public registry | `src/scanner/lib/registry-data.mjs:357` | Low | Only records with no `resolved` value get a request, as ADR-0066 marks private records |
| S-003 | A large registry body | `src/scanner/lib/registry-data.mjs:29` | Low | Each read stops at 8 MiB |

## Risk register cross-check

- R-190: mitigated, as a missing field gives no reputation finding.
- R-191: mitigated, as the rule acts only on a zero count.

## Overall

Overall risk: low. No critical or high finding.
