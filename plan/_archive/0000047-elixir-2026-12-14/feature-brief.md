---
title: "Feature Brief - elixir"
summary: "Scan mix.lock through a Hex adapter, with OSV, hash, and SBOM checks."
status: "approved"
version: "0.29.0"
---
# Feature Brief - elixir

**Feature ID:** 0000047-elixir

## Business Goal

Today the scan finds no Elixir lockfile, so an Elixir repo gets no report. This row adds a Hex adapter. Each package then gets the vulnerability, hash, and SBOM checks.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Mix lockfiles | As a repo owner, I see each `mix.lock` package scanned under its Hex name | must-have | 1 |
| Elixir checks | As a repo owner, I see Hex advisories, hash results, and `pkg:hex` SBOM entries for Elixir packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `mix.lock` through a Hex adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `Hex` |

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
- `mix.lock` Hex and git entries.
- OSV, hash, and SBOM results for Elixir packages.

### Out of Scope
- Direct flags. `mix.exs` is code, so the scanner cannot read it.
- A general Elixir term parser. The reader handles the one-line entries that Mix writes.

### Deferred
- Licence and maintenance checks for Elixir. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.28.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | A file that is not a Mix map, or an entry of an unknown kind, raises a lockfile error | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- Mix writes each `mix.lock` entry on one line. Impact if wrong: a hand-edited file raises a lockfile error.

## Scenario Paths

**Happy path:**

> The owner scans a Phoenix app. Each Hex package gets OSV, hash, and SBOM results under its Hex name.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> An Elixir library does not commit `mix.lock`. The scan finds no Elixir lockfile there.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each Hex or git entry gives one record, and a Hex entry takes the package name from its tuple.
- [ ] AC-2: A Hex outer hash becomes the integrity, a git entry resolves to its commit, and the lockfile entry notes no direct flags.
- [ ] AC-3: Packages get OSV advisories under ecosystem `Hex` and `pkg:hex` SBOM URLs.
