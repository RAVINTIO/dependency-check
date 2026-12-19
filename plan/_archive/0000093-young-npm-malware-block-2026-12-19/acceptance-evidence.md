---
title: "Acceptance Evidence - 0000093-young-npm-malware-block"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000093-young-npm-malware-block

## Checks

- Clean-clone `npm test`: 1606 passed, 0 failed. Baseline check: no new failing suite.
- `docs-check.mjs check`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed. No lint or typecheck step declared.
- Self-corrections: 1 (npm search pacing in the study script).

## Security

No critical or high finding. Two low findings stand accepted. The code mitigates one informational finding. See `security-report.md`.

## Execution

- A live CLI scan of `@itsliam/cielle@1.0.1` gave the young malware block at 80 points.
- `stonebrook-amber` has no install script and gets no young malware block. Backlog 0000095 records it.
- The live study matched 17 of 412 young single-maintainer packages, 1 with a `MAL-` record.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `checks.md`, `decisions-index.md`, and `architecture-overview.md`. The pass ran inline in 1 cycle, with no change. Final `prose-check.mjs check` exit code: 0.
