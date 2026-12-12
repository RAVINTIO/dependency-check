---
title: "Story Map - 0000027-bug-hunt-round-4"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000027-bug-hunt-round-4

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Write | Write private files through a random exclusive temporary file | US-020 | REQ-019 |
| Write | Never replace a report, and clean up on failure | US-020 | REQ-019 |
| Write | Escape every Markdown value | US-021 | REQ-019 |
| Run | Keep the exit code true on a closed pipe | US-022 | REQ-020 |
| Run | Check paths and the output folder before the scan | US-022 | REQ-020 |
| Run | Read `npm-shrinkwrap.json` | none | gap: out of scope |

## Gaps

- Read `npm-shrinkwrap.json`: backlog 0000030.
