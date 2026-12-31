---
title: "Acceptance Evidence - 0000118-malware-benchmark"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000118-malware-benchmark

## Checks

- Local `npm test`: 2269 passed, 0 failed. Strict `tsc`: 0 errors. The clean-clone run waits for the batch end (ADR-0103).
- `npm run benchmark`: redirect precision 1, recall 0.5.
- `docs-check.mjs check`, `docs-check.mjs ship`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed.
- Self-corrections: 0. None.

## Security

1 accepted finding(s). See `security-report.md`.

## Execution

- The corpus holds 21 samples: 12 malicious and 9 benign, across npm, PyPI, and RubyGems.
- The redirect rule misses the joined URL and the base64 URL. Row 0000120 targets both.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `malware-benchmark.md` (new) and its manifest. The pass ran inline in 1 cycle. Final `prose-check.mjs check` exit code: 0.
