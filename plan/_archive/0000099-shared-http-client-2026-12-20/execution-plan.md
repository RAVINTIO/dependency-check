# Execution Plan - shared-http-client

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000099-shared-http-client
**Version:** 0.76.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-161-shared-http-client.md](requirements/req-161-shared-http-client.md) | Shared HTTP client |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-199 | Reliability | Stability | Every existing test passes unchanged | Clean-clone suite |
| NFR-200 | Maintainability | Size | The nine clients shrink in total | Line count, 1695 before |

## API Summary

The scanner exposes no HTTP API. No consumed endpoint changes.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    C[nine registry clients] --> H[http-get.mjs]
    H --> B[body.mjs caps]
    H --> S[same-origin-fetch.mjs]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New module | `http-get.test.mjs` | U1 |
| Moved clients | Their existing tests, unchanged | U2 to U4 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/http-get.mjs | new | U1 |
| src/scanner/test/http-get.test.mjs | new | U1 |
| src/scanner/lib/registry-data.mjs | 441b6ab | U2 |
| src/scanner/lib/depsdev-versions.mjs | 441b6ab | U2 |
| src/scanner/lib/cran-info.mjs | 441b6ab | U2 |
| src/scanner/lib/pypi-info.mjs | 441b6ab | U3 |
| src/scanner/lib/rubygems-info.mjs | 441b6ab | U3 |
| src/scanner/lib/hackage-info.mjs | 441b6ab | U3 |
| src/scanner/lib/hex-info.mjs | 441b6ab | U4 |
| src/scanner/lib/pub-info.mjs | 441b6ab | U4 |
| src/scanner/lib/packagist-info.mjs | 441b6ab | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/http-get.mjs, src/scanner/test/http-get.test.mjs | 1 | U2 to U4 import the module | none |
| U2 | U1 | src/scanner/lib/registry-data.mjs, src/scanner/lib/depsdev-versions.mjs, src/scanner/lib/cran-info.mjs | 2 | none | none |
| U3 | U1 | src/scanner/lib/pypi-info.mjs, src/scanner/lib/rubygems-info.mjs, src/scanner/lib/hackage-info.mjs | 2 | none | none |
| U4 | U1 | src/scanner/lib/hex-info.mjs, src/scanner/lib/pub-info.mjs, src/scanner/lib/packagist-info.mjs | 2 | none | none |
| U5 living docs | U1, U2, U3, U4 | docs/architecture-overview.md, docs/decisions-index.md, docs/adr/0093-shared-http-client.md | 3 | Documents U1 to U4 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-087 | Existing tests pin client behaviour | The mutation runner catches the slip |

## Open Questions

None.
