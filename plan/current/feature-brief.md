---
title: "Feature Brief - weekly-download-sources"
summary: "Weigh young PyPI packages by their pypistats.org downloads."
status: "approved"
version: "0.62.0"
---
# Feature Brief - weekly-download-sources

**Feature ID:** 0000082-weekly-download-sources

## Business Goal

PyPI reputation has no download data, so the spike and unused rules never fire for it. pypistats.org serves weekly and monthly PyPI downloads. NuGet, RubyGems, and pub serve no 7-day count, so their part of the goal closes with a recorded reason.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Weekly download sources | As a Python project owner, I see a warn on a young package with a download spike or with heavy downloads and no dependents | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Weekly download sources | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads PyPI downloads from pypistats.org |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | pypistats.org | HTTPS GET | `/api/packages/{name}/recent` |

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
- Weekly and monthly downloads from pypistats.org for young PyPI packages.

### Out of Scope
- NuGet weekly downloads, as the search service serves all-time counts only.
- RubyGems weekly downloads, as RubyGems serves all-time counts only.
- pub weekly downloads, as pub.dev serves a 30-day count only.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.61.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Young only | pypistats reads only for packages first published in the last 365 days | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- pypistats.org keeps its `recent` endpoint. Impact if wrong: a PyPI package falls back to the no-dependents rule.

## Scenario Paths

**Happy path:**

> The owner scans a Python project. A young package whose last week holds over half its last month of downloads warns at 10 points.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> A pypistats read fails. The record keeps its deps.dev data and no download data.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A young PyPI package with a download spike, or with 10,000 or more weekly downloads and no dependents, warns at 10 points.
- [ ] AC-2: An old PyPI package gets no pypistats read.
- [ ] AC-3: A failed or missing pypistats read leaves the downloads unknown, so the no-dependents rule still applies.
