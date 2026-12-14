---
title: "Feature Brief - dotnet"
summary: "Scan NuGet lockfiles through a NuGet adapter, with OSV, hash, and SBOM checks."
status: "approved"
version: "0.23.0"
---
# Feature Brief - dotnet

**Feature ID:** 0000041-dotnet

## Business Goal

Today the scan finds no .NET lockfile, so a .NET repo gets no report. This row adds a NuGet adapter. Each package then gets the vulnerability, hash, and SBOM checks.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| NuGet lockfiles | As a repo owner, I see each `packages.lock.json` package scanned, with direct flags and hashes | must-have | 1 |
| .NET checks | As a repo owner, I see NuGet advisories and `pkg:nuget` SBOM entries for .NET packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `packages.lock.json` through a NuGet adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `NuGet` |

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
- `packages.lock.json` files, version 1 or 2, across every target framework.
- Direct flags from the `Direct` type, and SHA-512 hashes from `contentHash`.
- OSV, hash, and SBOM results for .NET packages.

### Out of Scope
- `Project` entries. They name code in the repo, not packages.
- `.csproj` files with no lockfile. They hold version ranges, not resolved versions.

### Deferred
- Licence and maintenance checks for .NET. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.22.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | A lockfile that is not NuGet JSON raises a lockfile error | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- A package keeps one version across target frameworks. Impact if wrong: the scan reports each version once.

## Scenario Paths

**Happy path:**

> The owner scans a .NET repo. Each package gets OSV, hash, and SBOM results, with direct flags from the lockfile.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> A repo holds `.csproj` files with no lockfile. The scan finds no .NET lockfile there.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each package version gives one record across frameworks, and `Project` entries give none.
- [ ] AC-2: `Direct` entries read direct, and `contentHash` becomes a SHA-512 hash.
- [ ] AC-3: Packages get OSV advisories under ecosystem `NuGet`, matched without case, and `pkg:nuget` SBOM URLs.
