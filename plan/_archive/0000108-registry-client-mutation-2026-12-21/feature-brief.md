---
title: "Feature Brief - registry-client-mutation"
summary: "Kill the mutation survivors in four registry clients and the known-vulnerability check."
status: "approved"
version: "0.83.0"
---
# Feature Brief - registry-client-mutation

**Feature ID:** 0000108-registry-client-mutation

## Business Goal

Weak assertions let mutants survive. Backlog entries 0000102 and 0000110 name five modules whose scores fall below 90% with every mutator. The human chose to close both after the Stryker parity rows.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Registry client scores | As a maintainer, the tests of each registry client fail when its logic breaks | must-have | 1 |
| Known-vulnerability score | As a maintainer, the check's tests fail when its logic breaks | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Gains tests, no behaviour change |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| tests | registry clients | stub fetchers | No network |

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
- New tests for the five modules.
- Disable comments with reasons for equivalent mutants.

### Out of Scope
- Runtime behaviour changes.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Score | Each module scores at least 90% | Mutation runner with every family |
| Isolation | No test reaches the network | Stub fetchers |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002).

### Assumptions
- Each module can reach 90%. Impact if wrong: a backlog entry.

## Scenario Paths

**Happy path:**

> A maintainer breaks a parse rule in `cran-info.mjs`. A test fails.

**First-run path:**

> `npm test` runs the new files with the rest.

**Error / sad path:**

> A survivor needs a source change. The agent files a backlog entry.

**Cross-session continuity:**

> `docs/mutation-testing.md` records the scores.

## Acceptance Criteria

- [ ] AC-1: `pypi-info.mjs`, `cran-info.mjs`, `rubygems-info.mjs`, and `depsdev-versions.mjs` each score at least 90% with every mutator.
- [ ] AC-2: `checks/known-vulnerability.mjs` scores at least 90% with every mutator.
