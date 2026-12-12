---
title: "Story Map - 0000033-source-diff"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000033-source-diff

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Download and list each verified version's tarball | US-035 | REQ-037 |
| Look up | List the source commit's paths | US-036 | REQ-038 |
| Judge | Find the package folder and flag injected files | US-037 | REQ-039 |
| Report | Wire the check into every scan, with a flag to skip it | US-035 | REQ-040 |
| Judge | Compare file contents with the source | none | gap: out of scope |

## Gaps

- Compare file contents with the source: built files differ from their sources, so a content diff needs the build itself.
