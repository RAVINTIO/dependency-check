---
title: "Story Map - 0000075-hackage-registry-checks"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000075-hackage-registry-checks

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read the cabal file and preferred versions | US-132 | REQ-136 |
| Judge | Map the Cabal licence to SPDX and judge it | US-132 | REQ-136 |
| Judge | Warn on a deprecated version | US-132 | REQ-136 |
| Judge | Warn on a deprecated package | none | gap: out of scope |

## Gaps

- Whole-package deprecation: Hackage serves it only in one list of every package.
