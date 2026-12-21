---
title: "Discovery - 0000104-coverage-test-selection"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000104-coverage-test-selection

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000103-mutator-breadth-2026-12-21` |
| Git pre-flight | `feat/0000104-coverage-test-selection starts at origin/main (PR #96) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.79.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0092 (mutation runner), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2028 passed, 0 failed.
- Backlog: open entries 0000095, 0000102, 0000110. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Runner gaps

- `runMutants` runs every given test file for every mutant.
- Row 0000103 raised mutants per core check from about 100 to up to 500. The four core checks took about 6 minutes in all.
- `NODE_V8_COVERAGE` gives block ranges with counts per script, by character offset. A spike on `licence.mjs` confirmed this under `node --test`.
- Baseline: `npm run mutate -- src/scanner/lib/checks/licence.mjs --jobs 8` takes 46 s.
