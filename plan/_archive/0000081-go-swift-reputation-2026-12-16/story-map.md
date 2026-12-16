---
title: "Story Map - 0000081-go-swift-reputation"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000081-go-swift-reputation

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read the age of each Go and Swift package | US-139 | REQ-143 |
| Read | Read the stars and forks of a young package's repo | US-139 | REQ-143 |
| Judge | Warn on a new package whose repo has no stars and no forks | US-139 | REQ-143 |
| Read | Read stars for Go modules outside `github.com` | none | gap: out of scope |

## Gaps

- Go modules outside `github.com`: no allowed source serves their stars. Gap: out of scope.
