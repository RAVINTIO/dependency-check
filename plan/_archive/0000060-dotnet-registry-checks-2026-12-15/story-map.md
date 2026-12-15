---
title: "Story Map - 0000060-dotnet-registry-checks"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000060-dotnet-registry-checks

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Read the deps.dev version of each NuGet package | US-121 | REQ-125 |
| Judge | Give licence and maintenance findings | US-121 | REQ-125 |
| Judge | Judge NuGet package reputation | none | gap: out of scope |

## Gaps

- Reputation: the reputation check reads the npm search API only.
