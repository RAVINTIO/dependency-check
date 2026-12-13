---
title: "Feature Brief - maintenance-health"
summary: "Weigh each package version by its deprecation, its repo's archived and idle state, its maintainer count, and its OpenSSF Scorecard."
status: "approved"
version: "0.8.0"
---
# Feature Brief - maintenance-health

**Feature ID:** 0000007-maintenance-health

## Business Goal

A package that nobody looks after gets no fixes. The north star asks whether each dependency is still maintained. This row weighs deprecation, archived and idle repos, a lone maintainer, and a low OpenSSF Scorecard.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| deps.dev client | As a repo owner, I get each source repo's Scorecard read once per scan, so that the scanner can weigh it | must-have | 1 |
| Registry status | As a repo owner, I get the deprecation and maintainer count from the packument the scan already reads | must-have | 1 |
| Maintenance rules | As a repo owner, I see a warn for a deprecated version or an archived repo, and small weights for weaker signals | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the deps.dev client and the `maintenance-health` check |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | deps.dev API | HTTPS | `GET /v3/projects/github.com%2F{owner}%2F{repo}` |
| scanner | npm registry | HTTPS | `GET /{name}`, read by the existing client |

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
- A deps.dev client that reads the Scorecard of each GitHub source repo once per run.
- The registry slim cache keeps each version's deprecation and the maintainer count.
- Rules for deprecation, archived repos, idle repos without a recent release, a lone maintainer, and a low Scorecard.

### Out of Scope
- Issue and pull request response times, as deps.dev does not serve them.
- Source hosts other than GitHub.
- Scorecard checks other than the overall score and `Maintained`.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Call count | One deps.dev call per GitHub repo per run, at most 8 at once | Test counts fake fetch calls |
| Token isolation | No token goes to deps.dev | Test inspects every request |
| Body size | A deps.dev body over 2 MB fails that repo only | Test with an oversized body |
| Reason safety | Reasons carry constants and numbers, never the deprecation text | Test with hostile text |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- Deprecation messages are publisher text, so reasons never quote them.

### Assumptions
- A Scorecard can lag by months. Impact if wrong: none, as an idle repo counts only with no release in 2 years.

## Scenario Paths

**Happy path:**

> The owner runs a scan. Each GitHub source repo gets one deps.dev call. A deprecated version or an archived repo warns.

**First-run path:**

> The caches start empty in every run. No state persists between runs.

**Error / sad path:**

> deps.dev fails. Each covered version gets one info finding, and later calls stop.

**Cross-session continuity:**

> Scorecards live in memory only. A rerun repeats the calls.

## Acceptance Criteria

- [ ] AC-1: A version with an npm deprecation string gives a `warn` worth 30 points.
- [ ] AC-2: A source repo whose Scorecard reads `project is archived` gives a `warn` worth 30 points.
- [ ] AC-3: An idle repo whose latest release is over 730 days old adds 10 points. A recent release adds none.
- [ ] AC-4: A package with 1 npm maintainer adds 5 points, and a Scorecard below 3 adds 5 points.
- [ ] AC-5: A repo unknown to deps.dev, or a Scorecard over 365 days old, adds no finding.
- [ ] AC-6: Each GitHub repo gets 1 deps.dev call per run, with no `Authorization` header.
- [ ] AC-7: A deps.dev 429, 5xx, or network failure gives 1 info finding per covered version, and later calls stop.
