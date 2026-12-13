# Execution Plan - reputation

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000010-reputation
**Version:** 0.11.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-051-npm-search-client.md](requirements/req-051-npm-search-client.md) | Read downloads and dependents for one exact name |
| [req-052-reputation-rules.md](requirements/req-052-reputation-rules.md) | Weigh spikes and unused popularity on young packages |
| [req-053-reputation-wiring.md](requirements/req-053-reputation-wiring.md) | Add the check and the flag to every scan |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-053 | Performance | Calls | 1 search call at most per young name per run, 4 at once | Test counts fake fetch calls |
| NFR-054 | Security | Privacy | No call for a private-host entry, no token on any call | Test inspects the calls |
| NFR-055 | Security | Reason safety | Reasons carry constants and numbers only | Test with hostile search answers |
| NFR-056 | Usability | Noise | Each rule stays under the default warn threshold alone | Test sums each rule against the threshold |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://registry.npmjs.org/{name} | Packument, read by the existing client (consumed) | Reputation rules |
| GET | https://registry.npmjs.org/-/v1/search?text={name}&size=5 | Search results with downloads and dependents (consumed) | npm search client |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The schema stays unchanged. Findings gain the check id `reputation`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| finding | scanner | checkId, severity, points, reason | one or more per package version |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: repos, lockfiles, source trees]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| EPSS[FIRST EPSS API]
    CLI -->|HTTPS GET| KEV[CISA KEV file on GitHub]
    CLI -->|HTTPS GET| TOP[npm-high-impact file on GitHub]
    CLI -->|HTTPS GET| NPM[npm registry: metadata, attestations, tarballs, search]
    CLI -->|HTTPS GET| DD[deps.dev API: Scorecards]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| A default check that sends search calls for young packages | `src/scanner/test/scan.test.mjs` and `src/scanner/test/cli.test.mjs`. Fakes with recent creation dates need a search answer. | U3 |
| New test files | none found. `npm test` globs `src/scanner/test/**/*.test.mjs`. | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/npmsearch.mjs | new | U1 |
| src/scanner/lib/depsdev.mjs | 4c7c84c | U1 |
| src/scanner/lib/checks/reputation.mjs | new | U2 |
| src/scanner/lib/checks/maintenance-health.mjs | 4c7c84c | U2 |
| src/scanner/lib/scan.mjs | 4c7c84c | U3 |
| src/scanner/bin/dependency-check.mjs | 4c7c84c | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/npmsearch.mjs, src/scanner/test/npmsearch.test.mjs | 1 | Every later unit reads its answer shape | none |
| U2 | U1 | src/scanner/lib/checks/reputation.mjs, src/scanner/test/reputation.test.mjs | 2 | Reads the U1 answer shape | none |
| U3 | U2 | src/scanner/lib/scan.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs | 3 | Wires the check into the scan | none |
| U4 living docs | U3 | docs/reputation-checks.md, docs/usage.md, docs/architecture-overview.md, README.md, src/scanner/component.yml | 4 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-018 | The search endpoint keeps its `downloads` and `dependents` fields | The check finds nothing |

## Open Questions

None.
