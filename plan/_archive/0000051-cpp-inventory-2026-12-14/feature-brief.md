---
title: "Feature Brief - cpp-inventory"
summary: "Inventory C++ packages from Conan and vcpkg files, with licence and maintenance checks and a not-assessed mark."
status: "approved"
version: "0.33.0"
---
# Feature Brief - cpp-inventory

**Feature ID:** 0000051-cpp-inventory

## Business Goal

Today the scan finds no C++ manifest, so a C++ repo gets no report. No advisory source covers C++ packages (ADR-0025). This row lists them in the report and the SBOM, checks their licences and upkeep, and marks each one "not assessed" for vulnerabilities.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| C++ inventory | As a repo owner, I see each package from `conan.lock`, `conanfile.txt`, or `vcpkg.json` in the report and the SBOM | must-have | 1 |
| C++ licence and upkeep | As a repo owner, I see licence and maintenance findings for C++ packages | must-have | 1 |
| Not-assessed mark | As a repo owner, I see that no C++ package got a vulnerability check, and none reads as a clean allow | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads Conan and vcpkg files, and looks up port licences and homepages |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | raw.githubusercontent.com | HTTPS | `GET` of a ConanCenter recipe or a vcpkg port manifest, with no credentials |
| scanner | deps.dev API | HTTPS | The existing project lookup for a GitHub homepage |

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
- Conan 2 and Conan 1 `conan.lock` refs, and `conanfile.txt` refs with an exact version.
- `vcpkg.json` dependencies, with versions from `overrides`, `version>=`, or the baseline commit.
- Licence and maintenance findings from ConanCenter recipes and vcpkg port manifests.
- A not-assessed finding that holds each C++ package at `warn` or worse.

### Out of Scope
- `conanfile.py` recipes, which run Python to declare their requirements.
- Vulnerability advisories for C++. No feed covers them (ADR-0025).
- Recipes from Conan remotes other than ConanCenter, and vcpkg registries other than the built-in one.

### Deferred
- Resolving a vcpkg baseline commit to exact port versions. A backlog entry covers it.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.32.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Fail closed | A Conan ref or vcpkg entry in an unknown form raises a lockfile error | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- Port lookups send no credentials.

### Assumptions
- ConanCenter and the vcpkg repo keep their recipe paths. Impact if wrong: the licence check reports no licence declared.

## Scenario Paths

**Happy path:**

> The owner scans a Conan or vcpkg project. Each package shows in the report and the SBOM with its licence, its upkeep findings, and the not-assessed mark.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> A port lookup fails. The licence check reports no licence declared, and the mark still holds the package at `warn`.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each Conan ref and each vcpkg dependency gives one record, with `pkg:conan` or `pkg:generic` SBOM URLs.
- [ ] AC-2: C++ packages get licence findings from their recipe or port, and archived or low-Scorecard findings from a GitHub homepage.
- [ ] AC-3: Each C++ package carries a not-assessed finding and never reads as `allow`.
