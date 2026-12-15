---
title: "Feature Brief - cran-registry-checks"
summary: "Give CRAN and Bioconductor packages licence and maintenance findings from their DESCRIPTION files."
status: "approved"
version: "0.54.0"
---
# Feature Brief - cran-registry-checks

**Feature ID:** 0000074-cran-registry-checks

## Business Goal

R packages get no licence or maintenance finding from a public source. This row reads each package DESCRIPTION file from the r-hub GitHub mirrors and maps R licence text to SPDX.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| CRAN and Bioconductor checks | As an R project owner, I see licence and maintenance findings for each CRAN and Bioconductor package | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | CRAN and Bioconductor checks | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads DESCRIPTION files for R records |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | raw.githubusercontent.com | HTTPS GET | `/cran/{name}/{version}/DESCRIPTION` and `/bioc/{name}/devel/DESCRIPTION` |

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
- Licence and maintenance findings for CRAN and Bioconductor records.

### Out of Scope
- The CRAN archive state, which only CRAN hosts serve.
- Reputation checks for R packages.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.53.0 form keeps its packages, findings, and decisions | The existing suite passes |
| One read | One DESCRIPTION read per package per scan | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- The r-hub mirror tags each CRAN version. Impact if wrong: a version without a tag gets no finding.

## Scenario Paths

**Happy path:**

> The owner scans an R project. A GPL package warns as outside the lists, and a package on an archived GitHub repo warns.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The mirror read fails. The maintenance check gives an `info` finding, and the licence check gives none.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A CRAN or Bioconductor record takes the SPDX form of its DESCRIPTION licence, and a licence outside the lists warns.
- [ ] AC-2: A record whose DESCRIPTION links an archived GitHub repo warns.
- [ ] AC-3: A failed read gives an `info` maintenance finding and no licence finding.
