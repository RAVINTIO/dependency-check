# Execution Plan - bioconductor-packages

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000068-bioconductor-packages
**Version:** 0.36.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-111-bioconductor-records.md](requirements/req-111-bioconductor-records.md) | Bioconductor packages give records that OSV checks under `Bioconductor` |
| [req-112-bioconductor-identity.md](requirements/req-112-bioconductor-identity.md) | Bioconductor records carry `pkg:bioconductor` URLs and the R integrity finding |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-117 | Reliability | Stability | Every 0.35.0 form keeps its packages, findings, and decisions | The existing suite passes |
| NFR-118 | Accuracy | Feed match | Each Bioconductor record queries OSV under `Bioconductor`, never `CRAN` | Test reads the query |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| POST | https://api.osv.dev/v1/querybatch | Advisory lookup, ecosystem `Bioconductor` (consumed) | Bioconductor records |

## Data Model Summary

The `ecosystem` field gains `bioconductor`, and the SBOM gains `pkg:bioconductor` URLs. The data contract moves from 1.20.0 to 1.21.0. See `src/scanner/docs/migrations/proposed-bioconductor-ecosystem.md`.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS POST| OSV[OSV API]
    CLI -->|read| SRC[renv.lock]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Bioconductor records now parse | `src/scanner/test/renv-lock.test.mjs:26` expects the `Biobase` record skipped | U1 |
| Adapter list gains an entry | `src/scanner/test/cargo-lock.test.mjs:113` derives the served list from `ADAPTERS`. No edit | U1 |
| Lockfile names | `src/scanner/test/ecosystems.test.mjs:23` lists names. The adapter adds none | U1 |
| New test file | `bioconductor.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/renv-lock.mjs | 2b33d03 | U1 |
| src/scanner/lib/ecosystems.mjs | 8cfab1c | U1 |
| src/scanner/lib/score.mjs | 3a17501 | U2 |
| src/scanner/test/renv-lock.test.mjs | 2b33d03 | U1 |
| src/scanner/test/bioconductor.test.mjs | new | U1 |
| src/scanner/docs/data-contract.md | 3a17501 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/renv-lock.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/bioconductor.test.mjs, src/scanner/test/renv-lock.test.mjs | 1 | U2 uses its records | none |
| U2 | U1 | src/scanner/lib/score.mjs, src/scanner/test/bioconductor.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/r-packages.md, src/scanner/docs/data-contract.md, docs/architecture-overview.md, docs/decisions-index.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-047 | `BioC` names every Bioconductor repository in renv | The record reads as CRAN |

## Open Questions

None.
