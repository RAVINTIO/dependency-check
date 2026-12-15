---
title: "Feature Brief - dart-registry-checks"
summary: "Feed pub.dev package data for Dart packages to the licence and maintenance checks."
status: "approved"
version: "0.48.0"
---
# Feature Brief - dart-registry-checks

**Feature ID:** 0000064-dart-registry-checks

## Business Goal

Dart packages get OSV, hash, policy, and SBOM results only. The licence and maintenance checks skip them. This row adds a pub.dev client to the release-data clients of ADR-0054.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Dart checks | As a Dart project owner, I see licence and maintenance findings for hosted packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Dart checks | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads pub.dev package data for Dart packages |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | pub.dev | HTTPS | `GET /api/packages/{name}` and `GET /api/packages/{name}/score`, once each per package per scan |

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
- Licence and maintenance checks for hosted Dart packages.

### Out of Scope
- Git packages, which pub.dev does not list.
- The reputation and registry identity checks for Dart.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.47.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Bounded reads | Two pub.dev reads per package name per scan, at most 10,000,000 bytes each | Test counts fetches |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- The licence of the latest version matches the locked version. Impact if wrong: a licence tier may differ.

## Scenario Paths

**Happy path:**

> The owner scans a Dart project. Each hosted package gets licence and maintenance findings.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The pub.dev read fails. The licence check gives no finding, and the maintenance check gives an info finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A hosted Dart package gets a licence finding from its pub.dev licence tags.
- [ ] AC-2: A discontinued package or a retracted version gets a maintenance warn.
- [ ] AC-3: A failed read gives no licence finding and a maintenance info finding. A git package gives no finding.
