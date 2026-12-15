---
title: "Feature Brief - actions-registry-checks"
summary: "Give GitHub Actions licence and maintenance findings from the deps.dev record of each action repo."
status: "approved"
version: "0.53.0"
---
# Feature Brief - actions-registry-checks

**Feature ID:** 0000073-actions-registry-checks

## Business Goal

GitHub Actions records get no licence or maintenance finding. This row reads the deps.dev project record of each action repo, as the Swift checks do.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Actions registry checks | As a workflow owner, I see licence and maintenance findings for each action I use | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Actions registry checks | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads release data for action records |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | api.deps.dev | HTTPS GET | the project record of `github.com/{owner}/{repo}` |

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
- Licence and maintenance findings for action records.

### Out of Scope
- Reputation and registry identity checks for actions.
- Reads from the GitHub API, which needs a token for large scans.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.52.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Shared reads | One deps.dev project read per action repo per scan | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- deps.dev holds a project record for most public action repos. Impact if wrong: those actions get no finding.

## Scenario Paths

**Happy path:**

> The owner scans a repo whose workflow uses an archived action. The action warns as archived.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The deps.dev read fails. The maintenance check gives an `info` finding, and the licence check gives none.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: An action takes the licence of its repo, and a licence outside the lists warns.
- [ ] AC-2: An action warns when GitHub marks its repo archived or its Scorecard runs low.
- [ ] AC-3: A failed read gives an `info` maintenance finding and no licence finding.
