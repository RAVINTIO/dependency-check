---
title: "Security Report - 0000073-actions-registry-checks"
summary: "Security review of the actions release-data client."
---
# Security Report - 0000073-actions-registry-checks

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted action name shapes the deps.dev request path | `src/scanner/lib/actions-info.mjs:8` | Low | The name must match a strict `owner/repo` pattern. The project client encodes the path |
| S-002 | The repo licence differs from the pinned version | `docs/github-actions.md` | Low | The docs say the licence comes from the default branch |
| S-003 | Workflow names reach deps.dev | `src/scanner/lib/actions-info.mjs` | Low | Action names are public repo names. The client sends no token |

## Risk register cross-check

- R-180: open by design, as S-002 records.
- R-181: mitigated by the shared project client cache.

## Overall

Overall risk: low. No critical or high finding.
