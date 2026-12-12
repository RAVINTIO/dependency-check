# Execution Plan - known-vulnerabilities

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000002-known-vulnerabilities
**Version:** 0.2.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-005-osv-lookup.md](requirements/req-005-osv-lookup.md) | Fetch OSV advisories with batching, paging, and a cache |
| [req-006-vulnerability-findings.md](requirements/req-006-vulnerability-findings.md) | Map advisories to findings with the fix version |
| [req-007-advisory-reporting.md](requirements/req-007-advisory-reporting.md) | Wire the check into the scan and both reports |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-004 | Performance | OSV call count | 1 batch call per 1,000 unique package versions and 1 record fetch per unique advisory per run | Test counts fake fetch calls |
| NFR-005 | Resilience | OSV call timeout | Each call aborts after 30 seconds | Test checks the abort signal |
| NFR-006 | Performance | Scoring speed with OSV | 1,000 package versions in under 2 seconds with a fake OSV | `node:test` timing test |
| NFR-007 | Security | Token isolation | 0 OSV requests hold the GitHub token | Test inspects every OSV request |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| POST | https://api.osv.dev/v1/querybatch | Advisory ids per package version (consumed) | OSV lookup |
| GET | https://api.osv.dev/v1/vulns/{id} | One advisory record (consumed) | OSV lookup |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| finding | scanner | checkId, severity, points, reason, advisory | held by a package entry |
| advisory | scanner | id, aliases, severity, fixedIn, url | optional on a finding |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Public interface change: `runScan` default checks call OSV | `src/scanner/test/scan.test.mjs:43`, `:70` | U4 |
| Output change: decision counts with the new check | `src/scanner/test/cli.test.mjs:93`, `:94`, `:156` | U4 |
| Fixture shape change: the fake fetch must answer OSV paths | `src/scanner/test/fixtures/cli/fake-github.mjs` | U4 |
| New test file | none found. `npm test` globs `src/scanner/test/**/*.test.mjs`. | U1, U2, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/semver.mjs | new | U1 |
| src/scanner/lib/osv.mjs | new | U2 |
| src/scanner/lib/checks/known-vulnerability.mjs | new | U3 |
| src/scanner/lib/score.mjs | 0c4d746 | U4 |
| src/scanner/lib/scan.mjs | 0c4d746 | U4 |
| src/scanner/lib/report.mjs | 0c4d746 | U4 |
| src/scanner/test/fixtures/cli/fake-github.mjs | 0c4d746 | U4 |
| src/scanner/test/scan.test.mjs | 0c4d746 | U4 |
| src/scanner/test/cli.test.mjs | 0c4d746 | U4 |
| src/scanner/docs/data-contract.md | 0c4d746 | U5 |
| src/scanner/component.yml | 0c4d746 | U5 |
| docs/usage.md | 0c4d746 | U5 |
| docs/architecture-overview.md | 0c4d746 | U5 |
| docs/dependency-graph.md | 0c4d746 | U5 |
| docs/decisions-index.md | 0c4d746 | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/semver.mjs, src/scanner/test/semver.test.mjs | 1 | U3 imports it, and it is small enough to run inline first | none |
| U2 | U1 | src/scanner/lib/osv.mjs, src/scanner/test/osv.test.mjs, src/scanner/test/fixtures/osv/ | 2 | none | none |
| U3 | U1 | src/scanner/lib/checks/known-vulnerability.mjs, src/scanner/test/known-vulnerability.test.mjs, src/scanner/test/fixtures/known-vulnerability/ | 2 | none | none |
| U4 | U2, U3 | src/scanner/lib/score.mjs, src/scanner/lib/scan.mjs, src/scanner/lib/report.mjs, src/scanner/test/fixtures/cli/fake-github.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs | 3 | Wires the batch 2 modules into the scan | none |
| U5 living docs | U4 | docs/usage.md, docs/architecture-overview.md, docs/dependency-graph.md, docs/decisions-index.md, src/scanner/docs/data-contract.md, src/scanner/component.yml | 4 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-003 | GitHub-reviewed OSV records carry `database_specific.severity` | Those advisories warn at 20 points |

## Open Questions

None.
