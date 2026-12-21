---
title: "Feature Brief - coverage-test-selection"
summary: "Per-test coverage picks the tests for each mutant, and an incremental cache skips unchanged work."
status: "approved"
version: "0.80.0"
---
# Feature Brief - coverage-test-selection

**Feature ID:** 0000104-coverage-test-selection

## Business Goal

The human asked for the flexibility of StrykerJS. Stryker runs only the tests that cover each mutant, marks mutants no test reaches, and reuses results across runs. The runner reruns every test file for every mutant. Row 0000103 tripled the mutant count, so a run on one core check now takes minutes.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Coverage test selection | As a maintainer, each mutant runs only the tests that reach it, and I see which mutants no test reaches | must-have | 1 |
| Incremental runs | As a maintainer, a rerun reuses the results for unchanged mutants and tests | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Coverage test selection, incremental runs | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | The developer tool under `src/scanner/tools/` gains mutator modules |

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
- Per-test-file V8 coverage from the clean run, with a `NoCoverage` outcome for mutants no test reaches.
- Each mutant runs only the test files that cover its position.
- `--incremental` stores results in `.mutate/incremental.json` and reuses them while the mutant and its tests stay unchanged.

### Out of Scope
- Coverage per single test inside a file. `node --test` reports per process, so the unit is the file.
- Config, schema reports, thresholds, and disable comments (row 0000105).

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Speed | A run on `checks/licence.mjs` takes at most half its 0000103 time | Wall clock before and after |
| Isolation | Only `--incremental` writes to the working tree, and only under `.mutate/` | Hash test |

## Constraints and Assumptions

### Constraints
- Zero dependencies, runtime or dev (ADR-0002).

### Assumptions
- Coverage of the original code predicts which tests can kill a mutant. Impact if wrong: a mutant that changes control flow reaches a test that never covered it, and the run misses that kill.

## Scenario Paths

**Happy path:**

> The maintainer runs the runner on a module with three test files. Each mutant runs only the files that reach it.

**First-run path:**

> With `--incremental` and no cache, the run tests every mutant and writes the cache.

**Error / sad path:**

> A test file changes. Every mutant it covers runs again, and the rest come from the cache.

**Cross-session continuity:**

> `.mutate/incremental.json` keeps results between runs. Git ignores it.

## Acceptance Criteria

- [ ] AC-1: The clean run records V8 coverage per test file. Each mutant runs only the files that cover its position.
- [ ] AC-2: A mutant no test covers gets the NoCoverage outcome with no test run. The report counts it and gives a score over covered mutants too.
- [ ] AC-3: `--incremental` reuses a stored result while the Node version and every source file its covering tests load stay unchanged.
