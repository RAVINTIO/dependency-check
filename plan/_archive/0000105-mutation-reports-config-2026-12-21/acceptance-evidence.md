---
title: "Acceptance Evidence - 0000105-mutation-reports-config"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000105-mutation-reports-config

## Checks

- Clean-clone `npm test`: 2133 passed, 0 failed. Baseline check: no new failing suite.
- `docs-check.mjs check`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed.
- Self-corrections: 4. Test lookup matched a module name in a string. The P3 review found 3 defects.

## Security

One medium and three low findings, all mitigated. See `security-report.md`.

## Execution

- Live config run: total score 96.8% over 157 mutants. Exit code 1 at break 99, as configured.
- Self-mutation: `reporters.mjs` 95.9%, `directives.mjs` 94.4%.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `mutation-testing.md`. The pass ran inline in 1 cycle. Final `prose-check.mjs check` exit code: 0.
