---
title: "Story Map - 0000067-sbt-resolver"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000067-sbt-resolver

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find each root `build.sbt` | US-127 | REQ-131 |
| Resolve | Run sbt and read the runtime classpath | US-127 | REQ-131 |
| Judge | Check the resolved modules | US-127 | REQ-131 |
| Resolve | Read test scope modules | none | gap: out of scope |

## Gaps

- Test scope: the runtime classpath holds the modules a build ships.
