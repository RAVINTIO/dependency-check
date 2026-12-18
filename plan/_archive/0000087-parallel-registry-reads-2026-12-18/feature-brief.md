---
title: "Feature Brief - parallel-registry-reads"
summary: "Run check reads in parallel with a per-host cap."
status: "approved"
version: "0.67.0"
---
# Feature Brief - parallel-registry-reads

**Feature ID:** 0000087-parallel-registry-reads

## Business Goal

Check prepare steps run one after another, and packages score one at a time. A large lockfile waits on many serial reads. This row runs both in parallel, and a per-host cap keeps each registry at a polite load.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Parallel registry reads | As a CI owner, I scan a large lockfile in less time, and no registry sees more than 8 reads in flight from one scan | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Parallel registry reads | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Runs reads in parallel with a per-host cap |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| Read cache folder | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | every registry host | HTTPS | At most 8 requests in flight per host |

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
- A fetch wrapper that caps requests in flight per host at 8.
- Check prepare steps that run at the same time.
- Packages that score up to 8 at a time, with the report order kept.

### Out of Scope
- Repos that scan at the same time, as the GitHub rate limit stops a scan for all repos.
- A flag for the cap.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.66.0 report keeps its packages, findings, and decisions in the same order | The existing suite passes |
| Host cap | No host sees more than 8 requests in flight | Test that tracks the peak |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- Checks share no state that needs a fixed order between prepare steps. Impact if wrong: a finding changes between runs.

## Scenario Paths

**Happy path:**

> The owner scans a lockfile with 40 packages. Reads overlap, and the scan ends sooner with the same report.

**First-run path:**

> No state persists between runs, apart from the read cache.

**Error / sad path:**

> One prepare step throws while others run. Its check maps to a failure finding, as before.

**Cross-session continuity:**

> Each run writes its own files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: No host sees more than 8 requests in flight, and a ninth request waits for a free slot.
- [ ] AC-2: Check prepare steps start together, and a prepare that throws still maps to a failure finding.
- [ ] AC-3: Packages score up to 8 at a time, and the report keeps the lockfile order of packages and the check order of findings.
