# Execution Plan - coverage-test-selection

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000104-coverage-test-selection
**Version:** 0.80.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-166-coverage-test-selection.md](requirements/req-166-coverage-test-selection.md) | Coverage test selection |
| [req-167-incremental-runs.md](requirements/req-167-incremental-runs.md) | Incremental runs |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-207 | Performance | Speed | `checks/licence.mjs` at most 23 s, half the 46 s baseline | Wall clock |
| NFR-208 | Reliability | Isolation | Only `--incremental` writes, and only under `.mutate/` | Hash test |

## API Summary

The scanner exposes no HTTP API. No consumed endpoint changes.

## Data Model Summary

`.mutate/incremental.json`: `{ version: 1, entries: { [key]: { outcome, tests: { [path]: sha256 } } } }`.

## Component Interactions

```mermaid
flowchart LR
    C[mutate.mjs] -->|NODE_V8_COVERAGE per file| N[node --test]
    N --> V[coverage files]
    V --> COV[coverage.mjs]
    COV --> C
    C <--> I[incremental.mjs]
    I <--> F[.mutate/incremental.json]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Coverage reader | `mutate-coverage.test.mjs` | U1 |
| Cache module | `mutate-incremental.test.mjs` | U2 |
| Wiring and report | `mutate.test.mjs` | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/tools/mutate/coverage.mjs | new | U1 |
| src/scanner/tools/mutate/incremental.mjs | new | U2 |
| src/scanner/tools/mutate.mjs | 90967ee | U3 |
| src/scanner/test/mutate.test.mjs | 90967ee | U3 |
| docs/mutation-testing.md | 90967ee | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/tools/mutate/coverage.mjs, src/scanner/test/mutate-coverage.test.mjs | 1 | none | none |
| U2 | none | src/scanner/tools/mutate/incremental.mjs, src/scanner/test/mutate-incremental.test.mjs | 1 | none | none |
| U3 | U1, U2 | src/scanner/tools/mutate.mjs, src/scanner/test/mutate.test.mjs, .gitignore | 2 | Wires U1 and U2 | none |
| U4 living docs | U3 | docs/mutation-testing.md, docs/manifest/mutation-testing.md.yml | 3 | Documents U3 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-091 | Coverage of the original code predicts which tests can kill a mutant | A missed kill |

## Open Questions

None.
