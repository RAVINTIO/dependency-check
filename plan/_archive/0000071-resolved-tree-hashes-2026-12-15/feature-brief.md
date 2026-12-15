---
title: "Feature Brief - resolved-tree-hashes"
summary: "Give Maven and sbt resolved packages SHA-256 hashes from the local jar cache."
status: "approved"
version: "0.51.0"
---
# Feature Brief - resolved-tree-hashes

**Feature ID:** 0000071-resolved-tree-hashes

## Business Goal

Packages from `--maven` and `--sbt` trees carry no hash, so each warns on `integrity-missing`. This row hashes the jar each resolver leaves in its local cache.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Resolved hashes | As a JVM project owner, I see a SHA-256 hash for each resolved package whose jar sits in the local cache | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Resolved hashes | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Hashes cached jars after a resolver run |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | local jar caches | file read | `~/.m2/repository` and the Coursier paths sbt prints |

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
- SHA-256 hashes of cached jars for `--maven` and `--sbt` records.

### Out of Scope
- Remote checksum reads from Maven Central.
- Downloads of jars the cache lacks.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.50.0 form keeps its packages, findings, and decisions | The existing suite passes |
| No network | Hashes come from local files only | Test with no fetch |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- The Maven local repo sits at `~/.m2/repository`. Impact if wrong: Maven records keep no hash.

## Scenario Paths

**Happy path:**

> The owner scans with `--sbt`. Each resolved package carries a hash and passes `integrity-missing`.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> A jar is missing from the cache. Its record keeps no hash and warns as before.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: An sbt record gets the SHA-256 of the jar on its classpath.
- [ ] AC-2: A Maven record gets the SHA-256 of its jar in the local Maven repo.
- [ ] AC-3: A record whose jar is missing keeps no hash, and the parsers accept resolver text with no hash lines.
