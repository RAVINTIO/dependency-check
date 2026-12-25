---
title: "Discovery - 0000112-shared-baseline-red-marker"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000112-shared-baseline-red-marker

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000107-action-bumps-codeowners-2026-12-21` |
| Git pre-flight | `feat/0000112-shared-baseline-red-marker starts at origin/main (PR #102) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.85.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0100 (backlog close roadmap), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2245 passed, 0 failed.
- Backlog: open entries 0000111. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Check gaps

- Check 11 in `build-log-check.mjs` flags 3 or more units whose RED or GREEN markers share one time.
- One baseline run can prove RED for several parallel subagent units, as in row 0000108.
- No pack test covers check 11.
- `build-log-mark.mjs` writes one unit per line.
