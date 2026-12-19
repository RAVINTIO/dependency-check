---
title: "ADR 0089: Swift deps.dev fallback"
summary: "How the Swift stats client falls back to deps.dev, and how live deps.dev reads become replay fixtures."
status: "accepted"
component: "scanner"
version: "0.72.0"
---
# ADR-0089 - Swift deps.dev fallback

**Feature:** 0000094-swift-live-fixtures
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-19T12:29:41Z

## Context

ADR-0084 closed the Swift live fixtures with a reason: this session can't read the GitHub API. Goal item 3 now asks for live Swift reads from a reachable source. deps.dev answers live with `starsCount` and `forksCount` for Swift repos. It also lists each GitHub repo it knows as a Go module, with publish times.

## Decision

- `createSwiftStatsClient` reads GitHub first, as ADR-0076 sets. A GitHub answer, or a 404, sends no deps.dev read.
- When the GitHub read throws, the client reads `/v3/systems/go/packages/{repo}` and `/v3/projects/{repo}` on deps.dev. The earliest `publishedAt` stands in for the creation time.
- When deps.dev has no publish time or fails, the GitHub error stands.
- `test/fixtures/live/record-swift.mjs` records live deps.dev reads for three Swift repos. `swift-live-fixtures.test.mjs` replays them offline.
- This ADR supersedes the Swift part of ADR-0084.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Replace GitHub with deps.dev | deps.dev gives a later time than the repo creation, such as 2021 for a 2014 repo | Rejected |
| Read the first commit with git | A clone per repo costs far more than one API read | Rejected |
| Keep the reason close of ADR-0084 | Goal item 3 asks for a reachable source, and deps.dev is one | Rejected |

## Consequences

- Positive: a scan with no GitHub API access keeps Swift stars, forks, and an age.
- Positive: live Swift reads now back the tests.
- Negative: the fallback age can be later than the repo creation, so an old repo can read as young.
