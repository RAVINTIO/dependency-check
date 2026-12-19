---
title: "Feature Brief - swift-live-fixtures"
summary: "Read Swift repo stats from deps.dev when GitHub fails, and replay live reads in tests."
status: "approved"
version: "0.72.0"
---
# Feature Brief - swift-live-fixtures

**Feature ID:** 0000094-swift-live-fixtures

## Business Goal

Swift reputation tests use hand-written bodies, as this session can't read the GitHub API (ADR-0084). Goal item 3 asks for live Swift reads from a reachable source, replayed in tests. deps.dev answers live and holds the same stars and forks.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Swift live fixtures | As a Swift project owner, I get reputation findings when the GitHub API refuses the scanner, so that a missing token costs no signal | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Swift live fixtures | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Falls back to deps.dev for Swift repo stats |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | api.deps.dev | HTTPS GET | `/v3/systems/go/packages/{repo}` publish times and `/v3/projects/{repo}` stars and forks |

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
- A deps.dev fallback in the Swift stats client when the GitHub read fails.
- A recorder script and replay tests for live deps.dev Swift reads.

### Out of Scope
- Replacing the GitHub source. It keeps the exact repo creation time.
- Live GitHub API fixtures, as this session can't read that API.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | A GitHub read that works gives the same result as in 0.71.0 | The existing suite passes |
| Request cost | No deps.dev read while GitHub answers | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- deps.dev keeps Go module records for Swift repos on GitHub. Impact if wrong: the fallback finds nothing and the GitHub error stands.

## Scenario Paths

**Happy path:**

> The owner scans a Swift project with no GitHub token that reaches the API. The Swift client reads stars, forks, and an age from deps.dev.

**First-run path:**

> No state persists between runs apart from the one-hour read cache.

**Error / sad path:**

> GitHub and deps.dev both fail. The record gets the existing reputation `info` finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: When the GitHub read fails, the Swift client gives the deps.dev stars, forks, and earliest Go publish time.
- [ ] AC-2: When GitHub answers, the client sends no deps.dev read. When both fail, the GitHub error stands.
- [ ] AC-3: A recorder writes live deps.dev Swift reads to a fixture. A test replays it offline through the real client and the reputation check.
