---
title: "Story Map - 0000024-bug-hunt-round-1"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000024-bug-hunt-round-1

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Refuse an oversized or odd lockfile before reading it | US-012 | REQ-012 |
| Read | Give a short, safe reason for a refused lockfile | US-012 | REQ-012 |
| Parse | Accept only lockfile versions 2 and 3 and the right shapes | US-011 | REQ-011 |
| Parse | Match `node_modules` as a path segment and read names safely | US-011 | REQ-011 |
| Parse | Merge duplicate package versions into one entry | US-011 | REQ-011 |
| Judge | Read odd advisory records without a crash | US-013 | REQ-013 |
| Judge | Show the EPSS score, KEV flag, and breaking fix correctly | US-013 | REQ-013 |
| Read | Support lockfile version 1 | none | gap: out of scope |

## Gaps

- Support lockfile version 1: backlog 0000013 holds it.
