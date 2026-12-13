---
title: "Feature Brief - php"
summary: "Scan Composer lockfiles through a Packagist adapter, with OSV, hash, and SBOM checks."
status: "approved"
version: "0.22.0"
---
# Feature Brief - php

**Feature ID:** 0000040-php

## Business Goal

Today the scan finds no PHP lockfile, so a PHP repo gets no report. This row adds a Packagist adapter. Each package then gets the vulnerability, hash, and SBOM checks.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Composer lockfiles | As a repo owner, I see each `composer.lock` package scanned, with direct and dev flags | must-have | 1 |
| PHP checks | As a repo owner, I see Packagist advisories and `pkg:composer` SBOM entries for PHP packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `composer.lock` through a Packagist adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `Packagist` |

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
- `composer.lock` files with `packages` and `packages-dev` lists.
- Direct flags from the `composer.json` companion.
- OSV, hash, and SBOM results for PHP packages.

### Out of Scope
- Platform entries such as `php` and `ext-*`. They are not packages.
- SHA-1 `dist.shasum` digests. The scan counts only SHA-256 or stronger.

### Deferred
- Licence and maintenance checks for PHP. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.21.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | A lockfile that is not Composer JSON raises a lockfile error | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- `composer.json` sits beside `composer.lock`. Impact if wrong: no package reads direct.

## Scenario Paths

**Happy path:**

> The owner scans a PHP repo. Each package gets OSV, hash, and SBOM results, with direct flags from `composer.json`.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> A lockfile has no SHA-256 hash. Each registry package warns for a missing hash.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each package version gives one record, and `packages-dev` entries read dev.
- [ ] AC-2: `composer.json` names read direct, and `license` fills the package licence.
- [ ] AC-3: Packages get OSV advisories under ecosystem `Packagist` and `pkg:composer` SBOM URLs.
