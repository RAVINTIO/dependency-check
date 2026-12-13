---
title: "Story Map - 0000007-maintenance-health"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000007-maintenance-health

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Read each GitHub repo's Scorecard from deps.dev | US-038 | REQ-041 |
| Look up | Keep the deprecation mark and maintainer count | US-039 | REQ-042 |
| Judge | Weigh deprecation, archived and idle repos, maintainers, and Scorecard | US-040 | REQ-043 |
| Report | Wire the check into every scan | US-038 | REQ-044 |
| Judge | Weigh issue and pull request response times | none | gap: out of scope |

## Gaps

- Weigh issue and pull request response times: deps.dev does not serve them, and the GitHub API would cost several calls per repo.
