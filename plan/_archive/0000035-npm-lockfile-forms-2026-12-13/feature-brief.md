---
title: "Feature Brief - npm-lockfile-forms"
summary: "Read npm 6 lockfiles, npm-shrinkwrap.json, and classic yarn.lock files through the npm adapter, with package.json for direct and dev flags."
status: "approved"
version: "0.15.0"
---
# Feature Brief - npm-lockfile-forms

**Feature ID:** 0000035-npm-lockfile-forms

## Business Goal

The npm adapter reads `package-lock.json` versions 2 and 3 only. Repos that install from `npm-shrinkwrap.json`, an npm 6 lockfile, or a classic `yarn.lock` go unscanned. Since 0.14.0 an unread lockfile fails the gate, but a `yarn.lock` is not even found. This row reads those three forms, so their packages get every npm check.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Shrinkwrap | As a repo owner, I see `npm-shrinkwrap.json` scanned like `package-lock.json` | must-have | 1 |
| npm 6 lockfiles | As a repo owner, I see an npm 6 lockfile scanned, with direct flags from `package.json` | must-have | 1 |
| Classic yarn | As a repo owner, I see a classic `yarn.lock` scanned, with direct and dev flags from `package.json` | must-have | 1 |
| Manifest note | As a repo owner, I see a note when the scan could not set direct or dev flags | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All four | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the shrinkwrap name, the npm 6 and classic yarn parsers, the `package.json` read, and the lockfile note |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type, for the lockfile and its `package.json` |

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
- `npm-shrinkwrap.json` in versions 1 to 3, read as `package-lock.json` is.
- npm 6 lockfiles, `lockfileVersion` 1, in either file name.
- Classic `yarn.lock` files, with aliases, folder entries, and sha1-only hashes.
- A read of the `package.json` beside an npm 6 lockfile or a `yarn.lock`.
- An optional `note` on a lockfile entry when the flags are incomplete.
- A clear unread reason for a Yarn 2+ lockfile.

### Out of Scope
- `pnpm-lock.yaml` and Yarn 2+ lockfiles. Row 0000052 adds them.
- Workspace manifests of a Yarn workspace root.

### Deferred
- Yarn workspace manifests. A backlog entry holds it. Until then a Yarn workspace root gets the note, and every dev flag reads false.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Calls | At most 1 extra contents call per npm 6 or yarn lockfile | Test counts fake fetch calls |
| Speed | The 2048-entry React `yarn.lock` parses in under 1 second | Test times the parse of a generated 5000-entry lockfile |
| Stability | A v2 or v3 `package-lock.json` keeps the same packages and flags as 0.14.0 | The existing suite passes |
| Fail closed | A missing manifest never marks a package dev | Test reads a yarn lockfile with no manifest |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- An unread lockfile fails the gate (ADR-0026).

### Assumptions
- Real npm 6 lockfiles record a plain version for registry entries. Impact if wrong: the lockfile reads as unread, and the run exits 4.

## Scenario Paths

**Happy path:**

> The owner scans a repo with a `yarn.lock` and a `package.json`. Each package gets every npm check, with direct and dev flags from the manifest.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> The `package.json` is missing. The scan still checks every package, marks none as direct or dev, and notes why on the lockfile entry.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A scan finds `npm-shrinkwrap.json` and `yarn.lock` files and scans each one beside any `package-lock.json`.
- [ ] AC-2: An npm 6 lockfile yields one package per name and version. Depth, dev, and bundle flags come from its tree, and direct flags from `package.json`.
- [ ] AC-3: A classic `yarn.lock` yields one package per name and version, with real names for aliases and no folder entries.
- [ ] AC-4: A yarn package reads dev only when `package.json` dev dependencies alone reach it.
- [ ] AC-5: A missing or unreadable manifest, or a Yarn workspace root, adds a note to the lockfile entry and marks no package dev.
- [ ] AC-6: A Yarn 2+ lockfile records an unread reason that names the format.
