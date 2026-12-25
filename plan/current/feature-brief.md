---
title: "Feature Brief - redirect-sibling-check"
summary: "Measure the young redirect rule on every package from the stonebrook-amber account."
status: "approved"
version: "0.87.0"
---
# Feature Brief - redirect-sibling-check

**Feature ID:** 0000113-redirect-sibling-check

## Business Goal

The human asked to check the siblings of `stonebrook-amber` against the rule of ADR-0099.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Redirect sibling study | As a maintainer, I can rerun a study of one npm account against the young redirect rule | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Redirect sibling study | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | corpus study | new | Measure one account |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| study | npm registry | HTTPS | Search, packuments, and tarballs |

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
- The study script, its tests, and the recorded result.

### Out of Scope
- Changes to the rule.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Safety | No package code runs | Review |
| Repeatability | The study reruns from one command | Live run |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002).

### Assumptions
- The npm search lists every package of the account. Impact if wrong: the study undercounts siblings.

## Scenario Paths

**Happy path:**

> The maintainer runs the study for one account and reads one record per package.

**First-run path:**

> The study needs no setup beyond network access to the registry.

**Error / sad path:**

> A tarball read fails. The record says `error` with the reason.

**Cross-session continuity:**

> The docs keep the dated result.

## Acceptance Criteria

- [ ] AC-1: `classify` returns `match`, `blocks-now`, `miss`, or `error` per the design rules, under offline tests.
- [ ] AC-2: The live study runs over the account, and the docs record how many siblings the rule catches.
