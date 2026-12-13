---
title: "Feature Brief - pnpm-11-lockfile"
summary: "Read pnpm 11 lockfiles, lockfileVersion 13.0, through the npm adapter."
status: "approved"
version: "0.17.0"
---
# Feature Brief - pnpm-11-lockfile

**Feature ID:** 0000054-pnpm-11-lockfile

## Business Goal

Today a pnpm 11 lockfile reads as unread, so the run exits 4. The `pnpm/pnpm` repo already uses pnpm 11. This row reads its format, so its packages get every npm check.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| pnpm 11 lockfiles | As a repo owner, I see a pnpm 11 `pnpm-lock.yaml` scanned, with direct and dev flags from its projects | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | pnpm 11 lockfiles | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Maps the pnpm 11 projects, catalogs, and packages onto the pnpm 9 rules |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type, for the lockfile |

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
- `pnpm-lock.yaml` documents with `lockfileVersion` 13.x.
- Project values: catalog references, plain versions, and `npm:` aliases.

### Out of Scope
- `workspace:`, `link:`, and `runtime:` values. They name no registry package, so they give no record.
- Bun lockfiles.

### Deferred
- Nothing deferred.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Calls | No extra contents call | Test scans a folder with no `package.json` |
| Stability | Every 0.16.0 lockfile form keeps its packages and flags | The existing suite passes |
| Fail closed | A catalog reference with no catalog entry adds no root and never marks a package dev | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- pnpm 11 keeps one entry per `name@version` with no peer suffix. Impact if wrong: two peer variants merge into one record.

## Scenario Paths

**Happy path:**

> The owner scans the `pnpm/pnpm` repo. Each package gets every npm check, with flags from the projects.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> A project names a catalog the lockfile lacks. That dependency adds no root, and the scan still reads every package.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A pnpm 11 lockfile yields one package per `name@version`, with integrity from each entry.
- [ ] AC-2: Direct and dev flags come from every project, through catalogs and aliases.
- [ ] AC-3: A `runtime:` package and a `workspace:` value give no record.
