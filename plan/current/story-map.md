---
title: "Story Map - 0000070-vcpkg-baseline-resolution"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000070-vcpkg-baseline-resolution

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Name the baseline file at the commit | US-109 | REQ-113 |
| Read | Fetch the baseline once per commit | US-110 | REQ-114 |
| Read | Read each port's version | US-109 | REQ-113 |
| Report | Keep the label and name the cause on a failure | US-110 | REQ-114 |
| Read | Read a port from another registry | none | gap: out of scope |

## Gaps

- Other registries: `vcpkg-configuration.json` names them, and each has its own baseline.
