---
title: "Feature Brief - github-actions"
summary: "Scan workflow uses lines for action advisories, and warn on an action pinned to a tag."
status: "approved"
version: "0.28.0"
---
# Feature Brief - github-actions

**Feature ID:** 0000046-github-actions

## Business Goal

Today the scan skips workflow files, so a repo gets no report on the actions its CI runs. A tag can move to new code, so a tag pin trusts the action owner. This row reads each `uses:` line, checks it against OSV, and warns on a pin that is not a commit.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Workflow actions | As a repo owner, I see each action my workflows use, named by its repo | must-have | 1 |
| Action checks | As a repo owner, I see action advisories, a warning for each tag pin, and `pkg:githubactions` SBOM entries | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads workflow files through a GitHub Actions adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `GitHub Actions` and no version |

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
- `.yml` and `.yaml` files in the root `.github/workflows/` folder.
- Step actions and reusable workflows, named by their repo.
- OSV results, a tag-pin warning, and SBOM entries.

### Out of Scope
- Local actions and Docker images. They name no action repo.
- Composite `action.yml` files in other folders.

### Deferred
- Advisory checks for a commit pin with no tag comment. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.27.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | A `uses:` line with no `@ref` raises a lockfile error | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- OSV keeps answering version queries for this ecosystem with no advisory. Impact if wrong: none, as the scanner matches ranges itself.

## Scenario Paths

**Happy path:**

> The owner scans a repo with CI workflows. Each action gets OSV and pin results under its repo name.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> A workflow holds a `uses:` line with no ref. The scan marks that file unread and exits 4.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each action or reusable workflow gives one record named by its repo, and local and Docker lines give none.
- [ ] AC-2: A commit pin takes its tag comment as the version and passes the pin check, and a tag or branch pin warns.
- [ ] AC-3: Actions get OSV advisories matched by range and `pkg:githubactions` SBOM URLs.
