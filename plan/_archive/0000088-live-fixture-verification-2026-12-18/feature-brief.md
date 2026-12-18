---
title: "Feature Brief - live-fixture-verification"
summary: "Record live deps.dev Go reads as fixtures and replay them in tests."
status: "approved"
version: "0.68.0"
---
# Feature Brief - live-fixture-verification

**Feature ID:** 0000088-live-fixture-verification

## Business Goal

The Go and Swift reputation tests use hand-written bodies. A change in a live API shape would pass those tests. This row records live deps.dev Go reads as fixtures and replays them through the real client in tests. The Swift part closes with a recorded reason, as this session can't read the GitHub API.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Live fixture verification | As a maintainer, I rerun one script to record live Go reads, and the suite proves the client still parses them | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Live fixture verification | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Holds the recorder script, fixtures, and replay test |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Live fixture files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| recorder script | api.deps.dev | HTTPS GET | `/v3/systems/go/packages/{name}` and `/v3/projects/{id}` |

## Stack

| Concern | Decision |
|---------|----------|
| Language | JavaScript (ESM) with JSDoc types |
| Runtime | Node.js 22 |
| Framework | none |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | `node:test` |
| IaC | none |
| Cloud | none |
| Compute | local CLI |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- A recorder script that reads live deps.dev Go bodies and keeps only the fields the client reads.
- Fixtures for three Go modules, with the record time and source URLs.
- A replay test through the real Go stats client and reputation check.

### Out of Scope
- Swift fixtures, as `api.github.com` answers 403 from this session.
- Live reads inside `npm test`, which must run offline.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Offline suite | The replay test sends no network read | The fake fetch throws on any unknown URL |
| Small fixtures | Each fixture keeps only the fields the client reads | Test that checks the field set |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- deps.dev keeps the `versions[].publishedAt`, `starsCount`, and `forksCount` fields. Impact if wrong: a rerun of the recorder shows the change.

## Scenario Paths

**Happy path:**

> The maintainer runs the recorder. It writes fresh fixtures, and the replay test passes.

**First-run path:**

> The fixture folder holds the committed fixtures, so the suite passes with no recorder run.

**Error / sad path:**

> A live read fails. The recorder exits 1 and leaves the old fixtures in place.

**Cross-session continuity:**

> Each fixture names its record time, so a later run can see its age.

## Acceptance Criteria

- [ ] AC-1: The recorder writes one fixture file with the record time and each source URL, from live deps.dev reads.
- [ ] AC-2: The replay test runs each live body through the real Go stats client and reputation check, offline.
- [ ] AC-3: The Swift part closes with a recorded reason in the ADR.
