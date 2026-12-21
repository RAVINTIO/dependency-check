---
title: "Acceptance Evidence - 0000104-coverage-test-selection"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000104-coverage-test-selection

## Checks

- Clean-clone `npm test`: 2074 passed, 0 failed. Baseline check: no new failing suite.
- `docs-check.mjs check`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed.
- Self-corrections: 2. The cold run missed the speed target at first. The P3 review found 3 defects.

## Security

Two low findings, both mitigated. See `security-report.md`.

## Execution

- `licence.mjs`: 46 s before, 10.5 s cold, 1.6 s with every result reused. Score unchanged at 95.3%.
- Self-mutation: `coverage.mjs` 97.8%, `incremental.mjs` 93.2%.
- A parent `node --test` turned nested runs into reporter children. The runner now strips `NODE_TEST_CONTEXT`.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `mutation-testing.md`. The pass ran inline in 1 cycle. Final `prose-check.mjs check` exit code: 0.
