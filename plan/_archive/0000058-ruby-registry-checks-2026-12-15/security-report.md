---
title: "Security Report - 0000058-ruby-registry-checks"
summary: "Security review of the RubyGems client."
---
# Security Report - 0000058-ruby-registry-checks

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted gem name shapes the RubyGems request path | `src/scanner/lib/rubygems-info.mjs` | Low | The client checks the name and version, rejects `/` and `..`, and encodes both. A test checks it |
| S-002 | A private gem name leaks to `rubygems.org` | `src/scanner/lib/rubygems-info.mjs` | Low | The client asks only for gems whose source is `rubygems.org` or unknown. A test checks it |
| S-003 | A token reaches RubyGems | `src/scanner/lib/rubygems-info.mjs` | Low | The client sends no headers. A test asserts no `authorization` header |
| S-004 | A large body exhausts memory | `src/scanner/lib/rubygems-info.mjs` | Low | `readJson` caps each body at 1 MB |

## Risk register cross-check

- R-153: mitigated by the per-run cache.
- R-154: mitigated, as S-001 records.
- R-155: mitigated, as S-002 records.

## Overall

Overall risk: low. No critical or high finding.
