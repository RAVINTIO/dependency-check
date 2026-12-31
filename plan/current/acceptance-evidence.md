---
title: "Acceptance Evidence - 0000121-obfuscated-install"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000121-obfuscated-install

## Checks

- Local `npm test`: 2308 passed, 0 failed. Clean-clone `npm test`: 2308 passed, 0 failed on the second run. Strict `tsc`: 0 errors.
- The first clean-clone run failed 1 test in `mutate.test.mjs` on an `ENOTEMPTY` temp cleanup. It passed 3 reruns. Backlog 0000127 holds it.
- Benchmark: redirect precision 1, recall 1. `obfuscated-install` precision 1, recall 0.667. The floors hold.
- `docs-check.mjs ship` and `prose-check.mjs check`: clean.
- Archetype gates: none installed.
- Self-corrections: 2. The young redirect test expected no tarball read for an install script. The security review added a cap on decode work.

## Security

0 open critical or high findings. 3 mitigated, 1 accepted. See `security-report.md`.

## Execution

- `hidesPayload` gave true for samples m05 and m06, and false for b04 and b06.
- `benchmark.mjs --check` exited 0.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `capability-checks.md`, `malware-benchmark.md`, `checks.md`, `provenance-checks.md`, `decisions-index.md`, and `architecture-overview.md`. A subagent ran the pass in 1 cycle with 2 edits. Final `prose-check.mjs check` exit code: 0.
