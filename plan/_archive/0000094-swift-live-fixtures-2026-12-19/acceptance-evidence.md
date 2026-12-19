---
title: "Acceptance Evidence - 0000094-swift-live-fixtures"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000094-swift-live-fixtures

## Checks

- Clean-clone `npm test`: 1614 passed, 0 failed. Baseline check: no new failing suite.
- `docs-check.mjs check`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed. No lint or typecheck step declared.
- Self-corrections: 0.

## Security

No critical or high finding. Three low or informational findings, all mitigated. See `security-report.md`.

## Execution

- With GitHub answering 403, the live Swift client gave deps.dev stars 8566 and forks 842 for `swift-nio`. The `origin/main` code rejected.
- The recorder wrote live deps.dev reads for 3 Swift repos. The offline replay test passes.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `reputation-checks.md`, `swift-packages.md`, `decisions-index.md`, and `architecture-overview.md`. The pass ran inline in 1 cycle, with no change. Final `prose-check.mjs check` exit code: 0.
