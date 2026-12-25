---
title: "Acceptance Evidence - 0000115-redirect-version-gate"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000115-redirect-version-gate

## Checks

- Clean-clone `npm test`: 2252 passed, 0 failed. Strict `tsc`: 0 errors.
- Mutation scores: `capabilities` 93.8% over 32 mutants. `registry-identity` 92.6% over 584 mutants.
- `docs-check.mjs check`, `docs-check.mjs ship`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed.
- Self-corrections: 4. Two study runs stopped at a 10-minute limit or ran too slowly. One run loaded the old pattern. The plan put U3 in the same batch as U4.

## Security

Two accepted findings. See `security-report.md`.

## Execution

- The first package gate study exposed 14 false matches from the navigation pattern.
- After the fix, the study found 1 match that the production check does not block.
- The fix also removes a block on `@zerodot/whatsapp`, which the old gate blocked in error.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `checks.md`, `capability-checks.md`, `provenance-checks.md`, `mutation-testing.md`, and ADR-0099. The pass ran inline in 1 cycle. Final `prose-check.mjs check` exit code: 0.
