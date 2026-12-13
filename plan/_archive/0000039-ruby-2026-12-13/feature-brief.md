---
title: "Feature Brief - ruby"
summary: "Scan Bundler lockfiles through a RubyGems adapter, with OSV, hash, and SBOM checks."
status: "approved"
version: "0.21.0"
---
# Feature Brief - ruby

**Feature ID:** 0000039-ruby

## Business Goal

Today the scan finds no Ruby lockfile, so a Ruby repo gets no report. This row adds a RubyGems adapter. Each gem then gets the vulnerability, hash, and SBOM checks.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Bundler lockfiles | As a repo owner, I see each `Gemfile.lock` gem scanned, with direct flags and checksums | must-have | 1 |
| Ruby checks | As a repo owner, I see RubyGems advisories and `pkg:gem` SBOM entries for Ruby gems | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `Gemfile.lock` through a RubyGems adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `RubyGems` |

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
- `Gemfile.lock` files with `GEM`, `GIT`, `PATH`, `DEPENDENCIES`, and `CHECKSUMS` sections.
- Direct flags from `DEPENDENCIES` and from the repo's own `PATH` gems.
- OSV, hash, and SBOM results for gems.

### Out of Scope
- Dev and test groups. `Gemfile.lock` does not record them, so every gem reads runtime.
- `gems.locked`, the rare alternative name.

### Deferred
- Licence and maintenance checks for Ruby. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.20.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | A spec line the parser cannot read raises a lockfile error with its line | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- A gem version holds no `-`, so the first `-` starts the platform. Impact if wrong: a version reads short.

## Scenario Paths

**Happy path:**

> The owner scans a Ruby repo. Each gem gets OSV, hash, and SBOM results, with direct flags from `DEPENDENCIES`.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> A lockfile predates `CHECKSUMS`. Each registry gem warns for a missing hash.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each gem version gives one record, platform copies merge, and `PATH` gems give none.
- [ ] AC-2: `DEPENDENCIES` and `PATH` gem dependencies read direct, and checksums become the gem hash.
- [ ] AC-3: Gems get OSV advisories under ecosystem `RubyGems` and `pkg:gem` SBOM URLs.
