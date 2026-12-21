---
title: "Discovery - 0000108-registry-client-mutation"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000108-registry-client-mutation

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000106-strict-jsdoc-types-2026-12-21` |
| Git pre-flight | `feat/0000108-registry-client-mutation starts at origin/main (PR #99) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.82.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0092 (mutation runner), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2136 passed, 0 failed.
- Backlog: open entries 0000095, 0000102, 0000110. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Score gaps

With every mutator family, the runner scored the five modules:

| Module | Score | Survived | No coverage |
|--------|-------|----------|-------------|
| `cran-info.mjs` | 50.9% | 107 | 0 |
| `pypi-info.mjs` | 59.0% | 69 | 8 |
| `rubygems-info.mjs` | 76.6% | 21 | 1 |
| `depsdev-versions.mjs` | 77.1% | 21 | 1 |
| `checks/known-vulnerability.mjs` | 89.1% | 43 | 3 |
