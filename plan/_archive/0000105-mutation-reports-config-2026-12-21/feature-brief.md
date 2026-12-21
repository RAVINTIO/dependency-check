---
title: "Feature Brief - mutation-reports-config"
summary: "A config file, many modules per run, schema JSON and HTML reports, score thresholds, and disable comments."
status: "approved"
version: "0.81.0"
---
# Feature Brief - mutation-reports-config

**Feature ID:** 0000105-mutation-reports-config

## Business Goal

The human asked for the flexibility of StrykerJS. Stryker reads a config file and mutates many files per run. It writes schema JSON and HTML reports, fails a build below a score threshold, and honours disable comments. The runner takes one module per run and prints text or JSON only.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Config and many modules | As a maintainer, one config file runs every module I choose, and a score below the break threshold fails the run | must-have | 1 |
| Reports | As a maintainer, I read results as schema JSON or a self-contained HTML page | must-have | 1 |
| Disable comments | As a maintainer, I mark known equivalent mutants with a comment, so they leave the score | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Config and many modules, reports, disable comments | Every acceptance criterion passes |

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
- `mutate.config.json`, or `--config <file>`, with modules or globs, mutators, thresholds, timeout, jobs, incremental, and reporters.
- Reports in mutation-testing-report-schema version 2 JSON and a self-contained HTML page under `reports/mutation/`.
- `high`, `low`, and `break` thresholds. A score below `break` exits 1.
- `// Stryker disable next-line`, `// Stryker disable`, and `// Stryker restore` comments, with `all` or mutator names. Matched mutants become Ignored.

### Out of Scope
- A hosted dashboard reporter.
- Running the mutation runner in CI.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Safety | The HTML report escapes all source text and loads nothing from the network | Unit test and a CSP meta tag |
| Isolation | Reports land only under the configured report folder inside the repo | Unit test |

## Constraints and Assumptions

### Constraints
- Zero dependencies, runtime or dev (ADR-0002).

### Assumptions
- Stryker's comment syntax suits maintainers who know Stryker. Impact if wrong: a second syntax to learn.

## Scenario Paths

**Happy path:**

> The maintainer runs `npm run mutate -- --config mutate.config.json`. The runner mutates each listed module, prints a summary, and writes JSON and HTML reports.

**First-run path:**

> With no config file and one module path, the runner behaves as before.

**Error / sad path:**

> The config names an unknown key or a path outside `src/`. The runner prints the problem and exits 2.

**Cross-session continuity:**

> Reports stay under `reports/mutation/`, which git ignores.

## Acceptance Criteria

- [ ] AC-1: A config file lists modules or globs and the run options. The runner mutates each module and exits 1 when the total score falls below `break`.
- [ ] AC-2: The runner writes mutation-testing-report-schema version 2 JSON and a self-contained HTML page that escapes source text.
- [ ] AC-3: Stryker disable and restore comments turn matched mutants into Ignored, which leaves the score.
