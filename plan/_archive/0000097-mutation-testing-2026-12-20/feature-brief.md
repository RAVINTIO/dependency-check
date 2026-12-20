---
title: "Feature Brief - mutation-testing"
summary: "A zero-dependency mutation runner, and tests that kill the surviving mutants in four core checks."
status: "approved"
version: "0.74.0"
---
# Feature Brief - mutation-testing

**Feature ID:** 0000097-mutation-testing

## Business Goal

The human asked: "Mutate tests to ensure they are testing real functionality." Line coverage shows which code runs, not which faults a test catches. A mutation runner changes one operator at a time and reruns the tests. A mutant that no test fails marks a weak test.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Mutation runner | As a maintainer, I see which code changes no test catches, so that I can trust the suite | must-have | 1 |
| Kill survivors | As a scanner user, I rely on checks whose tests fail when the check breaks | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Mutation runner, kill survivors | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Gains a developer tool, `src/scanner/tools/mutate.mjs`, outside the shipped bin |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Mutation reports in a temp folder | scanner tools | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| mutate.mjs | node --test | child process, no shell | Exit code 0 means the mutant survived |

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
- A mutation runner with no dependencies, run by `npm run mutate -- <module>`.
- New tests that kill the survivors in `registry-identity`, `known-vulnerability`, `name-traps`, and `licence`.

### Out of Scope
- A CI gate on mutation score. A full run takes minutes per module.
- Other modules. Row 0000098 uses the runner on its coverage batches.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Isolation | A run never changes the working tree | Test compares file hashes before and after |
| Score | Each of the four checks kills at least 90% of its mutants | Runner report |

## Constraints and Assumptions

### Constraints
- Zero dependencies, runtime or dev (ADR-0002).

### Assumptions
- A token-level mutator gives enough signal without a full parser. Impact if wrong: some mutants fail to parse and count as killed by syntax, which the report lists apart.

## Scenario Paths

**Happy path:**

> The maintainer runs the runner on one module. It copies the tree to a temp folder, mutates one operator at a time, and lists the survivors.

**First-run path:**

> No state persists. Each run builds its own temp copy and removes it.

**Error / sad path:**

> A mutant makes a test hang. The runner stops it at the time limit and counts it as killed by timeout.

**Cross-session continuity:**

> Each run prints its own report and leaves no file in the repo.

## Acceptance Criteria

- [ ] AC-1: The runner mutates comparison, logic, arithmetic, boolean, and negation tokens outside strings, comments, and regex literals. It runs the given tests per mutant in a temp copy, and never touches the working tree.
- [ ] AC-2: The report gives killed, survived, timed-out, and invalid counts, the score, and each survivor with its line and change. A stuck mutant stops at the time limit.
- [ ] AC-3: Each of `registry-identity`, `known-vulnerability`, `name-traps`, and `licence` scores at least 90%. Each surviving mutant left is equivalent, with the reason recorded.
