# Execution Plan - malware-benchmark

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000118-malware-benchmark
**Version:** 0.90.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-181-malware-benchmark.md](requirements/req-181-malware-benchmark.md) | Malware benchmark |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-227 | Safety | No sample runs | Samples are text | Review |
| NFR-228 | Speed | The benchmark run | Under 2 seconds | Test time |

## API Summary

No API changes.

## Data Model Summary

`corpus.json`: `samples` (id, file, labels, ecosystem, source) and `floors` (rule to minimum precision and recall).

## Component Interactions

```mermaid
flowchart LR
    C[corpus.json] --> B[benchmark.mjs]
    S[samples/*.txt] --> B
    R[rule functions] --> B
    B --> T[benchmark.test.mjs]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Benchmark | `src/scanner/test/benchmark.test.mjs` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/capabilities.mjs | HEAD | U1 |
| docs/capability-checks.md | HEAD | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/tools/benchmark.mjs, src/scanner/test/benchmark.test.mjs, src/scanner/test/fixtures/malware-corpus/corpus.json | 1 | U2 documents it | none |
| U2 living docs | U1 | docs/malware-benchmark.md, docs/mutation-testing.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-101 | Hand-built samples reflect published patterns | Recall reads too high |

## Open Questions

None.
