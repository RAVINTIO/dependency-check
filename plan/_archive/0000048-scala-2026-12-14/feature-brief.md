---
title: "Feature Brief - scala"
summary: "Scan build.sbt.lock through the Maven adapter, with OSV, hash, dev, and SBOM checks."
status: "approved"
version: "0.30.0"
---
# Feature Brief - scala

**Feature ID:** 0000048-scala

## Business Goal

Today the scan finds no Scala lockfile, so an sbt repo gets no report. This row reads `build.sbt.lock`, the resolved Maven Central tree that the `sbt-dependency-lock` plugin writes. Each package then gets the Maven vulnerability, hash, and SBOM checks.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| sbt lockfiles | As a repo owner, I see each `build.sbt.lock` module scanned as a Maven package | must-have | 1 |
| Scala checks | As a repo owner, I see Maven advisories, SHA-1 hash results, and dev flags for Scala packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `build.sbt.lock` through the Maven adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `Maven` |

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
- `build.sbt.lock` with `lockVersion` 1.
- Dev flags from test-only configurations, and SHA-1 hashes.
- OSV, hash, and SBOM results through the Maven adapter.

### Out of Scope
- Direct flags. The lockfile marks none.

### Deferred
- An sbt resolver for repos without the plugin, like the Maven resolver. A backlog entry covers it.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.29.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | Text that is not JSON, or a `lockVersion` other than 1, raises a lockfile error | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- The plugin keeps `lockVersion` 1 for this format. Impact if wrong: a later format raises a lockfile error until an adapter update.

## Scenario Paths

**Happy path:**

> The owner scans an sbt repo with `build.sbt.lock`. Each module gets Maven OSV, hash, and SBOM results.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> An sbt repo has no plugin. The scan finds no Scala lockfile there, and the docs say so.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each dependency gives one Maven record named `org:name`, and a test-only dependency reads dev.
- [ ] AC-2: A `sha1:` artifact hash becomes a `sha1-` integrity, and the lockfile entry notes no direct flags.
- [ ] AC-3: Scala packages get OSV advisories under ecosystem `Maven` and `pkg:maven` SBOM URLs.
