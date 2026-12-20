---
title: "Discovery - 0000099-shared-http-client"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000099-shared-http-client

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000098-coverage-gap-tests-2026-12-20` |
| Git pre-flight | `feat/0000099-shared-http-client starts at origin/main (PR #89) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.75.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0090 (code improvement roadmap).
- Baseline: clean-clone `npm test`, 1913 passed, 0 failed.
- Backlog: open entries 0000095. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Duplication

- `registry-data.mjs` holds a private `get` and `cached`.
- Nine clients repeat the GET, timeout, 404, and status block. Nine repeat the promise cache.
- 24 files each define `TIMEOUT_MS = 30000`.
