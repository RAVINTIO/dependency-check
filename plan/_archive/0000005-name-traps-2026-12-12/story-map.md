---
title: "Story Map - 0000005-name-traps"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000005-name-traps

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Download the popular names once per run | US-029 | REQ-029 |
| Look up | Look up each private-host name on the public registry | US-031 | REQ-031 |
| Judge | Warn on a name one edit from a popular name | US-030 | REQ-030 |
| Judge | Warn on a private name with a public twin | US-031 | REQ-031 |
| Report | Wire the check into every scan, with a flag to stop public lookups | US-031 | REQ-032 |
| Judge | Flag a scoped name that copies a popular unscoped name | none | gap: out of scope |

## Gaps

- Flag a scoped name that copies a popular unscoped name: no roadmap row covers it, and it gives many false matches.
