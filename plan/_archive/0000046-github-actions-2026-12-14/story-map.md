---
title: "Story Map - 0000046-github-actions"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000046-github-actions

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find workflow files in `.github/workflows/` | US-090 | REQ-094 |
| Read | Read each `uses:` line, named by its repo | US-090 | REQ-094 |
| Judge | Match OSV advisories by range, and warn on a tag pin | US-091 | REQ-095 |
| Report | Write `pkg:githubactions` SBOM entries | US-091 | REQ-095 |
| Read | Read composite `action.yml` files in other folders | none | gap: out of scope |

## Gaps

- Composite actions: an `action.yml` outside the workflows folder runs only when a workflow calls it. Its own `uses:` lines stay unread.
