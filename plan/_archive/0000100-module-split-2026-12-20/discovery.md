---
title: "Discovery - 0000100-module-split"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000100-module-split

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000099-shared-http-client-2026-12-20` |
| Git pre-flight | `feat/0000100-module-split starts at origin/main (PR #90) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.76.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0090 (code improvement roadmap).
- Baseline: clean-clone `npm test`, 1921 passed, 0 failed.
- Backlog: open entries 0000095, 0000102. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Module sizes

- `scan.mjs`: 795 lines, 16 exports. Concerns: local lockfile reads, sources, allowlist, check wiring, and the scan loop.
- `registry-data.mjs`: 648 lines. One client factory per ecosystem plus a factory map.
