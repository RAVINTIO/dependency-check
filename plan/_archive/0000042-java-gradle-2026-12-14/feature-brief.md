---
title: "Feature Brief - java-gradle"
summary: "Scan Gradle lockfiles through a Maven adapter, with OSV, hash, and SBOM checks."
status: "approved"
version: "0.24.0"
---
# Feature Brief - java-gradle

**Feature ID:** 0000042-java-gradle

## Business Goal

Today the scan finds no Gradle lockfile, so a Java repo built with Gradle gets no report. This row adds a Maven adapter. Each package then gets the vulnerability, hash, and SBOM checks.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Gradle lockfiles | As a repo owner, I see each `gradle.lockfile` package scanned, with dev flags from its configurations | must-have | 1 |
| Java checks | As a repo owner, I see Maven advisories and `pkg:maven` SBOM entries for Java packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `gradle.lockfile` through a Maven adapter |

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
- `gradle.lockfile` files in any folder.
- Dev flags from the configurations each entry names.
- OSV, hash, and SBOM results for Java packages.

### Out of Scope
- Direct flags. `build.gradle` is code, so the scanner cannot read it.
- `buildscript-gradle.lockfile`, `settings-gradle.lockfile`, and `gradle/verification-metadata.xml` hashes.

### Deferred
- Licence and maintenance checks for Java. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.23.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | A line that is not `group:artifact:version=configurations` raises a lockfile error with its line | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- A `test*` configuration name marks a test-only classpath. Impact if wrong: a package reads dev by mistake.

## Scenario Paths

**Happy path:**

> The owner scans a Gradle repo. Each package gets OSV, hash, and SBOM results, with dev flags from its configurations.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> A repo does not enable dependency locking. The scan finds no Gradle lockfile there.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each lockfile line gives one record, and comment and `empty=` lines give none.
- [ ] AC-2: An entry with only `test*` configurations reads dev, and the lockfile entry notes no direct flags.
- [ ] AC-3: Packages get OSV advisories under ecosystem `Maven` and `pkg:maven/group/artifact` SBOM URLs.
