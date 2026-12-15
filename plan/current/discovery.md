---
title: "Discovery - 0000076-crates-gems-reputation"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000076-crates-gems-reputation

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000075-hackage-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #63) plus the record commit` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.55.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0004 (registry identity), ADR-0022 (reputation), ADR-0055 (Rust checks), ADR-0056 (Ruby checks), ADR-0064 (goal split).
- Baseline: clean-clone `npm test`, 1524 passed, 0 failed.
- Backlog: none open. This row comes from goal item 1.

### Registry data sources

- The crates.io sparse index at `index.crates.io` gives the SHA-256 `cksum` of each crate version. `Cargo.lock` holds the same hash.
- The crates.io API gives the crate creation time, 90 days of daily downloads, and a reverse dependency count. It refuses a request with no user agent.
- The RubyGems versions API gives the SHA-256 of each version and platform. A `Gemfile.lock` `CHECKSUMS` section holds the same hash.
- RubyGems serves total downloads only, with no time series, so the spike and unused rules have no input.
- The registry identity and reputation checks serve npm only.
