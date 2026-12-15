# Execution Plan - cran-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000074-cran-registry-checks
**Version:** 0.54.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-135-cran-registry-checks.md](requirements/req-135-cran-registry-checks.md) | R packages take licence and maintenance data from DESCRIPTION files |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-153 | Performance | One read | One DESCRIPTION read per package per scan | Test that counts requests |
| NFR-154 | Reliability | Stability | Every 0.53.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://raw.githubusercontent.com/cran/{name}/{version}/DESCRIPTION` | CRAN package metadata (consumed) | CRAN and Bioconductor checks |
| GET | `https://raw.githubusercontent.com/bioc/{name}/devel/DESCRIPTION` | Bioconductor package metadata (consumed) | CRAN and Bioconductor checks |

## Data Model Summary

No schema change. R records gain licence and maintenance findings. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    R[renv records] -->|name and version| C[R client]
    C -->|GET| M[r-hub mirrors]
    C -->|licence and homepage| K[licence and maintenance checks]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| `CRAN` and `BIOCONDUCTOR` join `LICENCE_ECOSYSTEMS` | `src/scanner/test/ecosystems.test.mjs:65` reads the list by name. `renv-lock.test.mjs` and `bioconductor.test.mjs` scan tests may gain mirror reads | U1 |
| New test file | `r-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/ecosystems.mjs | 2209739 | U1 |
| src/scanner/lib/scan.mjs | 2209739 | U1 |
| src/scanner/lib/checks/licence.mjs | 0e80609 | U1 |
| src/scanner/lib/cran-info.mjs | new | U1 |
| src/scanner/test/r-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/cran-info.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/scan.mjs, src/scanner/lib/checks/licence.mjs, src/scanner/test/r-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/r-packages.md, docs/licence-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-065 | The r-hub mirror tags each CRAN version | A version without a tag gets no finding |

## Open Questions

None.
