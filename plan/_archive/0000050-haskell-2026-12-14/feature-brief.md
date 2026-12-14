---
title: "Feature Brief - haskell"
summary: "Scan cabal freeze and Stack lockfiles through a Hackage adapter, with OSV and SBOM checks."
status: "approved"
version: "0.32.0"
---
# Feature Brief - haskell

**Feature ID:** 0000050-haskell

## Business Goal

Today the scan finds no Haskell lockfile, so a Haskell repo gets no report. This row adds a Hackage adapter for cabal and Stack. Each package then gets the vulnerability check and SBOM entries.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Haskell lockfiles | As a repo owner, I see each package pinned in `cabal.project.freeze` or `stack.yaml.lock` scanned | must-have | 1 |
| Haskell checks | As a repo owner, I see Hackage advisories and `pkg:hackage` SBOM entries for Haskell packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `cabal.project.freeze` and `stack.yaml.lock` through a Hackage adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `Hackage` |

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
- `cabal.project.freeze` version pins.
- `stack.yaml.lock` Hackage and git packages.
- OSV results and SBOM entries for Haskell packages.

### Out of Scope
- Direct flags. Neither file marks them.
- Flag settings and `installed` boot packages in a freeze file.

### Deferred
- Stackage snapshot packages, which `stack.yaml.lock` names by snapshot only. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.31.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | A freeze item or Stack entry in an unknown form raises a lockfile error | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- Cabal and Stack write these files in the forms the discovery shows. Impact if wrong: a hand-edited file raises a lockfile error.

## Scenario Paths

**Happy path:**

> The owner scans a cabal or Stack project. Each pinned package gets OSV results and an SBOM entry.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> A Stack project relies on its snapshot alone. Its `stack.yaml.lock` lists no packages, and the report notes why.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each freeze version pin and each Stack Hackage or git entry gives one record, and flag and `installed` items give none.
- [ ] AC-2: A Stack git entry resolves to its commit, the hash check gives an info finding, and the lockfile entry notes what the file omits.
- [ ] AC-3: Packages get OSV advisories under ecosystem `Hackage` and `pkg:hackage` SBOM URLs.
