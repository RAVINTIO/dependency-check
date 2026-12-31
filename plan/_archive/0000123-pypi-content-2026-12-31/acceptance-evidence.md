---
title: "Acceptance Evidence - 0000123-pypi-content"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000123-pypi-content

## Checks

- Clean-clone `npm test`: 2330 passed, 0 failed. Strict `tsc`: 0 errors.
- Benchmark: all 4 rules at precision 1 and recall 1. The floors hold.
- `docs-check.mjs ship` and `prose-check.mjs check`: clean.
- Archetype gates: none installed.
- Self-corrections: 1. A live read flagged the setuptools `.pth` shim, so the rule dropped `__import__`.

## Security

0 open critical or high findings. 3 mitigated, 1 accepted. See `security-report.md`.

## Execution

- Live sdists and wheels of `requests`, `six`, and `setuptools` parsed, matched their `sha256`, and gave no hit.
- `benchmark.mjs --check` exited 0.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `capability-checks.md`, `checks.md`, `malware-benchmark.md`, `usage.md`, `component-registry.md`, and `dependency-graph.md`. The pass ran inline in 1 cycle with 0 edits. Final `prose-check.mjs check` exit code: 0.
