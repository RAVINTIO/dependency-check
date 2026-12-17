---
title: "ADR 0078: CRAN direct"
summary: "How CRAN packages read DESCRIPTION files from CRAN first, with the r-hub mirror as a fallback."
status: "proposed"
component: "scanner"
version: "0.63.0"
---
# ADR-0078 - CRAN direct

**Feature:** 0000083-cran-direct
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-17T01:51:39Z

## Context

ADR-0068 reads CRAN DESCRIPTION files from the r-hub mirror on `raw.githubusercontent.com`, as the scan network did not allow `cran.r-project.org`. The human has since allowed it. CRAN serves the DESCRIPTION of the current version only, and it answers 404 for a package it archived.

## Decision

- The CRAN client reads `https://cran.r-project.org/web/packages/{name}/DESCRIPTION` once per name.
- If its `Version` field equals the pinned version, the client takes licence and home from CRAN and reads no mirror.
- Otherwise, or if the CRAN read fails, the client reads the mirror tag as before.
- If CRAN answers 404 and the mirror serves the version, the record reads `yanked`, and the maintenance check warns `package archived on CRAN`.
- The Bioconductor client keeps the mirror.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read CRAN archive tarballs for older versions | Needs a gzip and tar read per version, and the mirror serves the same file | Rejected |
| Read the CRAN package page to detect archiving | HTML to parse, and the DESCRIPTION 404 gives the same signal | Rejected |
| Drop the mirror | Older versions and archived packages would lose licence data | Rejected |

## Consequences

- Current CRAN versions take their licence from CRAN itself.
- An archived CRAN package warns at the deprecated points.
- A pin on an older version costs two reads, one to CRAN and one to the mirror.
