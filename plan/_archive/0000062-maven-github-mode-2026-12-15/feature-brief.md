---
title: "Feature Brief - maven-github-mode"
summary: "Resolve root pom.xml files in a GitHub-mode scan from the repo archive, behind --maven."
status: "approved"
version: "0.39.0"
---
# Feature Brief - maven-github-mode

**Feature ID:** 0000062-maven-github-mode

## Business Goal

A GitHub-mode scan skips each root `pom.xml` and exits 4, even with `--maven`. This row fetches the repo archive into a scratch folder and runs the resolver there, behind the same flag.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Archive resolve | As an organisation owner, I see Maven packages in a GitHub-mode scan with `--maven` | must-have | 1 |
| Safe extract | As an organisation owner, I trust that the archive writes stay in a scratch folder that the scan removes | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Extracts repo archives and runs the Maven resolver |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| Scratch folders | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/tarball`, once per repo with a root `pom.xml` |
| scanner | local `mvn` | process | The ADR-0037 `tree` goal |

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
- Root `pom.xml` files in a GitHub-mode scan with `--maven`.

### Out of Scope
- A sandbox for the Maven run. The flag's warning stands.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.38.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Containment | No archive entry writes outside the scratch folder, and the scan removes the folder | Test reads a crafted archive |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- The archive holds the default branch, as the tree does. Impact if wrong: the resolved tree differs from the tree paths.

## Scenario Paths

**Happy path:**

> The owner scans an organisation with `--maven`. Each root `pom.xml` resolves from its repo archive.

**First-run path:**

> No state persists between runs. The scratch folder goes when the repo scan ends.

**Error / sad path:**

> The archive fetch fails. Each root `pom.xml` in the repo gets a skip with the cause.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: With `--maven`, a GitHub-mode root `pom.xml` resolves from the repo archive.
- [ ] AC-2: An archive entry with a `..` or absolute path writes nothing, and the scan removes the scratch folder.
- [ ] AC-3: Without `--maven`, or on a failed fetch, each root `pom.xml` skips with its reason.
