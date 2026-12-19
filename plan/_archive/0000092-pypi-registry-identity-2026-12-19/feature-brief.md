---
title: "Feature Brief - pypi-registry-identity"
summary: "Block a removed PyPI package or version and warn on a young one."
status: "approved"
version: "0.70.0"
---
# Feature Brief - pypi-registry-identity

**Feature ID:** 0000092-pypi-registry-identity

## Business Goal

The corpus audit in ADR-0085 caught 0 of 5 malicious PyPI packages. PyPI had removed each one, but no check reads PyPI for identity. This row adds PyPI to the registry identity check (backlog 0000090, north-star goal item 1).

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| PyPI registry identity | As a Python project owner, I see a block when PyPI doesn't list a locked package or version, so that I catch removed malware | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | PyPI registry identity | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads the PyPI project JSON and reports identity and age findings |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | pypi.org | HTTPS GET | `/pypi/{name}/json`: `releases` maps each version to files with `upload_time_iso_8601` |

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
- A PyPI project client that reads one URL per name, with a run cache.
- PyPI in `IDENTITY_ECOSYSTEMS`, with not-found blocks and age warns.

### Out of Scope
- Hash comparison with PyPI digests. A lock lists many wheels per version, and the lockfile already pins them.
- Index URLs from `requirements.txt`. No parser reads them today.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.69.0 form keeps its packages and decisions | The existing suite passes |
| Request cost | At most 1 PyPI project read per name per run | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- PyPI answers 404 for a removed project. Impact if wrong: a removed package gets an `info` finding.

## Scenario Paths

**Happy path:**

> The owner scans a repo with a `requirements.txt` that pins a removed package. The record blocks at 80 points.

**First-run path:**

> No state persists between runs. Each run reads PyPI afresh.

**Error / sad path:**

> A PyPI read fails or times out. The record gets an `info` finding and no block.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A PyPI record whose project answers 404 blocks at 80 points.
- [ ] AC-2: A record whose version PyPI doesn't list, or lists with no files, blocks at 80 points.
- [ ] AC-3: A version uploaded under 7 days ago warns at 20. A project first uploaded under 30 days ago warns at 20.
- [ ] AC-4: A record resolved from another host or from git gets an `info` finding and no read. A failed read gives an `info` finding.
- [ ] AC-5: A live rerun of `test/fixtures/corpus/audit.mjs` flags 5 of 5 PyPI corpus records.
