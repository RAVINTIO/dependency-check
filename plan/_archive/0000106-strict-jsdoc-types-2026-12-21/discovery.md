---
title: "Discovery - 0000106-strict-jsdoc-types"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000106-strict-jsdoc-types

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000105-mutation-reports-config-2026-12-21` |
| Git pre-flight | `feat/0000106-strict-jsdoc-types starts at origin/main (PR #98) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.81.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0095 (CI hardening), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2133 passed, 0 failed.
- Backlog: open entries 0000095, 0000102, 0000110. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Type gaps

- No `jsconfig.json` or `tsconfig.json` exists. Nothing checks the JSDoc types.
- Strict `tsc` 7.1.2 with `@types/node` 22.20.8 reports 125 errors over 107 source files, outside tests.
- Most errors fall in lockfile parsers, registry data, and the checks. Typical causes: possibly undefined values, implicit `any`, and loose JSON shapes.
