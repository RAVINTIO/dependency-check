---
title: "Discovery - 0000103-mutator-breadth"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000103-mutator-breadth

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000101-ci-hardening-2026-12-20` |
| Git pre-flight | `feat/0000103-mutator-breadth starts at origin/main (PR #92) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.78.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0092 (mutation runner), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 1924 passed, 0 failed.
- Backlog: open entries 0000095, 0000102. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Runner gaps

- `mutate.mjs` has 381 lines and swaps comparison, logic, arithmetic, boolean, negation, and 0/1 tokens.
- Mutants carry no mutator name, and no flag selects them.
- The tokeniser keeps strings and regex as opaque literals with no text, so no mutator can reach them.
