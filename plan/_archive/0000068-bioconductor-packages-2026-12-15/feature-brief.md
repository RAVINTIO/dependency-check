---
title: "Feature Brief - bioconductor-packages"
summary: "Give Bioconductor packages in renv.lock their own records and OSV results."
status: "approved"
version: "0.36.0"
---
# Feature Brief - bioconductor-packages

**Feature ID:** 0000068-bioconductor-packages

## Business Goal

An R project that uses Bioconductor gets no record for those packages today, so their advisories go unseen. This row adds a `bioconductor` ecosystem id and routes Bioconductor records from `renv.lock` to it.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Bioconductor records | As an R project owner, I see each Bioconductor package as a record with OSV results | must-have | 1 |
| Bioconductor identity | As an SBOM reader, I see Bioconductor packages with `pkg:bioconductor` URLs | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads Bioconductor records and checks them against OSV |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `Bioconductor` |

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
- `renv.lock` records with `Source: Bioconductor`, or a `Repository` that starts with `BioC`.

### Out of Scope
- Bioconductor release checks, such as an old Bioconductor version.
- Local and other non-repository sources.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.35.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Accuracy | Each Bioconductor record queries OSV under `Bioconductor`, never `CRAN` | Test reads the query |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- `BioC` names every Bioconductor repository in renv. Impact if wrong: a record reads as CRAN, as it does today.

## Scenario Paths

**Happy path:**

> The owner scans an R project. Each Bioconductor package gets a record, and OSV results under `Bioconductor`.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> A Bioconductor record has no version. The lockfile reads as invalid, as for any other record.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each Bioconductor package in `renv.lock` gives a record with ecosystem `bioconductor`.
- [ ] AC-2: The vulnerability check queries OSV under `Bioconductor` for those records.
- [ ] AC-3: The SBOM gives each one a `pkg:bioconductor` URL.
