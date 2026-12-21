# Execution Plan - registry-client-mutation

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000108-registry-client-mutation
**Version:** 0.83.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-173-registry-client-scores.md](requirements/req-173-registry-client-scores.md) | Registry client scores |
| [req-174-known-vulnerability-score.md](requirements/req-174-known-vulnerability-score.md) | Known-vulnerability score |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-213 | Reliability | Score | Each module at least 90% | Mutation runner |
| NFR-214 | Security | Isolation | No test reaches the network | Stub fetchers |

## API Summary

The scanner exposes no HTTP API. No consumed endpoint changes.

## Data Model Summary

No data model changes.

## Component Interactions

```mermaid
flowchart LR
    T[new test files] --> M[five modules]
    R[mutation runner] --> T
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| pypi-info | `pypi-info-mutation.test.mjs` | U1 |
| cran-info | `cran-info-mutation.test.mjs` | U2 |
| rubygems-info | `rubygems-info-mutation.test.mjs` | U3 |
| depsdev-versions | `depsdev-versions-mutation.test.mjs` | U4 |
| known-vulnerability | `known-vulnerability-mutation.test.mjs` | U5 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/pypi-info.mjs | HEAD | U1 |
| src/scanner/lib/cran-info.mjs | HEAD | U2 |
| src/scanner/lib/rubygems-info.mjs | HEAD | U3 |
| src/scanner/lib/depsdev-versions.mjs | HEAD | U4 |
| src/scanner/lib/checks/known-vulnerability.mjs | HEAD | U5 |
| docs/mutation-testing.md | HEAD | U6 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/test/pypi-info-mutation.test.mjs, src/scanner/lib/pypi-info.mjs | 1 | none | none |
| U2 | none | src/scanner/test/cran-info-mutation.test.mjs, src/scanner/lib/cran-info.mjs | 1 | none | none |
| U3 | none | src/scanner/test/rubygems-info-mutation.test.mjs, src/scanner/lib/rubygems-info.mjs | 1 | none | none |
| U4 | none | src/scanner/test/depsdev-versions-mutation.test.mjs, src/scanner/lib/depsdev-versions.mjs | 1 | none | none |
| U5 | none | src/scanner/test/known-vulnerability-mutation.test.mjs, src/scanner/lib/checks/known-vulnerability.mjs | 1 | none | none |
| U6 living docs | U1, U2, U3, U4, U5 | docs/mutation-testing.md | 2 | Records the scores | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-094 | Each module can reach 90% with tests | A backlog entry for the rest |

## Open Questions

None.
