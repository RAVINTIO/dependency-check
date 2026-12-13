---
title: "Story Map - 0000008-release-behaviour"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000008-release-behaviour

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Keep each version's script digest, publisher, size, and dependencies | US-041 | REQ-045 |
| Judge | Compare each version with its previous release | US-042 | REQ-046 |
| Report | Wire the check into every scan | US-042 | REQ-047 |
| Judge | Weigh maintainers added or removed between releases | none | gap: out of scope |

## Gaps

- Weigh maintainers added or removed between releases: the packument keeps only the current maintainer list.
