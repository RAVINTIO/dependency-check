---
title: "Feature Brief - yarn-workspace-manifests"
summary: "Read each Yarn workspace member's package.json, so workspace dependencies read direct and dev flags come back."
status: "approved"
version: "0.35.0"
---
# Feature Brief - yarn-workspace-manifests

**Feature ID:** 0000053-yarn-workspace-manifests

## Business Goal

A Yarn workspace root gets a note today, and no dependency of a member reads direct or dev. This row expands the root's workspace globs, reads each member's `package.json`, and merges their fields into the direct set and the dev roots.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Member manifests | As a repo owner, I see workspace members' dependencies as direct, with dev flags | must-have | 1 |
| Safe fallback | As a repo owner, I see the old note when the scan can't read every member | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Expands workspace globs and reads member manifests |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type, once per member |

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
- Workspace globs with `*`, `**`, and `!` exclusions, in list or object form.
- Member `package.json` files under the lockfile's folder, up to 500.

### Out of Scope
- Yarn 2+ and pnpm, whose lockfiles hold workspace entries already.
- Nested workspaces inside a member.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.34.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Bounded reads | At most 500 member manifests per lockfile | Test reads 501 |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- Members sit in folders below the lockfile. Impact if wrong: a member outside it stays unread, and the old note stays.

## Scenario Paths

**Happy path:**

> The owner scans a Yarn workspace repo. Each member dependency reads direct, and dev-only packages read dev.

**First-run path:**

> No state persists between runs. Each run reads the manifests afresh.

**Error / sad path:**

> A member manifest fails to read. The scan keeps the merged direct names, and dev flags fall back to unknown with the old note.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each member's dependencies read direct, and dev-only packages read dev.
- [ ] AC-2: Globs with `*`, `**`, and `!` pick the right members, up to 500.
- [ ] AC-3: A failed member read, or a glob that matches nothing, keeps the old note and unknown dev flags.
