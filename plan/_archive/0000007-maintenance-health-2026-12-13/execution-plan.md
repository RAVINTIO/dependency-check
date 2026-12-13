# Execution Plan - maintenance-health

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000007-maintenance-health
**Version:** 0.8.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-041-depsdev-client.md](requirements/req-041-depsdev-client.md) | Read each repo's Scorecard once per run |
| [req-042-registry-status.md](requirements/req-042-registry-status.md) | Keep the deprecation mark and maintainer count |
| [req-043-maintenance-rules.md](requirements/req-043-maintenance-rules.md) | Weigh the maintenance signals |
| [req-044-maintenance-wiring.md](requirements/req-044-maintenance-wiring.md) | Add the check to every scan |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-041 | Performance | Call count | 1 deps.dev call per GitHub repo per run, at most 8 at once | Test counts fake fetch calls |
| NFR-042 | Security | Token isolation | No token goes to deps.dev | Test inspects every request |
| NFR-043 | Security | Body size | A deps.dev body over 2 MB fails that repo only | Test with an oversized body |
| NFR-044 | Security | Reason safety | Reasons never quote deprecation text | Test with hostile text |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.deps.dev/v3/projects/github.com%2F{owner}%2F{repo} | Repo metadata and Scorecard (consumed) | deps.dev client |
| GET | https://registry.npmjs.org/{name} | Packument, read by the existing client (consumed) | Registry status |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The schema stays unchanged. Findings gain the check id `maintenance-health`.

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
| Slim cache change: `deprecated` per version and `maintainers` per packument | `src/scanner/test/registry.test.mjs` slim cache tests | U2 |
| A default check that calls deps.dev | `src/scanner/test/scan.test.mjs` and `src/scanner/test/cli.test.mjs`. `fakeOsv` throws on unknown hosts, so the fakes must answer deps.dev. | U4 |
| New test files | none found. `npm test` globs `src/scanner/test/**/*.test.mjs`. | U1, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/depsdev.mjs | new | U1 |
| src/scanner/lib/attestations.mjs | b20a40b | U1 |
| src/scanner/lib/registry.mjs | b20a40b | U2 |
| src/scanner/lib/checks/maintenance-health.mjs | new | U3 |
| src/scanner/lib/checks/build-provenance.mjs | b20a40b | U3 |
| src/scanner/lib/scan.mjs | b20a40b | U4 |
| src/scanner/test/fixtures/cli/fake-github.mjs | b20a40b | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/depsdev.mjs, src/scanner/test/depsdev.test.mjs | 1 | none | none |
| U2 | none | src/scanner/lib/registry.mjs, src/scanner/test/registry.test.mjs | 1 | none | none |
| U3 | none | src/scanner/lib/checks/maintenance-health.mjs, src/scanner/test/maintenance-health.test.mjs | 1 | none | none |
| U4 | U1, U2, U3 | src/scanner/lib/scan.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs, src/scanner/test/fixtures/cli/fake-github.mjs | 2 | Wires the batch 1 modules into the scan | none |
| U5 living docs | U4 | docs/checks.md or a new maintenance doc, docs/usage.md, docs/architecture-overview.md, docs/dependency-graph.md, docs/component-registry.md, README.md, src/scanner/component.yml | 3 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-015 | A Scorecard can lag by months | None, as an idle repo counts only with no release in 2 years |

## Open Questions

None.
