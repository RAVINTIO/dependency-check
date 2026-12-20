---
title: "Feature Brief - security-hardening"
summary: "Fix the medium and low findings from the security audit of the scanner."
status: "approved"
version: "0.73.0"
---
# Feature Brief - security-hardening

**Feature ID:** 0000096-security-hardening

## Business Goal

Goal item 3 asks for security throughout. Six audit subagents found no critical or high issue. They found two medium issues and several low ones. This feature fixes each finding.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Security hardening | As a scanner user, I scan a hostile repo without the scanner stalling, reading outside the root, or leaking a token | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Security hardening | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Parses, reads, and fetches with the fixes in place |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub API | HTTPS GET | Unchanged paths, with redirects refused while a token rides |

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
- sbt classpath ReDoS, symlink reads, null-prototype maps, URL encoding, redirect policy, CLI log redaction, and the cache buffer cap.

### Out of Scope
- CI workflow hardening. Row 0000101 owns it.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Valid input gives the same result as in 0.72.0 | The existing suite passes |
| Parse time | The sbt parse stays linear | A 400k-character hostile input parses in under 200 ms |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- Node 22 supports `O_NOFOLLOW` on the CI platforms. Impact if wrong: the open falls back to an `lstat` check.

## Scenario Paths

**Happy path:**

> The owner scans a normal repo. Every result matches 0.72.0.

**First-run path:**

> No state persists between runs apart from the one-hour read cache.

**Error / sad path:**

> A hostile repo plants a symlinked lockfile and long fake sbt paths. The scanner skips the link with a reason and parses the sbt output in linear time.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: The sbt classpath parse reads each entry alone with an anchored regex, and a 400k-character hostile input parses in under 200 ms.
- [ ] AC-2: A local lockfile that is a symbolic link gets a skip reason and is never read. The report lists the link as skipped.
- [ ] AC-3: The yarn lock parser keeps entry fields in a null-prototype map, so a field named `constructor` reads as absent.
- [ ] AC-4: The cpp ports, pubspec hosted, Hex, NuGet, and repo archive URLs encode or validate each name part.
- [ ] AC-5: Every GitHub API read that carries a token follows redirects only within its origin. The CLI log passes each line through `redact`.
- [ ] AC-6: The read cache stops reading a body past its entry cap and returns the full body uncached.
