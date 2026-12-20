# Execution Plan - module-split

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000100-module-split
**Version:** 0.77.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-162-module-split.md](requirements/req-162-module-split.md) | Module split |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-201 | Reliability | Stability | Every existing test passes unchanged | Clean-clone suite |
| NFR-202 | Maintainability | Size | No new module over 300 lines | Line count |

## API Summary

The scanner exposes no HTTP API. No consumed endpoint changes.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    S[scan.mjs] --> L[scan/local.mjs]
    S --> R[scan/sources.mjs]
    S --> A[scan/allowlist.mjs]
    S --> C[scan/checks.mjs]
    D[registry-data.mjs] --> E[registry-data/*.mjs]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Moved code | The existing suite, unchanged | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/scan.mjs | bd8fb9f | U1 |
| src/scanner/lib/registry-data.mjs | bd8fb9f | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/scan.mjs, src/scanner/lib/scan/local.mjs, src/scanner/lib/scan/sources.mjs, src/scanner/lib/scan/allowlist.mjs, src/scanner/lib/scan/checks.mjs | 1 | none | none |
| U2 | none | src/scanner/lib/registry-data.mjs, src/scanner/lib/registry-data/ | 1 | none | none |
| U3 living docs | U1, U2 | docs/architecture-overview.md, docs/decisions-index.md, docs/adr/0094-module-split.md | 2 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-088 | Pure moves keep behaviour | The suite fails |

## Open Questions

None.
