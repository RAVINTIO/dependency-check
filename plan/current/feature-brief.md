---
title: "Feature Brief - hex-registry-checks"
summary: "Feed hex.pm package data for Elixir packages to the licence and maintenance checks."
status: "approved"
version: "0.49.0"
---
# Feature Brief - hex-registry-checks

**Feature ID:** 0000066-hex-registry-checks

## Business Goal

Elixir packages get OSV, hash, and SBOM results only. The licence and maintenance checks skip them. This row adds a hex.pm client to the release-data clients of ADR-0054.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Elixir checks | As a Elixir project owner, I see licence and maintenance findings for Hex packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Elixir checks | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads hex.pm package data for Elixir packages |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | hex.pm | HTTPS | `GET /api/packages/{name}`, once per package per scan |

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
- Licence and maintenance checks for Hex packages.

### Out of Scope
- Git packages, which hex.pm does not list.
- The reputation and registry identity checks for Dart.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.48.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Bounded reads | One hex.pm read per package name per scan, at most 5,000,000 bytes each | Test counts fetches |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- The package licence matches the locked version. Impact if wrong: a licence tier may differ.

## Scenario Paths

**Happy path:**

> The owner scans a Dart project. Each Hex package gets licence and maintenance findings.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The hex.pm read fails. The licence check gives no finding, and the maintenance check gives an info finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A Hex package gets a licence finding from its hex.pm licences.
- [ ] AC-2: A retired version, or an archived GitHub repo, gets a maintenance warn.
- [ ] AC-3: A failed read gives no licence finding and a maintenance info finding. A git package gives no finding.
