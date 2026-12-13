---
title: "Feature Brief - reputation"
summary: "Weigh the downloads and dependents of each young package against its age, and flag download spikes and popularity that no package depends on."
status: "approved"
version: "0.11.0"
---
# Feature Brief - reputation

**Feature ID:** 0000010-reputation

## Business Goal

An attacker can fake popularity to make a hostile package look safe. Bots inflate its downloads, but no real package depends on it. The north star asks the scanner to judge downloads and dependents against package age, and to flag download spikes on young packages.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Search client | As a repo owner, I get the weekly and monthly downloads and the dependents count of each young package | must-have | 1 |
| Reputation rules | As a repo owner, I see points when a young package's downloads spike or nothing depends on a popular one | must-have | 1 |
| Wiring and flag | As a repo owner, I can turn the lookups off with `--no-reputation` | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the npm search client and the `reputation` check |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | npm registry | HTTPS | `GET /-/v1/search?text={name}&size=5`, and `GET /{name}` through the existing client |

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
- A search client that reads downloads and dependents for one exact package name, with a run cache.
- Rules for a download spike and for popularity with no dependents, on packages created in the last 365 days.
- A `--no-reputation` flag.

### Out of Scope
- Daily download series, which `api.npmjs.org` serves outside this session's network.
- Packages over 365 days old, which maintenance health covers.
- GitHub stars and forks.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Calls | 1 search call at most per young package name per run, 4 at once, none for older packages | Test counts fake fetch calls |
| Privacy | No search call for a private-host entry, and no token on any call | Test inspects the calls |
| Reason safety | Reasons carry constants and numbers only | Test with hostile search answers |
| Noise | Each rule stays under the default warn threshold alone | Test sums each rule against the threshold |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- Private-host names never reach the public registry (ADR-0016).

### Assumptions
- The search endpoint keeps its `downloads` and `dependents` fields. Impact if wrong: the check finds nothing, and the other checks still apply.

## Scenario Paths

**Happy path:**

> The owner runs a scan. A 2-month-old package whose last week holds most of its monthly downloads gets points.

**First-run path:**

> The cache starts empty in every run. No state persists between runs.

**Error / sad path:**

> The search endpoint fails. Each young package gets one info finding, and a run-wide failure stops later calls.

**Cross-session continuity:**

> Answers live in memory only. A rerun repeats the calls.

## Acceptance Criteria

- [ ] AC-1: A download spike on a package 30 to 365 days old gives a `warn` worth 10 points. A spike puts over half of at least 1,000 monthly downloads in the last 7 days.
- [ ] AC-2: A package under 365 days old with 10,000 or more weekly downloads and 0 dependents gets a `warn` worth 10 points.
- [ ] AC-3: Both signs together reach the default warn threshold of 20.
- [ ] AC-4: A package over 365 days old, a private-host entry, or a name that search does not return gets no finding.
- [ ] AC-5: A failed search gives 1 info finding, and a 429 or 5xx answer stops later calls in the run.
- [ ] AC-6: Each young name costs 1 search call per run at most, with no token.
- [ ] AC-7: `--no-reputation` stops the calls, and reasons hold no text from the search answer.
