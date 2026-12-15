---
title: "Feature Brief - php-registry-checks"
summary: "Feed lockfile licences and Packagist data for PHP packages to the licence and maintenance checks."
status: "approved"
version: "0.44.0"
---
# Feature Brief - php-registry-checks

**Feature ID:** 0000059-php-registry-checks

## Business Goal

PHP packages get OSV, hash, and SBOM results only. The licence and maintenance checks skip them. This row feeds the lockfile licences to the licence check, and adds a Packagist client for the maintenance check.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| PHP checks | As a PHP project owner, I see licence and maintenance findings for PHP packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | PHP checks | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads Packagist data for PHP packages |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | repo.packagist.org | HTTPS | `GET /p2/{vendor}/{name}.json`, once per package per scan |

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
- Licence and maintenance checks for PHP packages.

### Out of Scope
- The reputation and registry identity checks for PHP, which need download counts.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.43.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Bounded reads | One Packagist read per package per scan, at most 5,000,000 bytes | Test counts fetches |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- The first version entry of a Packagist file holds the current `abandoned` flag. Impact if wrong: a licence tier may differ.

## Scenario Paths

**Happy path:**

> The owner scans a PHP project. Each module gets licence and maintenance findings.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The Packagist read fails. The maintenance check gives an info finding. The licence check still judges the lockfile licence.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A PHP package gets a licence finding from its `composer.lock` licence.
- [ ] AC-2: An abandoned package, or an archived GitHub source repo, gets a maintenance warn.
- [ ] AC-3: A failed Packagist read gives a maintenance info finding, and the lockfile licence still gets judged.
