---
title: "ADR 0076: Go and Swift reputation"
summary: "How Go and Swift packages take a reputation check from repo stars and forks."
status: "proposed"
component: "scanner"
version: "0.61.0"
---
# ADR-0076 - Go and Swift reputation

**Feature:** 0000081-go-swift-reputation
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-16T21:18:41Z

## Context

ADR-0073 left Go and Swift out of the reputation check. deps.dev serves no Go dependents and holds no Swift packages. No allowed host serves Go or Swift downloads. deps.dev and GitHub serve repo stars and forks, which show whether anyone uses a repo.

## Decision

- `RegistryStats` gains `stars` and `forks`. A client that reads neither gives null.
- A no-stars rule warns at 5 points on a package 90 days old or less with unknown downloads, unknown dependents, 0 stars, and 0 forks.
- Go reads its earliest publish time from deps.dev. A young module on `github.com` then reads the deps.dev project for stars and forks.
- Swift reads the GitHub repo for its creation time, stars, and forks. The read carries the scan token when the owner sets one.
- The Go client takes the repo from the first two path parts after `github.com`.
- The glossary gains the term "no-stars rule".

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Go module proxy version times | Needs a list call and one info call per version, and deps.dev serves the same times in one call | Rejected |
| GitHub for Go stars | Costs a GitHub call per young module, and deps.dev serves the same counts | Rejected |
| deps.dev project for Swift stars | It serves no creation time, so the Swift age stays unknown | Rejected |
| Close the item with a reason | Stars and forks are a served usage signal for both ecosystems | Rejected |

## Consequences

- Go and Swift packages gain a reputation check.
- A new internal Go module with no stars warns at 5 points, below the default threshold.
- Swift reads cost one GitHub call per repo, which counts against the GitHub rate limit.
