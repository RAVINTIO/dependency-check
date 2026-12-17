---
title: "Scope - cran-direct"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.63.0"
---
# Scope - cran-direct

**Feature:** 0000083-cran-direct
**Version:** 0.63.0

## In Scope
- CRAN DESCRIPTION reads from cran.r-project.org for the current version.
- The r-hub mirror as the fallback.
- A maintenance warn on a package that CRAN archived.

## Out of Scope
- CRAN archive tarballs, as the mirror serves the same DESCRIPTION.
- Bioconductor direct reads, as the north star names CRAN only.
- An availability target for a local CLI.

## Deferred
- None.
