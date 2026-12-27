---
title: "Feature Brief - redirect-literal-url"
summary: "Tie the redirect signal to a hard-coded URL at the navigation call, and read the exports entry."
status: "approved"
version: "0.89.0"
---
# Feature Brief - redirect-literal-url

**Feature ID:** 0000117-redirect-literal-url

## Business Goal

The human chose backlog 0000116. A bundled sign-in app matched the redirect signal with no hard-coded target.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Literal redirect URL | As a developer, I get a redirect block only when the entry file sends the page to a hard-coded outside URL | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Literal redirect URL | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | registry-identity | existing | Young redirect block |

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
- The URL tie, the `exports` entry, tests, the study, and docs.

### Out of Scope
- The age gate.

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

> A young package's `exports` entry calls `window.location.assign('https://x.io')`. The scan blocks it.

**First-run path:**

> No setup changes.

**Error / sad path:**

> A bundled app sets `location.href` to a variable. The scan gives no redirect block.

**Cross-session continuity:**

> ADR-0099 records the rule and the study.

## Acceptance Criteria

- [ ] AC-1: `redirectsPage` matches only a quoted outside URL at the call or the assignment. The check reads the `exports` entry as well as `main`.
- [ ] AC-2: The live study finds 0 benign blocks, and all 44 siblings match.
