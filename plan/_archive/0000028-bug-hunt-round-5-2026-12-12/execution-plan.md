# Execution Plan - bug-hunt-round-5

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000028-bug-hunt-round-5
**Version:** 0.3.5
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-021-partial-results.md](requirements/req-021-partial-results.md) | Partial report on a late rate limit, and local open errors as skips |
| [req-022-package-identity.md](requirements/req-022-package-identity.md) | Name and version checks in the lockfile parser |
| [req-023-advisory-consistency.md](requirements/req-023-advisory-consistency.md) | Per-package 404 rule, the 404 cache, and cached EPSS scores |
| [req-024-hidden-characters.md](requirements/req-024-hidden-characters.md) | Hidden characters in the Markdown report |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-023 | Consistency | One package version gets one decision in a run | 0 differing decisions across repos | Test runs one package in 2 repos with a feed fault between them |
| NFR-024 | Performance | The name and version checks keep the scan linear | 20,000 package versions in under 3 seconds with fake feeds | Probe with a generated lockfile |

## API Summary

The scanner exposes no HTTP API. The consumed APIs stay unchanged.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.osv.dev/v1/vulns/{id} | A 404 answer stays cached for the run (consumed) | Advisory consistency |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The schema stays unchanged.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| package entry | scanner | name, version | name and version now follow the npm forms the contract names |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|scan| S[runScan]
    S -->|partial report on rate limit| CLI
    S -->|parse, checked names| L[lockfile parser]
    S -->|records, 404 cached| OSV[OSV API]
    S -->|scores, cached on failure| E[EPSS API]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Outcome change: a late rate limit writes a report | `src/scanner/test/cli.test.mjs` rate limit cases | U1 |
| Outcome change: an all-404 repo warns only on the affected packages | `src/scanner/test/known-vulnerability.test.mjs` 404 cases | U3 |
| Outcome change: U+2028 becomes a space | `src/scanner/test/report.test.mjs` hidden character cases | U4 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/scan.mjs | 486e371 | U1 |
| src/scanner/bin/dependency-check.mjs | 486e371 | U1 |
| src/scanner/lib/lockfile.mjs | 486e371 | U2 |
| src/scanner/lib/osv.mjs | 486e371 | U3 |
| src/scanner/lib/epss.mjs | 486e371 | U3 |
| src/scanner/lib/checks/known-vulnerability.mjs | 486e371 | U3 |
| src/scanner/lib/report.mjs | 486e371 | U4 |
| docs/usage.md | 486e371 | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/scan.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs | 1 | none | none |
| U2 | none | src/scanner/lib/lockfile.mjs, src/scanner/test/lockfile.test.mjs | 1 | none | none |
| U3 | none | src/scanner/lib/osv.mjs, src/scanner/lib/epss.mjs, src/scanner/lib/checks/known-vulnerability.mjs, src/scanner/test/osv.test.mjs, src/scanner/test/epss.test.mjs, src/scanner/test/known-vulnerability.test.mjs | 1 | none | none |
| U4 | none | src/scanner/lib/report.mjs, src/scanner/test/report.test.mjs | 1 | none | none |
| U5 | U1, U2, U3, U4 | docs/usage.md, src/scanner/docs/data-contract.md, docs/decisions-index.md, docs/architecture-overview.md, README.md | 2 | Documents the fixed behaviour | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-010 | A lockfile entry with no `version` or an odd name comes from a damaged or crafted lockfile | A real repo skips, and its reason names the entry |

## Open Questions

None.
