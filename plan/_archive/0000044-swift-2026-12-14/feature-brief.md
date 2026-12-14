---
title: "Feature Brief - swift"
summary: "Scan SwiftPM lockfiles through a SwiftURL adapter, with OSV, hash, and SBOM checks."
status: "approved"
version: "0.26.0"
---
# Feature Brief - swift

**Feature ID:** 0000044-swift

## Business Goal

Today the scan finds no Swift lockfile, so a Swift repo gets no report. This row adds a SwiftURL adapter. Each package then gets the vulnerability, hash, and SBOM checks.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| SwiftPM lockfiles | As a repo owner, I see each `Package.resolved` pin scanned, named by its repo URL | must-have | 1 |
| Swift checks | As a repo owner, I see SwiftURL advisories and `pkg:swift` SBOM entries for Swift packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `Package.resolved` through a SwiftURL adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `SwiftURL` |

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
- `Package.resolved` versions 1, 2, and 3.
- Package names from the pin URL, in lowercase with no scheme.
- OSV, hash, and SBOM results for Swift packages.

### Out of Scope
- Direct flags. `Package.swift` is code, so the scanner cannot read it.
- Local and file system pins. They name code in the repo or on disk.

### Deferred
- Licence and maintenance checks for Swift. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.25.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | A lockfile that is not SwiftPM JSON, or a version other than 1 to 3, raises a lockfile error | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- OSV records SwiftURL names in lowercase. Impact if wrong: a mixed-case advisory name goes unmatched.

## Scenario Paths

**Happy path:**

> The owner scans a Swift app. Each pin gets OSV, hash, and SBOM results under its repo URL.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> A library does not commit `Package.resolved`. The scan finds no Swift lockfile there.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each remote pin gives one record named by its URL, and local pins give none.
- [ ] AC-2: A branch pin takes its revision as the version, and the lockfile entry notes no direct flags.
- [ ] AC-3: Packages get OSV advisories under ecosystem `SwiftURL` and `pkg:swift` SBOM URLs.
