---
title: "Scope - r"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.31.0"
---
# Scope - r

**Feature:** 0000049-r
**Version:** 0.31.0

## In Scope
- `renv.lock` repository and GitHub packages in any folder.
- OSV advisories, hash findings, and SBOM entries for R packages.

## Out of Scope
- Direct flags, and local packages.
- An availability target for a local CLI.

## Deferred
- Bioconductor packages. They block nothing in this row.
