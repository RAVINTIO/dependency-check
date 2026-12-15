---
title: "Story Map - 0000053-yarn-workspace-manifests"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000053-yarn-workspace-manifests

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Match workspace globs against the repo paths | US-105 | REQ-109 |
| Read | Read each member `package.json` | US-105 | REQ-110 |
| Read | Merge member fields into the direct set and dev roots | US-105 | REQ-109 |
| Report | Keep the old note when a member stays unread | US-106 | REQ-110 |
| Read | Read nested workspaces inside a member | none | gap: out of scope |

## Gaps

- Nested workspaces: Yarn classic does not support them.
