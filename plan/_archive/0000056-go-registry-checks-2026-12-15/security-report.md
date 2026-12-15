---
title: "Security Report - 0000056-go-registry-checks"
summary: "Security review of the deps.dev version client."
---
# Security Report - 0000056-go-registry-checks

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted module path shapes the deps.dev request path | `src/scanner/lib/depsdev-versions.mjs` | Low | The client checks the path and version, rejects `.` and `..` segments, and encodes both. A test checks it |
| S-002 | A large deps.dev body exhausts memory | `src/scanner/lib/depsdev-versions.mjs` | Low | `readJson` caps each body at 2 MB |
| S-003 | A token reaches deps.dev | `src/scanner/lib/depsdev-versions.mjs` | Low | The client sends no headers. A test asserts no `authorization` header |
| S-004 | Licence text reaches the report | `src/scanner/lib/depsdev-versions.mjs` | Low | `cleanLicence` keeps printable text of 256 characters at most |

## Risk register cross-check

- R-149: mitigated by the per-run cache.
- R-150: mitigated, as S-001 records.

## Overall

Overall risk: low. No critical or high finding.
