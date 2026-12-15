---
title: "Story Map - 0000076-crates-gems-reputation"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000076-crates-gems-reputation

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read the registry hash of each crate and gem | US-133 | REQ-137 |
| Judge | Compare the lockfile hash with the registry | US-133 | REQ-137 |
| Judge | Weigh young crates by downloads and dependents | US-133 | REQ-137 |
| Judge | Weigh gem downloads over time | none | gap: out of scope |

## Gaps

- Gem reputation: RubyGems serves total downloads only, so no rule has input.
