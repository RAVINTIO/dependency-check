---
title: "Discovery - 0000074-cran-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000074-cran-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000073-actions-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #61) plus the record commit` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.53.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0048 (renv records), ADR-0049 (Bioconductor records), ADR-0053 (release-data clients), ADR-0064 (goal split).
- Baseline: clean-clone `npm test`, 1518 passed, 0 failed.
- Backlog: none open. This row comes from goal item 4.

### R data sources

- The session network refuses `cran.r-project.org`, `cloud.r-project.org`, `bioconductor.org`, and `r-universe.dev`.
- The r-hub mirror on GitHub holds each CRAN package at `github.com/cran/{name}`, with one tag per version. `raw.githubusercontent.com` serves its `DESCRIPTION` file.
- The Bioconductor mirror at `github.com/bioc/{name}` holds the `devel` branch, with no version tags.
- A `DESCRIPTION` file gives `License`, `URL`, and `BugReports`. R licence text, such as `MIT + file LICENSE` or `GPL (>= 2)`, is not an SPDX expression.
- The licence check judges a renv `License` field as written, so R text reads as an unknown licence.
