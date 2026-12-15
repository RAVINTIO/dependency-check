---
title: "Feature Brief - swift-registry-checks"
summary: "Feed deps.dev project data for Swift pins to the licence and maintenance checks."
status: "approved"
version: "0.47.0"
---
# Feature Brief - swift-registry-checks

**Feature ID:** 0000063-swift-registry-checks

## Business Goal

Swift packages get OSV, hash, and SBOM results only. The licence and maintenance checks skip them. This row reads the deps.dev project record of each GitHub pin and adds a Swift client to the release-data clients of ADR-0054.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Swift checks | As a Swift project owner, I see licence and maintenance findings for GitHub pins | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Swift checks | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads deps.dev project data for Swift pins |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | api.deps.dev | HTTPS | `GET /v3/projects/{github.com/owner/repo}`, once per repo per scan |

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
- Licence and maintenance checks for Swift pins on GitHub.

### Out of Scope
- Pins on other hosts, which deps.dev does not list.
- The reputation and registry identity checks for Swift.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.46.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Bounded reads | One deps.dev project read per repo per scan, shared with the Scorecard checks | Test counts fetches |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- The licence of the repo head matches the pinned version. Impact if wrong: a licence tier may differ.

## Scenario Paths

**Happy path:**

> The owner scans a Swift project. Each GitHub pin gets licence and maintenance findings.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The deps.dev read fails. The licence check gives no finding, and the maintenance check gives an info finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A Swift pin on GitHub gets a licence finding from its deps.dev project licence.
- [ ] AC-2: An archived or low-Scorecard GitHub repo gets a maintenance warn.
- [ ] AC-3: A failed read gives no licence finding and a maintenance info finding. A pin on another host gives no finding.
