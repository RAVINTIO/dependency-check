---
title: "Story Map - 0000028-bug-hunt-round-5"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000028-bug-hunt-round-5

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Scan | Keep the repos scanned before a late rate limit | US-023 | REQ-021 |
| Scan | Skip a local lockfile that fails to open | US-023 | REQ-021 |
| Parse | Check each package name and version | US-025 | REQ-022 |
| Judge | Scope the 404 rule to each package, and fetch each 404 once | US-024 | REQ-023 |
| Judge | Keep cached EPSS scores after a failure | US-024 | REQ-023 |
| Write | Show hidden characters as `?` | US-025 | REQ-024 |
| Run | Fail when the scan reads no lockfile | none | gap: backlog 0000031 |

## Gaps

- Fail when the scan reads no lockfile: backlog 0000031.
