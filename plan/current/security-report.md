---
title: "Security Report - 0000064-dart-registry-checks"
summary: "Security review of the pub.dev release-data client."
---
# Security Report - 0000064-dart-registry-checks

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted package name shapes the pub.dev request path | `src/scanner/lib/pub-info.mjs:15` | Low | The client takes only lowercase letters, digits, and underscores, and encodes the name |
| S-002 | A token reaches pub.dev | `src/scanner/lib/pub-info.mjs` | Low | The client sends no headers |
| S-003 | A large pub.dev body exhausts memory | `src/scanner/lib/pub-info.mjs:10` | Low | `readJson` caps each body at 10 MB |
| S-004 | A private-host package takes pub.dev data of the same name | `src/scanner/lib/pub-info.mjs` | Low | Not mitigated in code. The Dart doc states the behaviour |

## Risk register cross-check

- R-166: mitigated, as S-001 records.
- R-167: open by design, as S-004 records.
- R-168: open by design. The docs state that the tags describe the latest version.

## Overall

Overall risk: low. No critical or high finding.
