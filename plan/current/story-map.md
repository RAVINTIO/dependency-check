---
title: "Story Map - 0000006-build-provenance"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000006-build-provenance

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Fetch each attested version's bundle once per run | US-032 | REQ-033 |
| Verify | Check the signature, the chain, the timestamp, and the log body | US-033 | REQ-034 |
| Judge | Block a forged bundle and warn on a trust gap | US-033 | REQ-035 |
| Judge | Warn on a version that drops provenance | US-034 | REQ-035 |
| Report | Wire the check into every scan | US-032 | REQ-036 |
| Judge | Flag tarball files absent from the source commit | none | gap: row 0000033 |

## Gaps

- Flag tarball files absent from the source commit: row 0000033-source-diff covers it.
