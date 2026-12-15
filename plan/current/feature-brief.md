---
title: "Feature Brief - action-commit-lookup"
summary: "Read the tags of each commit-pinned action, so its version matches advisory ranges."
status: "approved"
version: "0.38.0"
---
# Feature Brief - action-commit-lookup

**Feature ID:** 0000065-action-commit-lookup

## Business Goal

A commit-pinned action with no tag comment keeps its commit as the version, so no advisory range holds it. A wrong tag comment gives a wrong version. This row reads each action repo's tags and takes the version from the tags on the pinned commit.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Tag versions | As a workflow owner, I see each commit pin's tag version, so advisories match | must-have | 1 |
| Comment check | As a workflow owner, I see when a tag comment disagrees with its commit | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads action tags and sets commit pin versions |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | github.com | HTTPS | `GET /{owner}/{repo}.git/info/refs?service=git-upload-pack`, once per action repo per scan |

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
- Commit pins in workflow `uses:` lines, on github.com.

### Out of Scope
- Branch and tag pins, whose version is the ref.
- Composite actions inside an action.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.37.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Bounded reads | One ref read per action repo per scan, at most 5,000,000 bytes | Test counts fetches |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- The highest tag on a commit names the release. Impact if wrong: an advisory range may match a near release.

## Scenario Paths

**Happy path:**

> The owner scans a repo with commit-pinned actions. Each pin reads its tag version, and OSV ranges match it.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The ref read fails. Each pin keeps its comment or commit version, and the note names the cause.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A commit pin with no tag comment reads the highest tag on its commit.
- [ ] AC-2: A tag comment that no tag on the commit carries gives way to the tag version, and the note counts it.
- [ ] AC-3: A failed ref read keeps the old version, and the note names the cause.
