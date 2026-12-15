---
title: "Story Map - 0000057-rust-registry-checks"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000057-rust-registry-checks

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Read the deps.dev version of each crate | US-118 | REQ-122 |
| Judge | Give licence and maintenance findings | US-118 | REQ-122 |
| Judge | Judge crate reputation | none | gap: out of scope |

## Gaps

- Reputation: the crates.io index lists no crate download counts, and the reputation check reads the npm search API only.
