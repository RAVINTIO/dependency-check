---
title: "Feature Brief - coverage-gap-tests"
summary: "Lift branch coverage in the fourteen weakest modules, with tests that kill mutants."
status: "approved"
version: "0.75.0"
---
# Feature Brief - coverage-gap-tests

**Feature ID:** 0000098-coverage-gap-tests

## Business Goal

Goal item 2 asks for unit test coverage. Branch coverage stands at 94.43%. Fourteen modules sit under 85%, and most of them parse registry answers or lockfiles from untrusted sources.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Coverage gap tests | As a maintainer, I trust that each registry and lockfile branch has a test that fails when it breaks | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Coverage gap tests | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Gains tests only. No production change unless a test finds a defect |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| tests | registry clients | injected fake fetch | No live call |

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
- New tests for hex-info, pub-info, packagist-info, hackage-info, cpp-ports, cpp-manifests, registry-data, gradle-verification, pubspec-lock, limit, actions-info, swift-info, swift-resolved, and repo-files.
- A fix for each defect a new test finds, with its own test.

### Out of Scope
- Modules already at 85% branch coverage or more.
- Refactors. Rows 0000099 and 0000100 own them.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Branch coverage | Each listed module at 90% or more | `node --test --experimental-test-coverage` |
| Mutation score | Each listed module at 85% or more | `npm run mutate` |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002). No live network call in tests.

### Assumptions
- Most uncovered branches handle bad registry answers. Impact if wrong: some branches prove unreachable, and the docs record them.

## Scenario Paths

**Happy path:**

> A maintainer runs coverage and the mutation runner. Each listed module meets both targets.

**First-run path:**

> No state persists. Tests use fake fetches and temp folders.

**Error / sad path:**

> A new test finds a defect. The fix lands with its own test, and the changelog lists it.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each listed module reaches 90% branch coverage, or the docs record each unreachable branch.
- [ ] AC-2: Each listed module scores 85% or more on the mutation runner.
- [ ] AC-3: Each registry client has tests for a hostile name, an oversized body, a 404, and a server error.
