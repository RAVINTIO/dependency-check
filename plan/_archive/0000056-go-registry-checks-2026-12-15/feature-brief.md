---
title: "Feature Brief - go-registry-checks"
summary: "Feed deps.dev version data for Go modules to the licence and maintenance checks."
status: "approved"
version: "0.41.0"
---
# Feature Brief - go-registry-checks

**Feature ID:** 0000056-go-registry-checks

## Business Goal

Go modules get OSV, hash, and SBOM results only. The licence and maintenance checks skip them. This row adds a deps.dev version client for those checks, behind one release-data interface that PyPI already fits.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Go checks | As a Go project owner, I see licence and maintenance findings for Go modules | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Go checks | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads deps.dev version data for Go modules |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | api.deps.dev | HTTPS | `GET /v3/systems/go/packages/{name}/versions/{version}`, once per module version per scan |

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
- Licence and maintenance checks for Go modules.

### Out of Scope
- The reputation and registry identity checks for Go, which need download counts.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.40.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Bounded reads | One deps.dev read per module version per scan, at most 2,000,000 bytes | Test counts fetches |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- deps.dev lists every licence that applies to a version. Impact if wrong: a licence tier may differ.

## Scenario Paths

**Happy path:**

> The owner scans a Go project. Each module gets licence and maintenance findings.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The deps.dev read fails. The licence check gives no finding, and the maintenance check gives an info finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A Go module gets a licence finding from its deps.dev licences.
- [ ] AC-2: A deprecated Go module version, or an archived GitHub source repo, gets a maintenance warn.
- [ ] AC-3: A failed read gives no licence finding and a maintenance info finding.
