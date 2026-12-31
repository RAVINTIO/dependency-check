---
title: "Acceptance Evidence - 0000125-campaign-fingerprints"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000125-campaign-fingerprints

## Checks

- Clean-clone `npm test`: 2352 passed, 0 failed. Strict `tsc`: 0 errors.
- Benchmark: all 5 rules at precision 1 and recall 1. The floors hold.
- `docs-check.mjs ship` and `prose-check.mjs check`: clean.
- Archetype gates: none installed.
- Self-corrections: 2, both logged as Rework.

## Security

0 open critical or high findings. 2 mitigated, 1 accepted. See `security-report.md`.

## Execution

- A live sweep matched all 50 packages of the `stonebrook-amber` account.
- The live identity check blocked `briarford-calcite` 1.0.0 at 100 points and gave `left-pad` no finding.
- 20 popular packages with 4522 files gave 0 matches.
- `benchmark.mjs --check` exited 0.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `checks.md`, `capability-checks.md`, `malware-benchmark.md`, `provenance-checks.md`, `decisions-index.md`, and `architecture-overview.md`. A subagent ran the pass in 2 cycles with 1 edit. Final `prose-check.mjs check` exit code: 0.
