---
title: "Story Map - 0000003-exploit-priority"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000003-exploit-priority

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Send the CVE ids of each repo's advisories to EPSS in batches | US-008 | REQ-008 |
| Look up | Download the KEV catalogue once per run | US-008 | REQ-008 |
| Look up | Fetch OSV records with at most 8 calls at once | US-009 | REQ-009 |
| Judge | Block a KEV-listed advisory | US-009 | REQ-009 |
| Judge | Add points for a likely exploit | US-009 | REQ-009 |
| Judge | Flag a fix that needs a breaking upgrade | US-009 | REQ-009 |
| Judge | Note when exploit data is unavailable | US-009 | REQ-009 |
| Report | Carry the CVEs, EPSS score, KEV flag, and breaking fix in both reports | US-010 | REQ-010 |
| Report | Show whether the vulnerable code is reachable | none | gap: out of scope |

## Gaps

- Show whether the vulnerable code is reachable: roadmap row 12 covers it.
