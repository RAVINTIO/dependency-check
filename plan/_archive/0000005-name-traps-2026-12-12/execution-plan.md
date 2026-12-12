# Execution Plan - name-traps

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000005-name-traps
**Version:** 0.5.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-029-popular-names.md](requirements/req-029-popular-names.md) | Download the popular names once per run |
| [req-030-typosquat-rules.md](requirements/req-030-typosquat-rules.md) | Warn on a near-miss name |
| [req-031-confusion-rules.md](requirements/req-031-confusion-rules.md) | Warn on a private name with a public twin |
| [req-032-name-traps-wiring.md](requirements/req-032-name-traps-wiring.md) | Add the check to every scan, with a CLI flag |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-029 | Performance | List download count | 1 per run | Test counts fake fetch calls |
| NFR-030 | Performance | Name compare speed | 1,000 names against 5,000 popular names in under 2 seconds | `node:test` timing test |
| NFR-031 | Security | Private name privacy | 0 public lookups of private names with `--no-public-lookup` | Test inspects every request |
| NFR-032 | Security | List safety | The list file never runs, and only valid names reach a reason | Test with a hostile list |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://raw.githubusercontent.com/wooorm/npm-high-impact/main/lib/top.js | Popular npm names by impact (consumed) | Popular names |
| GET | https://registry.npmjs.org/{name} | Public twin lookup, shared client (consumed) | Dependency confusion |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The schema stays unchanged. Findings gain the check id `name-traps`.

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
    CLI -->|HTTPS GET| TOP[npm-high-impact file on GitHub]
    CLI -->|HTTPS GET| NPM[npm registry]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Call change: default checks download the list | `src/scanner/test/scan.test.mjs`, `src/scanner/test/cli.test.mjs` call counts | U4 |
| Call change: private-host entries reach the registry | REQ-028 AC-3 in `src/scanner/test/scan.test.mjs` | U4 |
| Fixture shape change: the fakes must answer the list URL | `src/scanner/test/fixtures/cli/fake-github.mjs` | U4 |
| New test file | none found. `npm test` globs `src/scanner/test/**/*.test.mjs`. | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/popular.mjs | new | U1 |
| src/scanner/lib/body.mjs | 0d2b359 | U1 |
| src/scanner/lib/checks/name-traps.mjs | new | U2 |
| src/scanner/lib/checks/registry-identity.mjs | 0d2b359 | U2 |
| src/scanner/lib/scan.mjs | 0d2b359 | U3 |
| src/scanner/bin/dependency-check.mjs | 0d2b359 | U3 |
| src/scanner/test/fixtures/cli/fake-github.mjs | 0d2b359 | U3 |
| docs/usage.md | 0d2b359 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/popular.mjs, src/scanner/test/popular.test.mjs | 1 | none | none |
| U2 | none | src/scanner/lib/checks/name-traps.mjs, src/scanner/test/name-traps.test.mjs, src/scanner/lib/checks/registry-identity.mjs (exports only) | 1 | none | none |
| U3 | U1, U2 | src/scanner/lib/scan.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/fixtures/cli/fake-github.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs | 2 | Wires the batch 1 modules into the scan | none |
| U4 living docs | U3 | docs/usage.md, docs/architecture-overview.md, docs/dependency-graph.md, docs/component-registry.md, README.md, src/scanner/component.yml | 3 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-012 | The npm-high-impact list keeps one quoted name per line at its path | The typosquat rule gives an info finding and no warn |

## Open Questions

None.
