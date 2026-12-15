---
title: "Story Map - 0000061-java-registry-checks"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000061-java-registry-checks

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read the Gradle verification hashes | US-123 | REQ-127 |
| Look up | Read the deps.dev version of each Maven package | US-122 | REQ-126 |
| Judge | Give licence and maintenance findings | US-122 | REQ-126 |
| Judge | Judge Maven package reputation | none | gap: out of scope |

## Gaps

- Reputation: the reputation check reads the npm search API only.
