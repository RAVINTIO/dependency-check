# Execution Plan - runtime-redirect

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000120-runtime-redirect
**Version:** 0.92.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-183-runtime-redirect.md](requirements/req-183-runtime-redirect.md) | Run-time redirect |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-231 | Safety | No code runs | Folding only | Review |
| NFR-232 | Cost | A file with no navigation call | No tokenizing | Unit test |

## API Summary

No API changes.

## Data Model Summary

None.

## Component Interactions

```mermaid
flowchart LR
    T[file text] --> N{NAVIGATION?}
    N -- no --> F[false]
    N -- yes --> R{literal or named URL?}
    R -- yes --> Y[true]
    R -- no --> K[fold each target]
    K --> Y
    K --> F
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Redirect rule | `src/scanner/test/capabilities.test.mjs` | U1 |
| Benchmark | `src/scanner/test/benchmark.test.mjs` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/js-fold.mjs | HEAD | U1 |
| docs/capability-checks.md | HEAD | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/capabilities.mjs, src/scanner/test/capabilities.test.mjs, src/scanner/test/fixtures/malware-corpus/corpus.json | 1 | U2 documents it | none |
| U2 living docs | U1 | docs/capability-checks.md, docs/malware-benchmark.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-103 | The URL comes from same-file literals | A fetched URL still passes |

## Open Questions

None.
