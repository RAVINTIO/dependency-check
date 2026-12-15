---
title: "Story Map - 0000058-ruby-registry-checks"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000058-ruby-registry-checks

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Read the RubyGems version of each gem | US-119 | REQ-123 |
| Judge | Give licence and maintenance findings | US-119 | REQ-123 |
| Judge | Judge gem reputation | none | gap: out of scope |

## Gaps

- Reputation: the reputation check reads the npm search API only.
