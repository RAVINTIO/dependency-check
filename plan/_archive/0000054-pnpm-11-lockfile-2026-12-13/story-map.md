---
title: "Story Map - 0000054-pnpm-11-lockfile"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000054-pnpm-11-lockfile

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Accept `lockfileVersion` 13.x | US-068 | REQ-072 |
| Read | Turn project values into versions through catalogs | US-068 | REQ-072 |
| Read | Read package entries with top-level hashes | US-068 | REQ-072 |
| Read | Read Bun lockfiles | none | gap: out of scope |

## Gaps

- Bun lockfiles: no roadmap row holds them, and the north star names npm managers through the npm adapter only.
