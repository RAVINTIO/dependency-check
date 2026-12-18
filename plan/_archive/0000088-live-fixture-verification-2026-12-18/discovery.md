---
title: "Discovery - 0000088-live-fixture-verification"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000088-live-fixture-verification

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000087-parallel-registry-reads-2026-12-18` |
| Git pre-flight | `the branch starts at origin/main (PR #78) plus the record and start commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.67.0`.
- Constraining ADRs: ADR-0076 (Go and Swift reputation), ADR-0079 (a blocked source closes with a reason).
- Baseline: clean-clone `npm test`, 1576 passed, 0 failed.
- Backlog: none open. This row comes from goal item 1.
- Repo instructions: none.

### Live sources

- `api.deps.dev` answers live from this session. `github.com/spf13/cobra` gave 2013 publish times, 45015 stars, and 3656 forks.
- `api.github.com` answers 403 for any repo outside this session's scope. `add_repo` for `apple/swift-argument-parser` gave anonymous git reads only, with no API access.
- The Go and Swift reputation tests use hand-written bodies. No test replays a live body.
