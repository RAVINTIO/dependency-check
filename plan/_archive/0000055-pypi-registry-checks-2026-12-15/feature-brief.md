---
title: "Feature Brief - pypi-registry-checks"
summary: "Feed PyPI registry data to the licence and maintenance checks, and read pdm.lock and pylock.toml."
status: "approved"
version: "0.40.0"
---
# Feature Brief - pypi-registry-checks

**Feature ID:** 0000055-pypi-registry-checks

## Business Goal

PyPI packages get OSV, hash, and SBOM results only. The licence and maintenance checks skip them, and `pdm.lock` and `pylock.toml` go unread. This row adds a PyPI JSON client for those checks and reads both lockfiles.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| PyPI checks | As a Python project owner, I see licence and maintenance findings for PyPI packages | must-have | 1 |
| More lockfiles | As a Python project owner, I see records from `pdm.lock` and `pylock.toml` | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads PyPI release data and two more Python lockfiles |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | pypi.org | HTTPS | `GET /pypi/{name}/{version}/json`, once per package version per scan |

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
- Licence and maintenance checks for PyPI packages.
- `pdm.lock` and `pylock.toml` records.

### Out of Scope
- The reputation and registry identity checks for PyPI, which need download counts and private index rules.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.39.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Bounded reads | One PyPI read per package version per scan, at most 5,000,000 bytes | Test counts fetches |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- A PyPI licence classifier names one licence. Impact if wrong: a licence tier may differ.

## Scenario Paths

**Happy path:**

> The owner scans a Python project. PyPI packages get licence and maintenance findings, and a `pdm.lock` or `pylock.toml` gives records.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The PyPI read fails. The licence check gives no finding, and the maintenance check gives an info finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A PyPI package gets a licence finding from its licence expression, licence id, or classifiers.
- [ ] AC-2: A yanked PyPI version, or an archived GitHub project, gets a maintenance warn.
- [ ] AC-3: `pdm.lock` and `pylock.toml` give records with hashes, dev flags, and direct names from `pyproject.toml`.
