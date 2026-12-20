# ADR-0092: Mutation testing with a zero-dependency runner

**Status:** Accepted
**Date:** 2026-12-20
**Decided by:** agent

## Context

The human asked for mutation testing, in these words: "Mutate tests to ensure they are testing real functionality." Line coverage stood at 99%. Nothing showed whether the tests fail when the code breaks. ADR-0002 rules out dependencies, so Stryker is out.

## Options

1. Add Stryker as a dev dependency.
2. Write a token-level runner with no dependencies.
3. Write an AST-based runner on top of a parser package.

## Decision

Option 2. `src/scanner/tools/mutate.mjs` skips strings, comments, and regex literals. It changes one comparison, logic, arithmetic, boolean, negation, or 0/1 token per mutant. Each mutant runs in a temp copy of `src/`, in its own process group, so a timeout stops every test process.

The first four targets are core checks:

| Module | Before | After |
|--------|--------|-------|
| `registry-identity` | 79.9% | 97.0% |
| `known-vulnerability` | 76.6% | 93.1% |
| `name-traps` | 81.2% | 92.8% |
| `licence` | 91.3% | 91.3% |

## Consequences

- Every survivor left is equivalent. The subagent reports list each reason, and the archive keeps them.
- No CI gate runs the runner, as one module takes minutes.
- The tokeniser reads a `/` after `)` as division, so a regex there, as in `if (x) /a/.test(s)`, gets odd mutants.
- Row 0000098 runs it on each coverage batch.
