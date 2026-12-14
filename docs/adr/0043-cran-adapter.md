---
title: "ADR 0043: CRAN adapter"
summary: "How the scanner reads renv.lock and reports each R package."
status: "accepted"
component: "scanner"
version: "0.31.0"
---
# ADR-0043 - CRAN adapter

**Feature:** 0000049-r
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-14T06:23:19Z

## Context

R projects commit `renv.lock`, a JSON map of package records. Each record names its source, and newer renv versions copy the `License` field. Its `Hash` is an MD5 digest of the DESCRIPTION file, not of the archive. OSV names the ecosystem `CRAN` and lists Bioconductor apart.

## Decision

- A CRAN adapter with id `cran` reads `renv.lock` with `JSON.parse`.
- Repository and GitHub packages give one record each, with the `License` field as the licence.
- A GitHub, GitLab, or Bitbucket package resolves to `git+https://{host}/{user}/{repo}#{sha}`.
- Bioconductor, local, and other sources give no record.
- No record carries an integrity. `integrity-missing` gives an R record a 0-point `info` finding that names the DESCRIPTION hash.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Use the renv `Hash` as an integrity | Present on every record, but MD5 of DESCRIPTION proves nothing about the archive | Rejected |
| Warn at 20 points on each R record | Matches other unhashed records, but every R package would warn with no fix open to the owner | Rejected |
| Record Bioconductor packages as CRAN | Simple, but OSV would query the wrong ecosystem | Rejected |

## Consequences

- R projects get OSV results and SBOM entries with licences.
- Bioconductor packages stay unscanned until a backlog entry lands.
