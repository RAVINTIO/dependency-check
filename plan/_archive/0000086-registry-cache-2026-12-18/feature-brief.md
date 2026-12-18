---
title: "Feature Brief - registry-cache"
summary: "Cache tokenless registry GET reads on disk for one hour."
status: "approved"
version: "0.66.0"
---
# Feature Brief - registry-cache

**Feature ID:** 0000086-registry-cache

## Business Goal

A repeat scan repeats every registry read. That costs time and hits rate limits. This row caches successful tokenless GET reads on disk for one hour, so a repeat scan makes fewer network reads.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Registry read cache | As a CI owner, I rerun a scan within the hour and it makes fewer network reads | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Registry read cache | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Caches registry reads |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| Read cache folder | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | local disk | file read and write | One JSON entry per URL in the cache folder |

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
- A disk cache for tokenless GET reads that answer 200, with a one-hour TTL.
- The default folder under `XDG_CACHE_HOME`, `LOCALAPPDATA`, or `HOME`, and the `--cache-dir` and `--no-cache` flags.

### Out of Scope
- POST reads, such as the OSV batch query, as advisories must stay fresh.
- Reads that carry the GitHub token.
- Non-200 answers, as several checks read a 404 as a fact.

### Deferred
- A TTL flag. One hour serves the goal, and a flag can follow if a user needs one.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.65.0 report keeps its packages and decisions | The existing suite passes |
| Fewer reads | A second scan within the hour sends no cached GET again | Test that counts requests |
| Private files | The folder has mode 0700 and each entry 0600 | Test |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- One hour keeps registry data fresh enough for a scan decision. Impact if wrong: a scan misses a release made within the hour.

## Scenario Paths

**Happy path:**

> The owner runs a scan twice within the hour. The second run takes each registry GET from the cache.

**First-run path:**

> The cache folder does not exist. The scan makes it with mode 0700 and fills it.

**Error / sad path:**

> A cache entry is corrupt, or the folder can't be written. The scan reads the network and goes on.

**Cross-session continuity:**

> A later run within the hour reads the entries an earlier run wrote. After the hour, it reads the network again.

## Acceptance Criteria

- [ ] AC-1: The scan caches a tokenless GET that answers 200, and a repeat read within one hour sends no request.
- [ ] AC-2: A read after one hour, a POST, a read with an `Authorization` header, or a non-200 answer always goes to the network.
- [ ] AC-3: `--no-cache` turns the cache off. `--cache-dir` sets the folder. A corrupt entry or a failed write never fails the scan.
