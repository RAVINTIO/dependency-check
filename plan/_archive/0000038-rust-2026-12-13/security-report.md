---
title: "Security Report - 0000038-rust"
summary: "Security review of the Cargo lockfile parser and the served-list change."
---
# Security Report - 0000038-rust

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted key reaches an object prototype | `src/scanner/lib/cargo-lock.mjs` through `readToml` | Low | TOML maps have no prototype. The `[metadata]` lookup reads a fixed key form |
| S-002 | A dependency cycle loops the depth walk | `src/scanner/lib/cargo-lock.mjs` `parseCargoLock` | Low | The walk visits each entry once |
| S-003 | A dev-only crate weighs as runtime | `src/scanner/lib/cargo-lock.mjs` | Low | Accepted as R-105. Runtime is the strict side |

## Risk register cross-check

- R-105: accepted, as S-003 records.
- R-106: mitigated. An unknown version fails closed with exit 4.

## Overall

Overall risk: low. No critical or high finding.
