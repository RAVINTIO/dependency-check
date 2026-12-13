---
title: "Story Map - 0000011-licence-sbom"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000011-licence-sbom

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Read each licence and hash, and parse the expression | US-049 | REQ-054 |
| Judge | Weigh each licence against the lists and the previous release | US-050 | REQ-055 |
| Report | Write a CycloneDX SBOM per repo, with the flags | US-051 | REQ-056 |
| Judge | Compare with the version a team last approved | none | gap: needs state between scans |

## Gaps

- Compare with the version a team last approved: the scanner keeps no state, so the previous release stands in.
