---
title: "Story Map - 0000001-scan-skeleton"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000001-scan-skeleton

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find repos | List repos across organisations | US-001 | REQ-001 |
| Find repos | Fetch the root lockfile of each repo | US-002 | REQ-002 |
| Inventory | Parse each package version from the lockfile | US-002 | REQ-002 |
| Decide | Run checks on each package version | US-003 | REQ-003 |
| Decide | Score and decide allow, warn, or block | US-003 | REQ-003 |
| Report | Write the JSON and Markdown report | US-003 | REQ-003 |
| Run | Start the scan with one command | US-004 | REQ-004 |
| Run | Scan a local folder without GitHub | US-004 | REQ-004 |
| Run | Schedule scans | none | gap: out of scope |

## Gaps

- Schedule scans: the brief puts scheduled runs out of scope. Roadmap rows do not need it to meet the north star.
