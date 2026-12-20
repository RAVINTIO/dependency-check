# Execution Plan - mutation-testing

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000097-mutation-testing
**Version:** 0.74.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-158-mutation-runner.md](requirements/req-158-mutation-runner.md) | Mutation runner |
| [req-159-kill-survivors.md](requirements/req-159-kill-survivors.md) | Kill survivors |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-195 | Reliability | Isolation | A run never changes the working tree | Hash test |
| NFR-196 | Quality | Score | Each of the four checks kills at least 90% of its mutants | Runner report |

## API Summary

The scanner exposes no HTTP API. No consumed endpoint changes.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    M[mutate.mjs] -->|copy| T[temp tree]
    M -->|one mutant| T
    M -->|execFile| N[node --test]
    N -->|exit code| M
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New runner | `mutate.test.mjs` | U1 |
| New check tests | One file per check. The root `npm test` glob picks them up | U2 to U5 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/tools/mutate.mjs | new | U1 |
| package.json | 96cf937 | U1 |
| src/scanner/test/mutate.test.mjs | new | U1 |
| src/scanner/test/mutation-registry-identity.test.mjs | new | U2 |
| src/scanner/test/mutation-known-vulnerability.test.mjs | new | U3 |
| src/scanner/test/mutation-name-traps.test.mjs | new | U4 |
| src/scanner/test/mutation-licence.test.mjs | new | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/tools/mutate.mjs, package.json, src/scanner/test/mutate.test.mjs | 1 | U2 to U5 need the runner | none |
| U2 | U1 | src/scanner/test/mutation-registry-identity.test.mjs | 2 | Runs the U1 runner | none |
| U3 | U1 | src/scanner/test/mutation-known-vulnerability.test.mjs | 2 | Runs the U1 runner | none |
| U4 | U1 | src/scanner/test/mutation-name-traps.test.mjs | 2 | Runs the U1 runner | none |
| U5 | U1 | src/scanner/test/mutation-licence.test.mjs | 2 | Runs the U1 runner | none |
| U6 living docs | U1, U2, U3, U4, U5 | docs/mutation-testing.md, docs/manifest/mutation-testing.md.yml, docs/decisions-index.md, docs/adr/0092-mutation-testing.md | 3 | Documents U1 to U5 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-085 | A token-level mutator gives enough signal | More invalid mutants |

## Open Questions

None.
