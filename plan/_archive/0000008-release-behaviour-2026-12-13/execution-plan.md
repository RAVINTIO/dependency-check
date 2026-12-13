# Execution Plan - release-behaviour

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000008-release-behaviour
**Version:** 0.9.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-045-registry-release-fields.md](requirements/req-045-registry-release-fields.md) | Keep the release fields in the slim cache |
| [req-046-release-rules.md](requirements/req-046-release-rules.md) | Compare each version with its previous release |
| [req-047-release-wiring.md](requirements/req-047-release-wiring.md) | Add the check to every scan |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-045 | Performance | Call count | No call beyond the packument | Test counts fake fetch calls |
| NFR-046 | Performance | Memory | The cache keeps a 64-character digest of scripts | Test inspects the slim cache |
| NFR-047 | Security | Reason safety | Reasons never quote scripts, and names pass the npm pattern | Test with hostile values |
| NFR-048 | Usability | Noise | No weak sign warns alone | Test sums each weak sign against the threshold |

## API Summary

The scanner exposes no HTTP API. It consumes this.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://registry.npmjs.org/{name} | Packument, read by the existing client (consumed) | Registry release fields |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The schema stays unchanged. Findings gain the check id `release-behaviour`.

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
    CLI -->|HTTPS GET| NPM[npm registry: metadata, attestations, tarballs]
    CLI -->|HTTPS GET| DD[deps.dev API: Scorecards]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Slim cache change: 4 fields per version | `src/scanner/test/registry.test.mjs` whole-shape tests | U1 |
| A default check that reads the packument | `src/scanner/test/scan.test.mjs` finding lists that assume the current checks | U3 |
| New test files | none found. `npm test` globs `src/scanner/test/**/*.test.mjs`. | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/registry.mjs | e96a373 | U1 |
| src/scanner/lib/semver.mjs | e96a373 | U2 |
| src/scanner/lib/checks/release-behaviour.mjs | new | U2 |
| src/scanner/lib/scan.mjs | e96a373 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/registry.mjs, src/scanner/test/registry.test.mjs | 1 | none | none |
| U2 | none | src/scanner/lib/checks/release-behaviour.mjs, src/scanner/test/release-behaviour.test.mjs | 1 | none | none |
| U3 | U1, U2 | src/scanner/lib/scan.mjs, src/scanner/test/scan.test.mjs | 2 | Wires the batch 1 modules into the scan | none |
| U4 living docs | U3 | docs/maintenance-checks.md or a release doc, docs/architecture-overview.md, README.md, src/scanner/component.yml | 3 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-016 | The registry keeps `_npmUser` for each version | The publisher rule gives no finding |

## Open Questions

None.
