---
title: "ADR 0068: CRAN and Bioconductor checks"
summary: "How CRAN and Bioconductor packages take licence and maintenance data from DESCRIPTION files."
status: "proposed"
component: "scanner"
version: "0.54.0"
---
# ADR-0068 - CRAN and Bioconductor checks

**Feature:** 0000074-cran-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T23:12:19Z

## Context

CRAN and Bioconductor records get no licence or maintenance finding. CRAN hosts and `bioconductor.org` are not reachable from every network. The r-hub project mirrors both on GitHub.

## Decision

- A new client reads `DESCRIPTION` from `raw.githubusercontent.com/cran/{name}/{version}` or `bioc/{name}/devel`.
- It maps common R licence text to SPDX, such as `GPL (>= 2)` to `GPL-2.0-or-later`. Unmapped text stays as written.
- The licence check applies the same mapping to a renv `License` field.
- The first GitHub link in `URL` or `BugReports` becomes the homepage for the Scorecard read.
- The decisions index word limit rises from 400 to 600, as each ADR adds a table row.
- The glossary gains the term "DESCRIPTION file".

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read CRAN hosts | Not reachable from every network, including this one | Rejected |
| Read `crandb.r-pkg.org` | Not reachable from this network, and serves no Bioconductor data | Rejected |
| Map licences in the renv parser | Changes the licence text in the SBOM | Rejected |

## Consequences

- Bioconductor data comes from `devel`, not the pinned release.
- An archived CRAN package raises no warning.
