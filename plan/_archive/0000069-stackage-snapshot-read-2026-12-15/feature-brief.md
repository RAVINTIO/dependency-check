---
title: "Feature Brief - stackage-snapshot-read"
summary: "Record the direct dependencies of a Stack project, with versions from its verified Stackage snapshot."
status: "approved"
version: "0.34.0"
---
# Feature Brief - stackage-snapshot-read

**Feature ID:** 0000069-stackage-snapshot-read

## Business Goal

A Stack project takes most packages from its Stackage snapshot, which `stack.yaml.lock` names by URL only. Today those packages get no record. This row reads the direct dependencies from `package.yaml` and takes their versions from the snapshot. The scan checks the snapshot against the SHA-256 the lockfile pins.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Snapshot records | As a repo owner, I see each direct dependency of a Stack project scanned at its snapshot version | must-have | 1 |
| Verified snapshot | As a repo owner, I trust that the snapshot the scan read is the one the lockfile pins | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `package.yaml` and the Stackage snapshot beside each `stack.yaml.lock` |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | raw.githubusercontent.com | HTTPS | `GET` of a snapshot under `commercialhaskell/stackage-snapshots`, with no credentials |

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
- Direct dependency names from `package.yaml` beside `stack.yaml.lock`.
- Snapshot versions from the snapshot that the lockfile pins, checked by size and SHA-256.

### Out of Scope
- Transitive snapshot packages. No Stack file lists them.
- `.cabal` files, whose names vary by package.
- Snapshots from hosts other than the Stackage snapshot repo.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.33.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Integrity | A snapshot whose size or SHA-256 differs from the lockfile gives no record | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- The snapshot fetch sends no credentials.

### Assumptions
- Stack projects keep `package.yaml` beside `stack.yaml.lock`. Impact if wrong: the note says the scan found no `package.yaml`, and only extra-deps give records.

## Scenario Paths

**Happy path:**

> The owner scans a Stack project. Each direct dependency gets a record at its snapshot version, and extra-deps keep theirs.

**First-run path:**

> No state persists between runs. Each run fetches the snapshot afresh.

**Error / sad path:**

> The snapshot fetch fails or its hash differs. The scan keeps the extra-deps, and the note names the failure.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each direct name in `package.yaml` gives one direct record, at its extra-dep version or its snapshot version.
- [ ] AC-2: A snapshot from another host, or with a different size or SHA-256, gives no snapshot record, and the note says why.
- [ ] AC-3: Test and benchmark names count as dev, and names outside the snapshot, such as `base`, give no record.
