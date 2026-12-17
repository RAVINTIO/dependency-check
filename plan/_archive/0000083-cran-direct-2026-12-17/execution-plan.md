# Execution Plan - cran-direct

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000083-cran-direct
**Version:** 0.63.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-145-cran-direct.md](requirements/req-145-cran-direct.md) | CRAN packages read CRAN first, with the mirror as a fallback |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-171 | Performance | One CRAN read | At most one CRAN read per package name per run | Test that counts requests |
| NFR-172 | Reliability | Stability | Every 0.62.0 form keeps its packages and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://cran.r-project.org/web/packages/{name}/DESCRIPTION` | Current CRAN DESCRIPTION (consumed) | CRAN direct |

## Data Model Summary

No schema change. CRAN records may gain an archived warn.

## Component Interactions

```mermaid
flowchart LR
    C[CRAN client] -->|GET first| R[cran.r-project.org]
    C -->|GET fallback| M[r-hub mirror]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| CRAN client reads CRAN first | `r-registry.test.mjs` AC-1 expects the mirror URL alone | U1 |
| Scan tests with R fixtures | `scan.test.mjs` fake fetches answer 404 for CRAN, which adds an archived warn where the mirror serves a package | U1 |
| New test file | `cran-direct.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/cran-info.mjs | 4f05a3c | U1 |
| src/scanner/test/r-registry.test.mjs | 4f05a3c | U1 |
| src/scanner/test/cran-direct.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/cran-info.mjs, src/scanner/test/r-registry.test.mjs, src/scanner/test/cran-direct.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/r-packages.md, docs/maintenance-checks.md, docs/decisions-index.md, docs/usage.md, docs/architecture-overview.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-074 | CRAN answers 404 only for an archived or unknown package | A live package warns as archived |

## Open Questions

None.
