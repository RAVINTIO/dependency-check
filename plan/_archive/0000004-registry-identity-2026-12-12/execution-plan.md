# Execution Plan - registry-identity

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000004-registry-identity
**Version:** 0.4.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-025-registry-lookup.md](requirements/req-025-registry-lookup.md) | Fetch each name from the npm registry once per run |
| [req-026-identity-rules.md](requirements/req-026-identity-rules.md) | Block a missing or forged entry, and skip entries from other sources |
| [req-027-age-rules.md](requirements/req-027-age-rules.md) | Warn on a brand-new version or package |
| [req-028-scan-wiring.md](requirements/req-028-scan-wiring.md) | Add the check to every scan with one shared client |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-025 | Performance | Registry call count | 1 call per unique name per run | Test counts fake fetch calls |
| NFR-026 | Performance | Registry concurrency | At most 8 calls in flight | Test counts calls in flight |
| NFR-027 | Resilience | Registry timeout and stop | Each call aborts after 30 seconds, and 0 calls follow a run-wide failure | Test checks the signal and the call count |
| NFR-028 | Security | Name privacy and token isolation | 0 requests for other-registry entries, and 0 registry requests with the GitHub token | Test inspects every request |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://registry.npmjs.org/{name} | The full packument with versions, hashes, and dates (consumed) | Registry lookup |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The schema stays unchanged. Findings gain the check id `registry-identity`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| finding | scanner | checkId, severity, points, reason | one or more per package version |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| EPSS[FIRST EPSS API]
    CLI -->|HTTPS GET| KEV[CISA KEV file on GitHub]
    CLI -->|HTTPS GET| NPM[npm registry]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Call change: default checks call the registry | `src/scanner/test/scan.test.mjs`, `src/scanner/test/cli.test.mjs` | U3 |
| Fixture shape change: the fakes must answer the registry | `src/scanner/test/fixtures/cli/fake-github.mjs` | U3 |
| Output change: default scans add registry findings | tests that compare whole findings lists in `scan.test.mjs` and `cli.test.mjs` | U3 |
| New test file | none found. `npm test` globs `src/scanner/test/**/*.test.mjs`. | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/registry.mjs | new | U1 |
| src/scanner/lib/body.mjs | 36a4442 | U1 |
| src/scanner/lib/checks/registry-identity.mjs | new | U2 |
| src/scanner/lib/score.mjs | 36a4442 | U2 |
| src/scanner/lib/scan.mjs | 36a4442 | U3 |
| src/scanner/test/fixtures/cli/fake-github.mjs | 36a4442 | U3 |
| src/scanner/test/scan.test.mjs | 36a4442 | U3 |
| src/scanner/test/cli.test.mjs | 36a4442 | U3 |
| src/scanner/docs/data-contract.md | 36a4442 | U4 |
| src/scanner/component.yml | 36a4442 | U4 |
| docs/usage.md | 36a4442 | U4 |
| docs/architecture-overview.md | 36a4442 | U4 |
| docs/decisions-index.md | 36a4442 | U4 |
| README.md | 36a4442 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/registry.mjs, src/scanner/test/registry.test.mjs | 1 | none | none |
| U2 | none | src/scanner/lib/checks/registry-identity.mjs, src/scanner/test/registry-identity.test.mjs | 1 | none | none |
| U3 | U1, U2 | src/scanner/lib/scan.mjs, src/scanner/test/fixtures/cli/fake-github.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs | 2 | Wires the batch 1 modules into the scan | none |
| U4 living docs | U3 | docs/usage.md, docs/architecture-overview.md, docs/decisions-index.md, README.md, src/scanner/docs/data-contract.md, src/scanner/component.yml | 3 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-011 | The public npm registry is the source of truth for entries that resolve to it | A mirror entry gets an info finding and no identity check |

## Open Questions

None.
