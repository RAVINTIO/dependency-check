---
title: "Feature Brief - known-vulnerabilities"
summary: "Check each package version against OSV advisories and malicious-package entries, and report the fix version."
status: "approved"
version: "0.1.0"
---
# Feature Brief - known-vulnerabilities

**Feature ID:** 0000002-known-vulnerabilities

## Business Goal

The scanner decides allow, warn, or block, but it knows nothing about advisories yet. This row checks each package version against OSV. A malicious package or a critical advisory blocks, and the report names the advisory and the fix version.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| OSV lookup | As a repo owner, I get the OSV advisories for every package version in one scan, so that no known issue escapes | must-have | 1 |
| Vulnerability findings | As a repo owner, I see a finding per advisory with a severity-based decision, so that malicious and critical packages block | must-have | 1 |
| Advisory detail in reports | As a repo owner, I see the advisory id, aliases, and fix version in the report, so that I know how to fix it | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the OSV client and the `known-vulnerability` check |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | OSV API | HTTPS | `POST /v1/querybatch`, `GET /v1/vulns/{id}` |
| scanner | GitHub REST API | HTTPS | unchanged |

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
- An OSV client with batch query, paging, record fetch, a run-wide cache, and a 30-second timeout.
- An optional `prepare` step on checks.
- The `known-vulnerability` check with the severity policy and fix version.
- An optional `advisory` object on findings, shown in both reports.

### Out of Scope
- EPSS, the CISA KEV list, and breaking-change upgrade flags. Roadmap row 3 adds them.
- Reachability. Roadmap row 12 adds it.
- NVD as a direct source. OSV already carries NVD aliases.

### Deferred
- A CVSS vector score for advisories without a GitHub severity. It blocks finer scoring of non-GitHub advisories until a later row computes it.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Call count | One `querybatch` call per 1,000 unique package versions and one record fetch per unique advisory per run | Test counts fake fetch calls |
| Resilience | Each OSV call times out after 30 seconds | Test checks the abort signal |
| Throughput | 1,000 package versions scored in under 2 seconds with a fake OSV | `node:test` timing test |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- The GitHub token never goes to OSV.

### Assumptions
- GitHub-reviewed OSV records carry `database_specific.severity`. Impact if wrong: those advisories warn at 20 points as unknown severity.

## Scenario Paths

**Happy path:**

> The owner runs a scan. The scanner sends each repo's package versions to OSV in batches and fetches each new advisory once. The report shows each advisory with its decision and fix version.

**First-run path:**

> The cache starts empty in every run. The first repo fills it, and later repos reuse it. No state persists between runs.

**Error / sad path:**

> OSV times out or answers with an error. Each package version in that repo gets a `warn` finding that names the failure. The scan goes on.

**Cross-session continuity:**

> The scan holds OSV data in memory only. An interrupted run writes no report, and a rerun repeats the lookups.

## Acceptance Criteria

- [ ] AC-1: The client sends one batch per 1,000 unique package versions, follows `next_page_token`, and fetches each advisory record once per run.
- [ ] AC-2: A `MAL-` advisory or one with CWE-506 yields a `block` finding worth 100 points.
- [ ] AC-3: GitHub severity maps to findings: CRITICAL block 60, HIGH warn 40, MODERATE warn 20, LOW info 5, none warn 20.
- [ ] AC-4: Each finding names the advisory id and the lowest fixed version above the current one, or says no fix exists.
- [ ] AC-5: An OSV failure gives each package version in the repo one `warn` finding worth 20 points, and the scan continues.
- [ ] AC-6: The JSON report carries the `advisory` object, and the Markdown report shows the fix version.
