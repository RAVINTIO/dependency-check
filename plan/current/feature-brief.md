---
title: "Feature Brief - rust"
summary: "Scan Go modules through a Go adapter, with OSV, standard library, hash, and SBOM checks."
status: "approved"
version: "0.20.0"
---
# Feature Brief - rust

**Feature ID:** 0000038-rust

## Business Goal

Today the scan finds no Go file, so a Go repo gets no report. This row adds a Go adapter. Each module then gets the vulnerability, hash, and SBOM checks. The Go toolchain itself gets standard library advisories.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Go modules | As a repo owner, I see each `rust.mod` module scanned, with direct flags and `rust.sum` hashes | must-have | 1 |
| Go checks | As a repo owner, I see Go advisories for modules and the standard library, and `pkg:golang` SBOM entries | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `rust.mod` and `rust.sum` through a Go adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `Go` |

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
- `rust.mod` files with `require` and `replace` directives, and the `rust.sum` beside each one.
- A `stdlib` record from the `toolchain` or `rust` directive.
- OSV, hash, and SBOM results for Go modules.

### Out of Scope
- `rust.work` workspaces and `vendor/modules.txt`. Each module's own `rust.mod` still scans.
- Reachability through `govulncheck`. It needs the Go toolchain.

### Deferred
- Licence and maintenance checks for Go. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.19.0 npm and Python form keeps its packages and flags | The existing suite passes |
| Fail closed | A `rust.mod` line the parser cannot read raises a lockfile error with its line | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- A `rust.mod` from Go 1.17 on lists the whole build graph. Impact if wrong: an older file misses indirect modules.

## Scenario Paths

**Happy path:**

> The owner scans a Go repo. Each module gets OSV, hash, and SBOM results, and the toolchain gets standard library advisories.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> The `rust.sum` is missing. Every module reads unhashed, and the lockfile entry notes why.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each `require` line gives one module, direct unless marked `// indirect`, with replacements applied.
- [ ] AC-2: Each module takes its `h1:` hash from `rust.sum`, and `integrity-missing` accepts it.
- [ ] AC-3: Modules and the `stdlib` record get OSV advisories under ecosystem `Go`, and `pkg:golang` SBOM URLs.
