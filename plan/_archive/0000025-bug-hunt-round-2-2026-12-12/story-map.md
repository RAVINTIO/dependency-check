---
title: "Story Map - 0000025-bug-hunt-round-2"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000025-bug-hunt-round-2

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| List | Stop with exit 3 on any GitHub rate limit | US-014 | REQ-014 |
| List | Bound the repo list and check each record | US-014 | REQ-014 |
| List | Keep the token out of every error | US-014 | REQ-014 |
| Judge | Drop odd OSV ids and bodies | US-015 | REQ-015 |
| Judge | Keep scoring when one advisory record is withdrawn | US-015 | REQ-015 |
| Weigh | Try a dead feed once per run | US-016 | REQ-016 |
| Weigh | Parse EPSS scores strictly and name a timeout | US-016 | REQ-016 |
| Weigh | Page EPSS results by `total` | none | gap: out of scope |

## Gaps

- Page EPSS results by `total`: FIRST returns every asked CVE in one page today.
