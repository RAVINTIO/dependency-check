---
title: "Feature Brief - registry-identity"
summary: "Check that each package version exists in the npm registry, matches its lockfile hash and URL, and is not brand new."
status: "approved"
version: "0.4.0"
---
# Feature Brief - registry-identity

**Feature ID:** 0000004-registry-identity

## Business Goal

The scanner trusts the lockfile as it stands. A lockfile can name a package that the registry never held or has removed. It can also carry a hash or a tarball URL that differs from the registry. A brand-new package or version is the main sign of slopsquatting. This row checks each package version against the npm registry and flags these cases.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Registry lookup | As a repo owner, I get registry metadata for each package name in one scan, so that each version gets checked against its source | must-have | 1 |
| Identity checks | As a repo owner, I see a block when a package or version is missing, or when the hash or tarball URL differs, so that a forged entry stops | must-have | 1 |
| Age checks | As a repo owner, I see a warn for a version under 7 days old or a package under 30 days old, so that I review it before it spreads | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the npm registry client and the `registry-identity` check |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | npm registry | HTTPS | `GET https://registry.npmjs.org/{name}` with the slash in a scope as `%2f` |
| scanner | OSV, EPSS, and KEV | HTTPS | unchanged |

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
- A registry client with a run-wide cache per name, a 30-second timeout, and at most 8 requests at once.
- The `registry-identity` check: missing package, missing version, hash mismatch, tarball URL mismatch, plain HTTP, and age.
- Skip rules for git, `file:`, `link:`, bundled, and other-registry entries.

### Out of Scope
- Typosquatting and dependency confusion. Roadmap row 10 adds them.
- Provenance and tarball contents. Roadmap row 11 adds them.
- Deprecated flags. Roadmap row 12 adds them.
- A CLI option for the age limits.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Call count | One registry call per unique name per run | Test counts fake fetch calls |
| Concurrency | At most 8 registry calls at once | Test counts calls in flight |
| Resilience | Each call times out after 30 seconds, and a failed registry stops further calls | Test checks the signal and the call count |
| Privacy | No package name from another registry reaches the npm registry | Test checks the requested URLs |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- The GitHub token never goes to the registry.

### Assumptions
- The public npm registry is the source of truth for entries that resolve to it. Impact if wrong: a mirror entry gets an info finding and no identity check.

## Scenario Paths

**Happy path:**

> The owner runs a scan. The scanner fetches each package name once and checks each version. A forged or missing entry blocks, and a brand-new one warns.

**First-run path:**

> The cache starts empty in every run. No state persists between runs.

**Error / sad path:**

> The registry times out or fails. Each affected package version gets one info finding, and the scan goes on.

**Cross-session continuity:**

> Registry data lives in memory only. A rerun repeats the lookups.

## Acceptance Criteria

- [ ] AC-1: The client sends one call per unique name per run, with at most 8 in flight.
- [ ] AC-2: A name the registry does not know, or a version it does not list, gives a `block` finding worth 80 points.
- [ ] AC-3: A lockfile hash that differs from the registry hash of the same algorithm gives a `block` finding worth 100 points.
- [ ] AC-4: A tarball URL that names another package or version gives a `block` finding worth 80 points.
- [ ] AC-5: A version under 7 days old, or a package under 30 days old, gives a `warn` finding worth 20 points.
- [ ] AC-6: A registry failure adds one 0-point info finding per affected package version, and the scan goes on.
- [ ] AC-7: Git, `file:`, `link:`, bundled, and other-registry entries send no request and get a 0-point info finding.
