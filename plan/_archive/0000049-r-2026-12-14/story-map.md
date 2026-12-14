---
title: "Story Map - 0000049-r"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000049-r

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `renv.lock` files in any folder | US-096 | REQ-100 |
| Read | Read repository and GitHub packages with licences | US-096 | REQ-100 |
| Judge | Look up CRAN advisories in OSV and report the hash state | US-097 | REQ-101 |
| Report | Write `pkg:cran` SBOM entries | US-097 | REQ-101 |
| Read | Read Bioconductor packages | none | gap: out of scope |

## Gaps

- Bioconductor: OSV lists these packages in a separate ecosystem. A backlog entry covers them.
