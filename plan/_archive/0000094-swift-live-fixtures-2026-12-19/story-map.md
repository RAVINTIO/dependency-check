---
title: "Story Map - 0000094-swift-live-fixtures"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000094-swift-live-fixtures

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read Swift repo stats from GitHub | US-151 | REQ-155 |
| Read | Fall back to deps.dev after a failed GitHub read | US-151 | REQ-155 |
| Verify | Record live deps.dev reads and replay them | US-151 | REQ-155 |
| Verify | Record live GitHub reads | none | gap: out of scope |

## Gaps

- Live GitHub reads: this session can't read the GitHub API (ADR-0084). Gap: out of scope.
