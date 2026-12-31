---
title: "Acceptance Evidence - 0000122-exfiltration"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000122-exfiltration

## Checks

- Clean-clone `npm test`: 2317 passed, 0 failed. Strict `tsc`: 0 errors.
- Benchmark: redirect precision 1, recall 1. `obfuscated-install` precision 1, recall 0.667. `exfiltration` precision 1, recall 1. The floors hold.
- `docs-check.mjs ship` and `prose-check.mjs check`: clean.
- Archetype gates: none installed.
- Self-corrections: 0.

## Security

0 open critical or high findings. 2 mitigated, 1 accepted. See `security-report.md`.

## Execution

- `sendsSecrets` gave true for m07, m08, and m09, and false for the other 20 samples.
- `benchmark.mjs --check` exited 0.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `capability-checks.md`, `malware-benchmark.md`, `checks.md`, `provenance-checks.md`, `decisions-index.md`, and `architecture-overview.md`. A subagent ran the pass in 1 cycle with 2 edits. Final `prose-check.mjs check` exit code: 0.
