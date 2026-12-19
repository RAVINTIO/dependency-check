---
title: "ADR 0084: Live fixture verification"
summary: "How live deps.dev Go reads become replay fixtures, and why Swift closes with a reason."
status: "accepted"
component: "scanner"
version: "0.68.0"
---
# ADR-0084 - Live fixture verification

**Feature:** 0000088-live-fixture-verification
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-18T02:45:16Z

## Context

The Go and Swift reputation tests use hand-written bodies. Goal item 1 asks for live Go and Swift reads that become recorded fixture tests. From this session, `api.deps.dev` answers live. `api.github.com` answers 403 for any repo outside the session's scope, and `add_repo` for a public Swift repo gave git reads only.

## Decision

- `test/fixtures/live/record-go.mjs` reads live deps.dev package and project bodies for three Go modules. It keeps only the fields the Go client reads and writes `go-depsdev.json` with the record time and source URLs.
- A failed live read exits 1 and writes nothing.
- `live-fixtures.test.mjs` replays the fixture through the real Go stats client and reputation check, offline.
- The Swift part closes with a reason: this session can't read the GitHub API. The hand-written Swift tests stay.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Live reads inside `npm test` | CI must run offline and stay stable | Rejected |
| Store whole live bodies | Each Go package body lists every version and grows large | Rejected |
| Read Swift stars from deps.dev | It changes the Swift client, which goal item 1 does not ask for | Rejected |
| Attach a Swift repo with push access | The human owns no Swift repo, and push access is too wide for a read | Rejected |

## Consequences

- A change in the deps.dev Go fields shows on the next recorder run.
- Swift reputation keeps hand-written tests until a session can read the GitHub API.

## Revision

Superseded in part by ADR-0089: Swift reads fall back to deps.dev, and live deps.dev Swift reads back the tests.
