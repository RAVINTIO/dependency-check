---
title: "Story Map - 0000009-capability-diff"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000009-capability-diff

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Find each tarball's capabilities and code size | US-043 | REQ-048 |
| Judge | Compare each recent release with its previous release | US-044 | REQ-049 |
| Report | Wire the check and the flag into every scan | US-045 | REQ-050 |
| Judge | Trace whether added code runs at install or import | none | gap: out of scope |

## Gaps

- Trace whether added code runs at install or import: the policy and reachability row covers reachability.
