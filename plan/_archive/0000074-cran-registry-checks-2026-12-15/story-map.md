---
title: "Story Map - 0000074-cran-registry-checks"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000074-cran-registry-checks

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read the DESCRIPTION file of each R package | US-131 | REQ-135 |
| Judge | Map the R licence to SPDX and judge it | US-131 | REQ-135 |
| Judge | Judge the Scorecard of the linked GitHub repo | US-131 | REQ-135 |
| Judge | Warn on a package CRAN archived | none | gap: out of scope |

## Gaps

- CRAN archive state: only CRAN hosts serve it, and the session network refuses them.
