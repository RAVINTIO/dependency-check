---
title: "Acceptance Evidence - 0000108-registry-client-mutation"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000108-registry-client-mutation

## Checks

- Clean-clone `npm test`: 2217 passed, 0 failed. Baseline check: no new failing suite.
- Strict `tsc -p jsconfig.json`: 0 errors.
- `docs-check.mjs check`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed.
- Self-corrections: 0.

## Security

No finding above informational. See `security-report.md`.

## Execution

- 84 new tests across five files.
- Mutation total: 73.1% before, 97.6% after.
- This row closes backlog entries 0000102 and 0000110.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `mutation-testing.md`. The pass ran inline in 1 cycle. Final `prose-check.mjs check` exit code: 0.
