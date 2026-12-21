---
title: "Verification Report - 0000103-mutator-breadth"
summary: "Each acceptance criterion checked by unit tests, live runs, and self-mutation."
---
# Verification Report - 0000103-mutator-breadth

## Setup

The agent ran the clean-clone suite and the runner on the four core checks. Subagents ran the runner on the new modules and added tests.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-164 AC-1: syntax families | Unit tests | verified | `mutate-mutators.test.mjs` asserts each family and its skips: keys, directives, patterns, and specifiers |
| REQ-164 AC-2: operator families | Unit tests | verified | Exact edits for unary, update, assignment, optional chaining, and method mutants |
| REQ-164 AC-3: regex | Unit tests | verified | `mutate-regex.test.mjs` passes 14 tests. Every result compiles |
| REQ-165 AC-1: names | Unit and live runs | verified | Survivor lines and JSON carry the family. `byMutator` counts each outcome |
| REQ-165 AC-2: filters | Unit and CLI tests | verified | An unknown name exits 2 and lists the known names |
| REQ-165 AC-3: re-score | Live runs | verified | licence 95.3%, name-traps 93.0%, registry-identity 92.8%, known-vulnerability 89.6% (backlog 0000110) |
| NFR-205: validity | Live check | verified | 0 of 1215 mutants in the four checks failed to load |
