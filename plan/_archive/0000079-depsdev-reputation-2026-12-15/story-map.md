---
title: "Story Map - 0000079-depsdev-reputation"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000079-depsdev-reputation

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read the deps.dev publish times and dependents of each package | US-136 | REQ-140 |
| Judge | Warn on a new package that nothing uses | US-136 | REQ-140 |
| Judge | Weigh Go and Swift packages | none | gap: out of scope |

## Gaps

- Go and Swift reputation: deps.dev serves no Go dependents and no Swift packages.
