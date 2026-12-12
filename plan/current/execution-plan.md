# Execution Plan - exploit-priority

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000003-exploit-priority
**Version:** 0.3.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-008-exploit-data.md](requirements/req-008-exploit-data.md) | Fetch EPSS scores and the KEV catalogue with caches |
| [req-009-exploit-weighting.md](requirements/req-009-exploit-weighting.md) | Weight findings by KEV and EPSS, flag breaking fixes, and cap OSV fetches |
| [req-010-exploit-reporting.md](requirements/req-010-exploit-reporting.md) | Wire the feeds into the scan and both reports |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-008 | Performance | Feed call count | 1 EPSS call per 100 unique CVEs and 1 KEV download per run | Test counts fake fetch calls |
| NFR-009 | Resilience | Feed call timeout | Each EPSS and KEV call aborts after 30 seconds | Test checks the abort signal |
| NFR-010 | Performance | Scoring speed with feeds | 1,000 package versions in under 2 seconds with fake feeds | `node:test` timing test |
| NFR-011 | Security | Token isolation | 0 EPSS or KEV requests hold the GitHub token | Test inspects every feed request |
| NFR-012 | Performance | OSV record concurrency | At most 8 record fetches in flight | Test counts calls in flight |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.first.org/data/v1/epss?cve={list} | EPSS score and percentile per CVE (consumed) | Exploit data |
| GET | https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json | The CISA KEV catalogue (consumed) | Exploit data |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| advisory | scanner | id, aliases, severity, fixedIn, url, cves, epss, kev, breakingFix | optional on a finding |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| EPSS[FIRST EPSS API]
    CLI -->|HTTPS GET| KEV[CISA KEV file on GitHub]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change: the advisory object gains fields | `src/scanner/test/known-vulnerability.test.mjs:114` | U3 |
| Output change: the advisory object gains fields | `src/scanner/test/scan.test.mjs:237` | U4 |
| Call count change: default checks call EPSS and KEV | `src/scanner/test/scan.test.mjs:338`, `:361`, `src/scanner/test/cli.test.mjs:166` | U4 |
| Fixture shape change: the fake OSV must answer EPSS and KEV | `src/scanner/test/fixtures/cli/fake-github.mjs` | U4 |
| New test file | none found. `npm test` globs `src/scanner/test/**/*.test.mjs`. | U1, U2, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/limit.mjs | new | U1 |
| src/scanner/lib/epss.mjs | new | U2 |
| src/scanner/lib/kev.mjs | new | U2 |
| src/scanner/lib/checks/known-vulnerability.mjs | b0b47e1 | U3 |
| src/scanner/test/known-vulnerability.test.mjs | b0b47e1 | U3 |
| src/scanner/lib/scan.mjs | b0b47e1 | U4 |
| src/scanner/lib/score.mjs | b0b47e1 | U4 |
| src/scanner/test/fixtures/cli/fake-github.mjs | b0b47e1 | U4 |
| src/scanner/test/scan.test.mjs | b0b47e1 | U4 |
| src/scanner/test/cli.test.mjs | b0b47e1 | U4 |
| src/scanner/docs/data-contract.md | b0b47e1 | U5 |
| src/scanner/component.yml | b0b47e1 | U5 |
| docs/usage.md | b0b47e1 | U5 |
| docs/architecture-overview.md | b0b47e1 | U5 |
| docs/dependency-graph.md | b0b47e1 | U5 |
| docs/decisions-index.md | b0b47e1 | U5 |
| docs/component-registry.md | b0b47e1 | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/limit.mjs, src/scanner/test/limit.test.mjs | 1 | U3 imports it, and it is small enough to run inline first | none |
| U2 | U1 | src/scanner/lib/epss.mjs, src/scanner/lib/kev.mjs, src/scanner/test/epss.test.mjs, src/scanner/test/kev.test.mjs, src/scanner/test/fixtures/exploit/ | 2 | none | none |
| U3 | U1 | src/scanner/lib/checks/known-vulnerability.mjs, src/scanner/test/known-vulnerability.test.mjs | 2 | none | none |
| U4 | U2, U3 | src/scanner/lib/scan.mjs, src/scanner/lib/score.mjs, src/scanner/test/fixtures/cli/fake-github.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs | 3 | Wires the batch 2 modules into the scan | none |
| U5 living docs | U4 | docs/usage.md, docs/architecture-overview.md, docs/dependency-graph.md, docs/decisions-index.md, docs/component-registry.md, src/scanner/docs/data-contract.md, src/scanner/component.yml | 4 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-004 | OSV records name their CVE as the id or an alias | That advisory keeps its OSV weight alone |

## Open Questions

None.
