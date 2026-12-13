---
title: "Story Map - 0000010-reputation"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000010-reputation

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Read downloads and dependents for each young package | US-046 | REQ-051 |
| Judge | Weigh spikes and unused popularity against age | US-047 | REQ-052 |
| Report | Wire the check and the flag into every scan | US-048 | REQ-053 |
| Judge | Read a daily download series for sharper spikes | none | gap: out of scope |

## Gaps

- Read a daily download series: `api.npmjs.org` serves it, and the session network refuses that host.
