---
title: "Story Map - 0000068-bioconductor-packages"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000068-bioconductor-packages

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Keep Bioconductor records from `renv.lock` | US-107 | REQ-111 |
| Check | Query OSV under `Bioconductor` | US-107 | REQ-111 |
| Report | Write `pkg:bioconductor` URLs and the integrity finding | US-108 | REQ-112 |
| Check | Flag an old Bioconductor release | none | gap: out of scope |

## Gaps

- Old Bioconductor release: no advisory feed covers it.
