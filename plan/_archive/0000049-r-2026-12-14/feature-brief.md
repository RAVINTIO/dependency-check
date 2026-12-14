---
title: "Feature Brief - r"
summary: "Scan renv.lock through a CRAN adapter, with OSV, licence, and SBOM checks."
status: "approved"
version: "0.31.0"
---
# Feature Brief - r

**Feature ID:** 0000049-r

## Business Goal

Today the scan finds no R lockfile, so an R repo gets no report. This row adds a CRAN adapter. Each package then gets the vulnerability check and SBOM entries with licences.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| renv lockfiles | As a repo owner, I see each `renv.lock` package scanned with its licence | must-have | 1 |
| R checks | As a repo owner, I see CRAN advisories and `pkg:cran` SBOM entries for R packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `renv.lock` through a CRAN adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `CRAN` |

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
- `renv.lock` repository and GitHub packages.
- OSV results, licences, and SBOM entries for R packages.

### Out of Scope
- Direct flags. The file marks none.
- Local packages. They name code on disk.

### Deferred
- Bioconductor packages, which need their own OSV ecosystem. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.30.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | Text that is not JSON, no `Packages` map, or a package with no version raises a lockfile error | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- The renv `Hash` covers DESCRIPTION, not the archive. Impact if wrong: none, as the scanner reports it as no archive hash.

## Scenario Paths

**Happy path:**

> The owner scans an R project. Each CRAN package gets OSV results and an SBOM entry with its licence.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> An R package repo does not commit `renv.lock`. The scan finds no R lockfile there.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each repository or GitHub package gives one record with its licence, and Bioconductor and local packages give none.
- [ ] AC-2: A GitHub package resolves to its commit, the hash check gives an info finding, and the lockfile entry notes no direct flags.
- [ ] AC-3: Packages get OSV advisories under ecosystem `CRAN` and `pkg:cran` SBOM URLs.
