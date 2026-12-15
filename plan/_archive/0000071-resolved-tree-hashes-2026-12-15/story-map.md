---
title: "Story Map - 0000071-resolved-tree-hashes"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000071-resolved-tree-hashes

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Resolve | Run the Maven or sbt resolver | US-128 | REQ-132 |
| Hash | Hash each cached jar | US-128 | REQ-132 |
| Judge | Pass `integrity-missing` for hashed records | US-128 | REQ-132 |
| Hash | Fetch a jar the cache lacks | none | gap: out of scope |

## Gaps

- Missing jars: a download would add network reads to a local step.
