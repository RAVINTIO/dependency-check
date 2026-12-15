---
title: "Feature Brief - crates-gems-reputation"
summary: "Check crate and gem hashes against their registries, and weigh crate reputation."
status: "approved"
version: "0.56.0"
---
# Feature Brief - crates-gems-reputation

**Feature ID:** 0000076-crates-gems-reputation

## Business Goal

Rust and Ruby packages get no registry identity or reputation finding. This row compares lockfile hashes with crates.io and RubyGems, and weighs crates.io downloads and dependents.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Rust and Ruby reputation | As a Rust or Ruby project owner, I see a block on a forged lockfile hash and a warn on a suspicious young crate | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Rust and Ruby reputation | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads registry hashes and crate download data |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | index.crates.io | HTTPS GET | `/{prefix}/{name}` index lines |
| scanner | crates.io | HTTPS GET | `/api/v1/crates/{name}`, `/downloads`, and `/reverse_dependencies` |
| scanner | rubygems.org | HTTPS GET | `/api/v1/versions/{name}.json` |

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
- Registry hash checks for crates.io and RubyGems records.
- Reputation checks for crates.io records.

### Out of Scope
- RubyGems reputation, as RubyGems serves no download time series.
- Crates and gems from other registries.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.55.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Young only | Crate download and dependent reads only for crates created in the last 365 days | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- crates.io keeps 90 days of daily downloads in `/downloads`. Impact if wrong: the spike rule gets no input.

## Scenario Paths

**Happy path:**

> The owner scans a Rust project. A crate whose `Cargo.lock` hash differs from the index blocks.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> A registry read fails. Each check gives an `info` finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A crate or gem whose lockfile hash differs from its registry blocks.
- [ ] AC-2: A young crate with a download spike, or heavy downloads and no dependents, warns.
- [ ] AC-3: A failed read gives an `info` finding, and other registries stay unchecked.
