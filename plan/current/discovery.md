---
title: "Discovery - 0000075-hackage-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000075-hackage-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000074-cran-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #62) plus the record commit` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.54.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0046 (Haskell records), ADR-0053 (release-data clients), ADR-0068 (licence mapping), ADR-0064 (goal split).
- Baseline: clean-clone `npm test`, 1521 passed, 0 failed.
- Backlog: none open. This row comes from goal item 4.

### Hackage data sources

- `hackage.haskell.org` serves `/package/{name}-{version}/{name}.cabal`, with `license`, `homepage`, and `bug-reports` fields.
- Older `.cabal` files use Cabal licence names, such as `BSD3`, not SPDX ids.
- `/package/{name}/preferred` serves JSON that lists the deprecated versions of a package.
- A missing package or version answers 404.
