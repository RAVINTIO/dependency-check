---
title: "Feature Brief - java-maven"
summary: "Resolve Maven projects with the Maven resolver, with OSV, hash, and SBOM checks."
status: "approved"
version: "0.25.0"
---
# Feature Brief - java-maven

**Feature ID:** 0000043-java-maven

## Business Goal

Today the scan finds no Maven tree, so a Java repo built with Maven gets no report. This row runs the Maven resolver on request. Each package then gets the vulnerability, hash, and SBOM checks.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Maven resolver | As a repo owner, I see each package of a `pom.xml` project scanned, with direct and dev flags | must-have | 1 |
| Resolver skips | As a repo owner, I see a skip with a reason when the scan cannot run the resolver | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Runs the Maven resolver on a local `pom.xml` project when asked |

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
- A `pom.xml` project in a local folder, resolved with `--maven`.
- Direct flags from tree depth, and dev flags from scope `test`.
- A skip with a reason for every `pom.xml` the scan does not resolve.

### Out of Scope
- Running the resolver in a GitHub-mode scan. It has no checkout.
- Running the resolver without the person's request. Build extensions can run code.

### Deferred
- Resolution in GitHub mode through a clone. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.24.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | A resolver that fails or runs past its time limit gives a skip with a reason | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- The root `pom.xml` lists every module. Impact if wrong: a module outside the reactor goes unscanned.

## Scenario Paths

**Happy path:**

> The owner scans a local Maven project with `--maven`. Each package gets OSV, hash, and SBOM results, with direct and dev flags.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> The owner scans without `--maven`. Each root `pom.xml` gets a skip, and the scan exits 4.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each tree package gives one record, and module coordinates give none.
- [ ] AC-2: Depth 1 packages read direct, and scope `test` reads dev.
- [ ] AC-3: A scan without `--maven`, or in GitHub mode, skips each root `pom.xml` with a reason.
