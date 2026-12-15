---
title: "Feature Brief - packagist-nuget-reputation"
summary: "Check Composer and NuGet packages against their registries, and weigh Packagist reputation."
status: "approved"
version: "0.57.0"
---
# Feature Brief - packagist-nuget-reputation

**Feature ID:** 0000077-packagist-nuget-reputation

## Business Goal

PHP and .NET packages get no registry identity or reputation finding. This row compares lockfile data with Packagist and NuGet, and weighs Packagist downloads and dependents.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| PHP and .NET reputation | As a PHP or .NET project owner, I see a block on a forged entry and a warn on a suspicious young Packagist package | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | PHP and .NET reputation | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads Packagist and NuGet registry data |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | repo.packagist.org | HTTPS GET | `/p2/{name}.json` |
| scanner | packagist.org | HTTPS GET | `/packages/{name}.json` and `/packages/{name}/stats/all.json` |
| scanner | api.nuget.org | HTTPS GET | registration leaf and catalog entry |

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
- Registry identity checks for Packagist and NuGet records.
- Reputation checks for Packagist records.

### Out of Scope
- NuGet reputation, as NuGet serves no download time series.
- Composer packages from private repos.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.56.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Young only | Packagist download reads only for packages created in the last 365 days | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- Packagist keeps the minified `p2` format, where a version repeats only changed keys. Impact if wrong: a Packagist entry gets an `info` finding.

## Scenario Paths

**Happy path:**

> The owner scans a PHP project. A package whose `composer.lock` dist URL differs from Packagist blocks.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> A registry read fails. Each check gives an `info` finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A Packagist entry with another dist URL, or a NuGet entry with another hash, blocks.
- [ ] AC-2: A young Packagist package with a download spike, or heavy downloads and no dependents, warns.
- [ ] AC-3: A failed read gives an `info` finding, and private Composer entries stay unchecked.
