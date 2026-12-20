---
title: "Discovery - 0000098-coverage-gap-tests"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000098-coverage-gap-tests

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000097-mutation-testing-2026-12-20` |
| Git pre-flight | `feat/0000098-coverage-gap-tests starts at origin/main (PR #88) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.74.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0090 (code improvement roadmap).
- Baseline: clean-clone `npm test`, 1718 passed, 0 failed.
- Backlog: open entries 0000095. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Coverage gaps

Branch coverage by module, below 85%:

| Module | Branch % |
|--------|----------|
| hex-info | 64.9 |
| cpp-ports | 66.7 |
| pub-info | 71.4 |
| gradle-verification | 72.7 |
| registry-data | 73.5 |
| packagist-info | 76.7 |
| hackage-info | 76.9 |
| cpp-manifests | 78.7 |
| pubspec-lock | 80.3 |
| actions-info, swift-info, swift-resolved | 81.8 |
| repo-files | 83.3 |
| limit | 84.0 |
