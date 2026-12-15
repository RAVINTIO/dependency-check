---
title: "Security Report - 0000076-crates-gems-reputation"
summary: "Security review of the crates.io and RubyGems registry clients."
---
# Security Report - 0000076-crates-gems-reputation

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted name shapes the registry path | `src/scanner/lib/registry-data.mjs:20` | Low | Names must match strict patterns, and the API path encodes them |
| S-002 | The user agent reveals the scanner to crates.io | `src/scanner/lib/registry-data.mjs:13` | Low | It names the tool only, with no user or project detail |
| S-003 | A private crate or gem name reaches a public registry | `src/scanner/lib/checks/registry-identity.mjs:291` | Low | Only records whose source names crates.io or rubygems.org get a request |
| S-004 | A large registry body | `src/scanner/lib/registry-data.mjs` | Low | Each read stops at 8 MiB |

## Risk register cross-check

- R-186: mitigated, as a failed read gives an `info` finding.
- R-187: mitigated, as a missing version gives an `info` finding.

## Overall

Overall risk: low. No critical or high finding.
