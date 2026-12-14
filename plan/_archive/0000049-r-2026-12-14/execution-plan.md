# Execution Plan - r

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000049-r
**Version:** 0.31.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-100-renv-lockfiles.md](requirements/req-100-renv-lockfiles.md) | `renv.lock` parses into package records |
| [req-101-r-checks.md](requirements/req-101-r-checks.md) | OSV, hash, and SBOM results for R packages |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-107 | Reliability | Stability | Every 0.30.0 form keeps its packages and flags | The existing suite passes |
| NFR-108 | Security | Fail closed | Text that is not JSON, no `Packages` map, or a package with no version raises a lockfile error | Test reads one |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or manifest, raw media type (consumed) | Lockfile read |
| POST | https://api.osv.dev/v1/querybatch | Advisory ids per package, now with ecosystem `CRAN` (consumed) | R checks |

## Data Model Summary

The `ecosystem` field gains the value `cran`. The data contract moves to 1.18.0. The change is additive.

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
| New test file | `renv-lock.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/renv-lock.mjs | new | U1 |
| src/scanner/lib/ecosystems.mjs | fb7e94e |
| src/scanner/lib/score.mjs | f440382 | U1 |
| src/scanner/test/ecosystems.test.mjs | fb7e94e | U1 |
| src/scanner/test/scan.test.mjs | fb7e94e | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/renv-lock.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/renv-lock.test.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/scan.test.mjs | 1 | U2 reads its records | none |
| U2 | U1 | src/scanner/lib/score.mjs, src/scanner/test/renv-lock.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/r-packages.md, docs/checks.md, docs/architecture-overview.md, docs/decisions-index.md, README.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-042 | The renv `Hash` covers DESCRIPTION, not the archive | None, as the scanner reports it as no archive hash |

## Open Questions

None.
