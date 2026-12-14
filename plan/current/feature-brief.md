---
title: "Feature Brief - dart"
summary: "Scan pubspec.lock through a Pub adapter, with OSV, direct, dev, hash, and SBOM checks."
status: "approved"
version: "0.27.0"
---
# Feature Brief - dart

**Feature ID:** 0000045-dart

## Business Goal

Today the scan finds no Dart lockfile, so a Dart or Flutter repo gets no report. This row adds a Pub adapter. Each package then gets the vulnerability, hash, policy, and SBOM checks.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Pub lockfiles | As a repo owner, I see each `pubspec.lock` package scanned with its direct and dev flags | must-have | 1 |
| Dart checks | As a repo owner, I see Pub advisories, hash results, and `pkg:pub` SBOM entries for Dart packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `pubspec.lock` through a Pub adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `Pub` |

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
- `pubspec.lock` hosted and git packages.
- Direct and dev flags from the `dependency` field.
- OSV, hash, and SBOM results for Dart packages.

### Out of Scope
- SDK and path packages. They name code in the Flutter SDK or the repo.
- A general YAML parser. The reader handles the form that pub writes.

### Deferred
- Licence and maintenance checks for Dart. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.26.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | A lockfile with no `packages` map, or a block with no version, raises a lockfile error | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- Pub writes `pubspec.lock` with two-space indents and one key per line. Impact if wrong: a hand-edited file raises a lockfile error.

## Scenario Paths

**Happy path:**

> The owner scans a Flutter app. Each hosted package gets OSV, hash, and SBOM results with its direct and dev flags.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> A Dart library does not commit `pubspec.lock`. The scan finds no Dart lockfile there.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each hosted or git package gives one record with its direct and dev flags, and SDK and path packages give none.
- [ ] AC-2: A hosted `sha256` becomes the integrity, and a git package resolves to its commit.
- [ ] AC-3: Packages get OSV advisories under ecosystem `Pub` and `pkg:pub` SBOM URLs.
