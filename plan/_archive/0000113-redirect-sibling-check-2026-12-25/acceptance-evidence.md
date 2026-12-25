---
title: "Acceptance Evidence - 0000113-redirect-sibling-check"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000113-redirect-sibling-check

## Checks

- Clean-clone `npm test`: 2250 passed, 0 failed.
- `docs-check.mjs check`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed.
- Self-corrections: 2. The first check call used a method name the check lacks. A docs line held a date that `docs-check` bans.

## Security

One medium finding, filed as backlog 0000114. See `security-report.md`.

## Execution

- The live study found 44 packages, not 36. The account published 8 more after the first count.
- The signal matched all 44. The age gate blocks 8 on 2026-12-25.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `provenance-checks.md` and ADR-0099. The pass ran inline in 1 cycle. Final `prose-check.mjs check` exit code: 0.
