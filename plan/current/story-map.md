---
title: "Story Map - 0000072-private-registry-hosts"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000072-private-registry-hosts

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Parse a pub or Hex entry and its registry | US-129 | REQ-133 |
| Judge | Skip public lookups for a private entry | US-129 | REQ-133 |
| Judge | Read release data from the private registry | none | gap: out of scope |

## Gaps

- Private registry reads: they need credentials the scanner never holds.
