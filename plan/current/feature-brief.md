---
title: "Feature Brief - redirect-version-gate"
summary: "Block the young redirect signal for packages under 30 days with 1 maintainer, whatever the version age."
status: "approved"
version: "0.88.0"
---
# Feature Brief - redirect-version-gate

**Feature ID:** 0000115-redirect-version-gate

## Business Goal

The human chose backlog 0000114. 36 of 44 malicious siblings passed with a warning past the 7-day version gate.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Wider redirect gate | As a developer, I get a block for a redirecting package under 30 days old with 1 maintainer | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Wider redirect gate | Every acceptance criterion passes |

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
- The gate, tests, the study mode, and docs.

### Out of Scope
- The install script gate.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Precision | 0 benign matches in the live sample | Live study |
| Recall | 44 of 44 siblings block | Live check |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002).

### Assumptions
- The search sample stands for young single-maintainer packages. Impact if wrong: the false-positive rate is off.

## Scenario Paths

**Happy path:**

> A developer installs a 20-day-old redirecting package. The scan blocks it.

**First-run path:**

> No setup changes.

**Error / sad path:**

> A tarball read fails. The check gives an info finding.

**Cross-session continuity:**

> ADR-0099 records the gate and the study.

## Acceptance Criteria

- [ ] AC-1: The check blocks a redirecting package under 30 days with 1 maintainer, at any version age. It gives no block at 30 days.
- [ ] AC-2: The live study finds 0 benign matches under the package gate, and all 44 siblings block.
