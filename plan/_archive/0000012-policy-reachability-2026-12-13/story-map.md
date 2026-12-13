---
title: "Story Map - 0000012-policy-reachability"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000012-policy-reachability

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Read the imports of each repo's source | US-052 | REQ-057 |
| Judge | Flag a direct runtime dependency that nothing imports | US-053 | REQ-058 |
| Judge | Halve an advisory warn on a dev-only package | US-054 | REQ-058 |
| Decide | Apply the allowlist, keep blocks, and wire the flags | US-055 | REQ-059 |
| Judge | Check whether the code calls the vulnerable function | none | gap: OSV npm records carry no function data |

## Gaps

- Function-level reachability: no data source covers npm, so the dev flag and imports stand in.
