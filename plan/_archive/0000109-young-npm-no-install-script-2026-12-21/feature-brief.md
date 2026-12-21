---
title: "Feature Brief - young-npm-no-install-script"
summary: "Block young single-maintainer npm packages whose entry file redirects the browser to an outside URL."
status: "approved"
version: "0.84.0"
---
# Feature Brief - young-npm-no-install-script

**Feature ID:** 0000109-young-npm-no-install-script

## Business Goal

North-star item 7 asks to close backlog 0000095. Young npm malware with no install script, such as `stonebrook-amber`, gets only a warn until an advisory exists.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Young redirect block | As a maintainer, a young single-maintainer npm package whose entry file redirects to an outside URL blocks my scan | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Young redirect block | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Gains the young redirect block |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| registry identity | npm tarball | tarball client | Bytes only, cached per run |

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
- A block for a young redirect entry file, and the study script.

### Out of Scope
- Other tarball signals and other ecosystems.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| False positives | 0 of 396 study packages | `young-tarball-study.mjs` |
| Safety | No package code runs | Code read: bytes only |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002).

### Assumptions
- The entry is `main` or `index.js`. Impact if wrong: a redirect in another file passes.

## Scenario Paths

**Happy path:**

> A scan meets `stonebrook-amber@1.0.0` within its first week. The registry identity check blocks it.

**First-run path:**

> The rule runs with the default checks and needs no setting.

**Error / sad path:**

> The tarball read fails. The check gives an info finding and no block.

**Cross-session continuity:**

> The study script reruns the false-positive count live.

## Acceptance Criteria

- [ ] AC-1: A young npm package with 1 maintainer and no install script blocks at 80 points when its entry file redirects to an outside URL.
- [ ] AC-2: A failed tarball read gives an info finding, and a package outside the gate gets no tarball read.
