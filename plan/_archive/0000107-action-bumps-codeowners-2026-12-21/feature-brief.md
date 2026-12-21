---
title: "Feature Brief - action-bumps-codeowners"
summary: "Apply the Dependabot action bumps and add CODEOWNERS."
status: "approved"
version: "0.85.0"
---
# Feature Brief - action-bumps-codeowners

**Feature ID:** 0000107-action-bumps-codeowners

## Business Goal

North-star item 5 asks to apply the Dependabot bumps in PRs #93 and #94 through the pipeline, and to add CODEOWNERS. The human named `@martinjmayer` as the owner.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Action bumps | As a maintainer, CI runs on current pinned actions | must-have | 1 |
| CODEOWNERS | As a maintainer, GitHub asks the code owner to review every PR | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| CI | workflows | existing | Run on the v7 actions |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| workflows | GitHub Actions | SHA-pinned `uses` | Full commit SHA with a version comment |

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
- Both bumps, CODEOWNERS, and closing PRs #93 and #94.

### Out of Scope
- Branch protection settings.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Supply chain | Every action pinned to a full SHA | Pack test |
| Review | Every path has an owner | Pack test |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002).

### Assumptions
- The v7 actions run with Node 22 jobs. Impact if wrong: CI fails.

## Scenario Paths

**Happy path:**

> A PR opens. CI runs on the v7 actions, and GitHub asks `@martinjmayer` to review.

**First-run path:**

> CODEOWNERS takes effect once it lands on `main`.

**Error / sad path:**

> A v7 action fails a job. The row stops before the merge.

**Cross-session continuity:**

> Dependabot proposes later bumps the same way.

## Acceptance Criteria

- [ ] AC-1: Every `actions/checkout` and `actions/setup-node` step pins the v7 SHA, and CI passes.
- [ ] AC-2: `.github/CODEOWNERS` assigns every path to `@martinjmayer`.
