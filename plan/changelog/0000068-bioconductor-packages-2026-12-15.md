# Changelog (0000068-bioconductor-packages, 15 Dec 2026)

**Feature:** Bioconductor packages
**Version:** 0.36.0
**PR:** [#43](https://github.com/RAVINTIO/dependency-check/pull/43). The north-star skill sets the link in its post-merge commit

## What changed

- Bioconductor packages in `renv.lock` now give records with ecosystem `bioconductor`.
- The vulnerability check queries OSV under `Bioconductor` for them, and the SBOM gives `pkg:bioconductor` URLs.
- The data contract moves to 1.21.0, an additive change.
- `docs/r-packages.md` lists the rules. ADR-0049 records the design. Backlog entry 0000068 leaves the backlog.

## Why

The CRAN adapter skipped Bioconductor packages, so their advisories went unseen.

## Deviations

None.

## Validation results

- Clean-clone `npm test`: 1446 passed, 0 failed.
- A CLI scan of an R project gave Bioconductor records and SBOM URLs. A live OSV query under `Bioconductor` returned no error.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
