---
title: "Feature Brief - ecosystem-adapters"
summary: "Split npm parsing from the checks behind an adapter, scan lockfiles in any folder, read workspace dependencies as direct, and fail the gate when a lockfile goes unread."
status: "approved"
version: "0.14.0"
---
# Feature Brief - ecosystem-adapters

**Feature ID:** 0000034-ecosystem-adapters

## Business Goal

The north star extends the scanner to every major package ecosystem. Today the scanner reads one npm lockfile at the repo root, and every module assumes npm. A monorepo hides most of its lockfiles, and a workspace dependency never reads as direct. A scan that reads nothing still passes a CI gate. This row adds the seam that later ecosystem rows plug into, and closes both gaps.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Lockfile search | As a repo owner, I see every lockfile in my repo scanned, with its path | must-have | 1 |
| Workspace direct | As a repo owner, I see workspace dependencies marked as direct | must-have | 1 |
| Fail-closed gate | As a CI owner, I see the gate fail when a lockfile goes unread | must-have | 1 |
| Ecosystem seam | As a maintainer, I add an ecosystem through one adapter, and each check states the ecosystems it serves | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All four | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the adapter registry, the lockfile search, workspace direct dependencies, and exit code 3 |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/git/trees/{ref}?recursive=1` |
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |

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
- An adapter registry with one npm adapter for `package-lock.json` versions 2 and 3.
- A check field that names the ecosystems the check serves. Every current check names npm.
- A lockfile search in the GitHub tree and in the `--path` folder, outside `node_modules`.
- A `lockfiles` list on each repo entry, and `ecosystem` and `lockfile` fields on each package.
- Workspace folder entries add their dependencies to the direct set.
- Exit code 3 and the `--allow-skips` flag.

### Out of Scope
- Other npm lockfile forms and other ecosystems. Later roadmap rows add them.
- A flag that limits the search to some folders.
- State between scans.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Calls | 1 tree call per GitHub repo, plus 1 contents call per lockfile | Test counts fake fetch calls |
| Bounds | At most 100 lockfiles per repo, and at most 200,000 walk entries per local folder | Tests with oversized input |
| Stability | An npm-only repo with one root lockfile keeps the same decisions and scores as 0.13.0 | The existing suite passes |
| Token safety | The token goes to the API host only | Test inspects request hosts |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- Report files never replace an older file (ADR-0013).

### Assumptions
- Most monorepos hold fewer than 100 lockfiles. Impact if wrong: the extra lockfiles record a skip, and the run exits 3.

## Scenario Paths

**Happy path:**

> The owner scans a monorepo folder with two lockfiles. The report lists both, and workspace dependencies read as direct.

**First-run path:**

> No state persists between runs. Each run searches the tree afresh.

**Error / sad path:**

> One lockfile fails to parse. The report records its skip, and the run exits 3 unless the owner passes `--allow-skips`.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A scan finds every `package-lock.json` outside `node_modules` and scans each one. The repo entry lists each with its path, ecosystem, and status. Each package names its ecosystem and lockfile.
- [ ] AC-2: A GitHub scan lists the tree with one call. A truncated tree reads the root lockfile only and records a skip. Past 100 lockfiles, the rest record a skip.
- [ ] AC-3: A dependency that a workspace folder entry declares reads as direct.
- [ ] AC-4: The run exits 3 when a found lockfile goes unread or no lockfile scans. A block still exits 1. `--allow-skips` turns exit 3 into 0.
- [ ] AC-5: Each check runs only on packages of an ecosystem it names. An npm repo with one root lockfile keeps the 0.13.0 decisions and scores.
- [ ] AC-6: The unused rule judges each lockfile against its own direct set.
