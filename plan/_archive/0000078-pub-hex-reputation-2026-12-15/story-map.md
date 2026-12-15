---
title: "Story Map - 0000078-pub-hex-reputation"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000078-pub-hex-reputation

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read the registry data of each pub and Hex package | US-135 | REQ-139 |
| Judge | Compare the lockfile hash with the registry | US-135 | REQ-139 |
| Judge | Weigh young Hex packages by downloads and dependents | US-135 | REQ-139 |
| Judge | Weigh pub downloads over time | none | gap: out of scope |

## Gaps

- pub reputation: pub.dev serves a 30-day count only, so no rule has input.
