---
title: "Feature Brief - ruby-registry-checks"
summary: "Feed RubyGems version data for gems to the licence and maintenance checks."
status: "approved"
version: "0.43.0"
---
# Feature Brief - ruby-registry-checks

**Feature ID:** 0000058-ruby-registry-checks

## Business Goal

gems get OSV, hash, and SBOM results only. The licence and maintenance checks skip them. This row adds a RubyGems client to the release-data clients of ADR-0054.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Ruby checks | As a Ruby project owner, I see licence and maintenance findings for gems | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Ruby checks | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads RubyGems version data for gems |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | rubygems.org | HTTPS | `GET /api/v2/rubygems/{name}/versions/{version}.json`, once per gem version per scan |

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
- Licence and maintenance checks for gems.

### Out of Scope
- The reputation and registry identity checks for Ruby, which need download counts.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.42.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Bounded reads | One RubyGems read per gem version per scan, at most 1,000,000 bytes | Test counts fetches |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- A gem's `licenses` list offers a choice of licence. Impact if wrong: a licence tier may differ.

## Scenario Paths

**Happy path:**

> The owner scans a Ruby project. Each module gets licence and maintenance findings.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The RubyGems read fails. The licence check gives no finding, and the maintenance check gives an info finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A gem gets a licence finding from its RubyGems licences.
- [ ] AC-2: A yanked gem version, or an archived GitHub source repo, gets a maintenance warn.
- [ ] AC-3: A failed read gives no licence finding and a maintenance info finding.
