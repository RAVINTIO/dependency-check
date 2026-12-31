---
title: "Acceptance Evidence - 0000120-runtime-redirect"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000120-runtime-redirect

## Checks

- Local `npm test`: 2297 passed, 0 failed. Clean-clone `npm test`: 2297 passed, 0 failed. Strict `tsc`: 0 errors.
- Mutation score for `capabilities.mjs`: 96.8% over 124 mutants. The 4 survivors are equivalent.
- `npm run benchmark`: redirect precision 1, recall 1.
- `docs-check.mjs check`, `docs-check.mjs ship`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed.
- Self-corrections: 2. A rerun of the P0 generator removed the design confirmation line. The `-1` return value left equivalent mutants, so the row returns null.

## Security

1 accepted finding(s). See `security-report.md`.

## Execution

- The rule catches the joined URL and the base64 URL samples that it missed before.
- The young package study was not rerun. Row 0000126 re-measures it.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `capability-checks.md` and `malware-benchmark.md`. The pass ran inline in 1 cycle. Final `prose-check.mjs check` exit code: 0.
