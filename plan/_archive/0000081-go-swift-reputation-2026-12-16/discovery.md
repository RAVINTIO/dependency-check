---
title: "Discovery - 0000081-go-swift-reputation"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000081-go-swift-reputation

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000080-maven-central-checksums-2026-12-16` |
| Git pre-flight | `the branch starts at origin/main (PR #69) plus the record and start commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.60.0`.
- Constraining ADRs: ADR-0022 (reputation), ADR-0070 (registry-data clients), ADR-0073 (deps.dev reputation), ADR-0074 (roadmap split).
- Baseline: clean-clone `npm test`, 1540 passed, 0 failed.
- Backlog: none open. This row comes from goal item 2.
- Repo instructions: none.

### Go and Swift data sources

- deps.dev serves the publish time of every Go module version at `/v3/systems/go/packages/{name}`. A live read of `github.com/gorilla/mux` gave times back to 2012.
- deps.dev answers `dependents not found` for Go (ADR-0073), and no allowed host serves Go or Swift downloads.
- deps.dev serves `starsCount` and `forksCount` for a GitHub repo at `/v3/projects/github.com%2F{owner}%2F{repo}`. Live reads of `gorilla/mux` and `apple/swift-nio` answered 200.
- deps.dev holds no Swift packages, so it has no Swift publish time. The GitHub repos API serves `created_at`.
- This session cannot reach `api.github.com/repos/apple/swift-nio`: the session proxy limits GitHub to the attached repository. Scans elsewhere reach it with the scan token.
- The Go module proxy serves version times too, but deps.dev serves them in one call and already sits in the run cache.
