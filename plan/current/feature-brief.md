---
title: "Feature Brief - maven-central-checksums"
summary: "Confirm Maven and sbt jar hashes against Maven Central checksum files."
status: "approved"
version: "0.60.0"
---
# Feature Brief - maven-central-checksums

**Feature ID:** 0000080-maven-central-checksums

## Business Goal

Maven and sbt records carry a hash of the local jar, but no check compares it with Maven Central. A tampered jar in a local cache passes. This row reads the Maven Central `.jar.sha1` file and blocks on a difference.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Maven Central checksums | As a Java or Scala project owner, I see a block when a resolved jar differs from Maven Central | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Maven Central checksums | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Hashes jars with SHA-1 and reads Maven Central checksum files |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | repo1.maven.org | HTTPS GET | `/maven2/{group path}/{artifact}/{version}/{artifact}-{version}.jar.sha1` |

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
- A SHA-1 hash of each cached jar beside its SHA-256 hash.
- A Maven Central client for the registry-identity check.
- The identity check for Maven records, which covers `--maven`, `--sbt`, `build.sbt.lock`, and Gradle records.

### Out of Scope
- Fetching jars that the resolver left out of the cache. ADR-0065 rejected a second resolver goal.
- Checksum files for other packagings such as `.aar` or `.war`.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.59.0 form keeps its packages and decisions | The existing suite passes |
| Hashed only | No checksum read for a Maven record with no hash | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- Maven Central keeps a `.jar.sha1` file beside each jar. Impact if wrong: a record gets an `info` finding.

## Scenario Paths

**Happy path:**

> The owner scans a Maven project with `--maven`. A jar whose SHA-1 differs from Maven Central blocks at 100 points.

**First-run path:**

> No state persists between runs. A jar that no build fetched has no hash and gets no read.

**Error / sad path:**

> A checksum read fails. The record gets an `info` finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A Maven record whose SHA-1 differs from Maven Central blocks at 100 points.
- [ ] AC-2: A matching record gets no finding. A record with no hash gets no read.
- [ ] AC-3: A failed read or a missing checksum file gives an `info` finding.
- [ ] AC-4: Each hashed `--maven` and `--sbt` record carries a `sha1-` and a `sha256-` token.
