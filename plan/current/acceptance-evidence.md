---
title: "Acceptance Evidence - 0000109-young-npm-no-install-script"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000109-young-npm-no-install-script

## Checks

- Clean-clone `npm test`: 2238 passed, 0 failed. Baseline check: no new failing suite.
- Strict `tsc -p jsconfig.json`: 0 errors.
- `docs-check.mjs check`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed.
- Self-corrections: 2. The first test expected `package/` paths. The first mutation run left 12 survivors in the new code.

## Security

Two low findings, both mitigated, and one informational finding, accepted. See `security-report.md`.

## Execution

- Live read: `stonebrook-amber@1.0.0` gives `redirectFiles: ['index.js']`.
- Mutation: `registry-identity.mjs` 92.5% over 574 mutants, `capabilities.mjs` 90.5%.
- This row closes backlog entry 0000095.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `checks.md`, `capability-checks.md`, `provenance-checks.md`, `usage.md`, and `mutation-testing.md`. The pass ran inline in 1 cycle. Final `prose-check.mjs check` exit code: 0.
