---
title: "Feature Brief - dotnet-registry-checks"
summary: "Feed deps.dev version data for NuGet packages to the licence and maintenance checks."
status: "approved"
version: "0.45.0"
---
# Feature Brief - dotnet-registry-checks

**Feature ID:** 0000060-dotnet-registry-checks

## Business Goal

NuGet packages get OSV, hash, and SBOM results only. The licence and maintenance checks skip them. This row adds a deps.dev `nuget` client to the release-data clients of ADR-0054.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| .NET checks | As a .NET project owner, I see licence and maintenance findings for NuGet packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | .NET checks | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads deps.dev version data for NuGet packages |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | api.deps.dev | HTTPS | `GET /v3/systems/nuget/packages/{name}/versions/{version}`, once per NuGet package version per scan |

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
- Licence and maintenance checks for NuGet packages.

### Out of Scope
- The reputation and registry identity checks for .NET, which need download counts.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.44.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Bounded reads | One deps.dev read per NuGet package version per scan, at most 2,000,000 bytes | Test counts fetches |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- deps.dev lists every licence that applies to a version. Impact if wrong: a licence tier may differ.

## Scenario Paths

**Happy path:**

> The owner scans a .NET project. Each module gets licence and maintenance findings.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The deps.dev read fails. The licence check gives no finding, and the maintenance check gives an info finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A NuGet package gets a licence finding from its deps.dev licences.
- [ ] AC-2: A deprecated NuGet package version, or an archived GitHub source repo, gets a maintenance warn.
- [ ] AC-3: A failed read gives no licence finding and a maintenance info finding.
