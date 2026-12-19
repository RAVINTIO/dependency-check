---
title: "Feature Brief - young-npm-malware-block"
summary: "Block a young single-maintainer npm package whose young version runs an install script."
status: "approved"
version: "0.71.0"
---
# Feature Brief - young-npm-malware-block

**Feature ID:** 0000093-young-npm-malware-block

## Business Goal

Without its advisory, 4 npm corpus packages get only a `warn` (backlog 0000091). North-star goal item 2 asks for a block before the advisory exists. A false-positive study picks the narrowest rule that catches most of them.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Young npm malware block | As a JavaScript project owner, I see a block on a young npm package that runs an install script, so that I stop new malware | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Young npm malware block | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the combined young-package rule to the registry identity check |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | registry.npmjs.org | HTTPS GET | The packument the check already reads: `maintainers`, `time`, and version `scripts` |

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
- One block rule in `registry-identity` for npm records.
- A study script that measures the rule on new npm packages.

### Out of Scope
- Young malware with no install script, such as `stonebrook-amber`. The study shows no narrow signal for it. A backlog entry records it.
- PyPI and other ecosystems. Their registries give no install-script data.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.70.0 form keeps its packages and decisions apart from the new rule | The existing suite passes |
| Precision | The rule matches at most 10% of young single-maintainer packages in the study | The study script output |
| Request cost | No new request | Test that counts requests |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- npm lists the maintainers of a package in its packument. Impact if wrong: the rule never fires.

## Scenario Paths

**Happy path:**

> The owner scans a lockfile that pins a 2-day-old version of a 10-day-old package with 1 maintainer and a `preinstall` script. The record blocks at 80 points.

**First-run path:**

> No state persists between runs. Each run reads the packument afresh, or from the one-hour cache.

**Error / sad path:**

> The packument read fails. The record gets the existing `info` finding and no block.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A young npm record with 1 maintainer and an install script blocks at 80 points. Young means a package under 30 days old and a version under 7.
- [ ] AC-2: A record that fails any one of those conditions gets no block from this rule.
- [ ] AC-3: A live rerun of `audit.mjs` blocks the 3 scoped corpus packages without their advisory.
- [ ] AC-4: The study script prints the match counts that ADR-0088 cites.
