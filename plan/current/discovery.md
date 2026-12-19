---
title: "Discovery - 0000094-swift-live-fixtures"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000094-swift-live-fixtures

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000093-young-npm-malware-block-2026-12-19` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl starts at origin/main (PR #84) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.71.0`.
- Constraining ADRs: ADR-0076 (Go and Swift reputation), ADR-0084 (live fixture verification).
- Baseline: clean-clone `npm test`, 1606 passed, 0 failed.
- Backlog: 0000095 serves no row of this goal and stays.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Swift sources

- `createSwiftStatsClient` reads only `api.github.com/repos/{owner}/{repo}`. From this session that host answers 403, as ADR-0084 found.
- `api.deps.dev/v3/projects/github.com%2F{owner}%2F{repo}` answers live with `starsCount` and `forksCount` for `apple/swift-nio`.
- deps.dev lists each GitHub repo it knows as a Go module. Its earliest `publishedAt` gave a time for 8 of 8 Swift repos tried, such as 2018-02-28 for `apple/swift-nio`.
- That time can be later than the repo creation. `Alamofire/Alamofire` reads 2021-10-19, though the repo dates from 2014.
- The Go stats client already reads both deps.dev endpoints (ADR-0076).
