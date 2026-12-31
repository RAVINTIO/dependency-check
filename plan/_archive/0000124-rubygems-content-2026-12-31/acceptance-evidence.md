---
title: "Acceptance Evidence - 0000124-rubygems-content"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000124-rubygems-content

## Checks

- Clean-clone `npm test`: 2340 passed, 0 failed. Strict `tsc`: 0 errors.
- Benchmark: all 4 rules at precision 1 and recall 1. The floors hold.
- `docs-check.mjs ship` and `prose-check.mjs check`: clean.
- Archetype gates: none installed.
- Self-corrections: 0.

## Security

0 open critical or high findings. 2 mitigated, 1 accepted. See `security-report.md`.

## Execution

- Live `.gem` files of `ffi`, `nokogiri`, and `bundler` matched their `sha256` and gave no hit.
- An old gem read no `.gem` file.
- `benchmark.mjs --check` exited 0.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `capability-checks.md`, `usage.md`, `malware-benchmark.md`, `ruby-gems.md`, `provenance-checks.md`, `dependency-graph.md`, and `component-registry.md`. The pass ran inline in 1 cycle with 0 edits. Final `prose-check.mjs check` exit code: 0.
