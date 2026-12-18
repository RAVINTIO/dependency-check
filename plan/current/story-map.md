---
title: "Story Map - 0000086-registry-cache"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000086-registry-cache

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Answer a fresh GET from the cache | US-144 | REQ-148 |
| Read | Store a 200 answer | US-144 | REQ-148 |
| Control | Turn the cache off or move it | US-144 | REQ-148 |
| Control | Set the TTL | none | gap: deferred |

## Gaps

- TTL flag: one hour serves the goal. Gap: deferred.
