---
title: "Feature Brief - depsdev-reputation"
summary: "Weigh young PyPI, Maven, and NuGet packages by their deps.dev dependents."
status: "approved"
version: "0.59.0"
---
# Feature Brief - depsdev-reputation

**Feature ID:** 0000079-depsdev-reputation

## Business Goal

PyPI, Java, and .NET packages get no reputation finding. This row reads deps.dev publish times and dependents, and adds a rule for a new package that nothing uses.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| PyPI, Go, Java, and Swift reputation | As a Python, Java, or .NET project owner, I see a warn on a new package that no other package depends on | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | PyPI, Go, Java, and Swift reputation | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads deps.dev publish times and dependents |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | api.deps.dev | HTTPS GET | `/v3/systems/{system}/packages/{name}` and the `:dependents` version call |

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
- A reputation rule for a new package with no dependents and no download data.
- deps.dev stats for PyPI, Maven, and NuGet records.

### Out of Scope
- Go reputation, as deps.dev serves no Go dependents.
- Swift reputation, as deps.dev holds no Swift packages.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.58.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Young only | Dependent reads only for packages first published in the last 365 days | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- deps.dev keeps the `:dependents` call in its v3alpha API. Impact if wrong: a package gets no reputation finding.

## Scenario Paths

**Happy path:**

> The owner scans a Python project. A package first published 20 days ago with no dependents warns.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> A registry read fails. Each check gives an `info` finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A PyPI, Maven, or NuGet package first published in the last 90 days with no dependents warns.
- [ ] AC-2: An older package, or one with dependents, gets no finding and no dependents read when old.
- [ ] AC-3: A failed read gives an `info` finding.
