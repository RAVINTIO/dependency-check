# Execution Plan - parallel-registry-reads

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000087-parallel-registry-reads
**Version:** 0.67.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-149-parallel-registry-reads.md](requirements/req-149-parallel-registry-reads.md) | Parallel reads with a per-host cap |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-180 | Performance | Host cap | At most 8 requests in flight per host | Test that tracks the peak |
| NFR-181 | Reliability | Stability | Every 0.66.0 report keeps its order and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

## Data Model Summary

No change.

## Component Interactions

```mermaid
flowchart LR
    S[scanRepo] -->|prepare all| C[Checks]
    S -->|score 8 at a time| C
    C --> L[limitPerHost]
    L --> N[network or cache]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Tests that assert call order across checks or packages | any scan or score test that records the order of fake calls | U1 |
| New test file | `parallel-reads.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/limit.mjs | 3557954 | U1 |
| src/scanner/lib/score.mjs | 3557954 | U1 |
| src/scanner/lib/scan.mjs | 3557954 | U1 |
| src/scanner/test/parallel-reads.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/limit.mjs, src/scanner/lib/score.mjs, src/scanner/lib/scan.mjs, src/scanner/test/parallel-reads.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/architecture-overview.md, docs/decisions-index.md, src/scanner/docs | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-078 | Checks share no state that needs a fixed order between prepare steps | A finding changes between runs |

## Open Questions

None.
