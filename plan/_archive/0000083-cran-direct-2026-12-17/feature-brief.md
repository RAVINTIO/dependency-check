---
title: "Feature Brief - cran-direct"
summary: "Read CRAN DESCRIPTION files from CRAN itself, with the r-hub mirror as a fallback."
status: "approved"
version: "0.63.0"
---
# Feature Brief - cran-direct

**Feature ID:** 0000083-cran-direct

## Business Goal

CRAN packages read their DESCRIPTION from the r-hub mirror alone. The mirror can lag CRAN, and it can't show that CRAN archived a package. This row reads CRAN first and falls back to the mirror. A package that CRAN archived warns.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| CRAN direct | As an R project owner, I see licence data from CRAN itself, and a warn on a package that CRAN archived | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | CRAN direct | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads CRAN DESCRIPTION files |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | cran.r-project.org | HTTPS GET | `/web/packages/{name}/DESCRIPTION` |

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
- CRAN DESCRIPTION reads from cran.r-project.org for the current version.
- The r-hub mirror as the fallback for an older version, an archived package, or a failed CRAN read.
- A maintenance warn on a package that CRAN archived.

### Out of Scope
- Reading CRAN archive tarballs for older versions, as the mirror serves the same DESCRIPTION.
- Bioconductor, which keeps the mirror.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.62.0 form keeps its packages and decisions | The existing suite passes |
| One CRAN read | At most one CRAN read per package name per run | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- CRAN answers 404 only for an archived or unknown package. Impact if wrong: a live package warns as archived.

## Scenario Paths

**Happy path:**

> The owner scans an R project pinned to the current `jsonlite`. Its licence comes from CRAN with no mirror read.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The CRAN read fails. The client reads the mirror as before.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A package pinned to the current CRAN version reads its licence from CRAN with no mirror read.
- [ ] AC-2: An older version, or a failed CRAN read, reads the mirror.
- [ ] AC-3: A package that CRAN answers 404 for but the mirror serves warns as archived on CRAN.
