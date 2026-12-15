---
title: "ADR 0049: Bioconductor records"
summary: "How the scanner gives Bioconductor packages in renv.lock their own ecosystem id."
status: "proposed"
component: "scanner"
version: "0.36.0"
---
# ADR-0049 - Bioconductor records

**Feature:** 0000068-bioconductor-packages
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T03:34:17Z

## Context

ADR-0043 skipped Bioconductor packages in `renv.lock`. OSV lists them under the `Bioconductor` ecosystem. Each record carries its own ecosystem id, and the checks and SBOM look up the adapter by that id.

## Decision

- A `bioconductor` adapter carries OSV ecosystem `Bioconductor` and purl type `bioconductor`. It reads no lockfile name.
- The CRAN adapter tags each Bioconductor record with the `bioconductor` id. A record counts as Bioconductor when its source reads `Bioconductor`, or its repository starts with `BioC`.
- A `git.bioconductor.org` URL with a hex commit gives the record's `resolved` value.
- The integrity check gives Bioconductor records the CRAN info finding.
- The data contract moves to 1.21.0, an additive change.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Let an adapter list several OSV ecosystems | No extra adapter, but every check and the SBOM would change | Rejected |
| Query Bioconductor records under `CRAN` | No contract change, but OSV would return CRAN advisories for the wrong package | Rejected |

## Consequences

- Bioconductor packages gain records, OSV results, and SBOM entries.
- OSV holds few Bioconductor advisories, so most records show no finding.
