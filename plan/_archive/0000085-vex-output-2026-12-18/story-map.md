---
title: "Story Map - 0000085-vex-output"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000085-vex-output

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Write | Build one VEX file per scanned repo | US-143 | REQ-147 |
| Write | Skip the files on `--no-vex` | US-143 | REQ-147 |
| Judge | Mark an advisory `not_affected` | none | gap: out of scope |

## Gaps

- `not_affected`: the scanner reads no call paths. Gap: out of scope.
