---
title: "Feature Brief - malware-remeasure"
summary: "One live study runs every shipped malware rule over npm, PyPI, and RubyGems samples."
status: "approved"
version: "0.98.0"
---
# Feature Brief - malware-remeasure

**Feature ID:** 0000126-malware-remeasure

## Business Goal

Behaviour-based malware detection: measure every rule (ADR-0103, ADR-0110).

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Malware re-measure | As a maintainer, I read one live false-positive and catch count for every malware rule, so I can trust the blocks. | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Malware re-measure | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | study script and tally | changed | Run the production summaries over live samples and count hits |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| study | npm, PyPI, RubyGems | HTTPS | Public search, metadata, and archive endpoints |

## Stack

| Concern | Decision |
|---------|----------|
| Language | JavaScript (ESM) with JSDoc types |
| Runtime | Node.js 22 |
| Testing | `node:test` |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- The study script, the tally function and its test, the benchmark rerun, and the results in ADR-0110 and `docs/malware-benchmark.md`.

### Out of Scope
- Rule changes. A false positive goes to the backlog.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Benchmark | precision 1 and recall 1 for every rule | `npm run benchmark` |
| Live false positives | 0 blocks on the popular npm set | study output |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002). No package code runs.

### Assumptions
- The public registry endpoints stay open. Impact if wrong: a set records as unread.

## Scenario Paths

**Happy path:**

> The agent runs the study. It prints a table of hits for each rule and set.

**First-run path:**

> No setup. The script needs only network access to the registries.

**Error / sad path:**

> A fetch fails. The study counts the package as unread and goes on.

**Cross-session continuity:**

> ADR-0110 and `docs/malware-benchmark.md` record the counts and the date.

## Acceptance Criteria

- [ ] AC-1: `tallyStudy` counts, for each set, the packages read, the packages unread, and the hits for each rule.
- [ ] AC-2: The study runs every rule through the production summaries and reads no package code.
- [ ] AC-3: The benchmark scores every rule at precision 1 and recall 1, and ADR-0110 records the live counts.
