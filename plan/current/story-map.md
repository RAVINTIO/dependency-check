---
title: "Story Map - 0000083-cran-direct"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000083-cran-direct

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read the DESCRIPTION of each CRAN package from CRAN | US-141 | REQ-145 |
| Read | Fall back to the r-hub mirror | US-141 | REQ-145 |
| Judge | Warn on a package that CRAN archived | US-141 | REQ-145 |
| Read | Read Bioconductor from its own site | none | gap: out of scope |

## Gaps

- Bioconductor direct reads: the north star names CRAN only. Gap: out of scope.
