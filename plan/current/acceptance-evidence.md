---
title: "Acceptance Evidence - 0000117-redirect-literal-url"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000117-redirect-literal-url

## Checks

- Clean-clone `npm test`: 2261 passed, 0 failed. Strict `tsc`: 0 errors.
- Mutation scores: `capabilities` 100% over 39 mutants. `registry` 89.7%, with no survivor in the new code. `registry-identity` 92.5% over 588 mutants.
- `docs-check.mjs check`, `docs-check.mjs ship`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed.
- Self-corrections: 3. The declared-name rule came after a sibling run. An edit dropped a JSDoc block, and `tsc` caught it. Mutants exposed redundant branches in the `exports` read.

## Security

Two accepted findings. See `security-report.md`.

## Execution

- The account now holds 46 packages, and all 46 match.
- The package gate study matched 0 of 829.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `capability-checks.md`, `checks.md`, `mutation-testing.md`, and ADR-0099. The pass ran inline in 1 cycle. Final `prose-check.mjs check` exit code: 0.
