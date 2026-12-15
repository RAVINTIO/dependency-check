# Changelog (0000074-cran-registry-checks, 15 Dec 2026)

**Feature:** CRAN and Bioconductor checks
**Version:** 0.54.0
**PR:** [#62](https://github.com/RAVINTIO/dependency-check/pull/62). The north-star skill sets the link in its post-merge commit

## What changed

- CRAN and Bioconductor records get `licence` and `maintenance-health` findings from the package `DESCRIPTION` file on the r-hub GitHub mirrors.
- The licence check maps R licence text to SPDX, so `GPL (>= 2)` reads as `GPL-2.0-or-later` and `MIT + file LICENSE` as `MIT`.
- A GitHub link in `URL` or `BugReports` feeds the Scorecard read.
- The decisions index word limit rises from 400 to 600.
- `docs/r-packages.md` and `docs/licence-checks.md` describe the checks. ADR-0068 records the design.

## Why

R packages had no licence or maintenance finding, and a renv `License` field read as an unknown licence.

## Deviations

- The north star asks for a public source. CRAN hosts are not reachable from every network, so the client reads the r-hub mirrors on GitHub.

## Validation results

- Clean-clone `npm test`: 1521 passed, 0 failed.
- A live scan warned on the `Rcpp` GPL licence and read the `jsonlite` Scorecard.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
