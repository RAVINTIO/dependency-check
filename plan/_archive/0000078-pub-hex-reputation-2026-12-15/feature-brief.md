---
title: "Feature Brief - pub-hex-reputation"
summary: "Check pub and Hex packages against their registries, and weigh Hex reputation."
status: "approved"
version: "0.58.0"
---
# Feature Brief - pub-hex-reputation

**Feature ID:** 0000078-pub-hex-reputation

## Business Goal

Dart and Elixir packages get no registry identity or reputation finding. This row compares lockfile hashes with pub.dev and hex.pm, and weighs Hex downloads and dependents.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Dart and Elixir reputation | As a Dart or Elixir project owner, I see a block on a forged hash and a warn on an unused young Hex package | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Dart and Elixir reputation | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads pub.dev and hex.pm registry data |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | pub.dev | HTTPS GET | `/api/packages/{name}` |
| scanner | hex.pm | HTTPS GET | `/api/packages/{name}`, its releases, and the `depends:` search |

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
- Registry identity checks for public pub and Hex records.
- Reputation checks for Hex records.

### Out of Scope
- pub reputation, as pub.dev serves a 30-day count only.
- Packages from private pub hosts or Hex repos.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.57.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Young only | Hex download and dependent reads only for packages created in the last 365 days | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- hex.pm keeps `downloads.week` in the package record. Impact if wrong: a Hex package gets no reputation finding.

## Scenario Paths

**Happy path:**

> The owner scans an Elixir project. A package whose `mix.lock` hash differs from hex.pm blocks.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> A registry read fails. Each check gives an `info` finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A pub or Hex record whose hash differs from its registry blocks.
- [ ] AC-2: A young Hex package with heavy weekly downloads and no dependents warns.
- [ ] AC-3: A failed read gives an `info` finding, and private records stay unchecked.
