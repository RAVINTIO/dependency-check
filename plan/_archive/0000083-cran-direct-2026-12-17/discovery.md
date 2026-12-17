---
title: "Discovery - 0000083-cran-direct"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000083-cran-direct

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000082-weekly-download-sources-2026-12-17` |
| Git pre-flight | `the branch starts at origin/main (PR #71) plus the record and start commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.62.0`.
- Constraining ADRs: ADR-0056 (yanked warns), ADR-0068 (R licence and maintenance from the r-hub mirrors), ADR-0074 (roadmap split).
- Baseline: clean-clone `npm test`, 1546 passed, 0 failed.
- Backlog: none open. This row comes from goal item 4.
- Repo instructions: none.

### CRAN source

- `https://cran.r-project.org/web/packages/{name}/DESCRIPTION` serves the DESCRIPTION of the current version only. A live read of `jsonlite` gave `Version: 2.0.0`.
- The same URL answers 404 for a package that CRAN archived. A live read of `rgdal` gave 404, while the r-hub mirror still serves `rgdal` 1.6-7.
- The r-hub mirror serves each version at `cran/{name}/{version}/DESCRIPTION` on `raw.githubusercontent.com`.
- The maintenance check warns on a `yanked` record with the client's `yankedReason` (ADR-0056). The CRAN client never sets `yanked` today.
