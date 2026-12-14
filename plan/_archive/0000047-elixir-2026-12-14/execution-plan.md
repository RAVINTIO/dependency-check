# Execution Plan - elixir

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000047-elixir
**Version:** 0.29.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-096-mix-lockfiles.md](requirements/req-096-mix-lockfiles.md) | `mix.lock` parses into package records |
| [req-097-elixir-checks.md](requirements/req-097-elixir-checks.md) | OSV, hash, and SBOM results for Elixir packages |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-103 | Reliability | Stability | Every 0.28.0 form keeps its packages and flags | The existing suite passes |
| NFR-104 | Security | Fail closed | A file that is not a Mix map, or an entry of an unknown kind, raises a lockfile error | Test reads one |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or manifest, raw media type (consumed) | Lockfile read |
| POST | https://api.osv.dev/v1/querybatch | Advisory ids per package, now with ecosystem `Hex` (consumed) | Elixir checks |

## Data Model Summary

The `ecosystem` field gains the value `hex`. The data contract moves to 1.17.0. The change is additive.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: trees, lockfiles, manifests]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| NPM[npm registry and other feeds]
    CLI -->|read| SRC[local folder]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New lockfile name | `src/scanner/test/ecosystems.test.mjs:24` lists every name | U1 |
| New lockfile name | `src/scanner/test/scan.test.mjs` counts one search skip per name | U1 |
| New test file | `mix-lock.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/mix-lock.mjs | new | U1 |
| src/scanner/lib/ecosystems.mjs | f440382 | U1 |
| src/scanner/test/ecosystems.test.mjs | f440382 | U1 |
| src/scanner/test/scan.test.mjs | f440382 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/mix-lock.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/mix-lock.test.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/scan.test.mjs | 1 | U2 reads its records | none |
| U2 | U1 | src/scanner/test/mix-lock.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/elixir-packages.md, docs/checks.md, docs/architecture-overview.md, docs/decisions-index.md, README.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-040 | Mix writes each `mix.lock` entry on one line | A hand-edited file raises a lockfile error |

## Open Questions

None.
