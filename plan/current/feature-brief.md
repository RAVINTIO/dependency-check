---
title: "Feature Brief - hackage-registry-checks"
summary: "Give Hackage packages licence and maintenance findings from their cabal files."
status: "approved"
version: "0.55.0"
---
# Feature Brief - hackage-registry-checks

**Feature ID:** 0000075-hackage-registry-checks

## Business Goal

Haskell packages get no licence or maintenance finding. This row reads each package `.cabal` file and its preferred versions from Hackage.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Hackage checks | As a Haskell project owner, I see licence and maintenance findings for each Hackage package | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Hackage checks | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads cabal files and preferred versions for Hackage records |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | hackage.haskell.org | HTTPS GET | `/package/{name}-{version}/{name}.cabal` and `/package/{name}/preferred` |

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
- Licence and maintenance findings for Hackage records.

### Out of Scope
- Reputation checks for Haskell packages.
- Whole-package deprecation, which Hackage serves only in a list of every package.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.54.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Two reads | At most two Hackage reads per package per scan | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- Hackage keeps the `preferred` JSON form. Impact if wrong: deprecated versions give no warn.

## Scenario Paths

**Happy path:**

> The owner scans a Stack project. A GPL package warns, and a deprecated version warns.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The Hackage read fails. The maintenance check gives an `info` finding, and the licence check gives none.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A Hackage record takes the SPDX form of its cabal licence, and a licence outside the lists warns.
- [ ] AC-2: A deprecated version warns, and a GitHub homepage feeds the Scorecard read.
- [ ] AC-3: A failed read gives an `info` maintenance finding and no licence finding.
