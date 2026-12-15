---
title: "Feature Brief - sbt-resolver"
summary: "Resolve sbt projects with no lock plugin through sbt, behind an --sbt option."
status: "approved"
version: "0.50.0"
---
# Feature Brief - sbt-resolver

**Feature ID:** 0000067-sbt-resolver

## Business Goal

The scanner reads `build.sbt.lock` only. Most sbt repos commit no lock, so they get no report. This row adds an `--sbt` option, like `--maven`. It runs `sbt` on a root `build.sbt` and feeds the resolved classpath to the Maven adapter.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| sbt resolver | As a Scala project owner, I see a report for a `build.sbt` project with no lock plugin | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | sbt resolver | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Runs sbt on request and reads its classpath |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | local `sbt` program | child process, no shell | `sbt -batch "export Runtime/fullClasspath"` in the project folder |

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
- An `--sbt` option that resolves each root `build.sbt` in local and GitHub mode.
- A skip with a reason for a root `build.sbt` when the option is off.

### Out of Scope
- Hashes for resolved jars. The classpath holds none.
- Test scope packages.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.49.0 form keeps its packages, findings, and decisions, and a folder with `build.sbt.lock` reads the lock | The existing suite passes |
| Bounded run | One sbt run per root `build.sbt`, stopped after 600 seconds | Test with a fake resolver |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- sbt runs only when the person passes `--sbt`.

### Assumptions
- sbt writes Coursier cache paths with a `/maven2/` segment. Impact if wrong: a jar from another layout gives no record.

## Scenario Paths

**Happy path:**

> The owner scans a Scala project with `--sbt`. The report lists each resolved runtime module.

**First-run path:**

> No state persists between runs. sbt fills its own cache.

**Error / sad path:**

> sbt is missing, fails, or passes its time limit. The `build.sbt` skips with a reason.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: With `--sbt`, a root `build.sbt` gives Maven records from the resolved runtime classpath.
- [ ] AC-2: Without `--sbt`, a root `build.sbt` skips with a reason that names the option. A folder with `build.sbt.lock` reads the lock only.
- [ ] AC-3: A missing or failing sbt gives a skip with a reason. A module `build.sbt` under a root one gives no entry.
