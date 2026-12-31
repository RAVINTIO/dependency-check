---
title: "Feature Brief - malware-benchmark"
summary: "A labelled corpus of malicious patterns and benign code, with per-rule precision and recall in CI."
status: "approved"
version: "0.90.0"
---
# Feature Brief - malware-benchmark

**Feature ID:** 0000118-malware-benchmark

## Business Goal

The human chose a malware benchmark in CI as part of the behaviour-based goal (ADR-0103).

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Malware benchmark | As a maintainer, I see each malware rule's precision and recall on a labelled corpus in every CI run. | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Malware benchmark | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | malware benchmark | new | Score each rule |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| check | npm registry | HTTPS | Packuments and tarballs |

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
- the corpus, the benchmark tool, its test, and docs.

### Out of Scope
- new detection rules.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Precision | 0 benign blocks in the live sample | Live study |
| Recall | 44 of 44 siblings match | Live check |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002).

### Assumptions
- Malware hard-codes its target. Impact if wrong: a redirect through a variable passes with a warning.

## Scenario Paths

**Happy path:**

> CI runs the benchmark and prints precision and recall for each rule.

**First-run path:**

> No setup changes.

**Error / sad path:**

> A rule change drops a score below its floor. The test fails and names the rule.

**Cross-session continuity:**

> The docs and ADRs record the rule and its score.

## Acceptance Criteria

- [ ] AC-1: `benchmark.mjs` scores each rule against the corpus labels and prints true positives, false positives, false negatives, precision, and recall.
- [ ] AC-2: `benchmark.mjs --check` exits 1 when a score falls below its floor, and `npm test` runs it.
