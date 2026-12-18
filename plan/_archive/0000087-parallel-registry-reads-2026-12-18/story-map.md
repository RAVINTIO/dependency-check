---
title: "Story Map - 0000087-parallel-registry-reads"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000087-parallel-registry-reads

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Cap requests in flight per host | US-145 | REQ-149 |
| Prepare | Start every prepare step together | US-145 | REQ-149 |
| Score | Score packages in parallel with a stable order | US-145 | REQ-149 |
| Scan | Scan repos in parallel | none | gap: out of scope |

## Gaps

- Parallel repos: a GitHub rate limit stops the scan for all repos. Gap: out of scope.
