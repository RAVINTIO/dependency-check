---
title: "Story Map - 0000026-bug-hunt-round-3"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000026-bug-hunt-round-3

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Score | Keep points and scores in 0 to 100 | US-017 | REQ-017 |
| Score | Check the warn threshold in the library | US-017 | REQ-017 |
| Score | Turn a failed check into a finding | US-018 | REQ-017 |
| Score | Judge integrity by source type and SRI form | US-017 | REQ-017 |
| Judge | Read padded labels and drop withdrawn records | US-019 | REQ-018 |
| Judge | Pick the fix from the range that holds the version | US-019 | REQ-018 |
| Judge | Compare versions exactly and cap finding points | US-019 | REQ-018 |
| Judge | Flag a plain-HTTP `resolved` URL | none | gap: out of scope |

## Gaps

- Flag a plain-HTTP `resolved` URL: a new check for the behaviour area.
