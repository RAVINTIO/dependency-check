---
title: "Feature Brief - exploit-priority"
summary: "Weight each advisory by its EPSS score and CISA KEV listing, and flag a fix that needs a breaking upgrade."
status: "approved"
version: "0.2.0"
---
# Feature Brief - exploit-priority

**Feature ID:** 0000003-exploit-priority

## Business Goal

The scanner weighs each advisory by its severity label alone. An advisory under active attack weighs the same as one nobody exploits. This row adds the EPSS exploit probability and the CISA KEV list to the weight. It also tells the owner when the fix needs a breaking upgrade.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Exploit data | As a repo owner, I get EPSS and KEV data for each advisory CVE in one scan, so that exploited issues stand out | must-have | 1 |
| Exploit weighting | As a repo owner, I see a KEV-listed advisory block and a likely exploit weigh more, so that I fix those first | must-have | 1 |
| Exploit detail in reports | As a repo owner, I see the EPSS score, the KEV flag, and any breaking fix in the report, so that I can plan the upgrade | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the EPSS and KEV clients and weights the `known-vulnerability` findings |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | FIRST EPSS API | HTTPS | `GET /data/v1/epss?cve={list}` |
| scanner | CISA KEV catalogue on GitHub | HTTPS | `GET /cisagov/kev-data/main/known_exploited_vulnerabilities.json` |
| scanner | OSV API | HTTPS | unchanged, with at most 8 record fetches at once |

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
- An EPSS client with batches of 100 CVEs, a run-wide cache, and a 30-second timeout.
- A KEV client that downloads the catalogue once per run, with a 30-second timeout.
- The exploit weighting and the breaking-fix flag in the `known-vulnerability` check.
- New `advisory` fields in both reports.
- A cap of 8 parallel OSV record fetches, from backlog 0000021.

### Out of Scope
- Reachability. Roadmap row 12 adds it.
- CVSS vector scoring.
- Exploit data for advisories with no CVE id.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Call count | One EPSS call per 100 unique CVEs and one KEV download per run | Test counts fake fetch calls |
| Resilience | Each EPSS and KEV call times out after 30 seconds | Test checks the abort signal |
| Throughput | 1,000 package versions scored in under 2 seconds with fake feeds | `node:test` timing test |
| Concurrency | At most 8 OSV record fetches at once | Test counts calls in flight |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- The GitHub token never goes to EPSS, KEV, or OSV.

### Assumptions
- OSV records name their CVE as the id or an alias. Impact if wrong: that advisory keeps its OSV weight alone.

## Scenario Paths

**Happy path:**

> The owner runs a scan. The scanner looks up EPSS and KEV for each advisory CVE. The report shows the weighted decision and any breaking fix.

**First-run path:**

> The caches start empty in every run. No state persists between runs.

**Error / sad path:**

> EPSS or KEV times out or fails. The advisory findings keep their OSV weight. Each affected package version gets one info finding that names the gap.

**Cross-session continuity:**

> The scan holds exploit data in memory only. A rerun repeats the lookups.

## Acceptance Criteria

- [ ] AC-1: The EPSS client sends one call per 100 unique CVEs, and the KEV client downloads the catalogue once per run.
- [ ] AC-2: A KEV-listed advisory gives a `block` finding worth at least 80 points.
- [ ] AC-3: EPSS of 0.5 or more adds 30 points to an advisory finding, and 0.1 or more adds 15. Malware findings stay at 100.
- [ ] AC-4: A fix with a higher major version, or a higher minor under major 0, sets `breakingFix` and says so in the reason.
- [ ] AC-5: An EPSS or KEV failure keeps the OSV weight and adds one info finding per affected package version.
- [ ] AC-6: The JSON report carries `cves`, `epss`, `kev`, and `breakingFix` on each advisory.
- [ ] AC-7: At most 8 OSV record fetches run at once.
