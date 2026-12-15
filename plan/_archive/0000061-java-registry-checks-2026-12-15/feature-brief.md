---
title: "Feature Brief - java-registry-checks"
summary: "Feed deps.dev version data for Maven packages to the licence and maintenance checks."
status: "approved"
version: "0.46.0"
---
# Feature Brief - java-registry-checks

**Feature ID:** 0000061-java-registry-checks

## Business Goal

Maven packages get OSV and SBOM results only, and Gradle records carry no hash. The licence and maintenance checks skip them. This row adds a deps.dev `maven` client to the release-data clients of ADR-0054, and reads Gradle verification hashes.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Java checks | As a Java project owner, I see licence and maintenance findings for Maven packages | must-have | 1 |
| Gradle hashes | As a Gradle project owner, I see the SHA-256 hashes from `gradle/verification-metadata.xml` on my records | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Java checks, Gradle hashes | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads deps.dev version data for Maven packages |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | api.deps.dev | HTTPS | `GET /v3/systems/maven/packages/{name}/versions/{version}`, once per Maven package version per scan |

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
- Licence and maintenance checks for Maven packages.
- SHA-256 hashes from `gradle/verification-metadata.xml`.

### Out of Scope
- The reputation and registry identity checks for Java, which need download counts.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.45.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Bounded reads | One deps.dev read per Maven package version per scan, at most 2,000,000 bytes | Test counts fetches |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- deps.dev lists every licence that applies to a version. Impact if wrong: a licence tier may differ.

## Scenario Paths

**Happy path:**

> The owner scans a Java project. Each module gets licence and maintenance findings.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The deps.dev read fails. The licence check gives no finding, and the maintenance check gives an info finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A Maven package gets a licence finding from its deps.dev licences.
- [ ] AC-2: A deprecated Maven package version, or an archived GitHub source repo, gets a maintenance warn.
- [ ] AC-3: A failed read gives no licence finding and a maintenance info finding.
- [ ] AC-4: A `gradle.lockfile` beside `gradle/verification-metadata.xml` gives records with SHA-256 integrity. A missing verification file keeps the Gradle note.
