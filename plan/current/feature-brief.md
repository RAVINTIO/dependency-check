---
title: "Feature Brief - campaign-fingerprints"
summary: "The scanner blocks a young npm package whose code matches a known campaign shape."
status: "approved"
version: "0.97.0"
---
# Feature Brief - campaign-fingerprints

**Feature ID:** 0000125-campaign-fingerprints

## Business Goal

Behaviour-based malware detection, item 7: campaign fingerprints (ADR-0103, ADR-0108).

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Campaign fingerprints | As a maintainer, I see a block when a young npm package copies the code of a known campaign, so a new copy fails on day 0. | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Campaign fingerprints | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | campaign shapes, tarball, registry identity | changed | Hash code shapes of young npm tarballs and block a seeded match |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| check | npm | HTTPS | Tarballs on `registry.npmjs.org`, as before |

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
- The shape hash, the seed list, the young npm block, a seed tool, benchmark samples, tests, and docs.

### Out of Scope
- Packages 30 days old or older, and PyPI and RubyGems files (ADR-0108).

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Precision | 1 on the corpus | Benchmark floor |
| Recall | 1 on the corpus | Benchmark floor |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002). No package code runs.

### Assumptions
- A campaign reuses its code across copies. Impact if wrong: a rewritten copy passes.

## Scenario Paths

**Happy path:**

> A 2-day-old npm package ships a copy of the seeded redirect file under a new name and host. The scan blocks the version.

**First-run path:**

> No setup changes. The seed list ships with the scanner.

**Error / sad path:**

> The tarball read fails. The check gives an info finding and no block.

**Cross-session continuity:**

> The docs and ADR-0108 record the rule and its score.

## Acceptance Criteria

- [ ] AC-1: `codeShape` gives one sha256 for two files that differ only in strings, numbers, comments, and white space. A file under 30 tokens gives null.
- [ ] AC-2: The identity check blocks at 100 an npm version under 30 days old whose tarball holds a seeded shape. An older package reads no tarball for this rule, and a failed read gives an info finding.
- [ ] AC-3: The benchmark scores `campaign` at precision 1 and recall 1, and a live sibling of `stonebrook-amber` matches the seed list.
