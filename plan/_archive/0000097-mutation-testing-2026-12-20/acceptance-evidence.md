---
title: "Acceptance Evidence - 0000097-mutation-testing"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000097-mutation-testing

## Checks

- Clean-clone `npm test`: 1714 passed, 0 failed before the review fixes. Working tree after them: 1718 passed, 0 failed.
- `docs-check.mjs check`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed.
- Self-corrections: 2. The agent bounded the per-mutant timeout and stopped whole process groups. The P3 review found path traversal and tokeniser gaps.

## Security

No critical or high finding. One medium path-traversal finding fixed. See `security-report.md`.

## Execution

- Live runs scored the four checks between 91.3% and 97.0%.
- A run on `name-traps` took 62 s with the first timeout rule and 17 s after the fix.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `mutation-testing.md` (new), its manifest, `decisions-index.md`, `architecture-overview.md`, and ADR-0092. The pass ran inline in 1 cycle. Final `prose-check.mjs check` exit code: 0.
