# Execution Plan - malware-remeasure

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000126-malware-remeasure
**Version:** 0.98.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-189-malware-study.md](requirements/req-189-malware-study.md) | Malware study |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-243 | Safety | No package code runs | 0 code runs | Code review of the study |
| NFR-244 | Accuracy | Benchmark score for every rule | precision 1 and recall 1 | `npm run benchmark` |

## API Summary

No API changes.

## Data Model Summary

None.

## Component Interactions

```mermaid
flowchart LR
    S[sample 5 sets] --> R[fetch archive bytes]
    R -- fail --> U[unread]
    R --> M[production summaries]
    M --> T[tallyStudy]
    U --> T
    T --> O[table]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New study module | none found | U1 |

## Branch-point reads

The base is the batch 4 branch, since rows 0000125 and 0000126 ship in one PR (ADR-0103).

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/test/fixtures/corpus/malware-study.mjs | new | U1 |
| src/scanner/test/malware-study.test.mjs | new | U1 |
| docs/malware-benchmark.md | 31dafd3 local | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/test/fixtures/corpus/malware-study.mjs, src/scanner/test/malware-study.test.mjs | 1 | U2 records its output | none |
| U2 living docs | U1 | docs/malware-benchmark.md, docs/adr/0110-malware-remeasure.md | 2 | Records U1 output | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-109 | The registry endpoints stay open | A set records as unread |

## Open Questions

None.
