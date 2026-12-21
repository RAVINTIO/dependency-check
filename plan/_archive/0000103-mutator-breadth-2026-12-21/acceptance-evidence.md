---
title: "Acceptance Evidence - 0000103-mutator-breadth"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000103-mutator-breadth

## Checks

- Clean-clone `npm test`: 2028 passed, 0 failed. Baseline check: no new failing suite.
- `docs-check.mjs check`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed.
- Self-corrections: 2. The P3 review found 6 defects, and the tokeniser tests found 2.

## Security

One low finding, now mitigated. See `security-report.md`.

## Execution

- Self-mutation: `tokenise.mjs` 96.3% (from 74.5%), `mutators.mjs` 96.7% (from 84.0%), `regex.mjs` 91.9%.
- Core checks gained 3 to 5 times as many mutants, and none failed to load.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `mutation-testing.md` and its manifest, ADR-0096, and `decisions-index.md`. The pass ran inline in 1 cycle. Final `prose-check.mjs check` exit code: 0.
