---
title: "Feature Brief - pnpm-11-lockfile"
summary: "Read pnpm-lock.yaml and Yarn 2+ yarn.lock files through the npm adapter, with a YAML subset reader."
status: "approved"
version: "0.17.0"
---
# Feature Brief - pnpm-11-lockfile

**Feature ID:** 0000054-pnpm-11-lockfile

## Business Goal

The npm adapter reads ## Business Goal

Since 0.16.0 the npm adapter reads npm 6, shrinkwrap, and classic Yarn lockfiles. A `pnpm-lock.yaml` goes unfound, and a Yarn 2+ `yarn.lock` reads as unread, which exits 4. pnpm and Yarn 2+ are common in large JavaScript repos. This row reads both forms, so their packages get every npm check.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| YAML reader | As a repo owner, I see a lockfile with YAML the reader can't handle reported unread with a line number | must-have | 1 |
| pnpm lockfiles | As a repo owner, I see a `pnpm-lock.yaml` scanned, with direct and dev flags from its importers | must-have | 1 |
| Yarn 2+ lockfiles | As a repo owner, I see a Yarn 2+ `yarn.lock` scanned, with direct and dev flags from `package.json` | must-have | 1 |
| Yarn checksum | As a repo owner, I see a Yarn 2+ package get an info finding for its hash, not a 20-point warn | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All four | Every acceptance criterion passes |

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds a YAML subset reader, the pnpm and Yarn 2+ parsers, and the `pnpm-lock.yaml` name |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type, for the lockfile and, for `yarn.lock` only, its `package.json` |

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
- A YAML subset reader: block maps, block lists, one-line flow maps and lists, quoted and plain scalars, comments, and `---` document marks.
- `pnpm-lock.yaml` in lockfile versions 5.x, 6.x, and 9.x, with every importer and both documents of a pnpm 9 file.
- Yarn 2+ `yarn.lock` in `__metadata` versions 4 to 10.
- A 0-point info finding for the missing npm hash of a Yarn 2+ package.

### Out of Scope
- YAML anchors, aliases, tags, block scalars, and flow nodes over more than one line. The reader refuses them by line.
- Registry names from `.npmrc` or `.yarnrc.yml`. A pnpm or Yarn 2+ package with no tarball URL skips the registry identity check, as today.
- Bun `bun.lock` files.

### Deferred
- Yarn workspace manifests (backlog 0000053) stay deferred. A Yarn 2+ workspace root gets the same note as a classic one.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Calls | No extra contents call for `pnpm-lock.yaml`. At most 1 for a Yarn 2+ `yarn.lock` | Test counts fake fetch calls |
| Speed | A generated 5000-package `pnpm-lock.yaml` parses in under 1 second | Test times the parse |
| Stability | Every lockfile form from 0.16.0 keeps the same packages and flags | The existing suite passes |
| Fail closed | A YAML form outside the subset never yields a partial package list | Test reads an anchor and expects an error |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- An unread lockfile fails the gate (ADR-0026).

### Assumptions
- pnpm and Yarn write no YAML outside the subset. Impact if wrong: the lockfile reads as unread with a line number, and the run exits 4.

## Scenario Paths

**Happy path:**

> The owner scans a pnpm workspace repo. Each package gets every npm check, with direct and dev flags from the importers.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> The `pnpm-lock.yaml` holds an anchor. The scan lists the lockfile as unread with the line number, and exits 4.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A scan finds `pnpm-lock.yaml` files and scans each one beside any other lockfile.
- [ ] AC-2: A pnpm lockfile in version 5.x, 6.x, or 9.x yields one package per name and version, with direct and dev flags from its importers.
- [ ] AC-3: A Yarn 2+ `yarn.lock` yields one package per name and version, with no workspace, folder, or patch entries, and dev flags from `package.json`.
- [ ] AC-4: A Yarn 2+ package gets a 0-point info finding for its missing npm hash.
- [ ] AC-5: YAML outside the subset, or an unknown lockfile version, records an unread reason that names the line or version.
