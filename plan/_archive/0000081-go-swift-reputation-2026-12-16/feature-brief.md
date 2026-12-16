---
title: "Feature Brief - go-swift-reputation"
summary: "Weigh young Go and Swift packages by the stars and forks of their GitHub repo."
status: "approved"
version: "0.61.0"
---
# Feature Brief - go-swift-reputation

**Feature ID:** 0000081-go-swift-reputation

## Business Goal

Go and Swift packages get no reputation finding. No allowed host serves their downloads or dependents. deps.dev and GitHub serve their age and the stars and forks of their repo. This row adds a rule for a new package whose repo nobody has starred or forked.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Go and Swift reputation | As a Go or Swift project owner, I see a warn on a new package whose repo has no stars and no forks | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Go and Swift reputation | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads Go publish times, Swift repo ages, and repo stars and forks |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | api.deps.dev | HTTPS GET | `/v3/systems/go/packages/{name}` and `/v3/projects/{project}` |
| scanner | api.github.com | HTTPS GET | `/repos/{owner}/{repo}` |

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
- A reputation rule for a new package whose repo has no stars and no forks.
- Go stats from deps.dev, with repo stars and forks for modules on `github.com`.
- Swift stats from the GitHub repos API.

### Out of Scope
- Go modules hosted outside `github.com`, as no source serves their stars.
- Go and Swift downloads and dependents, as no allowed host serves them.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.60.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Young only | Repo reads only for Go packages first published in the last 365 days | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- deps.dev keeps `starsCount` and `forksCount` in its project record. Impact if wrong: a Go package gets no finding.

## Scenario Paths

**Happy path:**

> The owner scans a Go project. A module first published 20 days ago whose repo has no stars and no forks warns at 5 points.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> A deps.dev or GitHub read fails. The record gets an `info` finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A Go or Swift package 90 days old or less whose repo has no stars and no forks warns at 5 points.
- [ ] AC-2: An older package, or one whose repo has a star or a fork, gets no finding. An old Go package gets no repo read.
- [ ] AC-3: A failed read gives an `info` finding.
