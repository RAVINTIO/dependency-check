---
title: "Feature Brief - private-registry-hosts"
summary: "Keep Dart and Elixir packages from a private registry away from the public registry lookups."
status: "approved"
version: "0.52.0"
---
# Feature Brief - private-registry-hosts

**Feature ID:** 0000072-private-registry-hosts

## Business Goal

A Dart or Elixir package from a private registry takes the licence and maintenance data of a public package with the same name. This row marks each private entry so the public lookups skip it.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Private registry hosts | As a Dart or Elixir project owner, I see no public registry data for a package from my private registry | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Private registry hosts | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Records the registry of each pub and Hex entry |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | pub.dev and hex.pm | HTTPS GET | unchanged, and skipped for private entries |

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
- Private hosts in `pubspec.lock` and private repos in `mix.lock`.

### Out of Scope
- Reads from the private registry itself.
- OSV queries, which match advisories by name.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.51.0 form keeps its packages, findings, and decisions | The existing suite passes |
| No leak | A private entry sends no request to pub.dev or hex.pm | Test with a fetch that fails the test |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- A pub.dev mirror uses its own host. Impact if wrong: a mirror entry skips the public data.

## Scenario Paths

**Happy path:**

> The owner scans a Dart project with a private host. Its private package takes no pub.dev licence.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> A hosted entry has no URL. It counts as public, as before.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A pub entry from a host other than pub.dev gets a `resolved` value and sends no pub.dev request.
- [ ] AC-2: A Hex entry from a repo other than `hexpm` gets a `resolved` value and sends no hex.pm request.
- [ ] AC-3: Public pub.dev and `hexpm` entries keep an empty `resolved` value.
