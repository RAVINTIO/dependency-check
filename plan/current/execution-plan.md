# Execution Plan - coverage-gap-tests

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000098-coverage-gap-tests
**Version:** 0.75.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-160-coverage-gap-tests.md](requirements/req-160-coverage-gap-tests.md) | Coverage gap tests |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-197 | Quality | Branch coverage | Each listed module at 90% or more | Coverage run |
| NFR-198 | Quality | Mutation score | Each listed module at 85% or more | Mutation runner |

## API Summary

The scanner exposes no HTTP API. No consumed endpoint changes.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    T[new tests] -->|fake fetch| C[registry clients]
    T --> P[lockfile parsers]
    M[mutation runner] --> T
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test files | One per batch. The root `npm test` glob picks them up | U1 to U4 |
| A defect fix | The module's existing tests must still pass | U1 to U4 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/test/coverage-registry-info.test.mjs | new | U1 |
| src/scanner/test/coverage-cpp.test.mjs | new | U2 |
| src/scanner/test/coverage-registry-data.test.mjs | new | U3 |
| src/scanner/test/coverage-misc.test.mjs | new | U4 |

## Concurrency plan

Each unit may also fix a defect in the production modules its test file covers.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/test/coverage-registry-info.test.mjs | 1 | none | none |
| U2 | none | src/scanner/test/coverage-cpp.test.mjs | 1 | none | none |
| U3 | none | src/scanner/test/coverage-registry-data.test.mjs | 1 | none | none |
| U4 | none | src/scanner/test/coverage-misc.test.mjs | 1 | none | none |
| U5 living docs | U1, U2, U3, U4 | docs/mutation-testing.md, docs/github-actions.md, docs/swift-packages.md | 2 | Documents U1 to U4 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-086 | Most gaps handle bad registry answers | Some branches prove unreachable |

## Open Questions

None.
