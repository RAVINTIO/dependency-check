---
title: "Acceptance Evidence - 0000119-js-analyser-core"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000119-js-analyser-core

## Checks

- Local `npm test`: 2293 passed, 0 failed. Strict `tsc`: 0 errors. The clean-clone run waits for the batch end (ADR-0103).
- Mutation score for `js-fold.mjs`: 90.3% over 898 mutants.
- `docs-check.mjs check`, `docs-check.mjs ship`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed.
- Self-corrections: 3. A declaration with no semicolon hid the next one. A regex at a line end took the next line. The punctuation lists added mutants with no effect, so the row removed them.

## Security

1 accepted finding(s). See `security-report.md`.

## Execution

- The folder resolves the joined URL and the base64 URL of the benchmark samples. Row 0000120 wires it into the redirect rule.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `capability-checks.md`. The pass ran inline in 1 cycle. Final `prose-check.mjs check` exit code: 0.
