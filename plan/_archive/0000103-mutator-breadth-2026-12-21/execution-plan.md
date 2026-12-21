# Execution Plan - mutator-breadth

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000103-mutator-breadth
**Version:** 0.79.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-164-mutator-families.md](requirements/req-164-mutator-families.md) | Mutator families |
| [req-165-mutator-selection.md](requirements/req-165-mutator-selection.md) | Mutator selection |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-205 | Quality | Validity | At most 10% of a core check's mutants fail to load | Runner report |
| NFR-206 | Reliability | Isolation | A run never changes the working tree | Existing hash test |

## API Summary

The scanner exposes no HTTP API. No consumed endpoint changes.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    T[tokenise.mjs] --> M[mutators.mjs]
    T --> R[regex.mjs]
    M --> C[mutate.mjs]
    R --> C
    C -->|spawn| N[node --test]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Tokeniser moves to its own module | `mutate.test.mjs` keeps importing from `mutate.mjs` | U1 |
| New families | `mutate-mutators.test.mjs` | U2 |
| Regex family | `mutate-regex.test.mjs` | U3 |
| Names and filters | `mutate.test.mjs` | U4 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/tools/mutate.mjs | b4490b1 | U1 |
| src/scanner/tools/mutate/tokenise.mjs | new | U1 |
| src/scanner/tools/mutate/mutators.mjs | new | U2 |
| src/scanner/tools/mutate/regex.mjs | new | U3 |
| src/scanner/test/mutate.test.mjs | b4490b1 | U4 |
| docs/mutation-testing.md | b4490b1 | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/tools/mutate/tokenise.mjs, src/scanner/tools/mutate.mjs, src/scanner/test/mutate-tokenise.test.mjs | 1 | U2 and U3 read the new token fields | none |
| U2 | U1 | src/scanner/tools/mutate/mutators.mjs, src/scanner/test/mutate-mutators.test.mjs | 2 | none | none |
| U3 | U1 | src/scanner/tools/mutate/regex.mjs, src/scanner/test/mutate-regex.test.mjs | 2 | none | none |
| U4 | U2, U3 | src/scanner/tools/mutate.mjs, src/scanner/test/mutate.test.mjs | 3 | Wires U2 and U3 into the CLI | none |
| U5 living docs | U4 | docs/mutation-testing.md, docs/manifest/mutation-testing.md.yml, plan/backlog/, plan/roadmap.md | 4 | Records the U4 scores | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-090 | Tokens and bracket pairs locate each family | More invalid mutants |

## Open Questions

None.
