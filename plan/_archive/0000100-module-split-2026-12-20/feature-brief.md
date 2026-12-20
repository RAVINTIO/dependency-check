---
title: "Feature Brief - module-split"
summary: "Split registry-data and scan into single-purpose modules behind re-exports."
status: "approved"
version: "0.77.0"
---
# Feature Brief - module-split

**Feature ID:** 0000100-module-split

## Business Goal

Goal item 1 asks that each module keep one responsibility. `scan.mjs` (795 lines) holds lockfile discovery, source iteration, the allowlist, check wiring, and the scan loop. `registry-data.mjs` (648 lines) holds one client per ecosystem.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Module split | As a maintainer, I find and change one concern in one small module | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Module split | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Gains `scan/` and `registry-data/` folders. The old files re-export them |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| importers | `scan.mjs`, `registry-data.mjs` | ESM import | Same export names |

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
- Moving code out of `scan.mjs` and `registry-data.mjs` into focused modules, with no logic change.

### Out of Scope
- Splitting `known-vulnerability`, `registry-identity`, `ecosystems`, and `python-lock`. A later goal can weigh them.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every existing test passes unchanged | Clean-clone suite |
| Size | No new module over 300 lines | Line count |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002). Every export keeps its name and path.

### Assumptions
- Pure moves behind re-exports keep behaviour. Impact if wrong: the suite fails.

## Scenario Paths

**Happy path:**

> The scan runs as in 0.76.0. Each concern now sits in its own module.

**First-run path:**

> No state persists apart from the one-hour read cache.

**Error / sad path:**

> An import cycle appears. The suite fails at load, and the unit fixes the module order.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: `scan.mjs` keeps only the scan loop and re-exports. Lockfile reads, sources, the allowlist, and check wiring each sit in their own module.
- [ ] AC-2: `registry-data.mjs` re-exports per-ecosystem modules, and keeps the factory map only.
- [ ] AC-3: Every existing test passes unchanged, no new module passes 300 lines, and no import cycle exists.
