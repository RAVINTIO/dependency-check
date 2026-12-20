---
title: "Feature Brief - shared-http-client"
summary: "One shared GET and promise cache replace nine copies in the registry clients."
status: "approved"
version: "0.76.0"
---
# Feature Brief - shared-http-client

**Feature ID:** 0000099-shared-http-client

## Business Goal

Goal item 1 asks for engineering excellence. Nine registry clients repeat the same GET, timeout, 404, and status handling, and the same promise cache. A fix to one copy can miss the others.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Shared HTTP client | As a maintainer, I change GET and cache behaviour in one module | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Shared HTTP client | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Gains `http-get.mjs`, used by nine registry clients |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| registry clients | registries | HTTPS GET | Unchanged URLs, headers, caps, and timeouts |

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
- `http-get.mjs` with `getBody`, `GONE`, `TIMEOUT_MS`, and `cached`.
- Moving `registry-data`, `depsdev-versions`, `cran-info`, `pypi-info`, `rubygems-info`, `hackage-info`, `hex-info`, `pub-info`, and `packagist-info` onto it.

### Out of Scope
- Splitting `registry-data`. Row 0000100 owns it.
- Clients with their own body handling, such as tarball and GitHub reads.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every existing test passes unchanged | Clean-clone suite |
| Size | The nine clients shrink in total | Line count before and after |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002). No change to any URL, header, cap, or result.

### Assumptions
- The tests from rows 0000097 and 0000098 pin client behaviour. Impact if wrong: a behaviour change slips through, so the mutation runner runs on each moved client.

## Scenario Paths

**Happy path:**

> The scan reads each registry as before. Results match 0.75.0.

**First-run path:**

> No state persists apart from the one-hour read cache.

**Error / sad path:**

> A registry answers 404 or 500. Each client gives the same result as before.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: `http-get.mjs` gives a GET with a timeout, a byte cap, `GONE` on 404, and a status error on other failures. It always releases an unread body.
- [ ] AC-2: The nine clients use `getBody` and `cached`, and no client defines its own copy of either.
- [ ] AC-3: Every existing test passes unchanged, and each moved client keeps its mutation score within one point.
