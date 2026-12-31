---
title: "Feature Brief - runtime-redirect"
summary: "The redirect rule folds the navigation target, so a URL built from parts or decoded at run time counts."
status: "approved"
version: "0.92.0"
---
# Feature Brief - runtime-redirect

**Feature ID:** 0000120-runtime-redirect

## Business Goal

Behaviour-based malware detection, item 3: run-time redirect (ADR-0103).

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Run-time redirect | As a maintainer, I see a redirect warning when a package builds or decodes its outside URL before it navigates. | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Run-time redirect | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | capabilities | changed | Fold redirect targets |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| check | npm registry | HTTPS | Packuments and tarballs |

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
- folded targets in `redirectsPage`, the floor, tests, and docs.

### Out of Scope
- other rules.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Precision | 0 benign blocks in the live sample | Live study |
| Recall | 44 of 44 siblings match | Live check |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002).

### Assumptions
- Malware hard-codes its target. Impact if wrong: a redirect through a variable passes with a warning.

## Scenario Paths

**Happy path:**

> A file joins a URL from parts and calls `location.replace`. The rule reports a redirect.

**First-run path:**

> No setup changes.

**Error / sad path:**

> A file calls `location.assign('/login')`. The rule reports nothing.

**Cross-session continuity:**

> The docs and ADRs record the rule and its score.

## Acceptance Criteria

- [ ] AC-1: `redirectsPage` is true when a navigation target folds to an outside URL. A relative path, a `www.w3.org` URL, or no value gives false.
- [ ] AC-2: The benchmark redirect rule reaches recall 1 at precision 1, and the floor holds both.
